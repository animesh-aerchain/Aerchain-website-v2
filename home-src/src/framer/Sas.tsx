// SpendOS: three things, in one view.
// The title, subheading and button scroll by; then the band, tabs and dashboard pin. Scrolling moves through Freedom, Judgment and Foresight;
// the tabs (icon + title) stay on top and the dashboard below changes with them.
// Framer: Assets > Code > + (new file), paste, then drag "SpendOSBento" onto the page (full width, in a stack).

import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType } from "framer"
import {
    motion,
    AnimatePresence,
    useScroll,
    useMotionValue,
    useMotionValueEvent,
    useTransform,
    animate,
    MotionValue,
    useInView,
    useReducedMotion,
} from "framer-motion"

type Img = { src?: string; srcSet?: string; alt?: string }

interface Props {
    tiles: boolean
    tileStrength: number
    freedomImage?: Img
    judgmentImage?: Img
    foresightImage?: Img
    theme: Theme
    buttonLabel: string
    buttonLink: string
    ctaLabel: string
    ctaLink: string
    titleLine1: string
    titleLine2: string
    line2Tone: "Same" | "Muted"
    lineGap: number
    titleSize: number
    titleSizeMobile: number
    titleWidth: number
    subheading: string
    navOffset: number
    topSpace: number
    mode: "Scroll" | "Autoplay"
    stepLength: number
    interval: number
    accent: string
    background?: string
    loadFonts: boolean
    radius: number
    style?: React.CSSProperties
}

/* ---------- Aerchain type system ---------- */
const SERIF = "'Newsreader', Georgia, serif"
const SANS = "'Special Gothic', 'Inter', system-ui, sans-serif"
const MONO = "'Geist Mono', ui-monospace, monospace"
const OPSZ = { fontVariationSettings: "'opsz' 72" } as const
const FONTS_URL =
    "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..800&family=Special+Gothic:wght@400..700&family=Geist+Mono:wght@400;500&display=swap"

// Weights and spacing after lio.ai: light serif headlines with open leading,
// a light sans with tight negative tracking, titles in the same light weight as body.
const BASE_T = {
    heading: {
        fontFamily: SERIF,
        ...OPSZ,
        fontWeight: 250,
        fontSize: 48,
        lineHeight: 1.1,
        letterSpacing: "-0.01em",
    },
    headline: {
        fontFamily: SERIF,
        ...OPSZ,
        fontWeight: 300,
        fontSize: 30,
        lineHeight: 1.1,
        letterSpacing: "-0.005em",
    },
    stat: {
        fontFamily: SERIF,
        ...OPSZ,
        fontWeight: 250,
        fontSize: 88,
        lineHeight: 1,
        letterSpacing: "-0.02em",
    },
    lead: {
        fontFamily: SANS,
        fontWeight: 400,
        fontSize: 20,
        lineHeight: 1.4,
        letterSpacing: "-0.03em",
    },
    title: {
        fontFamily: SANS,
        fontWeight: 400,
        fontSize: 20,
        lineHeight: 1.1,
        letterSpacing: "-0.04em",
    },
    body: {
        fontFamily: SANS,
        fontWeight: 400,
        fontSize: 16,
        lineHeight: 1.4,
        letterSpacing: "-0.03em",
    },
    ui: {
        fontFamily: SANS,
        fontWeight: 400,
        fontSize: 15,
        lineHeight: 1.4,
        letterSpacing: "-0.03em",
    },
    button: {
        fontFamily: SANS,
        fontWeight: 400,
        fontSize: 15,
        lineHeight: 1,
        letterSpacing: "-0.03em",
    },
    label: {
        fontFamily: MONO,
        fontWeight: 400,
        fontSize: 12,
        lineHeight: 1.3,
        letterSpacing: "0.02em",
        textTransform: "uppercase" as const,
    },
}

/* ---------- Copy (edit here) ---------- */
type StepIcon = "agent" | "person" | "doc" | "watch" | "list"

// Step glyphs on a 16 grid, square caps, hard joins
const STEP_GLYPHS: Record<StepIcon, string> = {
    agent: "M4.5 4.5H11.5V11.5H4.5Z",
    person: "M6 2.5H10V6.5H6Z M3 13.5V11L5 9H11L13 11V13.5",
    doc: "M4 2H10L12.5 4.5V14H4Z M6.5 7.5H10 M6.5 10.5H10",
    watch: "M1.5 8L8 3.5L14.5 8L8 12.5Z M7 7H9V9H7Z",
    list: "M3 4.5H13 M3 8H13 M3 11.5H9.5",
}

const VIEWS = [
    {
        tab: "Freedom",
        body: "Reorders, contract call-offs, quotes for small buys and invoice checks. Agents do them end to end, within the limits you set.",
        steps: [
            {
                icon: "agent" as StepIcon,
                text: "Agents check policy, budget and stock",
            },
            { icon: "person" as StepIcon, text: "You answer one question" },
            { icon: "doc" as StepIcon, text: "The PO goes out the same day" },
        ],
        ask: "I need 40 laptops for the new Pune team.",
        found: "Checked and ready. Here is what I found.",
        rows: [
            { key: "Policy", value: "Standard model, inside your limit" },
            { key: "Budget", value: "$61K left in the IT budget" },
            { key: "Stock", value: "10 spare in Bengaluru store" },
            { key: "Contract", value: "30 at $1,080 each" },
        ],
        question: "Move 10 from stock and order 30?",
        reply: "Yes, go ahead.",
        docRef: "PO-20431",
        docTitle: "Laptops for the Pune team",
        resultTitle: "PO-20431 sent",
        resultNote: "10 reserved from stock · delivery by Dec 8",
    },
    {
        tab: "Judgment",
        body: "Awards, exceptions and policy breaks arrive with the evidence, the options and a recommendation. You make the call.",
        steps: [
            {
                icon: "agent" as StepIcon,
                text: "Agents gather the evidence and options",
            },
            {
                icon: "list" as StepIcon,
                text: "You get one clear recommendation",
            },
            {
                icon: "person" as StepIcon,
                text: "You approve or change it in one click",
            },
        ],
        ask: "",
        found: "Plant 2 needs a pump repaired by Friday. One thing needs you.",
        rows: [
            { key: "Supplier", value: "Kestrel Hydraulics, not yet approved" },
            { key: "Price", value: "$18,400, 6% under the quote average" },
            { key: "Risk", value: "Insured, 4 years trading" },
            {
                key: "Alternative",
                value: "Approved supplier starts in 12 days",
            },
        ],
        question: "Approve a one-time exception?",
        reply: "Approve, one time only.",
        docRef: "EXC-0217",
        docTitle: "Pump repair, Plant 2",
        resultTitle: "EXC-0217 approved",
        resultNote: "One-time exception · logged for audit",
    },
    {
        tab: "Foresight",
        linksOut: true, // carries the Knowledge Hub link
        body: "Renewals, index moves and expiring certificates surface weeks ahead. Foresight is rolling out to customers now.",
        steps: [
            {
                icon: "watch" as StepIcon,
                text: "Agents watch renewals, indexes and certificates",
            },
            {
                icon: "agent" as StepIcon,
                text: "Overlapping buys are spotted early",
            },
            {
                icon: "doc" as StepIcon,
                text: "Tenders are drafted before you need them",
            },
        ],
        ask: "",
        found: "Three plants will buy the same resin this quarter.",
        rows: [
            { key: "Plant 1", value: "120 t, tender opens Jan 6" },
            { key: "Plant 2", value: "180 t, tender open now" },
            { key: "Plant 3", value: "90 t, tender opens Jan 20" },
            { key: "Index", value: "HDPE down 6% this month" },
        ],
        question: "Draft one tender for all three plants?",
        reply: "Yes, and price it on this month’s index.",
        docRef: "TND-0912",
        docTitle: "HDPE resin, 390 t",
        resultTitle: "One tender drafted",
        resultNote: "3 plants · priced on this month’s index",
    },
]

