// SpendOSFlow: the second section. One laptop request, shown two ways.
// "Old way": six scattered, tilted cards (emails, PDFs, sheets, chasing).
// "Aerchain way": the same six steps snap into one clean row, with one human decision.
// Plays old → Aerchain once when it comes into view; the toggle switches between them.
// Aerchain type: Newsreader (serif, light), Special Gothic (sans), Geist Mono (labels).
import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import {
    motion,
    AnimatePresence,
    useInView,
    useReducedMotion,
} from "framer-motion"

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */

type Way = "old" | "new"
type Props = {
    title: string
    titleLine2: string
    titleSize: number
    titleSizeMobile: number
    titleWeight: number
    titleSpacing: number
    titleLeading: number
    subtitle: string
    steps: boolean
    oldLabel: string
    newLabel: string
    oldCaption: string
    newCaption: string
    theme: "Light" | "Dark"
    start: "Play old → Aerchain" | "Aerchain way" | "Old way"
    accent: string
    background: string
    loadFonts: boolean
    style?: React.CSSProperties
}

const FONTS_URL =
    "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..800&family=Special+Gothic:wght@400..700&family=Geist+Mono:wght@400;500&display=swap"
const SERIF = "Newsreader, 'Times New Roman', serif"
const SANS = "'Special Gothic', Inter, system-ui, sans-serif"
const MONO = "'Geist Mono', ui-monospace, monospace"

const THEMES = {
    Light: {
        page: "#F3F2EF",
        head: "#0A0A0A",
        sub: "#5E5D57",
        card: "linear-gradient(180deg, #FFFFFF 0%, #FAF9F7 100%)",
        cardOld: "#F7F6F3",
        edge: "rgba(10,10,10,0.06)",
        shadow: "0 1px 0 #FFFFFF inset, 0 1px 2px rgba(10,10,10,0.04), 0 24px 48px -28px rgba(10,10,10,0.28)",
        ink: "#0A0A0A",
        dim: "#6B6A64",
        mute: "#9A9992",
        line: "rgba(10,10,10,0.08)",
        chip: "#F1F0EC",
        tick: "#0A0A0A",
        onTick: "#FFFFFF",
        bezel: "#EDECE8",
        soft: "rgba(255,255,255,0.6)",
        liftShadow:
            "0 1px 2px rgba(10,10,10,0.05), 0 28px 50px -24px rgba(160,90,20,0.35)",
        ticket: "linear-gradient(180deg, #FFFFFF 0%, #FBFBF9 100%)",
        ticketEdge:
            "inset 0 0 0 1px rgba(10,10,10,0.05), inset 0 1px 0 #FFFFFF",
        ticketShadow:
            "drop-shadow(0 1px 1px rgba(10,10,10,0.05)) drop-shadow(0 18px 26px rgba(10,10,10,0.10))",
        bridge: "#FFFFFF",
        inner: "#FFFFFF",
        innerEdge:
            "0 0 0 1px rgba(10,10,10,0.05), 0 1px 2px rgba(10,10,10,0.05)",
        track: "#FFFFFF",
        trackEdge:
            "0 0 0 1px rgba(10,10,10,0.06), 0 1px 2px rgba(10,10,10,0.05), 0 18px 40px -20px rgba(10,10,10,0.25), 0 2px 6px rgba(10,10,10,0.04) inset",
        serifW: 280,
        smoothing: "auto",
    },
    Dark: {
        page: "#0A0A0A",
        head: "#E4E4DE",
        sub: "#8E8E87",
        card: "linear-gradient(180deg, #1B1B1A 0%, #151514 100%)",
        cardOld: "#131312",
        edge: "rgba(255,255,255,0.08)",
        shadow: "0 1px 0 rgba(255,255,255,0.05) inset, 0 24px 48px -26px rgba(0,0,0,0.8)",
        ink: "#ECECE6",
        dim: "#8A8A83",
        mute: "#5F5F59",
        line: "rgba(255,255,255,0.09)",
        chip: "rgba(255,255,255,0.06)",
        tick: "#ECECE6",
        onTick: "#0A0A0A",
        bezel: "#1D1D1C",
        soft: "rgba(255,255,255,0.035)",
        liftShadow: "0 28px 50px -24px rgba(255,120,40,0.35)",
        ticket: "linear-gradient(180deg, #1E1E1D 0%, #181817 100%)",
        ticketEdge:
            "inset 0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.05)",
        ticketShadow: "drop-shadow(0 18px 26px rgba(0,0,0,0.5))",
        bridge: "#1C1C1B",
        inner: "#121211",
        innerEdge: "0 0 0 1px rgba(255,255,255,0.06)",
        track: "#161615",
        trackEdge:
            "0 0 0 1px rgba(255,255,255,0.08), 0 18px 40px -20px rgba(0,0,0,0.8)",
        serifW: 250,
        smoothing: "antialiased",
    },
}
type Theme = (typeof THEMES)["Light"]

const N = 6
const CW = 236
const CH = 330
const NOTCH = 180 // where the ticket is perforated
const GAP = 18
const ROW_W = N * CW + (N - 1) * GAP

// Scattered "old way" positions: tilted hard, overlapping, out of order
const MESS = [
    { x: -500, y: 70, r: -14, z: 3 },
    { x: -175, y: -70, r: 9, z: 6 },
    { x: -360, y: -60, r: 5, z: 1 },
    { x: 300, y: 80, r: -11, z: 4 },
    { x: 40, y: 58, r: -4, z: 7 },
    { x: 520, y: -50, r: 15, z: 2 },
]

// The noise around the old way: pings, files, notes, reminders
type ChipKind = "mail" | "file" | "ping" | "note" | "alert" | "sheet" | "at"
const CHAOS: { k: ChipKind; t: string; x: number; y: number; r: number }[] = [
    { k: "mail", t: "Re: approval?", x: -660, y: -150, r: -8 },
    { k: "ping", t: "Any update?", x: -600, y: 190, r: 6 },
    { k: "file", t: "quote_v3.pdf", x: -250, y: 200, r: -5 },
    { k: "note", t: "Call vendor!", x: -40, y: -175, r: 7 },
    { k: "alert", t: "Overdue · 3 days", x: 170, y: -150, r: -6 },
    { k: "sheet", t: "Budget_FINAL.xlsx", x: 420, y: 175, r: 4 },
    { k: "at", t: "@finance ping", x: 650, y: 150, r: -9 },
    { k: "mail", t: "Fwd: Fwd: PO", x: 660, y: -170, r: 8 },
    { k: "ping", t: "Who approves this?", x: 190, y: 205, r: 3 },
    { k: "file", t: "Policy_v7.pdf", x: -470, y: -175, r: 10 },
    { k: "note", t: "Check stock?", x: -700, y: 30, r: -12 },
    { k: "alert", t: "3 missed calls", x: 700, y: 20, r: 11 },
    { k: "mail", t: "Quote attached", x: -120, y: 215, r: -3 },
    { k: "at", t: "@IT can you?", x: 330, y: -190, r: 5 },
    { k: "sheet", t: "Vendors.xlsx", x: -300, y: -195, r: -10 },
    { k: "ping", t: "Following up", x: 520, y: -195, r: -4 },
]

