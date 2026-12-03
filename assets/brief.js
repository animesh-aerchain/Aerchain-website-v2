/* One-page spend leak summary: brief.html?ind=<id>&rev=<$B>[&cat=<category>]. Print-ready (A4). */
(function () {
  var L = window.LENS, el = document.getElementById('sheet'); if (!L || !el) return;
  var q = new URLSearchParams(location.search), V = L.vh, Y = L.yh, CAP = L.cap || {}, X = window.LEAKX || {}, ST = window.LEAKSTAGES || [], AT = window.LEAKAT || {};
  var I = L.hh.filter(function (i) { return i.id === q.get('ind'); })[0] || L.hh[0];
  var R = +q.get('rev') || 10, B = R * I.spendShare, CAT = q.get('cat');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function M(e) { return e >= 1 ? '$' + e.toFixed(e >= 10 ? 0 : 1) + 'B' : e >= .001 ? '$' + (e * 1e3).toFixed(e * 1e3 >= 10 ? 0 : 1) + 'M' : '$' + Math.max(1, Math.round(e * 1e6)) + 'k'; }
  var cats = I.categories.map(function (c) {
    var r = B * c.spend / 100 * V.leakPct[c.group] / 100, mix = (L.xh[I.id] && L.xh[I.id][c.name]) || L.bh;
    var after = mix.reduce(function (s, m) { return s + r * m[1] * Y[m[0]].remains; }, 0);
    var fte = B * V.posPerBillion * c.pos / 100 * V.hoursPerPo[c.group] / V.hoursPerFte;
    return { c: c, spend: B * c.spend / 100, leak: r, after: after, fte: fte, mix: mix };
  });
  var tot = cats.reduce(function (s, x) { return s + x.leak; }, 0), aft = cats.reduce(function (s, x) { return s + x.after; }, 0);
  var agg = {};
  cats.forEach(function (x) { if (CAT && x.c.name !== CAT) return; x.mix.forEach(function (m) { var a = agg[m[0]] || (agg[m[0]] = { id: m[0], t: 0, a: 0 }); a.t += x.leak * m[1]; a.a += x.leak * m[1] * Y[m[0]].remains; }); });
  var top = Object.keys(agg).map(function (k) { return agg[k]; }).sort(function (a, b) { return (b.t - b.a) - (a.t - a.a); }).slice(0, 6);
  var mx = Math.max.apply(null, cats.map(function (x) { return x.leak; }));
  var qs = 'ind=' + I.id + '&rev=' + R + (CAT ? '&cat=' + encodeURIComponent(CAT) : '');
  document.title = I.name + ' spend leak summary · Aerchain';
  document.querySelectorAll('[data-ws]').forEach(function (a) { a.href = 'contact.html?topic=workshop&from=brief&' + qs; });
  var d = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  el.innerHTML =
    '<div class="hd"><img src="assets/svg/aerchain-logo.svg" alt="Aerchain"><div class="meta">Spend leak summary<br>' + esc(I.name) + ' · $' + R + 'B revenue<br>' + d + '</div></div>' +
    '<h1>Where ' + (/^[aeiou]/i.test(I.noun) ? 'an ' : 'a ') + esc(I.noun) + ' loses money, <span>and how SpendOS can help plug each leak.</span></h1>' +
    '<p class="thesis">SpendOS is the AI-native procurement platform for all spend, direct and indirect. <b>Autonomous when it can be. Human where it should be.</b></p>' +
    '<div class="kp"><div><b>' + M(B) + '</b><span>Addressable spend a year</span></div><div class="lk"><b>' + M(tot) + '</b><span>Leaking a year today</span></div><div class="ok"><b>' + M(tot - aft) + '</b><span>SpendOS can help win back a year</span></div><div><b>' + M(aft) + '</b><span>Still leaks a year with SpendOS</span></div></div>' +
    '<h2>Where it leaks, by category</h2><div class="cb">' +
    cats.slice().sort(function (a, b) { return b.leak - a.leak; }).map(function (x) {
      var w = x.leak / mx * 100, k = (x.leak - x.after) / x.leak * 100;
      return '<div class="cr' + (CAT === x.c.name ? ' on' : '') + '"><span class="cn">' + esc(x.c.name) + '<small>' + M(x.spend) + ' spend</small></span><span class="cbar"><i style="width:' + w + '%"><em style="width:' + k + '%"></em></i></span><span class="cv"><b>' + M(x.leak) + '</b> leaks · <b>' + M(x.leak - x.after) + '</b> back</span></div>';
    }).join('') + '<p class="key"><i class="a"></i>SpendOS can help win back <i class="b"></i>Still leaks</p></div>' +
    '<h2>' + (CAT ? 'The biggest leaks in ' + esc(CAT) + ', and how SpendOS can help with each leak' : 'The biggest leaks, and how SpendOS can help with each leak') + '</h2><div class="lg">' +
    top.map(function (x, i) {
      var cp = CAP[x.id] || {}, dx = X[x.id], at = AT[x.id];
      return '<div class="lv"><div class="lt"><span class="no">' + (i + 1) + '</span><b>' + esc(Y[x.id].label) + '</b><span class="amt">' + M(x.t - x.a) + '<small> back a year</small></span></div>' +
        '<p class="lw">' + esc(Y[x.id].what) + '</p>' +
        '<div class="plug"><p><b>Agents do</b>' + esc(cp.does || '') + '</p>' + (dx ? '<p><b>You decide</b>' + esc(dx[0]) + ' Each option is modeled for you.</p>' : '') + '</div></div>';
    }).join('') + '</div>' +
    '<div class="ws"><div><b>Take these numbers further in a workshop.</b><span>Aerchain’s procurement team tests this summary against your own data, with your finance team, and leaves you a plan for the first leaks to close.</span></div><a class="wsb" data-ws href="contact.html?topic=workshop&from=brief&' + qs + '">Book a workshop with Aerchain <span class="ar">→</span></a></div>' +
    '<div class="nt"><p>Addressable spend is revenue × the sector’s typical third-party spend share. Leakage applies a benchmark rate by spend type (direct 2.5%, indirect 8%, capex 5%), split by the sector’s usual mix of leaks. “Win back” applies the share of each leak SpendOS is designed to close.</p>' +
    '<p>These figures are directional estimates from a planning model built on public sector benchmarks. They are not based on your data, are not an audit, offer or guarantee of savings, and should not be relied on for financial, investment or contractual decisions. Actual results depend on your spend, contracts, data and how SpendOS is deployed. © Aerchain · aerchain.io</p></div>';
  if (q.get('print') === '1') setTimeout(function () { window.print(); }, 400);
})();
