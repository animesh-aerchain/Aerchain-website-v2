import React, { useEffect, useRef, useState } from "react"
import AgentFieldDesktop from "../framer/Agnets_bg.tsx"
import AgentFieldLines from "../framer/Line_1.tsx"
import SpendOSCube from "../framer/Os.tsx"
import Ticker from "../components/Ticker.jsx"
import "./01-hero.css"

// Framer component oK7ljVHYS "section 1" (PLAN §6).
//   >= 1440      variant GcYi0rgCP: video + gradient + Agnets_bg field + serif headline
//   1200–1439    variant GjWbPBicF: other video + stronger gradient + Line_1 field
//   < 1200       variant jA9Amip7B: older "Procurement that runs itself." hero on an opaque Line_1 field
//
// Owner decision: the < 1200 hero has different copy and type from >= 1200. Switch here.
//   "framer-phone"   = what Framer ships below 1200 (made fluid instead of cropped)
//   "desktop-scaled" = the >= 1200 hero scaled down
export const HERO_SMALL = "framer-phone"

const asset = (f) => `${import.meta.env.BASE_URL}assets/${f}`

// §9: local files first (drop the real mp4s into public/assets), the Framer CDN URL second,
// a blurred still of the same skyline underneath until (or instead of) the video.
const VIDEO = {
  desktop: [asset("hero-1440.mp4"), "https://framerusercontent.com/assets/FlTAeYIbJyA7u7QiXLUz6k0dg.mp4"],
  w1200: [asset("hero-1200.mp4"), "https://framerusercontent.com/assets/Tirv95CPFBPmGizT0vVcKgpQy4.mp4"],
  small: [
    asset("hero-small.mp4"),
    asset("hero-1200.mp4"),
    "https://framerusercontent.com/assets/Tirv95CPFBPmGizT0vVcKgpQy4.mp4",
  ],
}

const SIGNALS = [
  // title | detail | done line | status while it waits | status once handled
  "Contract expiring in 21 days | Orbit Catering asks for +14% at renewal. | Renewal brief sent to the category lead | SpendOS is ready for you | SpendOS has prepared your contract",
  "Consolidation opportunity spotted | Three plants buy the same bearing from four suppliers. | One RFQ drafted for all three plants | SpendOS found a saving for you | Your request for quotes is ready",
  "Copper down 6% this month | Two index-linked cable contracts can be repriced. | Repricing request drafted for approval | SpendOS found a lower price for you | New prices are ready for approval",
  "Tender stuck for 20 days | RFQ-3307 is waiting on a technical sign-off. | Engineer reminded, escalates on day 22 | SpendOS is following up for you | SpendOS has reminded the engineer",
  "Invoice above contract | INV-2231 is billed 8% over the agreed rate. | Payment held, dispute ready to send | SpendOS checked this invoice for you | SpendOS has held the payment for you",
  "Supplier certificate lapsed | A packaging supplier's ISO 9001 certificate expired. | New orders paused, renewal requested | SpendOS is watching your suppliers | SpendOS has asked for a renewal",
].join("\n")
const CALLOUT_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif'

// qjUMVqqNQ (Agnets_bg.tsx) on the >= 1440 variant
const FIELD_DESKTOP = {
  strokeWidth: 6, gap: 3, agents: 12, stopEvery: 3, focusX: 72, loop: 18, stopHold: 3.2, markLength: 72,
  previewInEditor: false, intro: false, introTime: 2.4, blinds: true, blindsBlur: 7,
  blindsTint: "rgba(41,41,41,0.22)", showLabels: true, calloutOpacity: 0.75, calloutBand: 30,
  signals: SIGNALS, calloutFont: CALLOUT_FONT, calloutBg: "rgba(30,30,28,0.22)",
  calloutText: "rgba(255,255,255,0.86)", calloutMuted: "rgba(255,255,255,0.5)", background: "rgba(0,0,0,0)",
  lineColor: "#F0EEE9", traceColor: "rgba(222, 219, 211, 0.14)", agentColor: "#AFACA2", accentColor: "#FF5A1F",
}

