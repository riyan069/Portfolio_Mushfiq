/* Skills: build the orbit from the list, filter by group, link hovers both ways */
(function () {
  "use strict";
  var orbit = document.getElementById("orbit");
  var list = MS.$(".skill-list");
  if (!orbit || !list) return;
  var items = MS.$$("[data-skill]", list);
  var pairs = [];

  // Place each skill that has data-ring evenly round its ring
  [1, 2, 3].forEach(function (n) {
    var ring = MS.$('.orbit__ring[data-ring="' + n + '"]', orbit);
    var onRing = items.filter(function (li) { return li.getAttribute("data-ring") === String(n); });
    var offset = n * 0.6;
    onRing.forEach(function (li, k) {
      var a = offset + (k / onRing.length) * Math.PI * 2;
      var node = document.createElement("span");
      node.className = "orbit__node";
      node.style.left = 50 + 50 * Math.cos(a) + "%";
      node.style.top = 50 + 50 * Math.sin(a) + "%";
      var label = document.createElement("span");
      label.className = "orbit__label";
      label.textContent = li.textContent;
      node.appendChild(label);
      ring.appendChild(node);
      pairs.push({ li: li, label: label });
    });
  });

  // Hovering one side lights up the other and pauses the orbit
  function hot(pair, on) {
    pair.label.classList.toggle("is-hot", on);
    orbit.classList.toggle("is-paused", on);
    orbit.classList.toggle("is-dim", on);
  }
  pairs.forEach(function (p) {
    p.li.addEventListener("mouseenter", function () { hot(p, true); });
    p.li.addEventListener("mouseleave", function () { hot(p, false); });
    p.label.addEventListener("mouseenter", function () {
      orbit.classList.add("is-paused");
      p.li.classList.add("is-linked");
    });
    p.label.addEventListener("mouseleave", function () {
      orbit.classList.remove("is-paused");
      p.li.classList.remove("is-linked");
    });
  });

  // Tabs with a sliding pill
  var tabs = MS.$$(".tabs__btn");
  var pill = MS.$(".tabs__pill");
  function movePill(btn) {
    if (!pill) return;
    pill.style.width = btn.offsetWidth + "px";
    pill.style.height = btn.offsetHeight + "px";
    pill.style.transform = "translate(" + btn.offsetLeft + "px," + btn.offsetTop + "px)";
  }
  function filter(cat) {
    var shown = 0;
    items.forEach(function (li) {
      var match = cat === "all" || li.getAttribute("data-cat") === cat;
      li.classList.remove("is-pop");
      li.classList.toggle("is-out", !match);
      if (match) {
        li.style.setProperty("--i", shown++);
        void li.offsetWidth; // restart the pop animation
        li.classList.add("is-pop");
      }
    });
    // Dim orbit skills outside the group
    pairs.forEach(function (p) {
      var match = cat === "all" || p.li.getAttribute("data-cat") === cat;
      p.label.style.opacity = match ? "" : "0.25";
    });
  }
  tabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      tabs.forEach(function (b) { b.classList.remove("is-active"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      movePill(btn);
      filter(btn.getAttribute("data-filter"));
    });
  });
  var active = MS.$(".tabs__btn.is-active");
  function place() { if (active) movePill(MS.$(".tabs__btn.is-active")); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  place();
  window.addEventListener("resize", place);
})();
