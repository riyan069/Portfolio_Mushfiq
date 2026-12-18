/* Top bar turns into a glass pill once the page scrolls */
(function () {
  "use strict";
  var bar = document.getElementById("topbar");
  if (!bar) return;
  MS.onFrame(function () {
    bar.classList.toggle("is-scrolled", window.scrollY > 24);
  });
})();
