(function () {
  var panel = document.querySelector('.feature__panel');
  if (!panel) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (rows) {
      rows.forEach(function (r) {
        if (r.isIntersecting) {
          panel.classList.add('is-in');
          panel.classList.add('is-live');
        } else {
          panel.classList.remove('is-live');
        }
      });
    }, { threshold: 0.18 });
    io.observe(panel);
  } else {
    panel.classList.add('is-in', 'is-live');
  }

  if (reduced) return;

  var curve = panel.querySelector('.feature__curve');
  if (curve) {
    var ticking = false;
    var shift = function () {
      ticking = false;
      var box = panel.getBoundingClientRect();
      if (box.bottom < -200 || box.top > window.innerHeight + 200) return;
      var mid = box.top + box.height / 2 - window.innerHeight / 2;
      var ratio = Math.max(-1, Math.min(1, mid / window.innerHeight));
      curve.style.setProperty('--py', (ratio * -9).toFixed(1));
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(shift); }
    }, { passive: true });
    shift();
  }

  var add = panel.querySelector('.feature__add');
  if (add) {
    add.addEventListener('click', function () {
      if (!window.HUSH_ORDER) return;
      window.HUSH_ORDER.add(
        add.getAttribute('data-name'),
        Number(add.getAttribute('data-price')) || 0,
        add.getAttribute('data-section'),
        add.getAttribute('data-thumb') || '',
        ''
      );
    });
  }
})();
