/* Work: stacking cards, ripple covers, the "Preview" bubble and the
   little sorting animation in the AlgoVisual cover. */
(function () {
  "use strict";
  var cards = MS.$$(".project");
  if (!cards.length) return;
  var reduced = MS.reducedMotion();

  // 1. Stacking: as the next card slides over, this one shrinks and dims --
  MS.onFrame(function () {
    for (var i = 0; i < cards.length - 1; i++) {
      var card = cards[i];
      if (getComputedStyle(card).position !== "sticky") { card.style.setProperty("--stack", 0); continue; }
      var a = card.getBoundingClientRect();
      var b = cards[i + 1].getBoundingClientRect();
      var p = MS.clamp((a.bottom - b.top) / a.height, 0, 1);
      card.style.setProperty("--stack", p.toFixed(3));
    }
  });

  // 2. Ripple: a wave of SVG displacement runs through a cover on hover ---
  var NS = "http://www.w3.org/2000/svg";
  var defs = document.createElementNS(NS, "svg");
  defs.setAttribute("width", "0");
  defs.setAttribute("height", "0");
  defs.setAttribute("aria-hidden", "true");
  defs.style.position = "absolute";
  document.body.appendChild(defs);

  MS.$$("[data-cover]").forEach(function (cover, i) {
    var id = "ripple" + i;
    var f = document.createElementNS(NS, "filter");
    f.setAttribute("id", id);
    f.setAttribute("x", "-10%"); f.setAttribute("y", "-10%");
    f.setAttribute("width", "120%"); f.setAttribute("height", "120%");
    f.innerHTML =
      '<feTurbulence type="fractalNoise" baseFrequency="0.01 0.04" numOctaves="2" seed="' + (i + 2) + '" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/>';
    defs.appendChild(f);
    var turb = f.querySelector("feTurbulence");
    var disp = f.querySelector("feDisplacementMap");
    var start = 0, raf = 0;

    function wave(t) {
      var k = MS.clamp((t - start) / 1100, 0, 1);
      // Strong at first, then the wave calms down
      var amt = Math.sin(k * Math.PI) * 46 * (1 - k * 0.4);
      disp.setAttribute("scale", amt.toFixed(1));
      turb.setAttribute("baseFrequency", (0.01 + k * 0.006).toFixed(4) + " " + (0.04 - k * 0.02).toFixed(4));
      if (k < 1) raf = requestAnimationFrame(wave);
      else { cover.style.filter = ""; raf = 0; }
    }

    // Bubble that follows the pointer, with a little lag
    var bubble = MS.$(".cover__view", cover);
    var bx = 0, by = 0, tx = 0, ty = 0, follow = 0;
    function chase() {
      bx = MS.lerp(bx, tx, 0.2); by = MS.lerp(by, ty, 0.2);
      bubble.style.setProperty("--vx", bx.toFixed(1) + "px");
      bubble.style.setProperty("--vy", by.toFixed(1) + "px");
      follow = cover.classList.contains("is-hover") || Math.abs(bx - tx) > 0.5 ? requestAnimationFrame(chase) : 0;
    }

    cover.addEventListener("pointerenter", function (e) {
      var r = cover.getBoundingClientRect();
      tx = bx = e.clientX - r.left; ty = by = e.clientY - r.top;
      cover.classList.add("is-hover");
      if (!follow) follow = requestAnimationFrame(chase);
      if (reduced) return;
      cover.style.filter = "url(#" + id + ")";
      start = performance.now();
      if (!raf) raf = requestAnimationFrame(wave);
    });
    cover.addEventListener("pointermove", function (e) {
      var r = cover.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
    });
    cover.addEventListener("pointerleave", function () { cover.classList.remove("is-hover"); });

    // Clicking a cover opens the project's first link, or says it's a sample
    cover.addEventListener("click", function () {
      var link = MS.$('.project__links a:not([href=""])', cover.closest(".project"));
      if (link) window.open(link.href, "_blank", "noopener");
      else MS.toast("This one is a sample. The real project is coming soon.");
    });
  });

  // 3. Sorting bars: one bubble-sort pass at a time, then shuffle again ---
  MS.$$("[data-bars]").forEach(function (box) {
    var N = 14, vals = [], spans = [];
    function shuffle() {
      vals = [];
      for (var i = 0; i < N; i++) vals.push(12 + Math.round(Math.random() * 86));
    }
    shuffle();
    for (var i = 0; i < N; i++) { var s = document.createElement("span"); box.appendChild(s); spans.push(s); }
    function paint(a, b) {
      spans.forEach(function (s, k) {
        s.style.setProperty("--h", vals[k] + "%");
        s.classList.toggle("is-cmp", k === a || k === b);
      });
    }
    paint();
    if (reduced) return;
    var i = 0, j = 0, pause = 0;
    setInterval(function () {
      if (document.hidden) return;
      if (pause > 0) { pause--; if (!pause) { shuffle(); i = j = 0; } paint(); return; }
      if (vals[j] > vals[j + 1]) { var t = vals[j]; vals[j] = vals[j + 1]; vals[j + 1] = t; }
      paint(j, j + 1);
      j++;
      if (j >= N - 1 - i) { j = 0; i++; }
      if (i >= N - 1) pause = 6;
    }, 160);
  });
})();
