/* Flashcards ("Trap Radar"): flip, then sort into "Got it" or "Again". "Again" cards come back later in the round. */
(function () {
  "use strict";
  var B = window.BTPT, fmt = B.fmt, esc = B.esc, C = window.CERT, ALL = window.CARDS || [];
  var $ = function (id) { return document.getElementById(id); };
  var app = $("app"), queue = [], known = 0, again = 0, deckName = "all", cur = null, busy = false;

  var decks = {}; ALL.forEach(function (c) { decks[c.k] = (decks[c.k] || 0) + 1; });

  function menu() {
    app.innerHTML =
      "<span class='eyebrow'>" + esc(C.code) + " · flashcards</span><h1>Flashcards</h1>" +
      "<p class='lead'>“The question says X” → “pick Y”. Read the front, guess, flip. Be honest: “Again” brings the card back later.</p>" +
      "<div class='cards'>" +
      "<button class='card' data-deck='all' style='text-align:left;font:inherit;cursor:pointer;width:100%'><div class='ico'>" + B.icon('cards') + "</div><h3>Everything</h3><p>" + ALL.length + " cards, shuffled.</p></button>" +
      Object.keys(decks).map(function (k) { return "<button class='card' data-deck='" + esc(k) + "' style='text-align:left;font:inherit;cursor:pointer;width:100%'><div class='ico'>" + B.icon({ "Keyword → answer": "search", "Exam vs today": "history", "Golden rule": "trophy", "Memory aid": "bulb" }[k] || "layers") + "</div><h3>" + esc(k) + "</h3><p>" + decks[k] + " cards</p></button>"; }).join("") +
      "</div><div class='box tip'><b>Keyboard:</b> Space flips · → or K = got it · ← or J = again.</div>";
    app.querySelectorAll("[data-deck]").forEach(function (b) { b.onclick = function () { begin(b.getAttribute("data-deck")); }; });
  }

  function begin(d) {
    deckName = d; known = 0; again = 0;
    queue = B.shuffle(ALL.filter(function (c) { return d === "all" || c.k === d; }));
    show(true);
  }

  function show(first) {
    if (!queue.length) return done();
    cur = queue[0];
    var total = known + queue.length;
    app.innerHTML =
      "<div class='qbar'><span><b>" + esc(deckName === "all" ? "Everything" : deckName) + "</b></span><span>Known " + known + " · Again " + again + " · " + queue.length + " left</span></div>" +
      "<div class='prog'><div style='width:" + Math.round(known / total * 100) + "%'></div></div>" +
      "<div class='fc-stage'><div class='fc in' id='card' tabindex='0' role='button' aria-label='Flip card'>" +
      "<div class='face front'><span class='deck'>" + esc(cur.k) + "</span><div class='txt'>" + fmt(cur.f) + "</div><span class='hint'>Click or press Space to flip</span></div>" +
      "<div class='face back'><span class='deck'>Answer</span><div class='txt'>" + fmt(cur.b) + "</div><span class='hint'>Did you get it?</span></div>" +
      "</div></div>" +
      "<div class='fc-ctrl'><button class='btn ghost' id='againBtn'>" + B.icon('repeat') + " Again</button><button class='btn ghost' id='flipBtn'>Flip</button><button class='btn hot' id='gotBtn'>" + B.icon('check') + " Got it</button></div>" +
      "<p style='text-align:center'><button class='btn ghost sm' id='menuBtn'>Change deck</button></p>";
    var card = $("card");
    card.onclick = flip; $("flipBtn").onclick = flip;
    $("gotBtn").onclick = function () { sort(true); };
    $("againBtn").onclick = function () { sort(false); };
    $("menuBtn").onclick = menu;
    busy = false;
  }
  function flip() { var c = $("card"); if (c) c.classList.toggle("flip"); }
  function sort(ok) {
    if (busy) return; busy = true;
    var c = $("card"), card = queue.shift();
    if (ok) known++; else { again++; queue.splice(Math.min(queue.length, 3 + Math.floor(Math.random() * 3)), 0, card); }
    c.classList.remove("in", "flip"); c.classList.add(ok ? "out-r" : "out-l");
    setTimeout(show, 330);
  }
  function done() {
    app.innerHTML = "<span class='eyebrow'>Deck finished</span><h1>" + (again === 0 ? "Deck finished with no misses." : "Deck finished. " + again + " card" + (again > 1 ? "s" : "") + " needed a second look.") + "</h1>" +
      "<p class='lead'>Next, try the practice questions under time pressure.</p><p style='display:flex;gap:10px;flex-wrap:wrap'><button class='btn hot' id='redo'>Go again</button><a class='btn' href='practice.html'>Practice questions " + B.icon('arrow') + "</a><button class='btn ghost' id='menuBtn'>Pick another deck</button></p>";
    $("redo").onclick = function () { begin(deckName); }; $("menuBtn").onclick = menu;
  }
  document.addEventListener("keydown", function (e) {
    if (!$("card") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === " ") { e.preventDefault(); flip(); }
    else if (e.key === "ArrowRight" || e.key.toLowerCase() === "k") sort(true);
    else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "j") sort(false);
  });
  menu();
})();
