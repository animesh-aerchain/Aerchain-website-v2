/* Aerchain site · shared nav, drawers, mobile menu and footer.
   One source of truth for that markup: build/stamp.py runs the render functions below in Node and writes the HTML into
   every page between <!-- nav:start --> / <!-- nav:end --> and <!-- foot:start --> / <!-- foot:end -->.
   In the browser this file renders the markup only when a page has not been stamped, then attaches behavior.
   Ask Aiera lives in assets/aiera-widget.js; this file loads it when a page's <head> does not. */
var AERNAV = (function () {
  // Footer legal links. The values in assets/site-config.js (window.AER_CONFIG.legal) win; stamp.py loads that file
  // before this one in Node, so the static footers follow it too. A link with no URL is left out of the footer.
  var LEGAL = { terms: "", privacy: "", cookies: "", linkedin: "" };
  var LEGAL_NAMES = [["terms", "Terms"], ["privacy", "Privacy"], ["cookies", "Cookies"], ["linkedin", "LinkedIn"]];
  var HREF = {
    "All products": "products.html", "Guided buying": "buying.html", "Sourcing": "sourcing.html", "Negotiation": "negotiation.html",
    "Should-cost": "should-cost.html", "Suppliers and contracts": "suppliers.html", "Integrations": "integrations.html", "Implementation": "implementation.html",
    "The journey": "agents.html", "All agents": "agents.html", "Aiera": "aiera.html", "Knowledge Hub": "knowledge-graph.html", "Walkthroughs": "lab.html",
    "A request becomes a purchase order": "lab.html#request-to-po", "Quotes become one comparison": "lab.html#quote-comparison",
    "A negotiation runs its rounds": "lab.html#negotiation", "An award is modeled and signed": "lab.html#award",
    "Consumer goods": "industry-consumer-goods.html", "Industrial manufacturing": "industry-manufacturing.html", "Manufacturing": "industry-manufacturing.html",
    "Conglomerates and infrastructure": "industry-infrastructure.html", "Infrastructure": "industry-infrastructure.html",
    "Pharma and life sciences": "industry-pharma.html", "Pharma": "industry-pharma.html", "Chemicals": "industry-chemicals.html", "Automotive": "industry-automotive.html",
    "Energy and utilities": "industry-energy.html", "Retail": "industry-retail.html", "Healthcare providers": "industry-healthcare.html", "Healthcare": "industry-healthcare.html",
    "Technology": "industry-technology.html", "Banking and financial services": "industry-financial-services.html", "Financial services": "industry-financial-services.html",
    "All industries and the lens": "industries.html",
    "Global food and beverage group": "story-food-beverage.html", "Reliance": "story-reliance.html", "JDE Peet's": "story-jde-peets.html", "All stories": "customers.html",
    "All resources": "resources.html", "Customer stories": "customers.html", "Why SpendOS": "why-spendos.html", "Briefings": "guides.html", "Glossary": "glossary.html",
    "The words we use": "glossary.html", "SpendOS": "spendos.html", "Trust": "trust.html", "About": "about.html", "Careers": "careers.html", "Contact": "contact.html"
  };
  var HUB = { products: "products.html", agents: "agents.html", industries: "industries.html", resources: "resources.html" };
  var ALL = { products: "See all products", agents: "See all agents", industries: "See all industries", resources: "See all resources" };
  var FEAT = { products: "story-reliance.html", agents: "lab.html#negotiation", industries: "industries.html#lens", resources: "why-spendos.html" };
  var MARK = '<svg viewBox="0 0 132 144" aria-hidden="true"><path fill="#F55A00" d="M93.125 72.5439L63.5273 144H0L58.7432 52.6934L93.125 72.5439ZM93.166 72.6396L131.928 95.0195V144H93.125V72.5439L93.166 72.6396ZM93.127 72.543L64.6387 44.0527L93.127 0V72.543Z"/></svg>';
  /* The Aerchain logo (mark + wordmark, from the original brand file). The wordmark takes the text colour of its bar. */
  var LOGO = '<svg class="logo" viewBox="0 0 540 98" aria-hidden="true"><path fill="#F55A00" d="M62.85 48.96 42.876 97.186H0l39.647-61.624zm.028.065L89.039 64.13v33.057H62.851V48.96zm-.026-.065L43.625 29.731 62.852 0z"/><path fill="currentColor" d="M492.487 87.718V32.63h30.465q16.902 0 16.902 16.902v38.186h-14.398V48.489q0-3.339-3.339-3.339h-15.232v42.568zm-29.139-64.165V9.468h15.024v14.085zm.313 64.165V32.63h14.398v55.088zm-42.763 0q-16.902 0-16.902-16.589 0-16.59 16.902-16.589h14.398v-6.05q0-3.339-3.338-3.339h-22.119v-7.824l6.26-4.696h16.693q16.902 0 16.902 16.902v38.186zm-2.504-15.859q0 3.34 3.339 3.34h13.563v-9.6h-13.563q-3.339 0-3.339 3.34zM345.59 87.718V10.512h14.398V32.63h16.067q16.902 0 16.902 16.902v38.186h-14.398v-39.23q0-3.338-3.339-3.338h-15.232v42.568zm-54.216-16.902V49.532q0-16.901 16.902-16.901h19.406l6.26 4.694v7.825h-24.831q-3.339 0-3.339 3.339v23.37q0 3.34 3.339 3.34h24.831v7.824l-6.26 4.695h-19.406q-16.902 0-16.902-16.902m-41.145 16.902V39.725q3.86-7.095 14.815-7.095h11.268l6.26 4.695v7.825h-13.667q-3.13 0-4.278 1.565v41.003zm-60.522-16.902V49.532q0-16.901 16.902-16.901h13.563q16.902 0 16.902 16.901v15.963h-32.969v6.364q0 3.34 3.338 3.34h27.544v7.824l-6.26 4.695h-22.118q-16.902 0-16.902-16.902m14.398-16.38h18.571v-5.947q0-3.339-3.339-3.339h-11.894q-3.338 0-3.338 3.339zm-88.066 30.465 21.388-69.172h22.954L181.769 84.9l-1.878 2.817h-12.52l-4.382-14.606h-28.17l-4.382 14.606h-12.52zm22.849-25.353h20.032l-9.181-30.256h-1.67z"/></svg>';
  var CHEV = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>';
  var DRAWERS = {
    products: { title: "Five products run on one Knowledge Hub.", text: "What you can buy. Each one runs on the same Knowledge Hub and the same agents.",
      feat: ["Customer story", "Reliance runs sourcing on SpendOS, from SAP requisition to PO."],
      cols: [["The five products", [["All products", ""], ["Guided buying", "Intake and orchestration, tail spend"], ["Sourcing", "Autonomous sourcing, RFx"], ["Negotiation", "Agent-run rounds, e-auctions"], ["Should-cost", "Should-cost analysis"], ["Suppliers and contracts", "Supplier management, CLM, invoice matching"]]],
             ["How it fits your systems", [["Integrations", "SAP, Oracle, Microsoft Dynamics and more"], ["Implementation", "One business first, then wave by wave"]]]] },
    agents: { title: "Meet the agents, then watch them work.", text: "Who does the work, and five narrated walkthroughs on sample data.",
      feat: ["Walkthrough", "Watch a negotiation run, round by round."],
      cols: [["Meet the agents", [["The journey", "One request through every agent"], ["Aiera", "One assistant, every channel"], ["Knowledge Hub", "The record behind every agent"]]],
             ["Watch them work", [["A request becomes a purchase order", ""], ["Quotes become one comparison", ""], ["A negotiation runs its rounds", ""], ["An award is modeled and signed", ""]]]] },
    industries: { title: "Built around how your industry buys.", text: "Customer stories sit next to the industry they prove.",
      feat: ["Industry lens", "Pick your industry and size. See where your spend leaks, category by category."],
      cols: [["Industries that make and move", [["Consumer goods", ""], ["Industrial manufacturing", ""], ["Automotive", ""], ["Chemicals", ""], ["Pharma and life sciences", ""], ["Energy and utilities", ""]]],
             ["Industries that serve and sell", [["Retail", ""], ["Healthcare providers", ""], ["Technology", ""], ["Banking and financial services", ""], ["Conglomerates and infrastructure", ""], ["All industries and the lens", ""]]],
             ["Stories from customers", [["Global food and beverage group", "€606M under management"], ["Reliance", "Sourcing from SAP requisition to PO"], ["JDE Peet's", "Guided buying into SAP ECC"], ["All stories", ""]]]] },
    resources: { title: "Proof and reading, in one place.", text: "For the champion building the internal case, and the skeptic doing homework.",
      feat: ["Most forwarded", "The landscape, simplified: five kinds of platform, one map."],
      cols: [["Proof from customers", [["Customer stories", "Results with how they are measured"], ["Why SpendOS", "When it fits, and when it does not yet"]]],
             ["Read and watch", [["Briefings", "Six short briefings"], ["Walkthroughs", "Agents at work, narrated"], ["The words we use", "A procurement glossary"]]]] }
  };
  var FOOT = [
    ["Product", ["SpendOS", "All products", "Guided buying", "Sourcing", "Negotiation", "Should-cost", "Suppliers and contracts", "Integrations", "Implementation"]],
    ["Agents", ["All agents", "Aiera", "Knowledge Hub", "Walkthroughs"]],
    ["Industries", ["Consumer goods", "Manufacturing", "Automotive", "Chemicals", "Pharma", "Energy and utilities", "Retail", "Healthcare", "Technology", "Financial services", "Infrastructure"]],
    ["Resources", ["All resources", "Customer stories", "Why SpendOS", "Briefings", "Glossary"]],
    ["Company", ["Trust", "About", "Careers", "Contact", "Experience SpendOS"]]
  ];
  var THESIS = "Autonomous when it can be. Human where it should be.";

  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function exp(slug) { return "contact.html?topic=experience&amp;from=" + encodeURIComponent(slug || "home"); }
  function href(l, slug) { return l === "Experience SpendOS" ? exp(slug) : esc(HREF[l] || "#"); }

  function legalUrls() {
    var g = typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : {});
    var c = (g.AER_CONFIG && g.AER_CONFIG.legal) || {};
    var out = {}; LEGAL_NAMES.forEach(function (k) { out[k[0]] = String(c[k[0]] || LEGAL[k[0]] || "").trim(); });
    return out;
  }
  function legal() {
    var u = legalUrls();
    return LEGAL_NAMES.filter(function (k) { return u[k[0]] && u[k[0]] !== "#"; }).map(function (k) {
      var ext = /^https?:/.test(u[k[0]]) && k[0] === "linkedin";
      return '<a href="' + esc(u[k[0]]) + '"' + (ext ? ' rel="noopener"' : "") + ">" + k[1] + "</a>";
    }).join("");
  }
  function nav(page, slug) {
    var cur = function (k) { return page === k ? ' aria-current="page"' : ""; };
    var dd = function (k, l) { return '<button class="nl" type="button" data-dw="' + k + '" aria-expanded="false" aria-controls="dw-' + k + '"' + cur(k) + ">" + l + CHEV + "</button>"; };
    return '<div class="nav-in">' +
      '<a class="mark" href="./" aria-label="Aerchain home">' + LOGO + "</a>" +
      '<nav class="nav-links" aria-label="Main">' +
        '<a class="nl" href="spendos.html"' + cur("spendos") + ">SpendOS</a>" +
        dd("products", "Products") + dd("agents", "Agents") + dd("industries", "Industries") + dd("resources", "Resources") +
        '<span class="nav-sep" aria-hidden="true"></span>' +
        '<a class="nl" href="trust.html"' + cur("trust") + ">Trust</a>" +
      "</nav>" +
      '<a class="btn btn-ink btn-s nav-cta" href="' + exp(slug) + '">Experience SpendOS</a>' +
      '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="mob">Menu</button>' +
    "</div>";
  }
  function drawer(k, slug) {
    var d = DRAWERS[k];
    return '<div class="drawer" id="dw-' + k + '" role="region" aria-label="' + k.charAt(0).toUpperCase() + k.slice(1) + '"><div class="dw">' +
      '<div class="dw-side"><a class="dw-all" href="' + HUB[k] + '">' + ALL[k] + ' →</a><p class="h3 dw-t">' + esc(d.title) + "</p><p>" + esc(d.text) + "</p>" +
      '<a class="dw-feat cham" href="' + FEAT[k] + '"><span class="micro">' + d.feat[0] + "</span><b>" + esc(d.feat[1]) + '</b><span class="go">Read more →</span></a></div>' +
      '<div class="dw-grid">' + d.cols.map(function (c) {
        return '<div class="dw-col"><span class="dw-h">' + c[0] + "</span>" + c[1].map(function (i) {
          return '<a class="dl" href="' + href(i[0], slug) + '"><b>' + esc(i[0]) + "</b>" + (i[1] ? "<small>" + esc(i[1]) + "</small>" : "") + "</a>";
        }).join("") + "</div>";
      }).join("") + "</div></div></div>";
  }
  function mob(slug) {
    var L = [["./", "Home"], ["spendos.html", "SpendOS"], ["products.html", "Products"], ["agents.html", "Agents"], ["industries.html", "Industries"], ["resources.html", "Resources"], ["trust.html", "Trust"], ["about.html", "Company"]];
    return '<div class="mob" id="mob">' + L.map(function (l) { return '<a href="' + l[0] + '">' + l[1] + "</a>"; }).join("") +
      '<a class="btn btn-signal" href="' + exp(slug) + '">Experience SpendOS</a></div>';
  }
  function chrome(page, slug) { return '<header class="nav" data-stamped>' + nav(page, slug) + "</header>" + Object.keys(DRAWERS).map(function (k) { return drawer(k, slug); }).join("") + mob(slug); }
  function foot(slug) {
    return '<div class="wrap"><div class="foot-cols">' +
      '<div class="foot-brand">' + LOGO + "<p>" + THESIS + "</p></div>" +
      FOOT.map(function (c) { return '<div><p class="foot-h micro">' + c[0] + "</p><ul>" + c[1].map(function (i) { return '<li><a href="' + href(i, slug) + '">' + esc(i) + "</a></li>"; }).join("") + "</ul></div>"; }).join("") +
      '</div><div class="foot-word" aria-hidden="true"><div class="fw"></div></div>' +
      '<div class="foot-legal"><span>© 2026 Aerchain. All rights reserved.</span>' + (function (l) { return l ? '<nav aria-label="Legal">' + l + "</nav>" : ""; })(legal()) + "</div></div>";
  }
  return { nav: nav, drawer: drawer, mob: mob, chrome: chrome, foot: foot, legal: legal, DRAWERS: DRAWERS };
})();
if (typeof module !== "undefined" && module.exports) module.exports = AERNAV;

