// 05 — Knowledge Hub (Framer section tSyPOkHjL)
// KnowledgeHubScroll (A.tsx, verbatim): a 100vh + scrollLength track with a sticky screen inside.
// No ancestor here may set overflow hidden/auto/clip in the block axis, or the pin breaks.
import React, { useEffect, useRef, useState } from "react"
import KnowledgeHubScroll from "../framer/A.tsx"
import "./05-knowledge.css"

const asset = (f) => `${import.meta.env.BASE_URL}assets/${f}`

// Instance props of pv3IG_OEs, read from Framer. The two links have no url on the instance
// (Framer renders href="#"); mapped to the live pages per PLAN §10.
export const KNOWLEDGE_PROPS = {
  title: "SpendOS watches your contracts, prices and suppliers",
  titleSize: 56,
  titleSizeMobile: 34,
  titleWeight: 300,
  titleFont: "Newsreader, 'Times New Roman', serif",
  titleColor: "#ECEFF3",
  subtitle:
    "The Knowledge Hub links every supplier, item, contract, price and market index you buy against.",
  subtitleSize: 18,
  subtitleWeight: 400,
  subtitleColor: "#91979E",
  links: [
    { label: "60 agents each run one step of source to pay.", url: "agents.html" },
    { label: "Your ERP stays the system of record.", url: "integrations.html" },
  ],
  linkSize: 16,
  linkColor: "#ECEFF3",
  titleAnim: "Words",
  titleAnimTime: 0.9,
  leftWidth: 50,
  splitBelow: 1000,
  loadFonts: true,
  chatImage: { src: asset("knowledge-chat.png"), alt: "" },
  chatBg: "rgb(56, 56, 56)",
  chatOverlay: 0.25,
  chatRadius: 24,
  glassBlur: 18,
  scrollLength: 300,
  navOffset: 64,
  smooth: true,
  preview: 0.92,
  hubLabel: "Knowledge Hub",
  ghostCount: 64,
  ghostOpacity: 0.26,
  sources: [
    { title: "Your ERP", icon: "erp" },
    { title: "Contracts & rate cards", icon: "doc" },
    { title: "Orders, receipts & invoices", icon: "box" },
    { title: "Supplier records", icon: "people" },
    { title: "Market indices", icon: "chart" },
    { title: "Requests from people", icon: "inbox" },
  ],
  entities: [
    { name: "Item", icon: "item" },
    { name: "Contract", icon: "contract" },
    { name: "Supplier", icon: "supplier" },
    { name: "Price", icon: "price" },
    { name: "Plant", icon: "plant" },
    { name: "Person", icon: "person" },
    { name: "Policy", icon: "policy" },
  ],
  insights: [
    {
      title: "Consolidation opportunity",
      body: "Three plants buy the same bearing from four suppliers, at prices up to 22% apart.",
      sources: "1, 3, 4",
      links: "Supplier, Item, Plant, Price",
    },
    {
      title: "Copper down 6% this month",
      body: "Two cable contracts are linked to the copper index and reprice on the 1st.",
      sources: "2, 5",
      links: "Contract, Price",
    },
    {
      title: "Freight above the market",
      body: "The Chicago to Dallas lane is billed 12% above this week's spot rate.",
      sources: "2, 3, 5",
      links: "Supplier, Contract, Price, Policy",
    },
    {
      title: "Contract expiring in 21 days",
      body: "Orbit Catering asks for +14% at renewal. The brief is ready for the category lead.",
      sources: "2, 4",
      links: "Supplier, Contract, Person",
    },
    {
      title: "Invoice above contract",
      body: "INV-2231 is billed 8% over the agreed rate. Payment is held, the dispute is ready.",
      sources: "2, 3",
      links: "Contract, Price, Policy, Person",
    },
  ],
  background: "",
  card: "rgba(20,21,23,0.92)",
  cardEdge: "rgba(197,203,210,0.12)",
  ink: "#ECEFF3",
  muted: "#7E858B",
  line: "#5B6065",
  globe: "#E1E6EB",
  orange: "rgb(249, 96, 24)",
  sansFont: '"Bricolage Grotesque", -apple-system, "SF Pro Text", system-ui, sans-serif',
  monoFont: '"Geist Mono", ui-monospace, monospace',
}

// A.tsx needs roughly 900 px of pinned height when it stacks its words above the story
// (below splitBelow = 1000 px). That fits a tall window (iPad portrait); on phones and short
// tablets the hub in the middle is squeezed to nothing. Layout per stack width W and window
// height H:
//   W >= 1000            -> Framer layout, untouched (split, words left).
//   W < 1000, H >= 1200  -> Framer layout, untouched (stacked, words inside the pin).
//   760 <= W < 1000      -> words rendered here above the track; the pin keeps the split
//                           layout (caption left 40 %, story right) so the hub has room.
//   W < 760              -> words rendered here; the pin holds the stacked story only.
const SPLIT = KNOWLEDGE_PROPS.splitBelow
const TALL = 1200
const NARROW = 760
function useLayoutMode(ref) {
  const calc = () => {
    if (typeof window === "undefined") return "framer"
    const w = ref.current ? ref.current.offsetWidth : window.innerWidth
    if (w >= SPLIT || window.innerHeight >= TALL) return "framer"
    return w >= NARROW ? "split" : "stacked"
  }
  const [mode, setMode] = useState(calc)
  useEffect(() => {
    const f = () => setMode(calc())
    f()
    const ro = new ResizeObserver(f)
    if (ref.current) ro.observe(ref.current)
    window.addEventListener("resize", f)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", f)
    }
  }, [])
  return mode
}

function Words({ split }) {
  const p = KNOWLEDGE_PROPS
  return (
    <div className={"s-knowledge__words" + (split ? " is-split" : "")}>
      <h2 className="s-knowledge__title">{p.title}</h2>
      <p className="s-knowledge__sub">{p.subtitle}</p>
      <div className="s-knowledge__links">
        {p.links.map((l) => (
          <a key={l.label} href={l.url} className="s-knowledge__link">
            <span>{l.label}</span>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="square" aria-hidden="true">
              <path d="M3 8h9M8.5 4l4 4-4 4" />
            </svg>
          </a>
        ))}
      </div>
    </div>
  )
}

export default function Knowledge() {
  const ref = useRef(null)
  const mode = useLayoutMode(ref)
  const props =
    mode === "framer"
      ? KNOWLEDGE_PROPS
      : {
          ...KNOWLEDGE_PROPS,
          title: "",
          subtitle: "",
          links: [],
          ...(mode === "split" ? { splitBelow: 0, leftWidth: 40 } : null),
        }
  return (
    <section className="s-knowledge" data-section="knowledge">
      <div className="container s-knowledge__inner">
        <div className="s-knowledge__stack" ref={ref}>
          {mode !== "framer" && <Words split={mode === "split"} />}
          <KnowledgeHubScroll {...props} />
        </div>
      </div>
    </section>
  )
}
