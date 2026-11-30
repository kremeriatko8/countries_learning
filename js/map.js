// =====================================================================
// map.js — draws the world map as SVG, with zoom, pan and clicks
// =====================================================================
//
// The shapes come from world-map.js (the WORLD_MAP list). Each country
// is a list of polygons, and each polygon is a list of [longitude,
// latitude] points. To draw them we need to turn longitude/latitude
// into x/y positions on the screen. That step is called a PROJECTION.
//
// We use the simplest projection there is, the "equirectangular"
// projection:
//     x = longitude × kx
//     y = −latitude          (minus, because on screens y grows DOWNWARDS)
//
// kx = cos(middle latitude of the view). Lines of longitude get closer
// together near the poles, so without kx a map of Europe would look
// stretched sideways. For the world map kx is about 1.
//
// The <svg> "viewBox" decides which part of the map we see. Zooming and
// panning just change the viewBox; the country shapes never move.
// =====================================================================


// Which part of the world to show for each region, in degrees.
// Some go past 180° east: that part of the world is drawn a second time
// (see "the second copy" below) so the Pacific islands aren't split
// between the left and right edges of the map.
const REGION_VIEWS = {
  "World":         { west: -180, east: 180, south: -58, north: 84 },
  "Europe":        { west: -25,  east: 45,  south: 34,  north: 72 },
  "Asia":          { west: 19,   east: 192, south: -12, north: 80 },
  "Africa":        { west: -26,  east: 58,  south: -36, north: 38 },
  "North America": { west: -170, east: -50, south: 5,   north: 75 },
  "South America": { west: -93,  east: -30, south: -57, north: 14 },
  "Oceania":       { west: 110,  east: 210, south: -50, north: 12 }
};

// A quick way to find a country's map data by its code, e.g. MAP_FEATURES["fr"]
const MAP_FEATURES = {};
WORLD_MAP.forEach(function (feature) {
  MAP_FEATURES[feature.code] = feature;
});

const SVG_NS = "http://www.w3.org/2000/svg"; // SVG elements need this "namespace"

// Everything the map needs to remember while a game is running.
const mapState = {
  svg: null,
  kx: 1,               // horizontal squeeze factor (see the top of the file)
  homeView: null,      // the starting view {x, y, w, h}
  view: null,          // the view right now (changes when zooming/panning)
  copyShift: 360,      // how far right the second copy of the world is drawn
  overlay: null,       // a layer on top for answer rings and the drag piece
  pan: null,           // information about a pan that is happening
  onCountryClick: null // the game puts a function here to hear about clicks
};


// ---------------------------------------------------------------------
// 1. PROJECTION — longitude/latitude  ->  x/y
// ---------------------------------------------------------------------

function project(lon, lat) {
  return [lon * mapState.kx, -lat];
}

// Turns one polygon into SVG path text: "M x,y L x,y L x,y Z"
// M = move to, L = line to, Z = close the shape.
function polygonToPath(polygon) {
  const points = polygon.map(function (point) {
    const xy = project(point[0], point[1]);
    return xy[0].toFixed(2) + "," + xy[1].toFixed(2);
  });
  return "M" + points.join("L") + "Z";
}

// The view (x, y, width, height) that fits a set of regions.
function viewForRegions(regions) {
  let west = Infinity, east = -Infinity, south = Infinity, north = -Infinity;
  regions.forEach(function (region) {
    const box = REGION_VIEWS[region];
    west = Math.min(west, box.west);
    east = Math.max(east, box.east);
    south = Math.min(south, box.south);
    north = Math.max(north, box.north);
  });
  return { west: west, east: east, south: south, north: north };
}


// ---------------------------------------------------------------------
// 2. DRAWING THE MAP
// ---------------------------------------------------------------------

// Small helper: make an SVG element with some attributes.
function makeSvgElement(tag, attributes) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const name in attributes) {
    element.setAttribute(name, attributes[name]);
  }
  return element;
}

