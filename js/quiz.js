// =====================================================================
// quiz.js — the game itself: questions, answers, lives and results
// =====================================================================
//
// The game loop in short:
//   startQuiz()      — set everything up, shuffle the countries
//   nextQuestion()   — take the next country and show the question
//   (player answers) — a choice button, a map click or a drag
//   submitAnswer()   — count it, show feedback, lose a life if wrong
//   ...after a short pause: nextQuestion() again, or endGame()
//
// The game ends when you lose all 3 lives (or answer every country!).
// =====================================================================

const MAX_LIVES = 3;

// How the question looks in each game mode:
//   label  — the small text above the question
//   prompt — what we show: "flag", "name" or "capital"
//   answer — what the player gives: "name", "capital", "map-click" or "map-drag"
const QUESTION_TYPES = {
  "flag-country":    { label: "Which country has this flag?",       prompt: "flag",    answer: "name" },
  "flag-capital":    { label: "What is the capital of this country?", prompt: "flag",  answer: "capital" },
  "country-capital": { label: "What is the capital of",             prompt: "name",    answer: "capital" },
  "capital-country": { label: "Which country has this capital?",    prompt: "capital", answer: "name" },
  "map-click":       { label: "Find this country on the map",       prompt: "name",    answer: "map-click" },
  "map-drag":        { label: "Drag this country to its place",     prompt: "name",    answer: "map-drag" }
};

// Everything about the game that is running now.
const game = {
  modeId: null,
  type: null,         // one of the QUESTION_TYPES above
  regions: [],
  pool: [],           // all countries in this game
  queue: [],          // countries not asked yet (shuffled)
  current: null,      // the country being asked now
  questionNumber: 0,
  lives: MAX_LIVES,
  correct: 0,
  wrong: 0,
  streak: 0,          // correct answers in a row
  bestStreak: 0,
  mistakes: [],       // countries you got wrong (shown at the end)
  startTime: 0,
  timerId: null,      // so we can stop the clock
  pauseId: null,      // the pause between questions
  waiting: true       // true = not accepting answers right now
};


// ---------------------------------------------------------------------
// 1. SMALL HELPERS
// ---------------------------------------------------------------------

// Fisher–Yates shuffle: go from the end to the start and swap each item
// with a random item before it. Every order is equally likely.
// We copy the array first with .slice() so the original isn't changed.
function shuffle(array) {
  const result = array.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

function flagPath(country) {
  return "assets/flags/" + country.code + ".png";
}

// "Pretoria (also: Cape Town, Bloemfontein)"
function capitalText(country) {
  if (country.otherCapitals) {
    return country.capital + " (also: " + country.otherCapitals.join(", ") + ")";
  }
  return country.capital;
}

// 75 seconds -> "1:15"
function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes + ":" + String(seconds).padStart(2, "0");
}

function secondsPlayed() {
  return Math.floor((Date.now() - game.startTime) / 1000);
}

function isMapGame() {
  return game.type.answer === "map-click" || game.type.answer === "map-drag";
}


// ---------------------------------------------------------------------
// 2. STARTING A GAME
// ---------------------------------------------------------------------

function startQuiz(modeId, regions) {
  game.modeId = modeId;
  game.type = QUESTION_TYPES[modeId];
  game.regions = regions.slice();
  game.pool = getCountriesInRegions(regions);
  game.queue = shuffle(game.pool);
  game.questionNumber = 0;
  game.lives = MAX_LIVES;
  game.correct = 0;
  game.wrong = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.mistakes = [];
  game.waiting = true;

  // Map games show the map; the others show four answer buttons.
  const mapGame = isMapGame();
  document.getElementById("game").classList.toggle("game--map", mapGame);
  document.getElementById("choices").hidden = mapGame;
  document.getElementById("map-area").hidden = !mapGame;

  if (mapGame) {
    const codes = game.pool.map(function (country) { return country.code; });
    createMap(document.getElementById("map-container"), regions, codes);
    mapState.onCountryClick = handleMapClick;
  }

  drawLives();
  updateScoreboard();

  // Start the clock: setInterval runs a function again and again.
  game.startTime = Date.now();
  clearInterval(game.timerId);
  game.timerId = setInterval(function () {
    document.getElementById("timer").textContent = formatTime(secondsPlayed());
  }, 1000);
  document.getElementById("timer").textContent = "0:00";

  showScreen("game");
  nextQuestion();
}

