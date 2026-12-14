// AgentField.tsx — Framer code component (v3.1: subtle callouts, kept to the middle band)
// Aerchain hero background. A field of parallel rows. Agents (set the count) pass through it
// on one tempo, on lanes spaced well apart. One pass in every few, an agent eases to a stop
// in the focus zone, marks a short orange line, raises a callout card with what it found,
// turns it into what it did, and eases away. The loop is fixed, so it plays the same every time.
//
// Paste into Framer: Assets > Code > New file, name it AgentField, replace contents, save.
// Drag it into the hero, set it to Fill, put your content on top.

import { useEffect, useRef } from "react"
import type * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type Props = {
    background: string
    lineColor: string
    traceColor: string
    agentColor: string
    accentColor: string
    labelColor: string
    strokeWidth: number
    gap: number
    focusX: number
    loop: number
    stopHold: number
    agents: number
    stopEvery: number
    markLength: number
    showLabels: boolean
    blinds: boolean
    blindsBlur: number
    blindsTint: string
    signals: string
    calloutFont: string
    calloutBg: string
    calloutText: string
    calloutMuted: string
    calloutOpacity: number
    calloutBand: number
    intro: boolean
    previewInEditor: boolean
    introTime: number
    style?: React.CSSProperties
}

// timing (seconds)
const MARK = 0.5 // orange mark draws behind the stopped agent
const RESOLVE = 3.6 // the card shows what the agent did, mark returns to grey (PATCH: was 2.2, longer to read)
const TRACE_FADE = 1.2 // a lane's trace fades after its agent leaves
// lane for agent k of n: spread evenly down the frame, and dealt so agents that start
// one after another sit far apart (never on neighbouring lanes)
function laneFraction(k: number, n: number) {
    let step = Math.max(1, Math.round(n / 2))
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
    while (n > 1 && gcd(step, n) !== 1) step++
    const lane = (k * step) % n
    return 0.12 + 0.78 * ((lane + 0.5) / n)
}

