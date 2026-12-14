// 07 — Customer quotes (Framer section uunH80ENV)
// CustomerQuotes (As.tsx, verbatim) inside the "1440" frame FsdQeCTvw → b8F7jbyGX.
import React from "react"
import CustomerQuotes from "../framer/As.tsx"
import "./07-quotes.css"

const asset = (f) => `${import.meta.env.BASE_URL}assets/${f}`

// Instance props of IMJQ56R86, read from Framer. Framer sets no story `link`; the links below
// connect each story to its page on the live site (PLAN §10) and show the component's own
// "Read the story →" affordance.
const QUOTES_PROPS = {
  intro: "Procurement leaders say what changed, and their finance teams measured it.",
  stories: [
    {
      company: "AB InBev",
      person: "Ronan Gaeti",
      role: "Sr. Global Director, AB InBev",
      quote: "Aerchain revolutionized our invoice processing, cutting time from days to minutes.",
      image: { src: asset("customer-abinbev.png"), alt: "" },
      stat: "97%",
      statLine: "less time to process an invoice.",
      measure:
        "30 minutes per invoice, down from about 10 days. Measured from invoice arrival to approval for payment.",
      link: "story-ab-inbev.html",
    },
    {
      company: "Manjushree",
      person: "Ayanish Sen",
      role: "Head of Purchase, Manjushree",
      quote: "Aerchain dramatically increased our auction efficiency, with 87% vendor participation.",
      image: { src: asset("customer-manjushree.png"), alt: "" },
      stat: "4.5%",
      statLine: "hard cash savings in e-auctions.",
      measure:
        "87% of invited suppliers bid. Savings are measured against the last price paid for the same items.",
      link: "story-manjushree.html",
    },
    {
      company: "Cars24",
      person: "Anupam Iyer",
      role: "Supply Chain Director, Cars24",
      quote: "Aerchain revolutionized our P2P operations at Cars24, increasing procurement efficiency multi-fold.",
      image: { src: asset("customer-cars24.png"), alt: "" },
      stat: "99%",
      statLine: "of invited people use SpendOS to buy.",
      measure: "Procure to pay runs end to end on SpendOS, and payments stay in the ERP.",
      link: "story-cars24.html",
    },
    {
      company: "Across our customers",
      person: "Kiran Kumar Reddy G",
      role: "Principal Category Manager, FCA",
      quote:
        "The interesting shift here is from AI helping procurement teams to AI actually participating in the workflow.",
      image: { src: asset("customer-fca.png"), alt: "" },
      stat: "$67B",
      statLine: "of enterprise spend runs on SpendOS.",
      measure: "1 in 5 of APAC's top 50 enterprises run procurement on SpendOS.",
      link: "customers.html",
    },
  ],
  autoAdvance: true,
  interval: 7,
  introSize: 17,
  quoteSize: 60,
  statSize: 132,
  imageDim: 0.45,
  imageWidth: 50,
  breakpoint: 900,
  serifFont: '"Newsreader", "Times New Roman", serif',
  sansFont: '"Bricolage Grotesque", "Inter", system-ui, sans-serif',
  background: "#EBEBEB",
  ink: "#2E2E2E",
  muted: "#4A4A4A",
  soft: "#8A8A8A",
  accent: "#FF5A1F",
  loadFonts: true,
}

export default function Quotes() {
  return (
    <section className="s-quotes" data-section="quotes" data-cursor="">
      <div className="container s-quotes__inner">
        <div className="s-quotes__col">
          <CustomerQuotes {...QUOTES_PROPS} />
        </div>
      </div>
    </section>
  )
}
