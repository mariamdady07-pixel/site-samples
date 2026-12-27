(function () {
  "use strict";

  var docEl = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isMobile = window.matchMedia("(max-width: 900px)").matches;

  /* ---------- header state (opacity only) ---------- */
  var header = document.getElementById("siteHeader");
  if (header) {
    var ticking = false;
    var setHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(setHeader); }
    }, { passive: true });
    setHeader();
  }

  /* ---------- mobile menu ---------- */
  var toggle = document.getElementById("menuToggle");
  var closeBtn = document.getElementById("menuClose");
  var panel = document.getElementById("mobileNav");
  function setMenu(open) {
    if (!panel || !toggle) return;
    panel.classList.toggle("is-open", open);
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (toggle) toggle.addEventListener("click", function () { setMenu(true); });
  if (closeBtn) closeBtn.addEventListener("click", function () { setMenu(false); });
  if (panel) panel.addEventListener("click", function (e) {
    if (e.target.tagName === "A") setMenu(false);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---------- hero image: settle only after the bitmap is ready ---------- */
  var heroFrame = document.querySelector(".hero-frame");
  var heroImg = heroFrame ? heroFrame.querySelector("img") : null;
  if (heroFrame && heroImg) {
    var settle = function () { heroFrame.classList.add("is-in"); };
    if (heroImg.complete && heroImg.naturalWidth > 0) settle();
    else {
      heroImg.addEventListener("load", settle, { once: true });
      heroImg.addEventListener("error", settle, { once: true });
    }
  }

  /* ---------- reveal on scroll ---------- */
  var revealItems = document.querySelectorAll(".reveal, .reveal-img");
  if (reduce || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: isMobile ? "0px 0px -4% 0px" : "0px 0px -8% 0px", threshold: 0.06 });
    revealItems.forEach(function (el) { io.observe(el); });
  }

  /* ---------- counters ---------- */
  var AR_DIGITS = "0123456789";
  function toArabicDigits(str) {
    return String(str).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; })
                      .replace(".", ".");
  }
  function formatNum(value, decimals, suffix) {
    return toArabicDigits(value.toFixed(decimals)) + (suffix || "");
  }

  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-target"));
    if (isNaN(target)) return;
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var steps = reduce ? 1 : (isMobile ? 18 : 26);
    var delay = reduce ? 0 : 42;
    var i = 0;

    var tick = function () {
      i += 1;
      var p = Math.min(1, i / steps);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatNum(target * eased, decimals, suffix);
      if (p < 1) setTimeout(tick, delay);
      else el.textContent = formatNum(target, decimals, suffix);
    };
    tick();
  }

  var counters = document.querySelectorAll("[data-target]");
  if (counters.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      counters.forEach(function (el) {
        el.textContent = formatNum(
          parseFloat(el.getAttribute("data-target")),
          parseInt(el.getAttribute("data-decimals") || "0", 10),
          el.getAttribute("data-suffix") || ""
        );
      });
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          cio.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* ---------- opening status (Africa/Cairo) ---------- */
  var statusText = document.getElementById("statusText");
  var hoursTable = document.getElementById("hoursTable");
  var WEEKDAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  var OPEN_MIN = 12 * 60, CLOSE_MIN = 21 * 60, CLOSED_DAY = 5;
  var DAY_NAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

  try {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var day = WEEKDAY[map.weekday];
    var minutes = (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10);

    if (hoursTable) {
      var rows = hoursTable.querySelectorAll("tr[data-day]");
      for (var r = 0; r < rows.length; r++) {
        if (parseInt(rows[r].getAttribute("data-day"), 10) === day) rows[r].classList.add("is-today");
      }
    }

    if (statusText) {
      var open = day !== CLOSED_DAY && minutes >= OPEN_MIN && minutes < CLOSE_MIN;
      if (open) {
        statusText.textContent = "مفتوح الآن · لغاية 9 م";
      } else {
        var soon = minutes < OPEN_MIN && day !== CLOSED_DAY;
        var next = day;
        if (!soon) {
          next = (day + 1) % 7;
          if (next === CLOSED_DAY) next = (next + 1) % 7;
        }
        statusText.textContent = soon
          ? "مغلق الآن · بيفتح النهاردة 12 الظهر"
          : "مغلق الآن · بيفتح " + DAY_NAMES[next] + " 12 الظهر";
        var dot = document.getElementById("statusDot");
        if (dot) dot.classList.add("is-closed");
      }
    }
  } catch (err) {
    /* keep the static fallback */
  }
})();

/* ---------- booking form -> WhatsApp ---------- */
(function () {
  var form = document.getElementById("bookingForm");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = (form.querySelector("#bname").value || "").trim();
    var phone = (form.querySelector("#bphone").value || "").trim();
    var when = form.querySelector("#bwhen").value || "أي يوم";
    var msg = (form.querySelector("#bmsg").value || "").trim();

    var lines = ["السلام عليكم، عايز أحجز كشف في العيادة."];
    if (name) lines.push("الاسم: " + name);
    if (phone) lines.push("التليفون: " + phone);
    if (when) lines.push("اليوم المناسب: " + when);
    if (msg) lines.push("المشكلة: " + msg);

    window.open("https://wa.me/201150065374?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
  });
})();
