/* Contact: one form whose purpose follows where the visitor came from.
   contact.html?topic=experience|brief|workshop|security|support|press|partners|careers&from=<page>&ind=&cat=&rev=&email= */
(function () {
  var NAMES = {"about": "About", "agent-award": "Award agents", "agent-bid-analysis": "Bid analysis agents", "agent-e-auction": "E-auction agents", "agent-intake": "Intake agents", "agent-negotiation": "Negotiation agents", "agent-sourcing": "Sourcing agents", "agents": "Agents", "aiera": "Aiera", "brief": "Spend leak summary", "buying": "Buying", "careers": "Careers", "contact": "Contact", "customers": "Customer stories", "films": "Films", "glossary": "Glossary", "guides": "Briefings", "home": "Home", "implementation": "Implementation", "index": "Aerchain Site Library Final", "industries": "Industries", "industry-automotive": "Automotive", "industry-chemicals": "Chemicals", "industry-consumer-goods": "Consumer goods", "cg-pack": "biscuit pack", "industry-energy": "Energy and utilities", "industry-financial-services": "Banking and financial services", "industry-healthcare": "Healthcare providers", "industry-infrastructure": "Conglomerates and infrastructure", "industry-manufacturing": "Industrial manufacturing", "industry-pharma": "Pharma and life sciences", "industry-retail": "Retail", "industry-technology": "Technology", "integrations": "Integrations", "knowledge-graph": "Knowledge Hub", "lab": "Walkthroughs", "negotiation": "Negotiation", "products": "Products", "resources": "Resources", "should-cost": "Should-cost", "sourcing": "Sourcing", "spendos": "SpendOS", "story-ab-inbev": "AB InBev", "story-cars24": "Cars24", "story-food-beverage": "A global food and beverage group", "story-jde-peets": "JDE Peet's", "story-manjushree": "Manjushree", "story-reliance": "Reliance", "suppliers": "Suppliers and contracts", "trust": "Trust", "why-spendos": "Why SpendOS"};
  var IND = { automotive: 'Automotive', manufacturing: 'Industrial manufacturing', chemicals: 'Chemicals', pharma: 'Pharma and life sciences', fmcg: 'Consumer goods', bfsi: 'Banking and financial services', healthcare: 'Healthcare providers', tech: 'Technology', retail: 'Retail', energy: 'Energy and utilities', infra: 'Infrastructure and conglomerates' };
  var IND_PAGE = { 'industry-automotive': 'automotive', 'industry-manufacturing': 'manufacturing', 'industry-chemicals': 'chemicals', 'industry-pharma': 'pharma', 'industry-consumer-goods': 'fmcg', 'industry-financial-services': 'bfsi', 'industry-healthcare': 'healthcare', 'industry-technology': 'tech', 'industry-retail': 'retail', 'industry-energy': 'energy', 'industry-infrastructure': 'infra' };
  var T = {
    experience: { label: 'See SpendOS on my spend', h: 'See SpendOS run on <span class="tone2">your own spend.</span>', lead: 'A live session with a procurement lead, built around the categories you choose. A person replies within one working day.', btn: 'Book my session', msg: 'What should we show you? (optional)' },
    brief: { label: 'Build my spend leak brief', h: 'Get your spend leak brief, <span class="tone2">sized to your company.</span>', lead: 'We rebuild the industry lens on your own numbers with you and your finance team in a 30-minute call.', btn: 'Request my brief', card: 'Your brief', msg: 'What should the brief cover?' },
    workshop: { label: 'Book a deep-dive workshop', h: 'Book a deep-dive workshop <span class="tone2">on your spend.</span>', lead: 'A working session with Aerchain’s procurement team. We test your one-page summary against your own data and leave you with a plan for the first leaks to close.', btn: 'Request a workshop', card: 'From your one-page summary', msg: 'Who will join, and what should we prepare? (optional)' },
    security: { label: 'Get the security pack', h: 'Get the security pack <span class="tone2">for your review.</span>', lead: 'For security and IT teams reviewing SpendOS. Sent to your work email under NDA, usually within a week.', btn: 'Request the security pack', pack: true, msg: 'Questionnaires or frameworks you need covered, and whether an NDA is in place (optional)' },
    support: { label: 'Customer support', h: 'Already on SpendOS? <span class="tone2">We are here.</span>', lead: 'For customers. Critical issues are handled 24×7; everything else within one working day.', btn: 'Send to support', msg: 'What is happening?' },
    press: { label: 'Press and analysts', h: 'Press and analyst <span class="tone2">inquiries.</span>', lead: 'Funding news, launches, briefings and brand assets. We reply within two working days.', btn: 'Send', msg: 'What do you need?' },
    partners: { label: 'Partnerships', h: 'Partner with <span class="tone2">Aerchain.</span>', lead: 'Delivery, technology and advisory partners. Tell us how you work with procurement teams.', btn: 'Send', msg: 'How would you like to work together?' },
    careers: { label: 'Join the team', h: 'Tell us what you would <span class="tone2">build first.</span>', lead: 'For people who want to join Aerchain. Tell us which team you would fit and what you would build first.', btn: 'Send', msg: 'Which team, and what would you build first?' }
  };
  var q = new URLSearchParams(location.search), from = q.get('from') || '', ind = q.get('ind') || IND_PAGE[from] || '', cat = q.get('cat'), rev = q.get('rev');
  if (ind && !IND[ind]) ind = ''; if (rev && !/^\d{1,4}(\.\d+)?$/.test(rev)) rev = null;
  // Settings from assets/site-config.js. Empty contactEmail = preview mode (nothing is sent), exactly as before.
  var CFG = window.AER_CONFIG || {}, MAIL = String(CFG.contactEmail || '').trim(), SEC_MAIL = String(CFG.securityEmail || '').trim() || MAIL;
  var topic = q.get('topic') || (from === 'trust' ? 'security' : 'experience'); if (!T[topic]) topic = 'experience';
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var sel = $('#c-route');
  sel.innerHTML = Object.keys(T).map(function (k) { return '<option value="' + k + '">' + T[k].label + '</option>'; }).join('');
  function fromLine() {
    if (!from || !NAMES[from] || from === 'contact') return '';
    var n = NAMES[from], what = /^industry-/.test(from) ? 'the ' + n + ' page' : /^story-/.test(from) ? 'the ' + n + ' story' : from === 'brief' ? 'your one-page summary' : from === 'home' ? 'the home page' : 'the ' + n + ' page';
    return '<p class="cf-from"><span>You came from ' + esc(what) + '.</span> <a href="' + from + '.html' + (from === 'brief' && ind ? '?ind=' + encodeURIComponent(ind) + (rev ? '&rev=' + encodeURIComponent(rev) : '') : '') + '">Go back <span class="ar">←</span></a></p>';
  }
  var PACK = from === 'cg-pack';
  function render() {
    var t = T[topic], bits = [IND[ind], cat, rev ? '$' + rev + 'B revenue' : null].filter(Boolean);
    $('#h1').innerHTML = t.h;
    $('#c-lead').textContent = PACK && topic === 'workshop' ? 'A working session with Aerchain’s procurement team. We map your own product, part by part: how each input is bought today, where money leaks, and where agents can take the work.' : topic === 'experience' && IND[ind] ? t.lead.replace('the categories you choose', 'the categories a ' + IND[ind].toLowerCase().replace(/ and .*/, '') + ' business buys') : t.lead;
    $('#c-ctx').innerHTML = fromLine();
    var h = '';
    if (t.card) h += '<div class="brief"><span class="micro">' + (PACK && topic === 'workshop' ? 'Your product, part by part' : t.card) + '</span><b>' + (bits.length ? esc(bits.join(' · ')) : 'Your industry and revenue') + '</b>' + (topic === 'workshop' ? '<p class="bs">' + (PACK ? 'We start from the biscuit pack and rebuild it with your own bill of materials.' : 'Directional figures from the planning model. In the workshop we replace them with your own.') + '</p>' : '<p class="bs">We size it on your own spend, then walk you through it live.</p>') + '</div>';
    if (t.pack) h += '<div class="pack"><span class="micro">The security pack</span><p class="bs">SOC 2 Type II report, ISO 27001 certificate, data flow and residency, subprocessors, answers to the standard questionnaires, and how agents are governed.</p></div>';
    h += '<label for="c-msg">' + t.msg + '<textarea id="c-msg" rows="3"></textarea></label>';
    $('#c-extra').innerHTML = h;
    var m = $('#c-msg');
    if (topic === 'brief') m.value = 'Please build my brief' + (bits.length ? ' for ' + bits.join(', ') : '') + '.';
    if (topic === 'workshop') m.value = PACK ? 'We would like to map one of our own products, part by part.' : bits.length ? 'We would like to go deeper on ' + bits.join(', ') + '.' : '';
    $('#c-send').innerHTML = t.btn + ' <span class="ar">→</span>';
    $('#c-mail-l').firstChild.textContent = topic === 'security' ? 'Work email (company domain)' : 'Work email';
    sel.value = topic; document.title = t.label + ' · Aerchain';
    $('form.form').classList.remove('sent');
    if (MAIL) live();
  }
  // Email hand-off wording, only when an inbox is set. With no inbox the page keeps its preview wording.
  function live() {
    var to = topic === 'security' ? SEC_MAIL : MAIL, note = $('.cf-note'), ok = $('form.form .ok');
    if (note) note.textContent = 'This opens your email app with your note to our team.';
    if (ok) {
      ok.textContent = 'Your email app has opened with your note. Press send there to reach us. If nothing opened, write to ';
      var a = document.createElement('a'); a.href = 'mailto:' + to; a.textContent = to; ok.appendChild(a); ok.appendChild(document.createTextNode('.'));
    }
  }
  function mailto() {
    var to = topic === 'security' ? SEC_MAIL : MAIL, v = function (s) { var e = $(s); return e ? String(e.value || '').trim() : ''; };
    var role = $('#c-role'), roleT = role && role.value ? role.options[role.selectedIndex].text : '';
    var co = v('#c-co'), subject = T[topic].label + (co ? ' · ' + co : '');
    var lines = [['Name', v('#c-name')], ['Work email', v('#c-mail')], ['Company', co], ['Role', roleT], ['Topic', T[topic].label],
      ['Came from', from && NAMES[from] ? NAMES[from] : ''], ['Industry', IND[ind] || ''], ['Category', cat || ''], ['Revenue', rev ? '$' + rev + 'B' : '']]
      .filter(function (r) { return r[1]; }).map(function (r) { return r[0] + ': ' + r[1]; });
    var head = 'mailto:' + encodeURIComponent(to).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(subject) + '&body=';
    var msg = v('#c-msg'), body = function (m) { return encodeURIComponent((m ? m + '\n\n' : '') + lines.join('\n')); };
    // keep the whole link under 1,800 characters: shorten the message, never the contact details
    var full = msg, keep = msg.length;
    while (keep > 0 && (head + body(msg)).length > 1800) {
      keep = Math.max(0, keep - Math.max(10, Math.ceil(keep / 20)));
      var cut = full.slice(0, keep), sp = cut.search(/\s\S*$/);
      msg = keep ? (sp > keep - 30 ? cut.slice(0, sp) : cut) + ' …' : '';
    }
    var a = $('#c-mailto');
    if (!a) { a = document.createElement('a'); a.id = 'c-mailto'; a.hidden = true; a.setAttribute('aria-hidden', 'true'); a.tabIndex = -1; document.body.appendChild(a); }
    a.href = head + body(msg);
    a.click();
  }
  sel.addEventListener('change', function () { topic = sel.value; render(); });
  if (q.get('email')) $('#c-mail').value = q.get('email');
  render();
  if (q.get('email')) $('#c-name').focus();
  var FREE = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|aol|proton|protonmail|rediffmail|zoho|gmx|mail|yandex)\./i;
  $('form.form').addEventListener('submit', function (e) {
    e.preventDefault(); var f = this, mail = $('#c-mail'), err = f.querySelector('.err'), bad = '';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value)) bad = 'Please enter your work email.';
    else if (topic === 'security' && FREE.test(mail.value)) bad = 'Use your work email. We send the security pack to a company domain, so it reaches the right team.';
    if (bad) { err.hidden = false; err.textContent = bad; mail.setAttribute('aria-invalid', 'true'); mail.focus(); return; }
    err.hidden = true; mail.removeAttribute('aria-invalid');
    if (MAIL) mailto();
    f.classList.add('sent');
  });
})();
