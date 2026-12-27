/* Hush Café — coffee hero.
   One GSAP timeline scrubbed by the 180vh wrap; CSS sticky does the pinning.
   Layer speeds: bg 10% · cup 15% · splash 30% · beans 22–30% · copy 5%.
   The steam is a 2D particle canvas whose emitter is re-measured every frame
   from the live cup rect, so it stays on the rim while the layers move. */
(function () {
  var stage = document.getElementById('heroStage');
  var wrap = document.getElementById('heroWrap');
  var cupBox = document.getElementById('cupBox');
  var canvas = document.getElementById('steam');
  var tag = document.getElementById('heroTag');
  if (!stage || !wrap || !cupBox || !canvas) return;

  var still = /(\?|&)still=1/.test(location.search);
  if (still) document.body.classList.add('is-still');
  var forceMotion = /[?&]motion=1/.test(location.search);
  if (forceMotion) document.documentElement.classList.add('force-motion');
  var reduced = !forceMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var bgm = location.search.match(/[?&]bg=([0-9])/);
  if (bgm) {
    canvas.style.background = 'rgba(0,80,200,.45)';
    if (bgm[1] === '2') canvas.style.mixBlendMode = 'normal';
  }

  var PLATE = { aspect: 1989 / 1180 };
  var slides = Array.prototype.slice.call(cupBox.querySelectorAll('.slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.dot'));
  var index = 0;

  /* ---------- geometry ---------- */
  function layout() {
    var boxH = cupBox.clientHeight;
    var pad = window.innerWidth < 900 ? 26 : 26;
    var cupH = Math.max(120, boxH - pad);

    slides.forEach(function (slide) {
      var cup = slide.querySelector('.slide__cup');
      var splash = slide.querySelector('.slide__splash');
      if (!cup || !splash) return;

      cup.style.height = cupH + 'px';
      var maxW = cupBox.clientWidth * (window.innerWidth < 900 ? 0.56 : 0.46);
      if (cup.offsetWidth > maxW) cup.style.height = (cupH * maxW / cup.offsetWidth) + 'px';
      var cupW = cup.offsetWidth;
      var cupTop = cup.offsetTop;
      var ccx = cup.offsetLeft + cupW / 2;
      var realH = cup.offsetHeight;

      var sh = realH * 0.52;
      var sw = sh * PLATE.aspect;
      splash.style.width = sw + 'px';
      splash.style.height = sh + 'px';
      splash.style.left = (ccx - sw / 2) + 'px';
      splash.style.top = (cupTop + realH * 0.72 - sh / 2) + 'px';

      slide.__cupW = cupW;
      slide.__cupH = realH;
    });

    var active = slides[index];
    if (active && active.__cupW) cupBox.style.setProperty('--cupw', active.__cupW + 'px');
  }

  function go(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) { s.classList.toggle('is-on', n === index); });
    dots.forEach(function (d, n) {
      d.classList.toggle('is-on', n === index);
      d.setAttribute('aria-selected', n === index ? 'true' : 'false');
    });
    var active = slides[index];
    if (active && active.__cupW) cupBox.style.setProperty('--cupw', active.__cupW + 'px');
  }

  dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n); }); });

  /* ---------- steam particles ---------- */
  var ctx = canvas.getContext('2d');
  var DPR = Math.min(1.5, window.devicePixelRatio || 1);
  var parts = [];
  var mainTl = null;
  var raf = 0, last = 0, running = false;

  function sizeCanvas() {
    canvas.width = Math.round(stage.clientWidth * DPR);
    canvas.height = Math.round(stage.clientHeight * DPR);
  }

  function emitter() {
    var active = slides[index];
    var cup = active && active.querySelector('.slide__cup');
    if (!cup) return null;
    var sr = stage.getBoundingClientRect();
    var cr = cup.getBoundingClientRect();
    return {
      x: cr.left - sr.left + cr.width / 2,
      y: cr.top - sr.top + cr.height * 0.03,
      w: cr.width
    };
  }

  function spawn(e) {
    if (parts.length > 44) return;
    parts.push({
      x: e.x + (Math.random() - 0.5) * e.w * 0.42,
      y: e.y + (Math.random() - 0.5) * 6,
      vy: -(16 + Math.random() * 22),
      r: 7 + Math.random() * 9,
      age: 0,
      life: 3.6 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2
    });
  }

  function step(dt) {
    var e = emitter();
    if (e) {
      var want = 26 * dt + (Math.random() < 0.6 ? 1 : 0) * 0.6;
      for (var k = 0; k < want; k++) spawn(e);
    }
    for (var j = 0; j < parts.length; j++) {
      var q = parts[j];
      q.age += dt;
      q.y += q.vy * dt;
      q.x += (Math.sin(q.age * 1.5 + q.phase) * 9 + (q.age / q.life) * 14) * dt;
    }
    for (var m = parts.length - 1; m >= 0; m--) {
      if (parts[m].age >= parts[m].life) parts.splice(m, 1);
    }
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, canvas.width / DPR, canvas.height / DPR);

    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      var u = p.age / p.life;
      var rad = p.r * (1 + u * 1.7);
      var a = Math.sin(Math.PI * u) * (location.search.indexOf('dbg') >= 0 ? 0.95 : 0.55);
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
      g.addColorStop(0, 'rgba(112,86,60,' + a.toFixed(3) + ')');
      g.addColorStop(1, 'rgba(112,86,60,0)');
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
    step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function startSteam() {
    if (reduced || still || running) return;
    running = true; last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stopSteam() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopSteam();
    else startSteam();
  });

  /* ---------- scroll timeline ---------- */
  function buildScroll() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    var vh = window.innerHeight;
    var copy = ['.eyebrow', '.hero__h1', '.lead', '.pill'];

    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '#heroWrap',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true
      }
    });

    tl.to('#layerBg', { y: -vh * 0.10, duration: 1 }, 0)
      .to('#layerCup', { y: -vh * 0.15, duration: 1 }, 0)
      .to('.slide__splash', { y: -vh * 0.15, duration: 1 }, 0)
      .to('#layerBeans', { y: -vh * 0.24, duration: 1 }, 0)
      .to('#layerBeansNear', { y: -vh * 0.30, duration: 1 }, 0)
      .to('#layerCopy', { y: -vh * 0.05, duration: 1 }, 0)
      .to(copy, { opacity: 0, y: -18, duration: 0.55 }, 0)
      .fromTo(tag, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.45 }, 0.55);

    ScrollTrigger.refresh();
    mainTl = tl;
  }

  /* ---------- boot ---------- */
  sizeCanvas();
  layout();
  go(/[?&]slide=1/.test(location.search) ? 1 : 0);
  buildScroll();
  startSteam();

  window.addEventListener('resize', function () {
    sizeCanvas(); layout();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  window.addEventListener('load', function () {
    layout();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });

  if (location.search.indexOf('probe') >= 0) {
    var maxP = wrap.offsetHeight - window.innerHeight;
    window.scrollTo(0, Math.round(maxP * 0.6));
    var sr = stage.getBoundingClientRect();
    var cr = document.querySelector('.slide__cup').getBoundingClientRect();
    document.title = 'PROBE ' + JSON.stringify({
      scrollY: Math.round(window.scrollY),
      stageTop: Math.round(sr.top),
      stageH: Math.round(sr.height),
      cupTop: Math.round(cr.top),
      canvasW: canvas.width,
      canvasH: canvas.height,
      particles: parts.length,
      box: (function(b){return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)];})(cupBox.getBoundingClientRect()),
      cup: (function(b){return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)];})(document.querySelector('.slide.is-on .slide__cup').getBoundingClientRect()),
      splash: (function(b){return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)];})(document.querySelector('.slide.is-on .slide__splash').getBoundingClientRect()),
      ped: (function(b){return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)];})(document.querySelector('.pedestal').getBoundingClientRect()),
      vh: window.innerHeight, vw: window.innerWidth
    });
  }

  /* deterministic stills: advance the sim, then paint one frame */
  var fw = location.search.match(/[?&]frames=([0-9]+)/);
  if (fw) {
    stopSteam();
    var n = parseInt(fw[1], 10);
    for (var fi = 0; fi < n; fi++) step(1 / 60);
    draw();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = 'rgba(20,60,120,.9)';
    ctx.fillRect(40, 300, 120, 80);
    var cs = getComputedStyle(canvas);
    document.title = 'T parts=' + parts.length + ' disp=' + cs.display + ' op=' + cs.opacity + ' z=' + cs.zIndex + ' blend=' + cs.mixBlendMode + ' wh=' + canvas.width + 'x' + canvas.height + ' rect=' + JSON.stringify(canvas.getBoundingClientRect());
  }
  var pg = location.search.match(/[?&]progress=([0-9.]+)/);
  if (pg && mainTl) mainTl.progress(parseFloat(pg[1]));

  var forced = location.search.match(/[?&]scroll=([0-9.]+)/);
  if (forced) {
    var max = wrap.offsetHeight - window.innerHeight;
    window.scrollTo(0, Math.round(max * parseFloat(forced[1])));
  }
})();