// Apple's glide for things travelling between two places
const GLIDE = [0.65, 0, 0.35, 1] as const

/* ---------- parts ---------- */

function Label(p: { children: React.ReactNode; color: string }) {
    return (
        <span
            style={{
                fontFamily: MONO,
                fontSize: 12,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: p.color,
            }}
        >
            {p.children}
        </span>
    )
}

function TickDot(p: { C: Theme; size?: number }) {
    const s = p.size ?? 20
    return (
        <span
            style={{
                width: s,
                height: s,
                borderRadius: "50%",
                background: p.C.tick,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flex: "none",
            }}
        >
            <svg
                width={s * 0.55}
                height={s * 0.55}
                viewBox="0 0 12 12"
                aria-hidden
            >
                <path
                    d="M2.5 6.4l2.3 2.3 4.7-5"
                    fill="none"
                    stroke={p.C.onTick}
                    strokeWidth={1.9}
                    strokeLinecap="square"
                />
            </svg>
        </span>
    )
}

const sans = (size: number, color: string): React.CSSProperties => ({
    fontFamily: SANS,
    fontSize: size,
    letterSpacing: "-0.03em",
    lineHeight: 1.35,
    color,
})

// The Aerchain way: six clean steps
const NEW = [
    { tag: "01 · Request", foot: "Someone asks" },
    { tag: "02 · Policy", foot: "Policy checked" },
    { tag: "03 · Budget", foot: "Budget matched" },
    { tag: "04 · Quotes", foot: "Quotes compared" },
    { tag: "05 · You", foot: "You decide once" },
    { tag: "06 · PO", foot: "PO goes out" },
]
// The old way: the same steps, by hand
const OLD = [
    {
        tag: "01 · Email",
        foot: "Request buried in email",
        lines: ["Re: Re: Fwd: laptops?", "Can someone check this…"],
    },
    {
        tag: "02 · PDF",
        foot: "Which policy is current?",
        lines: ["Policy_v7_FINAL.pdf", "Policy_v7_FINAL_2.pdf"],
    },
    {
        tag: "03 · Sheet",
        foot: "Ask finance, wait",
        lines: ["Budget_2026.xlsx", "Tab 4, row 212?"],
    },
    {
        tag: "04 · Inbox",
        foot: "Quotes in three inboxes",
        lines: ["Quote attached", "Revised quote attached"],
    },
    {
        tag: "05 · Approvals",
        foot: "Four people sign off",
        lines: ["Waiting on: Finance", "then: IT, Admin, CFO"],
    },
    {
        tag: "06 · PO",
        foot: "PO, two weeks later",
        lines: ["Day 14", "Raised manually"],
    },
]

function NewBody(p: { i: number; C: Theme; accent: string }) {
    const { C, accent } = p
    switch (p.i) {
        case 0:
            return (
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 14,
                        marginTop: 18,
                    }}
                >
                    <span
                        style={{
                            padding: "12px 14px",
                            borderRadius: 14,
                            background: C.chip,
                            boxShadow: `0 1px 0 ${C.line}`,
                            ...sans(16, C.ink),
                        }}
                    >
                        Need 40 laptops for the Pune team.
                    </span>
                    <Label color={C.dim}>Riya · Pune office</Label>
                </div>
            )
        case 1:
            return (
                <div style={{ marginTop: 12 }}>
                    {[
                        "Standard model",
                        "Inside the limit",
                        "Preferred vendor",
                    ].map((t, k) => (
                        <div
                            key={t}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                                padding: "10px 0",
                                borderTop: k ? `1px solid ${C.line}` : "none",
                            }}
                        >
                            <TickDot C={C} />
                            <span style={sans(15.5, C.ink)}>{t}</span>
                        </div>
                    ))}
                </div>
            )
        case 2:
            return (
                <div style={{ marginTop: 12 }}>
                    <div
                        style={{
                            fontFamily: SERIF,
                            fontVariationSettings: "'opsz' 72",
                            fontWeight: C.serifW,
                            fontSize: 64,
                            lineHeight: 1,
                            letterSpacing: "-0.02em",
                            color: C.ink,
                        }}
                    >
                        62%
                    </div>
                    <div style={{ ...sans(15, C.dim), marginTop: 10 }}>
                        of the IT budget left
                    </div>
                    <div
                        style={{
                            height: 6,
                            borderRadius: 6,
                            background: C.line,
                            marginTop: 16,
                        }}
                    >
                        <div
                            style={{
                                width: "68%",
                                height: "100%",
                                borderRadius: 6,
                                background: C.ink,
                            }}
                        />
                    </div>
                </div>
            )
        case 3:
            return (
                <div style={{ marginTop: 12 }}>
                    {[
                        ["Dell", "₹74,200"],
                        ["Lenovo", "₹76,900"],
                        ["HP", "₹79,400"],
                    ].map(([n, v], k) => (
                        <div
                            key={n}
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                padding: "10px 0",
                                borderTop: k ? `1px solid ${C.line}` : "none",
                            }}
                        >
                            <span style={sans(15.5, C.ink)}>{n}</span>
                            <span style={sans(15.5, C.ink)}>{v}</span>
                        </div>
                    ))}
                </div>
            )
        case 4:
            return (
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 18,
                        marginTop: 16,
                    }}
                >
                    <span style={sans(16.5, C.ink)}>
                        Move 10 from stock and order 30?
                    </span>
                    <span
                        style={{
                            alignSelf: "stretch",
                            textAlign: "center",
                            padding: "11px 14px",
                            borderRadius: 999,
                            background: accent,
                            color: "#FFFFFF",
                            ...sans(15.5, "#FFFFFF"),
                            boxShadow: `0 10px 24px -10px ${accent}`,
                        }}
                    >
                        Yes, go ahead
                    </span>
                </div>
            )
        default:
            return (
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        marginTop: 16,
                    }}
                >
                    <span
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                        }}
                    >
                        <TickDot C={C} size={30} />
                        <span style={sans(16.5, C.ink)}>PO-20431 sent</span>
                    </span>
                    <span style={sans(14.5, C.dim)}>
                        30 ordered, 10 from stock. Delivery by Friday.
                    </span>
                </div>
            )
    }
}

