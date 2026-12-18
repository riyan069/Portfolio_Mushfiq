/* Contact: fill the outlined headline on scroll, copy the email with a
   burst of symbols, and turn the form into a ready-to-send email. */
(function () {
  "use strict";

  // Headline fills with colour as it moves up the screen -----------------
  var title = MS.$("[data-fill]");
  if (title) {
    MS.onFrame(function () {
      var r = title.getBoundingClientRect();
      var vh = window.innerHeight;
      var f = MS.reducedMotion() ? 1 : MS.clamp((vh - r.top) / (vh * 0.75), 0, 1);
      title.style.setProperty("--fill", f.toFixed(3));
    });
  }

  // Copy email + burst ----------------------------------------------------
  var GLYPHS = ["{", "}", "@", "<", "/>", ";", "✦", "=>"];
  var COLORS = ["#8b6cff", "#ff6f91", "#ffb86b", "#5ee6c4"];
  function burst(btn) {
    if (MS.reducedMotion() || !document.body.animate) return;
    var r = btn.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var i = 0; i < 14; i++) {
      var s = document.createElement("span");
      s.className = "burst";
      s.textContent = GLYPHS[i % GLYPHS.length];
      s.style.left = cx + "px";
      s.style.top = cy + "px";
      s.style.color = COLORS[i % COLORS.length];
      document.body.appendChild(s);
      var a = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
      var d = 50 + Math.random() * 60;
      s.animate([
        { transform: "translate(-50%,-50%) scale(0.4)", opacity: 1 },
        { transform: "translate(calc(-50% + " + Math.cos(a) * d + "px), calc(-50% + " + Math.sin(a) * d + "px)) rotate(" + (Math.random() * 180 - 90) + "deg) scale(1.1)", opacity: 0 }
      ], { duration: 800 + Math.random() * 300, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = (function (el) { return function () { el.remove(); }; })(s);
    }
  }
  MS.$$("[data-copy]").forEach(function (btn) {
    var label = MS.$("span", btn);
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      function done() {
        btn.classList.add("is-done");
        label.textContent = "Copied";
        burst(btn);
        MS.toast("Email copied to your clipboard");
        setTimeout(function () { btn.classList.remove("is-done"); label.textContent = "Copy"; }, 2200);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { MS.toast(text); });
      } else {
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); } catch (e) { MS.toast(text); }
        ta.remove();
      }
    });
  });

  // Form → email app --------------------------------------------------------
  var form = document.getElementById("contactForm");
  if (!form) return;
  var TO = "mushfiq242-15-766@diu.edu.bd";
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    MS.$$("input, textarea", form).forEach(function (f) {
      var bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value.trim()));
      var wrap = f.parentElement;
      wrap.classList.remove("is-bad");
      if (bad) { void wrap.offsetWidth; wrap.classList.add("is-bad"); ok = false; }
    });
    if (!ok) { MS.toast("Please fill in every field"); return; }
    var name = form.elements["name"].value.trim();
    var subject = "Hello from " + name;
    var body = form.elements["message"].value.trim() + "\n\n" + name + "\n" + form.elements["email"].value.trim();
    var send = MS.$(".form__send", form);
    send.classList.add("is-flying");
    setTimeout(function () {
      window.location.href = "mailto:" + TO + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      send.classList.remove("is-flying");
    }, 600);
  });
  MS.$$("input, textarea", form).forEach(function (f) {
    f.addEventListener("input", function () { f.parentElement.classList.remove("is-bad"); });
  });
})();
