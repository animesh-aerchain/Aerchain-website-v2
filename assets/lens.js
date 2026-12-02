/* Industry lens: pick an industry and revenue, see where spend leaks, then open a category for
   Where it leaks · Who works on it · Where the time goes. Needs assets/lens-data.js (window.LENS). */
(function () {
  var L = window.LENS; if (!L) return;
  var CAP = L.cap || {}, IND = L.hh, V = L.vh, Y = L.yh, X = L.xh, BH = L.bh, CH = L.Ch, STEPS = L.steps;
  var PAGE = { automotive: 'industry-automotive', manufacturing: 'industry-manufacturing', chemicals: 'industry-chemicals', pharma: 'industry-pharma',
    fmcg: 'industry-consumer-goods', bfsi: 'industry-financial-services', healthcare: 'industry-healthcare', tech: 'industry-technology',
    retail: 'industry-retail', energy: 'industry-energy', infra: 'industry-infrastructure' };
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
  function icon(id) { return '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + ICON[id] + '</svg>'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  // money in $B
  function M(e) { return e >= 1 ? '$' + e.toFixed(e >= 10 ? 0 : 1) + 'B' : e >= .001 ? '$' + (e * 1e3).toFixed(e * 1e3 >= 10 ? 0 : 1) + 'M' : '$' + Math.round(e * 1e6) + 'k'; }
  function usd(e) { return e >= 1e6 ? '$' + (e / 1e6).toFixed(1) + 'M' : '$' + Math.round(e / 1e3) + 'k'; }
  function fte(e) { return e < 10 ? e.toFixed(1) : '' + Math.round(e); }
  function mix(ind, cat) { return (X[ind] && X[ind][cat]) || BH; }
  function leaks(c, ind, B) { var r = B * c.spend / 100 * (V.leakPct[c.group] / 100); return mix(ind.id, c.name).map(function (k) { var y = Y[k[0]]; return { id: k[0], label: y.label, what: y.what, gap: y.gap, impact: y.impact, today: r * k[1], after: r * k[1] * y.remains }; }); }
  function people(c, ind, B) { var r = B * V.posPerBillion * c.pos / 100 * V.hoursPerPo[c.group] / V.hoursPerFte; return CH[c.group].map(function (e) { var n = r * e.share; return { team: e.team, role: e.role.replace('{quality}', ind.qualityRole), share: e.share, cost: e.cost, agentsTake: e.agentsTake, today: n, after: n * e.remains }; }); }
  function lcw(t) { return t.split(' ').map(function (w) { return /^[A-Z]{2,}/.test(w) ? w : w.toLowerCase(); }).join(' '); }
  function lc(t) { return /^[A-Z][A-Z]/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  /* list items in a sentence: lower-case the first letter unless the first word holds another capital (ECUs, SaaS, HCP) */
  function lcm(t) { var w = t.split(' ')[0]; return /[A-Z]/.test(w.slice(1)) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function sum(a, k) { return a.reduce(function (s, x) { return s + x[k]; }, 0); }
  function calc(c, ind, B, w) { var p = people(c, ind, B), l = leaks(c, ind, B); return { spend: B * c.spend / 100, people: sum(p, w ? 'after' : 'today'), leak: sum(l, w ? 'after' : 'today'), eff: V.efficiency[c.group][w], cycle: ind.outcomes.cycleDays[w] * V.cycleFactor[c.group] }; }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* launch C7: figures switch at once; nothing counts up */
  function tween(el, to, fmt) { el.dataset.v = to; el.textContent = fmt(to); }

  function Lens(root) {
    var q = new URLSearchParams(location.search);
    var st = { ind: q.get('ind') || root.dataset.ind || L.def, rev: STEPS.indexOf(+(q.get('rev') || root.dataset.rev || 10)), w: 0 };
    if (!IND.some(function (i) { return i.id === st.ind; })) st.ind = L.def;
    if (st.rev < 0) st.rev = STEPS.indexOf(10);
    var lock = root.hasAttribute('data-lock');
    root.innerHTML =
      '<div class="ln-l">' +
        (lock ? '' : '<div class="ln-inds" role="radiogroup" aria-label="Industry">' + IND.map(function (i) { return '<button type="button" role="radio" data-id="' + i.id + '" aria-label="' + esc(i.name) + '" title="' + esc(i.name) + '">' + icon(i.icon) + '</button>'; }).join('') + '</div><p class="ln-iname" aria-hidden="true"></p>') +
        '<p class="ln-for">For a <span class="ln-rev"><button type="button" data-d="-1" aria-label="Lower revenue">−</button><b aria-live="polite"></b><button type="button" data-d="1" aria-label="Higher revenue">+</button></span> <span class="ln-noun"></span></p>' +
        (lock ? '' : '<p class="ln-sum"></p>') +
        '<div class="ln-tog" role="group" aria-label="Compare"><button type="button" data-w="0">Today</button><button type="button" data-w="1">With SpendOS</button></div>' +
        '<div class="ln-stats">' +
          '<div><span class="micro">Addressable spend</span><b class="ln-sp"></b></div>' +
          '<div class="lk"><span class="micro">Leaking a year</span><b class="ln-lk"></b></div>' +
          '<div><span class="micro">Team headcount</span><b class="ln-pp"></b><span class="bs">People doing procurement work, in full-time roles</span></div>' +
        '</div>' +
        '<p class="ln-how">Each figure is revenue × the sector’s third-party spend share × a benchmark leak rate by spend type.</p>' +
      '</div>' +
      '<figure class="ln-r cham">' +
        '<figcaption class="ln-colh"><span></span><span class="bar"></span><span class="bs sp">Spend</span><span class="bs lv">Leaks a year</span><span></span></figcaption>' +
        '<ul class="ln-rows"></ul>' +
        '<p class="ln-hint bs">Select a category to see where it leaks and who works on it.</p>' +
      '</figure>';
    var $ = function (s) { return root.querySelector(s); };
    function ind() { return IND.filter(function (i) { return i.id === st.ind; })[0]; }
    function draw(first) {
      var I = ind(), R = STEPS[st.rev], B = R * I.spendShare, w = st.w;
      root.querySelectorAll('.ln-inds button').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.id === st.ind); });
      root.querySelectorAll('.ln-tog button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.w === w); });
      root.classList.toggle('with', !!w);
      $('.ln-rev b').textContent = '$' + R + 'B';
      $('.ln-rev [data-d="-1"]').disabled = st.rev === 0; $('.ln-rev [data-d="1"]').disabled = st.rev === STEPS.length - 1;
      $('.ln-noun').textContent = I.noun; if ($('.ln-iname')) $('.ln-iname').textContent = I.name;
      if ($('.ln-sum')) $('.ln-sum').textContent = I.summary;
      var rows = I.categories.map(function (c) { return { c: c, t: calc(c, I, B, 0), a: calc(c, I, B, 1) }; });
      var tot = rows.reduce(function (s, r) { var k = w ? r.a : r.t; return { leak: s.leak + k.leak, people: s.people + k.people }; }, { leak: 0, people: 0 });
      root.dispatchEvent(new CustomEvent('lens:change', { bubbles: true, detail: { ind: st.ind, rev: R, B: B, w: w } }));
      tween($('.ln-sp'), B, M); tween($('.ln-lk'), tot.leak, M); tween($('.ln-pp'), tot.people, function (v) { return '' + Math.round(v); });
      var mx = Math.max.apply(null, I.categories.map(function (c) { return c.spend; }));
      var ul = $('.ln-rows');
      if (first || ul.dataset.ind !== st.ind) {
        ul.dataset.ind = st.ind;
        ul.innerHTML = rows.map(function (r, i) {
          return '<li><button type="button" class="ln-row" aria-haspopup="dialog" data-i="' + i + '">' +
            '<span class="nm"><b>' + esc(r.c.name) + '</b></span>' +
            '<span class="bar"><i style="width:' + (r.c.spend / mx * 100) + '%;transition-delay:' + i * 50 + 'ms"></i></span>' +
            '<span class="sp data"></span>' +
            '<span class="lv"><b></b><span class="micro"></span></span>' +
            '<span class="go" aria-hidden="true">→</span></button></li>';
        }).join('');
      }
      ul.querySelectorAll('.ln-row').forEach(function (b, i) {
        var r = rows[i];
        tween(b.querySelector('.sp'), r.t.spend, M);
        tween(b.querySelector('.lv b'), (w ? r.a : r.t).leak, M);
        b.querySelector('.lv .micro').innerHTML = w ? '<s>' + M(r.t.leak) + '</s>' : '';
      });
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.dataset.id) { st.ind = b.dataset.id; draw(); }
      else if (b.dataset.d) { st.rev = Math.max(0, Math.min(STEPS.length - 1, st.rev + +b.dataset.d)); draw(); }
      else if (b.dataset.w != null) { st.w = +b.dataset.w; draw(); }
      else if (b.classList.contains('ln-row')) { var I = ind(); open(I.categories[+b.dataset.i], I, STEPS[st.rev] * I.spendShare, STEPS[st.rev], b); }
    });
    root.querySelector('.ln-inds') && root.querySelector('.ln-inds').addEventListener('keydown', function (e) {
      var k = e.key, d = k === 'ArrowRight' || k === 'ArrowDown' ? 1 : k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 0; if (!d) return;
      e.preventDefault(); var ix = IND.findIndex(function (i) { return i.id === st.ind; }); st.ind = IND[(ix + d + IND.length) % IND.length].id; draw();
      root.querySelector('.ln-inds [data-id="' + st.ind + '"]').focus();
    });
    draw(true);
    // bars grow in when seen
    if (!reduce && 'IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { root.classList.add('seen'); io.disconnect(); } }, { threshold: .1 }); io.observe(root); } else root.classList.add('seen');
  }

  // ---------- Pop-up ----------
  var dlg;
  function open(c, I, B, R, from) {
    if (!dlg) {
      dlg = document.createElement('div'); dlg.className = 'ln-modal'; dlg.hidden = true;
      dlg.innerHTML = '<div class="ln-scrim"></div><div class="ln-box cham" role="dialog" aria-modal="true"><button type="button" class="ln-x" aria-label="Close"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button><div class="ln-tabs" role="tablist"></div><div class="ln-pane" role="tabpanel" tabindex="0"></div><div class="ln-next"></div></div>';
      document.body.appendChild(dlg);
      dlg.addEventListener('mousedown', function (e) { if (!e.target.closest('.ln-box')) close(); });
      dlg.querySelector('.ln-x').addEventListener('click', close);
      document.addEventListener('keydown', function (e) { if (!dlg.hidden && e.key === 'Escape') close(); });
    }
    dlg._from = from; dlg._c = c; dlg._I = I; dlg._B = B;
    dlg.querySelector('.ln-box').setAttribute('aria-label', c.name);
    var tabs = ['Where it leaks', 'Who works on it', 'Where the time goes'];
    var tl = dlg.querySelector('.ln-tabs'); tl.setAttribute('aria-label', c.name);
    tl.innerHTML = tabs.map(function (t, i) { return '<button type="button" role="tab" data-t="' + i + '">' + t + '</button>'; }).join('');
    tl.onclick = function (e) { var b = e.target.closest('[data-t]'); if (b) tab(+b.dataset.t); };
    tl.onkeydown = function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; var n = (dlg._t + d + 3) % 3; tab(n); tl.children[n].focus(); };
    var page = PAGE[I.id], here = (location.pathname.split('/').pop() || '').replace('.html', '');
    var qs = 'ind=' + I.id + '&cat=' + encodeURIComponent(c.name) + '&rev=' + R;
    dlg.querySelector('.ln-next').innerHTML =
            '<div class="acts"><a class="btn btn-ink btn-s" href="contact.html?' + qs + '&topic=brief">Build my ' + esc(lcw(c.name)) + ' brief <span class="ar">→</span></a>' +
      (page && page !== here ? '<a class="link" href="' + page + '.html">' + esc(I.name) + ' page <span class="ar">→</span></a>' : '') +
      '<a class="link" href="brief.html?' + qs + '">One-page summary <span class="ar">↓</span></a>' +
      '<button type="button" class="link ln-share">Copy link to this view</button></div>';
    dlg.querySelector('.ln-share').onclick = function () {
      var u = location.origin + location.pathname + '?' + qs + '#lens', b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Link copied'; }, function () { b.textContent = u; });
    };
    dlg.hidden = false; document.documentElement.style.overflow = 'hidden';
    tab(0); dlg.querySelector('.ln-x').focus();
  }
  function close() { if (!dlg || dlg.hidden) return; dlg.hidden = true; document.documentElement.style.overflow = ''; dlg._from && dlg._from.focus(); }
  function head(I, c, title, sub) { return '<h3 class="h2">' + title + '</h3><p class="t2">' + sub + '</p>'; }
  function tab(n) {
    dlg._t = n; var c = dlg._c, I = dlg._I, B = dlg._B, h = '';
    dlg.querySelectorAll('.ln-tabs button').forEach(function (b, i) { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; });
    if (n === 0) {
      var l = leaks(c, I, B), tot = sum(l, 'today'), sp = B * c.spend / 100;
      h = head(I, c, '<span class="sig">' + M(tot) + '</span> leaks out of ' + esc(lcw(c.name)) + ' every year.', 'That is ' + (tot / sp * 100).toFixed(1) + '% of the ' + M(sp) + ' spent. Here is where it goes.') +
        '<div class="ln-leaks">' + l.map(function (k, i) {
          var back = k.today - k.after, ST = window.LEAKSTAGES, at = (window.LEAKAT || {})[k.id];
          return '<div class="lc" style="animation-delay:' + i * 60 + 'ms"><div class="lc-a"><p class="lc-h"><b class="amt">' + M(k.today) + '</b><span class="lb">' + esc(k.label) + '</span></p><p class="lc-w">' + esc(k.what) + '</p></div><div class="lc-m">' +
            '<div class="lc-bar" role="img" aria-label="' + M(back) + ' of ' + M(k.today) + ' can be won back with SpendOS"><i style="width:' + Math.round(back / k.today * 100) + '%"></i></div>' +
            '<p class="lc-leg"><span><b>' + M(back) + '</b> SpendOS can help win back</span></p></div>' +
            (window.LeakPop && window.LeakPop.has(c.name, k.id) ? '<div class="lc-go"><button type="button" class="link" data-leak="' + esc(k.id) + '">How SpendOS can help <span class="ar">→</span></button></div>' : '') + '</div>';
        }).join('') + '</div>' +
        (c.micro && c.micro.length ? '<p class="ln-cnote">This category covers ' + esc(c.micro.map(lcm).slice(0, -1).join(', ') + (c.micro.length > 1 ? ' and ' : '') + lcm(c.micro[c.micro.length - 1])) + '.</p>' : '');
    } else if (n === 1) {
      var p = people(c, I, B), t = sum(p, 'today'), a = sum(p, 'after');
      var ct = p.reduce(function (s, x) { return s + x.today * x.cost; }, 0), ca = p.reduce(function (s, x) { return s + x.after * x.cost; }, 0);
      var teams = ['Business', 'Procurement', 'Quality', 'Legal', 'Finance'].filter(function (tm) { return p.some(function (x) { return x.team === tm; }); });
      h = head(I, c, Math.round(t) + ' people’s time, ' + usd(ct) + ' a year. <span class="t3">' + Math.round(a) + ' with SpendOS.</span>', 'Who works on ' + esc(lcw(c.name)) + ' today, in full-time equivalents, and what agents take off them. Cost with SpendOS: ' + usd(ca) + '.') +
        '<div class="ln-org"><div class="own"><span class="micro">Owner</span><b class="ax-ico-p">Head of procurement</b></div><div class="teams">' + teams.map(function (tm) {
          return '<div class="tm"><span class="micro">' + tm + '</span>' + p.filter(function (x) { return x.team === tm; }).map(function (x) {
            return '<div class="rl"><b class="ax-ico-p">' + esc(x.role) + '</b><span class="ft data">' + fte(x.today) + ' <span aria-hidden="true">→</span><span class="sr">to</span> <strong>' + fte(x.after) + '</strong> FTE</span>' +
              '<span class="bs">' + Math.round(x.share * 100) + '% of the work, about ' + usd(x.cost) + ' each</span><span class="bs tk"><span class="ax-ico-a">Agents take:</span> ' + esc(lc(x.agentsTake)) + '</span></div>';
          }).join('') + '</div>';
        }).join('') + '</div></div>' +
        '<p class="bs ft-n">Full-time equivalents: the share of each person’s year spent on this category. Costs are fully loaded annual costs.</p>';
    } else {
      var r0 = calc(c, I, B, 0), r1 = calc(c, I, B, 1), S = V.stageSplit, mx = Math.max.apply(null, S[0].map(function (x) { return x * r0.cycle; }));
      h = head(I, c, Math.round(r0.cycle) + ' days from request to PO for ' + esc(lcw(c.name)) + '. <span class="t3">' + Math.round(r1.cycle) + ' with SpendOS.</span>', 'Only ' + r0.eff + '% of that time is real work today; the rest is waiting, chasing and rework. With SpendOS it is ' + r1.eff + '%.') +
        '<div class="ln-time">' + V.stages.map(function (s, i) {
          var a = S[0][i] * r0.cycle, b = S[1][i] * r1.cycle;
          return '<div class="st"><span class="nm">' + s + '</span><span class="br"><i class="t" style="width:' + (a / mx * 100) + '%"></i><i class="w" style="width:' + (b / mx * 100) + '%;animation-delay:' + i * 70 + 'ms"></i></span><span class="data v">' + a.toFixed(+(a < 10)) + ' → <b>' + b.toFixed(+(b < 10)) + '</b></span></div>';
        }).join('') + '</div>' +
        '<p class="ln-key bs"><span><i class="t"></i>Today, days</span><span><i class="w"></i>With SpendOS</span></p>';
    }
    var pane = dlg.querySelector('.ln-pane'); pane.innerHTML = h; pane.scrollTop = 0;
    pane.onclick = function (e) { var b = e.target.closest('[data-leak]'); if (!b) return; var cn = dlg._c.name; close(); window.LeakPop(cn, b.dataset.leak); };
  }

  function init() { document.querySelectorAll('[data-lens]').forEach(Lens); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.LensOpen = open;
})();
