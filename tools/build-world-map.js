// =====================================================================
// tools/build-world-map.js — makes js/world-map.js from Natural Earth
// =====================================================================
//
// You do NOT need to run this to use the website. It was run once to
// create js/world-map.js. It is here so you can see (and explain) how
// the map data was made.
//
// How to run it (needs Node.js):
//   1. Download "ne_50m_admin_0_countries.geojson" from Natural Earth:
//      https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
//   2. node tools/build-world-map.js path/to/ne_50m_admin_0_countries.geojson
//
// What it does:
//   1. Reads the GeoJSON file (a big list of country shapes).
//   2. Matches each shape to a country in js/countries.js by ISO code.
//   3. Makes the shapes simpler (fewer points) so the file is smaller.
//   4. Works out each country's centre point and size.
//   5. Writes everything to js/world-map.js as a JavaScript variable.
// =====================================================================

const fs = require("fs");
const path = require("path");

const inputFile = process.argv[2];
if (!inputFile) {
  console.error("Usage: node tools/build-world-map.js <ne_50m_admin_0_countries.geojson>");
  process.exit(1);
}

// --- Load our country list (countries.js defines a const, so we eval it) ---
const countriesSource = fs.readFileSync(path.join(__dirname, "../js/countries.js"), "utf8");
const COUNTRIES = new Function(countriesSource + "; return COUNTRIES;")();
const countryByCode = {};
COUNTRIES.forEach(function (c) { countryByCode[c.code] = c; });

// Some Natural Earth shapes are not in our list but belong to a country
// in it. Their land counts as part of that country in the quiz.
const MERGE_INTO = {
  "Somaliland": "so",
  "N. Cyprus": "cy"
};

// Shapes we leave out completely (nothing to quiz, and they take space).
const SKIP = ["Antarctica", "Fr. S. Antarctic Lands", "Heard I. and McDonald Is."];

// How much to simplify: points closer than this (in degrees) to the
// simplified line are removed. 0.03° is about 3 km.
const SIMPLIFY_TOLERANCE = 0.03;


// ---------- Geometry helpers ----------

function round(n) {
  return Math.round(n * 100) / 100; // 2 decimals ≈ 1 km
}

// Distance from point p to the line segment a-b.
function distanceToSegment(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lengthSquared = dx * dx + dy * dy;
  let t = lengthSquared === 0 ? 0 : ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lengthSquared;
  t = Math.max(0, Math.min(1, t));
  const x = a[0] + t * dx;
  const y = a[1] + t * dy;
  return Math.hypot(p[0] - x, p[1] - y);
}

// Douglas–Peucker line simplification: keep the point that is furthest
// from the straight line; repeat on both halves; drop points that are
// closer than the tolerance.
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const keep = new Array(points.length).fill(false);
  keep[0] = keep[points.length - 1] = true;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [start, end] = stack.pop();
    let maxDistance = 0;
    let index = -1;
    for (let i = start + 1; i < end; i++) {
      const d = distanceToSegment(points[i], points[start], points[end]);
      if (d > maxDistance) { maxDistance = d; index = i; }
    }
    if (maxDistance > tolerance) {
      keep[index] = true;
      stack.push([start, index], [index, end]);
    }
  }
  return points.filter(function (_, i) { return keep[i]; });
}

// Area and centre of a ring ("shoelace formula").
function ringAreaAndCentre(ring) {
  let area = 0, cx = 0, cy = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[(i + 1) % ring.length];
    const cross = x1 * y2 - x2 * y1;
    area += cross;
    cx += (x1 + x2) * cross;
    cy += (y1 + y2) * cross;
  }
  area /= 2;
  if (Math.abs(area) < 1e-9) {
    // Too small to have an area: just average the points.
    const n = ring.length;
    return { area: 0, centre: [ring.reduce((s, p) => s + p[0], 0) / n, ring.reduce((s, p) => s + p[1], 0) / n] };
  }
  return { area: Math.abs(area), centre: [cx / (6 * area), cy / (6 * area)] };
}

