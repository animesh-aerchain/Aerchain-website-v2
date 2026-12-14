// Aerchain · Customer quotes
// "Procurement leaders say what changed, and their finance teams measured it."
// Left: an intro line, one big serif quote and who said it, then the four customers as tabs.
// Right: a photo card per customer with its number on it. Upload one photo per customer.
// Auto-advances; click a customer to jump. Paste into Framer: Assets > Code > New file.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1280
 */

type Story = {
    company: string
    person: string
    role: string
    quote: string
    image?: any
    stat: string
    statLine: string
    measure: string
    link?: string
}

type Props = {
    intro: string
    stories: Story[]
    autoAdvance: boolean
    interval: number
    breakpoint: number
    serifFont: string
    sansFont: string
    introSize: number
    quoteSize: number
    statSize: number
    background: string
    ink: string
    muted: string
    soft: string
    accent: string
    imageDim: number
    imageWidth: number
    loadFonts: boolean
    style?: React.CSSProperties
}

const EASE = "cubic-bezier(0.16,1,0.3,1)"
// placeholder looks, used until a photo is uploaded
const FALLBACK = [
    "radial-gradient(70% 60% at 30% 35%, #C9772F 0%, #6B3A17 45%, #1A0F08 100%)",
    "radial-gradient(70% 60% at 70% 30%, #8E9AA3 0%, #3E474D 50%, #0E1113 100%)",
    "radial-gradient(70% 60% at 50% 25%, #D59A5B 0%, #5E4129 50%, #120C08 100%)",
    "radial-gradient(70% 60% at 35% 30%, #A7958A 0%, #4A3D36 50%, #110E0C 100%)",
]

const srcOf = (img: any) => (typeof img === "string" ? img : img?.src || "")

