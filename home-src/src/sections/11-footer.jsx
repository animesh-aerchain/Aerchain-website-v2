// 11 — Footer (Framer section TCdlFnMfj)
// Footer (Footer.tsx, verbatim) renders bare <a> without href; the link rewriter maps them by text
// inside [data-section="footer"] to the live site's pages (PLAN §10).
import React, { useEffect, useState } from "react"
import Footer from "../framer/Footer.tsx"
import "./11-footer.css"

const asset = (f) => `${import.meta.env.BASE_URL}assets/${f}`

// Instance props of ngu0P_PQM, read from Framer
const FOOTER_PROPS = {
  columns: [
    { title: "Product", links: "Spend OS, Intake, Sourcing, Bid analysis, Negotiation, E-auction, Award, Integrations" },
    { title: "Solutions", links: "Tail spend, Sourcing events, Category strategy, Supplier onboarding, Contract renewals" },
    { title: "Trust", links: "Security, Trust Center, Data privacy, Responsible AI" },
    { title: "Resources", links: "Customer stories, Blog, Guides, Events, Press" },
    { title: "Company", links: "About, Careers, Contact, Book a demo" },
  ],
  wordmark: "aerchain",
  logo: { src: asset("aerchain-logo-footer.svg"), alt: "" },
  legal: "Terms of use, Privacy policy, Cookie policy, Security policy, Cookie settings",
  social: "LinkedIn, X, YouTube",
  copyright: "© 2026 Aerchain. All rights reserved.",
  padX: 80,
  bg: "rgba(18, 18, 18, 0)",
  fg: "#EDEDE7",
  muted: "#9B9B93",
  faint: "#64645E",
  rule: "#262626",
  mark: "#EDEDE7",
  displayFont: "'Bricolage Grotesque', 'Helvetica Neue', Arial, sans-serif",
  monoFont: "'Geist Mono', ui-monospace, Menlo, monospace",
}

// Framer uses padX 80 at every width (the page crops below 1200). On smaller screens the
// container already gives the page margin, so the footer's own side padding steps down.
// Footer.tsx switches to 2 columns when its content box is under 900 px, so 1200-1439 uses 40.
const PADX = [
  ["(min-width: 1440px)", 80],
  ["(min-width: 1200px)", 40],
  ["(min-width: 768px)", 24],
]
const padXNow = () => {
  if (typeof window === "undefined" || !window.matchMedia) return 80
  for (const [q, v] of PADX) if (window.matchMedia(q).matches) return v
  return 0
}

export default function FooterSection() {
  const [padX, setPadX] = useState(padXNow)
  useEffect(() => {
    const mqs = PADX.map(([q]) => window.matchMedia(q))
    const on = () => setPadX(padXNow())
    mqs.forEach((m) => m.addEventListener("change", on))
    return () => mqs.forEach((m) => m.removeEventListener("change", on))
  }, [])

  return (
    <section className="s-footer" data-section="footer" data-cursor="">
      <div className="container s-footer__inner">
        <div className="s-footer__col">
          <div className="s-footer__row">
            <Footer {...FOOTER_PROPS} padX={padX} />
          </div>
        </div>
      </div>
    </section>
  )
}
