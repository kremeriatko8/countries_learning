// =====================================================================
// app.js — the intro animation, the main menu and switching screens
// =====================================================================


// ---------------------------------------------------------------------
// 1. SETTINGS — what the player has chosen in the menu
// ---------------------------------------------------------------------
// We keep the choices in one object, so every function can read them.
const settings = {
  regions: ["World"], // "World" means every country. Otherwise e.g. ["Europe", "Asia"]
  mode: null          // the id of the chosen game, e.g. "flag-country"
};

// The game modes shown in the menu.
// "ready: false" would mean a mode isn't built yet (its card is disabled).
// All six modes are finished now.
const QUIZ_MODES = [
  { id: "flag-country",    icon: "🚩", title: "Flag → Country",    text: "See a flag, pick the country.",    ready: true },
  { id: "flag-capital",    icon: "🏛️", title: "Flag → Capital",    text: "See a flag, pick its capital.",    ready: true },
  { id: "country-capital", icon: "🏙️", title: "Country → Capital", text: "Name the capital of a country.",   ready: true },
  { id: "capital-country", icon: "🧭", title: "Capital → Country", text: "Which country is this capital in?", ready: true },
  { id: "map-click",       icon: "📍", title: "Find on the Map",   text: "Click the country on a world map.", ready: true },
  { id: "map-drag",        icon: "✋", title: "Drag to the Map",   text: "Drag a country into its place.",    ready: true }
];


// ---------------------------------------------------------------------
// 2. SWITCHING SCREENS
// ---------------------------------------------------------------------
// Every screen is a <section class="screen">. Only one has the class
// "active" — CSS shows that one and hides the rest.
//
// To switch:
//   1. add "leaving" to the old screen  -> CSS plays a fade-out animation
//   2. wait until the animation is done -> remove "active" from it
//   3. add "active" to the new screen   -> CSS plays a fade-in animation

const SCREEN_FADE_OUT_MS = 450; // should match the animation length in style.css
let screenTimer = null;         // the timer of a switch that is still going on

function showScreen(screenId) {
  const newScreen = document.getElementById(screenId);

  // If a switch is still happening (someone clicked fast), finish it now.
  if (screenTimer) {
    clearTimeout(screenTimer);
    screenTimer = null;
    document.querySelectorAll(".screen.leaving").forEach(function (screen) {
      screen.classList.remove("active", "leaving");
    });
  }

  const oldScreen = document.querySelector(".screen.active");
  if (oldScreen === newScreen) {
    return; // already on this screen, nothing to do
  }

  if (oldScreen) {
    oldScreen.classList.add("leaving");
    // setTimeout runs the function once, after the given number of ms.
    screenTimer = setTimeout(function () {
      screenTimer = null;
      oldScreen.classList.remove("active", "leaving");
      openScreen(newScreen);
    }, SCREEN_FADE_OUT_MS);
  } else {
    openScreen(newScreen);
  }
}

function openScreen(screen) {
  screen.classList.add("active");
  window.scrollTo(0, 0); // start at the top of the new screen
}


// ---------------------------------------------------------------------
// 3. INTRO ANIMATION
// ---------------------------------------------------------------------
// The title "GeoQuest" is split into one <span> per letter. Each span
// gets a CSS variable --i (0, 1, 2, ...). In style.css, the animation
// delay is  --i × 60ms , so the letters appear one after another.

const INTRO_LENGTH_MS = 3200; // how long the intro stays before the menu
let introFinished = false;    // stops the intro from ending twice

function splitTitleIntoLetters() {
  const title = document.getElementById("intro-title");
  const text = title.textContent;
  title.textContent = ""; // empty it, then add the letters back one by one

  for (let i = 0; i < text.length; i++) {
    const letter = document.createElement("span");
    letter.className = "letter";
    letter.textContent = text[i];
    letter.style.setProperty("--i", i);
    title.appendChild(letter);
  }

  // Screen readers should still read the whole word, not single letters.
  title.setAttribute("aria-label", text);
}

function finishIntro() {
  if (introFinished) {
    return;
  }
  introFinished = true;

  // We no longer need to listen for "skip" clicks and key presses.
  document.removeEventListener("click", finishIntro);
  document.removeEventListener("keydown", finishIntro);

  showScreen("menu");
}

function startIntro() {
  splitTitleIntoLetters();

  // After INTRO_LENGTH_MS, go to the menu automatically...
  setTimeout(finishIntro, INTRO_LENGTH_MS);

  // ...or straight away if the player clicks or presses a key.
  document.addEventListener("click", finishIntro);
  document.addEventListener("keydown", finishIntro);
}