const COLUMNS = [
    {
        label: "Freedom",
        title: "Routine buying runs itself.",
        body: "Reorders, contract call-offs, quotes for small buys and invoice checks. Agents do them end to end, within the limits you set.",
    },
    {
        label: "Judgment",
        title: "Big decisions reach you ready to make.",
        body: "Awards, exceptions and policy breaks arrive with the evidence, the options and a recommendation. You make the call.",
    },
    {
        label: "Foresight",
        title: "You see what is coming before it arrives.",
        body: "Risks, renewals and supply changes surface early, with clear options and impact, so you can act before it becomes a problem.",
    },
]

// Pixel icons on a 64 grid: [x, y, w, h]
const ICONS: number[][][] = [
    // Freedom: a butterfly in horizontal bars
    [
        [9, 11, 13, 4],
        [42, 11, 13, 4],
        [9, 16, 19, 4],
        [36, 16, 19, 4],
        [9, 22, 21, 4],
        [34, 22, 21, 4],
        [12, 27, 18, 4],
        [34, 27, 18, 4],
        [22, 33, 8, 4],
        [34, 33, 8, 4],
        [15, 38, 15, 4],
        [34, 38, 15, 4],
        [15, 44, 12, 4],
        [37, 44, 12, 4],
        [19, 49, 5, 4],
        [40, 49, 5, 4],
    ],
    // Judgment: scales
    [
        [10, 12, 44, 4],
        [13, 18, 6, 4],
        [29, 18, 7, 4],
        [45, 18, 6, 4],
        [11, 24, 12, 4],
        [29, 24, 7, 22],
        [42, 24, 12, 4],
        [7, 29, 18, 4],
        [39, 29, 18, 4],
        [24, 46, 17, 4],
        [18, 51, 29, 4],
    ],
    // Foresight: an eye, seeing ahead
    [
        [22, 16, 20, 4],
        [14, 21, 12, 4],
        [38, 21, 12, 4],
        [8, 26, 10, 4],
        [28, 26, 8, 4],
        [46, 26, 10, 4],
        [4, 31, 10, 4],
        [26, 31, 12, 4],
        [50, 31, 10, 4],
        [8, 36, 10, 4],
        [28, 36, 8, 4],
        [46, 36, 10, 4],
        [14, 41, 12, 4],
        [38, 41, 12, 4],
        [22, 46, 20, 4],
    ],
]

/* ---------- Themes ---------- */
type Theme = "Dark" | "Light"
const DARK_FROST: React.CSSProperties = {
    color: "#F4F3F1",
    backgroundColor: "rgba(28,28,26,0.42)",
    backgroundImage:
        "linear-gradient(160deg, rgba(255,255,255,0.14), rgba(255,255,255,0.04) 50%, rgba(255,255,255,0.06))",
    backdropFilter: "blur(40px) saturate(160%)",
    WebkitBackdropFilter: "blur(40px) saturate(160%)",
    boxShadow:
        "inset 0 1px 0 rgba(255,255,255,0.22), 0 24px 60px rgba(0,0,0,0.3)",
    border: "1px solid rgba(255,255,255,0.12)",
}
const LIGHT_FROST: React.CSSProperties = {
    color: "#141412",
    backgroundColor: "rgba(250,249,245,0.8)",
    backgroundImage:
        "linear-gradient(160deg, rgba(255,255,255,0.6), rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.35))",
    backdropFilter: "blur(40px) saturate(150%)",
    WebkitBackdropFilter: "blur(40px) saturate(150%)",
    boxShadow:
        "inset 0 1px 0 rgba(255,255,255,0.9), 0 24px 60px rgba(20,20,18,0.14)",
    border: "1px solid rgba(255,255,255,0.7)",
}
const THEMES = {
    Dark: {
        page: "#0A0A0A",
        head: "#DADAD4",
        sub: "#A3A39D",
        tabOn: "#EDEDE8",
        tabHot: "#B5B5AF",
        tabOff: "#6F6F69",
        labelOff: "#8A8A84",
        iconTile: "#1C1C1B",
        iconStripe: "#2A2A28",
        bandPast: "#3A3A38",
        bandNext: "#1D1D1C",
        shade: "linear-gradient(180deg, rgba(10,10,10,0.25), rgba(10,10,10,0) 30%, rgba(10,10,10,0.35))",
        fallbacks: [
            "radial-gradient(70% 60% at 30% 70%, rgba(160,160,150,0.35), transparent 60%), linear-gradient(180deg,#3b3a37,#121211)",
            "radial-gradient(70% 60% at 65% 65%, rgba(255,106,31,0.35), transparent 60%), linear-gradient(180deg,#34312e,#121211)",
            "radial-gradient(70% 60% at 70% 30%, rgba(120,130,150,0.35), transparent 60%), linear-gradient(180deg,#2e3134,#101112)",
        ],
        frost: DARK_FROST,
        ink: "#F4F3F1",
        onInk: "#111111",
        dim: "rgba(244,243,241,0.62)",
        line: "rgba(255,255,255,0.12)",
        chip: "rgba(255,255,255,0.08)",
        checkBg: "rgba(255,255,255,0.05)",
        checkOff: "rgba(255,255,255,0.25)",
        stepsBg: "rgba(14,14,13,0.86)",
        stepRule: "#2C2C29",
        stepTile: "#2A2925",
        stepOff: "#8F8E86",
        resultBg: "#E6E3E1",
        resultInk: "#151515",
        resultLabel: "#5C5C54",
        resultBody: "#3A3A36",
        resultTrack: "rgba(21,21,21,0.14)",
        w300: 250,
        w350: 300,
        wSans: 400,
        wTitle: 400,
        wMono: 400,
        smoothing: "antialiased",
    },
    Light: {
        page: "#F2F1EC",
        head: "#050506",
        sub: "#3D3D38",
        tabOn: "#050506",
        tabHot: "#3D3D38",
        tabOff: "#77776F",
        labelOff: "#5E5E57",
        iconTile: "#E4E3DD",
        iconStripe: "#D6D5CE",
        bandPast: "#A9A9A1",
        bandNext: "#DCDBD4",
        shade: "linear-gradient(180deg, rgba(242,241,236,0.2), rgba(242,241,236,0) 30%, rgba(20,20,18,0.12))",
        fallbacks: [
            "radial-gradient(70% 60% at 30% 70%, rgba(255,255,255,0.6), transparent 60%), linear-gradient(180deg,#dcdbd4,#b9b8b0)",
            "radial-gradient(70% 60% at 65% 65%, rgba(255,150,100,0.45), transparent 60%), linear-gradient(180deg,#e2ddd6,#bdb6ad)",
            "radial-gradient(70% 60% at 70% 30%, rgba(200,210,225,0.6), transparent 60%), linear-gradient(180deg,#d8dadc,#b3b6ba)",
        ],
        frost: LIGHT_FROST,
        ink: "#050506",
        onInk: "#F4F3F1",
        dim: "rgba(17,17,16,0.72)",
        line: "rgba(17,17,16,0.14)",
        chip: "rgba(255,255,255,0.75)",
        checkBg: "rgba(255,255,255,0.6)",
        checkOff: "rgba(17,17,16,0.35)",
        stepsBg: "rgba(255,255,255,0.88)",
        stepRule: "#D6D5CE",
        stepTile: "#E8E7E1",
        stepOff: "#5E5E57",
        resultBg: "#1A1A18",
        resultInk: "#F4F3F1",
        resultLabel: "#B5B5AF",
        resultBody: "#D6D6D0",
        resultTrack: "rgba(255,255,255,0.16)",
        w300: 280,
        w350: 330,
        wSans: 400,
        wTitle: 420,
        wMono: 400,
        smoothing: "auto",
    },
}
type Palette = (typeof THEMES)["Dark"]
const ThemeCtx = React.createContext<Palette>(THEMES.Dark)

// Type tuned per theme: on light, serif and sans step up a weight so thin strokes don't fade
function typeFor(C: Palette) {
    return {
        ...BASE_T,
        heading: { ...BASE_T.heading, fontWeight: C.w300 },
        headline: { ...BASE_T.headline, fontWeight: C.w350 },
        stat: { ...BASE_T.stat, fontWeight: C.w300 },
        lead: { ...BASE_T.lead, fontWeight: C.wSans },
        body: { ...BASE_T.body, fontWeight: C.wSans },
        ui: { ...BASE_T.ui, fontWeight: C.wSans },
        title: { ...BASE_T.title, fontWeight: C.wTitle },
        button: { ...BASE_T.button, fontWeight: C.wTitle },
        label: { ...BASE_T.label, fontWeight: C.wMono },
    }
}

