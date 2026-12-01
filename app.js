(function () {
  "use strict";

  var LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  // Case choices per mode. "both" only makes sense in sequence mode; "mixed" only in random mode.
  var CASE_CHOICES = {
    sequence: [["upper", "ABC"], ["lower", "abc"], ["both", "Aa"]],
    random:   [["upper", "ABC"], ["lower", "abc"], ["mixed", "Ab"]]
  };

  var state = {
    mode: "sequence",
    caseSetting: { sequence: "upper", random: "upper" },
    // sequence mode
    index: 0,
    // random mode
    queue: [] // cards of the form {letter, upper}
  };

  var $card = document.getElementById("card");
  var $status = document.getElementById("status");
  var $controls = document.getElementById("controls");
  var $caseOptions = document.getElementById("case-options");
  var $modes = document.getElementById("modes");

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  // Build a fresh shuffled round. Mixed = all 26 uppercase + all 26 lowercase (52 cards).
  function newRound() {
    var c = state.caseSetting.random, cards = [];
    LETTERS.forEach(function (l) {
      if (c !== "lower") cards.push({ letter: l, upper: true });
      if (c !== "upper") cards.push({ letter: l, upper: false });
    });
    state.queue = shuffle(cards);
  }

  function restart() {
    if (state.mode === "sequence") {
      state.index = 0;
    } else {
      newRound();
    }
    render();
  }

  function showMessage(text, sub) {
    $card.className = "message";
    $card.innerHTML = "";
    var d = document.createElement("div");
    d.textContent = text;
    $card.appendChild(d);
    if (sub) {
      var s = document.createElement("div");
      s.className = "sub";
      s.textContent = sub;
      $card.appendChild(s);
    }
  }

  function showLetter(letter, which) {
    $card.className = which === "both" ? "both" : "";
    if (which === "upper") $card.textContent = letter;
    else if (which === "lower") $card.textContent = letter.toLowerCase();
    else $card.textContent = letter + letter.toLowerCase();
  }

  function button(cls, label, aria, handler, disabled) {
    var b = document.createElement("button");
    b.className = cls;
    b.textContent = label;
    b.setAttribute("aria-label", aria);
    b.disabled = !!disabled;
    b.addEventListener("click", handler);
    return b;
  }

  function renderCaseOptions() {
    $caseOptions.innerHTML = "";
    CASE_CHOICES[state.mode].forEach(function (c) {
      var b = document.createElement("button");
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(state.caseSetting[state.mode] === c[0]));
      b.textContent = c[1];
      b.addEventListener("click", function () {
        if (state.caseSetting[state.mode] === c[0]) return;
        state.caseSetting[state.mode] = c[0];
        restart(); // a new case setting always starts a new round
      });
      $caseOptions.appendChild(b);
    });
  }

  function render() {
    // mode tabs
    Array.prototype.forEach.call($modes.children, function (b) {
      b.setAttribute("aria-selected", String(b.dataset.mode === state.mode));
    });
    renderCaseOptions();
    $controls.innerHTML = "";

    if (state.mode === "sequence") {
      showLetter(LETTERS[state.index], state.caseSetting.sequence);
      $status.textContent = (state.index + 1) + " / " + LETTERS.length;
      $controls.appendChild(button("back", "◀", "Previous letter", prev, state.index === 0));
      $controls.appendChild(button("next", "▶", "Next letter", next, state.index === LETTERS.length - 1));
    } else {
      if (state.queue.length === 0) {
        showMessage("⭐ Great job! ⭐", "Round complete. Press ↻ to play again.");
        $status.textContent = "";
        return;
      }
      showLetter(state.queue[0].letter, state.queue[0].upper ? "upper" : "lower");
      $status.textContent = state.queue.length + " left in this round";
      $controls.appendChild(button("no", "✗", "Wrong, repeat later", wrong));
      $controls.appendChild(button("yes", "✓", "Correct, remove from round", right));
    }
  }

  function next() {
    if (state.index < LETTERS.length - 1) { state.index++; render(); }
  }
  function prev() {
    if (state.index > 0) { state.index--; render(); }
  }
  function right() {
    state.queue.shift();
    render();
  }
  function wrong() {
    // Keep the card in the round: send it to the back of the line.
    state.queue.push(state.queue.shift());
    render();
  }

  Array.prototype.forEach.call($modes.children, function (b) {
    b.addEventListener("click", function () {
      if (state.mode === b.dataset.mode) return;
      state.mode = b.dataset.mode;
      restart();
    });
  });
  document.getElementById("refresh").addEventListener("click", restart);

  document.addEventListener("keydown", function (e) {
    if (state.mode === "sequence") {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    } else if (state.queue.length) {
      if (e.key === "ArrowRight") right();
      else if (e.key === "ArrowLeft") wrong();
    }
  });

  // Initialize both modes
  newRound();
  render();
})();
