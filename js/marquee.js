/* Marquee: repeat each band's words so the loop never shows a gap */
(function () {
  "use strict";
  MS.$$(".marquee__track").forEach(function (track) {
    var html = track.innerHTML;
    // Fill wider than the screen, then double it for the seamless -50% loop
    var n = 1;
    while (track.scrollWidth < window.innerWidth * 1.2 && n < 6) { track.innerHTML += html; n++; }
    track.innerHTML += track.innerHTML;
  });
})();
