/* Practice + mock exam engine. Works for any certification: reads window.CERT (config) and window.QB (questions).
   No server, no login: progress is kept in this browser (localStorage). */
(function () {
  "use strict";
  var C = window.CERT, B = window.BTPT, esc = B.esc, fmt = B.fmt, shuffle = B.shuffle;
  var QB = (window.QB || []).map(function (q, i) { q.id = hash(q.q); q.n = i; return q; });
  var DOMAINS = {}; Object.keys(C.domains).forEach(function (d) { DOMAINS[d] = C.domains[d].name; });
  var KEY = "btpt-" + C.id + "-progress";
  var LETTERS = ["A", "B", "C", "D", "E"];
  var PASS = (C.domainPassPct || 80) / 100;
  var mockTotal = Object.keys(C.mockMix).reduce(function (a, d) { return a + C.mockMix[d]; }, 0);

  var $ = function (id) { return document.getElementById(id); };
  var app = $("app");
  var state = null, timer = null;

  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return "q" + (h >>> 0).toString(36); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { q: {}, history: [] }; } catch (e) { return { q: {}, history: [] }; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode */ } }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }
  function mmss(sec) { sec = Math.max(0, sec); var m = Math.floor(sec / 60), s = sec % 60; return m + ":" + (s < 10 ? "0" : "") + s; }
  function prepare(list) {
    return list.map(function (q) {
      var order = shuffle(q.o.map(function (_, i) { return i; }));
      return { q: q, order: order, correct: order.indexOf(0), pick: null, flag: false };
    });
  }

  /* ---------- menu ---------- */
  function setup() {
    stopTimer();
    var data = load();
    var wrongIds = Object.keys(data.q).filter(function (id) { return data.q[id].lastWrong; });
    var known = {}; QB.forEach(function (q) { known[q.id] = 1; });
    wrongIds = wrongIds.filter(function (id) { return known[id]; });
    var counts = {}; Object.keys(DOMAINS).forEach(function (d) { counts[d] = 0; }); QB.forEach(function (q) { counts[q.d]++; });

    var mastery = Object.keys(DOMAINS).map(function (d) {
      var seen = 0, right = 0;
      QB.forEach(function (q) { if (q.d == d && data.q[q.id]) { seen += data.q[q.id].seen; right += data.q[q.id].right; } });
      var p = pct(right, seen);
      return "<tr><td>D" + d + " " + esc(DOMAINS[d]) + "</td><td>" + counts[d] + "</td><td>" +
        (seen ? "<div class='prog' style='margin:6px 0 2px'><div style='width:" + p + "%'></div></div>" + p + "% <span class='sub'>(" + right + "/" + seen + ")</span>" : "<span class='sub'>not tried yet</span>") + "</td><td>" +
        (seen ? (p >= PASS * 100 ? "<span class='ok-t'>" + B.icon('check') + "ready</span>" : "<span class='bad-t'>reread</span>") : "") + "</td></tr>";
    }).join("");

    var hist = data.history.slice(-8).reverse().map(function (h) {
      return "<tr><td>" + esc(h.when) + "</td><td>" + esc(h.mode) + "</td><td>" + h.right + "/" + h.total + " (" + pct(h.right, h.total) + "%)</td></tr>";
    }).join("");

    app.innerHTML =
      "<span class='eyebrow'>" + esc(C.code) + " · practice</span>" +
      "<h1>Practice questions and mock exam</h1>" +
      "<p class='lead'>" + QB.length + " original exam-style questions, single-select, each with an explanation of why the right answer is right and the tempting ones aren't. Progress stays in this browser.</p>" +
      "<div class='cards'>" +
      "<div class='card reveal' style='--d:0'><div class='ico'>" + B.icon('target') + "</div><h3>Practice a domain</h3><p>Instant feedback after every question. Get 8/10 before moving on.</p>" +
      "<p><label>Domain<select id='dom'><option value='all'>All domains</option>" +
      Object.keys(DOMAINS).map(function (d) { return "<option value='" + d + "'>D" + d + " " + esc(DOMAINS[d]) + " (" + counts[d] + ")</option>"; }).join("") +
      "</select></label></p><p><label>How many<select id='cnt'><option>10</option><option>20</option><option value='999'>All of them</option></select></label></p>" +
      "<button class='btn hot' id='goPractice'>Start practice " + B.icon('arrow') + "</button></div>" +
      "<div class='card reveal' style='--d:1'><div class='ico'>" + B.icon('clock') + "</div><h3>Mock exam</h3><p>" + mockTotal + " questions weighted like the real exam (" +
      Object.keys(C.mockMix).map(function (d) { return "D" + d + " " + C.mockMix[d]; }).join(", ") + "). " + C.exam.minutes + "-minute timer. Answers at the end, like the real thing.</p>" +
      "<p class='sub' style='font-size:14px'>Do it in one sitting, like the real exam.</p>" +
      "<button class='btn' id='goMock'>Start mock exam " + B.icon('arrow') + "</button></div>" +
      "<div class='card reveal' style='--d:2'><div class='ico'>" + B.icon('repeat') + "</div><h3>Retry my mistakes</h3><p>Only questions you got wrong the last time you saw them.</p>" +
      "<p><b style='font-size:44px;letter-spacing:-.04em'>" + wrongIds.length + "</b> <span class='sub'>to retry</span></p>" +
      "<button class='btn' id='goWrong'" + (wrongIds.length ? "" : " disabled") + ">Retry mistakes " + B.icon('arrow') + "</button></div>" +
      "</div>" +
      "<h2>Your progress</h2><table><tr><th>Domain</th><th>Questions</th><th style='min-width:160px'>Your accuracy</th><th></th></tr>" + mastery + "</table>" +
      (hist ? "<h3>Recent attempts</h3><table><tr><th>When</th><th>Mode</th><th>Score</th></tr>" + hist + "</table>" : "") +
      "<div class='box tip'><b>Keyboard:</b> 1–4 or A–D to answer · Enter or → next · ← previous · F flag (mock exam).</div>" +
      "<p class='noprint'><button class='btn ghost' id='reset'>Reset my progress</button></p>";

    $("goPractice").onclick = function () {
      var d = $("dom").value, n = +$("cnt").value;
      var pool = QB.filter(function (q) { return d === "all" || q.d == d; });
      start("practice", shuffle(pool).slice(0, n), d === "all" ? "Practice: all domains" : "Practice: D" + d);
    };
    $("goMock").onclick = function () {
      var list = [];
      Object.keys(C.mockMix).forEach(function (d) { list = list.concat(shuffle(QB.filter(function (q) { return q.d == d; })).slice(0, C.mockMix[d])); });
      start("mock", shuffle(list), "Mock exam");
    };
    $("goWrong").onclick = function () {
      var ids = {}; wrongIds.forEach(function (id) { ids[id] = 1; });
      start("practice", shuffle(QB.filter(function (q) { return ids[q.id]; })), "Retry mistakes");
    };
    $("reset").onclick = function () { if (confirm("Delete your saved " + C.code + " progress in this browser?")) { localStorage.removeItem(KEY); setup(); } };
    B.reveal();
  }

  /* ---------- quiz ---------- */
  function start(mode, list, label) {
    if (!list.length) return;
    state = { mode: mode, label: label, items: prepare(list), i: 0, revealed: false, end: mode === "mock" ? Date.now() + C.exam.minutes * 60000 : 0 };
    if (mode === "mock") startTimer();
    render(); window.scrollTo({ top: 0 });
  }
  function startTimer() {
    stopTimer();
    timer = setInterval(function () {
      var left = Math.round((state.end - Date.now()) / 1000), el = $("clock");
      if (el) { el.textContent = mmss(left); el.style.color = left < 600 ? "var(--bad)" : ""; }
      if (left <= 0) { stopTimer(); alert("Time is up. Your answers will be marked now."); finish(); }
    }, 1000);
  }
  function stopTimer() { if (timer) clearInterval(timer); timer = null; }

  function render() {
    var s = state, it = s.items[s.i], q = it.q, mock = s.mode === "mock";
    var answered = s.items.filter(function (x) { return x.pick !== null; }).length;
    var opts = it.order.map(function (oi, k) {
      var cls = "opt";
      if (!mock && s.revealed) { if (k === it.correct) cls += " right"; else if (k === it.pick) cls += " wrong"; }
      if (mock && it.pick === k) cls += " picked";
      return "<button class='" + cls + "' data-k='" + k + "'" + (!mock && s.revealed ? " disabled" : "") + "><span class='l'>" + LETTERS[k] + "</span><span>" + fmt(q.o[oi]) + "</span></button>";
    }).join("");
    var feedback = "";
    if (!mock && s.revealed) {
      var ok = it.pick === it.correct;
      feedback = "<div class='box fb " + (ok ? "win" : "trap") + "'><b>" + (ok ? "Correct." : "Not quite. It's " + LETTERS[it.correct] + ".") + "</b> " + fmt(q.x) + "</div>";
    }
    var navGrid = mock ? "<div class='qgrid'>" + s.items.map(function (x, k) {
      return "<button data-go='" + k + "' class='" + (k === s.i ? "cur " : "") + (x.pick !== null ? "done " : "") + (x.flag ? "flag" : "") + "'>" + (k + 1) + "</button>";
    }).join("") + "</div>" : "";

    app.innerHTML =
      "<div class='qbar'><span><b>" + esc(s.label) + "</b> · " + (s.i + 1) + " of " + s.items.length + "</span>" +
      (mock ? "<span>Answered " + answered + "/" + s.items.length + " · " + B.icon('clock') + " <b id='clock'>" + mmss(Math.round((s.end - Date.now()) / 1000)) + "</b></span>" : "<span>Score: <b>" + scoreSoFar() + "</b></span>") + "</div>" +
      "<div class='prog'><div style='width:" + pct(s.i + (s.revealed || mock ? 1 : 0), s.items.length) + "%'></div></div>" +
      "<div class='qcard'>" +
      "<p class='sub' style='margin:18px 0 4px;font-size:14px'>Domain " + q.d + " · " + esc(DOMAINS[q.d]) + " · Task " + esc(q.t) + "</p>" +
      "<div class='qtext'>" + fmt(q.q) + "</div><div class='opts'>" + opts + "</div>" + feedback + "</div>" +
      "<div class='qnav'>" +
      (mock ? "<button class='btn ghost' id='prev'" + (s.i ? "" : " disabled") + ">" + B.icon('back') + " Back</button><button class='btn ghost' id='flag'>" + (it.flag ? "Unflag" : B.icon('flag') + " Flag") + "</button>" : "<button class='btn ghost' id='quit'>End & see results</button>") +
      (mock ? (s.i < s.items.length - 1 ? "<button class='btn' id='next'>Next " + B.icon('arrow') + "</button>" : "") + "<button class='btn hot' id='submit' style='margin-left:auto'>Submit exam</button>"
        : (s.revealed ? "<button class='btn hot' id='next' style='margin-left:auto'>" + (s.i < s.items.length - 1 ? "Next " + B.icon('arrow') + "" : "See results") + "</button>" : "")) +
      "</div>" + navGrid;

    app.querySelectorAll(".opt").forEach(function (b) { b.onclick = function () { choose(+b.getAttribute("data-k")); }; });
    app.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { s.i = +b.getAttribute("data-go"); render(); }; });
    if ($("next")) $("next").onclick = next;
    if ($("prev")) $("prev").onclick = function () { s.i--; render(); };
    if ($("flag")) $("flag").onclick = function () { it.flag = !it.flag; render(); };
    if ($("quit")) $("quit").onclick = finish;
    if ($("submit")) $("submit").onclick = function () {
      var left = s.items.filter(function (x) { return x.pick === null; }).length, flagged = s.items.filter(function (x) { return x.flag; }).length;
      if (confirm("Submit the exam?" + (left ? "\n" + left + " unanswered (they count as wrong)." : "") + (flagged ? "\n" + flagged + " flagged." : ""))) finish();
    };
  }
  function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
  function scoreSoFar() {
    var done = state.items.filter(function (x) { return x.pick !== null; });
    return done.filter(function (x) { return x.pick === x.correct; }).length + "/" + done.length;
  }
  function choose(k) {
    var s = state, it = s.items[s.i];
    if (k >= it.order.length) return;
    if (s.mode === "mock") { it.pick = k; render(); return; }
    if (s.revealed) return;
    it.pick = k; s.revealed = true; render();
  }
  function next() {
    var s = state;
    if (s.i >= s.items.length - 1) { finish(); return; }
    s.i++; s.revealed = false; render();
  }

  /* ---------- results ---------- */
  function finish() {
    stopTimer();
    var s = state, data = load();
    var done = s.mode === "mock" ? s.items : s.items.filter(function (x) { return x.pick !== null; });
    if (!done.length) { state = null; setup(); return; }
    var right = 0, per = {};
    done.forEach(function (x) {
      var ok = x.pick === x.correct; if (ok) right++;
      var d = x.q.d; per[d] = per[d] || { r: 0, t: 0 }; per[d].t++; if (ok) per[d].r++;
      if (x.pick !== null) { var rec = data.q[x.q.id] || { seen: 0, right: 0 }; rec.seen++; if (ok) rec.right++; rec.lastWrong = !ok; data.q[x.q.id] = rec; }
    });
    var now = new Date();
    data.history.push({ when: now.toLocaleDateString() + " " + now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), mode: s.label, right: right, total: done.length });
    save(data);

    var p = right / done.length, mock = s.mode === "mock";
    var max = C.exam.scaleMax || 1000, floor = Math.round(max / 10);
    var lo = Math.round(floor + p * (max - floor)), hi = Math.round(p * max);
    var est = Math.min(lo, hi) + "–" + Math.max(lo, hi);
    var pass = Math.min(lo, hi) >= C.exam.passMark, near = Math.max(lo, hi) >= C.exam.passMark;
    var good = mock ? pass : p >= PASS;
    var verdict = mock ? (pass ? "On track to pass." : near ? "Borderline. Reread the weaker domains." : "Not there yet. Review the explanations below.")
      : (p >= PASS ? (p === 1 ? "Perfect score." : "Passed the 8/10 rule. Move to the next domain.") : "Below 8/10. Reread, then retry your mistakes.");

    var rows = Object.keys(per).sort().map(function (d) {
      var pp = pct(per[d].r, per[d].t);
      return "<tr><td>D" + d + " " + esc(DOMAINS[d]) + "</td><td>" + per[d].r + "/" + per[d].t + "</td><td style='min-width:140px'><div class='prog' style='margin:6px 0 2px'><div style='width:" + pp + "%'></div></div>" + pp + "%</td><td>" +
        (pp >= PASS * 100 ? "<span class='ok-t'>" + B.icon('check') + "strong</span>" : "<span class='bad-t'>reread</span>") + "</td></tr>";
    }).join("");
    var wrong = done.filter(function (x) { return x.pick !== x.correct; });
    var review = wrong.map(function (x) {
      return "<div class='box reveal'><p class='sub' style='margin:0;font-size:14px'>Domain " + x.q.d + " · Task " + esc(x.q.t) + "</p><p><b>" + fmt(x.q.q) + "</b></p>" +
        (x.pick !== null ? "<p class='bad-t'>" + B.icon('x') + " You picked: " + fmt(x.q.o[x.order[x.pick]]) + "</p>" : "<p class='bad-t'>" + B.icon('x') + " Not answered</p>") +
        "<p class='ok-t'>" + B.icon('check') + " Correct: " + fmt(x.q.o[0]) + "</p><p>" + fmt(x.q.x) + "</p></div>";
    }).join("");

    app.innerHTML =
      "<span class='eyebrow'>" + esc(s.label) + " · results</span>" +
      "<div class='resulthead'><div class='ring' id='ring'><b>" + Math.round(p * 100) + "%</b></div><div>" +
      "<p class='verdict'>" + verdict + "</p><p class='sub' style='margin:6px 0 0'>" + right + " of " + done.length + " correct" +
      (mock ? " · estimated scaled score ≈ <b>" + est + "</b> (pass " + C.exam.passMark + ")" : "") + "</p></div></div>" +
      (mock ? "<div class='box tip'><b>About the estimate:</b> real exam scaling isn't published, so this is a rough guide. Aim for 80%+ for a safe margin.</div>" : "") +
      "<table><tr><th>Domain</th><th>Correct</th><th>%</th><th></th></tr>" + rows + "</table>" +
      "<p style='display:flex;gap:10px;flex-wrap:wrap'><button class='btn' id='again'>Back to menu</button>" + (wrong.length ? "<button class='btn hot' id='retry'>Retry these " + wrong.length + " mistakes</button>" : "") + "<a class='btn ghost' href='notes.html'>Open the notes</a></p>" +
      (wrong.length ? "<h2>Where it went wrong</h2>" + review : "<div class='box win'><b>Nothing to review.</b> Every answer was correct.</div>");

    var ring = $("ring"), target = Math.round(p * 100), t0 = performance.now();
    (function step(t) { var k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3); ring.style.background = "conic-gradient(" + (good ? "var(--ok)" : "var(--accent)") + " " + target * e + "%, var(--bg2) 0)"; if (k < 1) requestAnimationFrame(step); })(t0);
    $("again").onclick = setup;
    if ($("retry")) $("retry").onclick = function () { start("practice", wrong.map(function (x) { return x.q; }), "Retry mistakes"); };
    state = null; window.scrollTo({ top: 0 }); B.reveal();
  }

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", function (e) {
    if (!state || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName)) return;
    var k = e.key.toUpperCase(), idx = "1234".indexOf(k); if (idx < 0) idx = "ABCD".indexOf(k);
    if (idx >= 0 && k.length === 1) { choose(idx); return; }
    if ((e.key === "Enter" || e.key === "ArrowRight") && $("next")) { e.preventDefault(); $("next").click(); }
    else if (e.key === "ArrowLeft" && $("prev") && !$("prev").disabled) $("prev").click();
    else if (k === "F" && $("flag")) $("flag").click();
  });
  window.addEventListener("beforeunload", function (e) { if (state && state.mode === "mock") { e.preventDefault(); e.returnValue = ""; } });
  setup();
})();