// Draws a new map inside `container`.
//   regions   — e.g. ["Europe"] or ["World"]: decides where the map starts
//   poolCodes — codes of the countries in this game (others are greyed out)
function createMap(container, regions, poolCodes) {
  container.innerHTML = ""; // remove an old map, if there is one

  // 1. Choose the area to show and the squeeze factor kx.
  const box = viewForRegions(regions);
  const middleLatitude = (box.north + box.south) / 2;
  mapState.kx = Math.cos(middleLatitude * Math.PI / 180); // Math.cos needs radians
  mapState.copyShift = 360 * mapState.kx;

  const topLeft = project(box.west, box.north);
  const bottomRight = project(box.east, box.south);
  mapState.homeView = {
    x: topLeft[0],
    y: topLeft[1],
    w: bottomRight[0] - topLeft[0],
    h: bottomRight[1] - topLeft[1]
  };

  // 2. Make the <svg> and its layers (later layers are drawn on top).
  const svg = makeSvgElement("svg", { class: "world-map", role: "img", "aria-label": "World map" });
  mapState.svg = svg;

  // The sea: a big rectangle behind everything
  svg.appendChild(makeSvgElement("rect", {
    class: "ocean", x: -400, y: -100, width: 1200, height: 200
  }));

  const world = makeSvgElement("g", { class: "world" });
  const poolSet = new Set(poolCodes); // a Set is fast for "is this in it?" checks

  // 3. One <path> per country.
  WORLD_MAP.forEach(function (feature) {
    let className = "country";
    if (poolSet.has(feature.code)) {
      className += " in-game";
    } else if (feature.quiz) {
      className += " outside";   // a quiz country, but not in the chosen regions
    } else {
      className += " territory"; // e.g. Greenland, Western Sahara: not in the quiz
    }

    const path = makeSvgElement("path", {
      class: className,
      d: feature.polygons.map(polygonToPath).join(""),
      "data-code": feature.code
    });

    // A <title> shows the name when you hover — but not for countries
    // in the game, because that would give the answer away!
    if (!poolSet.has(feature.code)) {
      const title = makeSvgElement("title", {});
      title.textContent = feature.name;
      path.appendChild(title);
    }
    world.appendChild(path);
  });

  // 4. Tiny countries (Vatican, Malta, Pacific islands...) are too small
  //    to click, so they get a little circle ("marker") on top.
  const tinySize = mapState.homeView.w * 0.012;
  poolCodes.forEach(function (code) {
    const feature = MAP_FEATURES[code];
    const width = (feature.box[2] - feature.box[0]) * mapState.kx;
    const height = feature.box[3] - feature.box[1];
    if (Math.max(width, height) < tinySize) {
      const xy = project(feature.center[0], feature.center[1]);
      world.appendChild(makeSvgElement("circle", {
        class: "marker", cx: xy[0], cy: xy[1], r: 1, "data-code": code
      }));
    }
  });

  svg.appendChild(world);

  // 5. The second copy: the same world again, moved 360° to the right.
  //    This is how the Oceania map can show both Australia (east of
  //    180°) and Samoa (west of 180°) next to each other.
  const copy = world.cloneNode(true);
  copy.setAttribute("transform", "translate(" + mapState.copyShift + " 0)");
  svg.appendChild(copy);

  // 6. A layer on top for answer rings and the drag piece.
  mapState.overlay = makeSvgElement("g", { class: "overlay" });
  svg.appendChild(mapState.overlay);

  container.appendChild(svg);
  setView(mapState.homeView);
  connectMapEvents(svg);
}


// ---------------------------------------------------------------------
// 3. ZOOM AND PAN (by changing the viewBox)
// ---------------------------------------------------------------------

function setView(view) {
  mapState.view = view;
  mapState.svg.setAttribute("viewBox", view.x + " " + view.y + " " + view.w + " " + view.h);

  // Keep markers the same size on screen, whatever the zoom level.
  const radius = view.w * 0.006;
  mapState.svg.querySelectorAll(".marker").forEach(function (marker) {
    marker.setAttribute("r", radius);
  });
}

// Don't let the player zoom out further than the start, or pan away
// from the chosen region.
function keepViewInside(view) {
  const home = mapState.homeView;
  view.x = Math.min(Math.max(view.x, home.x), home.x + home.w - view.w);
  view.y = Math.min(Math.max(view.y, home.y), home.y + home.h - view.h);
  return view;
}

