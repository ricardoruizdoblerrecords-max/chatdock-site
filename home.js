(function () {
  var hd = document.getElementById("hd");
  var onS = function () { hd.classList.toggle("s", scrollY > 10); };
  onS();
  addEventListener("scroll", onS, { passive: true });

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  document.querySelectorAll(".fc").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--x", e.clientX - r.left + "px");
      el.style.setProperty("--y", e.clientY - r.top + "px");
    });
  });

  var demo = document.getElementById("demo"), typing = document.getElementById("typing");
  if (demo && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    var steps = [].slice.call(demo.querySelectorAll("[data-step]"));
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    (async function loop() {
      for (;;) {
        steps.forEach(function (s) { s.classList.remove("show"); });
        typing.classList.remove("show");
        await wait(900);
        for (var i = 0; i < steps.length; i++) {
          var s = steps[i];
          if (s.classList.contains("a")) {
            demo.appendChild(typing);
            typing.classList.add("show");
            await wait(1500);
            typing.classList.remove("show");
          }
          demo.insertBefore(s, typing);
          s.classList.add("show");
          await wait(1700);
        }
        await wait(3500);
      }
    })();
  }

  var co = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      var el = e.target, t = el.dataset.count;
      if (!/^\d+$/.test(t)) return;
      var n = +t, st = performance.now();
      (function f(now) {
        var p = Math.min((now - st) / 1200, 1);
        el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(f);
      })(st);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach(function (el) { co.observe(el); });
})();