// KzkkgJDCm (Line_1.tsx) on the 1200 variant
const FIELD_1200 = {
  strokeWidth: 6, gap: 3, agents: 9, stopEvery: 2, focusX: 74, loop: 18, stopHold: 3.2, markLength: 72,
  previewInEditor: true, intro: false, introTime: 2.4, blinds: true, blindsBlur: 7,
  blindsTint: "rgba(41,41,41,0.22)", showLabels: true, signals: SIGNALS, calloutFont: CALLOUT_FONT,
  calloutBg: "rgba(18, 18, 18, 0.38)", calloutText: "#FFFFFF", calloutMuted: "rgba(255,255,255,0.62)",
  background: "rgba(0, 0, 0, 0)", lineColor: "rgba(235, 235, 235, 0.38)", traceColor: "rgba(204, 204, 204, 0.21)",
  agentColor: "#AFACA2", accentColor: "#FF5A1F",
}

// KzkkgJDCm (Line_1.tsx) on the small variant: opaque black, covers the video
const FIELD_SMALL = {
  ...FIELD_1200,
  strokeWidth: 12, gap: 6, agents: 11, stopEvery: 3, focusX: 60,
  calloutBg: "rgba(30,30,28,0.38)", background: "rgb(0, 0, 0)", lineColor: "#F0EEE9",
  traceColor: "rgba(255, 255, 255, 0.1)",
}

// x7puc6G6H (Os.tsx) in the glass card
const CUBE = {
  theme: "dark", live: true, interval: 0.8, turnTime: 1.3, direction: "right", columns: 16, cubeSize: 0.78,
  restAngle: 35, tilt: 35, edgeGap: 0.06, ambient: true, agents: true, agentRate: 6, agentSpeed: 1,
  agentSides: "both", agentStyle: "outline", trailLength: 0.18,
}

// white logo strip of Frame 7 variant qrTn_ldVT (image box inside a fixed cell, all cells 80px high)
const WHITE_LOGOS = [
  { f: "meta", alt: "Meta", width: 126, height: 80 },
  { f: "jio", alt: "Jio", width: 31, height: 33, cell: 140 },
  { f: "tata-communications", alt: "Tata Communications", width: 67.54, height: 17.78, cell: 140 },
  { f: "hcg", alt: "HCG", width: 50, height: 20, cell: 140 },
  { f: "nse", alt: "NSE", width: 74, height: 27, cell: 140 },
  { f: "wework", alt: "WeWork", width: 104, height: 22, cell: 140 },
  { f: "unilever", alt: "Unilever", width: 38, height: 45, cell: 65 },
  { f: "reliance", alt: "Reliance", width: 126, height: 80 },
].map((l) => ({ ...l, src: asset(`logo-white-${l.f}.png`), cellHeight: 80 }))

function useMedia(query) {
  const get = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(query).matches
  const [match, setMatch] = useState(get)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener?.("change", on)
    return () => mq.removeEventListener?.("change", on)
  }, [query])
  return match
}

function HeroButton({ label, href, tone = "light" }) {
  return (
    <a className={`hero-btn hero-btn--${tone}`} href={href}>
      <span className="hero-btn__label">{label}</span>
      <span className="hero-btn__dot" aria-hidden="true">
        →
      </span>
    </a>
  )
}

function HeroVideo({ sources }) {
  const reduce = useMedia("(prefers-reduced-motion: reduce)")
  const ref = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    setReady(false)
    v.muted = true // React does not reflect `muted` as an attribute; autoplay needs it
    v.load()
    const play = () => v.play().catch(() => {})
    play()
    // pause while the hero is off screen
    let io
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()))
      io.observe(v)
    }
    return () => io?.disconnect()
  }, [sources[0], reduce])

  return (
    <div className="hero__media" aria-hidden="true">
      <img className="hero__poster" src={asset("cta-skyline.jpg")} alt="" decoding="async" />
      {!reduce && (
        <video
          ref={ref}
          key={sources[0]}
          className={`hero__video${ready ? " is-ready" : ""}`}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          disablePictureInPicture
          onPlaying={() => setReady(true)}
        >
          {sources.map((s) => (
            <source key={s} src={s} type="video/mp4" />
          ))}
        </video>
      )}
    </div>
  )
}