// Stops the clock and any waiting pause (used when the game ends or you quit).
function stopGame() {
  clearInterval(game.timerId);
  clearTimeout(game.pauseId);
  game.waiting = true;
}


// ---------------------------------------------------------------------
// 3. SHOWING A QUESTION
// ---------------------------------------------------------------------

function nextQuestion() {
  // No countries left? Then you answered them all — you win!
  if (game.queue.length === 0) {
    endGame(true);
    return;
  }

  game.current = game.queue.pop(); // take the last country from the queue
  game.questionNumber++;

  document.getElementById("feedback").textContent = "";
  document.getElementById("feedback").className = "feedback";
  document.getElementById("progress-bar").style.width =
    ((game.questionNumber - 1) / game.pool.length * 100) + "%";
  document.getElementById("question-count").textContent =
    "Question " + game.questionNumber + " of " + game.pool.length;

  showPrompt(game.current);

  if (game.type.answer === "map-click") {
    clearMapMarks();
  } else if (game.type.answer === "map-drag") {
    clearMapMarks();
    createDragPiece(game.current.code, handleDrop);
  } else {
    showChoices(game.current);
  }

  game.waiting = false; // now we accept an answer
}

// Fills the question card: a flag picture or a big word.
function showPrompt(country) {
  const label = document.getElementById("question-label");
  const prompt = document.getElementById("question-prompt");
  prompt.innerHTML = "";
  label.textContent = game.type.label;

  if (game.type.prompt === "flag") {
    const img = document.createElement("img");
    img.className = "flag";
    img.src = flagPath(country);
    img.alt = "A flag — which country is it?"; // don't put the answer in alt text!
    prompt.appendChild(img);
  } else {
    const word = document.createElement("p");
    word.className = "prompt-word";
    word.textContent = game.type.prompt === "capital" ? country.capital : country.name;
    if (game.modeId === "country-capital") word.textContent += "?";
    prompt.appendChild(word);
  }

  // Play the "pop in" animation again: remove the class, force the
  // browser to notice (reading offsetWidth does that), add it back.
  const card = document.getElementById("question");
  card.classList.remove("pop", "shake");
  void card.offsetWidth;
  card.classList.add("pop");
}


// ---------------------------------------------------------------------
// 4. MULTIPLE CHOICE (the four answer buttons)
// ---------------------------------------------------------------------

// Picks 3 wrong answers. We prefer countries from the same continent,
// because "Is this flag Chad or Romania?" is a better question than
// "Is it Chad or Japan?".
function pickWrongAnswers(answer) {
  const others = game.pool.filter(function (c) { return c.code !== answer.code; });
  const sameContinent = others.filter(function (c) { return c.continent === answer.continent; });
  const candidates = sameContinent.length >= 3 ? sameContinent : others;
  return shuffle(candidates).slice(0, 3);
}

function showChoices(country) {
  const box = document.getElementById("choices");
  box.innerHTML = "";

  const options = shuffle([country].concat(pickWrongAnswers(country)));

  options.forEach(function (option, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.dataset.code = option.code;
    button.innerHTML =
      '<span class="choice__key">' + (index + 1) + "</span>" +
      '<span class="choice__text"></span>';
    // textContent (not innerHTML) for data: safe, and handles ' and " fine
    button.querySelector(".choice__text").textContent =
      game.type.answer === "capital" ? option.capital : option.name;
    button.style.setProperty("--d", index); // for the staggered animation
    button.addEventListener("click", function () {
      handleChoice(option.code);
    });
    box.appendChild(button);
  });
}

