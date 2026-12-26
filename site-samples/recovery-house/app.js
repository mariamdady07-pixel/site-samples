(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- scroll progress ---- */
  var bar = document.querySelector('.prog i');
  var raf = 0;
  function paint() {
    raf = 0;
    if (!bar) return;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
    bar.style.width = (p * 100).toFixed(2) + '%';
  }
  function onScroll() {
    if (!raf) raf = requestAnimationFrame(paint);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  paint();

  /* ---- reveal on scroll ---- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- counters ---- */
  function fmt(n, dec) {
    return dec ? n.toFixed(dec) : String(Math.round(n));
  }
  function runCounters(root) {
    var nums = root.querySelectorAll('[data-count]');
    nums.forEach(function (el) {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      var target = parseFloat(el.getAttribute('data-count'));
      var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      if (reduce) { el.textContent = fmt(target, dec); return; }
      var start = performance.now();
      var dur = 1300;
      function step(now) {
        var t = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = fmt(target * eased, dec);
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = fmt(target, dec);
      }
      requestAnimationFrame(step);
    });
  }
  var groups = document.querySelectorAll('[data-count-group]');
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          runCounters(e.target);
          io2.unobserve(e.target);
        }
      });
    }, { threshold: 0.35 });
    groups.forEach(function (g) { io2.observe(g); });
  } else {
    groups.forEach(runCounters);
  }

  /* ---- today's hours highlight ---- */
  var hours = document.querySelector('[data-hours]');
  if (hours) {
    // JS getDay(): 0=Sun ... 6=Sat
    var map = { 0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat' };
    var row = hours.querySelector('[data-day="' + map[new Date().getDay()] + '"]');
    if (row) row.classList.add('now');
  }
})();
