/* SpendOS page: the Adaptive Orchestrator (round 2, 1 Dec; round 3 restyled as a Home stage with a dark result card). Pick an industry icon, then a category; each buy travels
   from intake to the route your policy gives it, and the chosen buy is spelled out in one highlighted result card.
   The buys are examples, chosen to show each route; real routing follows your own policy. */
(function () {
  var O = document.getElementById('orch'); if (!O) return;
  var reduce = !!(window.AER && window.AER.reduce) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROUTES = [
    ['catalog', 'Catalog', 'Picked and ordered by agents'],
    ['contract', 'Contract', 'Called off at the agreed price'],
    ['nonpo', 'Invoice only', 'Checked, matched and paid'],
    ['source', 'Agents source it', 'Quoted and awarded under your limit'],
    ['people', 'Your team', 'A person decides, with the work done']
  ];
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
  /* [buy, value $, route, what happens] */
  var IND = [
    ['manufacturing', 'Manufacturing', 'factory', [
      ['MRO', 'Indirect', [['Safety gloves', 320, 'catalog', 'Picked from the catalog and ordered.'], ['Pump bearings', 1200, 'contract', 'Called off the rate contract at the agreed price.'], ['Calibration invoice', 780, 'nonpo', 'Matched to the service contract, then paid.'], ['Mechanical seal', 3100, 'source', 'Three quotes from approved suppliers, the best one awarded.'], ['Shutdown spares plan', 1.8e6, 'people', 'Agents prepare the plan and the bids. Your category lead decides.']]],
      ['Steel and castings', 'Direct', [['Test coupons', 410, 'catalog', 'Reordered from the catalog.'], ['Steel coil call-off', 86e3, 'contract', 'Released against the annual agreement at this month’s index price.'], ['Inbound freight', 1900, 'nonpo', 'Matched to the shipment and the lane rate, then paid.'], ['Prototype castings', 6200, 'source', 'Drawings sent to three foundries, the best quote awarded.'], ['Annual castings award', 9.5e6, 'people', 'Agents prepare should-cost and bid scores. Your buyers award.']]],
      ['Plant and equipment', 'Capital', [['Hand tools', 540, 'catalog', 'Ordered from the tools catalog.'], ['Forklift lease', 2400, 'contract', 'Billed on the lease contract, then checked.'], ['Installation invoice', 8800, 'nonpo', 'Checked against the milestone and the contract, then paid.'], ['Spare motor', 7400, 'source', 'Quotes from approved suppliers, the fastest compliant one awarded.'], ['New press line', 4.2e6, 'people', 'Agents prepare the tender and the scenarios. Your committee decides.']]]
    ]],
    ['automotive', 'Automotive', 'car', [
      ['Components', 'Direct', [['Standard fasteners', 280, 'catalog', 'Picked from the catalog and ordered.'], ['Wiring harness release', 64e3, 'contract', 'Released on the schedule agreement at the contract price.'], ['Tooling invoice', 6400, 'nonpo', 'Matched to the tooling agreement and the receipt, then paid.'], ['Prototype brackets', 2900, 'source', 'Drawings sent to three shops, the best quote awarded.'], ['New model sourcing', 22e6, 'people', 'Agents prepare the nominations and should-cost. Your buyers award.']]],
      ['Logistics', 'Indirect', [['Express courier', 90, 'catalog', 'Booked with the default courier.'], ['Detroit to Monterrey load', 2600, 'contract', 'Booked on the contracted lane at the agreed rate.'], ['Freight invoice', 2200, 'nonpo', 'Checked against the lane rate and the shipment events, then paid.'], ['Expedited air freight', 7800, 'source', 'Bids from approved forwarders, the best one booked.'], ['Annual freight tender', 12e6, 'people', 'Agents run the tender and model the lanes. Your logistics lead awards.']]],
      ['Tooling', 'Capital', [['Gauges', 650, 'catalog', 'Ordered from the catalog.'], ['Die maintenance', 3900, 'contract', 'Called off the service contract.'], ['Tool repair invoice', 5200, 'nonpo', 'Matched to the work order, then paid.'], ['Fixture build', 8900, 'source', 'Quotes from qualified toolmakers, the best one awarded.'], ['Body-shop tooling', 6.8e6, 'people', 'Agents prepare the bids and the cost model. Your team decides.']]]
    ]],
    ['chemicals', 'Chemicals', 'flask', [
      ['Feedstocks', 'Direct', [['Lab reagents', 380, 'catalog', 'Ordered from the approved catalog.'], ['Naphtha call-off', 240e3, 'contract', 'Released on the term contract, priced by the formula.'], ['Demurrage charge', 3400, 'nonpo', 'Checked against free time and the contract rate, then paid.'], ['Trial additive', 4200, 'source', 'Quotes from qualified suppliers, the best one ordered.'], ['Next year’s ethylene cover', 18e6, 'people', 'Agents prepare the scenarios and the index view. Your buyers decide.']]],
      ['MRO and plant services', 'Indirect', [['Gaskets', 260, 'catalog', 'Picked from the catalog.'], ['Valve servicing', 4100, 'contract', 'Called off the service contract.'], ['Inspection invoice', 1700, 'nonpo', 'Matched to the job and the rate card, then paid.'], ['Emergency valve', 6600, 'source', 'Approved vendors quote in minutes, the best one awarded.'], ['Turnaround services', 3.6e6, 'people', 'Agents prepare the packages and bids. Your turnaround lead awards.']]],
      ['Packaging', 'Direct', [['Drum labels', 420, 'catalog', 'Reordered at the listed price.'], ['IBC totes', 38e3, 'contract', 'Called off the annual contract at the agreed price.'], ['Pallet invoice', 2100, 'nonpo', 'Checked against the order, then paid.'], ['New drum liner', 5400, 'source', 'Spec sent to qualified suppliers, the best quote awarded.'], ['Annual drum contract', 2.9e6, 'people', 'Agents prepare the tender. Your buyers award.']]]
    ]],
    ['pharma', 'Pharma', 'pill', [
      ['Lab consumables', 'Indirect', [['Pipette tips', 210, 'catalog', 'Ordered from the lab catalog.'], ['Cell culture media', 6300, 'contract', 'Called off the supply agreement.'], ['Equipment service invoice', 1900, 'nonpo', 'Matched to the service contract, then paid.'], ['Specialty reagent', 3800, 'source', 'Quotes from qualified suppliers, the best one ordered.'], ['Lab supply consolidation', 2.4e6, 'people', 'Agents prepare the spend view and bids. Your category lead decides.']]],
      ['APIs and excipients', 'Direct', [['Reference standards', 640, 'catalog', 'Ordered from the approved list.'], ['Excipient release', 52e3, 'contract', 'Released against the quality agreement and contract price.'], ['Testing invoice', 2700, 'nonpo', 'Matched to the certificate and the rate card, then paid.'], ['Pilot batch API', 9200, 'source', 'Quotes from qualified sites only, the best one ordered.'], ['Second-source API', 7.5e6, 'people', 'Agents prepare qualification and cost data. Your team decides.']]],
      ['Clinical services', 'Indirect', [['Courier kits', 180, 'catalog', 'Ordered from the catalog.'], ['Site monitoring visits', 8600, 'contract', 'Billed on the CRO rate card, then checked.'], ['Pass-through costs', 4300, 'nonpo', 'Checked against the budget and the scope, then paid.'], ['Translation work', 3200, 'source', 'Quotes from approved vendors, the best one awarded.'], ['Phase III CRO award', 28e6, 'people', 'Agents normalize the proposals. Your clinical and sourcing leads award.']]]
    ]],
    ['fmcg', 'Consumer goods', 'basket', [
      ['Ingredients', 'Direct', [['Lab flavor samples', 300, 'catalog', 'Ordered from the catalog.'], ['Sugar call-off', 120e3, 'contract', 'Released on the annual contract at the agreed price.'], ['Inbound freight', 2400, 'nonpo', 'Matched to the delivery and the lane rate, then paid.'], ['Trial cocoa lot', 7600, 'source', 'Quotes from approved suppliers, the best one ordered.'], ['Next season’s wheat cover', 14e6, 'people', 'Agents prepare the market view and options. Your buyers decide.']]],
      ['Packaging', 'Direct', [['Shrink film rolls', 520, 'catalog', 'Reordered at the listed price.'], ['Carton call-off', 44e3, 'contract', 'Called off the annual contract at the agreed price.'], ['Corrugated invoice', 5100, 'nonpo', 'Price checked against the paper index, then paid.'], ['Promo pack sleeves', 6900, 'source', 'Quotes from approved printers, the best one awarded.'], ['Packaging consolidation', 8.2e6, 'people', 'Agents prepare the spec view and bids. Your team decides.']]],
      ['Marketing', 'Indirect', [['Shelf wobblers', 480, 'catalog', 'Ordered from the brand catalog.'], ['Photo shoot', 6400, 'contract', 'Booked on the agency rate card.'], ['Media invoice', 9100, 'nonpo', 'Checked against the plan and the rate card, then paid.'], ['Event booth', 8500, 'source', 'Quotes from approved vendors, the best one awarded.'], ['Agency roster review', 5.5e6, 'people', 'Agents prepare the benchmarks. Your marketing and sourcing leads decide.']]]
    ]],
    ['energy', 'Energy', 'bolt', [
      ['Field services', 'Indirect', [['Safety harnesses', 610, 'catalog', 'Ordered from the catalog.'], ['Pump overhaul', 7900, 'contract', 'Called off the field-service contract.'], ['Heavy-haul invoice', 6200, 'nonpo', 'Checked against the contract and the job, then paid.'], ['Emergency pump hire', 5800, 'source', 'Approved vendors quote in minutes, the best one booked.'], ['Five-year O&M contract', 16e6, 'people', 'Agents prepare the bids and the scenarios. Your committee decides.']]],
      ['Fuel', 'Direct', [['Lubricant drums', 870, 'catalog', 'Ordered at the listed price.'], ['Diesel call-off', 96e3, 'contract', 'Released on the supply contract, priced by the benchmark.'], ['Fuel invoice', 4400, 'nonpo', 'Recomputed on the formula, then paid.'], ['Spot fuel delivery', 8100, 'source', 'Bids from approved suppliers, the best one ordered.'], ['Multi-year gas supply', 40e6, 'people', 'Agents evaluate the bids. Your leadership decides.']]],
      ['Equipment', 'Capital', [['Cable glands', 350, 'catalog', 'Picked from the catalog.'], ['Switchgear spares', 9400, 'contract', 'Called off the frame agreement.'], ['Commissioning invoice', 7700, 'nonpo', 'Matched to the milestone, then paid.'], ['Spare breaker', 6300, 'source', 'Quotes from approved suppliers, the fastest compliant one awarded.'], ['Power transformers', 6.4e6, 'people', 'Agents prepare the tender and the lead-time view. Your team awards.']]]
    ]],
    ['retail', 'Retail', 'store', [
      ['Store supplies', 'Indirect', [['Till rolls', 140, 'catalog', 'Ordered from the catalog.'], ['Store cleaning', 3800, 'contract', 'Billed on the service contract, then checked.'], ['Waste collection invoice', 1300, 'nonpo', 'Matched to the schedule, then paid.'], ['Seasonal signage', 4600, 'source', 'Quotes from approved printers, the best one awarded.'], ['Facilities contract', 9.1e6, 'people', 'Agents prepare the bids and benchmarks. Your team decides.']]],
      ['Logistics', 'Indirect', [['Parcel labels', 220, 'catalog', 'Reordered from the catalog.'], ['Store replenishment', 5200, 'contract', 'Booked on the contracted lanes.'], ['Carrier invoice', 3100, 'nonpo', 'Checked against the rate and the proof of delivery, then paid.'], ['Peak-season trucks', 7300, 'source', 'Bids from approved carriers, the best ones booked.'], ['Last-mile tender', 11e6, 'people', 'Agents run the tender and model the routes. Your lead awards.']]],
      ['Store fit-out', 'Capital', [['Shelf brackets', 460, 'catalog', 'Ordered from the fit-out catalog.'], ['Refrigeration service', 4700, 'contract', 'Called off the service contract.'], ['Contractor invoice', 8600, 'nonpo', 'Checked against the milestone and the scope, then paid.'], ['Lighting upgrade', 7900, 'source', 'Quotes from approved contractors, the best one awarded.'], ['New store program', 18e6, 'people', 'Agents prepare the packages. Your property team decides.']]]
    ]],
    ['healthcare', 'Healthcare', 'health', [
      ['Medical supplies', 'Direct', [['Exam gloves', 260, 'catalog', 'Ordered from the formulary catalog.'], ['Surgical packs', 18e3, 'contract', 'Called off the group contract at the agreed price.'], ['Consignment invoice', 2900, 'nonpo', 'Matched to use in theatre, then paid.'], ['Specialty catheter', 3600, 'source', 'Quotes from approved suppliers, clinical sign-off attached.'], ['Ortho implants review', 12e6, 'people', 'Agents prepare the evidence. Clinicians and sourcing decide.']]],
      ['Facilities', 'Indirect', [['Light bulbs', 190, 'catalog', 'Picked from the catalog.'], ['Lift maintenance', 4200, 'contract', 'Called off the service contract.'], ['Utility invoice', 6800, 'nonpo', 'Checked against the meter and tariff, then paid.'], ['Ward repainting', 8800, 'source', 'Quotes from approved contractors, the best one awarded.'], ['Hospital cleaning contract', 7.8e6, 'people', 'Agents prepare the bids. Your team decides.']]],
      ['Medical equipment', 'Capital', [['Thermometer probes', 330, 'catalog', 'Ordered from the catalog.'], ['Imaging service', 9600, 'contract', 'Billed on the service agreement, then checked.'], ['Repair invoice', 2500, 'nonpo', 'Matched to the work order, then paid.'], ['Infusion pumps', 9300, 'source', 'Quotes from approved suppliers, the best one awarded.'], ['MRI scanner', 3.1e6, 'people', 'Agents prepare the tender. Clinicians and finance decide.']]]
    ]],
    ['tech', 'Technology', 'chip', [
      ['IT and software', 'Indirect', [['Laptop chargers', 180, 'catalog', 'Ordered from the IT catalog.'], ['Extra licenses', 4800, 'contract', 'Added under the enterprise agreement.'], ['Cloud invoice', 9700, 'nonpo', 'Checked against the commitment and usage, then paid.'], ['Design tool trial', 2600, 'source', 'Quotes compared, the best one ordered.'], ['Cloud commitment renewal', 24e6, 'people', 'Agents model usage and options. Your CIO and CFO decide.']]],
      ['Components', 'Direct', [['Connectors', 240, 'catalog', 'Picked from the catalog.'], ['Memory release', 72e3, 'contract', 'Released on the supply agreement.'], ['Test lab invoice', 3500, 'nonpo', 'Matched to the test plan, then paid.'], ['Prototype boards', 6400, 'source', 'Quotes from qualified shops, the best one awarded.'], ['Next-gen chipset award', 31e6, 'people', 'Agents prepare cost and risk views. Your team awards.']]],
      ['Professional services', 'Indirect', [['Training seats', 900, 'catalog', 'Booked from the catalog.'], ['Contractor hours', 7200, 'contract', 'Billed on the rate card, then checked.'], ['Legal invoice', 5600, 'nonpo', 'Checked against the engagement letter, then paid.'], ['Security review', 8400, 'source', 'Quotes from approved firms, the best one awarded.'], ['Systems integrator', 9.4e6, 'people', 'Agents normalize the proposals. Your leaders decide.']]]
    ]],
    ['bfsi', 'Financial services', 'bank', [
      ['Technology', 'Indirect', [['Headsets', 150, 'catalog', 'Ordered from the IT catalog.'], ['Market data seats', 6800, 'contract', 'Added under the data agreement.'], ['Hosting invoice', 8900, 'nonpo', 'Checked against the contract and usage, then paid.'], ['Pen-test', 8600, 'source', 'Quotes from approved firms, the best one awarded.'], ['Core banking renewal', 19e6, 'people', 'Agents model the options and risks. Your leaders decide.']]],
      ['Facilities', 'Indirect', [['Stationery', 120, 'catalog', 'Ordered from the catalog.'], ['Branch security', 4100, 'contract', 'Billed on the service contract, then checked.'], ['Energy invoice', 5300, 'nonpo', 'Checked against the tariff, then paid.'], ['Branch refurbishment', 8700, 'source', 'Quotes from approved contractors, the best one awarded.'], ['Real estate services', 7.2e6, 'people', 'Agents prepare the bids. Your team decides.']]],
      ['Professional services', 'Indirect', [['Research reports', 700, 'catalog', 'Bought from the approved list.'], ['Audit support', 8200, 'contract', 'Billed on the rate card, then checked.'], ['Legal invoice', 6100, 'nonpo', 'Checked against the engagement letter, then paid.'], ['Translation work', 2400, 'source', 'Quotes from approved vendors, the best one awarded.'], ['Consulting panel', 13e6, 'people', 'Agents prepare the benchmarks. Your leaders decide.']]]
    ]],
    ['infra', 'Infrastructure', 'tower', [
      ['Construction materials', 'Direct', [['Rebar ties', 290, 'catalog', 'Ordered from the catalog.'], ['Rebar call-off', 92e3, 'contract', 'Released on the frame agreement at the index price.'], ['Ready-mix invoice', 7600, 'nonpo', 'Matched to delivery tickets, then paid.'], ['Formwork hire', 6900, 'source', 'Quotes from approved suppliers, the best one booked.'], ['Steel for the new terminal', 26e6, 'people', 'Agents prepare should-cost and bids. Your committee awards.']]],
      ['Site services', 'Indirect', [['Hi-vis vests', 210, 'catalog', 'Ordered from the catalog.'], ['Crane hire', 4800, 'contract', 'Booked on the rate contract.'], ['Security invoice', 3300, 'nonpo', 'Checked against the roster, then paid.'], ['Survey work', 7100, 'source', 'Quotes from approved firms, the best one awarded.'], ['EPC package', 48e6, 'people', 'Agents prepare the evaluation. Your board decides.']]],
      ['Equipment', 'Capital', [['Power tools', 680, 'catalog', 'Ordered from the catalog.'], ['Excavator lease', 9100, 'contract', 'Billed on the lease, then checked.'], ['Variation invoice', 8400, 'nonpo', 'Checked against the scope, then paid or flagged.'], ['Generator', 8800, 'source', 'Quotes from approved suppliers, the best one awarded.'], ['Tunnel boring machine', 14e6, 'people', 'Agents prepare the tender. Your committee decides.']]]
    ]]
  ];
  var LIMIT = 10000;
  function money(v) { return v >= 1e6 ? '$' + (v / 1e6).toFixed(v >= 1e7 ? 0 : 1).replace('.0', '') + 'M' : v >= 1e3 ? '$' + (v / 1e3).toFixed(v >= 1e4 ? 0 : 1).replace('.0', '') + 'K' : '$' + v; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var inds = O.querySelector('.oc-inds'), cats = O.querySelector('.oc-cats'), lanes = O.querySelector('.oc-lanes'), res = O.querySelector('.oc-res'), tok = O.querySelector('.oc-tok'), intake = O.querySelector('.oc-intake b');
  inds.innerHTML = IND.map(function (I, i) { return '<button type="button" role="radio" aria-checked="' + (i === 0) + '" aria-label="' + I[1] + '" data-i="' + i + '"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + ICON[I[2]] + '</svg><span class="nm" aria-hidden="true">' + I[1] + '</span></button>'; }).join('');
  /* visual clarity (2 Dec, C18c): the agent icon heads the four routes agents finish, the person icon the route where your team decides
     (the icon takes the place of the lane's square, and its colour shows the open lane, as the square did) */
  lanes.innerHTML = ROUTES.map(function (r) { return '<div class="oc-lane" data-r="' + r[0] + '"><div class="hd ' + (r[0] === 'people' ? 'ax-ico-p' : 'ax-ico-a') + '"><b>' + r[1] + '</b><span>' + r[2] + '</span></div><div class="chips"></div></div>'; }).join('');
  /* visual clarity (2 Dec, C18b): the result card's top line is a sentence, not "Route · X" */
  var ROUTE_LINE = { catalog: 'This buy takes the catalog route.', contract: 'This buy takes the contract route.', nonpo: 'This buy takes the invoice-only route.',
    source: 'Agents source this buy.', people: 'This buy goes to your team.' };
  var st = { i: 0, c: 0, b: 0 }, timer = null, auto = !reduce, live = false;
  function cat() { return IND[st.i][3][st.c]; }
  function drawCats() {
    cats.innerHTML = IND[st.i][3].map(function (c, j) { return '<button type="button" role="radio" aria-checked="' + (j === st.c) + '" data-c="' + j + '">' + esc(c[0]) + '</button>'; }).join('');
  }
  function drawChips() {
    [].forEach.call(lanes.children, function (l) { l.querySelector('.chips').innerHTML = ''; });
    cat()[2].forEach(function (b, k) {
      var el = document.createElement('button'); el.type = 'button'; el.className = 'oc-chip'; el.dataset.k = k;
      el.innerHTML = '<b>' + esc(b[0]) + '</b><span>' + money(b[1]) + '</span>';
      lanes.querySelector('[data-r="' + b[2] + '"] .chips').appendChild(el);
    });
  }
  function resHTML(b) {
    var R = ROUTES.filter(function (r) { return r[0] === b[2]; })[0], people = b[2] === 'people';
    return '<div class="top"><span><i></i>' + ROUTE_LINE[b[2]] + '</span><span>' + money(b[1]) + '</span></div>' +
      /* text cuts (2 Dec): the "what happens" line is hidden where the lane above already says it (spendos2.css); phones hide the lane line, so they keep this one */
      '<h4>' + esc(b[0]) + '</h4><p class="ev">' + esc(b[3]) + '</p>' +
      /* plain-English fixes (2 Dec): one plain sentence that says what the limit is and what happens, not an "X · Y" label */
      '<p class="opts">' + (people ? 'This buy is above the ' + money(LIMIT) + ' limit set for agents in this example, so <b>your team decides.</b>' : 'This buy is inside the ' + money(LIMIT) + ' limit set for agents in this example, so <b>agents finish it.</b>') + '</p>';
  }
  /* launch (2 Dec): the result card keeps the height of the tallest result at this width, so #orch never changes height; the request bar above it does the same */
  function fitRes() {
    var keep = res.innerHTML, kt = intake.textContent, top = O.querySelector('.oc-top'), mx = 0, mt = 0; res.style.minHeight = top.style.minHeight = '';
    IND.forEach(function (I) { I[3].forEach(function (c) { c[2].forEach(function (b) {
      res.innerHTML = resHTML(b); mx = Math.max(mx, res.getBoundingClientRect().height);
      intake.textContent = b[0] + ', ' + money(b[1]); mt = Math.max(mt, top.getBoundingClientRect().height); }); }); });
    res.innerHTML = keep; res.style.minHeight = Math.ceil(mx) + 'px';
    intake.textContent = kt; top.style.minHeight = Math.ceil(mt) + 'px'; top.style.alignContent = 'flex-start';
  }
  function pick(k, animate) {
    st.b = k; var b = cat()[2][k], R = ROUTES.filter(function (r) { return r[0] === b[2]; })[0];
    var chip = lanes.querySelector('.oc-chip[data-k="' + k + '"]');
    [].forEach.call(lanes.querySelectorAll('.oc-chip'), function (c) { c.classList.toggle('on', c === chip); c.setAttribute('aria-pressed', c === chip); });
    [].forEach.call(lanes.children, function (l) { l.classList.toggle('on', l.dataset.r === b[2]); });
    intake.textContent = b[0] + ', ' + money(b[1]);
    var people = b[2] === 'people';
    res.classList.remove('in'); void res.offsetWidth;
    res.innerHTML = resHTML(b);
    res.classList.toggle('people', people); res.classList.add('in');
    /* the token travels from intake to the chip */
    if (tok && chip && animate && !reduce) {
      var s = O.querySelector('.oc-stage').getBoundingClientRect(), a = O.querySelector('.oc-intake').getBoundingClientRect(), c = chip.getBoundingClientRect();
      tok.style.transition = 'none'; tok.style.opacity = 1; tok.style.transform = 'translate(' + (a.left - s.left + 18) + 'px,' + (a.bottom - s.top - 8) + 'px)';
      void tok.offsetWidth; tok.style.transition = '';
      tok.style.transform = 'translate(' + (c.left - s.left + 10) + 'px,' + (c.top - s.top + c.height / 2 - 6) + 'px)';
      chip.classList.remove('land'); setTimeout(function () { chip.classList.add('land'); tok.style.opacity = 0; }, 700);
    }
  }
  /* launch (2 Dec): one pass through the routes, then it rests on the route where your team decides */
  function arm() { clearTimeout(timer); if (auto && live && cat()[2][st.b][2] !== 'people') timer = setTimeout(function () { pick((st.b + 1) % cat()[2].length, true); if (cat()[2][st.b][2] === 'people') auto = false; else arm(); }, 3200); }
  function setInd(i) { st.i = i; st.c = 0; [].forEach.call(inds.children, function (b, j) { b.setAttribute('aria-checked', j === i); }); drawCats(); drawChips(); pick(1, true); }
  inds.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; auto = false; clearTimeout(timer); setInd(+b.dataset.i); });
  cats.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; auto = false; clearTimeout(timer); st.c = +b.dataset.c; drawCats(); drawChips(); pick(1, true); });
  lanes.addEventListener('click', function (e) { var b = e.target.closest('.oc-chip'); if (!b) return; auto = false; clearTimeout(timer); pick(+b.dataset.k, true); });
  O.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') clearTimeout(timer); });
  O.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') arm(); });
  drawCats(); drawChips(); pick(1, false);
  fitRes(); addEventListener('resize', fitRes); document.fonts && document.fonts.ready.then(fitRes);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { live = e.isIntersecting; if (live) arm(); else clearTimeout(timer); }); }, { threshold: .3 }).observe(O);
})();
