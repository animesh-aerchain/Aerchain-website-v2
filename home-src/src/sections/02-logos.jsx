import React from "react"
import Ticker from "../components/Ticker.jsx"
import "./02-logos.css"

// Framer NBBOKUh81: "Trusted by" + logo ticker (velocity 50 px/s, left, no hover slow-down).
const asset = (f) => `${import.meta.env.BASE_URL}assets/${f}`

const LOGOS = [
  ["meta", "Meta"],
  ["wework", "WeWork"],
  ["reliance", "Reliance"],
  ["unilever", "Unilever"],
  ["nse", "NSE"],
  ["tata-communications", "Tata Communications"],
  ["hcg", "HCG"],
  ["ega", "EGA"],
  ["jde-peets", "JDE Peet's"],
  ["jio", "Jio"],
].map(([f, alt]) => ({ src: asset(`logo-${f}.png`), alt, width: 125.73, height: 80 }))

export default function Logos() {
  return (
    <section className="logos" data-section="logos" id="4th_fold_09" data-cursor="">
      <div className="container logos__inner">
        <div className="logos__row">
          <p className="logos__label">Trusted by</p>
          <Ticker className="logos__ticker" items={LOGOS} gap={10} velocity={50} label="Customer logos" />
        </div>
      </div>
    </section>
  )
}