const EASE = [0.2, 0.7, 0.2, 1] as const
const FALLBACKS = [
    "radial-gradient(70% 60% at 30% 70%, rgba(160,160,150,0.35), transparent 60%), linear-gradient(180deg,#3b3a37,#121211)",
    "radial-gradient(70% 60% at 65% 65%, rgba(255,106,31,0.35), transparent 60%), linear-gradient(180deg,#34312e,#121211)",
    "radial-gradient(70% 60% at 70% 30%, rgba(120,130,150,0.35), transparent 60%), linear-gradient(180deg,#2e3134,#101112)",
]
const PAD = "clamp(40px, 4.5vw, 72px)"

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1440
 */
export default function SpendOSBento(props: Props) {
    const {
        mode,
        stepLength,
        interval,
        accent,
        loadFonts,
        radius,
        titleLine1,
        subheading,
        navOffset,
        topSpace,
        style,
    } = props
    const C = THEMES[props.theme] || THEMES.Dark
    const T = typeFor(C)
    // no section background unless one is set in the Background control
    const bg = props.background || "transparent"
    const images = [
        props.freedomImage,
        props.judgmentImage,
        props.foresightImage,
    ]
    const scrollMode = mode === "Scroll"

    const trackRef = useRef<HTMLDivElement>(null)
    const viewRef = useRef<HTMLDivElement>(null)
    const seen = useInView(viewRef, { amount: 0.3, once: true })
    // the title, subheading and button scroll by normally, above the pinned part
    const headRef = useRef<HTMLDivElement>(null)
    const headSeen = useInView(headRef, { amount: 0.4, once: true })
    const inView = useInView(viewRef, { amount: 0.3 })
    const reduce = useReducedMotion()

    const [active, setActive] = useState(0)
    const [beat, setBeat] = useState(0)
    const [paused, setPaused] = useState(false)
    const [hover, setHover] = useState(-1)
    const stepProgress = useMotionValue(0)
    const overall = useMotionValue(0) // 0..1 across all three stories

    useEffect(() => {
        if (!loadFonts || typeof document === "undefined") return
        if (document.querySelector("link[data-aerchain-fonts]")) return
        const l = document.createElement("link")
        l.rel = "stylesheet"
        l.href = FONTS_URL
        l.setAttribute("data-aerchain-fonts", "")
        document.head.appendChild(l)
    }, [loadFonts])

    // Scroll mode: position in the tall track picks the story; the remainder fills the tab line
    const { scrollYProgress } = useScroll({
        target: trackRef,
        offset: [`start ${navOffset}px`, "end end"],
    })
    useMotionValueEvent(scrollYProgress, "change", (v) => {
        if (!scrollMode) return
        const x = Math.min(2.9999, Math.max(0, v * 3))
        const i = Math.floor(x)
        stepProgress.set(x - i)
        overall.set(x / 3)
        setActive((a) => (a === i ? a : i))
    })

    // Autoplay mode
    useEffect(() => {
        if (scrollMode || paused || !inView) return
        stepProgress.set(1)
        const t = setInterval(
            () => setActive((a) => (a + 1) % 3),
            interval * 1000
        )
        return () => clearInterval(t)
    }, [scrollMode, paused, inView, interval])

    // Autoplay: the glow stroke eases to the end of the active story
    useEffect(() => {
        if (scrollMode) return
        const c = animate(overall, (active + 1) / 3, {
            duration: reduce ? 0 : 0.9,
            ease: [0.22, 1, 0.36, 1],
        })
        return () => c.stop()
    }, [active, scrollMode, reduce])

    // Each story plays as a short working thread once it is on screen
    useEffect(() => {
        if (reduce) return setBeat(99)
        if (!seen) return
        setBeat(0)
        const t = BEATS.map((ms, i) =>
            window.setTimeout(() => setBeat((b) => Math.max(b, i + 1)), ms)
        )
        return () => t.forEach(clearTimeout)
    }, [active, seen, reduce])
    const reply = () => {
        setBeat((b) => Math.max(b, 7))
        window.setTimeout(() => setBeat((b) => Math.max(b, 8)), 600)
    }

    const goTo = (i: number) => {
        if (scrollMode && trackRef.current && typeof window !== "undefined") {
            const el = trackRef.current
            const top =
                el.getBoundingClientRect().top + window.scrollY - navOffset
            const travel = el.offsetHeight - (window.innerHeight - navOffset)
            window.scrollTo({
                top: top + travel * ((i + 0.02) / 3),
                behavior: reduce ? "auto" : "smooth",
            })
        } else {
            setActive(i)
            setPaused(true)
        }
    }

    const rise = (delay: number, on = seen) => ({
        initial: { opacity: 0, y: 24 },
        animate: on ? { opacity: 1, y: 0 } : {},
        transition: {
            duration: reduce ? 0 : 0.9,
            ease: EASE,
            delay: reduce ? 0 : delay,
        },
    })

    // the icon tiles drift up a little as you scroll
    const { scrollYProgress: viewProgress } = useScroll({
        target: viewRef,
        offset: ["start end", "end start"],
    })
    const tileY = useTransform(
        scrollMode ? scrollYProgress : viewProgress,
        [0, 1],
        [0, -180]
    )

    // phone layout below 760px wide
    const [vw, setVw] = useState(1200)
    useEffect(() => {
        const el = viewRef.current
        if (!el) return
        const m = () => setVw(el.offsetWidth)
        m()
        if (typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver(m)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    const narrow = vw < 760

    const header = (
        <div
            ref={headRef}
            style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                flexDirection: "column",
                boxSizing: "border-box",
                padding: narrow
                    ? `${Math.min(topSpace, 40)}px 20px 24px`
                    : `${topSpace}px ${PAD} clamp(32px, 5vh, 56px)`,
                color: C.head,
                WebkitFontSmoothing: C.smoothing as any,
            }}
        >
            {/* Headline */}
            <motion.h2
                {...rise(0, headSeen)}
                style={{
                    ...T.heading,
                    fontSize: narrow
                        ? (props.titleSizeMobile ?? 34)
                        : (props.titleSize ?? 48),
                    margin: "0 auto",
                    maxWidth: props.titleWidth ? props.titleWidth : undefined,
                    color: C.head,
                    textAlign: "center",
                    whiteSpace: "pre-line",
                    textWrap: "balance" as any,
                }}
            >
                <span style={{ display: "block" }}>{titleLine1}</span>
                {props.titleLine2 ? (
                    <span
                        style={{
                            display: "block",
                            marginTop: props.lineGap ?? 0,
                            color: props.line2Tone === "Muted" ? C.sub : C.head,
                        }}
                    >
                        {props.titleLine2}
                    </span>
                ) : null}
            </motion.h2>
            {subheading && (
                <motion.p
                    {...rise(0.12, headSeen)}
                    style={{
                        ...T.lead,
                        fontSize: narrow ? 16 : 20,
                        margin: `${narrow ? 14 : 28}px auto 0`,
                        maxWidth: 560,
                        color: C.sub,
                        textAlign: "center",
                        textWrap: "balance" as any,
                    }}
                >
                    {subheading}
                </motion.p>
            )}
            {props.buttonLabel && (
                <motion.a
                    {...rise(0.22, headSeen)}
                    href={props.buttonLink}
                    style={{
                        ...T.button,
                        alignSelf: "center",
                        marginTop: narrow ? 16 : 28,
                        minHeight: 44,
                        padding: "0 22px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 10,
                        borderRadius: 999,
                        background: accent,
                        color: "#0A0A0A",
                        textDecoration: "none",
                    }}
                >
                    {props.buttonLabel}
                    <CtaArrow color="#0A0A0A" />
                </motion.a>
            )}
        </div>
    )

    const view = (
        <div
            ref={viewRef}
            style={{
                position: "relative",
                overflow: "hidden",
                height: `calc(100vh - ${navOffset}px)`,
                minHeight: (narrow ? 560 : 680) - navOffset,
                boxSizing: "border-box",
                padding: narrow
                    ? "16px 20px 20px"
                    : `clamp(20px, 3.5vh, 40px) ${PAD} clamp(28px, 4vh, 48px)`,
                display: "flex",
                flexDirection: "column",
                background: bg,
                color: C.head,
                WebkitFontSmoothing: C.smoothing as any,
            }}
        >
            {props.tiles && (
                <TileField
                    active={active}
                    accent={accent}
                    y={tileY}
                    strength={props.tileStrength ?? 0.7}
                />
            )}
            <div
                style={{
                    position: "relative",
                    zIndex: 1,
                    flex: 1,
                    minHeight: 0,
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                {/* Band */}
                <div>
                    <GlowBand
                        progress={overall}
                        accent={accent}
                        seen={seen}
                        reduce={!!reduce}
                    />
                </div>

                {/* Tabs: each sits exactly under its third of the band */}
                <div
                    role="tablist"
                    aria-label="What SpendOS changes"
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                        paddingTop: narrow ? 16 : "clamp(28px, 4vh, 40px)",
                    }}
                >
                    {COLUMNS.map((c, i) => {
                        const on = i === active
                        const hot = hover === i && !on
                        return (
                            <motion.button
                                key={c.label}
                                {...rise(0.45 + i * 0.12)}
                                role="tab"
                                aria-selected={on}
                                onClick={() => goTo(i)}
                                onMouseEnter={() => setHover(i)}
                                onMouseLeave={() => setHover(-1)}
                                style={{
                                    textAlign: narrow ? "center" : "left",
                                    background: "transparent",
                                    border: "none",
                                    padding: narrow
                                        ? "4px 0"
                                        : "0 clamp(24px, 3.5vw, 64px) 0 0",
                                    minHeight: 44,
                                    display: "flex",
                                    flexDirection: narrow ? "column" : "row",
                                    gap: narrow ? 10 : 24,
                                    alignItems: narrow
                                        ? "center"
                                        : "flex-start",
                                    color: C.head,
                                    cursor: on ? "default" : "pointer",
                                    minWidth: 0,
                                }}
                            >
                                <PixelIcon
                                    key={on ? `on-${active}` : `off-${i}`}
                                    shapes={ICONS[i]}
                                    color={
                                        on ? accent : hot ? C.tabHot : C.tabOff
                                    }
                                    wipe={on && seen}
                                    reduce={!!reduce}
                                    size={narrow ? 40 : 56}
                                />
                                <span
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 12,
                                        minWidth: 0,
                                        paddingTop: 2,
                                    }}
                                >
                                    <span
                                        style={{
                                            ...T.label,
                                            color: on
                                                ? accent
                                                : hot
                                                  ? C.tabHot
                                                  : C.labelOff,
                                            transition: "color .3s",
                                        }}
                                    >
                                        0{i + 1} · {c.label}
                                    </span>
                                    {!narrow && (
                                        <span
                                            style={{
                                                ...T.headline,
                                                maxWidth: 360,
                                                textWrap: "balance" as any,
                                                color: on
                                                    ? C.tabOn
                                                    : hot
                                                      ? C.tabHot
                                                      : C.tabOff,
                                                transition: "color .3s",
                                            }}
                                        >
                                            {c.title}
                                        </span>
                                    )}
                                </span>
                            </motion.button>
                        )
                    })}
                </div>

                {/* Phone: the active story's line sits under the tabs */}
                {narrow && (
                    <AnimatePresence mode="wait">
                        <motion.p
                            key={active}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: seen ? 1 : 0, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.4, ease: EASE }}
                            style={{
                                ...T.headline,
                                margin: "14px 0 0",
                                textAlign: "center",
                                color: C.tabOn,
                                textWrap: "balance" as any,
                            }}
                        >
                            {COLUMNS[active].title}
                        </motion.p>
                    </AnimatePresence>
                )}

                {/* Dashboard */}
                <motion.div
                    {...rise(0.8)}
                    style={{
                        position: "relative",
                        flex: 1,
                        minHeight: narrow ? 340 : 440,
                        maxHeight: 640,
                        marginTop: narrow ? 18 : "clamp(40px, 6vh, 64px)",
                        borderRadius: narrow ? Math.min(radius, 22) : radius,
                        overflow: "hidden",
                        padding: narrow ? 10 : "clamp(24px, 3.6vh, 44px)",
                        boxSizing: "border-box",
                        display: "flex",
                    }}
                >
                    {images.map((img, i) => (
                        <motion.div
                            key={i}
                            aria-hidden
                            initial={false}
                            animate={{
                                opacity: active === i ? 1 : 0,
                                scale: active === i ? 1 : 1.08,
                            }}
                            transition={{
                                duration: reduce ? 0 : 1.4,
                                ease: EASE,
                            }}
                            style={{
                                position: "absolute",
                                inset: 0,
                                backgroundImage: img?.src
                                    ? `url(${img.src})`
                                    : C.fallbacks[i],
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                            }}
                        />
                    ))}
                    <div
                        aria-hidden
                        style={{
                            position: "absolute",
                            inset: 0,
                            background: C.shade,
                        }}
                    />
                    <div
                        style={{
                            position: "relative",
                            flex: 1,
                            display: "flex",
                            minWidth: 0,
                        }}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={active}
                                initial="hide"
                                animate={seen ? "show" : "hide"}
                                exit="exit"
                                variants={{
                                    hide: {},
                                    show: {
                                        transition: { staggerChildren: 0.1 },
                                    },
                                    exit: {
                                        opacity: 0,
                                        y: -12,
                                        filter: "blur(6px)",
                                        transition: { duration: 0.25 },
                                    },
                                }}
                                style={{
                                    flex: 1,
                                    display: "grid",
                                    gridTemplateColumns: narrow
                                        ? "minmax(0, 1fr)"
                                        : "minmax(0, 1.7fr) minmax(0, 1fr)",
                                    gap: 16,
                                    minWidth: 0,
                                }}
                            >
                                <Cards
                                    v={VIEWS[active]}
                                    accent={accent}
                                    beat={beat}
                                    onReply={reply}
                                    compact={narrow}
                                    cta={
                                        VIEWS[active].linksOut && props.ctaLabel
                                            ? {
                                                  label: props.ctaLabel,
                                                  href: props.ctaLink,
                                              }
                                            : undefined
                                    }
                                />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </div>
    )

    if (!scrollMode)
        return (
            <ThemeCtx.Provider value={C}>
                <div style={{ ...style, background: bg }}>
                    {header}
                    {view}
                </div>
            </ThemeCtx.Provider>
        )

    return (
        <ThemeCtx.Provider value={C}>
            <div style={{ ...style, background: bg }}>
                {header}
                {/* only the band, tabs and dashboard pin */}
                <div
                    ref={trackRef}
                    style={{
                        position: "relative",
                        height: `${100 + stepLength * 3}vh`,
                    }}
                >
                    <div style={{ position: "sticky", top: navOffset }}>
                        {view}
                    </div>
                </div>
            </div>
        </ThemeCtx.Provider>
    )
}