(function () {
  if (typeof document === "undefined") return;
  var page = document.body.dataset.page || "home";
  var SLUG = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "home";
  if (SLUG === "index" && page !== "library") SLUG = "home";   // the release serves Home as index.html

  // Render only what stamp.py has not already written into the page, so a page never shows two navs or footers.
  var nav = document.querySelector("header.nav");
  if (!nav) {
    document.body.insertAdjacentHTML("afterbegin", AERNAV.chrome(page, SLUG));
    nav = document.querySelector("header.nav");
  }
  var foot = document.querySelector("footer.foot");
  if (foot && !foot.hasAttribute("data-stamped") && !foot.children.length) foot.innerHTML = AERNAV.foot(SLUG);
  // Legal links set in site-config.js after the footer was stamped: redraw them, so the config file alone is enough.
  var lg = document.querySelector("footer.foot .foot-legal");
  if (lg && window.AER_CONFIG) {
    var ln = AERNAV.legal(), cur = lg.querySelector("nav");
    if ((cur ? cur.innerHTML : "") !== ln) { if (cur) cur.remove(); if (ln) lg.insertAdjacentHTML("beforeend", '<nav aria-label="Legal">' + ln + "</nav>"); }
  }

  // Ask Aiera: one widget on every page. Load it when the <head> does not already carry it.
  if (!window.AskAiera && !document.querySelector('script[src*="aiera-widget.js"]')) {
    var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "assets/aiera-widget.css"; document.head.appendChild(css);
    var js = document.createElement("script"); js.src = "assets/aiera-widget.js"; document.body.appendChild(js);
  }

  // Drawers
  var root = document.documentElement, openK = null, hoverAt = 0;
  var mb = nav.querySelector(".menu-btn"), mobEl = document.getElementById("mob");
  function overlay() { root.classList.toggle("aer-overlay", !!openK || (mobEl && mobEl.classList.contains("open"))); }
  function setDrawer(k) {
    openK = k;
    document.querySelectorAll(".drawer").forEach(function (d) { d.classList.toggle("open", d.id === "dw-" + k); });
    document.querySelectorAll("[data-dw]").forEach(function (b) { b.setAttribute("aria-expanded", b.dataset.dw === k ? "true" : "false"); });
    nav.classList.toggle("is-open", !!k); overlay();
  }
  nav.addEventListener("click", function (e) {
    var b = e.target.closest("[data-dw]");
    // a click that lands right after hover switched to this drawer keeps it open instead of closing it
    if (b) setDrawer(openK === b.dataset.dw && Date.now() - hoverAt > 600 ? null : b.dataset.dw);
    if (e.target.closest("[data-ask]")) setDrawer(null);
  });
  nav.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse") return;
    var b = e.target.closest("[data-dw]");
    if (b && openK && openK !== b.dataset.dw) { hoverAt = Date.now(); setDrawer(b.dataset.dw); }
  });
  document.addEventListener("click", function (e) { if (openK && !e.target.closest(".nav, .drawer")) setDrawer(null); });

  // Mobile menu
  function setMob(o) { if (!mobEl || !mb) return; mobEl.classList.toggle("open", o); mb.setAttribute("aria-expanded", o ? "true" : "false"); nav.classList.toggle("mob-open", o); mb.textContent = o ? "Close" : "Menu"; overlay(); }
  if (mb) mb.addEventListener("click", function () { setMob(!mobEl.classList.contains("open")); });
  if (mobEl) mobEl.addEventListener("click", function (e) { if (e.target.closest("[data-ask]")) setMob(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (openK) setDrawer(null); if (mobEl && mobEl.classList.contains("open")) { setMob(false); mb.focus(); } } });

  // Nav theme follows the section under it
  var secs = [].slice.call(document.querySelectorAll("[data-nav]"));
  function onScroll() {
    var y = 40, theme = "light";
    for (var i = 0; i < secs.length; i++) { var r = secs[i].getBoundingClientRect(); if (r.top <= y && r.bottom > y) { theme = secs[i].dataset.nav; break; } }
    nav.classList.toggle("is-dark", theme === "dark");
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Reveals: one per section, on the headline and the section's one graphic
  var rv = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("rv-on");
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.01 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  // Every link to the contact form carries the page it came from, so the form can match that context
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="contact.html"]'); if (!a || SLUG === "contact") return;
    var u = new URL(a.getAttribute("href"), location.href); if (!u.searchParams.has("from")) { u.searchParams.set("from", SLUG); a.setAttribute("href", "contact.html" + u.search + u.hash); }
  }, true);
  document.addEventListener("submit", function (e) {
    var f = e.target; if (!/contact\.html/.test(f.getAttribute("action") || "") || f.querySelector('[name="from"]')) return;
    f.insertAdjacentHTML("beforeend", '<input type="hidden" name="from" value="' + SLUG + '">');
  }, true);

  window.AER = { reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches };
})();
