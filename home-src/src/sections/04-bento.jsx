// 04 — "SpendOS changes three things." (Framer section sbTGLDWOL "z")
// SpendOSBento (Sas.tsx, verbatim): header scrolls by, then band + tabs + dashboard pin (position: sticky)
// inside a 100vh + 3 × 90vh track. No ancestor here may set overflow hidden/auto in the block axis.
import React from "react"
import SpendOSBento from "../framer/Sas.tsx"
import "./04-bento.css"

const asset = (f) => `${import.meta.env.BASE_URL}assets/${f}`

// Instance props of pi8UlgCpX, read from Framer. Links mapped per PLAN §10
// (Framer: buttonLink "/spendos", ctaLink "/knowledge-hub").
const BENTO_PROPS = {
  tiles: true,
  tileStrength: 0.1,
  theme: "Dark",
  buttonLabel: "Explore SpendOS",
  buttonLink: "spendos.html",
  ctaLabel: "See what SpendOS reads",
  ctaLink: "knowledge-graph.html",
  freedomImage: { src: asset("bento-freedom.png"), alt: "" },
  judgmentImage: { src: asset("bento-judgment.png"), alt: "" },
  foresightImage: { src: asset("bento-foresight.png"), alt: "" },
  titleLine1: "SpendOS changes",
  titleLine2: "three things.",
  line2Tone: "Same",
  lineGap: 0,
  titleSize: 48,
  titleSizeMobile: 34,
  titleWidth: 0,
  subheading:
    "One policy decides where agents act alone and where a person decides.",
  navOffset: 64,
  topSpace: 80,
  mode: "Scroll",
  stepLength: 90,
  interval: 6.5,
  accent: "#FF6A1F",
  background: "",
  radius: 28,
  loadFonts: true,
}

export default function Bento() {
  return (
    <section className="s-bento" data-section="bento">
      <div className="s-bento__inner">
        <SpendOSBento {...BENTO_PROPS} />
      </div>
    </section>
  )
}
