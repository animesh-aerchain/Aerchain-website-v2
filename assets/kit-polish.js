/* Depth polish, batch 8 · Home agents thread (visual rebuild plan §3, "Six agents + decision card": put them on one thread, K5).
   Wide screens: one line runs under the six agents, left to right, then on to the card where a person decides.
   Narrow screens: the same line joins the six icons from top to bottom. Draws once at 35% in view; reduced motion
   shows the finished line. No text is drawn; the SVG is decorative. */
(function () {
  var ol = document.querySelector('.kp-ag');
  if (!ol) return;
  document.documentElement.classList.add('kp-js');
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wrap = ol.parentElement;
  wrap.classList.add('kp-agw');
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'kp-th');
  svg.setAttribute('aria-hidden', 'true');
  wrap.insertBefore(svg, wrap.firstChild);
  var played = RM, SPEED = 1100;   // px per second of line

  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }

  function draw() {
    var W = wrap.getBoundingClientRect(), ics = [].slice.call(ol.querySelectorAll('.ag-ic'));
    if (!ics.length || !W.width) return;
    var R = ics.map(function (i) { var r = i.getBoundingClientRect(); return { l: r.left - W.left, t: r.top - W.top, w: r.width, h: r.height }; });
    var wide = R.length > 1 && Math.abs(R[0].t - R[R.length - 1].t) < 4;
    var segs = [], nodes = [];
    if (wide) {
      var y = R[0].t + R[0].h + 22, x0 = R[0].l + R[0].w / 2, xs = R.map(function (r) { return r.l + r.w / 2; });
      var d = 'M' + x0 + ' ' + y + 'H' + xs[xs.length - 1];
      xs.forEach(function (x) { nodes.push({ x: x, y: y }); });
      var card = wrap.querySelector('.asks .dec');
      if (card) {
        var C = card.getBoundingClientRect(), cr = C.right - W.left, cy = C.top - W.top + Math.min(C.height / 2, 56);
        var room = Math.max(0, (window.innerWidth - W.right)), xr = W.width + Math.min(28, Math.max(0, room - 12));
        d += 'H' + xr + 'V' + cy + 'H' + (cr + 4);
        nodes.push({ x: cr, y: cy, end: true });
      }
      segs.push(d);
    } else {
      for (var i = 0; i < R.length - 1; i++) {
        var x = R[i].l + R[i].w / 2;
        segs.push('M' + x + ' ' + (R[i].t + R[i].h + 6) + 'V' + (R[i + 1].t - 6));
      }
    }
    svg.textContent = '';
    svg.setAttribute('viewBox', '0 0 ' + W.width + ' ' + W.height);
    svg.setAttribute('width', W.width); svg.setAttribute('height', W.height);
    var t = 0, paths = [];
    segs.forEach(function (d) {
      var p = el('path', { d: d }); svg.appendChild(p);
      var L = p.getTotalLength(), dur = L / SPEED;
      p.style.strokeDasharray = L + ' ' + L;
      p.style.strokeDashoffset = played ? 0 : L;
      p.style.transitionDuration = dur + 's'; p.style.transitionDelay = t + 's';
      p.style.transitionTimingFunction = segs.length > 1 ? 'linear' : 'ease-in-out';
      paths.push(p); p._start = t; p._dur = dur; t += dur;
    });
    nodes.forEach(function (n, k) {
      var r = el('rect', { x: n.x - 4, y: n.y - 4, width: 8, height: 8, 'class': n.end ? 'end' : '' });
      // a node appears as the line reaches it (the single wide path runs from the first node)
      var p = paths[0], frac = p ? Math.min(1, (k === 0 ? 0 : (n.end ? 1 : (n.x - nodes[0].x) / p.getTotalLength()))) : 0;
      r.style.setProperty('--d', (p ? p._dur * (n.end ? 1 : frac) : 0).toFixed(2) + 's');
      svg.appendChild(r);
    });
    if (played) svg.classList.add('on', 'still');
  }

  function play() {
    played = true; svg.classList.remove('still'); void svg.getBoundingClientRect(); svg.classList.add('on');
    [].forEach.call(svg.querySelectorAll('path'), function (p) { p.style.strokeDashoffset = 0; });
  }

  draw();
  /* visual clarity (2 Dec, C7): replay draws the thread again from its start; bottom-left, clear of the six agents */
  if (!RM && window.AER && AER.replay) AER.replay(wrap, function () {
    played = false; svg.classList.remove('on', 'still'); draw();
    requestAnimationFrame(function () { requestAnimationFrame(play); });
  }, { dark: true, pos: 'bl' });
  if (!played && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); requestAnimationFrame(play); } });
    }, { threshold: 0.35 });
    io.observe(ol);
  } else { played = true; draw(); }

  var rz;
  function redraw() { clearTimeout(rz); rz = setTimeout(function () { var was = played; draw(); if (was) svg.classList.add('on'); }, 120); }
  window.addEventListener('resize', redraw);
  if (window.ResizeObserver) new ResizeObserver(redraw).observe(wrap);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
  window.addEventListener('load', redraw);
})();
