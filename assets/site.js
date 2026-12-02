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
  var MARK = '<svg viewBox="173.48 -4.79 45.58 45.58" aria-hidden="true"><path fill="#EF5433" d="M215.623 10.6178C217.276 10.4378 218.47 8.95643 218.289 7.30836C218.109 5.66028 216.623 4.47064 214.969 4.6506C213.316 4.83056 212.123 6.31194 212.303 7.96001C212.484 9.60808 213.97 10.7977 215.623 10.6178Z"/><path fill="#EF5433" d="M219.041 24.9371C219.172 18.2538 216.354 10.1499 208.984 14.7512C208.367 14.9899 208.011 14.9065 207.686 14.45C206.757 12.7716 206.043 11.0535 205.157 9.29362C198.506 -7.76489 190.911 1.98905 182.886 12.0878C164.97 35.176 173.409 45.4016 201.651 25.1265C202.637 24.4294 204.616 22.9688 205.326 22.9082C206.075 22.787 206.387 23.3932 206.951 24.6643C207.5 25.9638 208.412 27.8089 209.245 29.1254C214.066 38.4494 219.404 36.2879 219.041 24.9787V24.9371ZM197.805 21.4629C194.253 23.6773 190.878 26.3881 186.973 28.0059C185.273 28.7144 182.795 27.9339 182.183 26.5586C181.489 24.4313 183.969 21.2999 185.185 19.093C186.595 16.5811 188.467 14.3439 190.261 12.0669C192 9.82025 194.362 6.49189 197.638 7.94485C200.264 9.43191 201.343 13.5464 202.845 16.028C203.523 17.1021 203.502 17.8655 202.314 18.5134C200.876 19.4283 199.316 20.4664 197.833 21.4458L197.807 21.4629H197.805ZM217.059 25.8634C216.979 27.144 216.736 31.9821 215.099 29.6767C213.579 26.8295 211.909 23.2795 210.423 20.2429C209.843 18.6914 213.461 18.0663 214.4 18.3277C217.028 19.2919 217.119 23.4254 217.059 25.8388V25.8634Z"/><path fill="#EF5433" d="M218.851 22.0615C218.834 21.9762 218.808 21.7413 218.801 21.6277C218.808 21.6523 218.848 22.0122 218.851 22.0615Z"/></svg>';
  /* The Aerchain logo (owner's file assets/svg/aerchain-logo.svg). Letters take the bar's text colour; the Ai symbol stays orange. MARK is the symbol alone (site icons). */
  var LOGO = '<svg class="logo" viewBox="0 0 255 36" aria-hidden="true"><path fill="currentColor" d="M5.77874 34.4864C5.5032 35.0907 5.22766 35.4942 4.95402 35.6969C4.67848 35.8977 4.26612 36 3.71504 36H1.03185C0.34395 36 0 35.7822 0 35.3446C0 35.176 0.0855124 34.8899 0.258438 34.4883L15.7856 2.52136C16.3006 1.47948 16.6787 0.799411 16.9201 0.479268C17.1614 0.159124 17.454 0 17.798 0C18.1077 0 18.3738 0.159124 18.598 0.479268C18.8222 0.799411 19.1909 1.47948 19.7078 2.52136L35.3907 34.4864C35.5618 34.8899 35.6492 35.176 35.6492 35.3427C35.6492 35.7803 35.2881 35.9981 34.566 35.9981H31.6776C31.1265 35.9981 30.7237 35.8977 30.4652 35.695C30.2068 35.4923 29.9237 35.0907 29.6139 34.4845L17.6954 9.37887L5.77874 34.4864Z"/><path fill="currentColor" d="M61.6991 31.3456C61.8701 31.4991 61.9575 31.8003 61.9575 32.2454V34.8691C61.9575 35.3143 61.872 35.6155 61.6991 35.7689C61.5261 35.9223 61.2354 36 60.8211 36H41.2692C40.8568 36 40.5642 35.9223 40.3913 35.7689C40.2183 35.6155 40.1328 35.3143 40.1328 34.8691V1.13092C40.1328 0.68575 40.2183 0.384551 40.3913 0.231109C40.5642 0.0776679 40.8568 0 41.2692 0H60.7698C61.1822 0 61.4748 0.0776679 61.6477 0.231109C61.8188 0.384551 61.9062 0.68575 61.9062 1.13092V3.75458C61.9062 4.19975 61.8207 4.50095 61.6477 4.65439C61.4748 4.80783 61.1841 4.8855 60.7698 4.8855H45.9116C45.6702 4.8855 45.5068 4.92907 45.4213 5.01431C45.3358 5.09956 45.2921 5.24542 45.2921 5.45191V14.863C45.2921 15.1036 45.3339 15.2665 45.4213 15.3517C45.5068 15.437 45.6702 15.4805 45.9116 15.4805H59.0159C59.4282 15.4805 59.7209 15.5582 59.8919 15.7116C60.0629 15.8651 60.1503 16.1663 60.1503 16.6115V19.1821C60.1503 19.5931 60.0648 19.8849 59.8919 20.0573C59.719 20.2296 59.4282 20.3149 59.0159 20.3149H45.9116C45.6702 20.3149 45.5068 20.3585 45.4213 20.4437C45.3358 20.5289 45.2921 20.6748 45.2921 20.8813V30.55C45.2921 30.7565 45.3339 30.9023 45.4213 30.9876C45.5068 31.0728 45.6702 31.1164 45.9116 31.1164H60.8211C61.2335 31.1164 61.5261 31.1941 61.6991 31.3475V31.3456Z"/><path fill="currentColor" d="M74.184 35.767C74.011 35.9204 73.7203 35.9981 73.306 35.9981H70.4176C70.0053 35.9981 69.7126 35.9204 69.5397 35.767C69.3668 35.6136 69.2812 35.3124 69.2812 34.8672V1.13092C69.2812 0.68575 69.3668 0.384551 69.5397 0.231109C69.7126 0.0776679 70.0053 0 70.4195 0H80.2725C90.0741 0 94.9749 3.72048 94.9749 11.1595C94.9749 13.6279 94.3554 15.6586 93.1183 17.2536C91.8812 18.8487 90.1596 20.0232 87.9591 20.7771L96.8315 34.4561C97.107 34.8331 97.2438 35.1589 97.2438 35.4336C97.2438 35.6401 97.1488 35.7859 96.9607 35.8712C96.7706 35.9564 96.4875 36 96.1094 36H93.0651C92.4798 36 92.0504 35.9148 91.7748 35.7424C91.4993 35.5719 91.1724 35.1949 90.7943 34.6115L81.3024 19.595C81.0953 19.3204 80.9927 19.0817 80.9927 18.8752C80.9927 18.6005 81.2511 18.4471 81.7661 18.413C86.9595 17.8655 89.5553 15.5506 89.5553 11.4702C89.5553 9.13829 88.7382 7.43338 87.1039 6.35361C85.4697 5.27384 83.1058 4.73395 80.0102 4.73395H75.0581C74.8168 4.73395 74.6533 4.77752 74.5678 4.86277C74.4823 4.94801 74.4386 5.11092 74.4386 5.35151V34.871C74.4386 35.3161 74.3531 35.6173 74.1802 35.7708L74.184 35.767Z"/><path fill="currentColor" d="M128.814 27.6725C129.192 27.3732 129.485 27.2235 129.692 27.2235C129.829 27.2235 129.968 27.2728 130.105 27.3732C130.241 27.4736 130.363 27.5891 130.466 27.7217L131.961 29.7165C132.132 29.9154 132.22 30.1484 132.22 30.4136C132.22 30.5462 132.168 30.6883 132.066 30.8379C131.963 30.9876 131.807 31.1448 131.602 31.3115C129.778 32.808 127.724 33.9636 125.438 34.7763C123.15 35.5908 120.751 35.9981 118.241 35.9981C114.87 35.9981 111.784 35.2347 108.981 33.7041C106.178 32.1753 103.959 30.048 102.326 27.322C100.692 24.5961 99.875 21.5386 99.875 18.1478C99.875 14.7569 100.692 11.6331 102.326 8.87308C103.959 6.11492 106.195 3.94591 109.032 2.36603C111.868 0.789939 115.041 0 118.549 0C121.025 0 123.389 0.416754 125.643 1.24647C127.895 2.07809 129.899 3.20901 131.653 4.63734C131.997 4.87034 132.168 5.1204 132.168 5.3856C132.168 5.61861 132.066 5.88381 131.859 6.18312L130.363 8.1286C130.087 8.49421 129.812 8.67796 129.538 8.67796C129.331 8.67796 129.04 8.54536 128.66 8.27826C127.182 7.18144 125.582 6.31762 123.862 5.68491C122.142 5.05409 120.337 4.73774 118.446 4.73774C116.005 4.73774 113.777 5.30415 111.765 6.43317C109.753 7.56409 108.162 9.14208 106.993 11.1709C105.823 13.1997 105.239 15.4919 105.239 18.0511C105.239 20.6104 105.815 22.7548 106.967 24.7817C108.118 26.8087 109.701 28.3961 111.714 29.5441C113.726 30.6902 115.97 31.2642 118.446 31.2642C122.332 31.2642 125.789 30.0669 128.816 27.6744L128.814 27.6725Z"/><path fill="currentColor" d="M166.578 35.767C166.405 35.9204 166.114 35.9981 165.7 35.9981H162.812C162.399 35.9981 162.107 35.9204 161.934 35.767C161.761 35.6136 161.675 35.3124 161.675 34.8672V20.5195C161.675 20.313 161.632 20.169 161.546 20.0819C161.461 19.9966 161.295 19.9531 161.056 19.9531H143.98C143.739 19.9531 143.575 19.9966 143.49 20.0819C143.404 20.1671 143.36 20.313 143.36 20.5195V34.8672C143.36 35.3124 143.275 35.6136 143.102 35.767C142.929 35.9204 142.638 35.9981 142.224 35.9981H139.336C138.923 35.9981 138.631 35.9204 138.458 35.767C138.285 35.6136 138.199 35.3124 138.199 34.8672V1.13092C138.199 0.68575 138.285 0.384551 138.458 0.231109C138.634 0.0776679 138.927 0 139.339 0H142.228C142.64 0 142.933 0.0776679 143.106 0.231109C143.277 0.384551 143.364 0.68575 143.364 1.13092V14.5012C143.364 14.7076 143.408 14.8611 143.493 14.9634C143.579 15.0657 143.742 15.1168 143.984 15.1168H161.06C161.299 15.1168 161.462 15.0657 161.55 14.9634C161.635 14.8611 161.679 14.7057 161.679 14.5012V1.13092C161.679 0.68575 161.765 0.384551 161.937 0.231109C162.107 0.0776679 162.399 0 162.812 0H165.7C166.114 0 166.405 0.0776679 166.578 0.231109C166.749 0.384551 166.836 0.68575 166.836 1.13092V34.8672C166.836 35.3124 166.751 35.6136 166.578 35.767Z"/><path fill="currentColor" d="M250.101 0.223532C250.272 0.0738792 250.564 0 250.978 0H253.867C254.279 0 254.572 0.0738792 254.743 0.223532C254.914 0.373185 255.001 0.664913 255.001 1.09682V34.3538C255.001 35.4506 254.657 36 253.97 36C253.694 36 253.401 35.892 253.092 35.6761C252.782 35.4601 252.352 35.0528 251.801 34.4542L230.856 10.5704V34.3538C230.856 34.7857 230.771 35.0775 230.598 35.2271C230.425 35.3768 230.134 35.4506 229.72 35.4506H226.832C226.419 35.4506 226.127 35.3768 225.954 35.2271C225.781 35.0775 225.695 34.7876 225.695 34.3538V1.64618C225.695 1.08167 225.781 0.666807 225.954 0.399705C226.129 0.132604 226.404 0 226.782 0C227.058 0 227.35 0.107977 227.66 0.323932C227.97 0.539886 228.382 0.947169 228.897 1.54578L249.842 25.4296V1.09682C249.842 0.664913 249.928 0.373185 250.101 0.223532Z"/><path fill="#EF5433" d="M215.623 10.6178C217.276 10.4378 218.47 8.95643 218.289 7.30836C218.109 5.66028 216.623 4.47064 214.969 4.6506C213.316 4.83056 212.123 6.31194 212.303 7.96001C212.484 9.60808 213.97 10.7977 215.623 10.6178Z"/><path fill="#EF5433" d="M219.041 24.9371C219.172 18.2538 216.354 10.1499 208.984 14.7512C208.367 14.9899 208.011 14.9065 207.686 14.45C206.757 12.7716 206.043 11.0535 205.157 9.29362C198.506 -7.76489 190.911 1.98905 182.886 12.0878C164.97 35.176 173.409 45.4016 201.651 25.1265C202.637 24.4294 204.616 22.9688 205.326 22.9082C206.075 22.787 206.387 23.3932 206.951 24.6643C207.5 25.9638 208.412 27.8089 209.245 29.1254C214.066 38.4494 219.404 36.2879 219.041 24.9787V24.9371ZM197.805 21.4629C194.253 23.6773 190.878 26.3881 186.973 28.0059C185.273 28.7144 182.795 27.9339 182.183 26.5586C181.489 24.4313 183.969 21.2999 185.185 19.093C186.595 16.5811 188.467 14.3439 190.261 12.0669C192 9.82025 194.362 6.49189 197.638 7.94485C200.264 9.43191 201.343 13.5464 202.845 16.028C203.523 17.1021 203.502 17.8655 202.314 18.5134C200.876 19.4283 199.316 20.4664 197.833 21.4458L197.807 21.4629H197.805ZM217.059 25.8634C216.979 27.144 216.736 31.9821 215.099 29.6767C213.579 26.8295 211.909 23.2795 210.423 20.2429C209.843 18.6914 213.461 18.0663 214.4 18.3277C217.028 19.2919 217.119 23.4254 217.059 25.8388V25.8634Z"/><path fill="#EF5433" d="M218.851 22.0615C218.834 21.9762 218.808 21.7413 218.801 21.6277C218.808 21.6523 218.848 22.0122 218.851 22.0615Z"/></svg>';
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
      feat: ["Most forwarded", "Five kinds of platform compared, and where SpendOS fits."],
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

  // keep what parts.js put on AER (AER.replay); only set the reduced-motion flag
  window.AER = window.AER || {}; window.AER.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
})();