function handleChoice(code) {
  if (game.waiting) return; // ignore extra clicks during the pause
  const isCorrect = code === game.current.code;

  // Colour the buttons: the right one green, a wrong pick red,
  // and make the rest a bit faded.
  document.querySelectorAll(".choice").forEach(function (button) {
    button.disabled = true;
    if (button.dataset.code === game.current.code) {
      button.classList.add("is-correct");
    } else if (button.dataset.code === code) {
      button.classList.add("is-wrong");
    } else {
      button.classList.add("is-faded");
    }
  });

  submitAnswer(isCorrect, null);
}

// Keys 1–4 also pick an answer.
document.addEventListener("keydown", function (event) {
  const onGameScreen = document.getElementById("game").classList.contains("active");
  if (!onGameScreen || game.waiting || isMapGame()) return;
  const number = parseInt(event.key, 10);
  const buttons = document.querySelectorAll(".choice");
  if (number >= 1 && number <= buttons.length) {
    handleChoice(buttons[number - 1].dataset.code);
  }
});


// ---------------------------------------------------------------------
// 5. MAP ANSWERS (click and drag)
// ---------------------------------------------------------------------

function handleMapClick(code) {
  if (game.waiting || game.type.answer !== "map-click") return;
  const isCorrect = code === game.current.code;

  if (isCorrect) {
    markCountry(code, "is-correct");
    showAnswerRing(code);
    submitAnswer(true, null);
  } else {
    markCountry(code, "is-wrong");
    markCountry(game.current.code, "is-answer");
    showAnswerRing(game.current.code);
    submitAnswer(false, "You clicked " + MAP_FEATURES[code].name + ".");
  }
}

function handleDrop(dropPoint, piece) {
  if (game.waiting) return;
  const isCorrect = isDropCorrect(game.current.code, dropPoint);

  if (isCorrect) {
    piece.setState("is-correct");
    markCountry(game.current.code, "is-correct");
    piece.snapHome(dropPoint);
    submitAnswer(true, null);
  } else {
    piece.setState("is-wrong");
    markCountry(game.current.code, "is-answer");
    showAnswerRing(game.current.code);
    // After a moment, slide the piece to where it really belongs.
    setTimeout(function () { piece.snapHome(dropPoint); }, 600);
    submitAnswer(false, "Not there!");
  }
}


// ---------------------------------------------------------------------
// 6. CHECKING AN ANSWER (the same for every game mode)
// ---------------------------------------------------------------------

function submitAnswer(isCorrect, extraText) {
  game.waiting = true;
  const country = game.current;
  const feedback = document.getElementById("feedback");

  // Always show the full facts, so you learn something either way.
  const facts = country.name + " — capital: " + capitalText(country);

  if (isCorrect) {
    game.correct++;
    game.streak++;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    feedback.textContent = "✓ Correct! " + facts;
    feedback.className = "feedback is-correct";
  } else {
    game.wrong++;
    game.lives--;
    game.streak = 0;
    game.mistakes.push(country);
    feedback.textContent = "✗ " + (extraText ? extraText + " " : "") + "The answer: " + facts;
    feedback.className = "feedback is-wrong";
    loseLifeAnimation();
  }

  updateScoreboard();

  // Wait a moment so the player can read the feedback.
  // Wrong answers wait longer — that's when there's most to learn.
  let pause = isCorrect ? 1000 : 2400;
  if (isMapGame()) pause += 400;

  game.pauseId = setTimeout(function () {
    if (game.lives <= 0) {
      endGame(false);
    } else {
      nextQuestion();
    }
  }, pause);
}


// ---------------------------------------------------------------------
// 7. LIVES AND SCOREBOARD
// ---------------------------------------------------------------------

function drawLives() {
  const box = document.getElementById("lives");
  box.innerHTML = "";
  for (let i = 0; i < MAX_LIVES; i++) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.textContent = "♥";
    box.appendChild(heart);
  }
  box.setAttribute("aria-label", MAX_LIVES + " lives left");
}

function loseLifeAnimation() {
  // The hearts are lost from right to left.
  const hearts = document.querySelectorAll("#lives .heart");
  const heart = hearts[game.lives]; // e.g. 2 lives left -> heart number 2 (the 3rd) goes
  if (heart) heart.classList.add("lost");
  document.getElementById("lives").setAttribute("aria-label", game.lives + " lives left");

  const card = document.getElementById("question");
  card.classList.remove("pop", "shake");
  void card.offsetWidth;
  card.classList.add("shake");
}