/* ---------- Dashboard ---------- */
// Beats for each story: 1 found · 2–5 checks tick · 6 question · 7 reply sent · 8 result lands

const BEATS = [300, 800, 1150, 1500, 1850, 2400, 4600, 5200]

const item = {
    hide: { opacity: 0, y: 18, filter: "blur(8px)" },
    show: {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        transition: { duration: 0.8, ease: EASE },
    },
}

const INK = "#F4F3F1"
const DIM = "rgba(244,243,241,0.62)"
const LINE = "rgba(255,255,255,0.12)"

// Steps a panel down through denser layouts until its content fits the height it gets.
// Level resets when the panel is resized, then climbs again before paint, so nothing overlaps.
function useFit(ref: React.RefObject<HTMLDivElement>, max: number) {
    const [lv, setLv] = React.useState(0)
    React.useLayoutEffect(() => {
        const el = ref.current
        const last = el?.lastElementChild as HTMLElement | null
        if (!el || !last || lv >= max) return
        // offsetTop ignores transforms, so entry animations do not count as overflow
        const need = last.offsetTop + last.offsetHeight
        if (need > el.clientHeight + 1) setLv(lv + 1)
    })
    React.useEffect(() => {
        // Web fonts change line heights after first paint: measure again once they land
        const f =
            typeof document !== "undefined" ? (document as any).fonts : null
        if (!f) return
        let live = true
        const reset = () => live && setLv(0)
        f.ready?.then(reset)
        f.addEventListener?.("loadingdone", reset)
        return () => {
            live = false
            f.removeEventListener?.("loadingdone", reset)
        }
    }, [])
    React.useEffect(() => {
        const el = ref.current
        if (!el || typeof ResizeObserver === "undefined") return
        let w = 0,
            h = 0
        const ro = new ResizeObserver(([e]) => {
            const r = e.contentRect
            if (Math.abs(r.height - h) > 2 || Math.abs(r.width - w) > 2) {
                w = r.width
                h = r.height
                setLv(0)
            }
        })
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    return lv
}

function Cards(p: {
    v: (typeof VIEWS)[number]
    accent: string
    beat: number
    onReply: () => void
    compact?: boolean
    cta?: { label: string; href: string }
}) {
    const { v, beat, compact } = p
    const C = React.useContext(ThemeCtx)
    const T = typeFor(C)
    const INK = C.ink,
        DIM = C.dim,
        LINE = C.line,
        frost = C.frost
    const mainRef = React.useRef<HTMLDivElement>(null)
    const sideRef = React.useRef<HTMLDivElement>(null)
    // Main: 1 drops the request bubble, 2 drops the intro line, 3+ trims check rows (min 2)
    const fit = useFit(mainRef, compact ? 2 : 4)
    // Side: 1 drops the description, 2 tightens the steps
    const sideFit = useFit(sideRef, 2)
    const rows = compact
        ? v.rows.slice(0, 2)
        : v.rows.slice(0, Math.max(2, v.rows.length - Math.max(0, fit - 2)))
    const checked = Math.max(0, Math.min(rows.length, beat - 1))
    const asking = beat >= 6 && beat < 7
    const replied = beat >= 7
    const done = beat >= 8
    const status = done
        ? "Done"
        : asking
          ? "Ready for you" // PATCH: friendly status
          : beat >= 1
            ? "Working"
            : "Ready"
    const show = (on: boolean, delay = 0): React.CSSProperties => ({
        opacity: on ? 1 : 0,
        transform: on ? "none" : "translateY(8px)",
        transition: `opacity 360ms ease ${delay}ms, transform 520ms cubic-bezier(.2,.8,.2,1) ${delay}ms`,
    })
    const lit = [beat >= 5, beat >= 6, done]
    const R = compact ? 18 : 22
    const padX = compact ? 18 : 28
    const hair = `1px solid ${LINE}`

    // Small mono label used across the panel
    const Label = (q: {
        children: React.ReactNode
        color?: string
        style?: React.CSSProperties
    }) => (
        <span
            style={{
                ...T.label,
                fontSize: 11,
                color: q.color || DIM,
                ...q.style,
            }}
        >
            {q.children}
        </span>
    )

    const Result = (
        <div
            style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                ...show(true),
            }}
        >
            <span
                style={{
                    width: 10,
                    height: 10,
                    marginTop: 6,
                    background: p.accent,
                    flex: "none",
                    boxShadow: `0 0 14px ${p.accent}`,
                }}
            />
            <span
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                    minWidth: 0,
                }}
            >
                <span
                    style={{
                        ...T.title,
                        fontSize: compact ? 17 : 20,
                        color: INK,
                    }}
                >
                    {v.resultTitle}
                </span>
                <span style={{ ...T.ui, fontSize: 14, color: DIM }}>
                    {v.resultNote}
                </span>
            </span>
        </div>
    )

    return (
        <>
            {/* Main panel: the request, the checks, the decision */}
            <motion.div
                variants={item}
                style={{
                    ...frost,
                    borderRadius: R,
                    display: "flex",
                    flexDirection: "column",
                    minWidth: 0,
                    minHeight: 0,
                    overflow: "hidden",
                }}
            >
                {/* Window bar */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: compact ? "12px 18px" : "14px 28px",
                        borderBottom: hair,
                    }}
                >
                    <span
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            minWidth: 0,
                        }}
                    >
                        <span
                            style={{
                                width: 8,
                                height: 8,
                                background: p.accent,
                                flex: "none",
                            }}
                        />
                        <Label color={INK}>SpendOS</Label>
                        <Label>/</Label>
                        <Label>{v.docRef}</Label>
                    </span>
                    <span
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            flexShrink: 0,
                        }}
                    >
                        <motion.span
                            animate={{
                                opacity: !done && beat >= 1 ? [0.3, 1, 0.3] : 1,
                            }}
                            transition={
                                !done && beat >= 1
                                    ? { duration: 1.4, repeat: Infinity }
                                    : { duration: 0.2 }
                            }
                            style={{
                                width: 6,
                                height: 6,
                                borderRadius: "50%",
                                background: done || asking ? p.accent : INK,
                                boxShadow:
                                    done || asking
                                        ? `0 0 10px ${p.accent}`
                                        : "none",
                            }}
                        />
                        <Label color={done || asking ? INK : DIM}>
                            {status}
                        </Label>
                    </span>
                </div>

                <div
                    ref={mainRef}
                    style={{
                        position: "relative",
                        flex: 1,
                        minHeight: 0,
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        padding: compact
                            ? "16px 18px 0"
                            : "clamp(16px, 2.6vh, 26px) 28px 0",
                    }}
                >
                    <span
                        style={{
                            ...T.headline,
                            fontSize: compact ? 24 : 28,
                            color: INK,
                        }}
                    >
                        {v.docTitle}
                    </span>

                    {v.ask && !compact && fit < 1 && (
                        <div
                            style={{
                                alignSelf: "flex-end",
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                                marginTop: "clamp(4px, 1vh, 12px)",
                                maxWidth: "80%",
                            }}
                        >
                            <Label>You</Label>
                            <span
                                style={{
                                    ...T.ui,
                                    padding: "10px 14px",
                                    borderRadius: "14px 14px 4px 14px",
                                    background: C.chip,
                                    border: hair,
                                    color: INK,
                                }}
                            >
                                {v.ask}
                            </span>
                        </div>
                    )}

                    {fit < 2 && (
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                                marginTop: compact
                                    ? 14
                                    : "clamp(8px, 1.2vh, 14px)",
                                ...show(beat >= 1),
                            }}
                        >
                            <span
                                style={{
                                    ...T.ui,
                                    fontSize: compact ? 14 : 15,
                                    color: INK,
                                }}
                            >
                                {v.found}
                            </span>
                        </div>
                    )}

                    {/* Checks: a quiet list, hairlines only */}
                    <div
                        style={{
                            marginTop: compact ? 8 : 10,
                            ...show(beat >= 1, 80),
                        }}
                    >
                        {rows.map((r, i) => {
                            const ok = i < checked
                            return (
                                <div
                                    key={r.key}
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: compact
                                            ? "16px 64px minmax(0,1fr)"
                                            : "18px 92px minmax(0,1fr) auto",
                                        columnGap: compact ? 10 : 14,
                                        alignItems: "center",
                                        padding: compact
                                            ? "9px 0"
                                            : "clamp(6px, 0.8vh, 9px) 0",
                                        borderTop: hair,
                                    }}
                                >
                                    <span
                                        style={{
                                            width: compact ? 16 : 18,
                                            height: compact ? 16 : 18,
                                            borderRadius: "50%",
                                            boxSizing: "border-box",
                                            border: ok
                                                ? "none"
                                                : `1.25px solid ${C.checkOff}`,
                                            background: ok
                                                ? INK
                                                : "transparent",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            transform: ok
                                                ? "scale(1)"
                                                : "scale(0.85)",
                                            transition:
                                                "background 160ms ease, transform 320ms cubic-bezier(.2,.8,.2,1)",
                                        }}
                                    >
                                        <span
                                            style={{
                                                opacity: ok ? 1 : 0,
                                                transition:
                                                    "opacity 160ms ease",
                                                display: "flex",
                                            }}
                                        >
                                            <Tick color={C.onInk} size={10} />
                                        </span>
                                    </span>
                                    <Label>{r.key}</Label>
                                    <span
                                        style={{
                                            ...T.ui,
                                            color: ok ? INK : DIM,
                                            whiteSpace: "nowrap",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            transition: "color 200ms ease",
                                        }}
                                    >
                                        {r.value}
                                    </span>
                                    {!compact && (
                                        <Label
                                            color={ok ? INK : "transparent"}
                                            style={{
                                                transition: "color 200ms ease",
                                            }}
                                        >
                                            Checked
                                        </Label>
                                    )}
                                </div>
                            )
                        })}
                        <div style={{ borderTop: hair }} />
                    </div>
                </div>

                {/* Decision bar */}
                <div
                    style={{
                        padding: compact
                            ? "14px 18px 18px"
                            : "clamp(12px, 1.6vh, 18px) 20px 20px",
                    }}
                >
                    {compact && done ? (
                        Result
                    ) : (
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: 14,
                                flexWrap: "wrap",
                                padding: compact
                                    ? "12px 12px 12px 14px"
                                    : "10px 10px 10px 18px",
                                borderRadius: 16,
                                background: C.checkBg,
                                border: `1px solid ${asking ? p.accent : LINE}`,
                                boxShadow: asking
                                    ? `0 0 0 4px ${p.accent}1F`
                                    : "none",
                                transition:
                                    "border-color 300ms ease, box-shadow 300ms ease",
                                ...show(beat >= 6),
                            }}
                        >
                            <span
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 4,
                                    minWidth: 0,
                                }}
                            >
                                <Label color={p.accent}>
                                    {replied ? "You replied" : "Waiting for your answer"} {/* PATCH: friendly status */}
                                </Label>
                                <span style={{ ...T.ui, color: INK }}>
                                    {v.question}
                                </span>
                            </span>
                            {!replied ? (
                                <button
                                    onClick={p.onReply}
                                    style={{
                                        ...T.button,
                                        minHeight: 44,
                                        padding: "0 20px",
                                        borderRadius: 999,
                                        border: "none",
                                        background: p.accent,
                                        color: "#0A0A0A",
                                        cursor: "pointer",
                                        boxShadow: `0 8px 24px ${p.accent}40`,
                                    }}
                                >
                                    {v.reply}
                                </button>
                            ) : (
                                <span
                                    style={{
                                        ...T.ui,
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 8,
                                        minHeight: 44,
                                        padding: "0 16px",
                                        borderRadius: 999,
                                        background: INK,
                                        color: C.onInk,
                                    }}
                                >
                                    <Tick color={C.onInk} size={11} />
                                    {v.reply}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </motion.div>

            {/* Side panel (desktop only): how it runs, then the outcome */}
            {!compact && (
                <motion.div
                    variants={item}
                    style={{
                        background: C.stepsBg,
                        border: hair,
                        borderRadius: R,
                        color: INK,
                        display: "flex",
                        flexDirection: "column",
                        minWidth: 0,
                        minHeight: 0,
                        overflow: "hidden",
                        backdropFilter: "blur(30px)",
                        WebkitBackdropFilter: "blur(30px)",
                    }}
                >
                    <div
                        style={{
                            padding: "14px 28px",
                            borderBottom: hair,
                            display: "flex",
                            justifyContent: "space-between",
                        }}
                    >
                        <Label color={INK}>How it runs</Label>
                        <Label>{v.tab}</Label>
                    </div>
                    <div
                        ref={sideRef}
                        style={{
                            position: "relative",
                            flex: 1,
                            minHeight: 0,
                            overflow: "hidden",
                            padding:
                                sideFit > 1
                                    ? "14px 28px"
                                    : "clamp(18px, 2.6vh, 24px) 28px",
                            display: "flex",
                            flexDirection: "column",
                            gap: 18,
                        }}
                    >
                        {sideFit < 1 && (
                            <span
                                style={{ ...T.ui, color: DIM, lineHeight: 1.5 }}
                            >
                                {v.body}
                            </span>
                        )}
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                marginTop: "auto",
                            }}
                        >
                            {v.steps.map((st, j) => {
                                const on = lit[j]
                                const last = j === v.steps.length - 1
                                return (
                                    <div
                                        key={j}
                                        style={{
                                            position: "relative",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 14,
                                            padding:
                                                sideFit > 1 ? "4px 0" : "7px 0",
                                        }}
                                    >
                                        {!last && (
                                            <span
                                                style={{
                                                    position: "absolute",
                                                    left: 15,
                                                    top: "50%",
                                                    height: "100%",
                                                    width: 2,
                                                    background: C.stepRule,
                                                    overflow: "hidden",
                                                }}
                                            >
                                                <span
                                                    style={{
                                                        display: "block",
                                                        width: "100%",
                                                        height: lit[j + 1]
                                                            ? "100%"
                                                            : "0%",
                                                        background: p.accent,
                                                        transition:
                                                            "height 480ms cubic-bezier(.2,.8,.2,1)",
                                                    }}
                                                />
                                            </span>
                                        )}
                                        <span
                                            style={{
                                                position: "relative",
                                                width: 32,
                                                height: 32,
                                                flex: "none",
                                                borderRadius: 10,
                                                background: on
                                                    ? INK
                                                    : C.stepTile,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                transition:
                                                    "background 240ms ease",
                                            }}
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 16 16"
                                                aria-hidden
                                            >
                                                <path
                                                    d={STEP_GLYPHS[st.icon]}
                                                    fill="none"
                                                    stroke={
                                                        on ? C.onInk : C.stepOff
                                                    }
                                                    strokeWidth={1.5}
                                                    strokeLinecap="square"
                                                    strokeLinejoin="miter"
                                                    style={{
                                                        transition:
                                                            "stroke 240ms ease",
                                                    }}
                                                />
                                            </svg>
                                        </span>
                                        <span
                                            style={{
                                                ...T.ui,
                                                color: on ? INK : C.stepOff,
                                                transition: "color 240ms ease",
                                            }}
                                        >
                                            {st.text}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Outcome */}
                    <div
                        style={{
                            borderTop: hair,
                            padding: "clamp(16px, 2.4vh, 22px) 28px",
                            display: "flex",
                            flexDirection: "column",
                            gap: 12,
                            background: C.checkBg,
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <Label color={done ? p.accent : DIM}>
                                {done ? "Outcome" : "Checks"}
                            </Label>
                            <Label color={INK}>
                                {checked}/{rows.length}
                            </Label>
                        </div>
                        {done ? (
                            Result
                        ) : (
                            <>
                                <span style={{ ...T.title, color: INK }}>
                                    {asking
                                        ? "Waiting for you"
                                        : "Working on it"}
                                </span>
                                <span
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: `repeat(${rows.length}, 1fr)`,
                                        gap: 4,
                                    }}
                                >
                                    {rows.map((_, k) => (
                                        <span
                                            key={k}
                                            style={{
                                                height: 3,
                                                background:
                                                    k < checked
                                                        ? INK
                                                        : C.stepRule,
                                                transition: `background 240ms ease ${k * 40}ms`,
                                            }}
                                        />
                                    ))}
                                </span>
                            </>
                        )}
                        {p.cta && (
                            <a
                                href={p.cta.href}
                                style={{
                                    ...T.button,
                                    marginTop: 2,
                                    minHeight: 40,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: 12,
                                    paddingTop: 12,
                                    borderTop: hair,
                                    color: INK,
                                    textDecoration: "none",
                                }}
                            >
                                {p.cta.label}
                                <CtaArrow color={p.accent} />
                            </a>
                        )}
                    </div>
                </motion.div>
            )}
        </>
    )
}

function CtaArrow({ color }: { color: string }) {
    return (
        <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke={color}
            strokeWidth={1.6}
            strokeLinecap="square"
            aria-hidden
        >
            <path d="M3 8h9M8.5 4l4 4-4 4" />
        </svg>
    )
}

function Tick({ color, size }: { color: string; size: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke={color}
            strokeWidth={3}
            aria-hidden
        >
            <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
    )
}

// Same motion as the Agents grid: when a tab turns on, each bar of the icon wipes in
// from the left, row by row (420ms, 40ms apart), and the colour switches in two steps.
function PixelIcon({
    shapes,
    color,
    wipe,
    reduce,
    size = 56,
}: {
    shapes: number[][]
    color: string
    wipe: boolean
    reduce: boolean
    size?: number
}) {
    const C = React.useContext(ThemeCtx)
    const rows = Array.from(new Set(shapes.map((r) => r[1]))).sort(
        (x, y) => x - y
    )
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            aria-hidden
            shapeRendering="crispEdges"
            style={{ flexShrink: 0, display: "block" }}
        >
            <rect width="64" height="64" fill={C.iconTile} />
            <g fill={C.iconStripe}>
                {Array.from({ length: 11 }).map((_, i) => (
                    <rect key={i} y={2 + i * 6} width="64" height="2" />
                ))}
            </g>
            <g style={{ fill: color, transition: "fill 200ms steps(2)" }}>
                {shapes.map(([x, y, w, h], i) =>
                    wipe && !reduce ? (
                        <motion.rect
                            key={i}
                            x={x}
                            y={y}
                            width={w}
                            height={h}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{
                                duration: 0.42,
                                ease: [0.16, 1, 0.3, 1],
                                delay: rows.indexOf(y) * 0.04,
                            }}
                            style={{
                                transformBox: "fill-box",
                                transformOrigin: "left center",
                            }}
                        />
                    ) : (
                        <rect key={i} x={x} y={y} width={w} height={h} />
                    )
                )}
            </g>
        </svg>
    )
}