export default function CustomerQuotes(props: Props) {
    const p = { ...(CustomerQuotes as any).defaultProps } as Props
    for (const k in props)
        if ((props as any)[k] !== undefined && (props as any)[k] !== null)
            (p as any)[k] = (props as any)[k]

    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const rootRef = React.useRef<HTMLDivElement>(null)
    const [w, setW] = React.useState(1280)
    const [k, setK] = React.useState(0)
    const [paused, setPaused] = React.useState(false)
    const [tick, setTick] = React.useState(0)

    React.useLayoutEffect(() => {
        const el = rootRef.current
        if (!el) return
        const m = () => setW(el.offsetWidth)
        m()
        const ro = new ResizeObserver(m)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    React.useEffect(() => {
        if (!p.loadFonts || typeof document === "undefined") return
        if (document.querySelector("link[data-aerchain-cq]")) return
        const l = document.createElement("link")
        l.rel = "stylesheet"
        l.href =
            "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,300..600&family=Bricolage+Grotesque:opsz,wght@12..96,400..700&display=swap"
        l.setAttribute("data-aerchain-cq", "")
        document.head.appendChild(l)
    }, [p.loadFonts])

    const stories = p.stories?.length
        ? p.stories
        : (CustomerQuotes as any).defaultProps.stories
    const n = stories.length
    const cur = Math.min(k, n - 1)
    const s = stories[cur]

    const running = p.autoAdvance && !isCanvas && !paused && n > 1
    React.useEffect(() => {
        if (!running) return
        const id = setTimeout(() => setK((v) => (v + 1) % n), p.interval * 1000)
        return () => clearTimeout(id)
    }, [running, cur, n, p.interval, tick])

    const pick = (i: number) => {
        setK(i)
        setTick((t) => t + 1)
    }

    const narrow = w < p.breakpoint
    // one fluid scale: sizes are designed at 1440 wide and ease down with the frame
    const f = Math.max(0.72, Math.min(1.12, w / 1440))
    const pad = narrow ? 24 : Math.round(Math.max(40, Math.min(112, w * 0.065)))
    const serif = (
        size: number,
        color: string,
        x: React.CSSProperties = {}
    ): React.CSSProperties => ({
        fontFamily: p.serifFont,
        fontSize: size,
        color,
        margin: 0,
        fontWeight: 400,
        ...x,
    })
    const sans = (
        size: number,
        color: string,
        x: React.CSSProperties = {}
    ): React.CSSProperties => ({
        fontFamily: p.sansFont,
        fontSize: size,
        color,
        margin: 0,
        ...x,
    })
    const qSize = narrow
        ? Math.max(28, p.quoteSize * 0.6)
        : Math.round(p.quoteSize * f)
    const anim = (name: string, ms: number, delay = 0) =>
        isCanvas ? "none" : `${name} ${ms}ms ${EASE} ${delay}ms both`

    const tabs = (
        <div
            role="tablist"
            style={{
                display: "grid",
                gridTemplateColumns: narrow
                    ? "repeat(2, minmax(0,1fr))"
                    : `repeat(${n}, minmax(0,1fr))`,
                columnGap: narrow ? 20 : 32,
                rowGap: 24,
            }}
        >
            {stories.map((t: Story, i: number) => {
                const on = i === cur
                return (
                    <button
                        key={i}
                        role="tab"
                        aria-selected={on}
                        type="button"
                        onClick={() => pick(i)}
                        style={{
                            all: "unset",
                            cursor: "pointer",
                            display: "flex",
                            flexDirection: "column",
                            gap: 4,
                            position: "relative",
                            paddingTop: 18,
                            minWidth: 0,
                        }}
                    >
                        {/* a hairline that fills while this customer is showing */}
                        <span
                            style={{
                                position: "absolute",
                                left: 0,
                                right: 0,
                                top: 0,
                                height: 1,
                                background: p.soft,
                                overflow: "hidden",
                                opacity: 0.45,
                            }}
                        >
                            <span
                                key={on ? `r${cur}-${tick}-${running}` : "off"}
                                style={{
                                    display: "block",
                                    height: "100%",
                                    background: p.ink,
                                    transformOrigin: "left",
                                    transform:
                                        on && !running
                                            ? "scaleX(1)"
                                            : "scaleX(0)",
                                    animation:
                                        on && running
                                            ? `cqRun ${p.interval}s linear both`
                                            : "none",
                                }}
                            />
                        </span>
                        <span
                            style={sans(
                                narrow ? 14.5 : 15,
                                on ? p.ink : p.soft,
                                {
                                    fontWeight: 500,
                                    letterSpacing: "-0.005em",
                                    transition: "color 400ms ease",
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                }
                            )}
                        >
                            {t.company}
                        </span>
                        <span
                            style={sans(
                                narrow ? 13 : 13.5,
                                on ? p.muted : p.soft,
                                {
                                    transition: "color 400ms ease",
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    opacity: on ? 1 : 0.8,
                                }
                            )}
                        >
                            {t.person}
                        </span>
                    </button>
                )
            })}
        </div>
    )

    const card = (
        <div
            style={{
                position: "relative",
                width: "100%",
                aspectRatio: narrow ? "4 / 5" : "4 / 4.6",
                overflow: "hidden",
                background: "#120C08",
                borderRadius: 0,
            }}
        >
            {/* every photo stays mounted so switching is a crossfade, with a slow push-in on the current one */}
            {stories.map((t: Story, i: number) => {
                const on = i === cur
                const src = srcOf(t.image)
                return (
                    <div
                        key={i}
                        aria-hidden
                        style={{
                            position: "absolute",
                            inset: 0,
                            opacity: on ? 1 : 0,
                            transition: `opacity 900ms ${EASE}`,
                        }}
                    >
                        <div
                            style={{
                                position: "absolute",
                                inset: 0,
                                background: src
                                    ? `center / cover no-repeat url("${src}")`
                                    : FALLBACK[i % FALLBACK.length],
                                transform:
                                    on && !isCanvas
                                        ? "scale(1.06)"
                                        : "scale(1)",
                                transition: on
                                    ? `transform ${p.interval + 2}s linear`
                                    : "transform 1ms linear 900ms",
                            }}
                        />
                    </div>
                )
            })}
            {/* darkens toward the bottom so the number reads on any photo */}
            <div
                aria-hidden
                style={{
                    position: "absolute",
                    inset: 0,
                    background: `linear-gradient(180deg, rgba(0,0,0,${p.imageDim * 0.35}) 0%, rgba(0,0,0,${p.imageDim * 0.5}) 45%, rgba(0,0,0,${Math.min(1, p.imageDim + 0.25)}) 100%)`,
                }}
            />
            <div
                key={"s" + cur}
                style={{
                    position: "absolute",
                    left: narrow ? 24 : "8%",
                    right: narrow ? 24 : "8%",
                    bottom: narrow ? 28 : "7.5%",
                    display: "flex",
                    flexDirection: "column",
                    gap: narrow ? 8 : 10,
                    color: "#FFFFFF",
                }}
            >
                <span
                    style={{
                        ...serif(
                            narrow
                                ? Math.max(64, p.statSize * 0.6)
                                : Math.round(p.statSize * f),
                            "#FFFFFF",
                            {
                                lineHeight: 0.9,
                                letterSpacing: "-0.035em",
                                fontWeight: 300,
                            }
                        ),
                        animation: anim("cqUp", 900, 120),
                    }}
                >
                    {s.stat}
                </span>
                <span
                    style={{
                        ...serif(narrow ? 21 : Math.round(26 * f), "#FFFFFF", {
                            lineHeight: 1.2,
                            letterSpacing: "-0.01em",
                            marginTop: narrow ? 6 : 14,
                            maxWidth: 440,
                        }),
                        animation: anim("cqUp", 900, 220),
                    }}
                >
                    {s.statLine}
                </span>
                {s.measure && (
                    <span
                        style={{
                            ...sans(
                                narrow ? 13 : 14,
                                "rgba(255,255,255,0.72)",
                                {
                                    lineHeight: 1.55,
                                    maxWidth: 400,
                                    marginTop: 4,
                                }
                            ),
                            animation: anim("cqUp", 900, 320),
                        }}
                    >
                        {s.measure}
                    </span>
                )}
                {s.link && (
                    <a
                        href={s.link}
                        style={{
                            ...sans(14, "#FFFFFF", {
                                fontWeight: 500,
                                textDecoration: "none",
                                marginTop: 8,
                                display: "inline-flex",
                                gap: 8,
                                alignItems: "center",
                            }),
                            animation: anim("cqUp", 800, 420),
                        }}
                    >
                        Read the story{" "}
                        <span style={{ color: p.accent }}>→</span>
                    </a>
                )}
            </div>
        </div>
    )

    return (
        <div
            ref={rootRef}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            style={{
                ...p.style,
                width: "100%",
                boxSizing: "border-box",
                background: p.background,
                padding: narrow
                    ? `72px ${pad}px`
                    : `${Math.round(140 * f)}px ${pad}px`,
                WebkitFontSmoothing: "antialiased",
            }}
        >
            <style>{`@keyframes cqRun{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes cqUp{from{opacity:0;transform:translateY(14px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}`}</style>
            <div style={{ maxWidth: 1360, margin: "0 auto" }}>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: narrow
                            ? "minmax(0,1fr)"
                            : `minmax(0,1fr) ${p.imageWidth}%`,
                        columnGap: Math.round(Math.max(48, w * 0.075)),
                        rowGap: 48,
                        alignItems: "stretch",
                    }}
                >
                    {/* left: intro, the quote, who said it */}
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            minWidth: 0,
                        }}
                    >
                        <p
                            style={sans(
                                narrow ? 15 : Math.round(p.introSize * f),
                                p.muted,
                                {
                                    lineHeight: 1.45,
                                    maxWidth: 380,
                                    letterSpacing: "-0.005em",
                                }
                            )}
                        >
                            {p.intro}
                        </p>
                        <div
                            key={"q" + cur}
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                flex: 1,
                                marginTop: narrow ? 40 : Math.round(72 * f),
                            }}
                        >
                            <blockquote
                                style={{
                                    ...serif(qSize, p.ink, {
                                        lineHeight: 1.1,
                                        letterSpacing: "-0.025em",
                                        fontWeight: 300,
                                        maxWidth: 720,
                                        textWrap: "balance" as any,
                                        textIndent: "-0.42em",
                                    }),
                                    animation: anim("cqUp", 900, 60),
                                }}
                            >
                                “{s.quote}”
                            </blockquote>
                            <div
                                style={{
                                    marginTop: "auto",
                                    paddingTop: narrow ? 32 : 64,
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 4,
                                    animation: anim("cqUp", 900, 200),
                                }}
                            >
                                <span
                                    style={sans(narrow ? 15 : 16, p.ink, {
                                        fontWeight: 500,
                                        letterSpacing: "-0.01em",
                                    })}
                                >
                                    {s.person}
                                </span>
                                <span
                                    style={sans(narrow ? 13.5 : 14.5, p.soft)}
                                >
                                    {s.role}
                                </span>
                            </div>
                        </div>
                    </div>
                    {/* right: the photo card */}
                    <div style={{ minWidth: 0 }}>{card}</div>
                </div>
                <div style={{ marginTop: narrow ? 48 : Math.round(88 * f) }}>
                    {tabs}
                </div>
            </div>
        </div>
    )
}

