/* Elastic strings: thin gradient lines between sections. Move the pointer
   across one and it bends with you, then twangs back and settles. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var H = 120, MID = H / 2;
  var n = 0;

  MS.$$("[data-string]").forEach(function (el) {
    var id = "strGrad" + (n++);
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("height", H);
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML =
      // User-space units: a gradient sized to the path's own box draws nothing
      // while the line is perfectly flat (its box has no height)
      '<defs><linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" x2="100" y1="0" y2="0">' +
      '<stop offset="0" stop-color="#8b6cff" stop-opacity="0"/>' +
      '<stop offset="0.2" stop-color="#8b6cff"/>' +
      '<stop offset="0.55" stop-color="#ff6f91"/>' +
      '<stop offset="0.8" stop-color="#ffb86b"/>' +
      '<stop offset="1" stop-color="#ffb86b" stop-opacity="0"/>' +
      '</linearGradient></defs>' +
      '<path fill="none" stroke="url(#' + id + ')" stroke-width="1.5" stroke-linecap="round"/>' +
      '<circle r="4"/>';
    el.appendChild(svg);
    var path = svg.querySelector("path");
    var dot = svg.querySelector("circle");
    var grad = svg.querySelector("linearGradient");

    var w = 0, cx = 0, cy = MID, vy = 0, held = false, tx = 0, ty = MID;
    function size() { w = el.clientWidth; svg.setAttribute("viewBox", "0 0 " + w + " " + H); svg.setAttribute("width", w); grad.setAttribute("x2", w); cx = tx = w / 2; draw(); }
    function draw() {
      // Control point twice the offset, so the curve's peak meets the pointer
      path.setAttribute("d", "M0 " + MID + " Q" + cx.toFixed(1) + " " + (MID + (cy - MID) * 2).toFixed(1) + " " + w + " " + MID);
      dot.setAttribute("cx", cx.toFixed(1));
      dot.setAttribute("cy", cy.toFixed(1));
    }
    var running = false;
    function loop() {
      if (held) {
        cx = MS.lerp(cx, tx, 0.35);
        cy = MS.lerp(cy, ty, 0.35);
        vy = 0;
      } else {
        vy += (MID - cy) * 0.16;   // spring back
        vy *= 0.84;                // and lose energy each swing
        cy += vy;
      }
      draw();
      if (held || Math.abs(vy) > 0.05 || Math.abs(cy - MID) > 0.1) requestAnimationFrame(loop);
      else { cy = MID; draw(); running = false; el.classList.remove("is-plucked"); }
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(loop); } }

    if (!MS.reducedMotion()) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        tx = MS.clamp(e.clientX - r.left, 30, w - 30);
        ty = MS.clamp(e.clientY - r.top, 12, H - 12);
        if (!held) { held = true; el.classList.add("is-plucked"); }
        kick();
      });
      el.addEventListener("pointerleave", function () { held = false; kick(); });
    }

    size();
    window.addEventListener("resize", size);
  });
})();
