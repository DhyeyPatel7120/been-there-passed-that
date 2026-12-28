/* Notes page: clean / handwritten switch, reading progress bar, active section in the side menu. */
(function () {
  "use strict";
  var KEY = "btpt-hand", doc = document.documentElement, notes = document.querySelector(".notes");
  var FONTS = "https://fonts.bunny.net/css?family=caveat:600,700|kalam:400,700&display=swap"; // privacy-friendly Google Fonts mirror
  function loadFonts() {
    if (document.getElementById("handFonts")) return;
    var l = document.createElement("link"); l.id = "handFonts"; l.rel = "stylesheet"; l.href = FONTS; document.head.appendChild(l);
  }
  function setHand(on, animate) {
    if (on) loadFonts();
    var go = function () {
      doc.classList.toggle("hand", on);
      localStorage.setItem(KEY, on ? "1" : "0");
      document.querySelectorAll("[data-mode]").forEach(function (b) { b.classList.toggle("on", (b.getAttribute("data-mode") === "hand") === on); });
      if (animate && notes) { notes.classList.remove("inking"); void notes.offsetWidth; notes.classList.add("inking"); }
    };
    if (animate && document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(go); else go();
  }
  document.querySelectorAll("[data-mode]").forEach(function (b) {
    b.addEventListener("click", function () { setHand(b.getAttribute("data-mode") === "hand", true); });
  });
  var pr = document.getElementById("printBtn"); if (pr) pr.onclick = function () { window.print(); };
  setHand(localStorage.getItem(KEY) === "1", false);

  /* reading progress */
  var bar = document.querySelector(".readbar");
  function onScroll() {
    if (!bar) return;
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* active section in TOC */
  var links = {}, toc = document.querySelectorAll(".toc a");
  toc.forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && links[e.target.id]) { toc.forEach(function (a) { a.classList.remove("on"); }); links[e.target.id].classList.add("on"); }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    document.querySelectorAll(".notes h2[id]").forEach(function (h) { io.observe(h); });
  }
})();
