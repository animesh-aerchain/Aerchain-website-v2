/* Home, 1 Dec 2026: process map (#pm), Knowledge Hub signals (#kh), testimonials (#tm) and the industry give-back widget (#iw).
   The industry figures come from window.LENS (lens-data.js), the same planning model the industry pages use. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function txt(parent, x, y, s, cls, anchor) { var t = el('text', { x: x, y: y, 'class': cls, 'text-anchor': anchor || 'start' }, parent); t.textContent = s; return t; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function onView(node, fn, th) {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(function (es) { fn(es[0].isIntersecting); }, { threshold: th || .2 }).observe(node);
  }

  /* ---------------- 2 · Process map (redrawn 1 Dec, round 2) ----------------
     Today: one request moves between five people over 18 days.
     SpendOS: the same request is finished on day 1, and day 1 is opened up step by step so the reader can see what happened.
     A replay button plays it again. */
  var PM = document.getElementById('pm');
  if (PM) (function () {
    var LANES = ['Requester', 'Buyer', 'Approvers', 'Finance', 'Supplier'];
    /* [day, lane, note, note below the line?]: every lane change is a hand-off (10 in all) */
    var E = [[0, 0, 'Request emailed'], [1, 1, ''], [2, 0, 'Back for details'], [3, 1, ''], [4, 2, ''], [6, 1, 'Chasing quotes'], [6.6, 4, ''], [9, 1, 'Compared by hand'], [10, 2, ''], [15, 3, 'Budget check', 1], [16, 1, 'Keyed into the ERP'], [18, 1, '']];
    var WAIT = [10, 15, 2];
    var STEPS = ['Request read', 'Matched to the contract', 'Policy and budget checked', 'Supplier confirmed', 'Ordered on day 1'];
    var chart = PM.querySelector('.pm-chart'), svg = chart.querySelector('svg'), played = false, raf = 0;
    // replay: the shared control from parts.js (visual clarity plan S6)
    if (!reduce && window.AER && AER.replay) AER.replay(chart, function () { cancelAnimationFrame(raf); played = false; PM._at(0); play(); }, { dark: true });
    function build() {
      var W = Math.max(300, chart.clientWidth - (innerWidth < 900 ? 24 : 64)), mob = W < 620, vs = W < 1000;
      var lx = mob ? 100 : 132, x1 = W - (mob ? 4 : 8), gap = mob ? 40 : 46, top = mob ? 52 : 48;
      var X = function (d) { return lx + (x1 - lx) * d / 18; };
      var tight = (x1 - lx) * 2 / 18 < 125;
      var Y = function (i) { return top + i * gap; };
      var yS = Y(4) + (mob ? 34 : 40), yA = yS + (mob ? 40 : 46);
      var yZ = vs ? yA + 44 : yA + 80, H = vs ? yZ + (STEPS.length - 1) * 30 + 16 : yZ + 40;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var g = el('g', {}, svg);
      /* day grid and axis, on top so it reads first */
      [0, 3, 6, 9, 12, 15, 18].forEach(function (d) {
        el('line', { x1: X(d), x2: X(d), y1: top - 24, y2: yA + 20, stroke: 'rgba(255,255,255,.06)' }, g);
        txt(g, X(d), top - 36, d === 0 ? (mob ? '0' : 'Day 0') : d === 18 ? (mob ? '18' : 'Day 18') : '' + d, 'pm-ax', d === 0 ? 'start' : d === 18 ? 'end' : 'middle');
      });
      txt(g, 0, top - 36, 'Today', 'pm-grp');
      /* visual clarity (2 Dec, C13): a person icon before each person's lane, the agent icon before SpendOS (12px, the label's colour) */
      function who(y, agent, cls) {
        var ic = el('g', { 'class': cls, transform: 'translate(0 ' + (y - 6) + ') scale(.75)', 'aria-hidden': 'true' }, g);
        if (agent) el('path', { 'fill-rule': 'evenodd', d: 'M1.5 1.5h13v13h-13zM3 3v10h10V3zM6 6h4v4H6z' }, ic);
        else { el('circle', { cx: 8, cy: 4.75, r: 3 }, ic); el('path', { d: 'M2 15v-1.5a6 4.75 0 0 1 12 0V15z' }, ic); }
      }
      LANES.forEach(function (n, i) {
        el('line', { x1: lx, x2: x1, y1: Y(i), y2: Y(i), stroke: 'rgba(255,255,255,.08)' }, g);
        who(Y(i), false, 'pm-lane-l'); txt(g, 18, Y(i) + 5, n, 'pm-lane-l');
      });
      el('line', { x1: 0, x2: x1, y1: yS, y2: yS, stroke: 'rgba(255,255,255,.14)' }, g);
      /* the SpendOS lane: a lit band, so it reads as clearly as the five lanes above */
      el('rect', { x: lx, y: yA - 18, width: x1 - lx, height: 36, fill: 'rgba(255,255,255,.035)' }, g);
      who(yA, true, 'pm-lane-l sp'); txt(g, 18, yA + 6, 'SpendOS', 'pm-lane-l sp');
      /* the old path: horizontal = sitting with someone, vertical = a hand-off */
      var d = 'M' + X(E[0][0]) + ' ' + Y(E[0][1]), pts = [[X(E[0][0]), Y(E[0][1])]];
      for (var i = 1; i < E.length; i++) { d += ' H' + X(E[i][0]); pts.push([X(E[i][0]), Y(E[i - 1][1])]); if (E[i][1] !== E[i - 1][1]) { d += ' V' + Y(E[i][1]); pts.push([X(E[i][0]), Y(E[i][1])]); } }
      var path = el('path', { d: d, fill: 'none', stroke: 'var(--s400)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
      var wait = el('line', { x1: X(WAIT[0]), x2: X(WAIT[1]), y1: Y(WAIT[2]), y2: Y(WAIT[2]), stroke: 'var(--hot)', 'stroke-width': 3, opacity: 0 }, g);
      /* visual clarity (2 Dec, C9): on phones the wait note sits under its orange segment, clear of "Ordered" */
      var waitT = txt(g, X((WAIT[0] + WAIT[1]) / 2), Y(WAIT[2]) + (mob ? 16 : -12), mob ? '5 days waiting' : 'Waiting on a second approver, 5 days', 'pm-note sig', 'middle'); waitT.style.opacity = 0;
      var nodes = [], notes = [];
      E.forEach(function (e, i) {
        var n = el('rect', { x: X(e[0]) - 4, y: Y(e[1]) - 4, width: 8, height: 8, fill: 'var(--s1400)', stroke: 'var(--s50)', 'stroke-width': 1 }, g); n.style.opacity = 0; nodes.push(n);
        var nt = e[2]; if (tight && i === 0) nt = 'Emailed, then sent back for details'; if (tight && i === 2) nt = '';
        var late = tight && e[0] >= 16;
        if (nt && !mob) { var t = txt(g, late ? x1 : X(e[0]) + (e[3] ? 8 : 10), Y(e[1]) + (e[3] ? 20 : -10), nt, 'pm-note', late ? 'end' : undefined); t.style.opacity = 0; notes.push([i, t]); }
      });
      var end = txt(g, X(18), Y(1) + 22, mob ? 'Ordered' : 'Ordered, day 18', 'pm-note end', 'end'); end.style.opacity = 0;
      /* the SpendOS path: day 0 to day 1 */
      var np = el('line', { x1: X(0), x2: X(1), y1: yA, y2: yA, stroke: 'var(--s50)', 'stroke-width': 4 }, g);
      var nl = Math.max(1, X(1) - X(0));
      np.setAttribute('stroke-dasharray', nl); np.setAttribute('stroke-dashoffset', nl);
      var nEnd = el('rect', { x: X(1) - 5, y: yA - 5, width: 10, height: 10, fill: 'var(--s50)' }, g); nEnd.style.opacity = 0;
      /* day 1, opened up */
      var zoom, sx = [], sy = [];
      if (!vs) {
        var z0 = X(2), z1 = x1;
        zoom = el('path', { d: 'M' + X(0) + ' ' + (yA + 18) + ' L' + X(1) + ' ' + (yA + 18) + ' L' + z1 + ' ' + (yZ - 18) + ' L' + z0 + ' ' + (yZ - 18) + ' Z', fill: 'rgba(255,255,255,.04)', stroke: 'rgba(255,255,255,.12)', 'stroke-width': 1 }, g);
        STEPS.forEach(function (s, k) { sx.push(z0 + 16 + (z1 - z0 - 32) * k / (STEPS.length - 1)); sy.push(yZ); });
      } else {
        zoom = el('path', { d: 'M' + X(1) + ' ' + (yA + 6) + ' V' + (yZ - 12), fill: 'none', stroke: 'rgba(255,255,255,.22)', 'stroke-width': 1 }, g);
        STEPS.forEach(function (s, k) { sx.push(X(1)); sy.push(yZ + k * 30); });
      }
      zoom.style.opacity = 0;
      var sline = el('path', { d: vs ? 'M' + sx[0] + ' ' + sy[0] + ' V' + sy[sy.length - 1] : 'M' + sx[0] + ' ' + sy[0] + ' H' + sx[sx.length - 1], fill: 'none', stroke: 'var(--s50)', 'stroke-width': 1.5 }, g);
      var sl = vs ? sy[sy.length - 1] - sy[0] : sx[sx.length - 1] - sx[0];
      sline.setAttribute('stroke-dasharray', sl); sline.setAttribute('stroke-dashoffset', sl);
      var steps = STEPS.map(function (s, k) {
        var last = k === STEPS.length - 1, gg = el('g', { 'class': 'pm-step' + (last ? ' last' : '') }, g);
        el('rect', { x: sx[k] - 5, y: sy[k] - 5, width: 10, height: 10, fill: last ? 'var(--s50)' : 'var(--s1400)', stroke: 'var(--s50)', 'stroke-width': 1.25 }, gg);
        if (vs) txt(gg, sx[k] + 16, sy[k] + 5, s, 'pm-note st' + (last ? ' ag' : ''));
        else txt(gg, sx[k], sy[k] + 28, s, 'pm-note st' + (last ? ' ag' : ''), k === 0 ? 'start' : last ? 'end' : 'middle');
        if (!vs && k === 0) gg.lastChild.setAttribute('x', sx[k] - 5);
        if (!vs && last) gg.lastChild.setAttribute('x', sx[k] + 5);
        gg.style.opacity = 0; return gg;
      });
      /* progress along the old path, so nodes and notes appear as the line reaches them */
      var L = path.getTotalLength(), cum = [0], acc = 0;
      for (var j = 1; j < pts.length; j++) { acc += Math.abs(pts[j][0] - pts[j - 1][0]) + Math.abs(pts[j][1] - pts[j - 1][1]); cum.push(acc); }
      var evAt = E.map(function (e) { for (var k = 0; k < pts.length; k++) if (Math.abs(pts[k][0] - X(e[0])) < .5 && Math.abs(pts[k][1] - Y(e[1])) < .5) return cum[k]; return 0; });
      var waitAt = [cum[pts.findIndex(function (p) { return Math.abs(p[0] - X(WAIT[0])) < .5 && Math.abs(p[1] - Y(WAIT[2])) < .5; })] || 0];
      path.setAttribute('stroke-dasharray', L);
      function clamp(v) { return Math.max(0, Math.min(1, v)); }
      function at(p) {
        /* the old request crawls across the whole run; SpendOS is done in the first third */
        var len = L * p; path.setAttribute('stroke-dashoffset', L - len);
        nodes.forEach(function (n, i) { n.style.opacity = len >= evAt[i] - .5 ? 1 : 0; });
        notes.forEach(function (n) { n[1].style.opacity = len >= evAt[n[0]] ? 1 : 0; });
        var w = len > waitAt[0] ? 1 : 0; wait.setAttribute('opacity', w); waitT.style.opacity = w;
        end.style.opacity = p >= 1 ? 1 : 0;
        var q = clamp(p / .06); np.setAttribute('stroke-dashoffset', nl * (1 - q)); nEnd.style.opacity = q >= 1 ? 1 : 0;
        zoom.style.opacity = clamp((p - .06) / .04);
        sline.setAttribute('stroke-dashoffset', sl * (1 - clamp((p - .1) / .22)));
        steps.forEach(function (s, k) { s.style.opacity = p >= .1 + k * .055 ? 1 : 0; });
      }
      PM._at = at;
      at(played || reduce ? 1 : 0);
    }
    function play() {
      if (played) return; played = true;
      var t0 = performance.now(), D = 6000;
      (function f(t) { var k = Math.min(1, (t - t0) / D); PM._at(k); if (k < 1) raf = requestAnimationFrame(f); })(t0);
    }
    build();
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { cancelAnimationFrame(raf); var p = played; build(); if (p) PM._at(1); }, 150); });
    if (!reduce) onView(PM, function (v) { if (v) play(); }, .35); else played = true;
  })();

  /* ---------------- 4 · Knowledge Hub signals ---------------- */
  var KH = document.getElementById('kh');
  if (KH) (function () {
    var mid = KH.querySelector('.kh-mid'), svg = mid.querySelector('svg');
    var ENT = ['Supplier', 'Item', 'Contract', 'Price', 'Plant', 'Index', 'Policy', 'Person'];
    var LINK = [[0, 2], [2, 3], [3, 5], [1, 4], [6, 7], [0, 1], [1, 3]];
    function draw() {
      var W = mid.clientWidth, H = mid.clientHeight, wide = innerWidth > 1100;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var cx = W / 2, cy = H / 2, rx = Math.min(W * (wide ? .4 : .33), 190), ry = Math.min(H * (wide ? .36 : .4), 170);
      var pos = ENT.map(function (n, i) { var a = -Math.PI / 2 + (wide ? 0 : Math.PI / ENT.length) + i * 2 * Math.PI / ENT.length; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
      if (wide) {
        /* data flows in from the sources on the left and out to the signals on the right */
        var ins = [.16, .3, .44, .58, .72, .86], outs = [.2, .4, .6, .8];
        ins.forEach(function (f, i) { var d = 'M0 ' + H * f + ' C' + W * .25 + ' ' + H * f + ' ' + W * .3 + ' ' + cy + ' ' + (cx - 66) + ' ' + cy; el('path', { d: d, 'class': 'kh-flow' }, svg); if (!reduce) { var p = el('path', { d: d, 'class': 'kh-pulse' }, svg); p.style.animationDelay = (-i * .53) + 's'; } });
        outs.forEach(function (f, i) { var d = 'M' + (cx + 66) + ' ' + cy + ' C' + W * .7 + ' ' + cy + ' ' + W * .75 + ' ' + H * f + ' ' + W + ' ' + H * f; el('path', { d: d, 'class': 'kh-flow' }, svg); if (!reduce) { var p = el('path', { d: d, 'class': 'kh-pulse' }, svg); p.style.animationDelay = (-i * .8 - .4) + 's'; } });
      }
      LINK.forEach(function (l) { el('line', { x1: pos[l[0]][0], y1: pos[l[0]][1], x2: pos[l[1]][0], y2: pos[l[1]][1], 'class': 'kh-edge' }, svg); });
      pos.forEach(function (p) { el('line', { x1: cx, y1: cy, x2: p[0], y2: p[1], 'class': 'kh-edge', 'stroke-dasharray': '2 4' }, svg); });
      pos.forEach(function (p, i) {
        var w = ENT[i].length * 8.2 + 22, g = el('g', { 'class': 'kh-n' }, svg);
        el('rect', { x: p[0] - w / 2, y: p[1] - 13, width: w, height: 26 }, g); txt(g, p[0], p[1] + 4, ENT[i], '', 'middle');
      });
      var core = el('g', { 'class': 'kh-core' }, svg);
      el('rect', { x: cx - 66, y: cy - 20, width: 132, height: 40 }, core); txt(core, cx, cy + 5, 'Knowledge Hub', '', 'middle');
    }
    draw(); addEventListener('resize', draw);

    /* sample signals: what changed, what the agent does, who decides */
    var S = [
      ['Copper down 6% this month', 'Two cable contracts are linked to the copper index and reprice on the 1st.', 'drafts the repricing request', 'Category lead', 'approves'],
      ['Consolidation opportunity spotted', 'Three plants buy the same bearing from four suppliers, at prices up to 22% apart.', 'prepares one RFQ for all three plants', 'Buyer', 'checks the invited list'],
      ['Contract expiring in 21 days', 'Orbit Catering asks for +14% at renewal. Similar contracts in the region renewed at +4%.', 'pulls the last bids and the benchmark', 'You', 'renew or tender'],
      ['Tender stuck for 20 days', 'RFQ-3307 has waited on a technical sign-off since November 10.', 'reminds the engineer, then escalates', 'Plant head', 'is copied on day 22'],
      ['Off-contract buying', '$84K of laptops was bought outside the IT contract this quarter.', 'routes new requests to the contract', 'IT lead', 'sees who bought what'],
      ['Supplier certificate lapsed', 'A packaging supplier’s ISO 9001 certificate expired on November 28.', 'pauses new orders and asks for the renewal', 'Quality', 'is told'],
      ['Freight above the market', 'The Chicago to Dallas lane is billed 12% above this week’s spot rate.', 'runs a spot bid among approved carriers', 'Logistics lead', 'awards']
    ];
    var list = KH.querySelector('.kh-list'), n = 0, clock = 9 * 60 + 2;
    function card(s, isNew) {
      var hh = Math.floor(clock / 60), mm = clock % 60; clock += 7 + (n * 5) % 13;
      /* visual clarity (2 Dec, C1, C2): no clock time on the card; the agent icon and the person icon start the two actor lines */
      return '<article class="kh-card' + (isNew ? ' new' : '') + '"><div class="top"><span class="kind"><i></i>' + esc(s[0]) + '</span></div>' +
        '<p>' + esc(s[1]) + '</p><div class="nx"><span class="ax-ico-a"><b>Agent</b> ' + esc(s[2]) + '</span><span class="ax-ico-p"><b>' + esc(s[3]) + '</b> ' + esc(s[4]) + '</span></div></article>';
    }
    /* visual clarity (2 Dec, C2): three cards on show, not four (two on phones, home3.css) */
    function seed() {
      clock = 9 * 60 + 2; list.innerHTML = ''; [2, 1, 0].forEach(function (k) { n = k; list.insertAdjacentHTML('afterbegin', card(S[k], false)); });
      n = 3; list.firstElementChild.classList.add('new');
      var c2 = list.querySelectorAll('.kh-card')[2]; if (c2) c2.classList.add('old');
    }
    seed();
    function push() {
      list.querySelectorAll('.kh-card.new').forEach(function (c) { c.classList.remove('new'); });
      list.insertAdjacentHTML('afterbegin', card(S[n % S.length], true)); n++;
      var cs = list.querySelectorAll('.kh-card'); if (cs.length > 3) cs[cs.length - 1].remove();
      cs = list.querySelectorAll('.kh-card'); cs.forEach(function (c, i) { c.classList.toggle('old', i === 2); });
    }
    /* launch (2 Dec): every card is as tall as the tallest signal at this width, so the list never changes height */
    function fitCards() {
      var c0 = list.querySelector('.kh-card'); if (!c0) return; list.style.removeProperty('--kh-min');
      var t = c0.cloneNode(true), mx = 0; t.classList.remove('old', 'new'); t.style.animation = 'none'; t.setAttribute('aria-hidden', 'true');
      list.insertBefore(t, list.firstChild);
      S.forEach(function (s) {
        t.querySelector('.kind').lastChild.textContent = s[0]; t.querySelector('p').textContent = s[1];
        var sp = t.querySelectorAll('.nx span'); sp[0].innerHTML = '<b>Agent</b> ' + esc(s[2]); sp[1].innerHTML = '<b>' + esc(s[3]) + '</b> ' + esc(s[4]);
        mx = Math.max(mx, t.getBoundingClientRect().height);
      });
      t.remove(); list.style.setProperty('--kh-min', Math.ceil(mx) + 'px');
    }
    fitCards(); addEventListener('resize', fitCards); document.fonts && document.fonts.ready.then(fitCards);
    /* launch (2 Dec): slower, and six pushes only, then the list rests */
    if (!reduce) {
      var tm = 0, pushes = 0, khVis = false;
      var run = function () { clearInterval(tm); if (khVis && pushes < 6) tm = setInterval(function () { push(); if (++pushes >= 6) clearInterval(tm); }, 7000); };
      onView(KH, function (v) { khVis = v; run(); }, .25);
      /* visual clarity (2 Dec, C6): replay puts the list back on its first three cards and restarts the feed */
      if (window.AER && AER.replay) AER.replay(KH, function () { clearInterval(tm); seed(); fitCards(); pushes = 0; khVis = true; run(); }, { dark: true });
    }
  })();

  /* ---------------- 6 · Testimonials ---------------- */
  var TM = document.getElementById('tm');
  if (TM) (function () {
    var Q = [
      { q: 'Aerchain revolutionized our invoice processing, cutting time from days to minutes.', who: 'Ronan Gaeti', role: 'Sr. Global Director, AB InBev', co: 'AB InBev · Consumer goods',
        n: '97', u: '%', lbl: 'less time to process an invoice.', n2: '<b>30 minutes</b> per invoice, down from about 10 days. Measured from invoice arrival to approval for payment.', href: 'story-ab-inbev.html', go: 'Read the AB InBev story' },
      { q: 'Aerchain dramatically increased our auction efficiency, with 87% vendor participation.', who: 'Ayanish Sen', role: 'Head of Purchase, Manjushree', co: 'Manjushree · Manufacturing',
        n: '4.5', u: '%', lbl: 'hard cash savings in e-auctions run on SpendOS.', n2: '<b>87%</b> of invited suppliers bid. Savings are measured against the last price paid for the same items.', href: 'story-manjushree.html', go: 'Read the Manjushree story' },
      { q: 'Aerchain revolutionized our P2P operations at Cars24, increasing procurement efficiency multi-fold.', who: 'Anupam Iyer', role: 'Supply Chain Director, Cars24', co: 'Cars24 · Retail and e-commerce',
        n: '99', u: '%', lbl: 'of invited people use SpendOS to buy.', n2: '<b>Procure to pay</b> runs end to end on SpendOS, and payments stay in the ERP.', href: 'story-cars24.html', go: 'Read the Cars24 story' },
      { q: 'The interesting shift here is from AI helping procurement teams to AI actually participating in the workflow.', who: 'Kiran Kumar Reddy G', role: 'Principal Category Manager, FCA', co: 'Across our customers',
        n: '$67', u: 'B', lbl: 'of enterprise spend runs on SpendOS.', n2: '<b>1 in 5</b> of APAC’s top 50 enterprises run procurement on SpendOS.', href: 'customers.html', go: 'See all customer stories' }
    ];
    var qEl = TM.querySelector('.tm-q'), mEl = TM.querySelector('.tm-m'), tabs = TM.querySelector('.tm-tabs'), cur = 0, timer = 0, DUR = 9000, live = false, hold = false, picked = false;
    tabs.innerHTML = Q.map(function (x, i) { return '<button type="button" role="tab" id="tm-t' + i + '" aria-controls="tm-p" data-i="' + i + '">' + esc(x.co.split(' · ')[0]) + '<span>' + esc(x.who) + '</span></button>'; }).join('');
    TM.style.setProperty('--tm-dur', DUR + 'ms');
    function fill(x) {
      qEl.querySelector('blockquote').textContent = x.q;
      qEl.querySelector('.tm-who').innerHTML = '<b>' + esc(x.who) + '</b><span>' + esc(x.role) + '</span>';
      mEl.querySelector('.tm-in').innerHTML = '<span class="co">' + esc(x.co) + '</span><div><div class="n">' + esc(x.n) + '<small>' + esc(x.u) + '</small></div><p class="tm-l">' + esc(x.lbl) + '</p></div><p class="n2">' + x.n2 + '</p><a class="link" href="' + x.href + '">' + esc(x.go) + ' <span class="ar">→</span></a>';
    }
    /* launch (2 Dec): both panels keep the height of the tallest quote at this width, so #tm never changes height */
    function fitTm() {
      var hq = 0, hm = 0; qEl.style.minHeight = mEl.style.minHeight = '';
      Q.forEach(function (x) { fill(x); hq = Math.max(hq, qEl.getBoundingClientRect().height); hm = Math.max(hm, mEl.getBoundingClientRect().height); });
      fill(Q[cur]); qEl.style.minHeight = Math.ceil(hq) + 'px'; mEl.style.minHeight = Math.ceil(hm) + 'px';
    }
    function show(i, focus) {
      cur = (i + Q.length) % Q.length; var x = Q[cur];
      fill(x);
      qEl.querySelector('.tm-body').classList.remove('tm-fade'); void qEl.offsetWidth; qEl.querySelector('.tm-body').classList.add('tm-fade');
      mEl.querySelector('.tm-in').classList.remove('tm-fade'); void mEl.offsetWidth; mEl.querySelector('.tm-in').classList.add('tm-fade');
      tabs.querySelectorAll('button').forEach(function (b, k) { b.setAttribute('aria-selected', k === cur); b.tabIndex = k === cur ? 0 : -1; var c = b.cloneNode(true); });
      var sel = tabs.children[cur]; sel.style.animation = 'none'; void sel.offsetWidth; sel.style.animation = '';
      TM.querySelector('#tm-p').setAttribute('aria-labelledby', 'tm-t' + cur);
      if (focus) sel.focus();
      arm();
    }
    function arm() { clearTimeout(timer); if (!reduce && live && !hold && !picked) timer = setTimeout(function () { show(cur + 1); }, DUR); }
    /* launch (2 Dec): a click or tap on a tab stops the auto-rotation for good */
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) { picked = true; TM.classList.add('picked'); show(+b.dataset.i); } });
    tabs.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); picked = true; TM.classList.add('picked'); show(cur + d, true); } });
    TM.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; hold = true; TM.classList.add('paused'); clearTimeout(timer); });
    TM.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; hold = false; TM.classList.remove('paused'); show(cur); });
    TM.addEventListener('focusin', function () { hold = true; TM.classList.add('paused'); clearTimeout(timer); });
    TM.addEventListener('focusout', function (e) { if (!TM.contains(e.relatedTarget)) { hold = false; TM.classList.remove('paused'); arm(); } });
    if (reduce) TM.classList.add('paused');
    onView(TM, function (v) { var was = live; live = v; if (v && !was) show(cur); else if (!v) clearTimeout(timer); }, .3);
    show(0); fitTm(); addEventListener('resize', fitTm); document.fonts && document.fonts.ready.then(fitTm);
  })();

  /* ---------------- 7 · Industry give-back ---------------- */
  var IW = document.getElementById('iw'), L = window.LENS;
  if (IW && L) (function () {
    var IND = L.hh, V = L.vh, Y = L.yh, X = L.xh, BH = L.bh, CH = L.Ch, STEPS = L.steps;
    var PAGE = { automotive: 'industry-automotive', manufacturing: 'industry-manufacturing', chemicals: 'industry-chemicals', pharma: 'industry-pharma',
      fmcg: 'industry-consumer-goods', bfsi: 'industry-financial-services', healthcare: 'industry-healthcare', tech: 'industry-technology',
      retail: 'industry-retail', energy: 'industry-energy', infra: 'industry-infrastructure' };
    var SHORT = { manufacturing: 'Manufacturing', pharma: 'Pharma', fmcg: 'Consumer goods', bfsi: 'Financial services', healthcare: 'Healthcare', energy: 'Energy and utilities', infra: 'Infrastructure' };
    var ICON = {
      car: '<path d="M4 15.5V12l1.8-4.5A2 2 0 0 1 7.7 6h8.6a2 2 0 0 1 1.9 1.5L20 12v3.5M4 12h16M3.5 15.5h17v2h-17zM7 17.5V19M17 17.5V19M7 14h1M16 14h1"/>',
      factory: '<path d="M3 20V10l5 3v-3l5 3v-3l5 3V4h3v16zM7 17h2M11 17h2M15 17h2"/>',
      flask: '<path d="M9.5 3h5M10.5 3v6L5 19a1 1 0 0 0 .9 1.5h12.2A1 1 0 0 0 19 19l-5.5-10V3M7.5 15h9"/>',
      pill: '<rect x="3.5" y="9" width="17" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
      basket: '<path d="M4 10h16l-1.6 9H5.6zM8 10l3-5M16 10l-3-5M9.5 13.5v3M12 13.5v3M14.5 13.5v3"/>',
      bank: '<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
      health: '<path d="M6 3v5a4 4 0 0 0 8 0V3M10 12v3a4 4 0 0 0 8 0v-2M18 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>',
      chip: '<path d="M7 7h10v10H7zM10 10h4v4h-4zM9.5 3v4M14.5 3v4M9.5 17v4M14.5 17v4M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/>',
      store: '<path d="M4 9l1.5-5h13L20 9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5 11v9h14v-9M10 20v-5h4v5"/>',
      bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
      tower: '<path d="M8.5 21 12 3l3.5 18M6 8h12M4.5 13h15M9.6 8l4.8 5M14.4 8l-4.8 5M10.4 13l3.6 8M13.6 13 10 21"/>'
    };
    function icon(id) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + (ICON[id] || '') + '</svg>'; }
    function M(e) { return e >= 1 ? '$' + e.toFixed(e >= 10 ? 0 : 1) + 'B' : '$' + Math.round(e * 1e3) + 'M'; }
    function mix(id, cat) { return (X[id] && X[id][cat]) || BH; }
    function model(I, R) {
      var B = R * I.spendShare, lt = 0, la = 0, pt = 0, pa = 0, src = [], roles = {};
      I.categories.forEach(function (c) {
        var r = B * c.spend / 100 * (V.leakPct[c.group] / 100);
        mix(I.id, c.name).forEach(function (k) { var y = Y[k[0]]; if (!y) return; var t = r * k[1], a = t * y.remains; lt += t; la += a; src.push({ label: y.label, cat: c.name, back: t - a }); });
        var p = B * V.posPerBillion * c.pos / 100 * V.hoursPerPo[c.group] / V.hoursPerFte;
        CH[c.group].forEach(function (e) { var n = p * e.share, nm = e.role.replace('{quality}', I.qualityRole || 'Quality'); pt += n; pa += n * e.remains; var o = roles[nm] || (roles[nm] = { role: nm, take: e.agentsTake, freed: 0 }); o.freed += n * (1 - e.remains); });
      });
      src.sort(function (a, b) { return b.back - a.back; });
      var rl = Object.keys(roles).map(function (k) { return roles[k]; }).sort(function (a, b) { return b.freed - a.freed; }).slice(0, 3);
      return { B: B, lt: lt, back: lt - la, pt: pt, freed: pt - pa, src: src.slice(0, 3), roles: rl, cyc: I.outcomes.cycleDays, n: I.categories.length };
    }
    var q = new URLSearchParams(location.search), st = { ind: L.def || IND[0].id, r: STEPS.indexOf(10) };
    if (st.r < 0) st.r = 0;
    var inds = IW.querySelector('.iw-inds');
    inds.innerHTML = IND.map(function (I) { return '<button type="button" role="radio" data-id="' + I.id + '" aria-label="' + esc(SHORT[I.id] || I.name) + '">' + icon(I.icon) + '<span class="nm" aria-hidden="true">' + esc(SHORT[I.id] || I.name) + '</span></button>'; }).join('');
    function tween(node, to, fmt) {
      /* launch (2 Dec): numbers switch at once, no count-up */
      node.dataset.v = to; node.textContent = fmt(to);
    }
    function draw() {
      var I = IND.filter(function (x) { return x.id === st.ind; })[0], R = STEPS[st.r], m = model(I, R), pg = PAGE[I.id] + '.html?rev=' + R, nm = SHORT[I.id] || I.name;
      inds.querySelectorAll('button').forEach(function (b) { var on = b.dataset.id === st.ind; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
      IW.querySelector('.iw-step output').textContent = '$' + R + 'B';
      IW.querySelector('.iw-noun').textContent = I.noun;
      tween(IW.querySelector('.iw-money'), m.back, M);
      IW.querySelector('.iw-md').innerHTML = 'a year SpendOS can help win back, of <b>' + M(m.lt) + '</b> lost each year today across ' + m.n + ' spend categories.';
      IW.querySelector('.iw-mbar i').style.width = Math.round(m.back / m.lt * 100) + '%';
      IW.querySelector('.iw-from').innerHTML = m.src.map(function (s) { return '<a href="' + pg + '#leaks"><b>' + esc(s.label) + '</b><span>' + esc(s.cat) + '</span><em>' + M(s.back) + '</em></a>'; }).join('');
      tween(IW.querySelector('.iw-time'), m.freed, function (v) { return '' + Math.round(v); });
      IW.querySelector('.iw-td').innerHTML = 'people’s time freed for strategic work, in full-time equivalents, of <b>' + Math.round(m.pt) + '</b> working on procurement today.';
      IW.querySelector('.iw-tbar i').style.width = Math.round(m.freed / m.pt * 100) + '%';
      /* text cuts (2 Dec): the "Agents take ..." line under each role is gone; role and FTE stay */
      IW.querySelector('.iw-roles').innerHTML = m.roles.map(function (r) { return '<div><b>' + esc(r.role) + '</b><em>' + Math.round(r.freed) + ' FTE</em></div>'; }).join('');
      var go = IW.querySelector('.iw-go'); go.href = pg;
      var img = go.querySelector('img'), src = 'assets/thumbs/home-' + PAGE[I.id] + '.jpg';
      if (img) { if (img.getAttribute('src') !== src) img.setAttribute('src', src); img.alt = 'The ' + nm.toLowerCase() + ' page on this site'; }
      go.querySelector('h3').textContent = 'See how SpendOS works in ' + nm.toLowerCase() + '.';
      /* text cuts (2 Dec): the card's two bullets are gone (the <ul> left the page in build/depth_polish.py) */
      go.querySelector('.btn').innerHTML = 'Explore ' + esc(nm.toLowerCase()) + ' <span class="ar">→</span>';
    }
    inds.addEventListener('click', function (e) { var b = e.target.closest('[data-id]'); if (b) { st.ind = b.dataset.id; draw(); } });
    inds.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (!d) return;
      e.preventDefault(); var ix = IND.findIndex(function (i) { return i.id === st.ind; }); st.ind = IND[(ix + d + IND.length) % IND.length].id; draw(); inds.querySelector('[aria-checked=true]').focus();
    });
    IW.querySelector('.iw-step').addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (!b) return; st.r = Math.max(0, Math.min(STEPS.length - 1, st.r + +b.dataset.d)); draw(); });
    draw();
  })();
})();
