/* Numbers that count up when they come into view, plus the big clock */
(function () {
  "use strict";

  // Targets are worked out from the page itself, so they stay true when the
  // skills or projects lists change.
  var sources = {
    skills: function () { return MS.$$('.skill-list [data-skill]:not([data-cat="core"])').length; },
    projects: function () { return MS.$$(".project").length; }
  };

  function run(el) {
    var key = el.getAttribute("data-count");
    var end = sources[key] ? sources[key]() : parseInt(key, 10) || 0;
    if (MS.reducedMotion()) { el.textContent = end; return; }
    var start = performance.now(), dur = 1600;
    function frame(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 4);
      el.textContent = Math.round(end * eased);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var els = MS.$$("[data-count]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(run);
  }

  // Big clock with seconds
  var big = MS.$("[data-clock-big]");
  if (big) {
    var fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "Asia/Dhaka" });
    var tick = function () { big.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 1000);
  }
})();
