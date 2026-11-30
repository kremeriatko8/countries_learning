// =====================================================================
// theme.js — switches between the light and dark colour themes
// =====================================================================
//
// How it works:
//   1. All colours in style.css are CSS variables, like var(--bg).
//   2. style.css defines one set of colours for the light theme and
//      another set for  <html data-theme="dark">.
//   3. This file only has to change that one attribute on <html>,
//      and the whole page changes colour.
//
// This script is loaded in the <head> (not at the end of <body>) so
// the theme is set BEFORE the page is drawn. Otherwise you would see
// a quick "flash" of the wrong theme when the page opens.
// =====================================================================

// The name we use to save the player's choice in the browser.
const THEME_STORAGE_KEY = "geoquest-theme";

// Read the saved theme. localStorage can fail (for example in some
// private windows), so we use try/catch to stop it crashing the page.
function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch (error) {
    return null;
  }
}

// Save the theme so the site remembers it next time.
function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    // If saving fails, the theme still works — it just isn't remembered.
  }
}

// Decide which theme to start with:
//   - the one the player picked before, if there is one
//   - otherwise the computer's own setting (light or dark mode)
function getStartingTheme() {
  const saved = getSavedTheme();
  if (saved === "light" || saved === "dark") {
    return saved;
  }
  const computerPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return computerPrefersDark ? "dark" : "light";
}

// Put the theme on the <html> element: <html data-theme="dark">
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
}

// Swap light <-> dark. Called when the player clicks the theme button.
function toggleTheme() {
  const current = document.documentElement.dataset.theme;
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  saveTheme(next);
}

// Run straight away, before the page is drawn.
applyTheme(getStartingTheme());

// The button doesn't exist yet (the <body> hasn't loaded), so we wait
// for the "DOMContentLoaded" event before connecting the click.
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
});