function OldBody(p: { i: number; C: Theme }) {
    const o = OLD[p.i]
    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                marginTop: 18,
            }}
        >
            {o.lines.map((t, k) => (
                <span
                    key={k}
                    style={{
                        padding: "10px 12px",
                        borderRadius: 10,
                        border: `1px dashed ${p.C.line}`,
                        ...sans(14.5, k ? p.C.mute : p.C.dim),
                        textDecoration:
                            p.i === 1 && k === 0 ? "line-through" : "none",
                    }}
                >
                    {t}
                </span>
            ))}
        </div>
    )
}

function ChipIcon(p: { k: ChipKind; C: Theme }) {
    const c = p.C.dim
    const box = (child: React.ReactNode, bg?: string) => (
        <span
            style={{
                width: 22,
                height: 22,
                borderRadius: 7,
                background: bg || p.C.chip,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flex: "none",
            }}
        >
            {child}
        </span>
    )
    const svg = (d: string, stroke = c) => (
        <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
            stroke={stroke}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
        >
            <path d={d} />
        </svg>
    )
    switch (p.k) {
        case "mail":
            return box(svg("M2 4h12v8H2zM2 4l6 5 6-5"))
        case "file":
            return box(svg("M4 2h5l3 3v9H4zM9 2v3h3"))
        case "sheet":
            return box(
                svg("M3 3h10v10H3zM3 7h10M7 3v10"),
                "rgba(46,160,90,0.14)"
            )
        case "note":
            return box(svg("M4 4h8M4 8h8M4 12h5"), "rgba(240,190,40,0.25)")
        case "alert":
            return box(
                <span
                    style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: "#E5484D",
                    }}
                />,
                "rgba(229,72,77,0.12)"
            )
        case "at":
            return box(
                <span
                    style={{
                        fontFamily: MONO,
                        fontSize: 12,
                        color: c,
                        lineHeight: 1,
                    }}
                >
                    @
                </span>
            )
        default:
            return box(
                <span
                    style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: c,
                    }}
                />
            )
    }
}

function Chip(p: { i: number; C: Theme; way: Way; animateIt: boolean }) {
    const c = CHAOS[p.i]
    const neat = p.way === "new"
    const note = c.k === "note"
    return (
        <motion.div
            initial={false}
            animate={
                neat
                    ? {
                          x: c.x * 1.5,
                          y: c.y * 1.7,
                          rotate: c.r * 2,
                          scale: 0.6,
                          opacity: 0,
                      }
                    : { x: c.x, y: c.y, rotate: c.r, scale: 1, opacity: 1 }
            }
            transition={
                p.animateIt
                    ? {
                          duration: neat ? 0.7 : 0.9,
                          ease: (neat
                              ? [0.4, 0, 1, 1]
                              : [0.16, 1, 0.3, 1]) as any,
                          delay: (p.i % 8) * 0.025,
                      }
                    : { duration: 0 }
            }
            style={{
                position: "absolute",
                left: 0,
                top: 0,
                zIndex: (p.i % 5) + 1,
                pointerEvents: "none",
            }}
        >
            <div
                style={{
                    transform: "translate(-50%, -50%)",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "7px 12px 7px 7px",
                    borderRadius: note ? 6 : 12,
                    whiteSpace: "nowrap",
                    background: note ? "#FFF6D6" : p.C.cardOld,
                    border: `1px solid ${p.C.edge}`,
                    boxShadow:
                        "0 1px 2px rgba(10,10,10,0.05), 0 10px 24px -12px rgba(10,10,10,0.25)",
                    animation: neat
                        ? "none"
                        : `agBob ${2.6 + (p.i % 4) * 0.5}s ease-in-out ${(p.i % 6) * -0.4}s infinite alternate`,
                }}
            >
                <ChipIcon k={c.k} C={p.C} />
                <span
                    style={{
                        fontFamily: SANS,
                        fontSize: 13,
                        letterSpacing: "-0.02em",
                        color: note ? "#5A4A12" : p.C.dim,
                    }}
                >
                    {c.t}
                </span>
            </div>
        </motion.div>
    )
}

// Aerchain way: a calm stage on top (circuit lines, one floating element, a soft glow),
// then the title and one line under it
const NEW_TEXT = [
    { title: "Someone asks", desc: "40 laptops for the new Pune team." },
    { title: "Policy checked", desc: "Model, limit and vendor, all clear." },
    { title: "Budget matched", desc: "Funded from IT, with room to spare." },
    { title: "Quotes compared", desc: "Three vendors. Dell is lowest." },
    { title: "You decide", desc: "Move 10 from stock, order 30." },
    { title: "PO goes out", desc: "Delivery by Friday." },
]

function Circuit(p: { C: Theme }) {
    const l = p.C.line
    return (
        <svg
            aria-hidden
            width="100%"
            height="100%"
            viewBox="0 0 200 150"
            preserveAspectRatio="none"
            style={{ position: "absolute", inset: 0 }}
        >
            <g fill="none" stroke={l} strokeWidth={1}>
                <path d="M0 70H200M0 76H200M0 82H200" />
                <path d="M0 40h34c8 0 10 6 10 14v16M200 112h-36c-8 0-10-6-10-14V82" />
                <path d="M0 118h22c8 0 10-6 10-14V82M200 36h-28c-8 0-10 6-10 14v20" />
            </g>
        </svg>
    )
}

function Float(p: {
    children: React.ReactNode
    C: Theme
    style?: React.CSSProperties
}) {
    return (
        <div
            style={{
                position: "relative",
                background: p.C.track,
                borderRadius: 14,
                boxShadow:
                    "0 0 0 1px rgba(10,10,10,0.05), 0 1px 2px rgba(10,10,10,0.04), 0 10px 24px -12px rgba(10,10,10,0.18)",
                ...p.style,
            }}
        >
            {p.children}
        </div>
    )
}

