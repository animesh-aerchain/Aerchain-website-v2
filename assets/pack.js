/* One biscuit pack, pulled apart: every input, how it is bought, and where SpendOS helps.
   Hand-drawn 3D on SVG: parts are built from extrusions and lofts, shaded per face, painter-sorted. */
(function () {
  'use strict';
  var root = document.querySelector('[data-pack]'); if (!root) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

  /* ---------- the bill of materials ---------- */
  var LANES = {
    s: { name: 'Strategic sourcing', short: 'Strategic', who: 'Your category leads decide. Agents bring the market, the should-cost and every option, modeled.' },
    t: { name: 'Tactical sourcing', short: 'Tactical', who: 'Agents write and run the RFQs on your specs. Your buyer awards.' },
    i: { name: 'Indirect buying', short: 'Indirect', who: 'Agents run it end to end, inside the limits you set.' }
  };

  /* story (left) and SpendOS flow (right) for each part. Flow: signal, agent, check, then the decision. */
  var STORY = {
    flour: { s: 'Your flour comes from mills on annual contracts, priced off the wheat index, with cover bought months ahead. The index moves every week. The contract price is set once and rarely looked at again.',
      pain: 'So when wheat falls, you keep paying last season’s flour price.',
      f: [['', 'The wheat index falls through the month'], ['Market price agent', 'Compares the index with what each mill charges you'], ['Contract analyst', 'Reads the price clause: a review is allowed'], ['Your category manager decides', 'Reopen the flour price with two mills?']] },
    oil: { s: 'Palm oil is bought in lots on a market that moves every day, with forward cover. Most teams buy on a fixed rhythm, the same week every month.',
      pain: 'So you pay for the week you always buy, not the week the price was right.',
      f: [['', 'Palm oil drops below your target price'], ['Market price agent', 'Checks your cover: five weeks left'], ['Prepared', 'The next lot, priced at today’s market'], ['Your buyer decides', 'Fix the next lot now?']] },
    sugar: { s: 'Sugar comes from refiners on benchmark-priced contracts with volume tiers. The tiers are agreed at signing. After that, volumes sit in a spreadsheet, if anywhere.',
      pain: 'So rebates you have already earned stay with the refiner.',
      f: [['', 'This year’s orders pass the second volume tier'], ['Contract analyst', 'Reads the rebate tier from the contract'], ['Obligation watcher', 'Matches it to volumes from orders and receipts'], ['Your finance team decides', 'The claim is ready. Confirm and send?']] },
    cocoa: { s: 'Cocoa and milk solids come from specialist suppliers, each approved for food safety and origin. Certificates expire on their own dates. Orders keep flowing out of habit.',
      pain: 'So material can arrive from a supplier whose approval has lapsed.',
      f: [['', 'A supplier’s food-safety certificate expires'], ['Risk watcher', 'Finds open and planned orders with that supplier'], ['Performance agent', 'Holds new orders and pulls the audit history'], ['Your quality team decides', 'Reinstate the supplier, or move the volume?']] },
    bake: { s: 'Co-packers bake and pack for you on multi-year agreements, paid a fee for every tonne. When the agreement comes up for renewal, last term’s fee is the starting point.',
      pain: 'So the fee rolls over and nobody asks what it should cost.',
      f: [['', 'A co-packer agreement comes up for renewal'], ['Should-cost agent', 'Models the fee from flour, energy, labor and line speed'], ['Compared', 'Should-cost against the fee per tonne you pay'], ['Your category lead decides', 'Negotiate, with the model in hand']] },
    tray: { s: 'Trays are bought by spec through RFQs. Each pack size and each site tends to get its own, slightly different spec, sourced on its own.',
      pain: 'So the volume is split, and no supplier gives you its best price.',
      f: [['', 'Twelve tray specs across four sites'], ['Spend analyst', 'Finds specs that differ by less than a millimeter'], ['Proposed', 'A standard set of three, with the volume pooled'], ['Your R&D and packaging teams decide', 'Agree which specs to standardize']] },
    film: { s: 'Printed film is sourced by spec from converters and re-run whenever the artwork changes. Brand plans the artwork. Supply holds the stock. They rarely look at the same calendar.',
      pain: 'So every redesign leaves old film on the shelf, to be written off.',
      f: [['', 'New artwork is approved for a pack'], ['Risk watcher', 'Finds old film in stock and on order'], ['Proposed', 'A cut-over date that uses the old film up'], ['Your brand and supply teams decide', 'Agree the cut-over date']] },
    carton: { s: 'Shipper cartons are bought region by region from box makers, priced off the cost of board. Each plant negotiates its own price.',
      pain: 'So the same carton costs something different in every plant.',
      f: [['', 'Board prices move'], ['Market price agent', 'Puts every site’s carton price on one record'], ['Spend analyst', 'Finds the same carton at different prices'], ['Your category lead decides', 'Choose one price for all sites']] },
    plant: { s: 'Plant spares, services and utilities arrive as thousands of small orders. When a line stops, nobody waits for a contract.',
      pain: 'So urgent spares are bought at list price, outside contracts.',
      f: [['', '“Bearing for line 3, needed today”'], ['Intake agent', 'Matches it to the catalog item'], ['Router', 'Calls it off the rate contract'], ['', 'Ordered at the contract price. No buyer needed.', 1]] },
    pos: { s: 'Shelf displays are ordered by each brand and regional team, in small lots. Every region finds its own printer.',
      pain: 'So the same display is bought many times over, at local prices.',
      f: [['', 'Five regions order displays for one launch'], ['Consolidator', 'Pools them into one demand'], ['Called off', 'Against the group contract'], ['', 'One order, one price. No buyer needed.', 1]] },
    truck: { s: 'Freight runs on contracted lanes with carriers, topped up with spot trucks in peak season. Spot loads get booked by phone, in a hurry.',
      pain: 'So in peak season, spot rates end up setting your freight price.',
      f: [['', 'A load needs a truck tomorrow'], ['Sourcing agents', 'Offer it to your contracted lanes first'], ['Spot bid', 'A minutes-long bid among approved carriers'], ['', 'Booked. No buyer needed.', 1]] }
  };
  var PARTS = [
    { id: 'flour', lane: 's', share: 18, name: 'Wheat flour', label: 'Wheat flour',
      bought: 'Annual contracts with mills, priced off the wheat index, with cover bought months ahead.',
      leak: 'When wheat falls, the flour price often stays where it was.',
      help: 'Brings the published index into every price comparison and flags each price that should have moved with it.',
      agents: ['Market price agent', 'Contract analyst'], who: 'The category manager decides whether to reopen the price.' },
    { id: 'oil', lane: 's', share: 12, name: 'Palm oil', label: 'Palm oil',
      bought: 'Bought in lots on a fast-moving market, with forward cover.',
      leak: 'Buys timed by habit, not by the market, so you pay for the wrong week.',
      help: 'An agent watches commodity prices and how much you have already bought ahead, and prepares the buy when prices move.',
      agents: ['Market price agent'], who: 'The buyer decides when to fix, on evidence.' },
    { id: 'sugar', lane: 's', share: 8, name: 'Sugar', label: 'Sugar',
      bought: 'Contracts with refiners, priced on a published benchmark, with volume tiers.',
      leak: 'Volume rebates and credits agreed in the contract, then never claimed.',
      help: 'Reads rebate tiers and credits from the contract, tracks volumes from orders and receipts, and raises the claim at each threshold.',
      agents: ['Contract analyst', 'Obligation watcher'], who: 'Finance confirms the claim.' },
    { id: 'cocoa', lane: 's', share: 7, name: 'Cocoa and milk solids', label: 'Cocoa and milk',
      bought: 'Specialist suppliers, each approved for food safety and origin.',
      leak: 'Orders keep going to suppliers whose certificates have lapsed.',
      help: 'Tracks certificates, audits and deviations per supplier and blocks orders to anyone out of date.',
      agents: ['Risk watcher', 'Performance agent'], who: 'Quality decides on reinstatement.' },
    { id: 'bake', lane: 's', share: 14, name: 'Baking and packing at a co-packer', label: 'Co-packer',
      bought: 'Multi-year agreements with a fee for every tonne baked and packed.',
      leak: 'Conversion fees renewed without anyone checking what they should cost.',
      help: 'Benchmarks co-packer and contract manufacturing fees against should-cost before each renewal.',
      agents: ['Should-cost agent'], who: 'The category lead negotiates with the model in hand.' },
    { id: 'tray', lane: 't', share: 3, name: 'Biscuit tray', label: 'Biscuit tray',
      bought: 'RFQs by spec, often a slightly different spec for each pack size and site.',
      leak: 'Near-identical specs split the volume, so no supplier gives its best price.',
      help: 'Clusters near-identical specs across SKUs and sites and proposes a standard set.',
      agents: ['Spend analyst'], who: 'R&D and packaging decide what to standardize.' },
    { id: 'film', lane: 't', share: 6, name: 'Printed wrapper film', label: 'Wrapper film',
      bought: 'Spec-based RFQs with converters, re-run whenever the artwork changes.',
      leak: 'Artwork changes leave old film on the shelf, to be written off.',
      help: 'Flags stock on hand before an artwork or spec change, and times the change to run it down.',
      agents: ['Risk watcher'], who: 'Brand and supply decide the cut-over date.' },
    { id: 'carton', lane: 't', share: 4, name: 'Shipper carton', label: 'Shipper carton',
      bought: 'Regional RFQs with box makers, priced off the cost of board.',
      leak: 'The same carton bought at different prices in different plants.',
      help: 'Puts every site’s price for the same item on one record and routes the gaps to the category lead.',
      agents: ['Market price agent', 'Spend analyst'], who: 'The category lead chooses one price for all sites.' },
    { id: 'plant', lane: 'i', share: 10, name: 'Plant spares and energy', label: 'Plant spares',
      bought: 'Thousands of small orders for spares, services and utilities.',
      leak: 'Urgent spares bought at list price, outside contracts.',
      help: 'Puts repeat MRO items in catalogs and on rate contracts, so a request becomes a call-off, not a search.',
      agents: ['Intake agent', 'Router'], who: 'Nobody, inside catalog and contract.' },
    { id: 'pos', lane: 'i', share: 8, name: 'Shelf displays and point of sale', label: 'Shelf displays',
      bought: 'Small orders placed by each brand and regional team.',
      leak: 'Every region buys its own displays, at local prices.',
      help: 'Pools small orders from every site into one demand, called off against group contracts.',
      agents: ['Consolidator'], who: 'Nobody, inside contract.' },
    { id: 'truck', lane: 'i', share: 10, name: 'Freight to distributors', label: 'Freight',
      bought: 'Contracted lanes with carriers, plus spot trucks when the peaks hit.',
      leak: 'Spot loads in peak season end up setting your freight price.',
      help: 'Books contracted lanes first, and runs a minutes-long bid among approved carriers when a spot load is needed.',
      agents: ['Sourcing agents'], who: 'Nobody, for loads under your limit.' }
  ];
  var ROW2 = { plant: 1, pos: 1, truck: 1 };
  var S = { sel: 'flour', lane: null, k: 0 };

  /* ---------- view, light and shading ---------- */
  var PI = Math.PI, TAU = PI * 2, A = 30 * PI / 180, E = 20 * PI / 180;
  var VR = [Math.cos(A), 0, -Math.sin(A)], VU = [-Math.sin(A) * Math.sin(E), Math.cos(E), -Math.cos(A) * Math.sin(E)], VF = [Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)];
  var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  var unit = function (v) { var n = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / n, v[1] / n, v[2] / n]; };
  var LIGHT = unit([-.3, .85, .45]), HALF = unit([LIGHT[0] + VF[0], LIGHT[1] + VF[1], LIGHT[2] + VF[2]]);
  var proj = function (p) { return [dot(p, VR), -dot(p, VU), dot(p, VF)]; };
  var ENV = [[-1, 170], [-.42, 112], [-.08, 70], [.1, 140], [.44, 214], [.78, 250], [1, 236]];
  function env(y) { for (var i = 1; i < ENV.length; i++) if (y <= ENV[i][0]) { var a = ENV[i - 1], b = ENV[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); } return 236; }
  function rgb(c) { return 'rgb(' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))); }).join(',') + ')'; }
  function shade(m, n, extra) {
    var ry = 2 * dot(n, VF) * n[1] - VF[1], diff = Math.max(0, dot(n, LIGHT)), sp = Math.pow(Math.max(0, dot(n, HALF)), m.gloss) * m.spec, e = env(ry);
    return rgb(m.base.map(function (c, i) { return c * (.42 + .7 * diff) * (1 - m.env) + e * m.env * m.tint[i] + sp + (extra || 0); }));
  }
  function mat(base, tint, envv, spec, gloss) { return { base: base, tint: tint || [1, 1, 1], env: envv, spec: spec, gloss: gloss }; }
  var KRAFT = mat([192, 154, 106], [1.05, .97, .84], .1, 12, 5), SACK = mat([228, 224, 212], [1, 1, .97], .1, 14, 5),
    DRUM = mat([66, 84, 104], [.9, 1, 1.12], .36, 90, 22), STEEL = mat([166, 170, 176], [.99, 1, 1.03], .6, 100, 26),
    TIN = mat([98, 62, 40], [1.08, .94, .82], .22, 60, 18), CREAM = mat([226, 212, 184], [1.02, 1, .94], .15, 30, 10),
    BISC = mat([212, 154, 80], [1.08, .95, .72], .05, 16, 5), TRAY = mat([226, 228, 224], [1, 1, 1.02], .32, 70, 20),
    FILM = mat([48, 46, 44], [1, 1, 1], .34, 110, 30), BOARD = mat([186, 147, 98], [1.04, .97, .85], .07, 10, 5),
    WHITE = mat([234, 233, 228], [1, 1, 1], .3, 50, 16), INK = mat([50, 50, 48], [1, 1, 1], .3, 60, 18),
    RUB = mat([36, 35, 33], [1, 1, 1], .1, 40, 14), GLASS = mat([60, 72, 84], [.9, 1, 1.1], .6, 120, 34),
    LIT = mat([240, 96, 18], [1.22, .52, .14], .3, 80, 20);

  /* ---------- the geometry kit ---------- */
  function builder(lit) {
    var items = [];
    var M = function (m) { return lit && m !== GLASS && m !== RUB ? LIT : m; };
    var D = function (q) { return 'M' + q.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); };
    function newell(p) { var n = [0, 0, 0]; for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); } return unit(n); }
    function face(pts, m, o) {
      o = o || {}; var n = o.n || newell(pts);
      if (dot(n, VF) <= 0.0001) { if (!o.two) return; n = [-n[0], -n[1], -n[2]]; }
      var q = pts.map(proj), z = 0; q.forEach(function (p) { z += p[2]; });
      items.push({ z: z / q.length + (o.bias || 0), d: D(q) + 'Z', fill: o.fill || shade(M(m), n, o.extra), edge: o.edge, pts: q });
    }
    function flat(pts, fill, bias) { var q = pts.map(proj), z = 0; q.forEach(function (p) { z += p[2]; }); items.push({ z: z / q.length + (bias || 1), d: D(q) + 'Z', fill: fill, pts: q }); }
    function seg(a, b, stroke, w, bias) { var p = proj(a), q = proj(b); items.push({ z: (p[2] + q[2]) / 2 + (bias || 1.2), d: D([p, q]), stroke: stroke || 'rgba(22,19,14,.45)', w: w || .9, pts: [p, q] }); }
    var MAP = { y: function (u, v, w) { return [u, w, v]; }, x: function (u, v, w) { return [w, u, v]; }, z: function (u, v, w) { return [u, v, w]; } };
    function area(p) { var s = 0; for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; }
    /* a 2D outline pushed along one axis */
    function extrude(poly, a0, a1, axis, m, o) {
      o = o || {}; var f = MAP[axis], ccw = area(poly) > 0 ? 1 : -1;
      for (var i = 0; i < poly.length; i++) {
        var a = poly[i], b = poly[(i + 1) % poly.length], du = b[0] - a[0], dv = b[1] - a[1];
        var n = unit(f(dv * ccw, -du * ccw, 0));
        face([f(a[0], a[1], a0), f(b[0], b[1], a0), f(b[0], b[1], a1), f(a[0], a[1], a1)], m, { n: n, edge: o.edge && o.sideEdge !== false, bias: o.bias });
      }
      face(poly.map(function (p) { return f(p[0], p[1], a1); }), m, { n: f(0, 0, 1), edge: o.edge || o.capEdge, bias: (o.bias || 0) + .3 });
      face(poly.map(function (p) { return f(p[0], p[1], a0); }), m, { n: f(0, 0, -1), edge: o.edge || o.capEdge, bias: (o.bias || 0) + .3 });
    }
    /* rings of points joined into a skin */
    function loft(rings, m, o) {
      o = o || {}; var all = [0, 0, 0], cnt = 0, C = rings.map(function (r) { var c = [0, 0, 0]; r.forEach(function (p) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; all[0] += p[0]; all[1] += p[1]; all[2] += p[2]; cnt++; }); return [c[0] / r.length, c[1] / r.length, c[2] / r.length]; });
      all = [all[0] / cnt, all[1] / cnt, all[2] / cnt];
      for (var j = 0; j < rings.length - 1; j++) {
        var r0 = rings[j], r1 = rings[j + 1], ax = [(C[j][0] + C[j + 1][0]) / 2, (C[j][1] + C[j + 1][1]) / 2, (C[j][2] + C[j + 1][2]) / 2];
        for (var i = 0; i < r0.length; i++) {
          var q = [r0[i], r0[(i + 1) % r0.length], r1[(i + 1) % r1.length], r1[i]], n = newell(q);
          var c = [(q[0][0] + q[2][0]) / 2 - ax[0], (q[0][1] + q[2][1]) / 2 - ax[1], (q[0][2] + q[2][2]) / 2 - ax[2]];
          if (dot(n, c) < 0) n = [-n[0], -n[1], -n[2]];
          face(q, m, { n: n });
        }
      }
      [0, rings.length - 1].forEach(function (j) { var n = newell(rings[j]), c = [C[j][0] - all[0], C[j][1] - all[1], C[j][2] - all[2]]; if (dot(n, c) < 0) n = [-n[0], -n[1], -n[2]]; face(rings[j], m, { n: n, bias: .3 }); });
    }
    function box(x0, x1, y0, y1, z0, z1, m, o) { extrude([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, 'y', m, Object.assign({ edge: true }, o || {})); }
    return { items: items, face: face, flat: flat, seg: seg, extrude: extrude, loft: loft, box: box, shade: function (m, n) { return shade(M(m), n); } };
  }
  function circle(r, n, cx, cy, ph) { var p = []; for (var i = 0; i < n; i++) { var t = (ph || 0) + i / n * TAU; p.push([(cx || 0) + r * Math.cos(t), (cy || 0) + r * Math.sin(t)]); } return p; }
  function se(a, b, n, N, mapf) { var p = []; for (var i = 0; i < N; i++) { var t = i / N * TAU, c = Math.cos(t), s = Math.sin(t); p.push(mapf(a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n))); } return p; }
  function gear(teeth, ro, rr, cx, cy, ph) { var p = [], n = teeth; for (var i = 0; i < n; i++) { var t = (ph || 0) + i / n * TAU, w = TAU / n; [[0, rr], [.18, ro], [.48, ro], [.66, rr]].forEach(function (k) { p.push([cx + k[1] * Math.cos(t + k[0] * w), cy + k[1] * Math.sin(t + k[0] * w)]); }); } return p; }
  function textLines(b, x0, y, z, w, n, gap, col) { for (var i = 0; i < n; i++) b.seg([x0, y - i * gap, z], [x0 + w * (i === n - 1 ? .6 : 1), y - i * gap, z], col || 'rgba(40,38,34,.55)', 1.6, 2); }

  function sack(b, m, w, d, h, panel) {
    var N = 44, ring = function (y, a, c) { return se(a, c, 4.2, N, function (u, v) { return [u, y, v]; }); };
    b.loft([ring(0, w * .44, d * .4), ring(8, w * .5, d * .5), ring(h * .78, w * .49, d * .49), ring(h * .93, w * .45, d * .24), ring(h, w * .43, d * .04)], m);
    for (var x = -w * .4; x <= w * .4; x += 7) b.seg([x, h - .5, -1], [x + 3.5, h - .5, 1], 'rgba(40,30,20,.45)', 1, 3);
    var z = d * .5 + .8;
    b.flat([[-w * .32, h * .3, z], [w * .32, h * .3, z], [w * .32, h * .66, z], [-w * .32, h * .66, z]], panel, 1.5);
    textLines(b, -w * .24, h * .58, z + .2, w * .48, 3, 8);
  }
  var MAKE = {
    flour: function (b) { sack(b, KRAFT, 112, 72, 152, 'rgb(240,234,220)'); },
    sugar: function (b) { sack(b, SACK, 102, 66, 132, 'rgb(64,64,62)'); textLines(b, -24, 70, 34.4, 48, 2, 8, 'rgba(240,238,230,.8)'); },
    oil: function (b) {
      b.extrude(circle(54, 52), 0, 150, 'y', DRUM, { capEdge: true });
      [48, 102].forEach(function (y) { b.extrude(circle(56.5, 52), y, y + 5, 'y', DRUM, { bias: .4 }); });
      b.extrude(circle(7, 18, 26, -12), 150, 156, 'y', STEEL, { capEdge: true, bias: 1 });
      var r = circle(48, 40); for (var i = 0; i < r.length; i++) { var a = r[i], c = r[(i + 1) % r.length]; b.seg([a[0], 150.3, a[1]], [c[0], 150.3, c[1]], 'rgba(255,255,255,.28)', 1, .6); }
    },
    cocoa: function (b) {
      b.extrude(circle(40, 48), 0, 86, 'y', TIN, { capEdge: true });
      b.extrude(circle(40.7, 48), 28, 60, 'y', CREAM, { bias: .5 });
      b.extrude(circle(42.5, 48), 86, 98, 'y', STEEL, { capEdge: true });
    },
    bake: function (b) {
      var sc = []; for (var i = 0; i < 132; i++) { var t = i / 132 * TAU, r = 56 + 2.3 * Math.cos(22 * t); sc.push([r * Math.cos(t), r * Math.sin(t)]); }
      [[0, 0, 0], [13, 12, .35], [26, -6, .7]].forEach(function (L, k) {
        var rot = sc.map(function (p) { var c = Math.cos(L[2]), s = Math.sin(L[2]); return [p[0] * c - p[1] * s + L[1], p[0] * s + p[1] * c + (k - 1) * 3]; });
        b.extrude(rot, L[0], L[0] + 11, 'y', BISC, { bias: k * 40 });
      });
      var top = 37.3, dots = [[0, 0]].concat(circle(24, 6, 0, 0, .3), circle(42, 10, 0, 0, .1));
      dots.forEach(function (d) { b.flat(circle(2.6, 10, d[0] - 6, d[1] + 3).map(function (p) { return [p[0], top, p[1]]; }), 'rgb(150,98,44)', 82); });
      var rr = circle(50, 60, -6, 3); for (var j = 0; j < rr.length; j++) { var a = rr[j], c = rr[(j + 1) % rr.length]; b.seg([a[0], top, a[1]], [c[0], top, c[1]], 'rgba(130,84,34,.35)', 1, 81); }
    },
    tray: function (b) {
      var X0 = -100, X1 = 100, H = 30, Z0 = -38, Z1 = 38;
      b.face([[X0, 3, Z0], [X1, 3, Z0], [X1, 3, Z1], [X0, 3, Z1]], TRAY, { n: [0, 1, 0], bias: -40 });
      b.face([[X0, 0, Z0], [X1, 0, Z0], [X1, H, Z0], [X0, H, Z0]], TRAY, { two: true, bias: -30, extra: -18 });
      b.face([[X0, 0, Z0], [X0, 0, Z1], [X0, H, Z1], [X0, H, Z0]], TRAY, { two: true, bias: -30, extra: -10 });
      for (var k = 0; k < 8; k++) {
        var x = -84 + k * 24;
        b.extrude(circle(28, 40), x - 4.5, x + 4.5, 'x', BISC, { bias: 0 });
        var cx = x + 4.6, rr = circle(20, 28); for (var j = 0; j < rr.length; j++) { var a = rr[j], c = rr[(j + 1) % rr.length]; b.seg([cx, 31 + a[0], a[1]], [cx, 31 + c[0], c[1]], 'rgba(130,84,34,.32)', .9, .5); }
      }
      for (var s = 0; s < 8; s++) { var xa = X0 + s * 25, xb = xa + 25; b.face([[xa, 0, Z1], [xb, 0, Z1], [xb, H, Z1], [xa, H, Z1]], TRAY, { n: [0, 0, 1], bias: 9, extra: 4 }); b.seg([xa, H, Z1 + .1], [xb, H, Z1 + .1], 'rgba(255,255,255,.7)', 1.4, 12); }
      b.face([[X1, 0, Z0], [X1, 0, Z1], [X1, H, Z1], [X1, H, Z0]], TRAY, { n: [1, 0, 0], bias: 60, extra: -6 });
      b.seg([X0, H, Z0], [X1, H, Z0], 'rgba(22,19,14,.25)', .9, -29); b.seg([X0, H, Z0], [X0, H, Z1], 'rgba(22,19,14,.25)', .9, -29);
      b.seg([X1, H, Z0], [X1, H, Z1], 'rgba(22,19,14,.3)', .9, 61); b.seg([X1, 0, Z1], [X1, H, Z1], 'rgba(22,19,14,.3)', .9, 61);
    },
    film: function (b) {
      var yc = 28, N = 40, ring = function (x, a, c, n) { return se(c, a, n || 3, N, function (u, v) { return [x, yc + v, u]; }); };
      b.loft([ring(-112, 20, 1.2, 2), ring(-100, 24, 24), ring(-86, 28, 40), ring(86, 28, 40), ring(100, 24, 24), ring(112, 20, 1.2, 2)], FILM);
      [-1, 1].forEach(function (sx) {
        var x0 = sx * 112, x1 = sx * 124;
        b.face([[x0, yc - 20, 0], [x1, yc - 21, 0], [x1, yc + 21, 0], [x0, yc + 20, 0]], FILM, { two: true, bias: sx * 30, extra: 18 });
        for (var y = yc - 19; y < yc + 20; y += 3.5) b.seg([x0 + sx * 1, y, .3], [x1 - sx * .5, y, .3], 'rgba(255,255,255,.22)', .8, sx * 30 + 1);
      });
      var z = 40.7;
      b.flat([[-64, yc - 17, z], [64, yc - 17, z], [64, yc + 17, z], [-64, yc + 17, z]], 'rgb(238,234,224)', 40);
      b.flat(circle(12, 28, -46, yc).map(function (p) { return [p[0], p[1], z + .2]; }), 'rgb(212,154,80)', 41);
      b.flat(circle(12, 28, -30, yc).map(function (p) { return [p[0], p[1], z + .3]; }), 'rgb(198,140,70)', 42);
      for (var i = 0; i < 3; i++) b.seg([-10, yc + 8 - i * 8, z + .3], [i === 2 ? 22 : 52, yc + 8 - i * 8, z + .3], 'rgba(40,38,34,.6)', 1.8, 43);
      b.seg([-86, yc + 27.5, 4], [86, yc + 27.5, 4], 'rgba(255,255,255,.4)', 1.6, 6);
    },
    carton: function (b) {
      b.box(-100, 100, 0, 124, -76, 76, BOARD);
      var t = 124.4;
      b.flat([[-100, t, -13], [100, t, -13], [100, t, 13], [-100, t, 13]], 'rgba(214,186,140,.92)', 2);
      b.seg([-100, t, 0], [100, t, 0], 'rgba(90,60,30,.25)', .8, 3);
      [-1, 1].forEach(function (k) { b.seg([-100, t, k * 76], [100, t, k * 76], 'rgba(90,60,30,.25)', .8, 3); });
      b.flat(se(26, 7, 4, 24, function (u, v) { return [100.6, 96 + v, u]; }), 'rgb(58,42,26)', 2);
      var z = 76.6;
      b.flat([[-70, 30, z], [-10, 30, z], [-10, 76, z], [-70, 76, z]], 'rgba(60,44,28,.0)', 2);
      [[-70, 30, -10, 30], [-10, 30, -10, 76], [-10, 76, -70, 76], [-70, 76, -70, 30]].forEach(function (s) { b.seg([s[0], s[1], z], [s[2], s[3], z], 'rgba(60,44,28,.55)', 1.4, 3); });
      textLines(b, -62, 64, z, 44, 3, 9, 'rgba(60,44,28,.5)');
      [[30, 50], [52, 50]].forEach(function (a) { b.seg([a[0], a[1], z], [a[0], a[1] + 30, z], 'rgba(60,44,28,.6)', 2, 3); b.seg([a[0] - 6, a[1] + 22, z], [a[0], a[1] + 30, z], 'rgba(60,44,28,.6)', 2, 3); b.seg([a[0] + 6, a[1] + 22, z], [a[0], a[1] + 30, z], 'rgba(60,44,28,.6)', 2, 3); });
      b.seg([30, 44, z], [52, 44, z], 'rgba(60,44,28,.6)', 2, 3);
    },
    truck: function (b) {
      b.box(-150, 150, 14, 24, -36, 36, RUB);
      b.box(-150, 72, 24, 128, -44, 44, WHITE);
      b.box(78, 150, 24, 108, -42, 42, INK);
      b.face([[150.4, 68, -36], [150.4, 68, 36], [150.4, 100, 34], [150.4, 100, -34]], GLASS, { n: [1, 0, 0], bias: 2 });
      b.face([[94, 70, 42.4], [134, 70, 42.4], [134, 98, 42.4], [94, 98, 42.4]], GLASS, { n: [0, 0, 1], bias: 2 });
      b.seg([-146, 40, 44.3], [68, 40, 44.3], 'rgba(40,40,38,.5)', 2.2, 2);
      textLines(b, -130, 100, 44.4, 80, 2, 10, 'rgba(40,40,38,.45)');
      [[-118, 1], [-82, 1], [112, 1]].forEach(function (w) {
        [[30, 46], [-46, -30]].forEach(function (z) {
          b.extrude(circle(18, 30, w[0], 18), z[0], z[1], 'z', RUB, { bias: 2 });
          if (z[0] > 0) b.flat(circle(8, 20, w[0], 18).map(function (p) { return [p[0], p[1], 46.4]; }), 'rgb(170,172,176)', 6);
        });
      });
    },
    pos: function (b) {
      b.box(-54, 54, 0, 12, -30, 30, INK);
      b.box(-50, 50, 12, 172, -30, -26, INK, { bias: -20 });
      [58, 102, 146].forEach(function (y) {
        b.box(-48, 48, y - 46, y - 42, -26, 28, WHITE, { bias: y / 10 });
        [-30, 0, 30].forEach(function (x, i) { b.box(x - 12, x + 12, y - 42, y - 22, -16, 14, FILM, { bias: y / 10 + 1 }); b.flat([[x - 8, y - 32, 14.4], [x + 8, y - 32, 14.4], [x + 8, y - 26, 14.4], [x - 8, y - 26, 14.4]], 'rgb(230,226,214)', y / 10 + 6); });
      });
      b.box(-54, -50, 12, 172, -30, 30, INK, { bias: 30 });
      b.box(50, 54, 12, 172, -30, 30, INK, { bias: 30 });
      b.box(-60, 60, 176, 214, -4, 4, WHITE, { bias: 30 });
      b.flat(circle(11, 24, -36, 195).map(function (p) { return [p[0], p[1], 4.5]; }), 'rgb(212,154,80)', 32);
      textLines(b, -18, 202, 4.6, 64, 2, 10, 'rgba(40,38,34,.6)');
    },
    plant: function (b) {
      b.box(-86, 150, 0, 16, -14, 40, INK);
      b.box(-20, 20, 16, 40, 0, 26, INK, { bias: -6 });
      b.extrude(gear(14, 66, 55, 0, 104), 0, 26, 'z', STEEL, { capEdge: true });
      b.flat(circle(22, 32, 0, 104).map(function (p) { return [p[0], p[1], 26.3]; }), b.shade(INK, [0, 0, 1]), 2);
      b.flat(circle(9, 20, 0, 104).map(function (p) { return [p[0], p[1], 26.5]; }), 'rgb(180,183,188)', 3);
      b.box(84, 116, 16, 44, 4, 24, INK, { bias: -6 });
      b.extrude(gear(9, 40, 32, 100, 80, .17), 4, 24, 'z', STEEL, { capEdge: true, bias: 3 });
      b.flat(circle(12, 24, 100, 80).map(function (p) { return [p[0], p[1], 24.3]; }), b.shade(INK, [0, 0, 1]), 6);
    }
  };
  var cache = {};
  function part(id, lit) {
    var key = id + (lit ? 1 : 0); if (cache[key]) return cache[key];
    var b = builder(lit); MAKE[id](b);
    var it = b.items.sort(function (a, c) { return a.z - c.z; });
    var html = it.map(function (o) { return o.fill ? '<path d="' + o.d + '" fill="' + o.fill + '"' + (o.edge ? ' stroke="rgba(22,19,14,.32)" stroke-width=".8"' : ' stroke="' + o.fill + '" stroke-width=".6"') + ' stroke-linejoin="round"/>' : '<path d="' + o.d + '" fill="none" stroke="' + o.stroke + '" stroke-width="' + o.w + '" stroke-linecap="round"/>'; }).join('');
    var xs = [], ys = []; it.forEach(function (o) { o.pts.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
    return (cache[key] = { html: html, bb: [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys)] });
  }

  /* ---------- where each part sits ---------- */
  /* screen layout: rows of parts on a gently falling center line */
  var isPhone = function () { return innerWidth <= 640; };
  var SLOPE = .06;
  var ROWS = function () { return isPhone() ? [['flour', 'oil', 'sugar', 'cocoa', 'bake'], ['tray', 'film', 'carton'], ['plant', 'pos', 'truck']] : [['flour', 'oil', 'sugar', 'cocoa', 'bake', 'tray', 'film', 'carton'], ['plant', 'pos', 'truck']]; };
  var LAYOUT = null;
  function layout() {
    var phone = isPhone(), rows = ROWS(), out = {}, rowY = phone ? [0, 270, 560] : [0, 500], gaps = phone ? [44, 70, 90] : [50, 230];
    var widths = rows.map(function (r, ri) { return r.reduce(function (t, id) { var bb = part(id, false).bb; return t + (bb[2] - bb[0]); }, 0) + gaps[ri] * (r.length - 1); });
    var W = Math.max.apply(0, widths);
    rows.forEach(function (r, ri) {
      var cur = (W - widths[ri]) / 2 - W / 2;
      r.forEach(function (id) { var bb = part(id, false).bb, tx = cur - bb[0]; out[id] = [tx, rowY[ri] + SLOPE * tx, ri, rows.length]; cur += (bb[2] - bb[0]) + gaps[ri]; });
    });
    out._rows = rows.map(function (r, ri) { return rowY[ri]; }); out._W = W;
    return out;
  }
  var spot = function () { return LAYOUT || (LAYOUT = layout()); };
  var HOME = function () { var c = spot().carton; return [c[0] + 20, c[1] - 30]; };
  var ORDER = PARTS.map(function (p) { return p.id; });
  function delay(id) { if (id === 'carton') return 0; var i = ORDER.indexOf(id); return ROW2[id] ? .32 + (i - 8) * .06 : .04 + (7 - i) * .05; }
  var ease = function (u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  function placeOf(id, k) {
    var w = spot()[id], h = HOME(), d = delay(id), u = id === 'carton' ? 1 : ease(Math.max(0, Math.min(1, (k - d) / .55)));
    if (id === 'carton') return { x: w[0], y: w[1], s: 1, o: 1, u: 1 };
    if (ROW2[id]) return { x: w[0], y: w[1], s: .7 + .3 * u, o: u, u: u };
    return { x: h[0] + (w[0] - h[0]) * u, y: h[1] + (w[1] - h[1]) * u, s: .22 + .78 * u, o: Math.min(1, u * 2.2), u: u };
  }

  /* ---------- drawing ---------- */
  var svg = $('#pk-svg'), geo = null;
  function draw() {
    var phone = isPhone(), w = svg.clientWidth || 1200, h = svg.clientHeight || 460, scale = phone ? .34 : .62, box, lab;
    var parts = PARTS.map(function (p) { var lit = S.sel === p.id; return Object.assign({ p: p, lit: lit }, part(p.id, lit)); });
    for (var pass = 0; pass < 3; pass++) {
      var px = function (v) { return v / scale; };
      box = [Infinity, Infinity, -Infinity, -Infinity];
      var grow = function (a, b, c, d) { box = [Math.min(box[0], a), Math.min(box[1], b), Math.max(box[2], c), Math.max(box[3], d)]; };
      lab = parts.map(function (q, i) {
        var at = spot()[q.p.id], o = [at[0], at[1]], bb = q.bb, below = at[2] === at[3] - 1 || (!phone && at[2] === 0 && ROWS()[0].indexOf(q.p.id) % 2 === 1);
        var cx = (bb[0] + bb[2]) / 2 + o[0], edge = (below ? bb[3] : bb[1]) + o[1];
        var ti = ROWS()[at[2]].indexOf(q.p.id), deep = !phone && (at[2] === 0 ? ti % 4 >= 2 : ti % 2 === 1), end = edge + (below ? 1 : -1) * px(phone ? 16 : (deep ? 66 : 24));
        var half = px(phone ? 13 : Math.max(q.p.label.length * 4.3 + 22, 92));
        grow(bb[0] + o[0], bb[1] + o[1], bb[2] + o[0], bb[3] + o[1]);
        grow(cx - half, below ? edge : end - px(phone ? 26 : 46), cx + half, below ? end + px(phone ? 26 : 46) : edge);
        return { cx: cx, edge: edge, end: end, below: below };
      });
      box = [box[0] - px(8), box[1] - px(6), box[2] + px(8), box[3] + px(10)];
      scale = Math.min(w / (box[2] - box[0]), h / (box[3] - box[1]));
    }
    geo = { scale: scale, box: box };
    var P = function (v) { return (v / scale).toFixed(1); };
    var axis = function (y) { var x0 = box[0] - 50, x1 = box[2] + 50; return '<line x1="' + x0 + '" y1="' + (y + SLOPE * x0) + '" x2="' + x1 + '" y2="' + (y + SLOPE * x1) + '" stroke="#AFADA7" stroke-width="1" stroke-dasharray="14 4 2 4" vector-effect="non-scaling-stroke"/>'; };
    var labels = parts.map(function (q, i) {
      var t = lab[i], p = q.p, r = +P(10.5), cy = t.end + (t.below ? r : -r), L = LANES[p.lane];
      var balloon = function (x) { return '<circle class="balloon" cx="' + x + '" cy="' + cy + '" r="' + r + '"/><text class="num" style="font-size:' + P(12) + 'px" x="' + x + '" y="' + (cy + +P(4)) + '" text-anchor="middle">' + (i + 1) + '</text>'; };
      var nameW = p.label.length * 7.6 + 30;
      var body = phone ? balloon(t.cx) : '<g transform="translate(' + (-P(nameW / 2 - 10.5)) + ' 0)">' + balloon(t.cx) + '</g>' +
        '<text class="n" style="font-size:' + P(14.5) + 'px" x="' + (t.cx + +P(12)) + '" y="' + (cy + +P(5)) + '" text-anchor="middle">' + esc(p.label) + '</text>';
      return '<g class="label' + (q.lit ? ' on' : '') + '" data-part="' + p.id + '" data-lane="' + p.lane + '"><line x1="' + t.cx + '" y1="' + t.edge + '" x2="' + t.cx + '" y2="' + t.end + '" stroke="' + (q.lit ? '#F55A00' : '#AFADA7') + '" stroke-width="1" vector-effect="non-scaling-stroke"/>' + body + '</g>';
    }).join('');
    svg.innerHTML = '<defs><radialGradient id="pk-drop"><stop offset="0" stop-color="#2C2A27" stop-opacity=".28"/><stop offset=".55" stop-color="#2C2A27" stop-opacity=".1"/><stop offset="1" stop-color="#2C2A27" stop-opacity="0"/></radialGradient></defs>' +
      '<g class="axes">' + spot()._rows.map(axis).join('') + lanesOnAxis(parts, P) + (true ? '' : ['In the pack', 'Around it'].map(function (t, r) { var x = box[0] + +P(16), y = spot()._rows[r] + SLOPE * x + +P(20); return '<text class="rowcap" style="font-size:' + P(11) + 'px" x="' + x + '" y="' + y + '">' + t + '</text>'; }).join('')) + '</g>' +
      parts.map(function (q) { var bb = q.bb; return '<g class="part" data-part="' + q.p.id + '" data-lane="' + q.p.lane + '" tabindex="0" role="button" aria-pressed="' + q.lit + '" aria-label="' + esc(q.p.name) + ', ' + LANES[q.p.lane].name + ', ' + q.p.share + '% of one pack"><ellipse cx="' + ((bb[0] + bb[2]) / 2 + 10) + '" cy="' + (bb[3] - 3) + '" rx="' + ((bb[2] - bb[0]) * .62) + '" ry="16" fill="url(#pk-drop)"/><g class="solid">' + q.html + '</g></g>'; }).join('') +
      '<g id="pk-labels">' + labels + '</g>';
    pose(S.k);
    lanes();
  }

  /* each buying lane is drawn as a weight on the center line */
  var LCOL = { s: '#111110', t: '#74736F', i: '#C1BFB8' };
  function lanesOnAxis(parts, P) {
    var out = '', rows = ROWS();
    ['s', 't', 'i'].forEach(function (l) {
      var groups = {}; parts.forEach(function (q) { if (q.p.lane !== l) return; var at = spot()[q.p.id]; (groups[at[2]] = groups[at[2]] || []).push(q.bb[0] + at[0], q.bb[2] + at[0]); });
      Object.keys(groups).forEach(function (r) {
        var g = groups[r], x0 = Math.min.apply(0, g) + 6, x1 = Math.max.apply(0, g) - 6, y = spot()._rows[r];
        out += '<line x1="' + x0 + '" y1="' + (y + SLOPE * x0) + '" x2="' + x1 + '" y2="' + (y + SLOPE * x1) + '" stroke="' + LCOL[l] + '" stroke-width="3" stroke-linecap="butt" vector-effect="non-scaling-stroke"/>';
      });
    });
    return out;
  }
  function pose(k) {
    S.k = k;
    var parts = $$('.part', svg), seen = Math.max(0, (k - .8) / .2);
    parts.forEach(function (g) {
      var id = g.getAttribute('data-part'), pl = placeOf(id, k), o = [pl.x, pl.y];
      g.setAttribute('transform', 'translate(' + o[0].toFixed(2) + ' ' + o[1].toFixed(2) + ') scale(' + pl.s.toFixed(3) + ')');
      g.style.opacity = pl.o; g.style.visibility = pl.o > .01 ? 'visible' : 'hidden';
    });
    var L = $('#pk-labels'); L.style.opacity = seen; L.style.visibility = seen ? 'visible' : 'hidden';
    $$('.axes', svg).forEach(function (a) { a.style.opacity = Math.max(0, (k - .5) * 2); });
    var pull = $('#pk-pull'); if (pull) pull.value = Math.round(k * 100);
    /* the camera starts close on the sealed case and pulls back as it opens */
    var b = geo.box, c = part('carton', S.sel === 'carton').bb, co = spot().carton;
    var near = 1 - ease(Math.min(1, k * 1.25)), W = b[2] - b[0], H = b[3] - b[1];
    var zw = W / (1 + near * 1.6), zh = H / (1 + near * 1.6);
    var ccx = (c[0] + c[2]) / 2 + co[0], ccy = (c[1] + c[3]) / 2 + co[1];
    var cx = (b[0] + b[2]) / 2 * (1 - near) + ccx * near, cy = (b[1] + b[3]) / 2 * (1 - near) + ccy * near;
    svg.setAttribute('viewBox', (cx - zw / 2) + ' ' + (cy - zh / 2) + ' ' + zw + ' ' + zh);
    root.classList.toggle('closed', k < .05);
  }
  var anim = 0;
  function move(to, ms) {
    cancelAnimationFrame(anim); var from = S.k, t0 = performance.now();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return pose(to);
    var step = function (now) { var u = Math.min(1, (now - t0) / ms); pose(from + (to - from) * u); if (u < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  }

  /* ---------- the console ---------- */
  var LSUM = { s: 0, t: 0, i: 0 }; PARTS.forEach(function (p) { LSUM[p.lane] += p.share; });
  function consoleView() {
    /* visual clarity (2 Dec), I13: the three ways of buying as names with their share; only the picked way lists its parts */
    var cur = S.lane || PARTS.find(function (x) { return x.id === S.sel; }).lane;
    $('#pk-lanes').innerHTML = '<div class="pk-ways">' + ['s', 't', 'i'].map(function (l) {
      return '<button type="button" class="pk-lh' + (cur === l ? ' on' : '') + '" data-lane="' + l + '" aria-pressed="' + (cur === l) + '"><b>' + LANES[l].name + '</b>, ' + LSUM[l] + '% of the pack’s cost</button>';
    }).join('') + '</div><div class="pk-chips" role="group" aria-label="' + LANES[cur].name + ': its parts">' +
      PARTS.map(function (p, i) { return p.lane !== cur ? '' : '<button type="button" data-part="' + p.id + '" aria-pressed="' + (S.sel === p.id) + '"><i>' + (i + 1) + '</i>' + esc(p.label) + '</button>'; }).join('') + '</div>';
    var p = PARTS.find(function (x) { return x.id === S.sel; }), L = LANES[p.lane], n = ORDER.indexOf(p.id) + 1, st = STORY[p.id];
    $('#pk-body').innerHTML =
      '<div class="pk-head"><span class="pk-n">' + n + '</span><b class="pk-name">' + esc(p.name) + '</b><span class="pk-tag t-' + p.lane + '">' + L.name + '</span></div>' +
      '<div class="pk-share"><div class="pk-sb" role="img" aria-label="' + p.share + '% of what one pack costs"><i style="width:' + p.share * 4 + '%"></i></div><span><b>' + p.share + '%</b> of what one pack costs</span></div>' +
      '<div class="pk-story"><div class="pk-tale"><p>' + esc(st.s) + '</p><p class="pk-pain">' + esc(st.pain) + '</p></div>' +
      '<div class="pk-solve"><div class="pk-flow" data-step="0" role="img" aria-label="How SpendOS handles it: ' + esc(st.f.map(function (x) { return (x[0] ? x[0] + ', ' : '') + x[1]; }).join('; ')) + '">' +
        '<span class="pk-rail" aria-hidden="true"><i></i></span>' +
        st.f.map(function (x, i) { var last = i === st.f.length - 1, who = i === 0 ? '' : last && /^Your /.test(x[0]) ? 'p' : 'a';
          return '<div class="pk-fs' + (last ? ' last' + (x[2] ? ' done' : '') : '') + '" style="--i:' + i + '"><span class="nd' + (who ? ' nd-' + who : '') + '">' + (who ? WHO[who] : '') + '</span>' + (x[0] ? '<span class="tg">' + esc(x[0]) + '</span>' : '') + '<span class="tx">' + esc(x[1]) + '</span></div>'; }).join('') +
      '</div></div></div>';
    play();
  }

  var WHO = {
    a: '<svg class="ax-ico" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="M1.5 1.5h13v13h-13zM3 3v10h10V3zM6 6h4v4H6z"/></svg>',
    p: '<svg class="ax-ico" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><circle fill="currentColor" cx="8" cy="4.75" r="3"/><path fill="currentColor" d="M2 15v-1.5a6 4.75 0 0 1 12 0V15z"/></svg>'
  };

  /* the SpendOS flow plays step by step once per part selected, then rests with all four steps lit (launch C17) */
  var flowT = null, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play() {
    clearTimeout(flowT);
    var f = $('.pk-flow'); if (!f) return;
    var rail = $('.pk-rail', f), fill = $('i', rail), nd = $$('.pk-fs .nd', f);
    function c(n) { return n.offsetTop + n.parentNode.offsetTop + n.offsetHeight / 2; }
    function fit(k) { var c0 = c(nd[0]); rail.style.top = c0 + 'px'; rail.style.height = (c(nd[nd.length - 1]) - c0) + 'px'; fill.style.height = (k < 1 ? 0 : c(nd[Math.min(k, nd.length) - 1]) - c0) + 'px'; }
    if (RM) { f.setAttribute('data-step', '4'); fit(4); return; }
    var k = 0;
    (function tick() {
      f.setAttribute('data-step', String(k)); fit(k);
      if (k >= 4) return;
      var wait = k === 0 ? 500 : 1100;
      k++;
      flowT = setTimeout(tick, wait);
    })();
  }
  function lanes() {
    $$('.part, .label', svg).forEach(function (g) { g.classList.toggle('dim', !!S.lane && g.getAttribute('data-lane') !== S.lane); });
    $$('.pk-tb .ln').forEach(function (r) { r.classList.toggle('on', r.getAttribute('data-l') === S.lane); });
  }
  function select(id, keepLane) { S.sel = id; var p = PARTS.find(function (x) { return x.id === id; }); if (S.lane && S.lane !== p.lane) S.lane = null; draw(); consoleView(); }
  function setLane(l) { S.lane = S.lane === l ? null : l; if (S.lane) { var first = PARTS.find(function (p) { return p.lane === S.lane; }); if (PARTS.find(function (x) { return x.id === S.sel; }).lane !== S.lane) S.sel = first.id; } draw(); consoleView(); }

  /* title block bar */
  $('#pk-bar').innerHTML = ['s', 't', 'i'].map(function (l) { return '<i class="b-' + l + '" style="width:' + LSUM[l] + '%"></i>'; }).join('');
  $$('.pk-tb .ln').forEach(function (r) { var l = r.getAttribute('data-l'); $('.p', r).textContent = LSUM[l] + '%'; r.addEventListener('mouseenter', function () { if (!S.lane) $$('.part, .label', svg).forEach(function (g) { g.classList.toggle('dim', g.getAttribute('data-lane') !== l); }); }); r.addEventListener('mouseleave', function () { if (!S.lane) lanes(); }); });
  /* arriving from an industry page with ?lane=s|t|i opens the pack on that lane */
  var qL = (location.search.match(/[?&]lane=([sti])/) || [])[1];

  root.addEventListener('click', function (e) {
    var t = e.target.closest('[data-part]'); if (t && root.contains(t)) { select(t.getAttribute('data-part'), !!S.lane); if (S.k < .9) move(1, 900); return; }
    var l = e.target.closest('[data-lane]'); if (l && l.classList.contains('pk-lh')) setLane(l.getAttribute('data-lane'));
  });
  svg.addEventListener('keydown', function (e) { var g = e.target.closest('.part'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(g.getAttribute('data-part')); } });
  $('#pk-pull').addEventListener('input', function (e) { cancelAnimationFrame(anim); pose(e.target.value / 100); });
  var drag = null;
  svg.addEventListener('pointerdown', function (e) { if (e.target.closest('[data-part]')) return; drag = { x: e.clientX, k: S.k }; svg.classList.add('dragging'); });
  addEventListener('pointermove', function (e) { if (!drag) return; pose(Math.max(0, Math.min(1, drag.k + (e.clientX - drag.x) / 500))); });
  addEventListener('pointerup', function () { if (drag) { drag = null; svg.classList.remove('dragging'); } });
  var co = $('#pk-co'); if (co) { try { co.value = localStorage.getItem('pk-co') || ''; } catch (e) {} co.addEventListener('input', function () { try { localStorage.setItem('pk-co', co.value); } catch (e) {} }); }
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { LAYOUT = null; draw(); }, 120); });

  if (qL) { S.lane = qL; S.sel = PARTS.find(function (p) { return p.lane === qL; }).id; }
  draw(); consoleView();
  var started = false;
  function start() { if (started) return; started = true; setTimeout(function () { move(1, 2200); }, 350); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(); }, { threshold: .3 }).observe(svg); else start();
  /* visual clarity (2 Dec), I12 */
  var stg = $('.pk-stage', root);
  if (stg && window.AER && AER.replay && AER.replay(stg, function () { started = true; cancelAnimationFrame(anim); pose(0); move(1, 2200); }, { pos: 'bl' })) stg.classList.add('pk-has-rp');
  setTimeout(start, 4000);
})();
