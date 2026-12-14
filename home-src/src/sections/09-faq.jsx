// 09 — FAQ (Framer section Ps3w0uswH)
// FAQ (Faq.tsx, verbatim). Framer leaves contactUrl and the item-3 linkUrl unset; they are
// connected here to the live site's contact and integrations pages (PLAN §10).
import React from "react"
import FAQ from "../framer/Faq.tsx"
import "./09-faq.css"

// Instance props of Q0sOcRAlF, read from Framer
const FAQ_PROPS = {
  kicker: "FAQ",
  title: "Questions, answered.",
  note: "Anything else, our team will walk you through it.",
  contactLabel: "Talk to us →",
  contactUrl: "contact.html",
  items: [
    {
      q: "What is Aerchain?",
      a: "Aerchain makes Spend OS, the operating system for every dollar your enterprise spends.\n\nMost procurement software waits for you to act. Spend OS doesn't. It runs the operational work on its own, brings everything your enterprise knows to every decision, and spots the next opportunity before anyone thinks to look. It comes to you only when a decision truly needs you.",
    },
    {
      q: "What problem does Aerchain solve?",
      a: "Every wave of procurement technology solved a data problem. Excel digitised information. RPA automated set steps. Orchestrators connected systems and workflows. Each made data easier to store, move or reach. None of them made it think.\n\nA decade of pricing history, negotiation outcomes and category trends sits inside your systems, and nothing puts it to work. Spend OS closes that gap. Procurement has never lacked talent, only a system that lets that talent think instead of getting stuck in grunt work.",
    },
    {
      q: "How does Aerchain work with our existing systems?",
      a: "Aerchain connects to your P2P, ERP, CLM, catalogs, vendor discovery and enterprise data systems. It adds an intelligent execution layer on top, so nothing gets ripped out.",
      linkLabel: "Explore integrations →",
      linkUrl: "integrations.html",
    },
    {
      q: "Is Aerchain built for enterprise procurement?",
      a: "Yes. Aerchain is built for complex, high-stakes enterprise environments, with governance, security, auditability and human oversight built into how agents work. It runs in production with global enterprises such as Unilever, JDE Peet's and Meta.",
    },
    {
      q: "What makes Aerchain different from other sourcing software?",
      a: "Enterprises like Reliance, AB InBev and EGA have evaluated Aerchain against nearly every other option, and they choose it for the outcomes.\n\nSpend OS owns category strategy end to end. It defines the strategy, prescribes action as markets move, and executes down to the individual commodity, without anyone having to ask.",
    },
    {
      q: "Why does this matter now?",
      a: "Because procurement finally gets to think.\n\nBrilliant procurement minds still spend hours comparing three quotes in three formats. With Aerchain, that work disappears. What's left is the work you were hired for: the negotiations, the category strategy, the call only a person can make. Autonomous when it can be. Human where it should be.",
    },
  ],
  openFirst: true,
  bg: "rgba(245, 247, 250, 0)",
  fg: "#191B1D",
  muted: "rgb(33, 33, 33)",
  faint: "rgb(0, 0, 0)",
  rule: "rgb(166, 165, 157)",
  accent: "#FF5A1F",
  displayFont: "'Bricolage Grotesque', 'Helvetica Neue', Arial, sans-serif",
  monoFont: "'Geist Mono', ui-monospace, Menlo, monospace",
}

export default function Faq() {
  return (
    <section className="s-faq" data-section="faq" data-cursor="">
      <div className="container s-faq__inner">
        <div className="s-faq__col">
          <FAQ {...FAQ_PROPS} />
        </div>
      </div>
    </section>
  )
}
