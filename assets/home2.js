/* Home: the old way and the new way, the three changes (tabs), and who handles each buy */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Today vs With SpendOS: the dot travels; the figures stay fixed at 18 days and 10 hand-offs ---- */
  var sec = document.getElementById('new-way');
  if (sec && sec.querySelector('.nw-row')) {
    var Q = [[1, 'emailed'], [2, 're-keyed'], [1, 'back for details'], [3, 'waiting'], [4, 'chasing quotes'], [1, 'back and forth'], [2, 'compared by hand'], [5, 'waiting again'], [6, 're-keyed'], [7, 'mismatch']];
    var old = sec.querySelector('.old'), nw = sec.querySelector('.new');
    var oL = old.querySelectorAll('li'), nL = nw.querySelectorAll('li'), od = old.querySelector('.nw-dot'), nd = nw.querySelector('.nw-dot'), note = old.querySelector('.nw-note');
    function at(list, i) { return list[Math.floor(i)].offsetLeft; }
    var STEP = 1.1, TOTAL = Q.length * STEP + 2.4;
    function render(t) {
      var r = Math.min(Q.length - 1, Math.floor(t / STEP)), k = (t - r * STEP) / STEP, done = t >= Q.length * STEP;
      var from = r === 0 ? 0 : Q[r - 1][0], to = Q[r][0], e = done ? 1 : Math.min(1, k / .45), e2 = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
      var x = done ? at(oL, Q[Q.length - 1][0]) : at(oL, from) + (at(oL, to) - at(oL, from)) * e2;
      od.style.transform = 'translateX(' + x + 'px)';
      var n = done ? Q.length : r + (k >= .45 ? 1 : 0), lit = { 0: 1 };
      for (var i = 0; i < n; i++) lit[Q[i][0]] = 1;
      if (done) for (var j = 0; j < oL.length; j++) lit[j] = 1;
      oL.forEach(function (li, i) { li.classList.toggle('lit', !!lit[i]); });
      note.textContent = done ? 'paid, eventually' : k >= .45 ? Q[r][1] : '';
      note.style.left = x + 'px';
      var h = Math.min(nL.length - 1, t / .38);
      nd.style.transform = 'translateX(' + (at(nL, 0) + (at(nL, nL.length - 1) - at(nL, 0)) * h / (nL.length - 1)) + 'px)';
      nL.forEach(function (li, i) { li.classList.toggle('lit', i <= h); });
    }
    if (reduce) render(TOTAL - 1);
    else {
      var run = false, t = 0, last = 0;
      var loop = function (ts) { if (!run) return; t += Math.min(.1, (ts - last) / 1000); last = ts; render(t % TOTAL); requestAnimationFrame(loop); };
      new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !run) { run = true; last = performance.now(); requestAnimationFrame(loop); } else if (!v) run = false; }, { threshold: .15 }).observe(sec);
      render(0);
      addEventListener('resize', function () { render(t % TOTAL); });
    }
  }

  /* ---- Three changes: one open at a time; the screen beside it follows ---- */
  var C = document.getElementById('chg');
  if (C) {
    var items = [].slice.call(C.querySelectorAll('.chg-i')), scns = [].slice.call(C.querySelectorAll('.scn'));
    var show = function (n) {
      items.forEach(function (it, i) {
        var on = i === n, b = it.querySelector('button'), p = it.querySelector('.chg-p');
        it.classList.toggle('on', on); b.setAttribute('aria-expanded', on); p.hidden = !on;
        var tg = it.querySelector('.ax-tag'); if (tg) tg.classList.toggle('on', on);   /* visual clarity (2 Dec, C4): the open item's tag is filled */
      });
      scns.forEach(function (s, i) { s.classList.toggle('on', i === n); });
    };
    C.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) show(+b.dataset.i); });
  }

  /* ---- Who handles each buy: fixed $10K agent limit ---- */
  var R = document.getElementById('router');
  if (R) {
    var OP = {
      MRO: [['Safety gloves', 320, 'catalog', 'Picked from the catalog and ordered.'], ['Pump bearings', 1200, 'contract', 'Called off the rate contract at the agreed price.'], ['Calibration invoice', 780, 'nonpo', 'Matched to the service contract and paid.'], ['Mechanical seal', 3100, 'source', 'Three quotes from approved suppliers, the best one awarded and a PO raised.'], ['Scrubber repair', 6800, 'source', 'Quotes compared on scope and price, and a PO raised.'], ['Shutdown spares plan', 1.8e6, 'strategic', '']],
      Logistics: [['Express courier', 90, 'catalog', 'Booked with the default courier.'], ['Chicago to Dallas load', 1400, 'contract', 'Booked on the contracted lane at the agreed rate.'], ['Freight invoice', 2200, 'nonpo', 'Checked against the lane rate and shipment events, then paid.'], ['Spot tanker', 4500, 'source', 'Bids from approved carriers in minutes, and the cheapest booked.'], ['Demurrage claim', 8200, 'source', 'Free time checked against port records, and the excess disputed.'], ['Annual freight tender', 12e6, 'strategic', '']],
      IT: [['Standard laptop', 1100, 'catalog', 'Standard model ordered from the catalog.'], ['20 more SaaS seats', 2400, 'contract', 'Added under the existing license agreement.'], ['Cloud bill', 3100, 'nonpo', 'Matched to the committed rate and paid.'], ['Monitors × 10', 2600, 'source', 'Quotes from three resellers, and a PO to the best.'], ['Tool renewal', 9500, 'source', 'Usage checked, unused seats dropped and the renewal negotiated.'], ['ERP upgrade', 1.2e6, 'strategic', '']],
      Packaging: [['Label reorder', 640, 'catalog', 'Reordered from the catalog at the listed price.'], ['HDPE drums', 48e3, 'contract', 'Called off the annual contract at the agreed price.'], ['Corrugated invoice', 5100, 'nonpo', 'Price checked against the paper index, then paid.'], ['Pallets', 3800, 'source', 'Quotes from local suppliers, and a PO to the best.'], ['New carton spec', 7200, 'source', 'Spec sent to qualified converters, quotes compared and a PO raised.'], ['Annual resin contract', 3.4e6, 'strategic', '']]
    };
    var LANES = [['Catalog', 'Picked and ordered by agents'], ['Contract', 'Called off at the agreed price'], ['Non-PO', 'Invoice matched, then paid'], ['Autonomous', 'Sourced by agents, under the limit'], ['People', 'A person decides, with the work done']];
    var cat = 'MRO', LIM = 10000, sel = 1;
    var money = function (e) { return e >= 1e6 ? '$' + (e / 1e6).toFixed(e >= 1e7 ? 0 : 1) + 'M' : e >= 1e3 ? '$' + (e / 1e3).toFixed(e >= 1e4 ? 0 : 1) + 'K' : '$' + e; };
    function lane(it) { return it[2] === 'catalog' ? 0 : it[2] === 'contract' ? 1 : it[2] === 'nonpo' ? 2 : it[2] === 'source' && it[1] <= LIM ? 3 : 4; }
    function how(it, l) { return l === 4 ? (it[2] === 'source' ? 'Above the ' + money(LIM) + ' agent limit, so it goes to a buyer, with quotes already compared.' : 'A strategic buy. The category team leads, and agents prepare the event.') : it[3]; }
    var tabs = R.querySelector('.rt-tabs'), lanes = R.querySelector('.rt-lanes'), out = R.querySelector('.rt-out');
    tabs.innerHTML = Object.keys(OP).map(function (k) { return '<button type="button" role="tab" data-c="' + k + '">' + k + '</button>'; }).join('');
    lanes.innerHTML = LANES.map(function (l, i) { return '<div class="rt-lane' + (i === 4 ? ' ppl' : '') + '"><span class="micro"><i></i>' + l[0] + '</span><span class="bs">' + l[1] + '</span><div class="rt-in"></div></div>'; }).join('');
    function draw() {
      tabs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.c === cat); });
      var ins = lanes.querySelectorAll('.rt-in'); ins.forEach(function (x) { x.innerHTML = ''; });
      OP[cat].forEach(function (it, i) { var l = lane(it); ins[l].insertAdjacentHTML('beforeend', '<button type="button" class="rt-item" data-i="' + i + '" aria-pressed="' + (i === sel) + '"><b>' + it[0] + '</b><span class="data">' + money(it[1]) + '</span></button>'); });
      var it = OP[cat][sel], l = lane(it);
      out.innerHTML = '<b>' + it[0] + ' (' + money(it[1]) + ')</b> → ' + LANES[l][0] + '. ' + how(it, l);
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) { cat = b.dataset.c; sel = 1; draw(); } });
    lanes.addEventListener('click', function (e) { var b = e.target.closest('.rt-item'); if (b) { sel = +b.dataset.i; draw(); } });
    draw();
  }
})();
