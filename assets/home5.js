/* Home, 1 Dec 2026, round 3: Freedom, Judgment and Foresight as short product scenes.
   Each scene is an Aiera conversation in front of the SpendOS record it changes, with a result card at the end.
   Sample data throughout. The scene plays when its tab is open and the section is in view; the tabs then move on
   by themselves for one pass, until someone picks one. A replay control plays the open scene again. */
(function () {
  var C = document.getElementById('chg'); if (!C) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var SC = [
    /* text cuts (2 Dec): the laptop order card shows only its number and title; the chat beside it gives the quantities */
    { rec: { id: 'PO-20431', t: 'Laptops for the Pune team', rows: [], st: ['Draft', 'Sent to supplier'] },
      msgs: [['u', 'I need 40 laptops for the new Pune team.'], ['typ'], ['a', 'Checked and ready. Here is what I found.'],
        ['chk', 'Policy', 'Standard model, inside your limit'], ['chk', 'Budget', '$61K left in the IT budget this quarter'], ['chk', 'Stock', '10 spare in the Bengaluru store'], ['chk', 'Contract', '30 at $1,080 each on the catalog contract'],
        ['a', 'Move 10 from stock and order 30?'], ['u', 'Yes, go ahead.']],
      toast: ['PO-20431 sent', '10 reserved from stock · delivery by Dec 8'] },
    { rec: { id: 'RFQ-3307', t: 'Pump housing, cast iron', rows: [['Best quote', '$48.20 a unit'], ['Should-cost', '$41.60 a unit', 1], ['Volume', '12,000 units a year']], st: ['Quotes in', 'Counter sent'] },
      msgs: [['al', 'The best quote is $48.20 a unit. My should-cost, on this month’s iron index, is $41.60, so it is 16% high.'],
        ['sc', [['Iron, 9.4 kg', 14.10], ['Casting, machining', 15.30], ['Coating, testing', 4.20], ['Freight', 2.60], ['Overhead, margin', 5.40]], 48.20],
        ['a', 'Most of the gap is in machining time and margin. Your options:'],
        ['opts', ['Counter at $43.50, with the breakdown attached', 'Ask two more foundries to quote', 'Accept $48.20'], [0]],
        ['u', 'Counter at $43.50, and share the breakdown.']],
      toast: ['Counter-offer sent at $43.50', 'Should-cost breakdown attached · reason kept'] },
    { rec: { id: 'TND-0912', t: 'HDPE resin for Plant 2', rows: [['Raised by', 'Plant 2 buyer'], ['Volume', '180 t a quarter'], ['Same resin, open', '2 more tenders', 1]], st: ['New tender', 'One tender, 3 plants'] },
      msgs: [['ev', 'New tender · HDPE resin, 180 t · from the Plant 2 buyer'], ['typ'],
        ['al', 'Before this goes out: two other plants have open tenders for the same resin, with three vendors in common.'],
        ['cons', [['Plant 1', '120 t'], ['Plant 2', '180 t'], ['Plant 3', '90 t']], 'One tender, 390 t'],
        ['trend', 'HDPE price index, last 6 months', [104, 106, 103, 101, 100, 94], '−6% this month'],
        ['a', 'The resin price is also down 6% this month. Do you want me to get more information from the three vendors?'],
        ['u', 'Yes, and draft one tender for all three plants.']],
      toast: ['One tender drafted for 3 plants', '390 t · priced on this month’s index'] }
  ];

  function msg(m) {
    var k = m[0];
    if (k === 'u') return '<div class="mg-m mg-u">' + esc(m[1]) + '</div>';
    if (k === 'typ') return '<div class="mg-m mg-typ"><i></i><i></i><i></i></div>';
    if (k === 'a') return '<div class="mg-m mg-a">' + esc(m[1]) + '</div>';
    if (k === 'al') return '<div class="mg-m mg-a mg-al"><span class="mg-sig"></span>' + esc(m[1]) + '</div>';
    if (k === 'chk') return '<div class="mg-m mg-chk"><i></i><b>' + esc(m[1]) + '</b><span>' + esc(m[2]) + '</span></div>';
    if (k === 'bars') return '<div class="mg-m mg-bars">' + m[1].map(function (b) { return '<div class="' + (b[3] ? 'hi' : '') + '"><span>' + esc(b[0]) + '</span><em style="--w:' + (b[2] / 14 * 100) + '%"></em><b>' + esc(b[1]) + '</b></div>'; }).join('') + '</div>';
    if (k === 'opts') return '<ol class="mg-m mg-opts" data-pick="' + m[2].join(',') + '">' + m[1].map(function (o, i) { return '<li data-i="' + i + '"><span>' + (i + 1) + '</span>' + esc(o) + '</li>'; }).join('') + '</ol>';
    if (k === 'ev') return '<div class="mg-m mg-ev"><i></i>' + esc(m[1]) + '</div>';
    if (k === 'sc') {
      var tot = m[1].reduce(function (x, p) { return x + p[1]; }, 0), q = m[2];
      return '<div class="mg-m mg-sc"><div class="r"><span>Should-cost</span><div class="bar" style="--w:' + (tot / q * 100) + '%">' + m[1].map(function (p, i) { return '<em style="--f:' + (p[1] / tot * 100) + '%;--d:' + (i * .12) + 's"></em>'; }).join('') + '</div><b>$' + tot.toFixed(2) + '</b></div>' +
        '<div class="r q"><span>Best quote</span><div class="bar"><em style="--f:100%"></em><i style="left:' + (tot / q * 100) + '%"></i></div><b>$' + q.toFixed(2) + '</b></div>' +
        '<ul>' + m[1].map(function (p) { return '<li><span>' + esc(p[0]) + '</span><b>$' + p[1].toFixed(2) + '</b></li>'; }).join('') + '</ul></div>';
    }
    if (k === 'cons') return '<div class="mg-m mg-cons"><svg viewBox="0 0 300 96" aria-hidden="true">' + m[1].map(function (p, i) { var y = 16 + i * 32; return '<path class="l" style="--d:' + (i * .15) + 's" d="M92 ' + y + ' C150 ' + y + ' 160 48 206 48"/>'; }).join('') + '<rect x="206" y="42" width="12" height="12" class="n"/></svg>' +
      '<ul class="src">' + m[1].map(function (p) { return '<li><b>' + esc(p[0]) + '</b><span>' + esc(p[1]) + '</span></li>'; }).join('') + '</ul><p class="to">' + esc(m[2]) + '</p></div>';
    if (k === 'trend') {
      var v = m[2], mn = Math.min.apply(0, v) - 2, mx = Math.max.apply(0, v) + 2, pts = v.map(function (y, i) { return (i * 52 + 4) + ',' + (40 - (y - mn) / (mx - mn) * 36).toFixed(1); });
      return '<div class="mg-m mg-trend"><span>' + esc(m[1]) + '</span><svg viewBox="0 0 268 44" aria-hidden="true"><polyline points="' + pts.join(' ') + '"/><rect x="' + (pts[pts.length - 1].split(',')[0] - 4) + '" y="' + (pts[pts.length - 1].split(',')[1] - 4) + '" width="8" height="8"/></svg><b>' + esc(m[3]) + '</b></div>';
    }
    if (k === 'tl') return '<div class="mg-m mg-tl"><div class="ax"><span>Now</span><span>+30</span><span>+60</span><span>+90 days</span></div><div class="ln">' + m[1].map(function (p) { return '<i class="' + (p[2] ? 'hi' : '') + '" style="left:' + (p[0] / 90 * 100) + '%"></i>'; }).join('') + '</div><ul>' + m[1].map(function (p) { return '<li class="' + (p[2] ? 'hi' : '') + '"><b>+' + p[0] + ' days</b>' + esc(p[1]) + '</li>'; }).join('') + '</ul></div>';
    return '';
  }
  function build(scn, d) {
    scn.innerHTML = '<div class="mg">' +
      '<div class="mg-rec"><div class="hd"><span>' + esc(d.rec.id) + '</span><span class="st"><i></i><em>' + esc(d.rec.st[0]) + '</em></span></div><b class="t">' + esc(d.rec.t) + '</b>' +
        d.rec.rows.map(function (r) { return '<div class="mg-rr' + (r[2] ? ' hi' : '') + '"><span>' + esc(r[0]) + '</span><span>' + esc(r[1]) + '</span></div>'; }).join('') + '<div class="sk"><i></i><i></i></div></div>' +
      '<div class="mg-chat"><div class="hd"><span><i></i>SpendOS</span><span></span></div><div class="mg-body">' + d.msgs.map(msg).join('') + '</div></div>' +
      '<div class="mg-toast"><i></i><div><b>' + esc(d.toast[0]) + '</b><span>' + esc(d.toast[1]) + '</span></div></div>' +
    '</div>';
  }
  var scns = [].slice.call(C.querySelectorAll('.stage .scn'));
  scns.forEach(function (s, i) { if (SC[i]) { build(s, SC[i]); finalState(s); } });

  var timers = [], cur = -1, live = false, auto = true, adv = 0;   /* adv: tabs moved on by themselves (visual clarity, C5) */
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function finalState(s) {
    s.querySelectorAll('.mg-m').forEach(function (m) { m.classList.add('in'); if (m.classList.contains('mg-typ')) m.classList.add('gone'); });
    s.querySelectorAll('.mg-opts').forEach(function (o) { o.dataset.pick.split(',').forEach(function (i) { var li = o.querySelector('[data-i="' + i + '"]'); if (li) li.classList.add('pick'); }); });
    s.querySelector('.mg').classList.add('done');
    s.querySelector('.mg-rec .st em').textContent = SC[scns.indexOf(s)].rec.st[1];
  }
  function play(i) {
    clear(); cur = i; var s = scns[i], d = SC[i]; if (!s || !d) return;
    var mg = s.querySelector('.mg'), ms = [].slice.call(s.querySelectorAll('.mg-m'));
    if (reduce) { finalState(s); return; }
    mg.classList.remove('done'); s.querySelector('.mg-rec .st em').textContent = d.rec.st[0];
    ms.forEach(function (m) { m.classList.remove('in', 'gone'); });
    s.querySelectorAll('.mg-opts li').forEach(function (li) { li.classList.remove('pick'); });
    var t = 500;
    ms.forEach(function (m, k) {
      var kind = d.msgs[k][0];
      at(t, function () { var prev = ms[k - 1]; if (prev && prev.classList.contains('mg-typ')) prev.classList.add('gone'); m.classList.add('in'); });
      t += kind === 'typ' ? 1000 : kind === 'chk' ? 620 : kind === 'u' ? 1100 : kind === 'ev' ? 900 : kind === 'bars' || kind === 'tl' || kind === 'trend' ? 1900 : kind === 'sc' || kind === 'cons' ? 2300 : kind === 'opts' ? 1700 : 1200;
      if (kind === 'u' && k > 0) {
        var o = s.querySelector('.mg-opts');
        if (o) at(t - 700, function () { o.dataset.pick.split(',').forEach(function (j) { o.querySelector('[data-i="' + j + '"]').classList.add('pick'); }); });
      }
    });
    at(t + 200, function () { mg.classList.add('done'); s.querySelector('.mg-rec .st em').textContent = d.rec.st[1]; });
    at(t + 5200, function () {
      /* visual clarity (2 Dec, C5): the tabs move on by themselves for one pass only (scene one, two, three), then rest */
      if (!auto || !live || adv >= scns.length - 1) return; adv++;
      var b = C.querySelectorAll('.chg-i button')[(i + 1) % scns.length]; if (b) { b._auto = true; b.click(); }
    });
  }
  /* visual clarity (2 Dec, C5): replay plays the open scene again from its first message; the tabs then stay where they are */
  if (!reduce && window.AER && AER.replay) AER.replay(C.querySelector('.stage'), function () { auto = false; var i = scns.findIndex(function (s) { return s.classList.contains('on'); }); play(i < 0 ? 0 : i); });
  /* follow the tabs */
  var mo = new MutationObserver(function () { var i = scns.findIndex(function (s) { return s.classList.contains('on'); }); if (i >= 0 && i !== cur && live) play(i); });
  scns.forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ['class'] }); });
  C.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (!b) return; if (b._auto) b._auto = false; else auto = false; });
  if (!('IntersectionObserver' in window)) { live = true; play(0); return; }
  new IntersectionObserver(function (es) {
    var v = es[0].isIntersecting;
    if (v && !live) { live = true; var i = scns.findIndex(function (s) { return s.classList.contains('on'); }); play(i < 0 ? 0 : i); }
    else if (!v && live) { live = false; clear(); var j = scns.findIndex(function (s) { return s.classList.contains('on'); }); if (j >= 0) finalState(scns[j]); cur = -1; }
  }, { threshold: .35 }).observe(C.querySelector('.stage'));
})();
