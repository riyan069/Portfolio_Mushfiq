/* Dock: magnify icons near the pointer, mark the section on screen */
(function () {
  "use strict";
  var dock = document.getElementById("dock");
  if (!dock) return;
  var items = MS.$$(".dock__item", dock);

  // Magnification (only with a mouse or trackpad)
  var RANGE = 130, MAX = 0.55;
  function magnify(x) {
    items.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var d = Math.abs(x - (r.left + r.width / 2));
      var s = 1 + MAX * Math.max(0, 1 - d / RANGE);
      el.style.setProperty("--s", s.toFixed(3));
    });
  }
  function reset() {
    dock.classList.remove("is-magnifying");
    items.forEach(function (el) { el.style.setProperty("--s", "1"); });
  }
  dock.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || MS.reducedMotion()) return;
    dock.classList.add("is-magnifying");
    magnify(e.clientX);
  });
  dock.addEventListener("pointerleave", reset);

  // Active section
  var map = {};
  items.forEach(function (el) {
    var id = el.getAttribute("href").slice(1);
    if (document.getElementById(id)) map[id] = el;
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      items.forEach(function (el) { el.classList.remove("is-active"); el.removeAttribute("aria-current"); });
      var el = map[en.target.id];
      if (el) { el.classList.add("is-active"); el.setAttribute("aria-current", "true"); }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });

  // At the very bottom the middle band is over the footer, so mark Contact
  var last = items[items.length - 1];
  MS.onFrame(function () {
    var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (!atEnd) return;
    items.forEach(function (el) { el.classList.remove("is-active"); el.removeAttribute("aria-current"); });
    last.classList.add("is-active");
    last.setAttribute("aria-current", "true");
  });
})();
