import React, { useEffect } from "react"
import Nav from "./sections/00-nav.jsx"
import Hero from "./sections/01-hero.jsx"
import Logos from "./sections/02-logos.jsx"
import Flow from "./sections/03-flow.jsx"
import Bento from "./sections/04-bento.jsx"
import Knowledge from "./sections/05-knowledge.jsx"
import Agents from "./sections/06-agents.jsx"
import Quotes from "./sections/07-quotes.jsx"
import Industry from "./sections/08-industry.jsx"
import Faq from "./sections/09-faq.jsx"
import Cta from "./sections/10-cta.jsx"
import Footer from "./sections/11-footer.jsx"
import CursorFollower from "./components/CursorFollower.jsx"
import SectionBoundary from "./components/SectionBoundary.jsx"
import { startLinkRewriter } from "./lib/linkRewriter.js"

export default function App() {
  useEffect(() => startLinkRewriter(document.getElementById("root")), [])

  return (
    <>
      <SectionBoundary name="nav"><Nav /></SectionBoundary>
      <main className="page">
        <SectionBoundary name="hero"><Hero /></SectionBoundary>
        <SectionBoundary name="logos"><Logos /></SectionBoundary>
        <SectionBoundary name="flow"><Flow /></SectionBoundary>
        <SectionBoundary name="bento"><Bento /></SectionBoundary>
        {/* Framer frames byrFsQwqv ("spendOs") and FEfS28oKq render at 0 height: kept only as an anchor */}
        <div id="spendos" aria-hidden="true" style={{ height: 0 }} />
        <SectionBoundary name="knowledge"><Knowledge /></SectionBoundary>
        <SectionBoundary name="agents"><Agents /></SectionBoundary>
        <SectionBoundary name="quotes"><Quotes /></SectionBoundary>
        <SectionBoundary name="industry"><Industry /></SectionBoundary>
        <SectionBoundary name="faq"><Faq /></SectionBoundary>
        <SectionBoundary name="cta"><Cta /></SectionBoundary>
        <SectionBoundary name="footer"><Footer /></SectionBoundary>
      </main>
      <CursorFollower />
    </>
  )
}