/* ---------- Property controls ---------- */

SpendOSBento.defaultProps = {
    tiles: true,
    tileStrength: 0.7,
    theme: "Dark",
    buttonLabel: "Explore SpendOS",
    buttonLink: "/spendos",
    ctaLabel: "See what SpendOS reads",
    ctaLink: "/knowledge-hub",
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
    topSpace: 72,
    mode: "Scroll",
    stepLength: 90,
    interval: 6.5,
    accent: "#FF6A1F",
    background: "",
    loadFonts: true,
    radius: 28,
}

addPropertyControls(SpendOSBento, {
    tiles: {
        type: ControlType.Boolean,
        title: "Icon tiles",
        defaultValue: true,
    },
    tileStrength: {
        type: ControlType.Number,
        title: "Tile strength",
        min: 0.1,
        max: 1,
        step: 0.05,
        defaultValue: 0.7,
        hidden: (p: Props) => !p.tiles,
    },
    theme: {
        type: ControlType.Enum,
        title: "Theme",
        options: ["Dark", "Light"],
        defaultValue: "Dark",
        displaySegmentedControl: true,
    },
    buttonLabel: {
        type: ControlType.String,
        title: "Button text",
        defaultValue: "Explore SpendOS",
        description: "Main button under the subheading. Leave empty to hide.",
    },
    buttonLink: {
        type: ControlType.Link,
        title: "Button link",
        defaultValue: "/spendos",
    },
    ctaLabel: {
        type: ControlType.String,
        title: "Foresight link",
        defaultValue: "See what SpendOS reads",
        description: "Shown on the Foresight story. Leave empty to hide.",
    },
    ctaLink: {
        type: ControlType.Link,
        title: "Link to",
        defaultValue: "/knowledge-hub",
    },
    freedomImage: { type: ControlType.ResponsiveImage, title: "Freedom BG" },
    judgmentImage: { type: ControlType.ResponsiveImage, title: "Judgment BG" },
    foresightImage: {
        type: ControlType.ResponsiveImage,
        title: "Foresight BG",
    },
    titleLine1: {
        type: ControlType.String,
        title: "Title line 1",
        defaultValue: "SpendOS changes",
    },
    titleLine2: {
        type: ControlType.String,
        title: "Title line 2",
        defaultValue: "three things.",
        description: "Leave empty for a one-line title.",
    },
    line2Tone: {
        type: ControlType.Enum,
        title: "Line 2 tone",
        options: ["Same", "Muted"],
        defaultValue: "Same",
        displaySegmentedControl: true,
        hidden: (p: any) => !p.titleLine2,
    },
    lineGap: {
        type: ControlType.Number,
        title: "Line gap",
        min: -20,
        max: 60,
        step: 1,
        unit: "px",
        defaultValue: 0,
        hidden: (p: any) => !p.titleLine2,
    },
    titleSize: {
        type: ControlType.Number,
        title: "Title size",
        min: 28,
        max: 96,
        step: 1,
        unit: "px",
        defaultValue: 48,
    },
    titleSizeMobile: {
        type: ControlType.Number,
        title: "Title phone",
        min: 22,
        max: 56,
        step: 1,
        unit: "px",
        defaultValue: 34,
    },
    titleWidth: {
        type: ControlType.Number,
        title: "Title width",
        min: 0,
        max: 1200,
        step: 10,
        unit: "px",
        defaultValue: 0,
        description:
            "0 = no limit. Narrow it to force the title onto more lines.",
    },
    subheading: {
        type: ControlType.String,
        title: "Subheading",
        defaultValue:
            "One policy decides where agents act alone and where a person decides.",
        displayTextArea: true,
    },
    navOffset: {
        type: ControlType.Number,
        title: "Nav height",
        defaultValue: 64,
        min: 0,
        max: 160,
        unit: "px",
        description:
            "Height of your fixed top nav. The section pins just below it.",
    },
    topSpace: {
        type: ControlType.Number,
        title: "Top space",
        defaultValue: 72,
        min: 16,
        max: 160,
        step: 4,
        unit: "px",
        description: "Space above the title.",
    },
    mode: {
        type: ControlType.Enum,
        title: "Mode",
        options: ["Scroll", "Autoplay"],
        defaultValue: "Scroll",
        displaySegmentedControl: true,
    },
    stepLength: {
        type: ControlType.Number,
        title: "Scroll / step",
        defaultValue: 90,
        min: 40,
        max: 200,
        step: 10,
        unit: "vh",
        hidden: (p: Props) => p.mode !== "Scroll",
    },
    interval: {
        type: ControlType.Number,
        title: "Interval",
        defaultValue: 6.5,
        min: 3,
        max: 15,
        step: 0.5,
        unit: "s",
        hidden: (p: Props) => p.mode !== "Autoplay",
    },
    accent: {
        type: ControlType.Color,
        title: "Accent",
        defaultValue: "#FF6A1F",
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        optional: true,
        description: "Empty = no background (transparent).",
    },
    radius: {
        type: ControlType.Number,
        title: "Radius",
        defaultValue: 28,
        min: 0,
        max: 48,
        unit: "px",
    },
    loadFonts: {
        type: ControlType.Boolean,
        title: "Load fonts",
        defaultValue: true,
    },
})