// factor < 1 zooms in, factor > 1 zooms out.
// (centerX, centerY) is the map point that should stay in the same place.
function zoomMap(factor, centerX, centerY) {
  const view = mapState.view;
  const home = mapState.homeView;
  if (centerX === undefined) {
    centerX = view.x + view.w / 2;
    centerY = view.y + view.h / 2;
  }
  // Limit zoom: from the start view (1×) up to 40× closer.
  const newWidth = Math.min(home.w, Math.max(home.w / 40, view.w * factor));
  const scale = newWidth / view.w;
  setView(keepViewInside({
    x: centerX - (centerX - view.x) * scale,
    y: centerY - (centerY - view.y) * scale,
    w: newWidth,
    h: view.h * scale
  }));
}

function resetMapZoom() {
  setView(mapState.homeView);
}

// Converts a mouse position on the screen to a point on the map.
// getScreenCTM() is the browser's "map units -> screen pixels" formula;
// .inverse() turns it around to go from pixels back to map units.
function screenToMap(clientX, clientY) {
  const point = new DOMPoint(clientX, clientY);
  const result = point.matrixTransform(mapState.svg.getScreenCTM().inverse());
  return { x: result.x, y: result.y };
}

// How many map units one screen pixel is right now.
function mapUnitsPerPixel() {
  const rect = mapState.svg.getBoundingClientRect();
  return Math.max(mapState.view.w / rect.width, mapState.view.h / rect.height);
}

function connectMapEvents(svg) {
  // Mouse wheel / trackpad: zoom around the mouse pointer.
  svg.addEventListener("wheel", function (event) {
    event.preventDefault(); // don't scroll the page
    const point = screenToMap(event.clientX, event.clientY);
    zoomMap(event.deltaY > 0 ? 1.2 : 1 / 1.2, point.x, point.y);
  }, { passive: false });

  // Pointer events work for mouse, touch and pen.
  // A "click" is a press and release WITHOUT moving.
  // A press, move and release is a "pan" (dragging the map around).
  svg.addEventListener("pointerdown", function (event) {
    if (event.target.closest(".drag-piece")) return; // the drag game handles those
    mapState.pan = {
      startX: event.clientX,
      startY: event.clientY,
      startView: Object.assign({}, mapState.view), // a copy of the view
      target: event.target,
      moved: false
    };
    svg.setPointerCapture(event.pointerId); // keep getting moves outside the svg
  });

  svg.addEventListener("pointermove", function (event) {
    const pan = mapState.pan;
    if (!pan) return;
    const dx = event.clientX - pan.startX;
    const dy = event.clientY - pan.startY;
    if (!pan.moved && Math.hypot(dx, dy) < 5) return; // tiny wobble: still a click
    pan.moved = true;
    svg.classList.add("is-panning");

    const units = mapUnitsPerPixel();
    setView(keepViewInside({
      x: pan.startView.x - dx * units,
      y: pan.startView.y - dy * units,
      w: pan.startView.w,
      h: pan.startView.h
    }));
  });

  svg.addEventListener("pointerup", function () {
    const pan = mapState.pan;
    mapState.pan = null;
    svg.classList.remove("is-panning");
    if (!pan || pan.moved) return;

    // It was a click. Find the country (or marker) that was clicked.
    const clicked = pan.target.closest("[data-code]");
    if (clicked && mapState.onCountryClick) {
      mapState.onCountryClick(clicked.dataset.code);
    }
  });

  svg.addEventListener("pointercancel", function () {
    mapState.pan = null;
    svg.classList.remove("is-panning");
  });
}


// ---------------------------------------------------------------------
// 4. HIGHLIGHTING ANSWERS
// ---------------------------------------------------------------------

// Adds a class (e.g. "is-correct") to a country in BOTH copies of the world.
function markCountry(code, className) {
  mapState.svg.querySelectorAll('[data-code="' + code + '"]').forEach(function (element) {
    element.classList.add(className);
  });
}

// Removes all answer colours, rings and drag pieces.
function clearMapMarks() {
  mapState.svg.querySelectorAll(".is-correct, .is-wrong, .is-answer").forEach(function (element) {
    element.classList.remove("is-correct", "is-wrong", "is-answer");
  });
  mapState.overlay.innerHTML = "";
}

// A country's centre in map units. There are two copies of the world,
// so we return the copy that is closest to the middle of the view.
function countryPoint(code) {
  const feature = MAP_FEATURES[code];
  const xy = project(feature.center[0], feature.center[1]);
  const viewMiddle = mapState.view.x + mapState.view.w / 2;
  const copyX = xy[0] + mapState.copyShift;
  const x = Math.abs(copyX - viewMiddle) < Math.abs(xy[0] - viewMiddle) ? copyX : xy[0];
  return { x: x, y: xy[1] };
}

