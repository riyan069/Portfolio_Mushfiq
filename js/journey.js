/* Journey: fill the line as the timeline passes the middle of the screen,
   and light up each stop once the comet reaches its dot. */
(function () {
  "use strict";
  var tl = document.getElementById("timeline");
  if (!tl) return;
  var line = MS.$(".timeline__line", tl);
  var stops = MS.$$(".stop", tl);
  var p = 0, target = 0, raf = 0;

  function measure() {
    var r = tl.getBoundingClientRect();
    var mid = window.innerHeight * 0.6;
    target = MS.clamp((mid - r.top) / r.height, 0, 1);
    if (!raf) raf = requestAnimationFrame(step);
  }
  function step() {
    p = MS.reducedMotion() ? target : MS.lerp(p, target, 0.14);
    if (Math.abs(p - target) < 0.001) p = target;
    line.style.setProperty("--p", p.toFixed(4));
    var tip = tl.getBoundingClientRect().top + p * tl.offsetHeight;
    stops.forEach(function (s) {
      var dot = s.getBoundingClientRect().top + 34;
      s.classList.toggle("is-lit", dot <= tip + 2);
    });
    raf = p !== target ? requestAnimationFrame(step) : 0;
  }
  MS.onFrame(measure);
})();
