// 03 — "The same request, without the chase." (Framer section g79iA7kZk)
// SpendOSFlow (X14.tsx, verbatim) + the black wedge that joins the dark Bento section below.
import React from "react"
import SpendOSFlow from "../framer/X14.tsx"
import "./03-flow.css"

const asset = (f) => `${import.meta.env.BASE_URL}assets/${f}`

// Instance props of cYlwPvdid, read from Framer
const FLOW_PROPS = {
  title: "The same request,",
  titleLine2: "without the chase.",
  titleSize: 48,
  titleSizeMobile: 34,
  titleWeight: 280,
  titleSpacing: -0.01,
  titleLeading: 1.1,
  steps: true,
  subtitle:
    "A laptop order, start to finish. See how it moves today, and how it moves on Aerchain.",
  oldLabel: "Old way",
  newLabel: "Aerchain way",
  oldCaption: "Six tools. Four approvers. Two weeks.",
  newCaption: "One connected flow. One human decision.",
  theme: "Light",
  start: "Play old → Aerchain",
  accent: "#FF5A1F",
  background: "",
  loadFonts: true,
}

export default function Flow() {
  return (
    <section className="s-flow" data-section="flow" data-cursor="">
      <div className="container s-flow__inner">
        <div className="s-flow__comp">
          <SpendOSFlow {...FLOW_PROPS} />
        </div>
      </div>
      <img
        className="s-flow__wedge"
        src={asset("wedge-black.png")}
        alt=""
        aria-hidden="true"
        width="170"
        height="50"
        decoding="async"
      />
    </section>
  )
}
