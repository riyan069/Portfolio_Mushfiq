/* Shared helpers, available to every script as window.MS */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");

  window.MS = {
    $: function (sel, root) { return (root || document).querySelector(sel); },
    $$: function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); },
    clamp: function (v, min, max) { return Math.min(max, Math.max(min, v)); },
    lerp: function (a, b, t) { return a + (b - a) * t; },
    reducedMotion: function () { return reduced.matches; },
    finePointer: function () { return fine.matches; },
    /* Run fn on scroll and resize, at most once per frame */
    onFrame: function (fn) {
      var ticking = false;
      function run() { ticking = false; fn(); }
      function ask() { if (!ticking) { ticking = true; requestAnimationFrame(run); } }
      window.addEventListener("scroll", ask, { passive: true });
      window.addEventListener("resize", ask);
      ask();
      return ask;
    },
    /* Small pop-up message at the bottom of the screen */
    toast: function (text) {
      var el = document.getElementById("toast");
      if (!el) return;
      el.textContent = text;
      el.classList.add("is-on");
      clearTimeout(el._t);
      el._t = setTimeout(function () { el.classList.remove("is-on"); }, 2400);
    }
  };
})();
