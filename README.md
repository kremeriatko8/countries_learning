# GeoQuest: World Geography Quiz

A small website for learning countries, flags, capitals and where countries are on the map.
It's built with plain HTML, CSS and JavaScript, with no frameworks and no build tools.
It runs fully offline on your own computer.

## How to run it

### Option 1: just open the file (easiest)
1. Open the `my-website` folder.
2. Double-click `index.html`.

The site opens in your web browser. Nothing has to be installed.

### Option 2: a local web server (optional)
If you have Python installed, you can also serve the folder:

```bash
cd my-website
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser. Press `Ctrl + C` in the terminal to stop the server.

> **Why does Option 1 work?** Browsers block `fetch()` and JavaScript modules on pages
> opened from your disk (`file://`). So all data (`countries.js` and `world-map.js`)
> is saved as plain `.js` files and loaded with normal `<script>` tags, which browsers allow.

## Project structure

```
my-website/
├── index.html            one page; every "screen" is a <section>
├── README.md             this file
├── assets/flags/         197 flag images (PNG, 320px wide), stored offline
├── css/
│   └── style.css         all styles, light/dark themes, animations
├── js/
│   ├── countries.js      data: 197 countries (name, capital, continent, ISO code)
│   ├── world-map.js      data: country shapes (made by tools/build-world-map.js)
│   ├── theme.js          light/dark theme switch (remembered in localStorage)
│   ├── map.js            draws the SVG map: projection, zoom, pan, clicks, drag piece
│   ├── quiz.js           the game: questions, answers, lives, score, results
│   └── app.js            intro animation, menu, switching screens (loaded last)
└── tools/
    └── build-world-map.js  turns Natural Earth GeoJSON into js/world-map.js (Node.js)
```

## Game modes
| Mode | You see | You answer |
|---|---|---|
| Flag → Country | a flag | pick 1 of 4 country names |
| Flag → Capital | a flag | pick 1 of 4 capitals |
| Country → Capital | a country name | pick 1 of 4 capitals |
| Capital → Country | a capital | pick 1 of 4 country names |
| Find on the Map | a country name | click it on the map |
| Drag to the Map | a country name + its shape | drag the shape to the right place |

Tips: keys **1–4** pick an answer. On the map, scroll (or use **+ / −**) to zoom and drag to move.
Tiny countries have a small circle you can click.

## Game rules
- Choose the whole world or one or more regions.
- Flag and capital games have 4 choices per question.
- You have **3 lives**. The game goes on until you make 3 mistakes. Then you see your results and go back to the start.

## Data decisions
- **197 countries**: the 193 UN members plus Vatican City, Palestine, Kosovo and Taiwan.
- **Each country is in exactly one region**, mostly following the UN geoscheme.
  Russia, Turkey, Kazakhstan, Georgia, Armenia, Azerbaijan and Cyprus are in **Asia**.
  Central America and the Caribbean are in **North America**.
- **Disputed areas on the map**: Somaliland counts as part of Somalia, and Northern Cyprus as part of Cyprus.
  Territories that aren't countries (Greenland, Puerto Rico, Western Sahara...) are drawn in grey and aren't asked.
- **Countries with several capitals** (e.g. South Africa, Bolivia, Netherlands) have a main
  `capital` (used as the answer button) and a list of `otherCapitals`, which are shown in the
  feedback after each question so you learn them too.

## Credits
- Flags: [flagcdn.com](https://flagcdn.com) (Flagpedia). Downloaded once and stored locally.
- Map shapes: [Natural Earth](https://www.naturalearthdata.com) 1:50m Admin 0 countries, public domain.
  Simplified to make the file smaller (`tools/build-world-map.js`).

## Progress
- [x] Stage 1: intro animation, main menu, region selection, light/dark theme
- [x] Stage 2: Flag → Country quiz, lives, results screen
- [x] Stage 3: Flag → Capital, Country → Capital, Capital → Country
- [x] Stage 4: Find the country on the map
- [x] Stage 5: Drag a country onto the map
