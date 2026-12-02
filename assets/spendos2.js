/* SpendOS page motion (round 3, 1 Dec): every visual uses the Home stage and the Home Aiera scene parts
   (home5.css: .mg, .mg-rec, .mg-chat, .mg-m, .mg-toast). Each section plays when it comes into view, loops while
   visible, and shows its finished state when the reader prefers reduced motion. All examples are illustrative. */
(function () {
  var reduce = !!(window.AER && window.AER.reduce) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function onView(el, cb, th) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting); }); }, { threshold: th || .3 }).observe(el);
  }
  /* A tiny timeline: steps of [delay ms, fn]. Plays once when it comes into view and rests on its last frame
     (launch, 2 Dec: no loop). Leaving mid-play stops it; it starts again on return until it has finished once.
     run() stays exposed for the replay button. */
  function Loop(el, steps, reset, gap, fin) {
    var timers = [], on = false, running = false, done = false;
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function run() {
      clear(); running = true; reset(); var t = 0;
      steps.forEach(function (s) { t += s[0]; timers.push(setTimeout(s[1], t)); });
      timers.push(setTimeout(function () { running = false; done = true; }, t));
    }
    if (reduce) { reset(); (fin || function () { steps.forEach(function (s) { s[1](); }); })(); return { run: function () {} }; }
    onView(el, function (v) { on = v; if (v && !running && !done) run(); if (!v && running) { clear(); running = false; } }, .35);
    reset();
    return { run: run };
  }

  /* ---- Aiera scene parts, as on Home ---- */
  function msg(m) {
    var k = m[0];
    if (k === 'u') return '<div class="mg-m mg-u">' + esc(m[1]) + '</div>';
    if (k === 'typ') return '<div class="mg-m mg-typ"><i></i><i></i><i></i></div>';
    if (k === 'a') return '<div class="mg-m mg-a">' + esc(m[1]) + '</div>';
    if (k === 'al') return '<div class="mg-m mg-a mg-al"><span class="mg-sig"></span>' + esc(m[1]) + '</div>';
    if (k === 'chk') return '<div class="mg-m mg-chk"><i></i><b>' + esc(m[1]) + '</b><span>' + esc(m[2]) + '</span></div>';
    if (k === 'ev') return '<div class="mg-m mg-ev"><i></i>' + esc(m[1]) + '</div>';
    if (k === 'bars') { var mx = Math.max.apply(0, m[1].map(function (b) { return b[2]; }));
      return '<div class="mg-m mg-bars">' + m[1].map(function (b) { return '<div class="' + (b[3] ? 'hi' : '') + '"><span>' + esc(b[0]) + '</span><em style="--w:' + (b[2] / mx * 100).toFixed(1) + '%"></em><b>' + esc(b[1]) + '</b></div>'; }).join('') + '</div>'; }
    if (k === 'opts') return '<ol class="mg-m mg-opts" data-pick="' + m[2].join(',') + '">' + m[1].map(function (o, i) { return '<li data-i="' + i + '"><span>' + (i + 1) + '</span>' + esc(o) + '</li>'; }).join('') + '</ol>';
    return '';
  }
  function Scene(host, rec) {
    host.innerHTML = '<div class="mg">' +
      '<div class="mg-rec"><div class="hd"><span>' + esc(rec.id) + '</span><span class="st"><i></i><em></em></span></div><b class="t">' + esc(rec.t) + '</b><div class="rows"></div><div class="sk"><i></i><i></i></div></div>' +
      '<div class="mg-chat"><div class="hd"><span><i></i>SpendOS</span><span></span></div><div class="mg-body"></div></div>' +
      '<div class="mg-toast"><i></i><div><b></b><span></span></div></div></div>';
    var mg = host.firstChild, body = mg.querySelector('.mg-body'), rows = mg.querySelector('.rows'), st = mg.querySelector('.st em');
    rows.style.display = 'contents';
    return {
      mg: mg,
      say: function (m) {
        var last = body.lastElementChild; if (last && last.classList.contains('mg-typ')) last.remove();
        body.insertAdjacentHTML('beforeend', msg(m)); var el = body.lastElementChild; el.classList.add('in');
        while (body.children.length > 12) body.firstElementChild.remove();
        return el;
      },
      pick: function () { var os = body.querySelectorAll('.mg-opts'), o = os[os.length - 1]; if (o) o.dataset.pick.split(',').forEach(function (j) { o.querySelector('[data-i="' + j + '"]').classList.add('pick'); }); },
      row: function (k, v, hi, animate) {
        [].forEach.call(rows.children, function (r) { r.classList.add('old'); });
        rows.insertAdjacentHTML('beforeend', '<div class="mg-rr' + (hi ? ' hi' : '') + (animate ? ' new' : '') + '"><span>' + esc(k) + '</span><span>' + esc(v) + '</span></div>');
      },
      status: function (s) { st.textContent = s; },
      toast: function (t) { if (t) { mg.querySelector('.mg-toast b').textContent = t[0]; mg.querySelector('.mg-toast span').textContent = t[1]; } mg.classList.toggle('done', !!t); },
      clear: function () { body.innerHTML = ''; mg.classList.remove('done'); },
      clearRows: function () { rows.innerHTML = ''; }
    };
  }
  var PAUSE = { typ: 1000, chk: 650, u: 1200, ev: 1000, bars: 2000, opts: 1700, a: 1500, al: 1700 };

  /* ---- 2 · Data moves; context and intelligence don't ---- */
  (function () {
    var S = $('sxCarry'); if (!S) return;
    var today = S.querySelector('.today'), os = S.querySelector('.os'), rows = [today, os], at = 0;
    var tCtx = [].slice.call(today.querySelectorAll('.ctx')), oCtx = [].slice.call(os.querySelectorAll('.ctx'));
    var ends = [].slice.call(S.querySelectorAll('.cr-end')), fill = os.querySelector('.cr-fill'), gh = [].slice.call(S.querySelectorAll('.cr-ghosts s'));
    function place(row, i) {
      var tr = row.querySelector('.cr-track'), c = row.querySelector('.cr-card');
      var x = i * (tr.clientWidth - c.offsetWidth) / 3;
      c.style.setProperty('--x', Math.max(0, x) + 'px');
      [].forEach.call(row.querySelectorAll('.cr-nodes span'), function (n, j) { n.classList.toggle('on', j <= i); });
    }
    function go(i) { at = i; rows.forEach(function (r) { place(r, i); }); fill.style.width = (i / 3 * 100) + '%'; }
    function reset() {
      tCtx.forEach(function (c) { c.classList.remove('gone'); }); oCtx.forEach(function (c) { c.classList.remove('got'); });
      ends.forEach(function (e) { e.classList.remove('on'); }); gh.forEach(function (g) { g.classList.remove('on'); });
      rows.forEach(function (r) { r.querySelector('.cr-card').classList.add('jump'); }); fill.style.transition = 'none';
      go(0); void S.offsetWidth;
      rows.forEach(function (r) { r.querySelector('.cr-card').classList.remove('jump'); }); fill.style.transition = '';
    }
    var steps = [];
    /* visual clarity (2 Dec, C21): the first hand-off comes quicker, so the "With SpendOS" card gets its first row about 1.5 seconds in,
       not 3 seconds; the later hand-offs keep their pace */
    [1, 2, 3].forEach(function (i) {
      var f = i === 1;
      steps.push([f ? 500 : 1400, function () { tCtx[i - 1].classList.add('gone'); if (gh[i - 1]) gh[i - 1].classList.add('on'); }]);
      steps.push([f ? 400 : 500, function () { go(i); }]);
      steps.push([f ? 600 : 1100, function () { oCtx[i - 1].classList.add('got'); }]);
    });
    steps.push([1100, function () { ends.forEach(function (e) { e.classList.add('on'); }); }]);
    var L = Loop(S, steps, reset, 4200);
    /* launch (2 Dec): both order cards keep the height of the fullest card (all context added, end line shown), so the stage never changes height */
    function fitCards() {
      var c = os.querySelector('.cr-card'), w = c.getBoundingClientRect().width, g = c.cloneNode(true);
      g.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;transition:none;animation:none;min-height:0;width:' + w + 'px';
      [].forEach.call(g.querySelectorAll('.ctx'), function (x) { x.classList.add('got'); x.style.transition = 'none'; x.style.animation = 'none'; });
      var e = g.querySelector('.cr-end'); e.classList.add('on'); e.style.transition = 'none';
      c.parentNode.appendChild(g); var h = Math.ceil(g.getBoundingClientRect().height); g.remove();
      rows.forEach(function (r) { r.querySelector('.cr-card').style.minHeight = h + 'px'; });
    }
    fitCards(); addEventListener('resize', fitCards); document.fonts && document.fonts.ready.then(fitCards);
    var rw = innerWidth; addEventListener('resize', function () { if (innerWidth === rw) return; rw = innerWidth; rows.forEach(function (r) { var c = r.querySelector('.cr-card'); c.classList.add('jump'); place(r, at); void c.offsetWidth; c.classList.remove('jump'); }); });
    // replay: the shared control from parts.js (visual clarity plan S6)
    if (!reduce && window.AER && AER.replay) AER.replay(S, function () { L.run(); });
  })();

  /* ---- 3 · Five steps: one request, one Aiera scene, the steps follow along ---- */
  (function () {
    var ol = $('sxSteps'), F = $('sxFlow'); if (!ol || !F) return;
    var STEPS = [
      ['Connect', 'SpendOS reads your ERP, contracts, budgets and supplier records.', 'Reading'],
      ['Understand', 'It works out what the request needs and what your rules allow.', 'Understood'],
      ['Act', 'Agents source, compare and negotiate inside your limits.', 'Quotes in'],
      ['Decide', 'Anything above your limit reaches a person, with the reasoning shown.', 'You decide'],   /* plain-English fixes (2 Dec): no "the working", no "Needs you" (a longer status wrapped the record header at phone width) */
      ['Record', 'The decision is written back, so the next request starts from it.', 'Ordered']
    ];
    var M = [
      [0, ['ev', 'New request · Houston plant']], [0, ['typ']],
      [0, ['chk', 'ERP', 'Helmet, class E']], [0, ['chk', 'Contract', '$18.40 a unit']], [0, ['chk', 'Budget', '$41,000 left']],
      [1, ['typ']], [1, ['a', '$36,800 in total. Above your $10K limit, so a person awards it.']],
      [2, ['a', 'Three suppliers quoted. I countered the best one.']],
      [2, ['bars', [['Supplier A', '$19.10', 19.10], ['Supplier C', '$18.95', 18.95], ['Supplier B', '$17.90', 17.90, 1]]]],
      [3, ['al', 'Supplier B is at $17.90, below the contract price.']],
      [3, ['opts', ['Award to Supplier B', 'Re-bid'], [0]]], [3, ['u', 'Award it.']],
      [4, ['typ']], [4, ['a', 'Done. Order sent, reason saved.']]
    ];
    var ROWS = [[0, 'Item', 'Helmet, class E'], [0, 'Contract', '$18.40'], [1, 'Value', '$36,800'], [2, 'Best quote', '$17.90', 1], [3, 'Awarded by', 'You']];
    var TOAST = ['PO-30518 sent', 'Reason saved to the Knowledge Hub'];
    /* visual clarity (2 Dec, C20): the agent icon starts each step agents do, the person icon the step a person does; they replace the square bullets */
    ol.innerHTML = STEPS.map(function (s, i) { return '<li><button type="button" aria-pressed="false"><span class="sxq ' + (i === 3 ? 'ax-ico-p' : 'ax-ico-a') + '" aria-hidden="true"></span><span class="tt">' + s[0] + '</span><span class="ds">' + s[1] + '</span></button><i class="bar"></i></li>'; }).join('');
    var lis = [].slice.call(ol.children);
    var sc = Scene(F.querySelector('.sx-in'), { id: 'RQ-4471', t: '2,000 helmets, Houston' });
    var timers = [], live = false, auto = !reduce, played = false;
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function dur(k) { return M.filter(function (m) { return m[0] === k; }).reduce(function (t, m) { return t + PAUSE[m[1][0]]; }, 0) + (k === 4 ? 1400 : 0); }
    function setStep(k, ms) {
      lis.forEach(function (li, j) { li.classList.toggle('on', j === k); li.firstChild.setAttribute('aria-pressed', j === k); var b = li.lastChild; b.style.transition = 'none'; b.style.width = '0'; });
      sc.status(STEPS[k][2]);
      var bar = lis[k].lastChild; void bar.offsetWidth;
      if (ms) { bar.style.transition = 'width ' + ms + 'ms linear'; bar.style.width = '100%'; } else bar.style.width = '100%';
      ROWS.forEach(function (r) { if (r[0] === k) sc.row(r[1], r[2], r[3], !!ms); });
    }
    function upTo(j) { /* everything before step j, shown at once */
      sc.clear(); sc.clearRows();
      ROWS.forEach(function (r) { if (r[0] < j) sc.row(r[1], r[2], r[3], false); });
      M.forEach(function (m) { if (m[0] < j && m[1][0] !== 'typ') { sc.say(m[1]); if (m[1][0] === 'opts') sc.pick(); } });
    }
    function play(j) {
      clear(); upTo(j); var t = 400, cur = -1;
      M.forEach(function (m, i) {
        if (m[0] < j) return;
        if (m[0] !== cur) { cur = m[0]; (function (k) { at(t, function () { setStep(k, dur(k)); }); })(cur); }
        (function (mm, next) {
          at(t, function () { sc.say(mm[1]); });
          if (next && next[1][0] === 'u') at(t + PAUSE[mm[1][0]] - 600, function () { sc.pick(); });
        })(m, M[i + 1]);
        t += PAUSE[m[1][0]];
      });
      at(t + 200, function () { sc.toast(TOAST); played = true; });
    }
    function finalState() { clear(); upTo(4); setStep(4, 0); M.forEach(function (m) { if (m[0] === 4 && m[1][0] !== 'typ') sc.say(m[1]); }); sc.toast(TOAST); }
    function still(j) { clear(); upTo(j); setStep(j, 0); M.forEach(function (m) { if (m[0] === j && m[1][0] !== 'typ') { sc.say(m[1]); if (m[1][0] === 'opts') sc.pick(); } }); sc.toast(j === 4 ? TOAST : null); }
    lis.forEach(function (li, j) { li.firstChild.addEventListener('click', function () { auto = false; if (reduce) still(j); else play(j); }); });
    /* launch (2 Dec): the step list keeps the height it has with its longest description open, so the section never changes height
       (a fixed height, not a floor: while one description closes and the next opens, the overlap stays inside the list's gap) */
    function fitList() {
      ol.style.height = ''; var mx = 0, on = lis.map(function (li) { return li.classList.contains('on'); });
      lis.forEach(function (li) { li.querySelector('.ds').style.transition = 'none'; });
      lis.forEach(function (li, j) { lis.forEach(function (l, k) { l.classList.toggle('on', k === j); }); mx = Math.max(mx, ol.getBoundingClientRect().height); });
      lis.forEach(function (li, k) { li.classList.toggle('on', on[k]); var d = li.querySelector('.ds'); void d.offsetWidth; d.style.transition = ''; });
      ol.style.height = Math.ceil(mx) + 'px';
    }
    fitList(); addEventListener('resize', fitList); document.fonts && document.fonts.ready.then(fitList);
    if (reduce) finalState(); else still(0);
    /* visual clarity (2 Dec, C16): replay plays the request again from step one; the steps then stay where the reader leaves them */
    if (!reduce && window.AER && AER.replay) AER.replay(F, function () { auto = false; play(0); });
    if (!reduce) onView(F, function (v) { if (v && !live) { live = true; if (auto && !played) play(0); } else if (!v && live) { live = false; if (auto && !played) { clear(); still(0); } } }, .35);
  })();

  /* ---- 4 · Every decision teaches SpendOS: ask once, saved to the Knowledge Hub, finished next time ---- */
  (function () {
    var H = $('sxLearn'), B = $('sxBeats'); if (!H || !B) return;
    var beats = [].slice.call(B.children);
    var SAVED = 'Saved as a rule, once its owner approves.';
    var ST = [
      { ask: 'New request · Food-grade resin, 20 t', q: 'Supplier D is cheapest, but new to food grade. Include them?', ans: 'No. Never Supplier D for food grade.',
        rule: ['Food-grade resin', 'Not Supplier D'], again: 'Two weeks later · Same resin, 12 t', use: 'Not Supplier D', fin: 'Ordered from Supplier A. Nobody needed.', toast: ['Finished by agents', 'The rule was followed'] },
      { ask: 'New request · Safety helmets, 300', q: 'No helmet class given. Which one?', ans: 'Class E, always.',
        rule: ['Safety helmets', 'Class E'], again: 'A month later · Helmets, 120', use: 'Class E', fin: 'Class E ordered. Nobody needed.', toast: ['Finished by agents', 'Class E ordered'] },
      { ask: 'New request · Packaging film, 5 t', q: 'One supplier can cover all of it. Award it all?', ans: 'No. Always keep two sources.',
        rule: ['Packaging film', 'Two sources'], again: 'Next quarter · Film, 8 t', use: 'Two sources', fin: 'Split across two suppliers. Nobody needed.', toast: ['Finished by agents', 'Split across two suppliers'] }
    ];
    var BASE = [['Laptops', 'Standard only'], ['Freight over $5K', 'Two quotes']];
    var sc = Scene(H.querySelector('.sx-in'), { id: 'KNOWLEDGE HUB', t: 'What agents have learned' }), k = 0;
    function beat(i) { beats.forEach(function (b, j) { b.classList.toggle('on', j === i); }); }
    function rules(n) { sc.clearRows(); BASE.forEach(function (r) { sc.row(r[0], r[1]); }); for (var j = 0; j < n; j++) sc.row(ST[j].rule[0], ST[j].rule[1]); sc.status((BASE.length + n) + ' rules'); }
    function reset() { if (k >= ST.length) k = 0; sc.clear(); rules(k); beat(-1); }
    var s = function () { return ST[k]; };
    var steps = [
      [400, function () { beat(0); sc.say(['ev', s().ask]); }], [1000, function () { sc.say(['typ']); }],
      [1000, function () { sc.say(['al', s().q]); }], [1900, function () { sc.say(['u', s().ans]); }],
      [1500, function () { beat(1); sc.say(['typ']); }],
      [900, function () { sc.say(['a', SAVED]); }],
      [900, function () { sc.row(s().rule[0], s().rule[1], 1, true); sc.status((BASE.length + k + 1) + ' rules'); }],
      [2600, function () { beat(2); sc.say(['ev', s().again]); }], [1000, function () { sc.say(['typ']); }],
      [900, function () { sc.say(['chk', 'Rule', s().use]); }], [900, function () { sc.say(['a', s().fin]); }],
      [1300, function () { sc.toast(s().toast); k++; }]
    ];
    var L = Loop(H, steps, reset, 5200, function () {
      k = 0; sc.clear(); rules(0); beat(-1);
      var t = ST[0];
      sc.say(['ev', t.ask]); sc.say(['al', t.q]); sc.say(['u', t.ans]); sc.say(['a', SAVED]);
      sc.row(t.rule[0], t.rule[1], 1, false); sc.status('3 rules');
      sc.say(['ev', t.again]); sc.say(['chk', 'Rule', t.use]); sc.say(['a', t.fin]); sc.toast(t.toast);
    });
    /* visual clarity (2 Dec, C16): replay starts again from the first story */
    if (!reduce && window.AER && AER.replay) AER.replay(H, function () { k = 0; L.run(); });
  })();

  /* ---- 5a · Freedom: routine requests run their checks; the order goes out ---- */
  (function () {
    var S = $('sxFree'); if (!S) return;
    var RQ = [['RQ-5820', 'Safety shoes, 40 pairs', '$2,360', 'Catalog item', 'PO-58210 sent'],
      ['RQ-5821', 'Printer toner, 24', '$1,150', 'On contract', 'PO-58211 sent'],
      ['RQ-5822', 'Forklift service', '$3,400', 'Quick quote', 'PO-58212 sent']];
    var card = S.querySelector('.fr-card'), chks = [].slice.call(S.querySelectorAll('.fr-c li')), k = 0;
    function fill(r) { S.querySelector('.fr-id').textContent = r[0]; S.querySelector('.fr-t').textContent = r[1]; S.querySelector('.fr-v').textContent = r[2]; S.querySelector('.fr-p').textContent = r[3]; S.querySelector('.fr-po').textContent = r[4]; }
    function reset() { S.classList.remove('done'); chks.forEach(function (c) { c.classList.remove('ok'); }); fill(RQ[k % RQ.length]); card.classList.remove('out'); card.classList.add('in0'); void card.offsetWidth; card.classList.remove('in0'); }
    var steps = [[500, function () {}]];
    chks.forEach(function (c) { steps.push([700, function () { c.classList.add('ok'); }]); });
    steps.push([600, function () { S.classList.add('done'); }]);
    var L = Loop(S, steps, reset, 600, function () { chks.forEach(function (c) { c.classList.add('ok'); }); S.classList.add('done'); });
    if (!reduce && window.AER && AER.replay) AER.replay(S, function () { L.run(); });   /* visual clarity (2 Dec, C16) */
  })();

  /* ---- 5b · Judgment: quotes against should-cost, then the decision card ---- */
  (function () {
    var S = $('sxJudge'); if (!S) return;
    var bars = [].slice.call(S.querySelectorAll('.jg-b s'));
    function reset() { S.classList.remove('gap', 'done'); bars.forEach(function (b) { b.style.setProperty('--k', 0); }); }
    var steps = [];
    bars.forEach(function (b) { steps.push([420, function () { b.style.setProperty('--k', 1); }]); });
    steps.push([1100, function () { S.classList.add('gap'); }]);
    steps.push([1400, function () { S.classList.add('done'); }]);
    var L = Loop(S, steps, reset, 5200, function () { bars.forEach(function (b) { b.style.setProperty('--k', 1); }); S.classList.add('gap', 'done'); });
    if (!reduce && window.AER && AER.replay) AER.replay(S, function () { L.run(); });   /* visual clarity (2 Dec, C16) */
  })();

  /* ---- 5c · Foresight: the index falls, the contract doesn't ---- */
  (function () {
    var S = $('sxSee'); if (!S) return;
    var ln = S.querySelector('.fs-line'); ln.setAttribute('pathLength', 1);
    function reset() { S.classList.remove('gap', 'done'); ln.style.transition = 'none'; ln.style.strokeDashoffset = 1; ln.getBoundingClientRect(); ln.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(.45,0,.2,1)'; }
    var L = Loop(S, [[300, function () { ln.style.strokeDashoffset = 0; }], [2300, function () { S.classList.add('gap'); }], [1000, function () { S.classList.add('done'); }]], reset, 5200,
      function () { ln.style.transition = 'none'; ln.style.strokeDashoffset = 0; S.classList.add('gap', 'done'); });
    if (!reduce && window.AER && AER.replay) AER.replay(S, function () { L.run(); });   /* visual clarity (2 Dec, C16) */
  })();
})();
