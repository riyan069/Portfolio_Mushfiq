/* Page intro and scroll reveals */
(function () {
  "use strict";
  var root = document.documentElement;

  // Split [data-split] headings into words (keeps inner tags such as .serif)
  MS.$$("[data-split]").forEach(function (el) {
    var i = 0;
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var w = document.createElement("span");
            w.className = "split-word";
            w.style.setProperty("--i", i++);
            w.textContent = p;
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.classList.contains("grad-text")) {
          // Gradient text is painted by its own box, so it reveals as one
          // piece: splitting it would leave the words without their fill
          child.classList.add("split-word");
          child.style.setProperty("--i", i++);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    }
    walk(el);
  });

  // Start the intro once fonts are in, so the headline does not jump
  function ready() { requestAnimationFrame(function () { root.classList.add("is-ready"); }); }
  var started = false;
  function go() { if (!started) { started = true; ready(); } }
  if (root.classList.contains("preload")) {
    // The loader (js/preloader.js) says when the curtain opens
    document.addEventListener("ms:loaded", go);
    setTimeout(go, 5000);
  } else {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    setTimeout(go, 900);
  }

  // Reveal on scroll
  var targets = MS.$$("[data-reveal], [data-split], .mark");
  if (!("IntersectionObserver" in window) || MS.reducedMotion()) {
    targets.forEach(function (t) { t.classList.add("is-in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
  targets.forEach(function (t) { io.observe(t); });
})();