function updateScoreboard() {
  document.getElementById("correct-count").textContent = game.correct;
  document.getElementById("wrong-count").textContent = game.wrong;
  document.getElementById("streak-count").textContent = game.streak;
}


// ---------------------------------------------------------------------
// 8. END OF THE GAME — the results screen
// ---------------------------------------------------------------------

// The best score is saved separately for each mode + region choice.
function bestScoreKey() {
  return "geoquest-best-" + game.modeId + "-" + game.regions.slice().sort().join("+");
}

function loadBestScore() {
  try {
    return parseInt(localStorage.getItem(bestScoreKey()), 10) || 0;
  } catch (error) {
    return 0;
  }
}

function saveBestScore(score) {
  try {
    localStorage.setItem(bestScoreKey(), score);
  } catch (error) {
    // Can't save: no problem, the game still works.
  }
}

function endGame(answeredEverything) {
  stopGame();
  const seconds = secondsPlayed();
  const answered = game.correct + game.wrong;
  const accuracy = answered === 0 ? 0 : Math.round(game.correct / answered * 100);

  // Title and emoji
  if (answeredEverything) {
    document.getElementById("results-emoji").textContent = "🏆";
    document.getElementById("results-title").textContent = "You did them all!";
    document.getElementById("results-subtitle").textContent =
      "You answered all " + game.pool.length + " countries before losing your lives.";
  } else {
    document.getElementById("results-emoji").textContent = game.correct >= 10 ? "🌟" : "🌍";
    document.getElementById("results-title").textContent = "Game over";
    document.getElementById("results-subtitle").textContent =
      "You made 3 mistakes. Here's how you did:";
  }

  // The numbers
  document.getElementById("result-correct").textContent = game.correct;
  document.getElementById("result-wrong").textContent = game.wrong;
  document.getElementById("result-accuracy").textContent = accuracy + "%";
  document.getElementById("result-time").textContent = formatTime(seconds);
  document.getElementById("result-streak").textContent = game.bestStreak;

  // Best score
  const oldBest = loadBestScore();
  const bestText = document.getElementById("results-best");
  if (game.correct > oldBest) {
    saveBestScore(game.correct);
    bestText.textContent = oldBest > 0
      ? "🎉 New best score! (before: " + oldBest + ")"
      : "🎉 Your first score for this game: " + game.correct;
    bestText.className = "results__best is-new";
  } else {
    bestText.textContent = "Your best for this game and region: " + oldBest;
    bestText.className = "results__best";
  }

  // The list of mistakes, with flag + name + capital, to learn from.
  const list = document.getElementById("mistake-list");
  list.innerHTML = "";
  game.mistakes.forEach(function (country) {
    const item = document.createElement("li");
    item.className = "mistake";
    const img = document.createElement("img");
    img.src = flagPath(country);
    img.alt = "";
    const text = document.createElement("span");
    text.innerHTML = "<strong></strong><span class='muted'></span>";
    text.querySelector("strong").textContent = country.name;
    text.querySelector(".muted").textContent = " — " + capitalText(country) + " · " + country.continent;
    item.appendChild(img);
    item.appendChild(text);
    list.appendChild(item);
  });
  document.getElementById("mistakes").hidden = game.mistakes.length === 0;

  showScreen("results");
}

// Buttons on the game and results screens
document.getElementById("quit-button").addEventListener("click", function () {
  stopGame();
  showScreen("menu");
});

document.getElementById("play-again").addEventListener("click", function () {
  startQuiz(game.modeId, game.regions);
});

document.getElementById("back-to-start").addEventListener("click", function () {
  showScreen("menu");
});

// Zoom buttons above the map
document.getElementById("zoom-in").addEventListener("click", function () { zoomMap(1 / 1.5); });
document.getElementById("zoom-out").addEventListener("click", function () { zoomMap(1.5); });
document.getElementById("zoom-reset").addEventListener("click", resetMapZoom);
