/* Loader: count from 0 to 100 while the page settles, then open the curtain.
   Only on the first page view of a visit. */
(function () {
  "use strict";
  var root = document.documentElement;
  var el = MS.$(".loader");
  if (!el || !root.classList.contains("preload")) { if (el) el.remove(); return; }

  var num = MS.$("[data-load]", el);
  var start = performance.now();
  var loaded = false;
  window.addEventListener("load", function () { loaded = true; });
  if (document.readyState === "complete") loaded = true;

  var shown = 0;
  function step(t) {
    var elapsed = Math.max(0, t - start);
    // Run to 85 on time alone, then wait for the page before finishing
    var goal = loaded ? 100 : Math.min(85, elapsed / 14);
    shown = Math.min(100, shown + Math.max(0.6, (goal - shown) * 0.08));
    if (!loaded && shown > goal) shown = goal;
    num.textContent = Math.round(shown);
    el.style.setProperty("--load", (shown / 100).toFixed(3));
    if (shown < 100) return requestAnimationFrame(step);
    setTimeout(open, 180);
  }
  function open() {
    try { sessionStorage.setItem("ms-seen", "1"); } catch (e) {}
    el.classList.add("is-open");
    document.dispatchEvent(new Event("ms:loaded"));
    setTimeout(function () { root.classList.remove("preload"); el.remove(); }, 1100);
  }
  requestAnimationFrame(step);
})();