// ---------------------------------------------------------------------
// 4. REGION SELECTION
// ---------------------------------------------------------------------

// Returns the countries that are in the chosen regions.
// .filter() keeps only the items for which the function returns true.
function getCountriesInRegions(regions) {
  if (regions.includes("World")) {
    return COUNTRIES;
  }
  return COUNTRIES.filter(function (country) {
    return regions.includes(country.continent);
  });
}

// Creates one button ("chip") for "Whole world" plus one per region.
function buildRegionButtons() {
  const list = document.getElementById("region-list");
  const allOptions = ["World"].concat(REGIONS);

  allOptions.forEach(function (region) {
    const count = getCountriesInRegions([region]).length;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.dataset.region = region; // remember which region this button is
    button.innerHTML =
      (region === "World" ? "🌍 Whole world" : region) +
      ' <span class="chip__count">' + count + "</span>";

    button.addEventListener("click", function () {
      toggleRegion(region);
    });

    list.appendChild(button);
  });

  updateRegionButtons();
}

// The rules for picking regions:
//   - "Whole world" on its own replaces any other choice.
//   - Picking a region turns "Whole world" off.
//   - Clicking a chosen region again un-chooses it.
//   - If nothing is left (or all six are chosen), go back to "Whole world".
function toggleRegion(region) {
  if (region === "World") {
    settings.regions = ["World"];
  } else {
    // Remove "World" from the list
    let chosen = settings.regions.filter(function (r) {
      return r !== "World";
    });

    if (chosen.includes(region)) {
      chosen = chosen.filter(function (r) {
        return r !== region;
      });
    } else {
      chosen.push(region);
    }

    if (chosen.length === 0 || chosen.length === REGIONS.length) {
      chosen = ["World"];
    }
    settings.regions = chosen;
  }

  updateRegionButtons();
}

// Makes the buttons look chosen / not chosen, and updates the summary text.
function updateRegionButtons() {
  const buttons = document.querySelectorAll("#region-list .chip");

  buttons.forEach(function (button) {
    const isChosen = settings.regions.includes(button.dataset.region);
    button.classList.toggle("is-selected", isChosen);
    // aria-pressed tells screen readers that this is an on/off button
    button.setAttribute("aria-pressed", isChosen);
  });

  const count = getCountriesInRegions(settings.regions).length;
  document.getElementById("region-summary").textContent =
    count + " countries in your game.";
}


// ---------------------------------------------------------------------
// 5. GAME MODE SELECTION
// ---------------------------------------------------------------------

function buildModeCards() {
  const list = document.getElementById("mode-list");

  QUIZ_MODES.forEach(function (mode) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "mode-card";
    card.dataset.mode = mode.id;
    card.disabled = !mode.ready; // "!" means "not": disabled if NOT ready

    card.innerHTML =
      '<span class="mode-card__icon" aria-hidden="true">' + mode.icon + "</span>" +
      '<span class="mode-card__title">' + mode.title + "</span>" +
      '<span class="mode-card__text">' + mode.text + "</span>" +
      (mode.ready ? "" : '<span class="badge">Coming soon</span>');

    card.addEventListener("click", function () {
      chooseMode(mode.id);
    });

    list.appendChild(card);
  });
}

function chooseMode(modeId) {
  settings.mode = modeId;

  // Highlight only the chosen card
  document.querySelectorAll(".mode-card").forEach(function (card) {
    const isChosen = card.dataset.mode === modeId;
    card.classList.toggle("is-selected", isChosen);
    card.setAttribute("aria-pressed", isChosen);
  });

  // Now that a mode is chosen, the Start button can be used
  const startButton = document.getElementById("start-button");
  startButton.disabled = false;
  startButton.textContent = "Start game →";
}


// ---------------------------------------------------------------------
// 6. STARTING A GAME
// ---------------------------------------------------------------------
// The game itself lives in quiz.js. We just pass on the player's choices.

function startGame() {
  if (settings.mode) {
    startQuiz(settings.mode, settings.regions);
  }
}


// ---------------------------------------------------------------------
// 7. START EVERYTHING
// ---------------------------------------------------------------------
// This file is loaded at the end of <body>, so all the HTML exists now.

buildRegionButtons();
buildModeCards();

document.getElementById("start-button").addEventListener("click", startGame);

startIntro();