;(CustomerQuotes as any).defaultProps = {
    intro: "Procurement leaders say what changed, and their finance teams measured it.",
    stories: [
        {
            company: "AB InBev",
            person: "Ronan Gaeti",
            role: "Sr. Global Director, AB InBev",
            quote: "Aerchain revolutionized our invoice processing, cutting time from days to minutes.",
            stat: "97%",
            statLine: "less time to process an invoice.",
            measure:
                "30 minutes per invoice, down from about 10 days. Measured from invoice arrival to approval for payment.",
            link: "",
        },
        {
            company: "Manjushree",
            person: "Ayanish Sen",
            role: "Head of Purchase, Manjushree",
            quote: "Aerchain dramatically increased our auction efficiency, with 87% vendor participation.",
            stat: "4.5%",
            statLine: "hard cash savings in e-auctions.",
            measure:
                "87% of invited suppliers bid. Savings are measured against the last price paid for the same items.",
            link: "",
        },
        {
            company: "Cars24",
            person: "Anupam Iyer",
            role: "Supply Chain Director, Cars24",
            quote: "Aerchain revolutionized our P2P operations at Cars24, increasing procurement efficiency multi-fold.",
            stat: "99%",
            statLine: "of invited people use SpendOS to buy.",
            measure:
                "Procure to pay runs end to end on SpendOS, and payments stay in the ERP.",
            link: "",
        },
        {
            company: "Across our customers",
            person: "Kiran Kumar Reddy G",
            role: "Principal Category Manager, FCA",
            quote: "The interesting shift here is from AI helping procurement teams to AI actually participating in the workflow.",
            stat: "$67B",
            statLine: "of enterprise spend runs on SpendOS.",
            measure:
                "1 in 5 of APAC's top 50 enterprises run procurement on SpendOS.",
            link: "",
        },
    ],
    autoAdvance: true,
    interval: 7,
    breakpoint: 900,
    serifFont: '"Newsreader", "Times New Roman", serif',
    sansFont: '"Bricolage Grotesque", "Inter", system-ui, sans-serif',
    introSize: 17,
    quoteSize: 60,
    statSize: 132,
    background: "#EBEBEB",
    ink: "#2E2E2E",
    muted: "#4A4A4A",
    soft: "#8A8A8A",
    accent: "#FF5A1F",
    imageDim: 0.45,
    imageWidth: 50,
    loadFonts: true,
}

