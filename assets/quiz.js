/* Practice and mock exam engine. No server, no login: progress is kept in this browser (localStorage). */
(function () {
  "use strict";
  var QB = (window.QB || []).map(function (q, i) { q.id = hash(q.q); q.n = i; return q; });
  var DOMAINS = {
    1: "Agentic Architecture & Orchestration",
    2: "Tool Design & MCP Integration",
    3: "Claude Code Configuration & Workflows",
    4: "Prompt Engineering & Structured Output",
    5: "Context Management & Reliability"
  };
  var MOCK_MIX = { 1: 16, 2: 11, 3: 12, 4: 12, 5: 9 }; // exam weights 27/18/20/20/15 of 60
  var MOCK_MINUTES = 120;
  var KEY = "ccarf-practice-v1";
  var LETTERS = ["A", "B", "C", "D"];

  var $ = function (id) { return document.getElementById(id); };
  var app = $("app");
  var state = null, timer = null;

  /* ---------- helpers ---------- */
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return "q" + (h >>> 0).toString(36); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(s) { return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>"); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { q: {}, history: [] }; } catch (e) { return { q: {}, history: [] }; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode: ignore */ } }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }
  function mmss(sec) { sec = Math.max(0, sec); var m = Math.floor(sec / 60), s = sec % 60; return m + ":" + (s < 10 ? "0" : "") + s; }

  function prepare(list) {
    return list.map(function (q) {
      var order = shuffle([0, 1, 2, 3]);
      return { q: q, order: order, correct: order.indexOf(0), pick: null, flag: false };
    });
  }

  /* ---------- setup screen ---------- */
  function setup() {
    stopTimer();
    var data = load();
    var wrongIds = Object.keys(data.q).filter(function (id) { return data.q[id].lastWrong; });
    var counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    QB.forEach(function (q) { counts[q.d]++; });

    var mastery = Object.keys(DOMAINS).map(function (d) {
      var seen = 0, right = 0;
      QB.forEach(function (q) { if (q.d == d && data.q[q.id]) { seen += data.q[q.id].seen; right += data.q[q.id].right; } });
      var p = pct(right, seen);
      return "<tr><td>D" + d + " " + esc(DOMAINS[d]) + "</td><td>" + counts[d] + "</td><td>" +
        (seen ? p + "% <span class='sub'>(" + right + "/" + seen + ")</span>" : "<span class='sub'>not tried</span>") + "</td><td>" +
        (seen ? (p >= 80 ? "<span style='color:var(--ok)'>✔ ready</span>" : "<span style='color:var(--bad)'>revise</span>") : "") + "</td></tr>";
    }).join("");

    var hist = data.history.slice(-8).reverse().map(function (h) {
      return "<tr><td>" + esc(h.when) + "</td><td>" + esc(h.mode) + "</td><td>" + h.right + "/" + h.total + " (" + pct(h.right, h.total) + "%)</td></tr>";
    }).join("");

    app.innerHTML =
      "<h1>Practice questions</h1>" +
      "<p class='sub'>" + QB.length + " original exam-style questions across all 5 domains, single-select. Every answer comes with an explanation. Your progress stays in this browser only.</p>" +
      "<div class='cards'>" +
      "<div class='card'><b>Practice by domain</b><span>Instant feedback after every question. Aim for 8/10 before moving on.</span>" +
      "<p><label>Domain<br><select id='dom' style='width:100%;padding:6px'><option value='all'>All domains</option>" +
      Object.keys(DOMAINS).map(function (d) { return "<option value='" + d + "'>D" + d + " " + esc(DOMAINS[d]) + " (" + counts[d] + ")</option>"; }).join("") +
      "</select></label></p><p><label>Questions<br><select id='cnt' style='width:100%;padding:6px'><option>10</option><option>20</option><option value='999'>All in this domain</option></select></label></p>" +
      "<button class='btn' id='goPractice'>Start practice</button></div>" +
      "<div class='card'><b>Mock exam</b><span>60 questions weighted like the real exam (D1 16, D2 11, D3 12, D4 12, D5 9). 120-minute timer. Answers and explanations at the end.</span><p></p>" +
      "<button class='btn' id='goMock'>Start mock exam</button></div>" +
      "<div class='card'><b>Retry my mistakes</b><span>Only questions you got wrong last time you saw them.</span><p><b style='font-size:28px'>" + wrongIds.length + "</b> waiting</p>" +
      "<button class='btn' id='goWrong'" + (wrongIds.length ? "" : " disabled") + ">Retry mistakes</button></div>" +
      "</div>" +
      "<h2>Your progress</h2><table><tr><th>Domain</th><th>Questions</th><th>Your accuracy</th><th></th></tr>" + mastery + "</table>" +
      (hist ? "<h3>Recent attempts</h3><table><tr><th>When</th><th>Mode</th><th>Score</th></tr>" + hist + "</table>" : "") +
      "<p class='noprint'><button class='btn ghost' id='reset'>Reset my progress</button></p>" +
      "<div class='box tip'><b>Keyboard:</b> press 1–4 or A–D to answer, Enter or → for next, ← for previous, F to flag (mock exam).</div>";

    $("goPractice").onclick = function () {
      var d = $("dom").value, n = +$("cnt").value;
      var pool = QB.filter(function (q) { return d === "all" || q.d == d; });
      start("practice", shuffle(pool).slice(0, n), d === "all" ? "Practice: all domains" : "Practice: D" + d);
    };
    $("goMock").onclick = function () {
      var list = [];
      Object.keys(MOCK_MIX).forEach(function (d) {
        list = list.concat(shuffle(QB.filter(function (q) { return q.d == d; })).slice(0, MOCK_MIX[d]));
      });
      start("mock", shuffle(list), "Mock exam");
    };
    $("goWrong").onclick = function () {
      var ids = {}; wrongIds.forEach(function (id) { ids[id] = 1; });
      start("practice", shuffle(QB.filter(function (q) { return ids[q.id]; })), "Retry mistakes");
    };
    $("reset").onclick = function () {
      if (confirm("Delete your saved progress and history in this browser?")) { localStorage.removeItem(KEY); setup(); }
    };
  }

  /* ---------- quiz ---------- */
  function start(mode, list, label) {
    if (!list.length) return;
    state = { mode: mode, label: label, items: prepare(list), i: 0, revealed: false, end: mode === "mock" ? Date.now() + MOCK_MINUTES * 60000 : 0 };
    if (mode === "mock") startTimer();
    render();
    window.scrollTo(0, 0);
  }

  function startTimer() {
    stopTimer();
    timer = setInterval(function () {
      var left = Math.round((state.end - Date.now()) / 1000);
      var el = $("clock"); if (el) { el.textContent = mmss(left); el.style.color = left < 600 ? "var(--bad)" : ""; }
      if (left <= 0) { stopTimer(); alert("Time is up. Your exam will be marked now."); finish(); }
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
      feedback = "<div class='box " + (ok ? "win" : "trap") + "'><b>" + (ok ? "Correct." : "Not quite. The answer is " + LETTERS[it.correct] + ".") + "</b> " + fmt(q.x) + "</div>";
    }

    var navGrid = "";
    if (mock) {
      navGrid = "<div class='qgrid'>" + s.items.map(function (x, k) {
        return "<button data-go='" + k + "' class='" + (k === s.i ? "cur " : "") + (x.pick !== null ? "done " : "") + (x.flag ? "flag" : "") + "'>" + (k + 1) + "</button>";
      }).join("") + "</div>";
    }

    app.innerHTML =
      "<div class='qbar'><span><b>" + esc(s.label) + "</b> · Question " + (s.i + 1) + " of " + s.items.length + "</span>" +
      (mock ? "<span>Answered " + answered + "/" + s.items.length + " · ⏱ <b id='clock'>" + mmss(Math.round((s.end - Date.now()) / 1000)) + "</b></span>" : "<span>Score so far: " + scoreSoFar() + "</span>") +
      "</div>" +
      "<div class='prog'><div style='width:" + pct(s.i + (s.revealed || mock ? 1 : 0), s.items.length) + "%'></div></div>" +
      "<p class='sub' style='margin-top:14px'>Domain " + q.d + " · " + esc(DOMAINS[q.d]) + " · Task " + esc(q.t) + "</p>" +
      "<div class='qtext'>" + fmt(q.q) + "</div>" +
      "<div class='opts'>" + opts + "</div>" + feedback +
      "<div class='qnav'>" +
      (mock ? "<button class='btn ghost' id='prev'" + (s.i ? "" : " disabled") + ">← Previous</button><button class='btn ghost' id='flag'>" + (it.flag ? "Unflag" : "⚑ Flag") + "</button>" : "<button class='btn ghost' id='quit'>End and see results</button>") +
      (mock ? (s.i < s.items.length - 1 ? "<button class='btn' id='next'>Next →</button>" : "") + "<button class='btn' id='submit' style='margin-left:auto'>Submit exam</button>"
        : (s.revealed ? "<button class='btn' id='next' style='margin-left:auto'>" + (s.i < s.items.length - 1 ? "Next →" : "See results") + "</button>" : "")) +
      "</div>" + navGrid;

    Array.prototype.forEach.call(app.querySelectorAll(".opt"), function (b) { b.onclick = function () { choose(+b.getAttribute("data-k")); }; });
    Array.prototype.forEach.call(app.querySelectorAll("[data-go]"), function (b) { b.onclick = function () { s.i = +b.getAttribute("data-go"); render(); }; });
    if ($("next")) $("next").onclick = next;
    if ($("prev")) $("prev").onclick = function () { s.i--; render(); };
    if ($("flag")) $("flag").onclick = function () { it.flag = !it.flag; render(); };
    if ($("quit")) $("quit").onclick = finish;
    if ($("submit")) $("submit").onclick = function () {
      var left = s.items.filter(function (x) { return x.pick === null; }).length;
      var flagged = s.items.filter(function (x) { return x.flag; }).length;
      if (confirm("Submit the exam?" + (left ? "\n" + left + " question(s) are unanswered." : "") + (flagged ? "\n" + flagged + " question(s) are flagged." : ""))) finish();
    };
  }

  function scoreSoFar() {
    var done = state.items.filter(function (x) { return x.pick !== null; });
    var right = done.filter(function (x) { return x.pick === x.correct; }).length;
    return right + "/" + done.length;
  }

  function choose(k) {
    var s = state, it = s.items[s.i];
    if (s.mode === "mock") { it.pick = k; render(); return; }
    if (s.revealed) return;
    it.pick = k; s.revealed = true; render();
  }

  function next() {
    var s = state;
    if (s.i >= s.items.length - 1) { finish(); return; }
    s.i++; s.revealed = false; render(); window.scrollTo(0, 0);
  }

  /* ---------- results ---------- */
  function finish() {
    stopTimer();
    var s = state, data = load();
    var done = s.mode === "mock" ? s.items : s.items.filter(function (x) { return x.pick !== null; });
    if (!done.length) { setup(); return; }
    var right = 0, per = {};
    done.forEach(function (x) {
      var ok = x.pick === x.correct; if (ok) right++;
      var d = x.q.d; per[d] = per[d] || { r: 0, t: 0 }; per[d].t++; if (ok) per[d].r++;
      if (x.pick !== null) {
        var rec = data.q[x.q.id] || { seen: 0, right: 0 };
        rec.seen++; if (ok) rec.right++; rec.lastWrong = !ok; data.q[x.q.id] = rec;
      }
    });
    var now = new Date();
    data.history.push({ when: now.toLocaleDateString() + " " + now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), mode: s.label, right: right, total: done.length });
    save(data);

    var p = right / done.length;
    var lo = Math.round(100 + p * 900), hi = Math.round(p * 1000);
    var est = Math.min(lo, hi) + "–" + Math.max(lo, hi);
    var pass = Math.min(lo, hi) >= 720, near = Math.max(lo, hi) >= 720;

    var rows = Object.keys(per).sort().map(function (d) {
      var pp = pct(per[d].r, per[d].t);
      return "<tr><td>D" + d + " " + esc(DOMAINS[d]) + "</td><td>" + per[d].r + "/" + per[d].t + "</td><td>" + pp + "%</td><td>" +
        (pp >= 80 ? "<span style='color:var(--ok)'>✔ strong</span>" : "<span style='color:var(--bad)'>revise</span>") + "</td></tr>";
    }).join("");

    var wrong = done.filter(function (x) { return x.pick !== x.correct; });
    var review = wrong.map(function (x, k) {
      return "<div class='box'><p class='sub' style='margin:0'>Domain " + x.q.d + " · Task " + esc(x.q.t) + "</p><p><b>" + fmt(x.q.q) + "</b></p>" +
        (x.pick !== null ? "<p style='color:var(--bad)'>✘ Your answer: " + fmt(x.q.o[x.order[x.pick]]) + "</p>" : "<p style='color:var(--bad)'>✘ Not answered</p>") +
        "<p style='color:var(--ok)'>✔ Correct: " + fmt(x.q.o[0]) + "</p><p>" + fmt(x.q.x) + "</p></div>";
    }).join("");

    app.innerHTML =
      "<h1>" + esc(s.label) + ": results</h1>" +
      "<div class='grid'><div class='stat'><b>" + right + "/" + done.length + "</b>correct</div><div class='stat'><b>" + Math.round(p * 100) + "%</b>accuracy</div>" +
      (s.mode === "mock" ? "<div class='stat'><b>≈ " + est + "</b>estimated scaled score</div>" : "") + "</div>" +
      (s.mode === "mock" ? "<div class='box " + (pass ? "win" : near ? "tip" : "trap") + "'><b>" + (pass ? "On track to pass." : near ? "Borderline." : "Not there yet.") + "</b> The pass mark is 720. The real exam's scaling isn't published, so this is only a rough estimate. Aim for 80% or more (about 48/60) for a safe margin.</div>"
        : "<div class='box " + (p >= 0.8 ? "win" : "trap") + "'><b>" + (p >= 0.8 ? "Passed the 8/10 rule." : "Below 8/10.") + "</b> " + (p >= 0.8 ? "Move on to the next domain." : "Read the explanations below, revise those topics in the revision guide, then retry your mistakes.") + "</div>") +
      "<table><tr><th>Domain</th><th>Correct</th><th>%</th><th></th></tr>" + rows + "</table>" +
      "<p><button class='btn' id='again'>Back to practice menu</button> " + (wrong.length ? "<button class='btn ghost' id='retry'>Retry these " + wrong.length + " mistakes</button>" : "") + "</p>" +
      (wrong.length ? "<h2>Review your mistakes</h2>" + review : "<div class='box win'><b>Perfect score.</b> Nothing to review.</div>");

    $("again").onclick = setup;
    if ($("retry")) $("retry").onclick = function () { start("practice", wrong.map(function (x) { return x.q; }), "Retry mistakes"); };
    state = null;
    window.scrollTo(0, 0);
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