// Draws a pulsing ring around a country, to show where it is.
function showAnswerRing(code) {
  const point = countryPoint(code);
  mapState.overlay.appendChild(makeSvgElement("circle", {
    class: "answer-ring",
    cx: point.x,
    cy: point.y,
    r: mapState.view.w * 0.02
  }));
}


// ---------------------------------------------------------------------
// 5. THE DRAG PIECE (for the "Drag to the Map" game)
// ---------------------------------------------------------------------
// The piece is the country's shape drawn at its real size. We move it
// with a CSS transform: translate(dx, dy). When dx = dy = 0 the piece
// sits exactly on top of the real country.

function createDragPiece(code, onDrop) {
  const feature = MAP_FEATURES[code];
  const view = mapState.view;

  const piece = makeSvgElement("g", { class: "drag-piece" });
  const shape = feature.piece.map(function (index) {
    return polygonToPath(feature.polygons[index]);
  }).join("");
  piece.appendChild(makeSvgElement("path", { d: shape }));

  // Tiny countries also get a big round "handle", so you can grab them.
  const centre = project(feature.center[0], feature.center[1]);
  const width = (feature.box[2] - feature.box[0]) * mapState.kx;
  const height = feature.box[3] - feature.box[1];
  if (Math.max(width, height) < view.w * 0.03) {
    piece.appendChild(makeSvgElement("circle", {
      class: "drag-piece__handle", cx: centre[0], cy: centre[1], r: view.w * 0.015
    }));
  }

  // Start position: the bottom-left corner of what you can see now.
  const start = { x: view.x + view.w * 0.1, y: view.y + view.h * 0.85 };
  const offset = { x: start.x - centre[0], y: start.y - centre[1] };

  function moveTo(x, y) {
    offset.x = x;
    offset.y = y;
    piece.style.transform = "translate(" + x + "px, " + y + "px)";
  }
  moveTo(offset.x, offset.y);

  let grab = null; // where the pointer grabbed the piece
  let locked = false;

  piece.addEventListener("pointerdown", function (event) {
    if (locked) return;
    event.stopPropagation(); // don't start panning the map
    piece.setPointerCapture(event.pointerId);
    const p = screenToMap(event.clientX, event.clientY);
    grab = { x: p.x, y: p.y, startX: offset.x, startY: offset.y };
    piece.classList.add("is-dragging");
  });

  piece.addEventListener("pointermove", function (event) {
    if (!grab) return;
    const p = screenToMap(event.clientX, event.clientY);
    moveTo(grab.startX + (p.x - grab.x), grab.startY + (p.y - grab.y));
  });

  piece.addEventListener("pointerup", function () {
    if (!grab) return;
    grab = null;
    piece.classList.remove("is-dragging");
    locked = true; // one try per country
    // Tell the game where the piece's centre ended up.
    onDrop({ x: centre[0] + offset.x, y: centre[1] + offset.y }, controls);
  });

  // The game uses these to move the piece after the drop.
  const controls = {
    // Slide the piece onto the real country (in the copy nearest the drop).
    snapHome: function (dropPoint) {
      const shift = Math.abs(dropPoint.x - (centre[0] + mapState.copyShift)) <
                    Math.abs(dropPoint.x - centre[0]) ? mapState.copyShift : 0;
      piece.classList.add("is-snapping");
      moveTo(shift, 0);
    },
    setState: function (className) {
      piece.classList.add(className);
    }
  };

  mapState.overlay.appendChild(piece);
  return controls;
}

// Is a dropped piece close enough to its real place?
// We allow a distance of 30% of the country's size, but at least 2% of
// the width of the view (so small countries aren't impossible).
function isDropCorrect(code, dropPoint) {
  const feature = MAP_FEATURES[code];
  const centre = project(feature.center[0], feature.center[1]);
  const size = Math.hypot((feature.box[2] - feature.box[0]) * mapState.kx, feature.box[3] - feature.box[1]);
  const allowed = Math.max(size * 0.3, mapState.view.w * 0.02);

  const distance = Math.min(
    Math.hypot(dropPoint.x - centre[0], dropPoint.y - centre[1]),
    Math.hypot(dropPoint.x - (centre[0] + mapState.copyShift), dropPoint.y - centre[1])
  );
  return distance <= allowed;
}
