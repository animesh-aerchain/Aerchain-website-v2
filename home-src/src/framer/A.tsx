// Aerchain · Knowledge Hub, scroll story (vertical)
// One sticky screen, a still camera, everything driven by scroll and reversed on the way up.
//  1. Particles leave each source card at the top, one card after another, and stream into the
//     globe. The globe fills in, point by point, as knowledge arrives.
//  2. The ring around the globe draws itself, connecting Supplier, Item, Contract and the rest.
//  3. Particles flow down out of the hub and reveal the insights at the bottom, one by one.
// Paste into Framer: Assets > Code > + (new file), name it KnowledgeHubScroll.
// Place it full width in a stack; it is tall (it scrolls), and pins itself under your nav.

import * as React from "react"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import {
    motion,
    AnimatePresence,
    useScroll,
    useSpring,
    useMotionValueEvent,
    MotionValue,
    useMotionValue,
    useTransform,
    useInView,
} from "framer-motion"

type Source = { icon: string; title: string }
type Insight = { title: string; body: string; sources: string; links: string }
type Entity = { name: string; icon: string }

type Props = {
    title: string
    subtitle: string
    titleSize: number
    titleSizeMobile: number
    titleWeight: number
    titleFont: string
    titleColor: string
    subtitleSize: number
    subtitleWeight: number
    subtitleColor: string
    links: { label: string; url: string }[]
    linkColor: string
    linkSize: number
    titleAnim: "Words" | "Lines" | "None"
    titleAnimTime: number
    leftWidth: number
    splitBelow: number
    loadFonts: boolean
    chatImage: any
    chatBg: string
    chatOverlay: number
    chatRadius: number
    glassBlur: number
    sources: Source[]
    insights: Insight[]
    entities: Entity[]
    hubLabel: string
    ghostCount: number
    ghostOpacity: number
    scrollLength: number
    navOffset: number
    smooth: boolean
    preview: number
    background?: string
    card: string
    cardEdge: string
    ink: string
    muted: string
    line: string
    globe: string
    orange: string
    sansFont: string
    monoFont: string
    style?: React.CSSProperties
}

const GLYPH: Record<string, string> = {
    erp: "M12 3L21 8L12 13L3 8Z M3 12L12 17L21 12 M3 16L12 21L21 16",
    doc: "M6 3H14L18 7V21H6Z M14 3V7H18 M9 12H15 M9 16H15",
    box: "M12 3L20 7.5V16.5L12 21L4 16.5V7.5Z M4 7.5L12 12L20 7.5 M12 12V21",
    people: "M7 5H11V9H7Z M3 19V15L5 13H13L15 15V19 M15 5H18V8H15Z M17 12H19L21 14V18",
    chart: "M4 20V4 M4 20H20 M8 16V12 M12 16V8 M16 16V11",
    inbox: "M4 13V20H20V13 M12 3V14 M8 10L12 14L16 10",
    insight: "M4 4H20V20H4Z M8 8H16V16H8Z",
    supplier: "M3 21V11L9 14V11L15 14V7H21V21Z M3 21H21",
    item: "M12 3L20 7.5V16.5L12 21L4 16.5V7.5Z M4 7.5L12 12L20 7.5 M12 12V21",
    contract: "M6 3H14L18 7V21H6Z M14 3V7H18 M9 12H15 M9 16H13",
    price: "M3 12L12 3H21V12L12 21Z M15 8H17V10H15Z",
    plant: "M4 21V9H9V5H15V9H20V21Z M10 21V15H14V21",
    policy: "M12 3L20 6V12C20 16.5 16.5 19.5 12 21C7.5 19.5 4 16.5 4 12V6Z M8.5 12L11 14.5L15.5 9.5",
    person: "M9 3H15V9H9Z M4 21V17L7 14H17L20 17V21",
    index: "M4 20V4 M4 20H20 M7 15L11 11L14 13L20 7",
    agent: "M5 5H19V19H5Z M9 9H15V15H9Z",
    invoice: "M6 3H18V21L15 19L12 21L9 19L6 21Z M9 8H15 M9 12H15 M9 16H12",
    truck: "M3 6H14V17H3Z M14 10H18L21 13V17H14 M7 20A1.5 1.5 0 1 0 7 17 M17 20A1.5 1.5 0 1 0 17 17",
    mail: "M3 5H21V19H3Z M3 5L12 13L21 5",
    clock: "M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3 M12 7V12L15 14",
    cart: "M3 4H6L8 16H19L21 8H7 M9 20H10 M17 20H18",
    tag: "M3 12L12 3H21V12L12 21Z M15 8H17V10H15Z",
    bank: "M3 9L12 4L21 9 M5 10V18 M10 10V18 M14 10V18 M19 10V18 M3 21H21",
    globe: "M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3 M3 12H21 M12 3C9 6 9 18 12 21 M12 3C15 6 15 18 12 21",
}

// ---------- timeline (all in scroll progress, 0 → 1) ----------
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const smooth = (t: number) => t * t * (3 - 2 * t)
const IN0 = 0.04,
    IN_STEP = 0.068,
    IN_DUR = 0.15 // sources stream in, one after another
const RING0 = 0.47,
    RING1 = 0.66 // the ring connects the entities
const OUT0 = 0.66,
    OUT_STEP = 0.058,
    OUT_DUR = 0.11 // insights are revealed
const inSeg = (p: number, k: number) =>
    seg(p, IN0 + k * IN_STEP, IN0 + k * IN_STEP + IN_DUR)
const outSeg = (p: number, k: number) =>
    seg(p, OUT0 + k * OUT_STEP, OUT0 + k * OUT_STEP + OUT_DUR)

// entity angles round the ring (degrees, 0 = right, clockwise), like the design
const ENTITY_ANG = [-125, -55, 180, 0, 145, 35, 90, -90]
const GHOST_GLYPHS = [
    "doc",
    "invoice",
    "truck",
    "mail",
    "clock",
    "cart",
    "tag",
    "bank",
    "globe",
    "chart",
    "people",
    "box",
    "contract",
    "price",
    "plant",
    "policy",
    "person",
    "index",
    "erp",
    "inbox",
]
// a seeded cloud of faint icons around the hub, kept clear of the globe and the named entities
function ghostField(
    n: number,
    R: number,
    RR: number,
    ents: { x: number; y: number }[]
) {
    let t = 7
    const rnd = () => ((t = (t * 16807) % 2147483647) - 1) / 2147483646
    const out: {
        x: number
        y: number
        g: string
        s: number
        o: number
        dx: number
        dy: number
        d: number
        dl: number
        k: number
    }[] = []
    for (let tries = 0; out.length < n && tries < n * 40; tries++) {
        const a = rnd() * Math.PI * 2
        const r = R * 1.12 + Math.sqrt(rnd()) * (RR * 1.34 - R * 1.12)
        const x = Math.cos(a) * r * 1.22
        const y =
            Math.sin(a) *
            r *
            Math.min(1, (RR + 50) / Math.max(1, Math.abs(Math.sin(a) * r)))
        if (ents.some((e) => Math.hypot(e.x - x, e.y - y) < 58)) continue
        if (out.some((q) => Math.hypot(q.x - x, q.y - y) < 30)) continue
        const depth = rnd()
        out.push({
            x,
            y,
            g: GHOST_GLYPHS[Math.floor(rnd() * GHOST_GLYPHS.length)],
            s: 11 + depth * 9,
            o: 0.35 + depth * 0.65,
            dx: (rnd() - 0.5) * 20,
            dy: (rnd() - 0.5) * 20,
            d: 5 + rnd() * 5,
            dl: -rnd() * 10,
            k: rnd(),
        })
    }
    return out
}