// the hero's signals from the site: what changed, the detail, what the agent did.
// One per line, the three parts split by "|".
const SIGNALS = [
    "Contract expiring in 21 days | Orbit Catering asks for +14% at renewal. | Renewal brief sent to the category lead",
    "Consolidation opportunity spotted | Three plants buy the same bearing from four suppliers. | One RFQ drafted for all three plants",
    "Copper down 6% this month | Two index-linked cable contracts can be repriced. | Repricing request drafted for approval",
    "Tender stuck for 20 days | RFQ-3307 is waiting on a technical sign-off. | Engineer reminded, escalates on day 22",
    "Invoice above contract | INV-2231 is billed 8% over the agreed rate. | Payment held, dispute ready to send",
    "Supplier certificate lapsed | A packaging supplier's ISO 9001 certificate expired. | New orders paused, renewal requested",
].join("\n")
function parseSignals(t: string) {
    return (t || "")
        .split("\n")
        .map((l) => l.split("|").map((x) => x.trim()))
        .filter((a) => a[0])
        .map((a) => ({ title: a[0], detail: a[1] || "", done: a[2] || "", ask: a[3] || "", doneStatus: a[4] || "" })) // PATCH: optional friendly status lines (fields 4 and 5)
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeIn = (t: number) => t * t * t
const easeInOut = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

type Phase = "go" | "mark" | "needs" | "resolve" | "away" | "gone"
type Run = {
    row: number
    x: number
    phase: Phase
    p: number
    stop: boolean
    xf: number
    fade: number
    sig: number
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 1440
 * @framerIntrinsicHeight 800
 */
export default function AgentField(raw: Props) {
    // Framer can pass saved values without the new fields, so fill any gap from the defaults
    const props = { ...(AgentField as any).defaultProps } as Props
    for (const k in raw)
        if ((raw as any)[k] !== undefined && (raw as any)[k] !== null)
            (props as any)[k] = (raw as any)[k]
    const ref = useRef<HTMLCanvasElement>(null)
    const cardRef = useRef<HTMLDivElement>(null)
    const blindsRef = useRef<HTMLDivElement>(null)
    const titleRef = useRef<HTMLSpanElement>(null)
    const lineRef = useRef<HTMLSpanElement>(null)
    const statusRef = useRef<HTMLSpanElement>(null)
    const tileRef = useRef<HTMLSpanElement>(null)
    const alertRef = useRef<SVGGElement>(null)
    const checkRef = useRef<SVGGElement>(null)
    const bodyRef = useRef<HTMLDivElement>(null)
    const pRef = useRef(props)
    const redraw = useRef<(() => void) | null>(null)
    pRef.current = props

    useEffect(() => {
        const cv = ref.current
        if (!cv) return
        const ctx = cv.getContext("2d")!
        // in the Framer editor it shows a still frame, unless Preview in Editor is on
        const isStatic =
            RenderTarget.current() === RenderTarget.canvas &&
            !props.previewInEditor
        const reduce =
            typeof window !== "undefined" &&
            !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        let W = 0,
            H = 0,
            raf = 0,
            t0 = 0,
            visible = true,
            paused = 0

        function resize() {
            const r = cv.getBoundingClientRect()
            const d = Math.min(2, window.devicePixelRatio || 1)
            W = r.width
            H = r.height
            cv.width = Math.max(1, Math.round(W * d))
            cv.height = Math.max(1, Math.round(H * d))
            ctx.setTransform(d, 0, 0, d, 0, 0)
        }

        // where agent k is at loop time tau
        function runAt(k: number, tau: number): Run | null {
            const p = pRef.current
            const L = Math.max(6, p.loop)
            const S = p.strokeWidth
            const P = Math.max(1, p.strokeWidth + p.gap)
            const rows = Math.max(1, Math.floor(H / P))
            const N = Math.max(1, Math.round(p.agents))
            const every = Math.max(1, Math.round(p.stopEvery))
            const local = tau - (k * L) / N
            if (local < 0) return null
            const c = Math.floor(local / L)
            const u = local - c * L
            const g = c * N + k // runs in the order they start
            const stop = g % every === 0 // one pass in every `every` stops
            const spread = Math.max(
                0,
                Math.min(2, Math.floor((rows * 0.78) / N / 3))
            )
            const jitter = spread
                ? ((c * 7 + k * 3) % (spread * 2 + 1)) - spread
                : 0
            // passes that stop (and raise a card) keep to the middle band of the height,
            // the rest use the whole field
            const band = clamp(p.calloutBand, 10, 100) / 100
            const frac = stop
                ? 0.5 - band / 2 + band * ((laneFraction(k, N) - 0.12) / 0.78)
                : laneFraction(k, N)
            const row = clamp(
                Math.round(frac * rows) + (stop ? 0 : jitter),
                Math.max(1, stop ? Math.ceil((0.5 - band / 2) * rows) : 1),
                Math.min(
                    rows - 2,
                    stop ? Math.floor((0.5 + band / 2) * rows) : rows - 2
                )
            )
            const col = P * 4 // stops land on a column grid
            const xf =
                Math.round((W * clamp(p.focusX, 5, 95)) / 100 / col) * col
            const sig = Math.floor(g / every)
            const T = L * 0.55 // one crossing without a stop
            const span = W + 2 * S
            const base: Run = {
                row,
                x: 0,
                phase: "go",
                p: 0,
                stop,
                xf,
                fade: 1,
                sig,
            }
            if (!stop) {
                if (u < T) return { ...base, x: -S + span * (u / T) }
                return {
                    ...base,
                    x: W + S,
                    phase: "gone",
                    fade: 1 - clamp((u - T) / TRACE_FADE, 0, 1),
                }
            }
            const d1 = ((T * (xf + S)) / span) * 1.3
            const d2 = ((T * (W + S - xf)) / span) * 1.3
            const hold = Math.max(
                0.5,
                Math.min(p.stopHold, L - (d1 + d2 + MARK + RESOLVE) - 0.3)
            )
            let t = u
            if (t < d1) return { ...base, x: -S + (xf + S) * easeOut(t / d1) }
            t -= d1
            if (t < MARK) return { ...base, x: xf, phase: "mark", p: t / MARK }
            t -= MARK
            if (t < hold) return { ...base, x: xf, phase: "needs", p: t / hold }
            t -= hold
            if (t < RESOLVE)
                return { ...base, x: xf, phase: "resolve", p: t / RESOLVE }
            t -= RESOLVE
            if (t < d2)
                return {
                    ...base,
                    x: xf + (W + S - xf) * easeIn(t / d2),
                    phase: "away",
                }
            t -= d2
            return {
                ...base,
                x: W + S,
                phase: "gone",
                fade: 1 - clamp(t / TRACE_FADE, 0, 1),
            }
        }

        function square(x: number, y: number, color: string, s: number) {
            const p = pRef.current
            const lw = Math.max(1, Math.min(2, s * 0.15))
            ctx.fillStyle = p.background
            ctx.fillRect(x - s / 2, y - s / 2, s, s)
            ctx.strokeStyle = color
            ctx.lineWidth = lw
            ctx.strokeRect(
                x - s / 2 + lw / 2,
                y - s / 2 + lw / 2,
                s - lw,
                s - lw
            )
        }

        function draw(time: number) {
            const p = pRef.current
            const S = p.strokeWidth
            const SW = p.strokeWidth
            const P = Math.max(1, p.strokeWidth + p.gap)
            const rows = Math.max(1, Math.floor(H / P))
            ctx.clearRect(0, 0, W, H) // so a see-through background never builds up
            if (p.background) {
                ctx.fillStyle = p.background
                ctx.fillRect(0, 0, W, H)
            }

            // 1. the field; on load the rows build in from the left, top to bottom
            const introOn = p.intro && !isStatic && !reduce
            const INTRO = Math.max(0.3, p.introTime)
            ctx.fillStyle = p.lineColor
            for (let r = 0; r <= rows; r++) {
                // each row takes 55% of the intro to grow; rows start one after another over the first 45%
                const k = introOn
                    ? easeInOut(
                          clamp(
                              (time - (r / rows) * INTRO * 0.45) /
                                  (INTRO * 0.55),
                              0,
                              1
                          )
                      )
                    : 1
                if (k > 0 && !p.blinds) ctx.fillRect(0, r * P, W * k, SW)
            }
            if (blindsRef.current)
                blindsRef.current.style.opacity = String(
                    introOn ? easeInOut(clamp(time / (INTRO * 0.8), 0, 1)) : 1
                )
            if (introOn && time < INTRO) return
            // start a third of the way into the loop, so the first stop comes soon after load
            const L = Math.max(6, p.loop)
            const tau = (introOn ? time - INTRO : time) + L * 0.35
            const appear = introOn ? clamp((time - INTRO) / 0.5, 0, 1) : 1
            ctx.globalAlpha = appear

            const runs: Run[] = []
            for (let k = 0; k < Math.max(1, Math.round(p.agents)); k++) {
                const r = runAt(k, tau)
                if (r) runs.push(r)
            }

            // 2. traces: each lane lights up behind its agent
            for (const r of runs) {
                if (r.fade <= 0) continue
                ctx.globalAlpha = r.fade * appear
                ctx.fillStyle = p.traceColor
                ctx.fillRect(0, r.row * P, Math.max(0, Math.min(W, r.x)), SW)
                ctx.globalAlpha = appear
            }

            // 3. the orange mark behind a stopped agent
            for (const r of runs) {
                if (
                    !r.stop ||
                    (r.phase !== "mark" &&
                        r.phase !== "needs" &&
                        r.phase !== "resolve")
                )
                    continue
                const len = Math.min(p.markLength, r.xf)
                const k = r.phase === "mark" ? easeOut(r.p) : 1
                ctx.fillStyle =
                    r.phase === "resolve" ? p.traceColor : p.accentColor
                ctx.fillRect(r.xf - len, r.row * P, len * k, SW)
            }

            // 4. agents
            for (const r of runs) {
                if (r.phase === "gone") continue
                const y = r.row * P + SW / 2
                square(
                    r.x,
                    y,
                    r.phase === "needs" ? p.accentColor : p.agentColor,
                    S
                )
            }

            // 5. the callout card (a DOM card over the canvas, so it can blur what is behind it)
            ctx.globalAlpha = 1
            const card = cardRef.current
            if (card) {
                const r = p.showLabels
                    ? runs.find(
                          (q) =>
                              q.stop &&
                              (q.phase === "needs" || q.phase === "resolve")
                      )
                    : undefined
                let list = parseSignals(p.signals)
                if (!list.length) list = parseSignals(SIGNALS)
                if (!r || !list.length) {
                    card.style.opacity = "0"
                    card.style.transform = "translateY(8px) scale(0.97)"
                    card.style.filter = "blur(6px)"
                    card.dataset.key = ""
                } else {
                    const sg = list[r.sig % list.length]
                    const done = r.phase === "resolve"
                    const key = `${r.sig}-${done ? 1 : 0}`
                    if (card.dataset.key !== key) {
                        const swap = !!card.dataset.key // same card turning to done: crossfade the text
                        card.dataset.key = key
                        titleRef.current!.textContent = sg.title
                        lineRef.current!.textContent = done
                            ? sg.done
                            : sg.detail
                        lineRef.current!.style.display = lineRef.current!
                            .textContent
                            ? "block"
                            : "none"
                        statusRef.current!.textContent = done
                            ? sg.doneStatus || "SpendOS has handled this for you" // PATCH: friendly status
                            : sg.ask || "SpendOS is ready for you" // PATCH: friendly status
                        statusRef.current!.style.color = done
                            ? p.calloutMuted
                            : p.accentColor
                        tileRef.current!.style.background = done
                            ? "rgba(255,255,255,0.12)"
                            : p.accentColor
                        alertRef.current!.style.opacity = done ? "0" : "1"
                        checkRef.current!.style.opacity = done ? "1" : "0"
                        if (swap && bodyRef.current) {
                            const el = bodyRef.current
                            el.style.animation = "none"
                            void el.offsetWidth
                            el.style.animation =
                                "afSwap 420ms cubic-bezier(0.22,1,0.36,1) both"
                        }
                    }
                    const y = r.row * P
                    const cw = card.offsetWidth
                    const ch = card.offsetHeight
                    const left = clamp(r.x + 18, 16, Math.max(16, W - cw - 16))
                    // keep the card inside the middle band too: above the agent, or below it if there's no room
                    const bh = (H * clamp(p.calloutBand, 10, 100)) / 100
                    const bTop = Math.max(16, (H - bh) / 2)
                    const bBot = Math.min(H - 16, (H + bh) / 2)
                    const top =
                        y - ch - 14 >= bTop
                            ? y - ch - 14
                            : Math.min(y + SW + 14, bBot - ch)
                    card.style.left = left + "px"
                    card.style.top = top + "px"
                    const out = done ? clamp((r.p - 0.75) / 0.25, 0, 1) : 0
                    card.style.opacity = String(
                        (1 - out) * appear * clamp(p.calloutOpacity, 0, 1)
                    )
                    card.style.transform =
                        out > 0
                            ? `translateY(${-6 * out}px) scale(${1 - 0.02 * out})`
                            : "none"
                    card.style.filter = out > 0 ? `blur(${4 * out}px)` : "none"
                }
            }
        }

        const loop = (now: number) => {
            if (!t0) t0 = now
            draw((now - t0) / 1000)
            if (visible) raf = requestAnimationFrame(loop)
        }

        resize()

        // still frame for the Framer canvas and reduced motion: agent one is mid "needs you"
        function still() {
            const p = pRef.current
            const L = Math.max(6, p.loop)
            const S = p.strokeWidth
            const col = Math.max(1, p.strokeWidth + p.gap) * 4
            const xf =
                Math.round((W * clamp(p.focusX, 5, 95)) / 100 / col) * col
            const d1 = ((L * 0.55 * (xf + S)) / (W + 2 * S)) * 1.3
            draw(d1 + MARK + 1.2 - L * 0.35)
        }

        const ro = new ResizeObserver(() => {
            resize()
            if (isStatic || reduce) still()
        })
        ro.observe(cv)

        if (isStatic || reduce) {
            still()
            redraw.current = still // redraw the still whenever a control changes
            return () => {
                redraw.current = null
                ro.disconnect()
            }
        }
        const io = new IntersectionObserver((e) => {
            const v = e[0].isIntersecting
            if (v && !visible) {
                visible = true
                t0 += performance.now() - paused // resume where it left off
                raf = requestAnimationFrame(loop)
            } else if (!v && visible) paused = performance.now()
            visible = v
        })
        io.observe(cv)
        raf = requestAnimationFrame(loop)
        return () => {
            cancelAnimationFrame(raf)
            ro.disconnect()
            io.disconnect()
        }
    }, [props.previewInEditor])

    // every render (any control change): repaint the still frame. The live loop reads controls each frame.
    useEffect(() => {
        redraw.current?.()
    })

    return (
        <div
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                ...props.style,
            }}
        >
            {/* the blinds, as on the site: each row is frosted glass over whatever sits under this layer */}
            {props.blinds && (
                <div
                    ref={blindsRef}
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: 0,
                        pointerEvents: "none",
                    }}
                >
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            background: props.blindsTint,
                            backdropFilter: `blur(${props.blindsBlur}px) saturate(150%) brightness(1.06)`,
                            WebkitBackdropFilter: `blur(${props.blindsBlur}px) saturate(150%) brightness(1.06)`,
                            WebkitMaskImage: `repeating-linear-gradient(180deg, #000 0 ${props.strokeWidth}px, transparent ${props.strokeWidth}px ${props.strokeWidth + props.gap}px)`,
                            maskImage: `repeating-linear-gradient(180deg, #000 0 ${props.strokeWidth}px, transparent ${props.strokeWidth}px ${props.strokeWidth + props.gap}px)`,
                        }}
                    />
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            background: `repeating-linear-gradient(180deg, rgba(255,255,255,0.14) 0 1px, rgba(255,255,255,0.02) 1px ${props.strokeWidth - 1}px, rgba(0,0,0,0.08) ${props.strokeWidth - 1}px ${props.strokeWidth}px, transparent ${props.strokeWidth}px ${props.strokeWidth + props.gap}px)`,
                        }}
                    />
                </div>
            )}
            <canvas
                ref={ref}
                style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    display: "block",
                }}
            />
            {/* the callout card: a frosted notification, in the manner of Apple's system cards */}
            <style>{`@keyframes afSwap{0%{opacity:0;transform:translateY(4px);filter:blur(4px)}100%{opacity:1;transform:none;filter:none}}`}</style>
            <div
                ref={cardRef}
                aria-hidden="true"
                style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    zIndex: 3,
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    width: "max-content",
                    maxWidth: "min(360px, calc(100% - 32px))", // PATCH: room for the full-sentence status
                    boxSizing: "border-box",
                    padding: "9px 13px 10px 9px",
                    borderRadius: 14,
                    background: props.calloutBg,
                    border: "0.5px solid rgba(255,255,255,0.12)",
                    boxShadow:
                        "inset 0 0.5px 0 rgba(255,255,255,0.16), 0 8px 24px -12px rgba(0,0,0,0.25)",
                    backdropFilter: "blur(16px) saturate(140%)",
                    WebkitBackdropFilter: "blur(16px) saturate(140%)",
                    fontFamily: props.calloutFont,
                    color: props.calloutText,
                    WebkitFontSmoothing: "antialiased",
                    opacity: 0,
                    transform: "translateY(8px) scale(0.97)",
                    transformOrigin: "0% 100%",
                    pointerEvents: "none",
                    transition:
                        "opacity 520ms cubic-bezier(0.22,1,0.36,1), transform 620ms cubic-bezier(0.22,1,0.36,1), filter 520ms cubic-bezier(0.22,1,0.36,1)",
                }}
            >
                {/* the icon tile: orange with an alert while it needs a person, a check once handled */}
                <span
                    ref={tileRef}
                    style={{
                        position: "relative",
                        flex: "none",
                        width: 22,
                        height: 22,
                        borderRadius: 7,
                        background: props.accentColor,
                        boxShadow: "inset 0 0.5px 0 rgba(255,255,255,0.35)",
                        transition:
                            "background 420ms cubic-bezier(0.22,1,0.36,1)",
                    }}
                >
                    <svg
                        width="22"
                        height="22"
                        viewBox="0 0 32 32"
                        style={{ position: "absolute", inset: 0 }}
                    >
                        <g
                            ref={alertRef}
                            style={{ transition: "opacity 300ms ease" }}
                            fill="#FFFFFF"
                        >
                            <rect
                                x="14.75"
                                y="8.5"
                                width="2.5"
                                height="10"
                                rx="1.25"
                            />
                            <circle cx="16" cy="22.5" r="1.6" />
                        </g>
                        <g
                            ref={checkRef}
                            style={{
                                opacity: 0,
                                transition: "opacity 300ms ease",
                            }}
                        >
                            <path
                                d="M10.5 16.5l3.6 3.6 7.4-8"
                                fill="none"
                                stroke="#FFFFFF"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </g>
                    </svg>
                </span>
                <div
                    ref={bodyRef}
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                        minWidth: 0,
                        paddingTop: 1,
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "baseline",
                            justifyContent: "space-between",
                            gap: 14,
                        }}
                    >
                        <span
                            ref={statusRef}
                            style={{
                                fontSize: 10.5,
                                fontWeight: 500,
                                letterSpacing: "-0.005em",
                                color: props.accentColor,
                            }}
                        >
                            SpendOS is ready for you
                        </span>
                        <span
                            style={{
                                fontSize: 10.5,
                                color: props.calloutMuted,
                                letterSpacing: "-0.005em",
                            }}
                        >
                            now
                        </span>
                    </div>
                    <span
                        ref={titleRef}
                        style={{
                            fontSize: 12.5,
                            fontWeight: 500,
                            letterSpacing: "-0.015em",
                            lineHeight: 1.3,
                            whiteSpace: "nowrap",
                        }}
                    />
                    <span
                        ref={lineRef}
                        style={{
                            fontSize: 11.5,
                            fontWeight: 400,
                            letterSpacing: "-0.005em",
                            lineHeight: 1.38,
                            color: props.calloutMuted,
                        }}
                    />
                </div>
            </div>
        </div>
    )
}

