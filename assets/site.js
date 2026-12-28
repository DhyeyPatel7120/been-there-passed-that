/* Been There, Passed That: shared site script (icons, header, footer, theme, subtle reveal, visitor counter). */
window.SITE = {
  name: "Been There, Passed That",
  tagline: "Exam notes from people who already sat it",
  repo: "https://github.com/DhyeyPatel7120/been-there-passed-that",
  // Visitor counting with GoatCounter (free, no cookies). Put your site code here, e.g. "beentherepassedthat".
  // Leave empty to turn counting off.
  goatcounter: "dhyey"
};

(function () {
  "use strict";
  var doc = document.documentElement, body = document.body;
  var root = body.getAttribute("data-root") || "";
  var page = body.getAttribute("data-page") || "";
  doc.classList.remove("no-js");
  window.BTPT = window.BTPT || {};

  /* ---------- icon set (24px line icons, drawn for this site) ---------- */
  var P = {
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    notebook: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12.5 8h3.5M12.5 12h3.5"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13 7l4 4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    repeat: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
    cards: '<rect x="3" y="7" width="13" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
    trap: '<path d="M12 3 2 21h20L12 3z"/><path d="M12 10v4M12 17.5v.01"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    layers: '<path d="M12 3 2 8l10 5 10-5-10-5z"/><path d="M2 13l10 5 10-5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    stamp: '<path d="M5 21h14M6 17h12v-3a2 2 0 0 0-2-2h-2l-1-5a1 1 0 1 0-2 0l-1 5H8a2 2 0 0 0-2 2v3z"/>'
  };
  BTPT.icon = function (name, cls) { return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[name] || "") + "</svg>"; };
  BTPT.icons = function (scope) { (scope || document).querySelectorAll("[data-icon]").forEach(function (el) { el.innerHTML = BTPT.icon(el.getAttribute("data-icon")); el.removeAttribute("data-icon"); }); };

  /* ---------- theme ---------- */
  var THEME_KEY = "btpt-theme";
  function systemDark() { return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches; }
  function applyTheme() {
    var t = localStorage.getItem(THEME_KEY) || "auto";
    doc.setAttribute("data-theme", t === "auto" ? (systemDark() ? "dark" : "light") : t);
    var b = document.getElementById("themeBtn"); if (b) b.innerHTML = BTPT.icon(doc.getAttribute("data-theme") === "dark" ? "sun" : "moon");
  }
  applyTheme();
  if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);

  /* ---------- header ---------- */
  var hdr = document.getElementById("hdr");
  if (hdr) {
    var cert = window.CERT, sub = "";
    if (cert) {
      var links = [["", "Overview"], ["notes.html", "Notes"], ["practice.html", "Practice & mock exam"], ["flashcards.html", "Flashcards"]];
      var cur = { overview: "", notes: "notes.html", practice: "practice.html", flashcards: "flashcards.html" }[page];
      sub = '<div class="subnav"><div class="in" style="max-width:1160px;margin:0 auto;display:flex;align-items:center">' +
        '<a class="crumb" href="./">' + cert.code + "</a>" +
        links.map(function (l) { return '<a class="sn' + (l[0] === cur ? " on" : "") + '" href="./' + l[0] + '">' + l[1] + "</a>"; }).join("") + "</div></div>";
    }
    hdr.className = "hdr";
    hdr.innerHTML = '<div class="in">' +
      '<a class="logo" href="' + root + 'index.html"><span class="mark">' + BTPT.icon("check") + "</span><span>" + SITE.name + "<small>" + SITE.tagline + "</small></span></a>" +
      '<nav class="nav"><a href="' + root + 'index.html#certs"' + (page === "home" ? ' class="on"' : "") + ">Certifications</a>" +
      '<a href="' + root + 'method.html"' + (page === "method" ? ' class="on"' : "") + ">Study with Claude</a></nav>" +
      '<button class="iconbtn" id="themeBtn" title="Switch light / dark" aria-label="Switch light or dark theme"></button></div>' + sub;
    applyTheme();
    document.getElementById("themeBtn").onclick = function () { localStorage.setItem(THEME_KEY, doc.getAttribute("data-theme") === "dark" ? "light" : "dark"); applyTheme(); };
  }

  /* ---------- footer ---------- */
  var ftr = document.getElementById("ftr");
  if (ftr) {
    ftr.className = "ftr";
    ftr.innerHTML = '<div class="in"><div><b style="color:var(--ink)">' + SITE.name + "</b><br>Free. No login. No premium tier.<br>" +
      '<span id="visits" class="count" hidden>' + BTPT.icon("eye") + '<span id="visitsN"></span></span></div>' +
      '<div style="max-width:560px">Unofficial study material, not affiliated with or endorsed by any exam provider. Product and exam names belong to their owners. Practice questions are original, written from public exam guides, and are not real exam questions. Always check the official exam guide.<br>' +
      '<a href="' + root + 'method.html">How this was made</a> · <a href="' + SITE.repo + '" rel="noopener">Source on GitHub</a> · <a href="' + SITE.repo + '/issues/new?title=Please%20add%20a%20certification%3A%20" rel="noopener">Request a certification</a></div></div>';
  }

  /* ---------- visitor counter (GoatCounter: no cookies, no personal data) ---------- */
  if (SITE.goatcounter && location.protocol.indexOf("http") === 0 && !/^(localhost|127\.)/.test(location.hostname)) {
    var gc = document.createElement("script");
    gc.async = true; gc.src = "https://gc.zgo.at/count.js";
    gc.setAttribute("data-goatcounter", "https://" + SITE.goatcounter + ".goatcounter.com/count");
    document.head.appendChild(gc);
    fetch("https://" + SITE.goatcounter + ".goatcounter.com/counter/TOTAL.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var c = d && (d.count_unique || d.count); if (!c) return;
      var label = String(c).replace(/\s/g, "") === "1" ? " visitor" : " visitors";
      var n = document.getElementById("visitsN"), v = document.getElementById("visits");
      if (n && v) { n.textContent = c + label + " so far"; v.hidden = false; }
      document.querySelectorAll("[data-visits]").forEach(function (el) { el.textContent = c; var h = el.closest("[hidden]"); if (h) { h.hidden = false; var t = h.lastChild; if (t && t.nodeType === 3) t.textContent = label; } });
    }).catch(function () {});
  }

  /* ---------- subtle reveal on scroll ---------- */
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  BTPT.reveal = function () {
    var els = document.querySelectorAll(".reveal:not(.shown)");
    if (!("IntersectionObserver" in window) || reduce) { els.forEach(function (e) { e.classList.add("shown"); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("shown"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
  };

  /* ---------- count-up figures ---------- */
  function countUp() {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var target = +el.getAttribute("data-count"), done = false;
      function run() {
        if (done) return; done = true;
        if (reduce) { el.textContent = target; return; }
        var t0 = performance.now(), dur = 900;
        (function step(t) { var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(target * e); if (p < 1) requestAnimationFrame(step); })(t0);
      }
      if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); io.disconnect(); } }); io.observe(el); } else run();
    });
  }

  /* ---------- copy buttons ---------- */
  document.querySelectorAll(".prompt button").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.parentNode.querySelector("pre").innerText;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1500); }, function () { b.textContent = "Select & copy"; });
    });
  });

  /* ---------- helpers ---------- */
  BTPT.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  BTPT.fmt = function (s) { return BTPT.esc(s).replace(/`([^`]+)`/g, "<code>$1</code>"); };
  BTPT.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  var started = false;
  function init() { if (started) return; started = true; BTPT.icons(); BTPT.reveal(); countUp(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
