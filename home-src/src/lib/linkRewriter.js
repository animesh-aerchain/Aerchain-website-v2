// Fixes hrefs produced by verbatim Framer code components, from outside (PLAN §10).
// 1. a[href^="/industries/<slug>"] -> industry-<slug>.html
// 2. footer anchors without href -> mapped page by link text (unmapped items stay without href)
// 3. safety net for Framer page paths that have a static .html twin

const FOOTER_LINKS = {
  // Product
  "spend os": "spendos.html",
  intake: "agent-intake.html",
  sourcing: "agent-sourcing.html",
  "bid analysis": "agent-bid-analysis.html",
  negotiation: "agent-negotiation.html",
  "e-auction": "agent-e-auction.html",
  award: "agent-award.html",
  integrations: "integrations.html",
  // Solutions (closest existing pages)
  "tail spend": "buying.html",
  "sourcing events": "sourcing.html",
  "supplier onboarding": "suppliers.html",
  "contract renewals": "suppliers.html",
  // Trust
  security: "trust.html",
  "trust center": "trust.html",
  "data privacy": "trust.html",
  "responsible ai": "trust.html",
  // Resources
  "customer stories": "customers.html",
  blog: "resources.html",
  guides: "guides.html",
  // Company
  about: "about.html",
  careers: "careers.html",
  contact: "contact.html",
  "book a demo": "contact.html",
}

// Footer "Security" appears twice: under Trust (-> trust.html) and as "Security policy" in legal
// (no page). Only exact text matches are mapped, so legal/social items keep no href.

const PATHS = {
  "/": "index.html",
  "/spendos": "spendos.html",
  "/agents": "agents.html",
  "/knowledge-hub": "knowledge-graph.html",
  "/customers": "customers.html",
  "/resources": "resources.html",
  "/contact": "contact.html",
  "/integrations": "integrations.html",
}

const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase()

function rewrite(root) {
  if (!root) return
  // 1. industry explore links
  root.querySelectorAll('a[href^="/industries/"]').forEach((a) => {
    const slug = a.getAttribute("href").replace(/^\/industries\//, "").replace(/[/?#].*$/, "")
    if (slug) a.setAttribute("href", `industry-${slug}.html`)
  })
  // 2. footer links without href
  root.querySelectorAll('[data-section="footer"] a:not([href])').forEach((a) => {
    const target = FOOTER_LINKS[norm(a.textContent)]
    if (target) a.setAttribute("href", target)
  })
  // 3. safety net
  root.querySelectorAll('a[href^="/"]').forEach((a) => {
    const href = a.getAttribute("href")
    const [path, hash = ""] = href.split("#")
    const mapped = PATHS[path.replace(/\/$/, "") || "/"]
    if (mapped) a.setAttribute("href", mapped + (hash ? `#${hash}` : ""))
  })
}

/** Starts rewriting under `root`; returns a cleanup function. */
export function startLinkRewriter(root) {
  if (!root || typeof MutationObserver === "undefined") return () => {}
  let timer = 0
  const run = () => {
    timer = 0
    rewrite(root)
  }
  rewrite(root)
  const mo = new MutationObserver(() => {
    if (!timer) timer = window.setTimeout(run, 60)
  })
  mo.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] })
  // A component may re-render an href back between debounced passes: fix it right before a click.
  const onClick = () => rewrite(root)
  root.addEventListener("click", onClick, true)
  return () => {
    mo.disconnect()
    root.removeEventListener("click", onClick, true)
    if (timer) window.clearTimeout(timer)
  }
}

export { rewrite as rewriteLinks }
