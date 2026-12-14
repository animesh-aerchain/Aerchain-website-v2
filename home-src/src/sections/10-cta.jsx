// 10 — Final CTA (Framer section mvnLBRmu4)
// TileMosaic (Bg.tsx, verbatim) behind a two-column text card. The "Book a demo" button has no
// link in Framer; it goes to the live site's contact page.
import React from "react"
import TileMosaic from "../framer/Bg.tsx"
import "./10-cta.css"

const asset = (f) => `${import.meta.env.BASE_URL}assets/${f}`

// Instance props of GTX_gRZH5, read from Framer
const MOSAIC_PROPS = {
  image: { src: asset("cta-skyline.jpg"), alt: "" },
  tileWidth: 8,
  tileHeight: 8,
  gap: 2,
  saturation: 1.1,
  contrast: 1,
  brightness: -0.08,
  hover: false,
  motion: "fade",
  radius: 140,
  tone: 0.35,
  flipSpeed: 0.34,
  reveal: true,
  revealDuration: 2.2,
  // Gaps between the tiles: muted from Framer's #0D0D0D at the owner's request (2026-12-14), so the grid reads quieter.
  background: "#070707",
  emptyTile: "#1A1A18",
}

export default function Cta() {
  return (
    <section className="s-cta" data-section="cta">
      <div className="s-cta__bg" aria-hidden="true">
        <TileMosaic {...MOSAIC_PROPS} />
      </div>
      <div className="s-cta__fg">
        <div className="s-cta__pad">
          <div className="s-cta__card">
            <div className="s-cta__left">
              <h2 className="s-cta__title">One platform for every procurement decision you make</h2>
            </div>
            <div className="s-cta__right">
              <p className="s-cta__text">
                Unify sourcing execution, category intelligence, and proactive spend control in one agentic AI
                platform.
              </p>
              <a className="s-cta__btn" href="contact.html">
                Book a demo
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