function NewVisual(p: { i: number; C: Theme; accent: string }) {
    const { C, accent } = p
    const tick = (s = 16) => <TickDot C={C} size={s} />
    switch (p.i) {
        case 0:
            return (
                <div
                    style={{ display: "flex", alignItems: "flex-end", gap: 8 }}
                >
                    <span
                        style={{
                            width: 26,
                            height: 26,
                            borderRadius: "50%",
                            background: C.ink,
                            color: C.onTick,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: SANS,
                            fontSize: 12,
                        }}
                    >
                        R
                    </span>
                    <Float
                        C={C}
                        style={{
                            padding: "10px 12px",
                            borderRadius: "14px 14px 14px 4px",
                            maxWidth: 128,
                        }}
                    >
                        <span style={sans(13, C.ink)}>
                            Need 40 laptops for the Pune team.
                        </span>
                    </Float>
                </div>
            )
        case 1:
            return (
                <Float C={C} style={{ padding: "6px 12px", width: 138 }}>
                    {["Standard model", "Inside limit", "Preferred vendor"].map(
                        (t, k) => (
                            <div
                                key={t}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 8,
                                    padding: "6px 0",
                                    borderTop: k
                                        ? `1px solid ${C.line}`
                                        : "none",
                                }}
                            >
                                {tick(14)}
                                <span style={sans(12.5, C.ink)}>{t}</span>
                            </div>
                        )
                    )}
                </Float>
            )
        case 2:
            return (
                <Float C={C} style={{ padding: "12px 14px", width: 132 }}>
                    <div
                        style={{
                            fontFamily: SERIF,
                            fontVariationSettings: "'opsz' 72",
                            fontWeight: C.serifW,
                            fontSize: 40,
                            lineHeight: 1,
                            letterSpacing: "-0.02em",
                            color: C.ink,
                        }}
                    >
                        62%
                    </div>
                    <div style={{ ...sans(11.5, C.dim), marginTop: 4 }}>
                        IT budget left
                    </div>
                    <div
                        style={{
                            height: 4,
                            borderRadius: 4,
                            background: C.line,
                            marginTop: 10,
                        }}
                    >
                        <div
                            style={{
                                width: "62%",
                                height: "100%",
                                borderRadius: 4,
                                background: C.ink,
                            }}
                        />
                    </div>
                </Float>
            )
        case 3:
            return (
                <div style={{ position: "relative", width: 150, height: 74 }}>
                    {/* two quotes peeking behind, the winning one in front */}
                    <Float
                        C={C}
                        style={{
                            position: "absolute",
                            left: 18,
                            right: 18,
                            top: 0,
                            height: 40,
                            opacity: 0.55,
                        }}
                    >
                        {null}
                    </Float>
                    <Float
                        C={C}
                        style={{
                            position: "absolute",
                            left: 9,
                            right: 9,
                            top: 9,
                            height: 40,
                            opacity: 0.8,
                        }}
                    >
                        {null}
                    </Float>
                    <Float
                        C={C}
                        style={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            top: 20,
                            padding: "10px 12px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <span style={sans(12.5, C.ink)}>Dell</span>
                        <span
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                            }}
                        >
                            <span style={sans(12.5, C.ink)}>₹74,200</span>
                            {tick(14)}
                        </span>
                    </Float>
                    <span
                        style={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            top: 66,
                            textAlign: "center",
                            ...sans(11, C.dim),
                        }}
                    >
                        Lowest of 3 quotes
                    </span>
                </div>
            )
        case 4:
            return (
                <div
                    style={{
                        position: "relative",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 10,
                    }}
                >
                    <span
                        aria-hidden
                        style={{
                            position: "absolute",
                            left: "50%",
                            top: "62%",
                            width: 170,
                            height: 110,
                            transform: "translate(-50%, -30%)",
                            background: `radial-gradient(50% 50% at 50% 40%, ${accent}66, transparent 72%)`,
                            filter: "blur(8px)",
                        }}
                    />
                    <Float C={C} style={{ padding: "8px 12px" }}>
                        <span style={sans(12.5, C.ink)}>
                            Move 10, order 30?
                        </span>
                    </Float>
                    <span
                        style={{
                            position: "relative",
                            padding: "10px 18px",
                            borderRadius: 999,
                            background: `linear-gradient(180deg, ${accent}, ${accent})`,
                            boxShadow: `0 1px 0 rgba(255,255,255,0.4) inset, 0 12px 26px -8px ${accent}`,
                            ...sans(13.5, "#FFFFFF"),
                        }}
                    >
                        Yes, go ahead
                    </span>
                </div>
            )
        default:
            return (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Float
                        C={C}
                        style={{
                            width: 52,
                            height: 64,
                            borderRadius: 10,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "flex-end",
                            padding: 9,
                            boxSizing: "border-box",
                            gap: 4,
                        }}
                    >
                        <span
                            style={{
                                position: "absolute",
                                right: 0,
                                top: 0,
                                width: 14,
                                height: 14,
                                background: accent,
                                clipPath: "polygon(0 0, 100% 100%, 100% 0)",
                                borderTopRightRadius: 10,
                            }}
                        />
                        <span
                            style={{
                                height: 3,
                                borderRadius: 2,
                                background: C.line,
                            }}
                        />
                        <span
                            style={{
                                height: 3,
                                width: "60%",
                                borderRadius: 2,
                                background: C.line,
                            }}
                        />
                    </Float>
                    <Float
                        C={C}
                        style={{
                            padding: "9px 12px",
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                        }}
                    >
                        {tick(18)}
                        <span style={sans(13, C.ink)}>PO-20431</span>
                    </Float>
                </div>
            )
    }
}

const mono = (size: number, color: string): React.CSSProperties => ({
    fontFamily: MONO,
    fontSize: size,
    lineHeight: 1.3,
    textTransform: "uppercase",
    color,
})
const TICKET_MASK =
    `radial-gradient(circle 10px at 0 ${NOTCH}px, transparent 9.5px, #000 10px) left / 51% 100% no-repeat, ` +
    `radial-gradient(circle 10px at 100% ${NOTCH}px, transparent 9.5px, #000 10px) right / 51% 100% no-repeat`
// Times show the pace: agents finish in minutes, the one human step waits for a person
const TICKET = [
    { status: "Captured", took: "instant" },
    { status: "Cleared", took: "2 sec" },
    { status: "Matched", took: "3 sec" },
    { status: "Compared", took: "48 sec" },
    { status: "Waiting on you", took: "one tap" },
    { status: "Sent", took: "1 sec" },
]

