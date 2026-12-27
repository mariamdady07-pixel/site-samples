(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.chip[data-panel]'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel'));

  var menu = document.getElementById('menu');

  function applyView(mode) {
    if (!menu) return;
    menu.setAttribute('data-view', mode);
    var vb = menu.querySelectorAll('.viewtoggle__b');
    for (var i = 0; i < vb.length; i++) {
      var on = vb[i].getAttribute('data-view') === mode;
      vb[i].classList.toggle('is-on', on);
      vb[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function show(id) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-panel') === id;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    var active = null;
    panels.forEach(function (p) {
      var on = p.id === id;
      p.classList.toggle('is-active', on);
      if (on) active = p;
    });
    applyView((active && active.getAttribute('data-view-default')) || 'list');
  }

  function pick(btn) {
    var group = btn.parentNode;
    var all = group.querySelectorAll('.opt');
    for (var i = 0; i < all.length; i++) {
      all[i].classList.remove('is-on');
      all[i].setAttribute('aria-pressed', 'false');
    }
    btn.classList.add('is-on');
    btn.setAttribute('aria-pressed', 'true');
    var li = btn.closest('.item');
    var num = li.querySelector('.price__num');
    if (num) num.textContent = btn.getAttribute('data-price');
    var addb = li.querySelector('.add-btn');
    if (addb) addb.setAttribute('data-price', btn.getAttribute('data-price'));
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var opt = e.target.closest('.opt');
    if (opt) { pick(opt); return; }

    var v = e.target.closest('.viewtoggle__b');
    if (v) {
      applyView(v.getAttribute('data-view'));
      return;
    }

    var b = e.target.closest('.add-btn');
    if (!b || !window.HUSH_ORDER) return;
    var li = b.closest('.item');
    var on = li.querySelector('.opt.is-on');
    var label = on ? on.getAttribute('data-label') : '';
    var img = li.querySelector('.item__thumb');
    window.HUSH_ORDER.add(
      b.getAttribute('data-name'),
      Number(b.getAttribute('data-price')) || 0,
      b.getAttribute('data-section'),
      img ? img.getAttribute('src') : '',
      label
    );
  });

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(t.getAttribute('data-panel')); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = tabs[(i + d + tabs.length) % tabs.length];
      n.focus();
      show(n.getAttribute('data-panel'));
    });
  });
})();