/* ---------- Glow progress ---------- */
// One stroke of progress across all three stories: a quiet track, a warm stroke,
// and light that gathers at the leading edge (after GlowProgress).
// Faint ticks mark where each story starts, so the stroke still lines up with the tabs.

function GlowBand(p: {
    progress: MotionValue<number>
    accent: string
    seen: boolean
    reduce: boolean
}) {
    const C = React.useContext(ThemeCtx)
    const width = useTransform(p.progress, (v) => `${clamp01(v) * 100}%`)
    const h = 3
    const mix = (a: number) =>
        `color-mix(in srgb, ${p.accent} ${a}%, transparent)`
    const warm = `color-mix(in srgb, ${p.accent} 50%, #FFC46B)`
    const tip =
        C.page === "#0A0A0A"
            ? "#FFF0E4"
            : `color-mix(in srgb, ${p.accent} 60%, #FFC46B)`
    const track =
        C.page === "#0A0A0A" ? "rgba(255,255,255,0.09)" : "rgba(17,17,16,0.1)"
    const bar: React.CSSProperties = {
        position: "absolute",
        left: 0,
        top: "50%",
        height: h,
        marginTop: -h / 2,
        borderRadius: h,
    }
    const bloom = (
        blur: number,
        grow: number,
        o: number,
        reach: number
    ): React.CSSProperties => ({
        ...bar,
        height: h + grow,
        marginTop: -(h + grow) / 2,
        background: `linear-gradient(90deg, transparent calc(100% - ${reach}px), ${mix(22)} calc(100% - ${reach * 0.55}px), ${p.accent} 100%)`,
        filter: `blur(${blur}px)`,
        opacity: o,
    })
    return (
        <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: p.seen ? 1 : 0 }}
            transition={{
                duration: p.reduce ? 0 : 0.8,
                ease: EASE,
                delay: p.reduce ? 0 : 0.2,
            }}
            style={{ position: "relative", width: "100%", height: 40 }}
        >
            <div style={{ ...bar, width: "100%", background: track }} />
            {[1, 2].map((k) => (
                <span
                    key={k}
                    style={{
                        position: "absolute",
                        left: `${(k / 3) * 100}%`,
                        top: "50%",
                        width: 1,
                        height: 9,
                        marginTop: -4.5,
                        background: track,
                    }}
                />
            ))}
            <motion.div style={{ ...bloom(16, 12, 0.6, 420), width }} />
            <motion.div style={{ ...bloom(4, 1, 0.8, 300), width }} />
            <motion.div
                style={{
                    position: "absolute",
                    left: width,
                    top: "50%",
                    width: 56,
                    height: 20,
                    marginLeft: -32,
                    marginTop: -10,
                    background: `radial-gradient(50% 50% at 50% 50%, color-mix(in srgb, ${warm} 55%, transparent) 0%, ${mix(18)} 50%, transparent 100%)`,
                    opacity: 0.8,
                    pointerEvents: "none",
                }}
            />
            <motion.div
                style={{
                    ...bar,
                    width,
                    background: `linear-gradient(90deg, ${mix(30)} 0%, ${p.accent} min(60%, calc(100% - 200px)), ${p.accent} calc(100% - 110px), ${warm} calc(100% - 34px), ${tip} 100%)`,
                }}
            />
        </motion.div>
    )
}

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)

