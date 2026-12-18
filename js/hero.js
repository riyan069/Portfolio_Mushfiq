/* Hero: rolling headline word, live Dhaka clock, chips that follow the pointer */
(function () {
  "use strict";

  // Rolling word ---------------------------------------------------------
  var roller = document.getElementById("roller");
  if (roller) {
    var track = roller.querySelector(".roller__track");
    var words = MS.$$("span", track);
    // Repeat the first word at the end so the loop wraps without a jump
    var first = words[0].cloneNode(true);
    first.setAttribute("aria-hidden", "true");
    track.appendChild(first);

    var i = 0;
    var all = MS.$$("span", track);
    // The roller's width follows the word on show
    function fit() { roller.style.width = all[i].offsetWidth + "px"; }
    function step() {
      i += 1;
      fit();
      track.style.transition = "";
      track.style.transform = "translateY(" + (-i * 1.06) + "em)";
      if (i === words.length) {
        setTimeout(function () {
          track.style.transition = "none";
          track.style.transform = "translateY(0)";
          i = 0;
          fit();
        }, 950);
      }
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); else fit();
    window.addEventListener("resize", fit);
    if (!MS.reducedMotion()) setInterval(step, 2600);
  }

  // Live clocks (any element with data-clock) ----------------------------
  var clocks = MS.$$("[data-clock]");
  if (clocks.length) {
    var fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Dhaka" });
    var tick = function () {
      var t = fmt.format(new Date());
      clocks.forEach(function (c) { c.textContent = t + " GMT+6"; });
    };
    tick();
    setInterval(tick, 15000);
  }

  // Floating chips lean towards the pointer ------------------------------
  var portrait = document.getElementById("portrait");
  if (portrait && MS.finePointer() && !MS.reducedMotion()) {
    var chips = MS.$$("[data-depth]", portrait);
    var photo = MS.$(".portrait__frame img", portrait);
    var hero = document.getElementById("home");
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      chips.forEach(function (c) {
        var d = parseFloat(c.getAttribute("data-depth"));
        c.style.setProperty("--px", (x * d).toFixed(1) + "px");
        c.style.setProperty("--py", (y * d).toFixed(1) + "px");
      });
      // The photo moves the other way, so the frame feels like a window
      photo.style.setProperty("--ix", (x * -16).toFixed(1) + "px");
      photo.style.setProperty("--iy", (y * -12).toFixed(1) + "px");
    });
    hero.addEventListener("pointerleave", function () {
      chips.forEach(function (c) { c.style.setProperty("--px", "0px"); c.style.setProperty("--py", "0px"); });
      photo.style.setProperty("--ix", "0px");
      photo.style.setProperty("--iy", "0px");
    });
  }
})();
