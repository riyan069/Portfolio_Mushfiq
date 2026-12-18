/* Ripple that spreads from the point where a button is pressed */
(function () {
  "use strict";
  document.addEventListener("pointerdown", function (e) {
    var btn = e.target.closest(".btn, [data-ripple]");
    if (!btn || MS.reducedMotion()) return;
    var r = btn.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 2.4;
    var dot = document.createElement("span");
    dot.className = "ripple";
    dot.style.width = dot.style.height = size + "px";
    dot.style.left = e.clientX - r.left + "px";
    dot.style.top = e.clientY - r.top + "px";
    btn.appendChild(dot);
    dot.addEventListener("animationend", function () { dot.remove(); });
  });
})();
