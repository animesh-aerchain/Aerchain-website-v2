// 08 — Industry picker (Framer section n4VgxrLlf)
// IndustryPicker (X19_1.tsx, verbatim). Its "Explore" link is `${exploreBase}${slug}`; the link
// rewriter (src/lib/linkRewriter.js) turns /industries/<slug> into the live page industry-<slug>.html.
import React from "react"
import IndustryPicker from "../framer/X19_1.tsx"
import "./08-industry.css"

const asset = (f) => `${import.meta.env.BASE_URL}assets/${f}`
const img = (f) => ({ src: asset(f), alt: "" })

// Instance props of IAgbCFXwg, read from Framer
const INDUSTRY_PROPS = {
  title: "Every industry buys differently,\nso see what SpendOS can give back.",
  subtitle: "Pick your industry and your company’s size.",
  theme: "Light",
  accent: "#FF5A1F",
  background: "",
  exploreBase: "/industries/",
  automotiveImage: img("industry-automotive.png"),
  manufacturingImage: img("industry-manufacturing.png"),
  chemicalsImage: img("industry-chemicals.png"),
  pharmaImage: img("industry-pharma.png"),
  fmcgImage: img("industry-fmcg.png"),
  bfsiImage: img("industry-bfsi.png"),
  healthcareImage: img("industry-healthcare.png"),
  techImage: img("industry-tech.png"),
  retailImage: img("industry-retail.png"),
  energyImage: img("industry-energy.png"),
  infraImage: img("industry-infra.png"),
  disclaimer: "A directional estimate from sector benchmarks, not your data and not a promise.",
  method: "Each figure is revenue × sector spend share × benchmark leak rates by spend type.",
  loadFonts: true,
}

export default function Industry() {
  return (
    <section className="s-industry" data-section="industry" data-cursor="">
      <div className="container s-industry__inner">
        <div className="s-industry__col">
          <IndustryPicker {...INDUSTRY_PROPS} />
        </div>
      </div>
    </section>
  )
}
