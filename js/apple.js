/* bbArch — Apple-style site script */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll intro (home only), carried over from the current site.
     The nav-bar logo is the flying element: it starts centre-screen, large and rotated a full
     turn back, and eases into its seat in the black bar as you scroll. The SVG is always drawn
     at its large intro size and scaled down, so it stays sharp. ---------- */
  var intro = document.getElementById("intro");
  var anchor = document.querySelector(".gnav .logo");
  var logo = anchor && anchor.querySelector("svg");
  if (intro && logo && !reduced && document.body.classList.contains("introjs")) {
    var ref = document.getElementById("introLogo");
    var cap = document.getElementById("introCap");
    var pin = intro.querySelector(".intro__pin");
    var LOGO_H = 100; /* intrinsic height of the nav SVG box (300×100) */
    var geo = null, target = 0, cur = null, raf = null, landed = false, prevT = null;
    var measure = function () {
      var c = ref.getBoundingClientRect();
      var range = Math.max(1, intro.offsetHeight - pin.offsetHeight);
      var end = intro.offsetTop + range;
      var shift = Math.max(0, window.scrollY - end);
      geo = { cx: c.left + c.width / 2, cy: c.top + shift + c.height / 2, ch: c.height, range: range, end: end };
    };
    var apply = function (p) {
      if (!landed && p >= 1) landed = true;
      else if (landed && p < 0.99) landed = false;
      if (landed) {
        logo.style.transform = "";
      } else {
        var q = 1 - p;
        var h = anchor.getBoundingClientRect();
        var dx = geo.cx - (h.left + h.width / 2);
        var dy = geo.cy - (h.top + h.height / 2);
        var s0 = h.height / LOGO_H, s1 = geo.ch / LOGO_H;
        logo.style.transform = "translate(" + dx * q + "px," + dy * q + "px) rotate(" + (-360 * q) +
          "deg) scale(" + (s0 + (s1 - s0) * q) + ")";
      }
      if (cap) cap.style.opacity = Math.max(0, 1 - p * 2.6).toFixed(3);
      document.body.classList.toggle("header-in", p > 0.45);
    };
    var loop = function (t) {
      var dt = prevT === null ? 1 / 60 : Math.min(0.05, (t - prevT) / 1000);
      prevT = t;
      cur += (target - cur) * (1 - Math.exp(-8.4 * dt));
      if (Math.abs(target - cur) < 0.0004) cur = target;
      apply(cur);
      raf = cur === target ? null : requestAnimationFrame(loop);
      if (raf === null) prevT = null;
    };
    var kick = function () {
      if (!geo) measure();
      target = Math.min(1, Math.max(0, (window.scrollY - (geo.end - geo.range)) / geo.range));
      if (cur === null) { cur = target; apply(cur); return; }
      if (raf === null && cur !== target) raf = requestAnimationFrame(loop);
    };
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", function () { geo = null; kick(); });
    setTimeout(kick, 60);
    kick();
  } else {
    document.body.classList.remove("introjs");
  }

  /* ---------- Sub-nav: solid until it docks under the black bar, then frosted ---------- */
  var sub = document.querySelector(".subnav");
  if (sub) {
    var dock = function () { sub.classList.toggle("stuck", sub.getBoundingClientRect().top <= 44.5); };
    window.addEventListener("scroll", dock, { passive: true });
    dock();
  }

  /* ---------- Reveals ---------- */
  var els = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Stat numbers: show the real figure ---------- */
  document.querySelectorAll("[data-count]").forEach(function (el) {
    el.textContent = el.getAttribute("data-count");
  });

  /* ---------- Image fallback ---------- */
  document.querySelectorAll("img[data-fallback]").forEach(function (img) {
    img.addEventListener("error", function () {
      var ph = document.createElement("div");
      ph.style.cssText = "display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:200px;background:#f5f5f7;color:#7a7a7a;font-size:12px;text-align:center;padding:20px";
      ph.textContent = img.getAttribute("data-fallback") || "bbArch";
      img.replaceWith(ph);
    }, { once: true });
  });

  /* ---------- Year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Analytics events (GoatCounter) ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a || !(window.goatcounter && window.goatcounter.count)) return;
    var href = a.getAttribute("href") || "";
    var name = null;
    if (href.indexOf("tel:") === 0) name = "phone-click";
    else if (href.indexOf("mailto:") === 0) name = "email-click";
    else if (href.indexOf("forms.gle") !== -1) name = "careers-apply";
    if (name) window.goatcounter.count({ path: name, title: name, event: true });
  }, { passive: true });
})();
