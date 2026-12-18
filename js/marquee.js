/* Marquee: two endless bands that react to scrolling.
   Scroll faster and they speed up and lean; scroll up and they turn around.
   Hover a band to slow it right down. */
(function () {
  "use strict";
  var bands = MS.$$(".marquee");
  if (!bands.length) return;

  var items = bands.map(function (band, i) {
    var track = MS.$(".marquee__track", band);
    var html = track.innerHTML;
    // Fill wider than the screen, then double it for a seamless loop
    var n = 1;
    while (track.scrollWidth < window.innerWidth * 1.2 && n < 6) { track.innerHTML += html; n++; }
    track.innerHTML += track.innerHTML;
    var item = { band: band, track: track, x: 0, dir: i === 0 ? -1 : 1, base: i === 0 ? 0.55 : 0.42, slow: 1 };
    band.addEventListener("pointerenter", function () { item.hover = true; });
    band.addEventListener("pointerleave", function () { item.hover = false; });
    return item;
  });

  if (MS.reducedMotion()) return; // CSS keeps a gentle loop in that case
  document.documentElement.classList.add("marquee-js");

  var lastY = window.scrollY, vel = 0, flip = 1, visible = true;
  var zone = bands[0].parentElement;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(zone);
  }

  function frame() {
    var y = window.scrollY, dy = y - lastY;
    lastY = y;
    vel = MS.lerp(vel, MS.clamp(dy, -60, 60), 0.12);
    if (Math.abs(dy) > 2) flip = dy > 0 ? 1 : -1;

    if (visible) {
      items.forEach(function (it) {
        it.slow = MS.lerp(it.slow, it.hover ? 0.15 : 1, 0.08);
        var speed = (it.base + Math.abs(vel) * 0.18) * it.slow;
        it.x += speed * it.dir * flip;
        var half = it.track.scrollWidth / 2;
        if (it.x <= -half) it.x += half;
        if (it.x > 0) it.x -= half;
        var skew = MS.clamp(vel * 0.25, -10, 10) * it.dir * -1;
        it.track.style.transform = "translate3d(" + it.x.toFixed(2) + "px,0,0) skewX(" + skew.toFixed(2) + "deg)";
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
