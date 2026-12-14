import React, { useEffect, useRef, useState } from "react"
import "./00-nav.css"

// Framer component BHcRkYJyR "topo nav" (variant pPDeqTGA6 "Desktop"): fixed dark glass bar.
// Framer has no links on it; targets are the live site's pages (PLAN §10).
// The scroll-variant switch in Framer never fires (§0.6), so the light variant is CSS only (.nav--light).
// Below 900px a drawer replaces the inline links (our addition; Framer just crops the bar).

const asset = (f) => `${import.meta.env.BASE_URL}assets/${f}`

const LINKS = [
  { label: "Platform", href: "spendos.html" },
  { label: "Agents", href: "agents.html" },
  { label: "Customers", href: "customers.html" },
  { label: "Resources", href: "resources.html" },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const btnRef = useRef(null)
  const drawerRef = useRef(null)

  // close on Esc, on resize past the drawer breakpoint, and on outside tap
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    const mq = window.matchMedia("(min-width: 900px)")
    const onMq = () => mq.matches && setOpen(false)
    const onDown = (e) => {
      if (drawerRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return
      setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    mq.addEventListener?.("change", onMq)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
      mq.removeEventListener?.("change", onMq)
    }
  }, [open])

  return (
    <header className={`nav${open ? " nav--open" : ""}`} data-section="nav">
      <div className="nav__inner">
        <a className="nav__logo" href="index.html" aria-label="Aerchain home">
          {/* The owner's Aerchain logo (same as every other page of the site), in place of Framer's mark + typed name */}
          <img src={asset("aerchain-logo.svg")} width="113" height="16" alt="Aerchain" />
        </a>
        <nav className="nav__links" aria-label="Main">
          {LINKS.map((l) => (
            <a key={l.label} className="nav__link" href={l.href}>
              {`${l.label} `}
            </a>
          ))}
          <a className="nav__pill" href="contact.html">
            <span>{"Book "}</span>
          </a>
          <button
            ref={btnRef}
            type="button"
            className="nav__burger"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="nav-drawer"
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </nav>
      </div>
      <div
        id="nav-drawer"
        ref={drawerRef}
        className="nav__drawer"
        hidden={!open}
      >
        <nav aria-label="Menu">
          {LINKS.map((l) => (
            <a key={l.label} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href="contact.html" onClick={() => setOpen(false)}>
            Book a demo
          </a>
        </nav>
      </div>
    </header>
  )
}