// Aerchain way, kept simple: a quiet card with a serif line, a short note and who did it.
// The active card lifts and fills with a warm glow from below.
const SIMPLE = [
    {
        title: "Riya asks for 40 laptops.",
        note: "The message becomes a request with a cost centre.",
        who: "Intake agent",
        took: "instant",
    },
    {
        title: "Policy, checked.",
        note: "Model, limit and vendor, cleared against your rules.",
        who: "Policy agent",
        took: "2 sec",
    },
    {
        title: "Budget, found.",
        note: "Funded from IT, with room to spare.",
        who: "Budget agent",
        took: "3 sec",
    },
    {
        title: "Quotes, compared.",
        note: "Three vendors asked. Dell comes in lowest.",
        who: "Sourcing agent",
        took: "48 sec",
    },
    {
        title: "You decide, once.",
        note: "Move 10 from stock and order 30?",
        who: "You",
        took: "one tap",
    },
    {
        title: "PO, sent.",
        note: "Delivery by Friday. Nobody chased anyone.",
        who: "PO agent",
        took: "1 sec",
    },
]

function Card(p: {
    i: number
    way: Way
    C: Theme
    accent: string
    animateIt: boolean
    active: boolean
    onHover: (i: number | null) => void
}) {
    const { i, way, C, accent } = p
    const neat = way === "new"
    const you = i === 4
    const lit = neat && p.active
    const m = MESS[i]
    const target = neat
        ? {
              x: (i - (N - 1) / 2) * (CW + GAP),
              y: lit ? -14 : 0,
              rotate: 0,
              scale: 1,
          }
        : { x: m.x, y: m.y, rotate: m.r, scale: 0.96 }
    const delay = neat ? i * 0.06 : (N - 1 - i) * 0.04
    const settled = neat && !p.animateIt
    return (
        <motion.div
            initial={false}
            animate={target}
            transition={
                p.animateIt
                    ? {
                          duration: 1.1,
                          ease: GLIDE as any,
                          delay,
                          y: { type: "spring", stiffness: 260, damping: 26 },
                      }
                    : {
                          duration: 0,
                          y: { type: "spring", stiffness: 260, damping: 26 },
                      }
            }
            onMouseEnter={() => neat && p.onHover(i)}
            onMouseLeave={() => neat && p.onHover(null)}
            style={{
                position: "absolute",
                left: -CW / 2,
                top: -CH / 2,
                width: CW,
                height: CH,
                zIndex: neat ? (lit ? 12 : 10) : m.z,
                boxSizing: "border-box",
                padding: neat ? "24px 22px 20px" : "22px 22px 20px",
                borderRadius: 22,
                background: neat ? C.soft : C.cardOld,
                border: `1px solid ${C.edge}`,
                boxShadow: neat ? (lit ? C.liftShadow : "none") : C.shadow,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                cursor: neat ? "default" : "auto",
                transition: "background 500ms ease, box-shadow 500ms ease",
            }}
        >
            {/* warm glow rising from the bottom */}
            <motion.span
                aria-hidden
                initial={false}
                animate={{ opacity: lit ? 1 : 0, y: lit ? 0 : 40 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                style={{
                    position: "absolute",
                    left: -20,
                    right: -20,
                    bottom: -30,
                    height: "72%",
                    pointerEvents: "none",
                    background: you
                        ? `radial-gradient(60% 55% at 30% 80%, ${accent}CC, transparent 70%), radial-gradient(55% 60% at 80% 60%, #FFB36B99, transparent 70%), linear-gradient(180deg, transparent, ${accent}55)`
                        : "radial-gradient(60% 55% at 30% 82%, #E7A34ACC, transparent 70%), radial-gradient(55% 60% at 78% 62%, #D98A3A88, transparent 72%), linear-gradient(180deg, transparent, #F3D2A066)",
                    filter: "blur(18px)",
                }}
            />
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={way}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{
                        duration: 0.32,
                        ease: [0.25, 0.1, 0.25, 1],
                        delay: p.animateIt ? delay * 0.6 : 0,
                    }}
                    style={{
                        position: "relative",
                        display: "flex",
                        flexDirection: "column",
                        flex: 1,
                        minHeight: 0,
                    }}
                >
                    {neat ? (
                        <>
                            <span
                                style={{
                                    fontFamily: SERIF,
                                    fontVariationSettings: "'opsz' 72",
                                    fontWeight: C.serifW + 30,
                                    fontSize: 26,
                                    lineHeight: 1.1,
                                    letterSpacing: "-0.01em",
                                    color: C.ink,
                                    textWrap: "balance" as any,
                                }}
                            >
                                {SIMPLE[i].title}
                            </span>
                            <span
                                style={{
                                    ...sans(14, lit ? C.ink : C.dim),
                                    marginTop: 12,
                                    textWrap: "pretty" as any,
                                    transition: "color 400ms ease",
                                }}
                            >
                                {SIMPLE[i].note}
                            </span>
                            <span
                                style={{
                                    marginTop: "auto",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 10,
                                }}
                            >
                                <span
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                    }}
                                >
                                    <span
                                        style={{
                                            ...sans(13.5, C.ink),
                                            fontWeight: 500,
                                        }}
                                    >
                                        {SIMPLE[i].who}
                                    </span>
                                    <span
                                        style={{
                                            fontFamily: MONO,
                                            fontSize: 11.5,
                                            color: lit ? C.ink : C.mute,
                                            transition: "color 400ms ease",
                                        }}
                                    >
                                        {SIMPLE[i].took}
                                    </span>
                                </span>
                            </span>
                        </>
                    ) : (
                        <>
                            <Label color={C.dim}>{OLD[i].tag}</Label>
                            <OldBody i={i} C={C} />
                            <span
                                style={{
                                    marginTop: "auto",
                                    paddingTop: 16,
                                    borderTop: `1px solid ${C.line}`,
                                    ...sans(16, C.dim),
                                }}
                            >
                                {OLD[i].foot}
                            </span>
                        </>
                    )}
                </motion.div>
            </AnimatePresence>
        </motion.div>
    )
}