type Pt = { x: number; y: number }
type Geo = {
    w: number
    h: number
    top: Pt[]
    bot: Pt[]
    c: Pt
    R: number
    RR: number
    out: Pt
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function KnowledgeHubScroll(props: Props) {
    const p = { ...KnowledgeHubScroll.defaultProps } as any
    for (const k in props)
        if ((props as any)[k] !== undefined && (props as any)[k] !== null)
            p[k] = (props as any)[k]
    const D = KnowledgeHubScroll.defaultProps
    const sources: Source[] = p.sources?.length
        ? p.sources.slice(0, 8)
        : D.sources
    const insights: Insight[] = p.insights?.length
        ? p.insights.slice(0, 6)
        : D.insights
    const entities: Entity[] = p.entities?.length
        ? p.entities.slice(0, 8)
        : D.entities
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const reduce =
        typeof window !== "undefined" &&
        !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    const nS = sources.length,
        nI = insights.length

    // ---------- scroll ----------
    const trackRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: trackRef,
        offset: [`start ${p.navOffset}px`, "end end"],
    })
    const spring = useSpring(scrollYProgress, {
        stiffness: 110,
        damping: 28,
        mass: 0.6,
        restDelta: 0.0005,
    })
    const fixed = useMotionValue(p.preview)
    const prog: MotionValue<number> = isCanvas
        ? fixed
        : p.smooth && !reduce
          ? spring
          : scrollYProgress
    useEffect(() => {
        if (isCanvas) fixed.set(p.preview)
    }, [isCanvas, p.preview])

    // ---------- discrete state (what is lit), only re-rendered when it changes ----------
    const stateOf = (v: number) => {
        const top = sources.map((_, k) => {
            const s = inSeg(v, k)
            return s > 0 && s < 1 ? 2 : s >= 1 ? 1 : 0 // 2 streaming, 1 read, 0 waiting
        })
        let cur = -1
        for (let k = 0; k < nI; k++) if (outSeg(v, k) >= 0.82) cur = k
        const ring = smooth(seg(v, RING0, RING1))
        return {
            top,
            cur,
            ring: Math.round(ring * 40) / 40,
            shown: insights.map(
                (_, k) =>
                    Math.round(smooth(seg(outSeg(v, k), 0.55, 1)) * 20) / 20
            ),
        }
    }
    const [st, setSt] = useState(() => stateOf(isCanvas ? p.preview : 0))
    const sigRef = useRef("")
    const onProg = (v: number) => {
        const s = stateOf(v)
        const sig = JSON.stringify(s)
        if (sig !== sigRef.current) {
            sigRef.current = sig
            setSt(s)
        }
        drawRef.current?.(v)
    }
    useMotionValueEvent(prog, "change", onProg)

    const cur = st.cur
    const curIns = cur >= 0 ? insights[cur] : null
    const curSources = new Set(
        (curIns?.sources || "")
            .split(",")
            .map((s) => parseInt(s, 10) - 1)
            .filter((n) => !isNaN(n))
    )
    const curLinks = new Set(
        (curIns?.links || "")
            .split(",")
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean)
    )

    // ---------- layout ----------
    const stickyRef = useRef<HTMLDivElement>(null)
    const globeRef = useRef<HTMLDivElement>(null)
    const topRefs = useRef<(HTMLDivElement | null)[]>([])
    const botRefs = useRef<(HTMLDivElement | null)[]>([])
    const [size, setSize] = useState({ w: 1200, h: 900 })
    useEffect(() => {
        const el = stickyRef.current
        if (!el) return
        const m = () => setSize({ w: el.offsetWidth, h: el.offsetHeight })
        m()
        const ro = new ResizeObserver(m)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    const narrow = size.w < 760
    // side by side: the words on the left, the story on the right
    const split = size.w >= (p.splitBelow ?? 1000)
    const rightW = split
        ? size.w * (1 - (p.leftWidth ?? 34) / 100) - 80
        : size.w - 40
    // when the right column is tight, cards stack their icon over the label
    const stackCards = !narrow && rightW / Math.max(nS, 1) < 168
    const geoRef = useRef<Geo | null>(null)
    const measure = () => {
        const sk = stickyRef.current,
            g = globeRef.current
        if (!sk || !g) return
        const sr = sk.getBoundingClientRect()
        const k = sk.offsetWidth ? sr.width / sk.offsetWidth : 1 // undo the Framer canvas zoom
        const at = (el: HTMLElement | null, edge: "top" | "bottom") => {
            if (!el) return { x: 0, y: 0 }
            const r = el.getBoundingClientRect()
            return {
                x: (r.left + r.width / 2 - sr.left) / k,
                y: ((edge === "top" ? r.top : r.bottom) - sr.top) / k,
            }
        }
        const gr = g.getBoundingClientRect()
        const c = {
            x: (gr.left + gr.width / 2 - sr.left) / k,
            y: (gr.top + gr.height / 2 - sr.top) / k,
        }
        // leave room under the ring for the bottom entity's label and the lines down to the insights
        // PATCH(short screens: a negative ring radius made createRadialGradient throw and unmounted the page)
        const RR = Math.max(24, Math.min(
            gr.height / k / 2 - (narrow ? 56 : 78),
            (gr.width / k / 2) * 0.72
        ))
        const R = RR / 1.42
        geoRef.current = {
            w: sk.offsetWidth,
            h: sk.offsetHeight,
            top: topRefs.current.slice(0, nS).map((el) => at(el, "bottom")),
            bot: botRefs.current.slice(0, nI).map((el) => at(el, "top")),
            c,
            R,
            RR,
            out: { x: c.x, y: c.y + RR + (narrow ? 40 : 48) },
        }
        if (Math.abs(RR - rr) > 0.5) setRr(RR)
        drawRef.current?.(prog.get())
    }
    const [rr, setRr] = useState(0)
    useLayoutEffect(measure)
    useEffect(() => {
        ;(document as any).fonts?.ready?.then(measure)
        window.addEventListener("resize", measure)
        return () => window.removeEventListener("resize", measure)
    }, [])

    // ---------- canvas: globe, particles, lines ----------
    const cvRef = useRef<HTMLCanvasElement>(null)
    const drawRef = useRef<((v: number) => void) | null>(null)
    const live = useRef(p)
    live.current = p
    const liveSt = useRef(st)
    liveSt.current = st
    // the globe's points, on a Fibonacci sphere, each with its own moment to appear
    const POINTS = useMemo(() => {
        const n = 1500
        const out: { x: number; y: number; z: number; t: number }[] = []
        const ga = Math.PI * (3 - Math.sqrt(5))
        for (let i = 0; i < n; i++) {
            const y = 1 - (i / (n - 1)) * 2
            const r = Math.sqrt(1 - y * y)
            const th = ga * i
            const h = Math.sin(i * 127.1) * 43758.5453
            out.push({
                x: Math.cos(th) * r,
                y,
                z: Math.sin(th) * r,
                t: h - Math.floor(h),
            })
        }
        return out
    }, [])

    useEffect(() => {
        const cv = cvRef.current
        if (!cv) return
        const ctx = cv.getContext("2d")!
        const dpr = Math.min(2, window.devicePixelRatio || 1)
        const bez = (a: Pt, b: Pt, c: Pt, d: Pt, t: number) => {
            const u = 1 - t
            return {
                x:
                    u * u * u * a.x +
                    3 * u * u * t * b.x +
                    3 * u * t * t * c.x +
                    t * t * t * d.x,
                y:
                    u * u * u * a.y +
                    3 * u * u * t * b.y +
                    3 * u * t * t * c.y +
                    t * t * t * d.y,
            }
        }
        // a cable from a to b that leaves and arrives vertically
        const cable = (a: Pt, b: Pt) => {
            const dy = (b.y - a.y) * 0.5
            return [a, { x: a.x, y: a.y + dy }, { x: b.x, y: b.y - dy }, b] as [
                Pt,
                Pt,
                Pt,
                Pt,
            ]
        }
        const strokeCurve = (cp: [Pt, Pt, Pt, Pt], t0: number, t1: number) => {
            if (t1 <= t0) return
            ctx.beginPath()
            const N = 40
            for (let i = 0; i <= N; i++) {
                const q = bez(
                    cp[0],
                    cp[1],
                    cp[2],
                    cp[3],
                    t0 + ((t1 - t0) * i) / N
                )
                i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)
            }
            ctx.stroke()
        }
        // a stream of particles running along a curve; s is the stream's own progress
        const stream = (
            cp: [Pt, Pt, Pt, Pt],
            s: number,
            col: string,
            n = 12
        ) => {
            if (s <= 0 || s >= 1) return
            const tail = 0.55
            for (let j = 0; j < n; j++) {
                const u = s * (1 + tail) - (j / n) * tail
                if (u <= 0 || u >= 1) continue
                const q = bez(cp[0], cp[1], cp[2], cp[3], u)
                const f = 1 - j / n
                ctx.globalAlpha = 0.25 + 0.75 * f
                ctx.fillStyle = col
                ctx.beginPath()
                ctx.arc(q.x, q.y, 0.9 + 1.8 * f * f, 0, Math.PI * 2)
                ctx.fill()
                if (j === 0) {
                    const g = ctx.createRadialGradient(
                        q.x,
                        q.y,
                        0,
                        q.x,
                        q.y,
                        12
                    )
                    g.addColorStop(0, col)
                    g.addColorStop(1, "rgba(0,0,0,0)")
                    ctx.globalAlpha = 0.55
                    ctx.fillStyle = g
                    ctx.fillRect(q.x - 12, q.y - 12, 24, 24)
                }
            }
            ctx.globalAlpha = 1
        }

        drawRef.current = (v: number) => {
            const G = geoRef.current
            const L = live.current
            if (!G) return
            if (
                cv.width !== Math.round(G.w * dpr) ||
                cv.height !== Math.round(G.h * dpr)
            ) {
                cv.width = Math.round(G.w * dpr)
                cv.height = Math.round(G.h * dpr)
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, G.w, G.h)
            const S = liveSt.current
            const { c, R, RR } = G
            const into = { x: c.x, y: c.y - R - 2 }

            // --- 1. lines and particles from the sources into the globe ---
            ctx.lineWidth = 1.2
            ctx.lineCap = "round"
            G.top.forEach((a, k) => {
                const b = {
                    x: into.x + (k - (G.top.length - 1) / 2) * 3,
                    y: into.y,
                }
                const cp = cable({ x: a.x, y: a.y + 6 }, b)
                const s = inSeg(v, k)
                const front = Math.min(1, s * 1.55)
                const hot =
                    (S.cur >= 0 && curSourcesRef.current.has(k)) ||
                    (s > 0 && s < 1)
                ctx.setLineDash([1.4, 5])
                ctx.strokeStyle = L.line
                ctx.globalAlpha = 0.38
                strokeCurve(cp, 0, 1)
                if (front > 0 && hot) {
                    ctx.strokeStyle = L.orange
                    ctx.globalAlpha = 0.95
                    strokeCurve(cp, 0, S.cur >= 0 ? 1 : front)
                }
                ctx.globalAlpha = 1
                ctx.setLineDash([])
                stream(cp, s, L.orange)
            })

            // --- 2. the globe: fills in as knowledge arrives, turns with the scroll ---
            let arrived = 0
            for (let k = 0; k < G.top.length; k++)
                arrived += smooth(seg(inSeg(v, k), 0.45, 1))
            const density = 0.16 + 0.84 * (arrived / Math.max(1, G.top.length))
            const incoming = G.top.reduce(
                (m, _, k) => Math.max(m, Math.sin(Math.PI * inSeg(v, k))),
                0
            )
            const outgoing = Math.max(
                0,
                ...insightsRef.current.map((_, k) =>
                    Math.sin(Math.PI * outSeg(v, k))
                )
            )
            // rim glow at the top where knowledge lands, and at the bottom where it leaves
            const glow = (gx: number, gy: number, r: number, a: number) => {
                if (a <= 0.01) return
                const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r)
                g.addColorStop(0, L.orange)
                g.addColorStop(1, "rgba(0,0,0,0)")
                ctx.globalAlpha = a
                ctx.fillStyle = g
                ctx.fillRect(gx - r, gy - r, r * 2, r * 2)
                ctx.globalAlpha = 1
            }
            // the hub: a glass box holding a 3x3x3 lattice of soft clay cubes.
            // cubes settle in as knowledge arrives; links between them light up as the ring connects.
            const yaw = Math.PI / 4 + (v - 0.5) * 0.55
            const pitch = -0.6155
            const cy = Math.cos(yaw),
                sy = Math.sin(yaw),
                cpt = Math.cos(pitch),
                spt = Math.sin(pitch)
            const H = (R / 1.633) * 1.0 // half edge of the outer box
            const P = (x: number, y: number, z: number) => {
                const x1 = x * cy + z * sy,
                    z1 = -x * sy + z * cy
                return {
                    x: c.x + x1,
                    y: c.y + y * cpt - z1 * spt,
                    z: y * spt + z1 * cpt,
                }
            }
            const N3 = (x: number, y: number, z: number) => {
                const x1 = x * cy + z * sy,
                    z1 = -x * sy + z * cy
                return [x1, y * cpt - z1 * spt, y * spt + z1 * cpt]
            }
            const lv = [-0.38, -0.82, 0.43] // light from the upper left, towards us
            const ringT = smooth(seg(v, RING0, RING1))
            glow(c.x, c.y - R * 0.95, R * 0.7, 0.1 + 0.4 * incoming)
            glow(c.x, c.y + R * 0.95, R * 0.55, 0.45 * outgoing)
            // the box: back edges faint, front edges crisp
            const BV: { x: number; y: number; z: number }[] = []
            for (let i = 0; i < 8; i++)
                BV.push(P(i & 1 ? H : -H, i & 2 ? H : -H, i & 4 ? H : -H))
            const BE: [number, number][] = [
                [0, 1],
                [2, 3],
                [4, 5],
                [6, 7],
                [0, 2],
                [1, 3],
                [4, 6],
                [5, 7],
                [0, 4],
                [1, 5],
                [2, 6],
                [3, 7],
            ]
            const backEdges: [number, number][] = [],
                frontEdges: [number, number][] = []
            const zMin = Math.min(...BV.map((q) => q.z))
            BE.forEach((e) =>
                (BV[e[0]].z <= zMin + 1e-3 || BV[e[1]].z <= zMin + 1e-3
                    ? backEdges
                    : frontEdges
                ).push(e)
            )
            const edges = (list: [number, number][], alpha: number) => {
                ctx.strokeStyle = L.globe
                ctx.globalAlpha = alpha
                ctx.lineWidth = 1
                ctx.beginPath()
                list.forEach(([i, j]) => {
                    ctx.moveTo(BV[i].x, BV[i].y)
                    ctx.lineTo(BV[j].x, BV[j].y)
                })
                ctx.stroke()
                ctx.globalAlpha = 1
            }
            edges(backEdges, 0.22)
            // the lattice
            const step = H * 0.6,
                half = step * 0.29
            type Obj = { z: number; draw: () => void }
            const objs: Obj[] = []
            const cells: {
                x: number
                y: number
                z: number
                on: number
                key: number
            }[] = []
            for (let ix = -1; ix <= 1; ix++)
                for (let iy = -1; iy <= 1; iy++)
                    for (let iz = -1; iz <= 1; iz++) {
                        const key = (ix + 1) * 9 + (iy + 1) * 3 + (iz + 1)
                        // top layers arrive first, as if poured in from the sources above
                        const h = Math.sin(key * 91.7) * 43758.5453
                        const order =
                            ((iy + 1) / 3) * 0.7 + (h - Math.floor(h)) * 0.3
                        const on = smooth(
                            Math.min(
                                1,
                                Math.max(
                                    0,
                                    ((density - 0.16) / 0.84) * 1.25 -
                                        order +
                                        0.12
                                ) / 0.3
                            )
                        )
                        cells.push({
                            x: ix * step,
                            y: iy * step,
                            z: iz * step,
                            on,
                            key,
                        })
                    }
            const FACES: [number[], number[]][] = [
                [
                    [0, 2, 6, 4],
                    [-1, 0, 0],
                ],
                [
                    [1, 5, 7, 3],
                    [1, 0, 0],
                ],
                [
                    [0, 4, 5, 1],
                    [0, -1, 0],
                ],
                [
                    [2, 3, 7, 6],
                    [0, 1, 0],
                ],
                [
                    [0, 1, 3, 2],
                    [0, 0, -1],
                ],
                [
                    [4, 6, 7, 5],
                    [0, 0, 1],
                ],
            ]
            const warmKey = S.cur >= 0 ? 16 : incoming > 0.25 ? 10 : -1 // bottom-centre glows as insights leave, top-centre as sources land
            cells.forEach((q) => {
                if (q.on <= 0.01) return
                const ctr = P(q.x, q.y, q.z)
                const sz = half * (0.35 + 0.65 * q.on)
                const drop = (1 - q.on) * -step * 0.6
                objs.push({
                    z: ctr.z,
                    draw: () => {
                        const V: { x: number; y: number; z: number }[] = []
                        for (let i = 0; i < 8; i++)
                            V.push(
                                P(
                                    q.x + (i & 1 ? sz : -sz),
                                    q.y + drop + (i & 2 ? sz : -sz),
                                    q.z + (i & 4 ? sz : -sz)
                                )
                            )
                        const depth =
                            0.5 +
                            0.5 * Math.max(-1, Math.min(1, ctr.z / (H * 1.2)))
                        const warm = q.key === warmKey
                        ctx.globalAlpha = q.on
                        FACES.forEach(([ids, n]) => {
                            const nv = N3(n[0], n[1], n[2])
                            if (nv[2] <= 0.02) return
                            const lit = Math.max(
                                0,
                                nv[0] * lv[0] + nv[1] * lv[1] + nv[2] * lv[2]
                            )
                            const k = Math.min(
                                1,
                                (0.46 + 0.62 * lit) * (0.6 + 0.4 * depth)
                            )
                            const col = warm
                                ? `rgb(${Math.round(255 * Math.min(1, k + 0.15))},${Math.round(120 * k + 30)},${Math.round(60 * k)})`
                                : // dark steel clay: tops catch a little light, sides fall to near black
                                  `rgb(${Math.round(18 + 52 * k)},${Math.round(20 + 54 * k)},${Math.round(22 + 57 * k)})`
                            ctx.fillStyle = col
                            ctx.strokeStyle = col
                            ctx.beginPath()
                            ids.forEach((id, j) =>
                                j
                                    ? ctx.lineTo(V[id].x, V[id].y)
                                    : ctx.moveTo(V[id].x, V[id].y)
                            )
                            ctx.closePath()
                            ctx.fill()
                            ctx.stroke() // closes hairline seams and softens the edges
                            // a faint light edge so each dark cube still reads as a form
                            if (!warm) {
                                ctx.strokeStyle = `rgba(236,239,243,${0.06 + 0.16 * lit * depth})`
                                ctx.stroke()
                            }
                        })
                        ctx.globalAlpha = 1
                    },
                })
            })
            // little dark glass beads where four cubes meet
            for (const bx of [-0.5, 0.5])
                for (const by of [-0.5, 0.5])
                    for (const bz of [-0.5, 0.5]) {
                        const ctr = P(bx * step, by * step, bz * step)
                        const vis = density
                        objs.push({
                            z: ctr.z,
                            draw: () => {
                                const r = half * 0.32
                                const g = ctx.createRadialGradient(
                                    ctr.x - r * 0.35,
                                    ctr.y - r * 0.4,
                                    r * 0.05,
                                    ctr.x,
                                    ctr.y,
                                    r
                                )
                                g.addColorStop(0, "rgba(236,239,243,0.9)")
                                g.addColorStop(0.35, "rgba(58,62,66,1)")
                                g.addColorStop(1, "rgba(8,9,10,1)")
                                ctx.globalAlpha = vis
                                ctx.fillStyle = g
                                ctx.beginPath()
                                ctx.arc(ctr.x, ctr.y, r, 0, Math.PI * 2)
                                ctx.fill()
                                ctx.globalAlpha = 1
                            },
                        })
                    }
            // links between neighbours, drawn as the ring connects
            if (ringT > 0) {
                ctx.strokeStyle = L.orange
                ctx.lineWidth = 1
                cells.forEach((q) => {
                    if (q.on < 0.5) return
                    for (const [dx, dy, dz] of [
                        [1, 0, 0],
                        [0, 1, 0],
                        [0, 0, 1],
                    ]) {
                        const nb = cells.find(
                            (o) =>
                                o.x === q.x + dx * step &&
                                o.y === q.y + dy * step &&
                                o.z === q.z + dz * step
                        )
                        if (!nb || nb.on < 0.5) continue
                        const a1 = P(q.x, q.y, q.z),
                            b1 = P(nb.x, nb.y, nb.z)
                        const h2 =
                            Math.sin(q.key * 12.9 + dx * 3 + dy * 5 + dz * 7) *
                            43758.5453
                        const t = Math.min(
                            1,
                            Math.max(
                                0,
                                ringT * 1.6 - (h2 - Math.floor(h2)) * 0.6
                            )
                        )
                        if (t <= 0) continue
                        objs.push({
                            z: (a1.z + b1.z) / 2 - 0.01,
                            draw: () => {
                                ctx.strokeStyle = L.orange
                                ctx.globalAlpha = 0.85
                                ctx.beginPath()
                                ctx.moveTo(a1.x, a1.y)
                                ctx.lineTo(
                                    a1.x + (b1.x - a1.x) * t,
                                    a1.y + (b1.y - a1.y) * t
                                )
                                ctx.stroke()
                                ctx.globalAlpha = 1
                            },
                        })
                    }
                })
            }
            objs.sort((m, n) => m.z - n.z).forEach((o) => o.draw())
            edges(frontEdges, 0.55)

            // --- 3. the ring that connects the entities, drawn from the top both ways ---
            ctx.setLineDash([1.4, 5.5])
            ctx.strokeStyle = L.line
            ctx.globalAlpha = 0.5
            ctx.beginPath()
            ctx.arc(c.x, c.y, RR, 0, Math.PI * 2)
            ctx.stroke()
            const ring = smooth(seg(v, RING0, RING1))
            if (ring > 0) {
                ctx.strokeStyle = L.globe
                ctx.globalAlpha = 0.85
                const top = -Math.PI / 2
                ctx.beginPath()
                ctx.arc(c.x, c.y, RR, top, top + Math.PI * ring)
                ctx.stroke()
                ctx.beginPath()
                ctx.arc(c.x, c.y, RR, top - Math.PI * ring, top)
                ctx.stroke()
            }
            ctx.setLineDash([])
            ctx.globalAlpha = 1

            // --- 4. out of the hub, down to the insights ---
            G.bot.forEach((b, k) => {
                const a = {
                    x: G.out.x + (k - (G.bot.length - 1) / 2) * 3,
                    y: G.out.y,
                }
                const cp = cable(a, { x: b.x, y: b.y - 6 })
                const s = outSeg(v, k)
                ctx.setLineDash([1.4, 5])
                ctx.strokeStyle = L.line
                ctx.globalAlpha =
                    0.25 + 0.3 * smooth(seg(v, OUT0 - 0.04, OUT0 + 0.04))
                strokeCurve(cp, 0, 1)
                const isCur = k === S.cur
                if (s > 0 && (s < 1 || isCur)) {
                    ctx.strokeStyle = L.orange
                    ctx.globalAlpha = isCur && s >= 1 ? 0.95 : 0.9
                    strokeCurve(cp, 0, Math.min(1, s * 1.55))
                }
                ctx.globalAlpha = 1
                ctx.setLineDash([])
                stream(cp, s, L.orange)
            })
        }
        drawRef.current(prog.get())
        return () => {
            drawRef.current = null
        }
    }, [POINTS])
    // things the canvas needs from the latest render
    const curSourcesRef = useRef(curSources)
    curSourcesRef.current = curSources
    const insightsRef = useRef(insights)
    insightsRef.current = insights
    useEffect(() => {
        drawRef.current?.(prog.get())
    })

    // ---------- type ----------
    const sans = (
        size: number,
        color: string,
        x: React.CSSProperties = {}
    ): React.CSSProperties => ({
        fontFamily: p.sansFont,
        fontSize: size,
        color,
        lineHeight: 1.25,
        margin: 0,
        letterSpacing: "-0.01em",
        ...x,
    })
    const mono = (
        size: number,
        color: string,
        x: React.CSSProperties = {}
    ): React.CSSProperties => ({
        fontFamily: p.monoFont,
        fontSize: size,
        color,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        margin: 0,
        ...x,
    })
    const ease = "cubic-bezier(.16,1,.3,1)"
    const tint = (a: number) =>
        `color-mix(in srgb, ${p.orange} ${a}%, transparent)`

    const icon = (name: string, size: number, color: string) => (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            aria-hidden
            style={{ display: "block", flex: "none" }}
        >
            <path
                d={GLYPH[name] || GLYPH.doc}
                fill="none"
                stroke={color}
                strokeWidth={1.7}
                strokeLinecap="square"
                strokeLinejoin="miter"
                style={{ transition: "stroke 400ms ease" }}
            />
        </svg>
    )

    // ---------- a card: an icon tile and a label, lit from the top edge ----------
    const card = (
        key: string,
        ref: (el: HTMLDivElement | null) => void,
        glyph: string,
        label: string,
        state: "idle" | "read" | "hot",
        x: React.CSSProperties = {}
    ) => {
        const hot = state === "hot",
            read = state === "read"
        return (
            <div
                key={key}
                ref={ref}
                style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    gap: stackCards ? 8 : 12,
                    flexDirection: stackCards ? "column" : "row",
                    justifyContent: stackCards ? "center" : "flex-start",
                    textAlign: stackCards ? "center" : "left",
                    height: stackCards ? "100%" : narrow ? 56 : 64,
                    minHeight: stackCards ? 108 : undefined,
                    padding: stackCards
                        ? "14px 14px 16px"
                        : narrow
                          ? "0 10px"
                          : "0 14px 0 12px",
                    borderRadius: 16,
                    boxSizing: "border-box",
                    minWidth: 0,
                    background: hot
                        ? `linear-gradient(180deg, ${tint(12)}, ${tint(4)})`
                        : `linear-gradient(180deg, rgba(255,255,255,0.045), rgba(255,255,255,0.015))`,
                    boxShadow: hot
                        ? `inset 0 0 0 1px ${tint(45)}, inset 0 1px 0 ${tint(35)}`
                        : `inset 0 0 0 1px ${p.cardEdge}, inset 0 1px 0 rgba(255,255,255,0.06)`,
                    transition: `background 500ms ${ease}, box-shadow 500ms ${ease}, opacity 500ms ease`,
                    ...x,
                }}
            >
                <span
                    style={{
                        width: narrow || stackCards ? 30 : 36,
                        height: narrow || stackCards ? 30 : 36,
                        borderRadius: stackCards ? 9 : 10,
                        flex: "none",
                        // PATCH(phones: three 110 px columns left the label ~50 px; drop the icon tile so the label can read)
                        display: narrow ? "none" : "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: hot
                            ? p.orange
                            : read
                              ? "rgba(255,255,255,0.10)"
                              : "rgba(255,255,255,0.05)",
                        transition: `background 400ms ${ease}`,
                    }}
                >
                    {icon(
                        glyph,
                        narrow ? 15 : 17,
                        hot ? "#FFFFFF" : read ? p.ink : p.muted
                    )}
                </span>
                <span
                    style={sans(
                        narrow ? 12 : stackCards ? 12.5 : 13.5,
                        hot || read ? p.ink : p.muted,
                        {
                            lineHeight: 1.3,
                            fontWeight: 500,
                            textWrap: "balance" as any,
                            transition: "color 400ms ease",
                            width: stackCards ? "100%" : undefined,
                            minWidth: 0,
                            overflowWrap: "anywhere",
                            display: "-webkit-box",
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: "vertical" as any,
                            overflow: "hidden",
                        }
                    )}
                >
                    {label}
                </span>
            </div>
        )
    }

    // ---------- top: the sources ----------
    const cols = (n: number) =>
        narrow
            ? `repeat(${Math.min(3, n)}, minmax(0,1fr))`
            : `repeat(${n}, minmax(0, 1fr))`
    const topRow = (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: cols(nS),
                gap: narrow ? 8 : stackCards ? 10 : 12,
                maxWidth: 1120,
                margin: "0 auto",
                alignItems: "stretch",
            }}
        >
            {sources.map((s, k) => {
                const state = st.top[k]
                const hot = state === 2 || (cur >= 0 && curSources.has(k))
                return card(
                    "s" + k,
                    (el) => (topRefs.current[k] = el),
                    s.icon,
                    s.title,
                    hot ? "hot" : state >= 1 ? "read" : "idle"
                )
            })}
        </div>
    )

    // ---------- middle: the globe, its ring and the entities ----------
    const middle = (
        <div
            ref={globeRef}
            style={{
                position: "relative",
                flex: 1,
                minHeight: 0,
                width: "100%",
            }}
        >
            {rr > 0 &&
                p.ghostCount > 0 &&
                (() => {
                    const ents = entities.map((_, i) => {
                        const a =
                            (ENTITY_ANG[i % ENTITY_ANG.length] * Math.PI) / 180
                        return { x: Math.cos(a) * rr, y: Math.sin(a) * rr }
                    })
                    const read =
                        st.top.filter((x) => x >= 1).length / Math.max(1, nS)
                    const lit = Math.max(read, st.ring > 0 ? 1 : 0)
                    return ghostField(
                        Math.round(p.ghostCount * (narrow ? 0.55 : 1)),
                        rr / 1.42,
                        rr,
                        ents
                    ).map((q, i) => (
                        <div
                            key={"g" + i}
                            className="khGhost"
                            style={{
                                position: "absolute",
                                left: `calc(50% + ${q.x}px)`,
                                top: `calc(50% + ${q.y}px)`,
                                zIndex: 1,
                                pointerEvents: "none",
                                ["--dx" as any]: q.dx + "px",
                                ["--dy" as any]: q.dy + "px",
                                animation: isCanvas
                                    ? "none"
                                    : `khFloat ${q.d}s ease-in-out ${q.dl}s infinite`,
                                transform: "translate(-50%, -50%)",
                            }}
                        >
                            <div
                                style={{
                                    opacity:
                                        (q.k <= lit + 0.08 ? 1 : 0) *
                                        q.o *
                                        p.ghostOpacity,
                                    transform:
                                        q.k <= lit + 0.08
                                            ? "scale(1)"
                                            : "scale(0.7)",
                                    transition: `opacity 900ms ${ease}, transform 900ms ${ease}`,
                                }}
                            >
                                {icon(q.g, narrow ? q.s * 0.85 : q.s, p.ink)}
                            </div>
                        </div>
                    ))
                })()}
            {(() => {
                const G = rr > 0
                const h = rr
                return entities.map((e, i) => {
                    const ang = ENTITY_ANG[i % ENTITY_ANG.length]
                    // reached by the ring yet? the ring grows from the top both ways
                    const dist = Math.abs(((ang + 90 + 540) % 360) - 180) // 180 at top, 0 at bottom
                    const reached = st.ring * 180 >= 180 - dist - 1
                    const linked =
                        cur >= 0 && curLinks.has(e.name.trim().toLowerCase())
                    const a = (ang * Math.PI) / 180
                    return (
                        <div
                            key={e.name}
                            style={{
                                position: "absolute",
                                left: `calc(50% + ${Math.cos(a) * h}px)`,
                                top: `calc(50% + ${Math.sin(a) * h}px)`,
                                transform: "translate(-50%, -50%)",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                gap: 8,
                                opacity: G ? 1 : 0,
                                zIndex: 3,
                            }}
                        >
                            <span
                                style={{
                                    width: narrow ? 36 : 46,
                                    height: narrow ? 36 : 46,
                                    borderRadius: 999,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    background: linked
                                        ? p.orange
                                        : reached
                                          ? "linear-gradient(180deg, rgba(58,62,66,0.95), rgba(25,27,29,0.95))"
                                          : "rgba(14,15,17,0.92)",
                                    boxShadow: linked
                                        ? `0 0 0 5px ${tint(16)}, 0 0 26px ${tint(55)}`
                                        : reached
                                          ? "inset 0 0 0 1px rgba(236,239,243,0.28), inset 0 1px 0 rgba(255,255,255,0.18), 0 8px 20px -8px rgba(0,0,0,0.8)"
                                          : `inset 0 0 0 1px ${p.cardEdge}`,
                                    transform: reached
                                        ? "scale(1)"
                                        : "scale(0.86)",
                                    transition: `background 500ms ${ease}, box-shadow 500ms ${ease}, transform 600ms ${ease}`,
                                }}
                            >
                                {icon(
                                    e.icon,
                                    narrow ? 16 : 20,
                                    linked
                                        ? "#FFFFFF"
                                        : reached
                                          ? p.ink
                                          : p.muted
                                )}
                            </span>
                            <span
                                style={mono(
                                    narrow ? 9.5 : 11.5,
                                    linked || reached ? p.ink : p.muted,
                                    { transition: "color 400ms ease" }
                                )}
                            >
                                {e.name}
                            </span>
                        </div>
                    )
                })
            })()}
            {p.hubLabel && (
                <div
                    style={{
                        position: "absolute",
                        left: "50%",
                        top: "50%",
                        transform: "translate(-50%, -50%)",
                        zIndex: 4,
                        // just the words, with a soft dark halo so they read over the points
                        textShadow:
                            "0 0 28px rgba(8,9,10,1), 0 0 14px rgba(8,9,10,0.95), 0 0 6px rgba(8,9,10,0.95), 0 1px 2px rgba(8,9,10,0.9)",
                        ...sans(narrow ? 18 : 24, p.ink, {
                            fontWeight: 500,
                            letterSpacing: "-0.02em",
                            whiteSpace: "nowrap",
                        }),
                    }}
                >
                    {p.hubLabel}
                </div>
            )}
        </div>
    )

    // ---------- bottom: the insights ----------
    const botRow = (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: cols(nI),
                gap: narrow ? 8 : stackCards ? 10 : 12,
                maxWidth: 1120,
                margin: "0 auto",
                alignItems: "stretch",
            }}
        >
            {insights.map((it, k) => {
                const shown = st.shown[k]
                const on = k === cur
                return card(
                    "i" + k,
                    (el) => (botRefs.current[k] = el),
                    "insight",
                    it.title,
                    on ? "hot" : shown > 0.5 ? "read" : "idle",
                    {
                        opacity: 0.22 + 0.78 * shown,
                        transform: `translateY(${(1 - shown) * 10}px)`,
                        filter:
                            shown < 1 ? `blur(${(1 - shown) * 3}px)` : "none",
                    }
                )
            })}
        </div>
    )
    // three chapters, each with a hairline that fills as you scroll through it
    const PH = [
        { label: "Reads", a: IN0, b: IN0 + (nS - 1) * IN_STEP + IN_DUR },
        { label: "Connects", a: RING0, b: RING1 },
        {
            label: "Tells you",
            a: OUT0,
            b: OUT0 + (nI - 1) * OUT_STEP + OUT_DUR,
        },
    ]
    const phaseW = PH.map((ph) =>
        useTransform(prog, (v) => `${seg(v, ph.a, ph.b) * 100}%`)
    )
    // what it tells you, as a message in a chat: SpendOS "types" while it reads and connects,
    // then each insight arrives as a bubble, replacing the one before
    const bubbleW = split ? "100%" : "min(560px, 100%)"
    const chatImg =
        (p.chatImage as any)?.src ||
        (typeof p.chatImage === "string" ? p.chatImage : "")
    const glassBlur = `blur(${p.glassBlur}px) saturate(160%)`
    const glass: React.CSSProperties = {
        background:
            "linear-gradient(180deg, rgba(255,255,255,0.14), rgba(255,255,255,0.06))",
        boxShadow:
            "inset 0 0 0 1px rgba(255,255,255,0.16), inset 0 1px 0 rgba(255,255,255,0.22), 0 10px 30px -12px rgba(0,0,0,0.45)",
        backdropFilter: glassBlur,
        WebkitBackdropFilter: glassBlur,
    }
    const caption = (
        <div
            style={{
                position: "relative",
                overflow: "hidden",
                isolation: "isolate",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: narrow ? 14 : 16,
                width: bubbleW,
                maxWidth: 480,
                boxSizing: "border-box",
                padding: narrow ? 14 : 18,
                borderRadius: p.chatRadius,
                background: p.chatBg,
                boxShadow: `inset 0 0 0 1px ${p.cardEdge}`,
            }}
        >
            {/* the card's picture, or a soft lit fallback so the glass has something to bend */}
            {chatImg ? (
                <img
                    src={chatImg}
                    alt=""
                    aria-hidden
                    style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        zIndex: -2,
                    }}
                />
            ) : (
                <div
                    aria-hidden
                    style={{
                        position: "absolute",
                        inset: 0,
                        zIndex: -2,
                        background: `radial-gradient(70% 90% at 85% 0%, ${tint(55)}, transparent 60%), radial-gradient(60% 80% at 0% 100%, rgba(120,130,140,0.35), transparent 65%)`,
                    }}
                />
            )}
            <div
                aria-hidden
                style={{
                    position: "absolute",
                    inset: 0,
                    zIndex: -1,
                    background: `rgba(8,9,10,${p.chatOverlay})`,
                }}
            />
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 10,
                    width: "100%",
                }}
            >
                {/* sender */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "5px 12px 5px 5px",
                        borderRadius: 999,
                        maxWidth: "100%",
                        boxSizing: "border-box",
                        ...glass,
                    }}
                >
                    <span
                        style={{
                            width: 20,
                            height: 20,
                            borderRadius: 6,
                            background: p.orange,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flex: "none",
                        }}
                    >
                        <span
                            style={{
                                width: 7,
                                height: 7,
                                background: "#FFFFFF",
                            }}
                        />
                    </span>
                    <span
                        style={sans(13, p.ink, {
                            fontWeight: 600,
                            letterSpacing: "-0.01em",
                        })}
                    >
                        SpendOS
                    </span>
                    <span
                        style={sans(13, "rgba(236,239,243,0.72)", {
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            minWidth: 0,
                        })}
                    >
                        {cur >= 0
                            ? insights[cur].title
                            : st.ring > 0
                              ? "Linking what it found"
                              : "Reading your sources"}
                    </span>
                </div>
                {/* the message */}
                <div
                    style={{
                        position: "relative",
                        width: "100%",
                        minHeight: narrow ? 70 : 82,
                    }}
                >
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={cur}
                            initial={{
                                opacity: 0,
                                y: 10,
                                scale: 0.96,
                                filter: "blur(4px)",
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                                scale: 1,
                                filter: "blur(0px)",
                            }}
                            exit={{
                                opacity: 0,
                                y: -6,
                                scale: 0.98,
                                filter: "blur(3px)",
                                transition: { duration: 0.18 },
                            }}
                            transition={{
                                type: "spring",
                                stiffness: 380,
                                damping: 30,
                            }}
                            style={{
                                transformOrigin: "0% 100%",
                                display: "inline-block",
                                maxWidth: "100%",
                                boxSizing: "border-box",
                                padding:
                                    cur >= 0
                                        ? narrow
                                            ? "12px 15px"
                                            : "14px 18px 15px"
                                        : "14px 16px",
                                borderRadius: "20px 20px 20px 6px",
                                ...glass,
                            }}
                        >
                            {cur >= 0 ? (
                                <span
                                    style={sans(narrow ? 14.5 : 16.5, p.ink, {
                                        lineHeight: 1.45,
                                        fontWeight: 400,
                                        textWrap: "pretty" as any,
                                        display: "block",
                                    })}
                                >
                                    {insights[cur].body}
                                </span>
                            ) : (
                                <span
                                    style={{
                                        display: "flex",
                                        gap: 5,
                                        alignItems: "center",
                                        height: 18,
                                    }}
                                    aria-label="SpendOS is typing"
                                >
                                    {[0, 1, 2].map((k) => (
                                        <span
                                            key={k}
                                            style={{
                                                width: 7,
                                                height: 7,
                                                borderRadius: 999,
                                                background: p.muted,
                                                animation: reduce
                                                    ? "none"
                                                    : `khTyping 1.2s ease-in-out ${k * 0.16}s infinite`,
                                            }}
                                        />
                                    ))}
                                </span>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
            <div
                style={{
                    display: "flex",
                    gap: narrow ? 12 : 18,
                    width: "100%",
                    boxSizing: "border-box",
                    padding: narrow ? "12px 14px" : "14px 18px",
                    borderRadius: 16,
                    ...glass,
                }}
            >
                {PH.map((ph, k) => (
                    <div
                        key={ph.label}
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "flex-start",
                            gap: 8,
                            flex: 1,
                            minWidth: 0,
                        }}
                    >
                        <div
                            style={{
                                position: "relative",
                                width: "100%",
                                height: 2,
                                borderRadius: 2,
                                background: "rgba(236,239,243,0.16)",
                                overflow: "hidden",
                            }}
                        >
                            <motion.div
                                style={{
                                    position: "absolute",
                                    left: 0,
                                    top: 0,
                                    bottom: 0,
                                    width: phaseW[k],
                                    background: k === 2 ? p.orange : p.ink,
                                    borderRadius: 2,
                                }}
                            />
                        </div>
                        <span style={mono(9.5, "rgba(236,239,243,0.7)")}>
                            {ph.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    )

    const stickyH = `calc(100vh - ${p.navOffset}px)`
    const uidLinks = useMemo(
        () => "khl" + Math.random().toString(36).slice(2, 7),
        []
    )
    useEffect(() => {
        if (!p.loadFonts || typeof document === "undefined") return
        if (document.querySelector("link[data-aerchain-fonts]")) return
        const l = document.createElement("link")
        l.rel = "stylesheet"
        l.href =
            "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..800&family=Geist+Mono:wght@400;500&display=swap"
        l.setAttribute("data-aerchain-fonts", "")
        document.head.appendChild(l)
    }, [p.loadFonts])

    // ---------- on view: the title rises in, word by word, out of a soft mask ----------
    const seen = useInView(stickyRef, { amount: 0.3, once: true })
    const animOn = !isCanvas && !reduce && p.titleAnim !== "None"
    const show = !animOn || seen
    const T = Math.max(0.3, p.titleAnimTime ?? 0.9)
    const SETTLE = [0.16, 1, 0.3, 1] as const
    const titleLines = String(p.title || "").split("\n")
    let wordIx = 0
    const titleNodes = titleLines.map((line, li) => {
        const parts = p.titleAnim === "Lines" ? [line] : line.split(/(\s+)/)
        return (
            <span key={li} style={{ display: "block" }}>
                {parts.map((w, wi) => {
                    if (/^\s+$/.test(w)) return <span key={wi}>{w}</span>
                    const i = p.titleAnim === "Lines" ? li : wordIx++
                    return (
                        // the mask: a little taller than the line so descenders are not clipped
                        <span
                            key={wi}
                            style={{
                                display: "inline-block",
                                overflow: "hidden",
                                verticalAlign: "top",
                                padding: "0.06em 0 0.14em",
                                margin: "-0.06em 0 -0.14em",
                            }}
                        >
                            <motion.span
                                style={{
                                    display: "inline-block",
                                    willChange: "transform",
                                }}
                                initial={false}
                                animate={
                                    show
                                        ? {
                                              y: "0%",
                                              opacity: 1,
                                              filter: "blur(0px)",
                                          }
                                        : {
                                              y: "105%",
                                              opacity: 0,
                                              filter: "blur(6px)",
                                          }
                                }
                                transition={{
                                    duration: T,
                                    ease: SETTLE as any,
                                    delay:
                                        show && animOn
                                            ? 0.1 +
                                              i *
                                                  (p.titleAnim === "Lines"
                                                      ? 0.12
                                                      : 0.055)
                                            : 0,
                                }}
                            >
                                {w}
                            </motion.span>
                        </span>
                    )
                })}
            </span>
        )
    })
    const wordCount =
        p.titleAnim === "Lines" ? titleLines.length : Math.max(1, wordIx)
    const after =
        0.1 + wordCount * (p.titleAnim === "Lines" ? 0.12 : 0.055) + T * 0.35
    const rise = (k: number) => ({
        initial: false as const,
        animate: show
            ? { opacity: 1, y: 0, filter: "blur(0px)" }
            : { opacity: 0, y: 14, filter: "blur(6px)" },
        transition: {
            duration: T,
            ease: SETTLE as any,
            delay: show && animOn ? after + k * 0.12 : 0,
        },
    })

    // the words: stay with the story while it plays
    const words = (p.title || p.subtitle) && (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                gap: split ? 22 : 12,
                textAlign: split ? "left" : "center",
                alignItems: split ? "flex-start" : "center",
            }}
        >
            {p.title && (
                <h2
                    style={{
                        margin: 0,
                        textWrap: "balance" as any,
                        fontFamily: p.titleFont,
                        fontVariationSettings: "'opsz' 72",
                        fontWeight: p.titleWeight,
                        fontSize: narrow ? p.titleSizeMobile : p.titleSize,
                        lineHeight: 1.08,
                        letterSpacing: "-0.015em",
                        color: p.titleColor,
                    }}
                >
                    {titleNodes}
                </h2>
            )}
            {p.subtitle && (
                <motion.p
                    {...rise(0)}
                    style={sans(
                        narrow ? Math.min(16, p.subtitleSize) : p.subtitleSize,
                        p.subtitleColor,
                        {
                            fontWeight: p.subtitleWeight,
                            lineHeight: 1.45,
                            maxWidth: 440,
                            textWrap: "pretty" as any,
                        }
                    )}
                >
                    {p.subtitle}
                </motion.p>
            )}
            {/* two supporting lines, each a link that reads like a sentence */}
            {p.links?.length > 0 && (
                <motion.div
                    {...rise(1)}
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                        marginTop: split ? 4 : 0,
                        alignItems: split ? "flex-start" : "center",
                        borderTop: split ? `1px solid ${p.cardEdge}` : "none",
                        paddingTop: split ? 18 : 0,
                        width: split ? "100%" : "auto",
                        maxWidth: 440,
                    }}
                >
                    {p.links.map(
                        (l: { label: string; url: string }, k: number) => (
                            <a
                                key={k}
                                href={l.url || "#"}
                                className={uidLinks}
                                style={{
                                    ...sans(
                                        narrow ? 15 : p.linkSize,
                                        p.linkColor,
                                        { fontWeight: 500, lineHeight: 1.35 }
                                    ),
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 10,
                                    padding: "8px 0",
                                    textDecoration: "none",
                                }}
                            >
                                <span>{l.label}</span>
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={1.7}
                                    strokeLinecap="square"
                                    aria-hidden
                                    style={{
                                        flex: "none",
                                        transition: `transform 400ms ${ease}`,
                                    }}
                                >
                                    <path d="M3 8h9M8.5 4l4 4-4 4" />
                                </svg>
                            </a>
                        )
                    )}
                </motion.div>
            )}
        </div>
    )

    const story = (
        <div
            style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                gap: narrow ? 10 : "clamp(8px, 1.6vh, 18px)",
                minHeight: 0,
                minWidth: 0,
                height: "100%",
            }}
        >
            <div style={{ position: "relative", zIndex: 2, width: "100%" }}>
                {topRow}
            </div>
            {middle}
            <div style={{ position: "relative", zIndex: 2, width: "100%" }}>
                {botRow}
            </div>
            {!split && (
                <div style={{ position: "relative", zIndex: 2, width: "100%" }}>
                    {caption}
                </div>
            )}
        </div>
    )

    return (
        <div
            ref={trackRef}
            style={{
                ...p.style,
                position: "relative",
                width: "100%",
                height: isCanvas
                    ? undefined
                    : `calc(100vh + ${p.scrollLength}vh)`,
                background: p.background || "transparent",
            }}
        >
            <div
                ref={stickyRef}
                style={{
                    position: isCanvas ? "relative" : "sticky",
                    top: p.navOffset,
                    height: isCanvas ? 1000 : stickyH,
                    minHeight: 640,
                    overflow: "hidden",
                    boxSizing: "border-box",
                    WebkitFontSmoothing: "antialiased",
                    padding: narrow
                        ? "20px 14px 20px"
                        : "clamp(24px, 5vh, 56px) 40px clamp(20px, 4vh, 40px)",
                    display: split ? "grid" : "flex",
                    flexDirection: "column",
                    gridTemplateColumns: split
                        ? `${p.leftWidth}% minmax(0, 1fr)`
                        : undefined,
                    columnGap: 40,
                    gap: split ? undefined : 12,
                }}
            >
                <style>{`@keyframes khFloat{0%,100%{transform:translate(-50%,-50%)}33%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy) * -0.6))}66%{transform:translate(calc(-50% + var(--dx) * -0.5),calc(-50% + var(--dy)))}}@keyframes khTyping{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}.${uidLinks}{transition:color 300ms ease}.${uidLinks}:hover{color:${p.orange} !important}.${uidLinks}:hover svg{transform:translateX(4px)}`}</style>
                <canvas
                    ref={cvRef}
                    aria-hidden
                    style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        pointerEvents: "none",
                        zIndex: 1,
                    }}
                />
                {split ? (
                    <>
                        {/* left: the words up top, the live caption and chapters at the bottom */}
                        <div
                            style={{
                                position: "relative",
                                zIndex: 2,
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "flex-start",
                                gap: "clamp(28px, 5vh, 48px)",
                                minHeight: 0,
                                paddingTop: 8,
                            }}
                        >
                            {words}
                            <motion.div
                                {...rise(2)}
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "flex-start",
                                }}
                            >
                                {caption}
                            </motion.div>
                        </div>
                        {story}
                    </>
                ) : (
                    <>
                        <div style={{ position: "relative", zIndex: 2 }}>
                            {words}
                        </div>
                        {story}
                    </>
                )}
            </div>
        </div>
    )
}

