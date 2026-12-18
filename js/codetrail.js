/* Code trail: moving the pointer over the hero leaves little code symbols
   that float up, spin and fade. Desktop only, off for reduced motion. */
(function () {
  "use strict";
  var hero = document.getElementById("home");
  if (!hero || !MS.finePointer() || MS.reducedMotion()) return;

  var canvas = document.createElement("canvas");
  canvas.className = "codetrail";
  canvas.setAttribute("aria-hidden", "true");
  hero.insertBefore(canvas, hero.firstChild);
  var ctx = canvas.getContext("2d");

  var GLYPHS = ["{", "}", "<", "/>", ";", "()", "=>", "[]", "&&", "#", "*", "λ", "0", "1"];
  var COLORS = ["#8b6cff", "#ff6f91", "#ffb86b", "#5ee6c4"];
  var bits = [];
  var dpr = 1, w = 0, h = 0, last = null, running = false;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(x, y, speed) {
    bits.push({
      x: x, y: y,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -0.6 - Math.random() * 1.2 - speed * 0.02,
      rot: (Math.random() - 0.5) * 0.6,
      vr: (Math.random() - 0.5) * 0.08,
      life: 1,
      decay: 0.012 + Math.random() * 0.012,
      size: 12 + Math.random() * 12,
      text: GLYPHS[(Math.random() * GLYPHS.length) | 0],
      color: COLORS[(Math.random() * COLORS.length) | 0]
    });
    if (bits.length > 90) bits.shift();
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (var i = bits.length - 1; i >= 0; i--) {
      var b = bits[i];
      b.x += b.vx; b.y += b.vy; b.vy *= 0.985; b.rot += b.vr;
      b.life -= b.decay;
      if (b.life <= 0) { bits.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.life * 1.4) * 0.9;
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      var s = 0.6 + (1 - b.life) * 0.5;
      ctx.scale(s, s);
      ctx.font = "500 " + b.size + "px 'DM Mono', monospace";
      ctx.fillStyle = b.color;
      ctx.textAlign = "center";
      ctx.fillText(b.text, 0, 0);
      ctx.restore();
    }
    if (bits.length) requestAnimationFrame(tick);
    else running = false;
  }

  hero.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    // Skip over the buttons and links so they stay easy to read
    if (e.target.closest("a, button")) { last = null; return; }
    var r = hero.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    if (last) {
      var dx = x - last.x, dy = y - last.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 26) return;
      spawn(x, y, d);
    }
    last = { x: x, y: y };
    if (!running) { running = true; requestAnimationFrame(tick); }
  });
  hero.addEventListener("pointerleave", function () { last = null; });

  size();
  window.addEventListener("resize", size);
})();