function boundingBox(ring) {
  const xs = ring.map(p => p[0]);
  const ys = ring.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}


// ---------- Main ----------

const geojson = JSON.parse(fs.readFileSync(inputFile, "utf8"));
const features = {}; // code -> { code, name, quiz, rings: [] }

geojson.features.forEach(function (feature) {
  const p = feature.properties;
  if (SKIP.includes(p.NAME)) return;

  // ISO_A2_EH is a "fixed" ISO code (ISO_A2 is "-99" for France, Norway...)
  let code = (p.ISO_A2_EH && p.ISO_A2_EH !== "-99" ? p.ISO_A2_EH : p.ISO_A2).toLowerCase();
  if (MERGE_INTO[p.NAME]) code = MERGE_INTO[p.NAME];
  if (code === "-99") code = "other-" + p.NAME.toLowerCase().replace(/\W+/g, "-");

  if (!features[code]) {
    const country = countryByCode[code];
    features[code] = {
      code: code,
      name: country ? country.name : p.NAME,
      quiz: Boolean(country),
      rings: []
    };
  }

  // A "Polygon" is one shape; a "MultiPolygon" is a list of shapes.
  // We keep only the outer ring of each shape (ring 0) and drop holes.
  const polygons = feature.geometry.type === "Polygon"
    ? [feature.geometry.coordinates]
    : feature.geometry.coordinates;

  polygons.forEach(function (polygon) {
    const outer = polygon[0];
    let simple = simplify(outer, SIMPLIFY_TOLERANCE);
    if (simple.length < 4) simple = outer; // tiny islands: keep them as they are
    features[code].rings.push(simple.map(pt => [round(pt[0]), round(pt[1])]));
  });
});

// Work out centre, main box and the "piece" (used by the drag game).
const output = Object.values(features).map(function (f) {
  const infos = f.rings.map(ringAreaAndCentre);

  // The biggest shape is the "mainland".
  let mainIndex = 0;
  infos.forEach(function (info, i) { if (info.area > infos[mainIndex].area) mainIndex = i; });
  const centre = infos[mainIndex].centre;

  // The piece you drag = the mainland + shapes within 40° of it.
  // (So the USA piece doesn't include Hawaii, and France's piece
  //  doesn't include French Guiana in South America.)
  const piece = [];
  infos.forEach(function (info, i) {
    if (Math.hypot(info.centre[0] - centre[0], info.centre[1] - centre[1]) < 40) piece.push(i);
  });

  return {
    code: f.code,
    name: f.name,
    quiz: f.quiz,
    center: [round(centre[0]), round(centre[1])],
    box: boundingBox(f.rings[mainIndex]).map(round),
    piece: piece,
    polygons: f.rings
  };
});

// Big countries first, so small ones are drawn on top and stay clickable.
output.sort(function (a, b) {
  const area = f => (f.box[2] - f.box[0]) * (f.box[3] - f.box[1]);
  return area(b) - area(a);
});

const lines = output.map(f => "  " + JSON.stringify(f));
const fileText =
  "// world-map.js — country shapes for the map games.\n" +
  "// MADE AUTOMATICALLY by tools/build-world-map.js from Natural Earth\n" +
  "// (1:50m countries, public domain). Don't edit this file by hand.\n" +
  "//\n" +
  "// Each item: code (ISO code), name, quiz (is it in countries.js?),\n" +
  "// center [lon, lat], box [west, south, east, north] of the mainland,\n" +
  "// piece (which polygons the drag game uses), polygons (lists of [lon, lat]).\n" +
  "const WORLD_MAP = [\n" + lines.join(",\n") + "\n];\n";

const outFile = path.join(__dirname, "../js/world-map.js");
fs.writeFileSync(outFile, fileText);

const missing = COUNTRIES.filter(c => !features[c.code]).map(c => c.name);
console.log("Wrote", outFile, "-", output.length, "shapes,", Math.round(fileText.length / 1024), "KB");
console.log("Countries with no shape:", missing.length ? missing.join(", ") : "none");
