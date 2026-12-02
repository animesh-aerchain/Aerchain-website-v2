/* Aerchain depth kit · motion (visual rebuild plan §2, K9). Five moves only: rise, draw, settle, resolve, drift.
   A scene is any element with data-k. At 35% in view (or once it fills half the screen) it gets .k-on (rise and draw play, once), then .k-done after
   data-k-done ms (default 1500): the settle and the resolve. Reduced motion, or no IntersectionObserver: the finished
   frame at once. No loops, no count-ups. */
(function () {
  var doc = document.documentElement;
  doc.classList.add('k-js');
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // K2 stack: two sheets behind a .k-doc.k-stack
  [].forEach.call(document.querySelectorAll('.k-doc.k-stack'), function (d) {
    if (d.querySelector(':scope > .k-sh')) return;
    ['k-sh b', 'k-sh'].forEach(function (c) { var i = document.createElement('i'); i.className = c; i.setAttribute('aria-hidden', 'true'); d.insertBefore(i, d.firstChild); });
  });

  // draw: each .k-draw path gets --kl, its drawn length on screen, for stroke-dashoffset (works with non-scaling strokes)
  function measure() {
    [].forEach.call(document.querySelectorAll('path.k-draw, line.k-draw, polyline.k-draw'), function (p) {
      try {
        var L = p.getTotalLength(), m = p.getScreenCTM();
        var s = m ? Math.max(Math.abs(m.a) + Math.abs(m.b), Math.abs(m.c) + Math.abs(m.d)) : 1;
        if (L > 0) p.style.setProperty('--kl', Math.ceil(L * s + 4) + 'px');
      } catch (e) {}
    });
  }
  measure();
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(measure, 150); });

  // rise order: each .k-rise gets --i in document order within its scene (max 4 steps of 80ms)
  var scenes = [].slice.call(document.querySelectorAll('[data-k]'));
  scenes.forEach(function (s) {
    [].forEach.call(s.querySelectorAll('.k-rise'), function (el, n) { if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', Math.min(n, 4)); });
  });

  function play(s) {
    s.classList.add('k-on');
    var t = parseInt(s.getAttribute('data-k-done') || '1500', 10);
    clearTimeout(s._kt);
    s._kt = setTimeout(function () { s.classList.add('k-done'); }, RM ? 0 : t);
  }
  function reset(s) { clearTimeout(s._kt); s.classList.remove('k-on', 'k-done'); void s.offsetWidth; }

  if (RM || !('IntersectionObserver' in window)) {
    scenes.forEach(function (s) { s.classList.add('k-on', 'k-done'); });
  } else {
    // launch fix (2 Dec): a scene plays at 35% in view, or once its visible part fills half the screen,
    // so scenes taller than ~2.9 screens (short phones, phones held sideways) still play.
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var tall = e.intersectionRect.height >= window.innerHeight * 0.5;
        if (e.isIntersecting && (e.intersectionRatio >= 0.35 || tall)) { play(e.target); io.unobserve(e.target); }
      });
    }, { threshold: [0, 0.1, 0.2, 0.35] });
    scenes.forEach(function (s) { io.observe(s); });
  }

  // replay (visual clarity plan S5, 2 Dec): every kit scene that moves gets the shared control from parts.js.
  // data-rp on a scene: "bl" puts it bottom-left; "dark" or "light" forces its look (for example data-rp="bl dark").
  window.AER = window.AER || {};
  window.AER.kplay = function (s) { reset(s); requestAnimationFrame(function () { play(s); }); };
  if (!RM && window.AER.replay) scenes.forEach(function (s) {
    if (s.matches('a, button, .k-figs')) return;                                       // links, filter chips, figure rows
    if (!s.querySelector('.k-rise, .k-draw, .k-settle, .k-resolve, .k-fade')) return;  // nothing moves
    var rp = (s.getAttribute('data-rp') || '').split(/\s+/);
    window.AER.replay(s, function () { window.AER.kplay(s); }, {
      pos: rp.indexOf('bl') > -1 ? 'bl' : '',
      dark: rp.indexOf('dark') > -1 ? true : rp.indexOf('light') > -1 ? false : null
    });
  });

  // drift: stage line fields shift up to 6px with scroll (layers only, never text)
  if (RM) return;
  var stages = [].slice.call(document.querySelectorAll('.k-stage'));
  if (!stages.length) return;
  var ticking = false;
  function drift() {
    ticking = false;
    var vh = window.innerHeight;
    stages.forEach(function (st) {
      var r = st.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);   // -1..1
      st.style.setProperty('--k-drift', (Math.max(-1, Math.min(1, p)) * 6).toFixed(2) + 'px');
    });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
  drift();
})();