// Aerchain way: a line under the row that walks step by step. Done steps fill in,
// the current step glows in the accent, the ones ahead wait as quiet rings.
function StepLine(p: {
    show: boolean
    active: number
    C: Theme
    accent: string
    animateIt: boolean
}) {
    const { C, accent } = p
    const pitch = CW + GAP
    const x0 = -((N - 1) / 2) * pitch
    const len = (N - 1) * pitch
    const y = CH / 2 + 38
    const spring = {
        type: "spring",
        stiffness: 120,
        damping: 22,
        mass: 0.9,
    } as const
    return (
        <motion.div
            aria-hidden
            initial={false}
            animate={{ opacity: p.show ? 1 : 0, y: p.show ? 0 : 8 }}
            transition={{
                duration: 0.6,
                ease: [0.16, 1, 0.3, 1],
                delay: p.show && p.animateIt ? 1.1 : 0,
            }}
            style={{
                position: "absolute",
                left: x0,
                top: y,
                width: len,
                height: 0,
                zIndex: 9,
                pointerEvents: "none",
            }}
        >
            {/* track */}
            <span
                style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: -1,
                    height: 2,
                    borderRadius: 2,
                    background: C.line,
                }}
            />
            {/* progress, with a soft glow at its leading edge */}
            <motion.span
                initial={false}
                animate={{ width: (p.active / (N - 1)) * len }}
                transition={spring}
                style={{
                    position: "absolute",
                    left: 0,
                    top: -1,
                    height: 2,
                    borderRadius: 2,
                    background: `linear-gradient(90deg, ${C.ink}, ${C.ink} calc(100% - 60px), ${accent})`,
                }}
            />
            {Array.from({ length: N }).map((_, i) => {
                const done = i < p.active
                const now = i === p.active
                return (
                    <div
                        key={i}
                        style={{
                            position: "absolute",
                            left: i * pitch,
                            top: 0,
                            transform: "translate(-50%, -50%)",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                        }}
                    >
                        <motion.span
                            initial={false}
                            animate={{ scale: now ? 1 : 0.78 }}
                            transition={{
                                type: "spring",
                                stiffness: 300,
                                damping: 22,
                            }}
                            style={{
                                width: 16,
                                height: 16,
                                borderRadius: "50%",
                                boxSizing: "border-box",
                                background: now
                                    ? accent
                                    : done
                                      ? C.ink
                                      : C.page,
                                border:
                                    now || done
                                        ? "none"
                                        : `1.5px solid ${C.mute}`,
                                boxShadow: now
                                    ? `0 0 0 5px ${accent}2E, 0 0 18px ${accent}`
                                    : "none",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                transition:
                                    "background 300ms ease, box-shadow 300ms ease",
                            }}
                        >
                            {done && (
                                <svg
                                    width="9"
                                    height="9"
                                    viewBox="0 0 12 12"
                                    aria-hidden
                                >
                                    <path
                                        d="M2.5 6.4l2.3 2.3 4.7-5"
                                        fill="none"
                                        stroke={C.onTick}
                                        strokeWidth={2}
                                        strokeLinecap="square"
                                    />
                                </svg>
                            )}
                        </motion.span>
                        <span
                            style={{
                                position: "absolute",
                                top: 22,
                                fontFamily: MONO,
                                fontSize: 11,
                                letterSpacing: "0.06em",
                                color: now ? C.ink : C.mute,
                                transition: "color 300ms ease",
                                whiteSpace: "nowrap",
                            }}
                        >
                            {String(i + 1).padStart(2, "0")}
                        </span>
                    </div>
                )
            })}
        </motion.div>
    )
}

