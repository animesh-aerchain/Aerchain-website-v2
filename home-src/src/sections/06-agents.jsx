// 06 — Agents (Framer instance fe9oqc5NT of component Z6CCqpnJP "5th fold 2", variant uNPsMK0_e)
// AgentGrid (N1.tsx, verbatim): on desktop a sticky intro track (100vh + introLength vh).
// No ancestor here may set overflow hidden/auto/clip in the block axis, or the pin breaks.
import React, { useEffect, useRef, useState } from "react"
import AgentGrid from "../framer/N1.tsx"
import "./06-agents.css"

// Instance props of mn1rSnnTP, read from Framer. buttonLink mapped per PLAN §10 (Framer: "/agents").
export const AGENTS_PROPS = {
  heading: "An agent runs each step of the sourcing cycle.",
  headingSize: 48,
  headingSizeMobile: 34,
  subhead:
    "Six agents take a request from intake to award, inside the limits you set. When one needs a person, it stops and asks.",
  buttonLabel: "Meet the agents",
  buttonLink: "agents.html",
  agents: [
    { name: "Intake agents", line: "Capture the request and match it to a budget and a policy.", glyph: "intake", ref: "REQ-0418", title: "Request matched to cost centre FAC-22.", detail: "Facilities request for 40 desks. Budget and policy checked.", asks: false, decision: "", done: "Handled by the Intake agent" },
    { name: "Sourcing agents", line: "Run the RFx and invite the right suppliers.", glyph: "sourcing", ref: "RFQ-0912", title: "RFQ sent to 4 approved suppliers.", detail: "Packaging, 3-bid policy. Invitations out, deadline Friday.", asks: false, decision: "", done: "Handled by the Sourcing agent" },
    { name: "Bid analysis agents", line: "Score every bid on price, terms and risk.", glyph: "bid", ref: "RFQ-0912", title: "Cheapest bid ships 9 days late.", detail: "14% under the next bid, but a 21-day lead time against a 12-day SLA.", asks: true, decision: "accept or disqualify", done: "" },
    { name: "Negotiation agents", line: "Run the rounds up to your walk-away price.", glyph: "negotiation", ref: "NEG-0331", title: "Supplier held at 8% over target.", detail: "Round 3 of 4. Walk-away price reached on 2 of 5 lines.", asks: true, decision: "accept or hold the line", done: "" },
    { name: "E-auction agents", line: "Run the auction and watch the reserve.", glyph: "auction", ref: "EA-0207", title: "Auction closed 6% under reserve.", detail: "Corrugated board. 5 bidders, 14 rounds, winner inside policy.", asks: false, decision: "", done: "Handled by the E-auction agent" },
    { name: "Award agents", line: "Model the split and raise the award.", glyph: "award", ref: "AW-1180", title: "Best split puts 72% on one supplier.", detail: "Policy caps any supplier at 60%. The next-best split costs 1.8% more.", asks: true, decision: "approve or rebalance", done: "" },
  ],
  interval: 2,
  gridHeight: 770,
  breakpoint: 900,
  radius: 4,
  theme: "Dark",
  intro: true,
  introTrigger: "Scroll",
  introLength: 180,
  titleTrace: true,
  titleTraceTime: 1.8,
  titleTraceLine: 0.3,
  traceOpacity: 0.3,
  navOffset: 64,
  introDuration: 4.5,
  loadFonts: true,
  serifFont: "'Newsreader', Georgia, serif",
  sansFont: "'Special Gothic', 'Inter', system-ui, sans-serif",
  monoFont: "'Geist Mono', ui-monospace, monospace",
  dPage: "rgb(25, 27, 29)",
  dCard: "#2B2E31",
  dCardOpen: "#191B1D",
  dInk: "#F7F9FB",
  dInkMuted: "#A3AAB0",
  dOrange: "#FF5A1F",
  dQueue: "#ECEFF3",
  dQueueInk: "#191B1D",
  dQueueMuted: "#6C7277",
  dFieldBg: "#191B1D",
  dFieldLine: "#C5CBD2",
  dFieldBeam: "#FF5A1F",
}

// Framer's gridHeight (770) assumes a tall window: on a 900 px laptop the pinned screen
// (100vh - navOffset) is shorter than header + grid, so the heading sits under the nav for the
// whole pin. Keep 770 where it fits; otherwise shrink the grid (not below 460) so header and
// grid share the pinned screen. Only the desktop grid (>= breakpoint) uses gridHeight.
const GRID_MAX = AGENTS_PROPS.gridHeight
const GRID_MIN = 460
function useFittedGridHeight(ref) {
  const [h, setH] = useState(GRID_MAX)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const header = el.querySelector("h2")?.parentElement
      const headerH = header ? header.offsetHeight : 180
      // pinned box is centred in (100vh - navOffset); keep >= 16 px clear of the ~81 px nav
      const avail = window.innerHeight - AGENTS_PROPS.navOffset - headerH - 2 * (81 - AGENTS_PROPS.navOffset + 16)
      setH(Math.round(Math.min(GRID_MAX, Math.max(GRID_MIN, avail))))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    window.addEventListener("resize", fit)
    document.fonts?.ready?.then(fit)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", fit)
    }
  }, [ref])
  return h
}

export default function Agents() {
  const ref = useRef(null)
  // Framer uses gridHeight 770 at every window height; keep it exact.
  const gridHeight = AGENTS_PROPS.gridHeight
  return (
    <section id="agents" className="s-agents" data-section="agents" data-cursor="">
      <div className="container s-agents__inner">
        <div className="s-agents__stack" ref={ref}>
          <AgentGrid {...AGENTS_PROPS} gridHeight={gridHeight} />
        </div>
      </div>
    </section>
  )
}
