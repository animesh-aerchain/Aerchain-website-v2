/* Industry pages: value-chain hero, leak line with "where to start" grid and one-screen pop-up, seasonality cycle.
   Needs lens-data.js (window.LENS), leak-depth.js (window.LEAKX) and ind-config.js (window.INDCFG). */
(function () {
  "use strict";
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg', CFG = window.INDCFG || {};
  function el(tag, at, p) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (p) p.appendChild(e); return e; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function M(e) { return e >= 1 ? '$' + e.toFixed(e >= 10 ? 0 : 1) + 'B' : e >= .001 ? '$' + (e * 1e3).toFixed(e * 1e3 >= 10 ? 0 : 1) + 'M' : '$' + Math.max(1, Math.round(e * 1e6)) + 'k'; }
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }

  /* ================= 1. Value chain in motion (hero) ================= */
  document.querySelectorAll('[data-chain]').forEach(function (host) {
    var id = host.dataset.chain, C = CFG[id] && CFG[id].chain; if (!C) return;
    var W = 560, H = 400, BY = 352, top = 26, bot = 262, R = rnd(7);
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Orders flowing through ' + C.stages.map(function (s) { return (s[0] + ' ' + s[1]).trim(); }).join(', ') + ', all on one SpendOS record. Most run on agents; a few come to a person.' });
    host.insertBefore(svg, host.firstChild);
    var defs = el('defs', {}, svg);
    var g1 = el('linearGradient', { id: 'chb-' + id, gradientUnits: 'userSpaceOnUse', x1: 0, x2: W, y1: 0, y2: 0 }, defs);
    el('stop', { offset: 0, 'stop-color': '#FF5A1F', 'stop-opacity': .15 }, g1); el('stop', { offset: .5, 'stop-color': '#FF6D2E' }, g1); el('stop', { offset: 1, 'stop-color': '#FF5A1F', 'stop-opacity': .15 }, g1);
    var gf = el('filter', { id: 'chg-' + id, filterUnits: 'userSpaceOnUse', x: -20, y: BY - 30, width: W + 40, height: 60 }, defs); el('feGaussianBlur', { stdDeviation: 3 }, gf);
    var cols = C.stages.map(function (s, i) {
      var x = 34 + i * (W - 68) / 4, n = s[2], nodes = [];
      for (var j = 0; j < n; j++) nodes.push({ x: x + (R() - .5) * 10, y: top + 14 + j * (bot - top - 20) / Math.max(1, n - 1) + (R() - .5) * 4 });
      return { x: x, nodes: nodes };
    });
    var gl = el('g', {}, svg), gt = el('g', {}, svg), gn = el('g', {}, svg), gp = el('g', {}, svg);
    cols.forEach(function (c) { el('line', { x1: c.x, x2: c.x, y1: bot + 40, y2: BY - 4, stroke: 'rgba(255,255,255,.12)', 'stroke-dasharray': '2 4' }, gt); });
    var edges = [];
    for (var i = 0; i < 4; i++) cols[i].nodes.forEach(function (a) {
      var k = 2 + (R() < .4 ? 1 : 0);
      for (var t = 0; t < k; t++) {
        var b = cols[i + 1].nodes[Math.floor(R() * cols[i + 1].nodes.length)], mx = (a.x + b.x) / 2;
        var p = el('path', { d: 'M' + a.x + ' ' + a.y + ' C' + mx + ' ' + a.y + ' ' + mx + ' ' + b.y + ' ' + b.x + ' ' + b.y, fill: 'none', stroke: 'rgba(255,255,255,.075)', 'stroke-width': 1 }, gl);
        edges.push({ s: i, a: a, b: b, p: p, L: p.getTotalLength() });
      }
    });
    cols.forEach(function (c, i) {
      c.nodes.forEach(function (n) { n.r = el('rect', { x: n.x - 2.5, y: n.y - 2.5, width: 5, height: 5, fill: 'none', stroke: 'rgba(246,246,243,.55)', 'stroke-width': 1 }, gn); });
      var ax = i === 0 ? c.x - 6 : i === 4 ? c.x + 6 : c.x;
      var tx = el('text', { x: ax, y: bot + 26, 'text-anchor': i === 0 ? 'start' : i === 4 ? 'end' : 'middle', class: 'ch-st' }, svg);
      el('tspan', { x: ax, dy: 0 }, tx).textContent = C.stages[i][0];
      if (C.stages[i][1]) el('tspan', { x: ax, dy: 15 }, tx).textContent = C.stages[i][1];
    });
    el('line', { x1: 0, x2: W, y1: BY, y2: BY, stroke: '#FF5A1F', 'stroke-width': 6, opacity: .35, filter: 'url(#chg-' + id + ')' }, svg);
    el('line', { x1: 0, x2: W, y1: BY, y2: BY, stroke: 'url(#chb-' + id + ')', 'stroke-width': 1.6 }, svg);
    el('text', { x: W / 2, y: BY + 24, 'text-anchor': 'middle', class: 'ch-bm' }, svg).textContent = 'SpendOS · one record, one policy';
    var tag = document.createElement('div'); tag.className = 'tagx'; host.appendChild(tag);
    var kA = host.querySelector('[data-k="a"]'), kY = host.querySelector('[data-k="y"]');
    var A = 1184, Yn = 3, ti = 0, busy = false, live = [];
    function fmt(n) { return n.toLocaleString('en-US'); }
    function showTag(n, text) {
      var hr = host.getBoundingClientRect(), sr = svg.getBoundingClientRect(), sc = sr.width / W;
      tag.innerHTML = '<i>NEEDS YOU</i>' + esc(text);
      var x = (sr.left - hr.left) + n.x * sc, y = (sr.top - hr.top) + n.y * sc;
      tag.style.left = Math.min(Math.max(8, x - 110), hr.width - 240) + 'px'; tag.style.top = (y + 14) + 'px';
      tag.classList.add('on');
    }
    if (RM) { var t0 = C.tags[0], nn = cols[t0[0]].nodes[Math.min(2, cols[t0[0]].nodes.length - 1)]; nn.r.setAttribute('fill', '#FF5A1F'); nn.r.setAttribute('stroke', '#FF5A1F'); setTimeout(function () { showTag(nn, t0[1]); }, 50); return; }
    function spawn() {
      var e = edges.filter(function (x) { return x.s === 0; }), cur = e[Math.floor(Math.random() * e.length)];
      var flag = !busy && Math.random() < .07, stopAt = flag ? C.tags[ti % C.tags.length][0] : -1;
      live.push({ e: cur, t: 0, c: el('circle', { r: 1.9, fill: '#F6F6F3', opacity: .85 }, gp), flag: flag, stopAt: stopAt, sp: .006 + Math.random() * .004 });
      if (flag) busy = true;
    }
    var last = 0, acc = 0, vis = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(host);
    function hold(p, n) {
      p.hold = true; p.c.setAttribute('fill', '#FF5A1F'); p.c.setAttribute('r', 3); p.c.setAttribute('cx', n.x); p.c.setAttribute('cy', n.y);
      n.r.setAttribute('stroke', '#FF5A1F'); n.r.setAttribute('fill', '#FF5A1F');
      showTag(n, C.tags[ti % C.tags.length][1]); ti++;
      setTimeout(function () {
        tag.classList.remove('on'); n.r.setAttribute('stroke', 'rgba(246,246,243,.55)'); n.r.setAttribute('fill', 'none');
        if (p.c.parentNode) gp.removeChild(p.c); live.splice(live.indexOf(p), 1); Yn++; if (kY) kY.textContent = fmt(Yn); busy = false;
      }, 3200);
    }
    (function frame(ts) {
      requestAnimationFrame(frame); if (!vis) { last = ts; return; }
      var dt = Math.min(50, ts - (last || ts)); last = ts; acc += dt;
      if (acc > 140) { acc = 0; if (live.length < 34) spawn(); }
      for (var i = live.length - 1; i >= 0; i--) {
        var p = live[i]; if (p.hold) continue;
        if (p.flag && p.stopAt === 0) { hold(p, p.e.a); continue; }
        p.t += p.sp * dt / 16;
        if (p.t >= 1) {
          var stg = p.e.s + 1;
          if (p.flag && stg === p.stopAt) { hold(p, p.e.b); continue; }
          if (stg >= 4) { gp.removeChild(p.c); live.splice(i, 1); A++; if (kA) kA.textContent = fmt(A); continue; }
          var nx = edges.filter(function (x) { return x.a === p.e.b; }); if (!nx.length) { gp.removeChild(p.c); live.splice(i, 1); continue; }
          p.e = nx[Math.floor(Math.random() * nx.length)]; p.t = 0;
        }
        var pt = p.e.p.getPointAtLength(p.e.L * p.t); p.c.setAttribute('cx', pt.x); p.c.setAttribute('cy', pt.y);
      }
    })(0);
  });

  /* ================= 2. Leak line ================= */
  // Leaks caused by markets or suppliers; the rest start inside your own process.
  var MARKET = {}; ['buyingTiming', 'indexLag', 'surchargeStick', 'spotFreight', 'premiumFreight', 'demurrage', 'spotBroker', 'singleSource', 'costChanges', 'longLead', 'coldChain', 'warrantyRecovery', 'qualityCost', 'scrapValue', 'emergency', 'turnaround', 'ldRecovery', 'changeOrders', 'studyChangeOrders', 'mediaRebates'].forEach(function (k) { MARKET[k] = 1; });
  /* visual clarity (2 Dec), I3b: the three automatic checks as one sentence, built from the same three strings */
  /* a few check names are clipped on their own; in the sentence they read in full (the data in leak-depth.js stays as it is) */
  var CHK = { 'Amount billed since': 'the amount billed since then', 'Units shipped since': 'the units shipped so far',
    'Invoices since': 'the invoices sent since that date', 'Same service, different rates': 'the same service bought at different rates',
    'Theatre records': 'the operating room records', 'Yield against agreed': 'the yield against the agreed yield', 'Role against rate card': 'each role against the rate card',
    'Spot against lane rate': 'the spot rate against the lane rate', 'Broker against contract price': 'the broker price against the contract price',
    'Deviations open': 'the open deviations', 'Other site needs': 'the needs of other sites', 'Uplift against cap': 'the uplift against the cap', 'Orders since': 'the orders placed since the contract price was set',
    'Committed against used': 'what is committed against what is used', 'Promotion executed': 'the promotion as it ran',
    'Containers out': 'the containers sent out', 'Suppliers able to serve all': 'the suppliers able to serve all sites', 'Who caused it': 'who caused it' };
  function checked(a) {
    var w = a.map(function (c) { c = String(c); return CHK[c] || 'the ' + c.charAt(0).toLowerCase() + c.slice(1); });
    var and = w.some(function (t) { return / and /.test(t); }) ? ', and ' : ' and ';   /* a comma before the last item when an item has its own "and" */
    return 'Checked for you: ' + (w.length > 1 ? w.slice(0, -1).join(', ') + and + w[w.length - 1] : w[0] || '') + '.';
  }
  var CELLS = [
    /* plain-English fixes (2 Dec): each step note is a full sentence; d(n, more) keeps the verb right for one leak */
    { k: 'cq', t: 'First results', d: function (n) { return 'SpendOS can help close ' + n + ' leak' + (n === 1 ? '' : 's') + ' inside your own process.'; } },
    { k: 'mq', t: 'Market moves caught', d: function (n) { return 'SpendOS can help catch ' + n + ' leak' + (n === 1 ? '' : 's') + ' when a market price moves.'; } },
    { k: 'cs', t: 'After a set-up step', d: function (n, more) { return n + (more ? ' more' : '') + (n === 1 ? ' leak needs' : ' leaks need') + ' a data source or a policy agreed first.'; } },
    { k: 'ms', p: 1, t: 'Risks hedged', d: function (n) { return n + (n === 1 ? ' leak comes from market swings, and your team decides it.' : ' leaks come from market swings, and your team decides each one.'); } }
  ];
  document.querySelectorAll('[data-beam]').forEach(function (host) {
    var L = window.LENS, X = window.LEAKX || {}; if (!L) return;
    var ID = host.dataset.beam, I = L.hh.filter(function (i) { return i.id === ID; })[0], CF = CFG[ID] && CFG[ID].beam; if (!I || !CF) return;
    /* ground-level wording (7 Dec): each pop-up uses this industry's own example of the leak and the fix (assets/leak-ground-<id>.js); falls back to the general wording */
    var G = (window.LEAKG || {})[ID] || {};
    var CAP = L.cap, Y = L.yh, V = L.vh, R = 10, B = R * I.spendShare, open = null, filt = null, active = null;
    var cats = CF.order.map(function (n) { return I.categories.filter(function (c) { return c.name === n; })[0]; }).filter(Boolean);
    var short = {}; CF.order.forEach(function (n, i) { short[n] = CF.short[i]; });
    function quick(id) { return CAP[id].status === 'Live' && Y[id].remains <= .2; }
    function ctrl(id) { return !MARKET[id]; }
    function cellOf(id) { return (ctrl(id) ? 'c' : 'm') + (quick(id) ? 'q' : 's'); }
    function model() {
      var byCat = {}, all = {};
      cats.forEach(function (c) {
        var r = B * c.spend / 100 * (V.leakPct[c.group] / 100), mix = (L.xh[ID] && L.xh[ID][c.name]) || L.bh;
        byCat[c.name] = { c: c, spend: B * c.spend / 100, leak: r, rows: mix.map(function (m) { return { id: m[0], today: r * m[1], after: r * m[1] * Y[m[0]].remains }; }).sort(function (a, b) { return b.today - a.today; }) };
        mix.forEach(function (m) { var a = all[m[0]] || (all[m[0]] = { today: 0, after: 0 }); a.today += r * m[1]; a.after += r * m[1] * Y[m[0]].remains; });
      });
      return { byCat: byCat, all: all, ids: Object.keys(all) };
    }
    var stage = host.querySelector('.bm-stage'), fan = host.querySelector('.bm-fan'), where = host.querySelector('.bm-where'), head = document.querySelectorAll('[data-bm]');
    var W = 1296, H = 200, BY = 64, NARROW = false, GRID = false, xs = [];
    var svg = el('svg', { class: 'bm-svg', 'aria-hidden': 'true' }); svg.style.overflow = 'hidden'; stage.insertBefore(svg, stage.firstChild);
    var gF = el('g', {}, svg), gP = el('g', {}, svg), gN = el('g', {}, svg), gM = el('g', {}, svg);
    var nodesBox = document.createElement('div'); nodesBox.className = 'bm-nodes'; stage.appendChild(nodesBox);
    var fieldY = [-6, -3, 0, 3, 6], pulses = [], drops = [];
    function size() {
      GRID = !!(window.matchMedia && matchMedia('(max-width:979px)').matches);   /* labels in a 2x3 grid: no hooks, shorter stage (launch C12) */
      W = Math.max(320, Math.round(stage.clientWidth)); NARROW = W < 900; H = GRID ? 56 : NARROW ? 96 : 200; BY = NARROW ? 34 : 64;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('height', H);
      var pad = NARROW ? 28 : W < 1200 ? 64 : 96; xs = cats.map(function (c, i) { return pad + i * (W - 2 * pad) / Math.max(1, cats.length - 1); });
      if (xs.length > 1) nodesBox.style.setProperty('--nw', Math.max(96, Math.round(xs[1] - xs[0] - 8)) + 'px');
    }
    function draw() {
      size();
      var md = model(), tot = 0, back = 0, max = 0, maxI = 0;
      cats.forEach(function (c, i) { var l = md.byCat[c.name].leak; tot += l; if (l > max) { max = l; maxI = i; } });
      md.ids.forEach(function (id) { back += md.all[id].today - md.all[id].after; });
      if (active === null) active = maxI;
      head.forEach(function (e) { var k = e.dataset.bm; e.textContent = k === 'tot' ? M(tot) : k === 'rev' ? '$' + R + 'B' : k === 'sp' ? M(B) : k === 'back' ? M(back) : k === 'art' ? (/^(8|11|18)/.test(String(R)) ? 'an' : 'a') : e.textContent; });
      document.querySelectorAll('[data-brief]').forEach(function (e) { e.href = 'brief.html?ind=' + ID + '&rev=' + R; });
      document.querySelectorAll('[data-rev]').forEach(function (e) { e.textContent = '$' + R + 'B'; });
      // field: five fine parallel lines, gap half the stroke
      gF.innerHTML = ''; gP.innerHTML = ''; gN.innerHTML = '';
      fieldY.forEach(function (dy) { el('line', { x1: 0, x2: W, y1: BY + dy, y2: BY + dy, stroke: 'rgba(246,246,243,.16)', 'stroke-width': 1.5 }, gF); });
      cats.forEach(function (c, i) {
        var x = xs[i], on = i === active, d = 'M' + (x - 36) + ' ' + (BY + 6) + ' C' + (x - 12) + ' ' + (BY + 6) + ' ' + x + ' ' + (BY + 16) + ' ' + x + ' ' + (BY + (NARROW ? 30 : 48));
        if (!GRID) el('path', { d: d, fill: 'none', stroke: on ? '#FF5A1F' : 'rgba(246,246,243,.38)', 'stroke-width': on ? 2 : 1.5 }, gP).dataset.i = i;
        el('rect', { x: x - 4.5, y: BY - 4.5, width: 9, height: 9, fill: on ? '#FF5A1F' : '#111110', stroke: on ? '#FF5A1F' : 'rgba(246,246,243,.6)', 'stroke-width': 1 }, gN);
      });
      var cnt = {};
      if (filt) cats.forEach(function (c) { cnt[c.name] = md.byCat[c.name].rows.filter(function (r) { return cellOf(r.id) === filt; }).length; });
      nodesBox.innerHTML = cats.map(function (c, i) {
        var d = md.byCat[c.name], pc = (xs[i] / W * 100).toFixed(3), on = i === active;
        return '<button type="button" class="bm-node' + (on ? ' on' : '') + (filt && !cnt[c.name] ? ' dim' : '') + '" style="left:' + pc + '%" data-i="' + i + '" aria-expanded="' + (open === i) + '" aria-controls="bm-fan"><span class="nm">' + esc(short[c.name]) + '</span><span class="lk">' + M(d.leak) + '</span><span class="sp">of ' + M(d.spend) + ' spent</span>' + (filt ? '<span class="ct">' + cnt[c.name] + ' of ' + d.rows.length + ' leaks</span>' : '') + '</button>';
      }).join('');
      renderFan(md); renderWhere(md);
    }
    function renderFan(md) {
      if (open === null) { fan.innerHTML = ''; fan.hidden = true; return; }
      fan.hidden = false;
      var c = cats[open], d = md.byCat[c.name], mx = d.rows[0].today;
      fan.innerHTML = '<div class="bm-rows">' + d.rows.map(function (r, j) {
        var w = (12 + 88 * r.today / mx).toFixed(1), dim = filt && cellOf(r.id) !== filt;
        return '<button type="button" class="bm-row' + (dim ? ' dim' : '') + '" data-j="' + j + '" style="transition-delay:' + (j * 60) + 'ms"><span class="t">' + esc(Y[r.id].label) + '</span><span class="ln"><i style="width:' + w + '%"></i></span><span class="v">' + M(r.today) + '</span><span class="go" aria-hidden="true">→</span></button>';
      }).join('') + '</div>';
      requestAnimationFrame(function () { requestAnimationFrame(function () { fan.querySelectorAll('.bm-row').forEach(function (b) { b.classList.add('in'); }); connect(); }); });
    }
    function renderWhere(md) {
      if (!where) return;
      var agg = {}; CELLS.forEach(function (c) { agg[c.k] = { n: 0, today: 0, back: 0 }; });
      md.ids.forEach(function (id) { var a = agg[cellOf(id)]; a.n++; a.today += md.all[id].today; a.back += md.all[id].today - md.all[id].after; });
      var lost = 0, won = 0; CELLS.forEach(function (c) { lost += agg[c.k].today; won += agg[c.k].back; });
      var cum = 0, st = 0;
      where.innerHTML = '<div class="bw-h"><h3>SpendOS gets you early results, then keeps adding to them.</h3></div>' +
        '<div class="bw-p" role="group" aria-label="Results, step by step">' + CELLS.map(function (c) {
          var a = agg[c.k]; if (!a.n) return ''; st++; var base = cum; cum += a.back;
          return '<button type="button" class="bw-s' + (st === 1 ? ' first' : '') + '" data-c="' + c.k + '" aria-pressed="' + (filt === c.k) + '"><b>' + c.t + '</b>' +
            '<span class="bw-bar" aria-hidden="true"><i class="was" style="height:' + (base / won * 100) + '%"></i><i class="add" style="height:' + (a.back / won * 100) + '%;bottom:' + (base / won * 100) + '%"></i></span>' +
            '<span class="bw-v">+' + M(a.back) + '</span><span class="bw-d ' + (c.p ? 'ax-ico-p' : 'ax-ico-a') + '">' + c.d(a.n, st > 1) + '</span></button>';
        }).join('') + '</div>' +
        '<p class="bw-t">Together, SpendOS can help win back about <b>' + M(won) + '</b> a year of the <b>' + M(lost) + '</b> lost. Directional planning model, not a savings promise.</p>';
    }
    function connect() {
      var old = fan.querySelector('.bm-con'); if (old) old.remove();
      if (open === null || NARROW) return;
      var fr = fan.getBoundingClientRect(), sr = stage.getBoundingClientRect(), rows = fan.querySelectorAll('.bm-row'); if (!rows.length) return;
      var nbot = Math.max.apply(null, [].map.call(nodesBox.querySelectorAll('.bm-node'), function (b) { return b.getBoundingClientRect().bottom; }).concat([sr.bottom])), oy = nbot + 6 - fr.top, n = rows.length, x0 = sr.left - fr.left + xs[open] * sr.width / W, r = 10;
      var cs = el('svg', { class: 'bm-con', width: fr.width, height: Math.max(1, fr.height - oy), 'aria-hidden': 'true' });
      cs.style.cssText = 'position:absolute;left:0;top:' + oy + 'px;pointer-events:none;overflow:visible';
      rows.forEach(function (row, j) {
        var k = n - 1 - j, ln = row.querySelector('.ln').getBoundingClientRect();
        var vx = x0 - (n - 1) * 2 + k * 4, yG = 6 + k * 4, gx = 6 + k * 4, y1 = ln.top + ln.height / 2 - fr.top - oy, x1 = ln.left - fr.left;
        var d = 'M' + vx + ' 0 V' + (yG - r) + ' Q' + vx + ' ' + yG + ' ' + (vx - r) + ' ' + yG + ' H' + (gx + r) + ' Q' + gx + ' ' + yG + ' ' + gx + ' ' + (yG + r) + ' V' + (y1 - r) + ' Q' + gx + ' ' + y1 + ' ' + (gx + r) + ' ' + y1 + ' H' + x1;
        var pth = el('path', { d: d, fill: 'none', stroke: row.classList.contains('dim') ? 'rgba(246,246,243,.12)' : 'rgba(255,90,31,.55)', 'stroke-width': 1.2 }, cs);
        if (!RM) { var Lp = pth.getTotalLength(); pth.style.strokeDasharray = Lp; pth.style.strokeDashoffset = Lp; pth.style.transition = 'stroke-dashoffset .9s cubic-bezier(.2,.7,.2,1) ' + (j * 60) + 'ms'; requestAnimationFrame(function () { requestAnimationFrame(function () { pth.style.strokeDashoffset = 0; }); }); }
      });
      fan.appendChild(cs);
    }
    // quiet motion: light runs along the field; at each leak point a little of it drops away
    if (!RM) {
      var lastT = 0, spawnAcc = 0, vis = true;
      if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(stage);
      function pulse(x) { var ln = el('line', { y1: 0, y2: 0, stroke: 'rgba(246,246,243,.7)', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, gM); pulses.push({ e: ln, x: x, len: 40 + Math.random() * 50, dy: fieldY[Math.floor(Math.random() * 5)], v: .1 + Math.random() * .08, hit: {} }); }
      var filled = false;
      (function tick(ts) {
        requestAnimationFrame(tick); var dt = Math.min(50, ts - (lastT || ts)); lastT = ts; if (!vis) return;
        /* launch C11: the line starts populated end to end, so it never looks empty on arrival */
        if (!filled && xs.length) { filled = true; for (var pf = 0; pf < 9; pf++) pulse(-80 + (pf + Math.random() * .6) * (W + 80) / 9); }
        spawnAcc += dt; if (spawnAcc > 520 && pulses.length < 9) { spawnAcc = 0; pulse(-80); }
        for (var i = pulses.length - 1; i >= 0; i--) {
          var p = pulses[i]; p.x += p.v * dt;
          p.e.setAttribute('x1', p.x); p.e.setAttribute('x2', p.x + p.len); p.e.setAttribute('y1', BY + p.dy); p.e.setAttribute('y2', BY + p.dy);
          for (var j = 0; j < xs.length; j++) if (!p.hit[j] && p.x + p.len > xs[j] - 36 && p.dy >= 3) { p.hit[j] = 1; if (Math.random() < .5) drops.push({ i: j, t: 0, e: el('circle', { r: 1.5, fill: j === active ? '#FF5A1F' : 'rgba(246,246,243,.8)' }, gM) }); }
          if (p.x > W + 20) { p.e.remove(); pulses.splice(i, 1); }
        }
        for (var k = drops.length - 1; k >= 0; k--) {
          var q = drops[k], pth = gP.childNodes[q.i]; q.t += dt / 1400;
          if (!pth || q.t >= 1) { q.e.remove(); drops.splice(k, 1); continue; }
          var Lq = pth.getTotalLength(), pt = pth.getPointAtLength(Lq * q.t); q.e.setAttribute('cx', pt.x); q.e.setAttribute('cy', pt.y); q.e.setAttribute('opacity', 1 - q.t * .8);
        }
      })(0);
      /* visual clarity (2 Dec), I6: replay on the leak line. Pulses run in again from the left and the result bars rise again; the reader's selection stays. */
      if (window.AER && AER.replay) AER.replay(host, function () {
        pulses.forEach(function (p) { p.e.remove(); }); drops.forEach(function (q) { q.e.remove(); }); pulses.length = 0; drops.length = 0;
        filled = true; spawnAcc = 0; pulse(-80); draw();
      }, { dark: true });
    }
    nodesBox.addEventListener('click', function (e) { var b = e.target.closest('.bm-node'); if (!b) return; var i = +b.dataset.i; active = i; open = open === i ? null : i; draw(); if (open !== null) setTimeout(function () { fan.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); }, 60); });
    if (where) where.addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (!b) return; filt = filt === b.dataset.c ? null : b.dataset.c; draw(); });
    fan.addEventListener('click', function (e) { var b = e.target.closest('.bm-row'); if (b) pop(+b.dataset.j); });
    document.addEventListener('lens:change', function (e) { if (e.detail.ind !== ID) return; B = e.detail.B; R = e.detail.rev; draw(); });
    var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (Math.abs(stage.clientWidth - W) > 4) draw(); }, 150); });

    // ---- one-screen pop-up: Knowledge Hub feeds Freedom, Judgment and Foresight, and every outcome feeds it back ----
    var P = document.createElement('div'); P.className = 'lk-pop'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-modal', 'true'); P.setAttribute('aria-labelledby', 'lk-h'); P.hidden = true;
    document.body.appendChild(P); var lastFocus = null;
    function pop(j) {
      var md = model(), d = md.byCat[cats[open].name], r = d.rows[j], y = Y[r.id], cp = CAP[r.id], x = X[r.id] || ['', [], [], [], ''];
      var g = (G[d.c.name] || {})[r.id], subs = g ? g.subs : [];
      var seen = subs.length ? '<p class="lk-in">Where you see it: ' + esc(subs.length > 1 ? subs.slice(0, -1).join(', ') + ' and ' + subs[subs.length - 1] : subs[0]) + '.</p>' : '';
      var ST = window.LEAKSTAGES || [], at = (window.LEAKAT || {})[r.id] || [5, 5], back = r.today - r.after, pct = Math.round(back / r.today * 100);
      var proc = ST.map(function (s, i) { var c = (i === at[0] ? ' lk' : '') + (i === at[1] ? ' fx' : ''); return '<li class="' + c.trim() + '"><i></i><span>' + s + '</span></li>'; }).join('');
      var cap = at[1] < at[0] ? 'SpendOS steps in at <b>' + ST[at[1]] + '</b>, before the money leaves at <b>' + ST[at[0]] + '</b>.' : 'SpendOS checks it at <b>' + ST[at[1]] + '</b>, before the money is gone.';
      var opts = x[1].map(function (o, k) { return '<button type="button" role="radio" aria-checked="' + (k === 0) + '" data-o="' + k + '"><i>' + (k + 1) + '</i>' + esc(o[0]) + '</button>'; }).join('');
      P.innerHTML = '<div class="lk-card"><button class="lk-x" type="button" aria-label="Close">×</button>' +
        '<div class="lk-top">' + esc(short[d.c.name]) + ' · leak ' + (j + 1) + ' of ' + d.rows.length + '</div>' +
        '<h3 id="lk-h">' + esc(y.label) + '</h3><p class="what">' + esc(g ? g.leak : y.what) + '</p>' + seen +
        '<div class="lk-vis">' +
          '<div class="lk-money"><p class="lk-mh"><b>' + M(r.today) + '</b> lost a year today, for a company with $' + R + 'B revenue</p>' +
            '<div class="lk-bar" role="img" aria-label="' + M(back) + ' of ' + M(r.today) + ' can be won back with SpendOS"><i class="bk" style="width:' + pct + '%"></i><i class="rm"></i></div>' +
            '<p class="lk-leg"><span class="bk"><i></i><b>' + M(back) + '</b> SpendOS can help win back</span></p></div>' +
          '<div class="lk-proc"><ol>' + proc + '</ol><p class="lk-pc"><span class="k lk"><i></i>Money leaks here</span><span class="k fx"><i></i>SpendOS steps in</span></p>' +
            '<p class="lk-ps">' + (at[0] === at[1] ? 'Money leaks at <b>' + ST[at[0]] + '</b>. SpendOS checks it there, before the money is gone.' : 'Money leaks at <b>' + ST[at[0]] + '</b>. SpendOS steps in at <b>' + ST[at[1]] + '</b>.') + '</p></div>' +
        '</div>' +
        '<div class="lk-how"><div class="lk-flow">' +
          '<div class="kh"><b>Knowledge Hub</b><em>What it already knows</em><ul>' + x[3].map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('') + '</ul></div>' +
          '<div class="lk-s fr"><span class="ax-tag">Freedom</span><em class="ax-ico-a">What agents do</em><p>' + esc(g ? g.how : cp.does) + '</p></div>' +
          '<div class="lk-s jd"><span class="ax-tag">Judgment</span><em class="ax-ico-p">What you decide, with each option modeled</em><p class="q">' + esc(x[0]) + '</p><div class="op" role="radiogroup" aria-label="Options">' + opts + '</div><p class="cons">' + esc((x[1][0] || ['', ''])[1]) + '</p><p class="ck">' + esc(checked(x[2])) + '</p></div>' +
          '<div class="lk-s fo"><span class="ax-tag">Foresight</span><em class="ax-ico-a">What it will watch next. Foresight is rolling out to customers.</em><p>' + esc(x[4]) + '</p></div>' +
        '</div><div class="lk-loop"><span>Every decision and its outcome go back into the Knowledge Hub, so the next one starts better informed.</span></div></div>' +
        '<div class="lk-ft"><span class="lk-nav"><button type="button" data-n="-1">← Previous leak</button><button type="button" data-n="1">Next leak →</button></span></div></div>';
      P._x = x;
      P.hidden = false; lastFocus = lastFocus || document.activeElement;
      requestAnimationFrame(function () { P.classList.add('on'); P.querySelector('.lk-x').focus({ preventScroll: true }); });
      P._j = j; P._n = d.rows.length;
    }
    /* text cuts (2 Dec): the lens pop-up links each leak to its own pop-up here */
    window.LeakPop = function (catName, id) {
      var i = cats.map(function (c) { return c.name; }).indexOf(catName); if (i < 0) return;
      active = i; open = i; draw();
      var j = model().byCat[catName].rows.map(function (r) { return r.id; }).indexOf(id); if (j >= 0) pop(j);
    };
    window.LeakPop.has = function (catName, id) { var md = model().byCat[catName]; return !!md && md.rows.some(function (r) { return r.id === id; }); };
    function close() { P.classList.remove('on'); setTimeout(function () { P.hidden = true; }, 280); if (lastFocus) lastFocus.focus({ preventScroll: true }); lastFocus = null; }
    P.addEventListener('click', function (e) {
      if (e.target === P || e.target.closest('.lk-x')) return close();
      var o = e.target.closest('[data-o]'); if (o) { P.querySelectorAll('[data-o]').forEach(function (b) { b.setAttribute('aria-checked', b === o); }); P.querySelector('.cons').textContent = (P._x[1][+o.dataset.o] || ['', ''])[1]; return; }
      var n = e.target.closest('[data-n]'); if (n) pop((P._j + (+n.dataset.n) + P._n) % P._n);
    });
    document.addEventListener('keydown', function (e) { if (P.hidden) return; if (e.key === 'Escape') close();
      if (e.key === 'Tab') {   /* keep keyboard focus inside the open pop-up (launch C13) */
        var f = [].filter.call(P.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'), function (x) { return !x.disabled && x.offsetParent !== null; });
        if (!f.length) return; var a = f[0], z = f[f.length - 1], inP = P.contains(document.activeElement);
        if (e.shiftKey && (document.activeElement === a || !inP)) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && (document.activeElement === z || !inP)) { e.preventDefault(); a.focus(); }
        return;
      } if (e.key === 'ArrowRight') pop((P._j + 1) % P._n); if (e.key === 'ArrowLeft') pop((P._j - 1 + P._n) % P._n); });
    draw();
  });

  /* ================= 3. Seasonality cycle ================= */
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  document.querySelectorAll('[data-season]').forEach(function (host) {
    var GEO = host.dataset.geo ? JSON.parse(host.dataset.geo) : null;
    var first = GEO ? GEO.asia : host.dataset.items ? JSON.parse(host.dataset.items) : (CFG[host.dataset.season] || {}).season; if (!first || !first.length) return;
    var tabs = host.parentNode.querySelector('.sz-geo'), gname = document.querySelector('[data-gn]');
    var timer = null, started = false, run = null;
    function cardHTML(m) { return '<span class="m">' + MON[m[0]] + '</span><h3>' + esc(m[1]) + '</h3><p class="pp"><svg viewBox="0 0 24 24"><path d="M5 12l4 4 10-10"/></svg><span>' + esc(m[2]) + '</span></p>'; }
    /* launch C9: the card keeps the height of its tallest moment (every region), so the section never changes height */
    var ALL = GEO ? Object.keys(GEO).reduce(function (a, k) { return a.concat(GEO[k]); }, []) : first;
    function fitCard() {
      var fx = host.querySelector('.sz-card .fx'); if (!fx) return;
      var keep = fx.innerHTML, mx = 0; fx.style.minHeight = '';
      ALL.forEach(function (m) { fx.innerHTML = cardHTML(m); mx = Math.max(mx, fx.offsetHeight); });
      fx.innerHTML = keep; fx.style.minHeight = mx + 'px';
    }
    function build(items) {
      clearTimeout(timer);
      var chart = host.querySelector('.sz-chart'); chart.innerHTML = '';
      var idx = MON.map(function (m, i) { var v = .9 + .03 * Math.sin(i * 1.7); items.forEach(function (it, k) { var dd = Math.min(Math.abs(i - it[0]), 12 - Math.abs(i - it[0])); v += (.16 + .06 * (k % 3)) * Math.exp(-dd * dd / 1.4); }); return v; });
      var W = 720, H = 300, x0 = 20, x1 = W - 20, yb = 240, yt = 40, mn = Math.min.apply(0, idx) - .08, mxv = Math.max.apply(0, idx) + .05;
      var X = function (i) { return x0 + i * (x1 - x0) / 11; }, Yv = function (v) { return yb - (v - mn) / (mxv - mn) * (yb - yt); };
      var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Typical monthly spend pattern with ' + items.length + ' moments SpendOS prepares for.' });
      chart.appendChild(svg);
      var defs = el('defs', {}, svg), ag = el('linearGradient', { id: 'sza', x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
      el('stop', { offset: 0, 'stop-color': '#F55A00', 'stop-opacity': .16 }, ag); el('stop', { offset: 1, 'stop-color': '#F55A00', 'stop-opacity': 0 }, ag);
      var pts = idx.map(function (v, i) { return [X(i), Yv(v)]; }), d = 'M' + pts.map(function (p) { return p.join(' '); }).join(' L');
      for (var k = 0; k < 4; k++) el('line', { x1: x0, x2: x1, y1: yt + k * (yb - yt) / 3, y2: yt + k * (yb - yt) / 3, stroke: 'var(--s200)', 'stroke-width': 1 }, svg);
      el('path', { d: d + ' L' + x1 + ' ' + yb + ' L' + x0 + ' ' + yb + ' Z', fill: 'url(#sza)' }, svg);
      var line = el('path', { d: d, fill: 'none', stroke: 'var(--s1500)', 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
      if (!RM) { var Lp = line.getTotalLength(); line.style.strokeDasharray = Lp; line.style.strokeDashoffset = Lp; line.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(.2,.7,.2,1)'; requestAnimationFrame(function () { requestAnimationFrame(function () { line.style.strokeDashoffset = 0; }); }); }
      MON.forEach(function (m, i) { el('text', { x: X(i), y: yb + 26, 'text-anchor': 'middle', class: 'mo' }, svg).textContent = m; });
      el('text', { x: x0, y: yt - 16, class: 'mo' }, svg).textContent = 'Spend by month';
      var play = el('line', { x1: X(0), x2: X(0), y1: yt - 6, y2: yb, stroke: '#F55A00', 'stroke-width': 1.5 }, svg);
      var dot = el('circle', { cx: X(0), cy: Yv(idx[0]), r: 5, fill: '#F55A00' }, svg);
      var mks = items.map(function (m, j) {
        var g = el('g', { class: 'mk', transform: 'translate(' + X(m[0]) + ' ' + Yv(idx[m[0]]) + ')', tabindex: 0, role: 'button', 'aria-label': MON[m[0]] + ': ' + m[1] }, svg);
        el('rect', { x: -6, y: -6, width: 12, height: 12, fill: 'var(--paper)', stroke: '#F55A00', 'stroke-width': 1.5 }, g);
        el('rect', { class: 'hit', x: -22, y: -22, width: 44, height: 44, fill: 'transparent' }, g);   /* visual clarity I15: a 44px target, sized in fitSvgText */
        g.addEventListener('click', function () { go(j, true); }); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(j, true); } });
        return g;
      });
      var fx = host.querySelector('.sz-card .fx'), dots = host.querySelector('.sz-dots');
      dots.innerHTML = items.map(function () { return '<i></i>'; }).join('');
      var cur = -1, manual = false, done = false, peak = 0;
      items.forEach(function (m, j) { if (idx[m[0]] > idx[items[peak][0]]) peak = j; });
      function go(j, man) {
        if (man) manual = true; cur = j; var m = items[j], x = X(m[0]), y = Yv(idx[m[0]]);
        if (!RM) { play.style.transition = dot.style.transition = 'all .9s cubic-bezier(.2,.7,.2,1)'; }
        play.setAttribute('x1', x); play.setAttribute('x2', x); dot.setAttribute('cx', x); dot.setAttribute('cy', y);
        mks.forEach(function (g, k) { g.firstChild.setAttribute('fill', k === j ? '#F55A00' : 'var(--paper)'); });
        fx.classList.add('out');
        setTimeout(function () {
          fx.innerHTML = cardHTML(m);
          fx.classList.remove('out');
        }, RM ? 0 : 220);
        /* launch C9: one pass through the moments, then rest on the highest peak; no restart */
        var nx = manual || RM || done ? -1 : j + 1 < items.length ? j + 1 : peak !== j ? peak : -1;
        if (!manual && !RM && (nx === -1 || nx === peak && j + 1 >= items.length)) done = true;
        dots.querySelectorAll('i').forEach(function (dd, k) { dd.className = k === j && nx > -1 ? 'on' : ''; dd.style.background = k === j && nx === -1 ? 'var(--blaze)' : ''; });
        clearTimeout(timer); if (nx > -1) timer = setTimeout(function () { go(nx); }, 4200);
      }
      fx.innerHTML = cardHTML(items[0]);
      return go;
    }
    run = build(first); fitCard();
    var fcT, fcW = window.innerWidth; window.addEventListener('resize', function () { if (window.innerWidth === fcW) return; fcW = window.innerWidth; clearTimeout(fcT); fcT = setTimeout(fitCard, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCard);
    if (tabs && GEO) tabs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-g]'); if (!b || !GEO[b.dataset.g]) return;
      tabs.querySelectorAll('[data-g]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      if (gname) gname.textContent = { asia: 'Asia', gulf: 'the Gulf', europe: 'Europe', us: 'the US' }[b.dataset.g];
      curItems = GEO[b.dataset.g]; run = build(curItems); started = true; run(0);
    });
    function start() { if (started) return; started = true; run(0); }
    /* visual clarity (2 Dec), I9: bottom-left (region tabs top-left, card top-right). This runs before kit.js, so kit.js leaves the scene's button
       to this call. Restart: the line draws again and the moments play once, in the region the reader chose. */
    var curItems = first;
    if (window.AER && AER.replay) AER.replay(host, function () {
      clearTimeout(timer); run = build(curItems); started = true;
      if (AER.kplay) AER.kplay(host); run(0);
    }, { pos: 'bl' });
    /* launch C10: as kit.js, play at 35% in view or when the scene fills half the screen (short phones) */
    if ('IntersectionObserver' in window) { var sio = new IntersectionObserver(function (en) { var e = en[0]; if (e.isIntersecting && (e.intersectionRatio >= .35 || e.intersectionRect.height >= window.innerHeight * .5)) { start(); sio.disconnect(); } }, { threshold: [0, .1, .2, .35] }); sio.observe(host); } else start();
    setTimeout(start, 6000);
  });

  /* Round 5: SVG labels render at exactly 12px whatever the chart's scale (plan 2.1, 12px floor and the type scale). */
  function fitSvgText() {
    document.querySelectorAll('.chain svg, .sz-chart svg').forEach(function (svg) {
      var m = svg.getScreenCTM && svg.getScreenCTM(); if (!m || !m.a) return;
      svg.querySelectorAll('text').forEach(function (t) { t.style.fontSize = (12 / m.a).toFixed(3) + 'px'; });
      var hs = Math.max(12, 44 / m.a); svg.querySelectorAll('.mk .hit').forEach(function (r) { r.setAttribute('x', -hs / 2); r.setAttribute('y', -hs / 2); r.setAttribute('width', hs); r.setAttribute('height', hs); });
    });
  }
  var fitT; function fitSoon() { clearTimeout(fitT); fitT = setTimeout(fitSvgText, 30); }
  fitSoon(); window.addEventListener('load', fitSoon); window.addEventListener('resize', fitSoon);
  if ('MutationObserver' in window) document.querySelectorAll('.chain, .sz-chart').forEach(function (h) { new MutationObserver(function (r) { if (r.some(function (x) { return x.addedNodes.length; })) fitSoon(); }).observe(h, { childList: true }); });
})();
