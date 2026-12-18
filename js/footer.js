/* Footer: this year in the copyright line, and the back-to-top ring */
(function () {
  "use strict";
  MS.$$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  var btn = MS.$(".totop");
  if (!btn) return;
  MS.onFrame(function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    btn.style.setProperty("--p", max > 0 ? (window.scrollY / max).toFixed(3) : 0);
  });
})();
