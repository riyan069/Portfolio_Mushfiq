/* Dark / light theme switch, remembered between visits */
(function () {
  "use strict";
  var root = document.documentElement;
  var btn = document.getElementById("themeBtn");
  var meta = document.querySelector('meta[name="theme-color"]');
  if (!btn) return;

  function label() {
    var dark = root.getAttribute("data-theme") !== "light";
    btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    if (meta) meta.setAttribute("content", dark ? "#080914" : "#f7f4ee");
  }

  btn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.classList.add("theme-fade");
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("ms-theme", next); } catch (e) {}
    label();
    setTimeout(function () { root.classList.remove("theme-fade"); }, 550);
  });

  label();
})();