KnowledgeHubScroll.defaultProps = {
    title: "SpendOS watches your contracts, prices and suppliers",
    subtitle:
        "The Knowledge Hub links every supplier, item, contract, price and market index you buy against.",
    titleSize: 56,
    titleSizeMobile: 34,
    titleWeight: 300,
    titleFont: "Newsreader, 'Times New Roman', serif",
    titleColor: "#ECEFF3",
    subtitleSize: 18,
    subtitleWeight: 400,
    subtitleColor: "#91979E",
    links: [
        {
            label: "60 agents each run one step of source to pay.",
            url: "https://animesh-aerchain.github.io/Aerchain-website-v2/agents.html",
        },
        {
            label: "Your ERP stays the system of record.",
            url: "https://animesh-aerchain.github.io/Aerchain-website-v2/integrations.html",
        },
    ],
    linkColor: "#ECEFF3",
    linkSize: 16,
    titleAnim: "Words",
    titleAnimTime: 0.9,
    leftWidth: 34,
    splitBelow: 1000,
    loadFonts: true,
    chatBg: "#141618",
    chatOverlay: 0.25,
    chatRadius: 24,
    glassBlur: 18,
    sources: [
        { icon: "erp", title: "Your ERP" },
        { icon: "doc", title: "Contracts & rate cards" },
        { icon: "box", title: "Orders, receipts & invoices" },
        { icon: "people", title: "Supplier records" },
        { icon: "chart", title: "Market indices" },
        { icon: "inbox", title: "Requests from people" },
    ] as Source[],
    insights: [
        {
            title: "Consolidation opportunity",
            body: "Three plants buy the same bearing from four suppliers, at prices up to 22% apart.",
            sources: "1, 3, 4",
            links: "Supplier, Item, Plant, Price",
        },
        {
            title: "Copper down 6% this month",
            body: "Two cable contracts are linked to the copper index and reprice on the 1st.",
            sources: "2, 5",
            links: "Contract, Price",
        },
        {
            title: "Freight above the market",
            body: "The Chicago to Dallas lane is billed 12% above this week's spot rate.",
            sources: "2, 3, 5",
            links: "Supplier, Contract, Price, Policy",
        },
        {
            title: "Contract expiring in 21 days",
            body: "Orbit Catering asks for +14% at renewal. The brief is ready for the category lead.",
            sources: "2, 4",
            links: "Supplier, Contract, Person",
        },
        {
            title: "Invoice above contract",
            body: "INV-2231 is billed 8% over the agreed rate. Payment is held, the dispute is ready.",
            sources: "2, 3",
            links: "Contract, Price, Policy, Person",
        },
    ] as Insight[],
    entities: [
        { name: "Item", icon: "item" },
        { name: "Contract", icon: "contract" },
        { name: "Supplier", icon: "supplier" },
        { name: "Price", icon: "price" },
        { name: "Plant", icon: "plant" },
        { name: "Person", icon: "person" },
        { name: "Policy", icon: "policy" },
    ] as Entity[],
    hubLabel: "Knowledge Hub",
    ghostCount: 64,
    ghostOpacity: 0.26,
    scrollLength: 300,
    navOffset: 64,
    smooth: true,
    preview: 0.92,
    background: "",
    card: "rgba(20,21,23,0.92)",
    cardEdge: "rgba(197,203,210,0.12)",
    ink: "#ECEFF3",
    muted: "#7E858B",
    line: "#5B6065",
    globe: "#E1E6EB",
    orange: "#FF5A1F",
    sansFont:
        '"Bricolage Grotesque", -apple-system, "SF Pro Text", system-ui, sans-serif',
    monoFont: '"Geist Mono", ui-monospace, monospace',
}

