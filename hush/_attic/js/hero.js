/* Hush Café — cream hero.
   One GSAP timeline, scrubbed by the 180svh wrap; CSS sticky does the pinning.
   Layer travel over the scroll distance: bg 10% · cup 15% · splash 15% · beans 26% · copy 5%.
   The steam is a 2D canvas: its emitter is re-measured from the live cup rect every frame,
   so the plume stays on the rim while the layers move. */
(function () {
  var stage = document.getElementById('stage');
  var hero = document.getElementById('hero');
  var product = document.getElementById('product');
  var canvas = document.getElementById('steam');
  var tag = document.getElementById('tag');
  var pagerLabel = document.getElementById('pagerLabel');
  if (!stage || !hero || !product || !canvas) return;

  var q = location.search;
  var forceMotion = /[?&]motion=1/.test(q);
  if (forceMotion) document.documentElement.classList.add('force-motion');
  var reduced = !forceMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var still = /[?&]still=1/.test(q);

  var slides = Array.prototype.slice.call(product.querySelectorAll('.slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.dot'));
  var NAMES = ['Hush latte macchiato', 'Hush iced coffee'];
  var PLATE = 1989 / 1180;
  var DPR = 1.5;
  var index = 0;
  var mainTl = null;
  var ctx = canvas.getContext('2d');

  /* ---------------- geometry ---------------- */
  function layout() {
    var boxW = product.clientWidth;
    var boxH = product.clientHeight;
    if (!boxW || !boxH) return;
    var target = boxH * 0.92;

    slides.forEach(function (slide) {
      var cup = slide.querySelector('.slide__cup');
      var vapor = slide.querySelector('.slide__vapor');
      if (vapor) {
        var vw = w * 0.42;
        vapor.style.width = vw + 'px';
        var vh2 = vapor.offsetHeight || vw * 6;
        vapor.style.left = (cx - vw / 2) + 'px';
        vapor.style.top = (cup.offsetTop + ch * 0.02 - vh2 + 18) + 'px';
      }
      var splash = slide.querySelector('.slide__splash:not(.slide__splash--front)');
      var splashFront = slide.querySelector('.slide__splash--front');
      if (!cup || !splash) return;

      cup.style.height = target + 'px';
      var w = cup.offsetWidth;
      var maxW = Math.min(boxW * 0.86, target * 0.72);
      if (w > maxW) {
        cup.style.height = (target * maxW / w) + 'px';
        w = cup.offsetWidth;
      }
      var ch = cup.offsetHeight;
      var cx = cup.offsetLeft + w / 2;

      var img = splash.querySelector('img');
      var nat = (img && img.naturalWidth) ? img.naturalWidth / img.naturalHeight : PLATE;
      var sw = w * 1.32;
      var sh = sw / nat;
      splash.style.width = sw + 'px';
      splash.style.height = sh + 'px';
      splash.style.left = (cx - sw / 2) + 'px';
      splash.style.top = (cup.offsetTop + ch * 0.62 - sh * 0.58) + 'px';
      if (splashFront) {
        splashFront.style.width = sw + 'px';
        splashFront.style.height = sh + 'px';
        splashFront.style.left = (cx - sw / 2) + 'px';
        splashFront.style.top = (cup.offsetTop + ch * 0.62 - sh * 0.58) + 'px';
      }

      slide.__cupW = w;
    });

    var active = slides[index];
    if (active && active.__cupW) product.style.setProperty('--cupw', active.__cupW + 'px');
  }

  /* ---------------- carousel ---------------- */
  function go(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) { s.classList.toggle('is-on', n === index); });
    dots.forEach(function (d, n) {
      d.classList.toggle('is-on', n === index);
      d.setAttribute('aria-pressed', n === index ? 'true' : 'false');
    });
    if (pagerLabel) pagerLabel.textContent = NAMES[index];
    layout();
    seedSteam();
  }
  dots.forEach(function (d, n) {
    d.addEventListener('click', function () { go(n); });
  });

  /* ---------------- steam ---------------- */
  var parts = [];
  var running = false;
  var frozen = false;
  var raf = 0;
  var last = 0;

  function sizeCanvas() {
    var r = stage.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(r.width * DPR));
    canvas.height = Math.max(1, Math.round(r.height * DPR));
  }

  function emitter() {
    var active = slides[index];
    var cup = active && active.querySelector('.slide__cup');
    if (!cup) return null;
    var cr = cup.getBoundingClientRect();
    if (!cr.height) return null;
    var sr = stage.getBoundingClientRect();
    var rim = parseFloat(active.getAttribute('data-rim') || '0.06');
    return {
      x: cr.left - sr.left + cr.width / 2,
      y: cr.top - sr.top + cr.height * (rim + 0.012),
      w: cr.width
    };
  }

  function spawn(e) {
    if (parts.length > 64) return;
    parts.push({
      x: e.x + (Math.random() - 0.5) * e.w * 0.46,
      y: e.y + (Math.random() - 0.5) * 5,
      vy: -(9 + Math.random() * 12),
      r: 3 + Math.random() * 4,
      age: 0,
      life: 4.2 + Math.random() * 2.6,
      phase: Math.random() * Math.PI * 2
    });
  }

  function step(dt) {
    var e = emitter();
    if (e) {
      var want = 14 * dt + (Math.random() < 0.5 ? 0.5 : 0);
      for (var k = 0; k < want; k++) spawn(e);
    }
    for (var j = 0; j < parts.length; j++) {
      var p = parts[j];
      p.age += dt;
      p.y += p.vy * dt;
      p.x += (Math.sin(p.age * 1.1 + p.phase) * 14 + (p.age / p.life) * 9) * dt;
    }
    for (var m = parts.length - 1; m >= 0; m--) {
      if (parts[m].age >= parts[m].life) parts.splice(m, 1);
    }
  }

  function draw() {
    var w = canvas.width / DPR;
    var h = canvas.height / DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, w, h);

    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var u = p.age / p.life;
      var rad = p.r * (1 + u * 1.9);
      var a = Math.sin(Math.PI * u) * 0.085;
      if (a <= 0.002) continue;
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
      g.addColorStop(0, 'rgba(126,104,80,' + a.toFixed(3) + ')');
      g.addColorStop(0.6, 'rgba(126,104,80,' + (a * 0.34).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(126,104,80,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame(t) {
    if (!running) return;
    if (!last) last = t;
    var dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (!frozen) step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function startSteam() {
    if (running) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stopSteam() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  function seedSteam() {
    parts.length = 0;
    for (var i = 0; i < 90; i++) step(1 / 60);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopSteam();
    else if (!reduced && !still) startSteam();
  });

  /* ---------------- scroll timeline ---------------- */
  function buildScroll() {
    if (reduced || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    var vh = window.innerHeight;

    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true
      }
    });

    tl.to('#lyrBg', { y: -vh * 0.10, duration: 1 }, 0)
      .to('#lyrProduct', { y: -vh * 0.15, duration: 1 }, 0)
      .to('.slide__splash', { y: -vh * 0.15, duration: 1 }, 0)
      .to('#lyrBeans', { y: -vh * 0.26, duration: 1 }, 0)
      .to('#lyrBeansFront', { y: -vh * 0.34, duration: 1 }, 0)
      .to('#lyrCopy', { y: -vh * 0.05, duration: 1 }, 0)
      .to('#lyrCopy', { opacity: 0, duration: 0.45 }, 0.28)
      .fromTo(tag, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4 }, 0.58);

    mainTl = tl;
    ScrollTrigger.refresh();
  }

  /* ---------------- boot ---------------- */
  sizeCanvas();
  layout();
  go(/[?&]slide=1/.test(q) ? 1 : 0);

  if (reduced || still) {
    seedSteam();
    draw();
    if (tag) tag.style.opacity = '1';
  } else {
    startSteam();
  }
  buildScroll();

  window.addEventListener('resize', function () {
    sizeCanvas(); layout();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    if (reduced || still) draw();
  }, { passive: true });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      layout();
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  }
  window.addEventListener('load', function () {
    layout();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });

  /* deterministic stills for review screenshots */
  var fw = q.match(/[?&]frames=([0-9]+)/);
  if (fw) {
    var n = parseInt(fw[1], 10);
    parts.length = 0;
    for (var fi = 0; fi < n; fi++) step(1 / 60);
    frozen = true;
    product.classList.add('is-frames');
    startSteam();
  }
  var pg = q.match(/[?&]progress=([0-9.]+)/);
  if (pg && mainTl) mainTl.progress(parseFloat(pg[1]));
  var sc = q.match(/[?&]scroll=([0-9.]+)/);
  if (sc) {
    var max = hero.offsetHeight - window.innerHeight;
    window.scrollTo(0, Math.round(max * parseFloat(sc[1])));
  }
  var pr = /[?&]probe=1/.test(q);
  if (pr) {
    var cupEl = slides[index].querySelector('.slide__cup');
    var r = cupEl.getBoundingClientRect();
    var sr2 = stage.getBoundingClientRect();
    document.title = 'PROBE ' + JSON.stringify({
      vw: window.innerWidth, vh: window.innerHeight,
      stageH: Math.round(sr2.height),
      cup: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
      canvas: [canvas.width, canvas.height],
      parts: parts.length,
      em: emitter(),
      yMin: parts.length ? Math.round(Math.min.apply(null, parts.map(function(z){return z.y;}))) : null,
      yMax: parts.length ? Math.round(Math.max.apply(null, parts.map(function(z){return z.y;}))) : null,
      scrollY: Math.round(window.scrollY)
    });
  }
})();