/* ---------- Tile field ---------- */
// A quiet grid of glass tiles behind the whole section. It drifts up a little as you scroll.
// Some tiles carry a line icon from the active story, so the field changes with the tabs.
// Now and then one lights in the accent, for the thing that needs a person.

const TILE_ICONS: Record<string, string> = {
    docPlus: "M6 3h8l4 4v14H6z M14 3v4h4 M12 11v6 M9 14h6",
    box: "M4 5h16v4H4z M5 9v11h14V9 M10 13h4",
    mail: "M3 6h18v12H3z M3 7l9 6 9-6",
    receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6 M9 16h3",
    reorder: "M20 11a8 8 0 1 0-2.3 5.7 M20 4v7h-7",
    cart: "M3 4h3l2 11h11l2-8H7 M8 19h2v2H8z M17 19h2v2h-2z",
    truck: "M2 6h12v10H2z M14 10h4l3 3v3h-7 M5 17h2v2H5z M16 17h2v2h-2z",
    lines: "M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5",
    shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z M8.5 12l2.5 2.5 4.5-5",
    scales: "M12 4v16 M7 20h10 M4 7h16 M6 7l-3 6h6z M18 7l-3 6h6z",
    compare: "M4 20V5h6v15 M14 20V5h6v15 M7 9v6 M17 9v6",
    person: "M9 3h6v6H9z M4 21v-4l3-3h10l3 3v4",
    flag: "M5 21V4 M5 4h12l-2 4 2 4H5",
    sign: "M4 20h6 M14 4l6 6-9 9H5v-6z",
    check: "M4 4h16v16H4z M8 12l3 3 5-6",
    chart: "M3 20h18 M5 16l5-5 4 3 6-7 M15 7h5v5",
    bell: "M6 17v-6a6 6 0 0 1 12 0v6l2 2H4z M10 21h4",
    calendar: "M4 5h16v15H4z M4 9h16 M8 3v4 M16 3v4 M8 13h3v3H8z",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M10 10h4v4h-4z",
    bars: "M5 20v-8 M10 20V6 M15 20v-10 M20 20V4",
    clock: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M12 7v5l3 3",
    down: "M3 6l6 6 4-4 8 8 M15 16h6v-6",
    globe: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18",
}