const d = (CustomerQuotes as any).defaultProps
addPropertyControls(CustomerQuotes, {
    intro: {
        type: ControlType.String,
        title: "Intro",
        displayTextArea: true,
        defaultValue: d.intro,
    },
    stories: {
        type: ControlType.Array,
        title: "Customers",
        maxCount: 6,
        control: {
            type: ControlType.Object,
            controls: {
                company: { type: ControlType.String, title: "Company" },
                person: { type: ControlType.String, title: "Person" },
                role: { type: ControlType.String, title: "Role" },
                quote: {
                    type: ControlType.String,
                    title: "Quote",
                    displayTextArea: true,
                },
                image: { type: ControlType.ResponsiveImage, title: "Photo" },
                stat: { type: ControlType.String, title: "Number" },
                statLine: {
                    type: ControlType.String,
                    title: "Number Line",
                    displayTextArea: true,
                },
                measure: {
                    type: ControlType.String,
                    title: "How Measured",
                    displayTextArea: true,
                },
                link: { type: ControlType.Link, title: "Story Link" },
            },
        },
        defaultValue: d.stories,
    },
    autoAdvance: {
        type: ControlType.Boolean,
        title: "Auto Advance",
        defaultValue: d.autoAdvance,
    },
    interval: {
        type: ControlType.Number,
        title: "Every",
        min: 3,
        max: 20,
        step: 0.5,
        unit: "s",
        defaultValue: d.interval,
        hidden: (q: any) => q.autoAdvance === false,
    },
    introSize: {
        type: ControlType.Number,
        title: "Intro Size",
        min: 12,
        max: 60,
        step: 1,
        unit: "px",
        defaultValue: d.introSize,
    },
    quoteSize: {
        type: ControlType.Number,
        title: "Quote Size",
        min: 24,
        max: 96,
        step: 1,
        unit: "px",
        defaultValue: d.quoteSize,
    },
    statSize: {
        type: ControlType.Number,
        title: "Number Size",
        min: 48,
        max: 200,
        step: 2,
        unit: "px",
        defaultValue: d.statSize,
    },
    imageDim: {
        type: ControlType.Number,
        title: "Photo Dim",
        min: 0,
        max: 0.9,
        step: 0.01,
        defaultValue: d.imageDim,
    },
    imageWidth: {
        type: ControlType.Number,
        title: "Photo Width",
        min: 30,
        max: 70,
        step: 1,
        unit: "%",
        defaultValue: d.imageWidth,
    },
    breakpoint: {
        type: ControlType.Number,
        title: "Stack Below",
        min: 480,
        max: 1400,
        step: 10,
        unit: "px",
        defaultValue: d.breakpoint,
    },
    serifFont: {
        type: ControlType.String,
        title: "Serif Font",
        defaultValue: d.serifFont,
    },
    sansFont: {
        type: ControlType.String,
        title: "Sans Font",
        defaultValue: d.sansFont,
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: d.background,
    },
    ink: { type: ControlType.Color, title: "Text", defaultValue: d.ink },
    muted: { type: ControlType.Color, title: "Muted", defaultValue: d.muted },
    soft: { type: ControlType.Color, title: "Soft", defaultValue: d.soft },
    accent: {
        type: ControlType.Color,
        title: "Accent",
        defaultValue: d.accent,
    },
    loadFonts: {
        type: ControlType.Boolean,
        title: "Load Fonts",
        defaultValue: d.loadFonts,
    },
})