// Tangle (old) and merging arrows (Aerchain) icons
function TangleIcon(p: { color: string }) {
    return (
        <svg
            width="34"
            height="34"
            viewBox="0 0 34 34"
            aria-hidden
            fill="none"
            stroke={p.color}
            strokeWidth={1.4}
        >
            <ellipse
                cx="17"
                cy="17"
                rx="14"
                ry="6.5"
                transform="rotate(20 17 17)"
            />
            <ellipse
                cx="17"
                cy="17"
                rx="14"
                ry="6.5"
                transform="rotate(80 17 17)"
            />
            <ellipse
                cx="17"
                cy="17"
                rx="14"
                ry="6.5"
                transform="rotate(140 17 17)"
            />
            <ellipse
                cx="15"
                cy="18"
                rx="9"
                ry="11"
                transform="rotate(-30 15 18)"
            />
        </svg>
    )
}
function MergeIcon(p: { color: string }) {
    return (
        <svg
            width="42"
            height="26"
            viewBox="0 0 42 26"
            aria-hidden
            fill="none"
            stroke={p.color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M2 4h10c6 0 8 9 14 9h12M2 22h10c6 0 8-9 14-9M2 13h36M32 7l6 6-6 6" />
        </svg>
    )
}

// A physical switch: recessed channel, textured knob. Grey + ring = old way, orange + bar = Aerchain way.
function Toggle(p: {
    way: Way
    setWay: (w: Way) => void
    C: Theme
    accent: string
    oldLabel: string
    newLabel: string
    small: boolean
}) {
    const { way, C, accent } = p
    const on = way === "new"
    const W = p.small ? 120 : 168
    const H = W / 2
    const pad = p.small ? 5 : 7
    const ch = H - pad * 2 // channel height
    const knob = ch - 6
    const label = (w: Way, text: string, icon: React.ReactNode) => {
        const active = way === w
        return (
            <button
                onClick={() => p.setWay(w)}
                aria-pressed={active}
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    minHeight: 44,
                    padding: "0 6px",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    fontFamily: SANS,
                    fontSize: p.small ? 16 : 20,
                    letterSpacing: "-0.03em",
                    color: active ? (w === "new" ? accent : C.ink) : C.mute,
                    transition: "color 300ms ease",
                }}
            >
                {w === "old" ? icon : null}
                {text}
                {w === "new" ? icon : null}
            </button>
        )
    }
    // tiny pyramids on the knob face
    const studs =
        "linear-gradient(135deg, rgba(255,255,255,0.95) 25%, transparent 25%) -3px 0 / 6px 6px," +
        "linear-gradient(225deg, rgba(150,150,146,0.55) 25%, transparent 25%) -3px 0 / 6px 6px," +
        "linear-gradient(315deg, rgba(255,255,255,0.9) 25%, transparent 25%) 0 0 / 6px 6px," +
        "linear-gradient(45deg, rgba(160,160,156,0.5) 25%, #E7E6E3 25%) 0 0 / 6px 6px"
    return (
        <div
            role="group"
            aria-label="Compare the old way with the Aerchain way"
            style={{
                display: "flex",
                alignItems: "center",
                gap: p.small ? 8 : 18,
            }}
        >
            {label(
                "old",
                p.oldLabel,
                <TangleIcon color={on ? C.mute : C.ink} />
            )}
            <button
                role="switch"
                aria-checked={on}
                aria-label={on ? `${p.newLabel} is on` : `${p.oldLabel} is on`}
                onClick={() => p.setWay(on ? "old" : "new")}
                style={{
                    position: "relative",
                    width: W,
                    height: H,
                    padding: pad,
                    boxSizing: "border-box",
                    border: "none",
                    borderRadius: 999,
                    cursor: "pointer",
                    background:
                        "linear-gradient(180deg, #FBFAF8 0%, #E4E3E0 55%, #CFCECA 100%)",
                    boxShadow:
                        "0 1px 0 #FFFFFF inset, 0 -1px 0 rgba(0,0,0,0.08) inset, 0 2px 3px rgba(10,10,10,0.08), 0 16px 32px -14px rgba(10,10,10,0.35)",
                }}
            >
                {/* recessed channel */}
                <span
                    style={{
                        position: "relative",
                        display: "block",
                        width: "100%",
                        height: ch,
                        borderRadius: 999,
                        overflow: "hidden",
                        background: on
                            ? `linear-gradient(180deg, ${accent} 0%, #F06A0F 100%)`
                            : "linear-gradient(180deg, #5E5E5B 0%, #6F6F6C 100%)",
                        boxShadow: on
                            ? "inset 0 5px 10px rgba(120,40,0,0.55), inset 0 -2px 4px rgba(255,255,255,0.18), inset 0 0 0 1px rgba(120,40,0,0.25)"
                            : "inset 0 5px 10px rgba(0,0,0,0.55), inset 0 -2px 4px rgba(255,255,255,0.12), inset 0 0 0 1px rgba(0,0,0,0.3)",
                        transition:
                            "background 380ms ease, box-shadow 380ms ease",
                    }}
                >
                    {/* on: a small bar on the left · off: a ring on the right */}
                    <span
                        aria-hidden
                        style={{
                            position: "absolute",
                            left: ch * 0.36,
                            top: "50%",
                            width: Math.max(4, ch * 0.08),
                            height: ch * 0.28,
                            transform: "translateY(-50%)",
                            borderRadius: 4,
                            background: "rgba(150,55,0,0.35)",
                            boxShadow:
                                "inset 0 1px 2px rgba(90,30,0,0.6), 0 1px 0 rgba(255,255,255,0.35)",
                            opacity: on ? 1 : 0,
                            transition: "opacity 260ms ease",
                        }}
                    />
                    <span
                        aria-hidden
                        style={{
                            position: "absolute",
                            right: ch * 0.3,
                            top: "50%",
                            width: ch * 0.3,
                            height: ch * 0.3,
                            transform: "translateY(-50%)",
                            borderRadius: "50%",
                            boxSizing: "border-box",
                            border: `${Math.max(2, ch * 0.04)}px solid rgba(40,40,38,0.55)`,
                            boxShadow:
                                "inset 0 1px 2px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.18)",
                            opacity: on ? 0 : 1,
                            transition: "opacity 260ms ease",
                        }}
                    />
                </span>
                {/* knob */}
                <motion.span
                    aria-hidden
                    initial={false}
                    animate={{ x: on ? W - pad * 2 - knob - 6 : 0 }}
                    transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                        mass: 0.9,
                    }}
                    style={{
                        position: "absolute",
                        left: pad + 3,
                        top: pad + 3,
                        width: knob,
                        height: knob,
                        borderRadius: "50%",
                        background:
                            "linear-gradient(160deg, #FAFAF8 0%, #DEDDDA 60%, #C9C8C4 100%)",
                        boxShadow:
                            "0 1px 0 #FFFFFF inset, 0 -2px 3px rgba(0,0,0,0.12) inset, -3px 6px 14px rgba(0,0,0,0.38), 0 2px 3px rgba(0,0,0,0.2)",
                    }}
                >
                    <span
                        style={{
                            position: "absolute",
                            inset: knob * 0.11,
                            borderRadius: "50%",
                            background: studs,
                            boxShadow:
                                "inset 0 2px 4px rgba(0,0,0,0.22), inset 0 -1px 1px rgba(255,255,255,0.8), 0 1px 0 rgba(255,255,255,0.9)",
                        }}
                    />
                </motion.span>
            </button>
            {label(
                "new",
                p.newLabel,
                <MergeIcon color={on ? accent : C.mute} />
            )}
        </div>
    )
}

/* ---------- component ---------- */