const d = KnowledgeHubScroll.defaultProps as any
addPropertyControls(KnowledgeHubScroll, {
    title: {
        type: ControlType.String,
        title: "Title",
        displayTextArea: true,
        defaultValue: d.title,
        description: "Press Enter for a line break.",
    },
    titleSize: {
        type: ControlType.Number,
        title: "Title Size",
        min: 20,
        max: 120,
        step: 1,
        unit: "px",
        defaultValue: d.titleSize,
    },
    titleSizeMobile: {
        type: ControlType.Number,
        title: "Title Phone",
        min: 18,
        max: 72,
        step: 1,
        unit: "px",
        defaultValue: d.titleSizeMobile,
    },
    titleWeight: {
        type: ControlType.Number,
        title: "Title Weight",
        min: 200,
        max: 800,
        step: 10,
        defaultValue: d.titleWeight,
    },
    titleFont: {
        type: ControlType.String,
        title: "Title Font",
        defaultValue: d.titleFont,
    },
    titleColor: {
        type: ControlType.Color,
        title: "Title Colour",
        defaultValue: d.titleColor,
    },
    subtitle: {
        type: ControlType.String,
        title: "Subtitle",
        displayTextArea: true,
        defaultValue: d.subtitle,
    },
    subtitleSize: {
        type: ControlType.Number,
        title: "Subtitle Size",
        min: 12,
        max: 32,
        step: 0.5,
        unit: "px",
        defaultValue: d.subtitleSize,
    },
    subtitleWeight: {
        type: ControlType.Number,
        title: "Subtitle Weight",
        min: 200,
        max: 800,
        step: 10,
        defaultValue: d.subtitleWeight,
    },
    subtitleColor: {
        type: ControlType.Color,
        title: "Subtitle Colour",
        defaultValue: d.subtitleColor,
    },
    links: {
        type: ControlType.Array,
        title: "Links",
        maxCount: 4,
        defaultValue: d.links,
        control: {
            type: ControlType.Object,
            controls: {
                label: { type: ControlType.String, title: "Text" },
                url: { type: ControlType.Link, title: "Link" },
            },
        },
    },
    linkSize: {
        type: ControlType.Number,
        title: "Link Size",
        min: 12,
        max: 24,
        step: 0.5,
        unit: "px",
        defaultValue: d.linkSize,
    },
    linkColor: {
        type: ControlType.Color,
        title: "Link Colour",
        defaultValue: d.linkColor,
    },
    titleAnim: {
        type: ControlType.Enum,
        title: "Title Reveal",
        options: ["Words", "Lines", "None"],
        defaultValue: "Words",
        displaySegmentedControl: true,
    },
    titleAnimTime: {
        type: ControlType.Number,
        title: "Reveal Time",
        min: 0.3,
        max: 2,
        step: 0.05,
        unit: "s",
        defaultValue: 0.9,
        hidden: (q: any) => q.titleAnim === "None",
    },
    leftWidth: {
        type: ControlType.Number,
        title: "Left Column",
        min: 20,
        max: 50,
        step: 1,
        unit: "%",
        defaultValue: d.leftWidth,
    },
    splitBelow: {
        type: ControlType.Number,
        title: "Stack Below",
        min: 600,
        max: 1600,
        step: 10,
        unit: "px",
        defaultValue: d.splitBelow,
    },
    loadFonts: {
        type: ControlType.Boolean,
        title: "Load Fonts",
        defaultValue: true,
    },
    chatImage: { type: ControlType.ResponsiveImage, title: "Chat Image" },
    chatBg: {
        type: ControlType.Color,
        title: "Chat Card",
        defaultValue: d.chatBg,
    },
    chatOverlay: {
        type: ControlType.Number,
        title: "Image Dim",
        min: 0,
        max: 0.9,
        step: 0.01,
        defaultValue: d.chatOverlay,
    },
    chatRadius: {
        type: ControlType.Number,
        title: "Chat Radius",
        min: 0,
        max: 40,
        step: 1,
        unit: "px",
        defaultValue: d.chatRadius,
    },
    glassBlur: {
        type: ControlType.Number,
        title: "Glass Blur",
        min: 0,
        max: 40,
        step: 1,
        unit: "px",
        defaultValue: d.glassBlur,
    },
    scrollLength: {
        type: ControlType.Number,
        title: "Scroll Length",
        min: 100,
        max: 800,
        step: 10,
        unit: "vh",
        defaultValue: d.scrollLength,
        description: "How much scrolling the whole story takes.",
    },
    navOffset: {
        type: ControlType.Number,
        title: "Nav Height",
        min: 0,
        max: 160,
        step: 1,
        unit: "px",
        defaultValue: d.navOffset,
    },
    smooth: {
        type: ControlType.Boolean,
        title: "Smooth Scroll",
        defaultValue: true,
    },
    preview: {
        type: ControlType.Number,
        title: "Canvas Preview",
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: d.preview,
        description: "Which moment of the story the Framer canvas shows.",
    },
    hubLabel: {
        type: ControlType.String,
        title: "Hub Name",
        defaultValue: d.hubLabel,
    },
    ghostCount: {
        type: ControlType.Number,
        title: "Faint Icons",
        min: 0,
        max: 90,
        step: 1,
        defaultValue: d.ghostCount,
        description: "Extra icons drifting around the hub.",
    },
    ghostOpacity: {
        type: ControlType.Number,
        title: "Faint Opacity",
        min: 0,
        max: 0.6,
        step: 0.01,
        defaultValue: d.ghostOpacity,
    },
    sources: {
        type: ControlType.Array,
        title: "Sources",
        maxCount: 8,
        defaultValue: d.sources,
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Title" },
                icon: {
                    type: ControlType.Enum,
                    title: "Icon",
                    options: ["erp", "doc", "box", "people", "chart", "inbox"],
                },
            },
        },
    },
    entities: {
        type: ControlType.Array,
        title: "Around Hub",
        maxCount: 8,
        defaultValue: d.entities,
        control: {
            type: ControlType.Object,
            controls: {
                name: { type: ControlType.String, title: "Name" },
                icon: {
                    type: ControlType.Enum,
                    title: "Icon",
                    options: [
                        "supplier",
                        "item",
                        "contract",
                        "price",
                        "plant",
                        "policy",
                        "person",
                        "index",
                    ],
                },
            },
        },
    },
    insights: {
        type: ControlType.Array,
        title: "Insights",
        maxCount: 6,
        defaultValue: d.insights,
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Title" },
                body: {
                    type: ControlType.String,
                    title: "Caption",
                    displayTextArea: true,
                },
                sources: { type: ControlType.String, title: "Source Nos" },
                links: { type: ControlType.String, title: "Links" },
            },
        },
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        optional: true,
    },
    card: { type: ControlType.Color, title: "Card", defaultValue: d.card },
    cardEdge: {
        type: ControlType.Color,
        title: "Card Edge",
        defaultValue: d.cardEdge,
    },
    ink: { type: ControlType.Color, title: "Text", defaultValue: d.ink },
    muted: { type: ControlType.Color, title: "Muted", defaultValue: d.muted },
    line: { type: ControlType.Color, title: "Lines", defaultValue: d.line },
    globe: { type: ControlType.Color, title: "Globe", defaultValue: d.globe },
    orange: {
        type: ControlType.Color,
        title: "Orange",
        defaultValue: d.orange,
    },
    sansFont: {
        type: ControlType.String,
        title: "Font",
        defaultValue: d.sansFont,
    },
    monoFont: {
        type: ControlType.String,
        title: "Mono Font",
        defaultValue: d.monoFont,
    },
})
