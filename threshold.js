/* العتبة: فتح البابين ثم انفراج الستائر. الأرقام كلها من motion.config.js */
(function () {
  "use strict";
  var M = (window.MOTION || {}).threshold || {};
  var C = window.CONTENT || {};
  var th = document.getElementById("threshold");
  if (!th) return;

  var doorL = th.querySelector('[data-door="l"]');
  var doorR = th.querySelector('[data-door="r"]');
  var curL = th.querySelector('[data-curtain="l"]');
  var curR = th.querySelector('[data-curtain="r"]');
  var plaque = document.getElementById("plaque");
  var btn = document.getElementById("openBtn");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params = new URLSearchParams(location.search);
  var still = params.get("motion") === "off" || reduced;

  /* الغلاف: صورة واحدة تنقسم نصفين، وكل نصف يعرض جهته منها */
  var doorsEl = document.getElementById("doors");
  var CV = C.cover || {};
  var arts = th.querySelectorAll(".door__art");
  if (doorsEl && CV.fit) doorsEl.setAttribute("data-fit", CV.fit);
  if (arts.length && CV.art) {
    var pending = arts.length;
    var done = function () {
      if (--pending <= 0 && doorsEl) doorsEl.classList.add("has-art");
    };
    Array.prototype.forEach.call(arts, function (im) {
      im.addEventListener("load", done);
      im.addEventListener("error", done);
      im.src = CV.art;
    });
  }

  /* النوع: داخل الصورة أو مكتوب هنا */
  if (doorsEl && CV.lettering === "code") doorsEl.classList.add("is-lettering-code");
  var pn = document.getElementById("plaqueNames");
  var ps = document.getElementById("plaqueSub");
  var n = C.names || {};
  if (pn && n.first) {
    pn.innerHTML = "";
    pn.appendChild(document.createTextNode((n.first || "").toUpperCase()));
    var em = document.createElement("em"); em.textContent = n.joiner || "&";
    pn.appendChild(em);
    pn.appendChild(document.createTextNode((n.second || "").toUpperCase()));
  }
  if (ps) ps.textContent = n.sub || "";
  if (plaque && CV.cartouche) {
    if (CV.cartouche.y) plaque.style.top = CV.cartouche.y + "%";
    if (CV.cartouche.w) plaque.style.width = CV.cartouche.w + "%";
  }

  /* كلمة الفتح */
  var hint = document.getElementById("openHint");
  if (hint) hint.textContent = CV.hint || "";

  var D = {
    plaqueOut: M.plaqueOut || 420,
    door: M.doorOpen || 1500,
    curtainDelay: M.curtainDelay || 620,
    curtain: M.curtainOpen || 1700,
    fade: M.fadeOut || 620,
    ease: M.easing || "cubic-bezier(.62,.02,.24,1)"
  };
  if (still) { D.door = D.curtain = 1; D.plaqueOut = 1; D.fade = 1; D.curtainDelay = 0; }

  var opened = false;
  function open() {
    if (opened) return;
    opened = true;
    if (window.SOUND) window.SOUND.start();
    th.classList.add("is-opening");

    /* الغلاف كله يرتفع ويتلاشى كقطعة واحدة: لا شقّ ولا بابين */
    var lift = still ? 1 : (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 220 : 620);
    var liftOut = 0;
    setTimeout(function () {
      th.style.transition = "translate " + lift + "ms cubic-bezier(.4,0,.22,1), opacity " + lift + "ms ease";
      document.documentElement.classList.add("is-open");
      document.body.classList.remove("is-locked");
      th.style.translate = "0 -2.6%";
      th.style.opacity = "0";
    }, liftOut);

    /* بعد أن يزول الغلاف تمامًا: الستارة تنفرج وحدها */
    setTimeout(function () {
      th.classList.add("is-gone");
      setTimeout(function () { document.documentElement.classList.add("drape-open"); }, still ? 0 : 1050);
      setTimeout(function () { th.setAttribute("aria-hidden", "true"); th.style.display = "none"; }, 160);
    }, liftOut + lift + 20);
  }

  if (btn) btn.addEventListener("click", open);
  th.addEventListener("pointerdown", function (e) {
    if (e.target.closest && e.target.closest(".doors__btn")) return;
    open();
  });
  th.addEventListener("wheel", function (e) { if (e.deltaY > 4) open(); }, { passive: true });
  th.addEventListener("touchstart", function (e) { window.__ty = e.touches[0].clientY; }, { passive: true });
  th.addEventListener("touchmove", function (e) {
    if (window.__ty - e.touches[0].clientY > 12) open();
  }, { passive: true });
  window.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "PageDown") open();
  });

  window.THRESHOLD = { open: open };
})();
