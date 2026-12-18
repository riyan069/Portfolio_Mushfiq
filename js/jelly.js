/* Jelly letters: hover a letter in a [data-jelly] heading and it squashes and
   springs back, with a smaller wobble passed on to its neighbours. */
(function () {
  "use strict";
  var els = MS.$$("[data-jelly]");
  if (!els.length) return;

  els.forEach(function (el) {
    var letters = [];
    if (/^H[1-6]$/.test(el.tagName) && !el.hasAttribute("aria-label")) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (word) {
            if (!word) return;
            if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(word)); return; }
            var w = document.createElement("span");
            w.className = "jelly-word";
            Array.from(word).forEach(function (ch) {
              var s = document.createElement("span");
              s.className = "jelly";
              s.textContent = ch;
              w.appendChild(s);
              letters.push(s);
            });
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && !child.classList.contains("roller") && !child.classList.contains("grad-text")) {
          walk(child);
        }
      });
    }
    walk(el);

    function play(s, kind) {
      if (s.classList.contains("is-jelly") || s.classList.contains("is-wobble")) return;
      s.classList.add(kind);
      s.addEventListener("animationend", function done() {
        s.classList.remove(kind);
        s.removeEventListener("animationend", done);
      });
    }
    letters.forEach(function (s, i) {
      s.addEventListener("pointerenter", function () {
        if (MS.reducedMotion()) return;
        play(s, "is-jelly");
        if (letters[i - 1]) play(letters[i - 1], "is-wobble");
        if (letters[i + 1]) play(letters[i + 1], "is-wobble");
      });
    });
  });
})();