export default function SpendOSFlow(props: Props) {
    const C = THEMES[props.theme] || THEMES.Light
    const reduce = useReducedMotion()
    const onCanvas = RenderTarget.current() === RenderTarget.canvas
    const accent = props.accent || "#FF5A1F"

    useEffect(() => {
        if (!props.loadFonts || typeof document === "undefined") return
        if (document.querySelector("link[data-aerchain-fonts]")) return
        const l = document.createElement("link")
        l.rel = "stylesheet"
        l.href = FONTS_URL
        l.setAttribute("data-aerchain-fonts", "")
        document.head.appendChild(l)
    }, [props.loadFonts])

    const rootRef = useRef<HTMLDivElement>(null)
    const [w, setW] = useState(1440)
    useEffect(() => {
        const el = rootRef.current
        if (!el) return
        const m = () => setW(el.offsetWidth)
        m()
        if (typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver(m)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    const narrow = w < 760
    const scale = Math.min(1, (w - (narrow ? 24 : 80)) / (ROW_W + 40))

    // Which way is showing. "Play" starts on the old way and turns into the Aerchain way once seen.
    const play = props.start === "Play old → Aerchain" && !onCanvas && !reduce
    const [way, setWay] = useState<Way>(
        props.start === "Old way" || play ? "old" : "new"
    )
    const [animateIt, setAnimateIt] = useState(false)
    const [hover, setHover] = useState<number | null>(null)
    const [auto, setAuto] = useState(0)
    const stageRef = useRef<HTMLDivElement>(null)
    const seen = useInView(stageRef, { amount: 0.5, once: true })
    useEffect(() => {
        if (onCanvas) setWay(props.start === "Old way" ? "old" : "new")
    }, [props.start, onCanvas])
    useEffect(() => {
        if (!play || !seen) return
        const t = setTimeout(() => {
            setAnimateIt(true)
            setWay("new")
        }, 900)
        return () => clearTimeout(t)
    }, [play, seen])
    const choose = (wv: Way) => {
        setAnimateIt(!reduce)
        setWay(wv)
    }

    const neat = way === "new"
    useEffect(() => {
        if (!neat || hover !== null || onCanvas || reduce) return
        const t = setInterval(() => setAuto((a) => (a + 1) % N), 1900)
        return () => clearInterval(t)
    }, [neat, hover, onCanvas, reduce])
    const activeIdx = hover !== null ? hover : onCanvas ? 4 : auto
    const stageH = (CH + (props.steps !== false ? 170 : 130)) * scale

    return (
        <div
            ref={rootRef}
            style={{
                ...props.style,
                width: "100%",
                background: props.background || "transparent",
                WebkitFontSmoothing: C.smoothing as any,
            }}
        >
            <style>
                {
                    "@keyframes agBob{from{transform:translate(-50%,-50%) translateY(-3px)}to{transform:translate(-50%,-50%) translateY(3px)}}"
                }
            </style>
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    padding: narrow ? "72px 12px" : "100px 40px",
                    boxSizing: "border-box",
                }}
            >
                <h2
                    style={{
                        margin: 0,
                        textAlign: "center",
                        fontFamily: SERIF,
                        fontVariationSettings: "'opsz' 72",
                        fontWeight: props.titleWeight ?? C.serifW,
                        fontSize: narrow
                            ? (props.titleSizeMobile ?? 34)
                            : (props.titleSize ?? 48),
                        lineHeight: props.titleLeading ?? 1.1,
                        letterSpacing: `${props.titleSpacing ?? -0.01}em`,
                        color: C.head,
                    }}
                >
                    <span style={{ display: "block" }}>{props.title}</span>
                    {props.titleLine2 ? (
                        <span style={{ display: "block" }}>
                            {props.titleLine2}
                        </span>
                    ) : null}
                </h2>
                {props.subtitle ? (
                    <p
                        style={{
                            margin: "20px auto 0",
                            maxWidth: 600,
                            textAlign: "center",
                            ...sans(narrow ? 16 : 20, C.sub),
                            lineHeight: 1.4,
                        }}
                    >
                        {props.subtitle}
                    </p>
                ) : null}

                <div style={{ marginTop: narrow ? 32 : 48 }}>
                    <Toggle
                        way={way}
                        setWay={choose}
                        C={C}
                        accent={accent}
                        oldLabel={props.oldLabel}
                        newLabel={props.newLabel}
                        small={narrow}
                    />
                </div>

                {/* The six steps */}
                <div
                    ref={stageRef}
                    style={{
                        position: "relative",
                        width: "100%",
                        height: stageH,
                        marginTop: narrow ? 24 : 40,
                    }}
                    aria-live="polite"
                >
                    <div
                        style={{
                            position: "absolute",
                            left: "50%",
                            top: "47%",
                            width: 0,
                            height: 0,
                            transform: `scale(${scale})`,
                        }}
                    >
                        {CHAOS.map((_, i) => (
                            <Chip
                                key={"c" + i}
                                i={i}
                                C={C}
                                way={way}
                                animateIt={animateIt}
                            />
                        ))}
                        {props.steps !== false && (
                            <StepLine
                                show={neat}
                                active={activeIdx}
                                C={C}
                                accent={accent}
                                animateIt={animateIt}
                            />
                        )}
                        {Array.from({ length: N }).map((_, i) => (
                            <Card
                                key={i}
                                i={i}
                                way={way}
                                C={C}
                                accent={accent}
                                animateIt={animateIt}
                                active={i === activeIdx}
                                onHover={setHover}
                            />
                        ))}
                    </div>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                        key={way}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{
                            duration: 0.4,
                            ease: [0.25, 0.1, 0.25, 1],
                        }}
                        style={{
                            margin: narrow ? "8px 0 0" : "16px 0 0",
                            textAlign: "center",
                            ...sans(narrow ? 18 : 26, neat ? C.ink : C.dim),
                        }}
                    >
                        {neat ? props.newCaption : props.oldCaption}
                    </motion.p>
                </AnimatePresence>
            </div>
        </div>
    )
}

SpendOSFlow.defaultProps = {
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

addPropertyControls(SpendOSFlow, {
    title: {
        type: ControlType.String,
        title: "Title line 1",
        defaultValue: SpendOSFlow.defaultProps.title,
    },
    titleLine2: {
        type: ControlType.String,
        title: "Title line 2",
        defaultValue: SpendOSFlow.defaultProps.titleLine2,
    },
    titleSize: {
        type: ControlType.Number,
        title: "Title size",
        min: 20,
        max: 120,
        step: 1,
        unit: "px",
        defaultValue: 48,
    },
    titleSizeMobile: {
        type: ControlType.Number,
        title: "Title phone",
        min: 18,
        max: 72,
        step: 1,
        unit: "px",
        defaultValue: 34,
    },
    titleWeight: {
        type: ControlType.Number,
        title: "Title weight",
        min: 200,
        max: 800,
        step: 10,
        defaultValue: 280,
        description: "Newsreader runs 200 to 800.",
    },
    titleSpacing: {
        type: ControlType.Number,
        title: "Title tracking",
        min: -0.08,
        max: 0.05,
        step: 0.005,
        unit: "em",
        defaultValue: -0.01,
    },
    titleLeading: {
        type: ControlType.Number,
        title: "Title leading",
        min: 0.8,
        max: 1.6,
        step: 0.01,
        defaultValue: 1.1,
    },
    steps: {
        type: ControlType.Boolean,
        title: "Step line",
        defaultValue: true,
        description: "A line under the Aerchain way that walks step by step.",
    },
    subtitle: {
        type: ControlType.String,
        title: "Subtitle",
        displayTextArea: true,
        defaultValue: SpendOSFlow.defaultProps.subtitle,
        description: "Leave empty to hide.",
    },
    oldLabel: {
        type: ControlType.String,
        title: "Old label",
        defaultValue: "Old way",
    },
    newLabel: {
        type: ControlType.String,
        title: "New label",
        defaultValue: "Aerchain way",
    },
    oldCaption: {
        type: ControlType.String,
        title: "Old caption",
        defaultValue: SpendOSFlow.defaultProps.oldCaption,
    },
    newCaption: {
        type: ControlType.String,
        title: "New caption",
        defaultValue: SpendOSFlow.defaultProps.newCaption,
    },
    theme: {
        type: ControlType.Enum,
        title: "Theme",
        options: ["Light", "Dark"],
        defaultValue: "Light",
        displaySegmentedControl: true,
    },
    start: {
        type: ControlType.Enum,
        title: "Start",
        options: ["Play old → Aerchain", "Aerchain way", "Old way"],
        defaultValue: "Play old → Aerchain",
        description:
            "Play shows the old way, then turns it into the Aerchain way when the section comes into view.",
    },
    accent: {
        type: ControlType.Color,
        title: "Accent",
        defaultValue: "#FF5A1F",
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        optional: true,
        description: "Empty = no background, the page shows through.",
    },
    loadFonts: {
        type: ControlType.Boolean,
        title: "Load fonts",
        defaultValue: true,
    },
})