// which icons each story brings into the field
const STORY_ICONS: string[][] = [
    ["docPlus", "box", "mail", "receipt", "reorder", "cart", "truck"], // Freedom: routine buying
    ["shield", "scales", "compare", "person", "flag", "sign", "lines"], // Judgment: decisions
    ["chart", "bell", "calendar", "eye", "bars", "clock", "down", "globe"], // Foresight: what is coming
]

function TileField(p: {
    active: number
    accent: string
    y: MotionValue<number>
    strength: number
}) {
    const C = React.useContext(ThemeCtx)
    const light = C.page !== "#0A0A0A"
    const ref = useRef<HTMLDivElement>(null)
    const [box, setBox] = useState({ w: 1200, h: 900 })

    useEffect(() => {
        const el = ref.current
        if (!el) return
        const m = () => setBox({ w: el.offsetWidth, h: el.offsetHeight })
        m()
        if (typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver(m)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    const small = box.w < 700
    const tile = small ? 48 : 72
    const gap = small ? 10 : 16
    const pitch = tile + gap
    const cols = Math.ceil((box.w + gap) / pitch) + 1
    const rows = Math.ceil((box.h + 220) / pitch) + 1 // extra rows for the upward drift
    const left = (box.w - (cols * pitch - gap)) / 2
    const icons = STORY_ICONS[p.active] || STORY_ICONS[0]

    // kept quiet so the content always reads first
    const unlitBg = light ? "rgba(17,17,16,0.014)" : "rgba(255,255,255,0.012)"
    const unlitLine = light ? "rgba(17,17,16,0.035)" : "rgba(255,255,255,0.03)"
    const litBg = light ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.035)"
    const litLine = light ? "rgba(17,17,16,0.06)" : "rgba(255,255,255,0.065)"
    const ink = light ? "rgba(26,26,24,0.3)" : "rgba(232,231,224,0.3)"

    const cells: React.ReactNode[] = []
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const lit = hash(r * 31 + c * 17 + 7) < 0.1
            const name = icons[(r * 3 + c * 5) % icons.length] // neighbours in a row never repeat
            const warm = lit && hash(r * 7 + c * 3 + 1) < 0.1
            cells.push(
                <div
                    key={`${r}-${c}`}
                    style={{
                        position: "absolute",
                        left: left + c * pitch,
                        top: r * pitch,
                        width: tile,
                        height: tile,
                        boxSizing: "border-box",
                        borderRadius: small ? 9 : 12,
                        background: lit ? litBg : unlitBg,
                        border: `1px solid ${lit ? litLine : unlitLine}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    {lit && (
                        <svg
                            key={`${p.active}-${name}`}
                            width={small ? 22 : 32}
                            height={small ? 22 : 32}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke={
                                warm
                                    ? `color-mix(in srgb, ${p.accent} 55%, transparent)`
                                    : ink
                            }
                            strokeWidth={1.6}
                            strokeLinecap="square"
                            strokeLinejoin="miter"
                            aria-hidden
                            style={{
                                animation:
                                    "tfIn 700ms cubic-bezier(.2,.8,.2,1) both",
                            }}
                        >
                            <path d={TILE_ICONS[name]} />
                        </svg>
                    )}
                </div>
            )
        }
    }

    return (
        <div
            ref={ref}
            aria-hidden
            style={{
                position: "absolute",
                inset: 0,
                zIndex: 0,
                overflow: "hidden",
                pointerEvents: "none",
                opacity: p.strength,
                WebkitMaskImage:
                    "linear-gradient(to bottom, transparent 0, #000 22%, #000 78%, transparent 100%)",
                maskImage:
                    "linear-gradient(to bottom, transparent 0, #000 22%, #000 78%, transparent 100%)",
            }}
        >
            <style>
                {
                    "@keyframes tfIn{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}"
                }
            </style>
            <motion.div
                style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: 0,
                    height: rows * pitch,
                    y: p.y,
                }}
            >
                {cells}
            </motion.div>
        </div>
    )
}

const hash = (i: number) => {
    const x = Math.sin(i * 127.1) * 43758.5453
    return x - Math.floor(x)
}