AgentField.defaultProps = {
    background: "rgba(0,0,0,0)",
    lineColor: "#F0EEE9",
    traceColor: "#DEDBD2",
    agentColor: "#AFACA2",
    accentColor: "#FF5A1F",
    labelColor: "#111110",
    strokeWidth: 12,
    gap: 6,
    focusX: 72,
    loop: 18,
    stopHold: 3.2,
    markLength: 72,
    showLabels: true,
    blinds: true,
    blindsBlur: 7,
    blindsTint: "rgba(41,41,41,0.22)",
    signals: SIGNALS,
    calloutFont:
        '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif',
    calloutBg: "rgba(30,30,28,0.22)",
    calloutText: "rgba(255,255,255,0.86)",
    calloutMuted: "rgba(255,255,255,0.5)",
    calloutOpacity: 0.75,
    calloutBand: 30,
    intro: true,
    previewInEditor: false,
    introTime: 2.4,
    agents: 5,
    stopEvery: 3,
}

addPropertyControls(AgentField, {
    strokeWidth: {
        type: ControlType.Number,
        title: "Stroke",
        min: 1,
        max: 60,
        step: 1,
        unit: "px",
    },
    gap: {
        type: ControlType.Number,
        title: "Gap",
        min: 0,
        max: 60,
        step: 1,
        unit: "px",
    },
    agents: {
        type: ControlType.Number,
        title: "Agents",
        min: 1,
        max: 12,
        step: 1,
        displayStepper: true,
    },
    stopEvery: {
        type: ControlType.Number,
        title: "Stop Every",
        min: 1,
        max: 10,
        step: 1,
        displayStepper: true,
        unit: " passes",
    },
    focusX: {
        type: ControlType.Number,
        title: "Focus Zone",
        min: 5,
        max: 95,
        step: 1,
        unit: "%",
    },
    loop: {
        type: ControlType.Number,
        title: "Loop",
        min: 8,
        max: 30,
        step: 0.5,
        unit: "s",
    },
    stopHold: {
        type: ControlType.Number,
        title: "Stop Hold",
        min: 0.5,
        max: 6,
        step: 0.1,
        unit: "s",
    },
    markLength: {
        type: ControlType.Number,
        title: "Mark Length",
        min: 0,
        max: 300,
        step: 2,
        unit: "px",
    },
    previewInEditor: { type: ControlType.Boolean, title: "Animate in Editor" },
    intro: { type: ControlType.Boolean, title: "Intro" },
    introTime: {
        type: ControlType.Number,
        title: "Intro Time",
        min: 0.3,
        max: 8,
        step: 0.1,
        unit: "s",
        hidden: (p: Props) => !p.intro,
    },
    blinds: {
        type: ControlType.Boolean,
        title: "Glass Rows",
        defaultValue: true,
        description:
            "Each row blurs the video or image under this layer, like the site's hero.",
    },
    blindsBlur: {
        type: ControlType.Number,
        title: "Row Blur",
        min: 0,
        max: 30,
        step: 1,
        unit: "px",
        defaultValue: 7,
        hidden: (p: Props) => !p.blinds,
    },
    blindsTint: {
        type: ControlType.Color,
        title: "Row Tint",
        defaultValue: "rgba(41,41,41,0.22)",
        hidden: (p: Props) => !p.blinds,
    },
    showLabels: {
        type: ControlType.Boolean,
        title: "Callouts",
        defaultValue: true,
    },
    calloutOpacity: {
        type: ControlType.Number,
        title: "Card Strength",
        min: 0.2,
        max: 1,
        step: 0.05,
        hidden: (p: Props) => !p.showLabels,
    },
    calloutBand: {
        type: ControlType.Number,
        title: "Card Zone",
        min: 10,
        max: 100,
        step: 5,
        unit: "%",
        description:
            "Agents only stop, and cards only appear, in this middle part of the height.",
        hidden: (p: Props) => !p.showLabels,
    },
    signals: {
        type: ControlType.String,
        title: "Signals",
        description: "One per line: what changed | detail | what the agent did",
        displayTextArea: true,
        hidden: (p: Props) => !p.showLabels,
    },
    calloutFont: {
        type: ControlType.String,
        title: "Card Font",
        hidden: (p: Props) => !p.showLabels,
    },
    calloutBg: {
        type: ControlType.Color,
        title: "Card Glass",
        hidden: (p: Props) => !p.showLabels,
    },
    calloutText: {
        type: ControlType.Color,
        title: "Card Text",
        hidden: (p: Props) => !p.showLabels,
    },
    calloutMuted: {
        type: ControlType.Color,
        title: "Card Detail",
        hidden: (p: Props) => !p.showLabels,
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: "rgba(0,0,0,0)",
        description:
            "Keep it see-through to show a video or image placed under this layer.",
    },
    lineColor: { type: ControlType.Color, title: "Lines" },
    traceColor: { type: ControlType.Color, title: "Trace" },
    agentColor: { type: ControlType.Color, title: "Agent" },
    accentColor: { type: ControlType.Color, title: "Needs You" },
})
