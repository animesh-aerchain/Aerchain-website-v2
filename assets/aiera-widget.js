/* Ask Aiera · one assistant, always at the bottom (plan 2.7). Self-contained: no dependency on site.js or site.css.
   Contract for the conversation engine:
     window.AskAiera.open(question?)        open the panel; with a question, ask it at once
     window.AskAiera.close()                close the panel and return focus to the trigger
     window.AskAiera.setContext({page, industry})
     window.AskAiera.onAnswer(cb)           cb({question, answer, links}) after every answer
     window.AskAiera.mount(engine)          replace the preview engine; engine(el, api) renders into #aiera-panel,
                                            api = {ask(q), context(), suggestions(), emit(answer)}; return {ask(q)}
   The shell (bar, panel, focus, layout) stays; only the engine changes when the live assistant arrives.
   Behavior: never opens itself. Esc closes. Focus returns to the trigger. The bar hides while a nav drawer or the
   mobile menu is open, and on phones while a form field outside the widget has focus. */
(function () {
  if (window.AskAiera) return;
  var doc = document, root = doc.documentElement;

  // Preview answers: each question links the page that answers it. No savings, no dates, no competitor names.
  var QS = {
    lens: ["Where does my industry leak money?", "Industry lens", "industries.html#lens", "industry leak spend money category"],
    trust: ["Is our data safe with you?", "Trust", "trust.html", "data safe security privacy soc iso ai model"],
    spendos: ["What is SpendOS?", "SpendOS", "spendos.html", "what spendos platform operating system"],
    sap: ["Does it work with SAP?", "Integrations", "integrations.html", "sap oracle dynamics erp integration connect"],
    erp: ["Does SpendOS replace our ERP?", "Integrations", "integrations.html", "replace erp record system suite"],
    rollout: ["How does a rollout run?", "Implementation", "implementation.html", "rollout implementation go live launch gates wave"],
    watch: ["Can I watch an agent work?", "Walkthroughs", "lab.html", "watch demo walkthrough see agent work"],
    cpg: ["Who else in consumer goods uses it?", "Consumer goods", "industry-consumer-goods.html", "consumer goods cpg fmcg food beverage"],
    agents: ["What do the agents do?", "Agents", "agents.html", "agents agent do work autonomous"],
    about: ["Who is behind Aerchain?", "About", "about.html", "who company founders team about"],
    suite: ["How is SpendOS different from a suite?", "Why SpendOS", "why-spendos.html", "different suite compare comparison alternative"],
    buying: ["What is guided buying?", "Guided buying", "buying.html", "guided buying intake request catalog order tail"],
    sourcing: ["How does autonomous sourcing work?", "Sourcing", "sourcing.html", "sourcing rfx rfq rfp bid tender supplier"],
    negotiation: ["How far can an agent negotiate on its own?", "Negotiation", "negotiation.html", "negotiate negotiation auction e-auction rounds limit"],
    shouldcost: ["What should this price be?", "Should-cost", "should-cost.html", "should-cost price cost model index benchmark"],
    suppliers: ["How are invoices matched to contracts?", "Suppliers and contracts", "suppliers.html", "invoice match contract supplier clm onboarding risk"],
    aiera: ["What is Aiera?", "Aiera", "aiera.html", "aiera assistant chat teams slack"],
    graph: ["What does the Knowledge Hub hold?", "Knowledge Hub", "knowledge-graph.html", "knowledge graph hub data record memory"],
    stories: ["Which customers run on SpendOS?", "Customer stories", "customers.html", "customers stories case study proof results"],
    contact: ["How do I see SpendOS on our own spend?", "Contact", "contact.html?topic=experience", "demo session contact talk see"]
  };
  var BY_SLUG = {
    home: "spendos lens trust", spendos: "agents erp trust", products: "buying erp rollout", buying: "buying erp watch",
    sourcing: "sourcing shouldcost watch", negotiation: "negotiation shouldcost watch", "should-cost": "shouldcost negotiation stories",
    suppliers: "suppliers erp trust", integrations: "sap erp trust", implementation: "rollout erp stories", "why-spendos": "suite erp stories",
    agents: "agents watch trust", aiera: "aiera graph trust", "knowledge-graph": "graph trust agents", lab: "watch agents contact",
    industries: "lens stories trust", "cg-pack": "cpg lens stories", trust: "trust erp aiera", customers: "stories lens contact",
    resources: "stories watch suite", guides: "suite trust stories", glossary: "spendos buying shouldcost", about: "about trust stories",
    careers: "about spendos stories", contact: "trust rollout stories"
  };
  // With a contact inbox set in assets/site-config.js the site is live, so the preview wording goes.
  var LIVE = !!String(((window.AER_CONFIG || {}).contactEmail) || "").trim();
  var PREVIEW = LIVE ? "Aiera points you to the page that answers this." : "This is a preview. On the live site, Aiera answers in words and links the page.";
  var slug = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "home";
  if (slug === "index") slug = "home";
  var ctx = { page: slug, industry: null };
  var listeners = [], trigger = null, isOpen = false, engine = null;

  function topics() {
    var t = (doc.body && doc.body.getAttribute("data-aiera-topics")) || BY_SLUG[slug] || (/^(industry|story)-/.test(slug) ? "lens stories trust" : /^agent-/.test(slug) ? "agents watch trust" : "spendos lens trust");
    var keys = t.split(/[\s,]+/).filter(function (k) { return QS[k]; });
    if (ctx.industry && /consumer|cpg|food|beverage/i.test(ctx.industry) && keys.indexOf("cpg") < 0) keys.unshift("cpg");
    return keys.slice(0, 3);
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function linkRow(k) { var q = QS[k]; return '<li><a class="aiera-q" href="' + esc(q[2]) + '"><span>' + esc(q[0]) + '</span><span class="aiera-to">' + esc(q[1]) + " →</span></a></li>"; }
  function match(text) {
    var words = String(text).toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2; });
    var scored = Object.keys(QS).map(function (k) {
      var hay = (QS[k][0] + " " + QS[k][1] + " " + QS[k][3]).toLowerCase(), s = 0;
      words.forEach(function (w) { if (hay.indexOf(w) > -1) s += w.length > 4 ? 2 : 1; });
      if (QS[k][0].toLowerCase() === String(text).toLowerCase().trim()) s += 100;
      return [k, s];
    }).filter(function (r) { return r[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; });
    return scored.slice(0, 3).map(function (r) { return r[0]; });
  }

  // ---------- Shell ----------
  var w = doc.createElement("div");
  w.className = "aiera"; w.id = "aiera";
  w.innerHTML =
    '<button class="aiera-bar" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="aiera-pop" aria-label="Ask Aiera about SpendOS or your industry">' +
      '<i class="aiera-mk" aria-hidden="true"></i><span class="aiera-bar-t" aria-hidden="true"><span class="aiera-bar-l">Ask Aiera about SpendOS or your industry</span><span class="aiera-bar-s">Ask Aiera</span></span><kbd class="aiera-kbd" aria-hidden="true">⌘K</kbd></button>' +
    '<div class="aiera-pop" id="aiera-pop" role="dialog" aria-modal="false" aria-labelledby="aiera-title" hidden>' +
      '<div class="aiera-hd"><span class="aiera-title" id="aiera-title"><i class="aiera-mk" aria-hidden="true"></i>Ask Aiera</span>' +
        '<button class="aiera-x" type="button" aria-label="Close Ask Aiera"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></button></div>' +
      '<div class="aiera-body" id="aiera-panel"></div>' +
      '<form class="aiera-form" autocomplete="off"><label class="aiera-sr" for="aiera-in">Ask Aiera a question</label>' +
        '<input id="aiera-in" class="aiera-in" type="text" placeholder="Ask in your own words" enterkeyhint="send">' +
        '<button class="aiera-send" type="submit" aria-label="Ask"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" stroke-width="1.6" fill="none"/></svg></button></form>' +
    "</div>";
  var spacer = doc.createElement("div"); spacer.className = "aiera-spacer"; spacer.setAttribute("aria-hidden", "true");
  var bar = w.querySelector(".aiera-bar"), pop = w.querySelector(".aiera-pop"), body = w.querySelector("#aiera-panel"),
      form = w.querySelector(".aiera-form"), input = w.querySelector(".aiera-in"), closeBtn = w.querySelector(".aiera-x");
  var MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (!MAC) w.querySelector(".aiera-kbd").textContent = "Ctrl K";
  function fixKbd() { if (!MAC) doc.querySelectorAll(".ask kbd").forEach(function (k) { if (k.textContent === "⌘K") k.textContent = "Ctrl K"; }); }

  // ---------- Preview engine ----------
  function previewEngine(el, api) {
    el.innerHTML = '<p class="aiera-lead">Ask about SpendOS, an agent or your industry. Aiera links the page that answers it.</p>' +
      '<div class="aiera-sug"><p class="aiera-h" id="aiera-sug-h">Suggested questions</p><ul class="aiera-list" aria-labelledby="aiera-sug-h">' + api.suggestions().map(linkRow).join("") + "</ul></div>" +
      '<div class="aiera-ans" aria-live="polite"></div>' +
      '<p class="aiera-note">' + PREVIEW + "</p>";
    var ans = el.querySelector(".aiera-ans"), sug = el.querySelector(".aiera-sug"), lead = el.querySelector(".aiera-lead");
    return {
      ask: function (q) {
        var keys = match(q); sug.hidden = true; lead.hidden = true;
        ans.innerHTML = '<p class="aiera-you"><span class="aiera-sr">You asked: </span>' + esc(q) + "</p>" +
          (keys.length ? '<p class="aiera-h">Pages that answer this</p><ul class="aiera-list">' + keys.map(linkRow).join("") + "</ul>"
                       : '<p class="aiera-miss">' + (LIVE ? "Aiera links the page that answers this." : "Aiera answers this in words on the live site, and links the right page.") + '</p><p class="aiera-h">Suggested questions</p><ul class="aiera-list">' + api.suggestions().map(linkRow).join("") + "</ul>");
        api.emit({ question: q, answer: keys.length ? "" : null, links: keys.map(function (k) { return { title: QS[k][1], href: QS[k][2] }; }) });
      }
    };
  }
  var api = {
    ask: function (q) { if (engine) engine.ask(q); },
    context: function () { return { page: ctx.page, industry: ctx.industry }; },
    suggestions: topics,
    emit: function (a) { listeners.forEach(function (cb) { try { cb(a); } catch (e) {} }); }
  };
  var usingPreview = true;
  function mount(fn) { usingPreview = fn === previewEngine; body.innerHTML = ""; engine = fn(body, api) || { ask: function () {} }; }

  // ---------- Open, close, focus ----------
  function open(q) {
    if (!engine) mount(previewEngine);
    if (!isOpen) {
      trigger = doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : bar;
      isOpen = true; pop.hidden = false; w.classList.add("is-open"); bar.setAttribute("aria-expanded", "true");
    }
    if (typeof q === "string" && q.trim()) { input.value = ""; engine.ask(q.trim()); }
    setTimeout(function () { input.focus({ preventScroll: true }); }, 0);
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; w.classList.remove("is-open"); pop.hidden = true; bar.setAttribute("aria-expanded", "false");
    var t = trigger; trigger = null;
    if (t && t.focus && doc.contains(t) && t.offsetParent !== null) t.focus({ preventScroll: true }); else bar.focus({ preventScroll: true });
  }
  bar.addEventListener("click", function () { open(); });
  closeBtn.addEventListener("click", close);
  form.addEventListener("submit", function (e) { e.preventDefault(); var q = input.value.trim(); if (!q) return; engine.ask(q); input.value = ""; });
  pop.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.stopPropagation(); close(); return; }
    if (e.key !== "Tab") return;
    var f = [].slice.call(pop.querySelectorAll("a[href], button, input")).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  doc.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === "k" || e.key === "K")) { e.preventDefault(); if (isOpen) close(); else { trigger = doc.activeElement; open(); } }
    else if (e.key === "Escape" && isOpen) close();
  });
  // Every in-page "Ask Aiera" trigger: [data-ask] or [data-ask="the page's question"]
  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-ask]");
    if (t && !w.contains(t)) { e.preventDefault(); trigger = t; open(t.getAttribute("data-ask") || undefined); return; }
    if (isOpen && (e.target === w || (!w.contains(e.target) && window.innerWidth > 640))) close();   // w itself is the phone scrim
  });

  // ---------- Hide while menus are open, and on phones while a form field has focus ----------
  function menusOpen() {
    return root.classList.contains("aer-overlay") ||
      !!doc.querySelector('.drawer.open, .mob.open, #nav.open, .menu-btn[aria-expanded="true"], #burger[aria-expanded="true"]');
  }
  var fieldFocus = false;
  function sync() { var hide = menusOpen() || (fieldFocus && window.innerWidth <= 640); w.classList.toggle("is-hidden", hide); if (hide && isOpen) close(); }
  doc.addEventListener("focusin", function (e) { var el = e.target; fieldFocus = !w.contains(el) && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/^(checkbox|radio|range|button|submit)$/.test(el.type || ""); sync(); });
  doc.addEventListener("focusout", function () { setTimeout(function () { var el = doc.activeElement; fieldFocus = !!el && !w.contains(el) && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName); sync(); }, 0); });
  var mo = new MutationObserver(sync);

  function attach() {
    if (doc.getElementById("aiera")) return;
    doc.body.appendChild(spacer); doc.body.appendChild(w);
    // the spacer keeps the bar off the last line of the page; it takes the color of what sits above it
    var prev = spacer.previousElementSibling, bg = "";
    while (prev && !bg) { var cs = getComputedStyle(prev); if (cs.position !== "fixed" && cs.display !== "none" && cs.backgroundColor !== "rgba(0, 0, 0, 0)") bg = cs.backgroundColor; prev = prev.previousElementSibling; }
    spacer.style.background = bg || getComputedStyle(doc.body).backgroundColor;
    fixKbd();
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    mo.observe(doc.body, { attributes: true, subtree: true, attributeFilter: ["class", "aria-expanded"] });
    sync();
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", attach); else attach();

  window.AskAiera = {
    open: open, close: close,
    setContext: function (c) { c = c || {}; if (c.page) ctx.page = c.page; if ("industry" in c) ctx.industry = c.industry; if (usingPreview && !isOpen) engine = null; },
    onAnswer: function (cb) { if (typeof cb === "function") listeners.push(cb); },
    mount: function (fn) { if (typeof fn === "function") mount(fn); }
  };
})();