// >= 1200 content (Frame 7 variant AivqJOd89). Also used, scaled, by HERO_SMALL = "desktop-scaled".
function SerifContent() {
  return (
    <div className="hero__content">
      <div className="hero-serif">
        <h1 className="hero-serif__title">
          <span className="hero-serif__lead" aria-hidden="true" />
          The AI-native procurement <br />
          platform for all spend.
        </h1>
        <div className="hero-serif__row">
          <span className="hero-serif__bar" aria-hidden="true" />
          <p className="hero-serif__sub">
            <span>Autonomous when it can be.</span> <span className="hero-serif__sub2">Human where it should be.</span>
          </p>
          <HeroButton label="Experience SpendOS" href="spendos.html" />
        </div>
      </div>
    </div>
  )
}

// < 1200 content (Frame 7 variant qrTn_ldVT), made fluid
function SmallContent({ contentRef }) {
  return (
    <div className="hero__content hero__content--small" ref={contentRef}>
      <div className="hs">
        <div className="hs__main">
          <div className="hs__card">
            <div className="hs__tile">
              <SpendOSCube {...CUBE} />
            </div>
            <span className="hs__card-label">SpendOS</span>
          </div>
          <div className="hs__copy">
            <h1 className="hs__title">Procurement that runs itself.</h1>
            <div className="hs__row">
              <p className="hs__text">
                Agents handle the everyday work, your team makes the calls that matter, and every request makes the
                next one better.
              </p>
              <HeroButton label="Book a demo" href="contact.html" tone="brand" />
            </div>
          </div>
        </div>
        <div className="hs__stats">
          <p className="hs__stat">
            <span className="hs__stat-big">$67B</span>
            <span>in enterprise spend</span>
            <span>runs on SpendOS</span>
          </p>
          <Ticker className="hs__ticker" items={WHITE_LOGOS} gap={10} velocity={50} label="Customer logos" />
        </div>
      </div>
    </div>
  )
}

export default function Hero() {
  const isDesktop = useMedia("(min-width: 1440px)")
  const is1200 = useMedia("(min-width: 1200px)")
  const bp = isDesktop ? "desktop" : is1200 ? "w1200" : "small"
  const phone = bp === "small" && HERO_SMALL === "framer-phone"

  // Small hero: the field fills the space above the content so its callout cards never sit under text
  const sectionRef = useRef(null)
  const contentRef = useRef(null)
  useEffect(() => {
    const el = contentRef.current
    const sec = sectionRef.current
    if (!phone || !el || !sec || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => sec.style.setProperty("--hero-content-h", `${el.offsetHeight}px`))
    ro.observe(el)
    return () => ro.disconnect()
  }, [phone])

  return (
    <section
      ref={sectionRef}
      className={`hero hero--${bp}${phone ? " hero--phone" : ""}${bp === "small" && !phone ? " hero--scaled" : ""}`}
      data-section="hero"
      id="section_01"
    >
      <div className="hero__bg" aria-hidden="true" />
      {!phone && <HeroVideo sources={VIDEO[bp]} />}
      {!phone && <div className="hero__gradient" aria-hidden="true" />}
      <div className="hero__field" aria-hidden="true">
        {bp === "desktop" && <AgentFieldDesktop {...FIELD_DESKTOP} />}
        {bp === "w1200" && <AgentFieldLines {...FIELD_1200} />}
        {bp === "small" && phone && <AgentFieldLines {...FIELD_SMALL} />}
        {bp === "small" && !phone && <AgentFieldDesktop {...FIELD_DESKTOP} />}
      </div>
      {phone ? <SmallContent contentRef={contentRef} /> : <SerifContent />}
    </section>
  )
}
