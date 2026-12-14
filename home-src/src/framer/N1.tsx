// Aerchain · An agent runs each step of the sourcing cycle
// Six agent cards around a light field. The queue in the middle shows the work moving:
// done items stack up, and the one that needs a person comes forward.
// Type follows the Aerchain system: Newsreader for the headline, Special Gothic for reading,
// Geist Mono for labels.
// Intro (desktop): on scroll, each card fills with 2:1 parallel lines while six edge-on blades
// spiral in, turn face-on into a ring of agent icons, then fly to their cards as the grid appears. Paste into Framer: Assets > Code > + (new file), name it AgentGrid.

import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import {
    motion,
    useScroll,
    useSpring,
    useTransform,
    useMotionValue,
    useMotionValueEvent,
    animate,
    MotionValue,
} from "framer-motion"

type Glyph = "intake" | "sourcing" | "bid" | "negotiation" | "auction" | "award"
type Img = { src?: string; srcSet?: string; alt?: string }
type Agent = {
    name: string
    line: string
    glyph?: Glyph
    icon?: Img
    ref: string
    title: string
    detail: string
    asks: boolean
    decision: string
    done: string
}

type Props = {
    heading: string
    headingSize: number
    headingSizeMobile: number
    subhead: string
    buttonLabel: string
    buttonLink: string
    agents: Agent[]
    interval: number
    gridHeight: number
    breakpoint: number
    radius: number
    theme: "Dark" | "Light"
    intro: boolean
    introDuration: number
    introTrigger: "Scroll" | "Time"
    introLength: number
    traceOpacity: number
    titleTrace: boolean
    titleTraceTime: number
    titleTraceLine: number
    navOffset: number
    loadFonts: boolean
    serifFont: string
    sansFont: string
    monoFont: string
    dPage: string
    dCard: string
    dCardOpen: string
    dInk: string
    dInkMuted: string
    dOrange: string
    dQueue: string
    dQueueInk: string
    dQueueMuted: string
    dFieldBg: string
    dFieldLine: string
    dFieldBeam: string
    style?: React.CSSProperties
}

// Light theme palette. Dark uses the colour controls; Light uses these, tuned so thin type stays crisp.
// Steel scale (Aerchain neutrals). Orange stays as the one accent.
const STEEL = {
    50: "#F7F9FB",
    150: "#ECEFF3",
    250: "#E1E6EB",
    350: "#D4D9DF",
    450: "#C5CBD2",
    550: "#B5BBC2",
    650: "#A3AAB0",
    750: "#91979E",
    850: "#7E858B",
    950: "#6C7277",
    1050: "#5B6065",
    1150: "#4A4F53",
    1250: "#3A3E42",
    1350: "#2B2E31",
    1450: "#191B1D",
    1550: "#08090A",
}
const LIGHT = {
    dPage: STEEL[50],
    dCard: STEEL[150],
    dCardOpen: "#FFFFFF",
    dInk: STEEL[1550],
    dInkMuted: STEEL[950],
    dOrange: "#F2551A",
    dQueue: "#FFFFFF",
    dQueueInk: STEEL[1550],
    dQueueMuted: STEEL[950],
    dFieldBg: STEEL[250],
    dFieldLine: STEEL[750],
    dFieldBeam: "#FF6A2A",
}

const FONTS_URL =
    "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..800&family=Special+Gothic:wght@400..700&family=Geist+Mono:wght@400;500&display=swap"

/* ---------- Pixel glyphs (lines on a 3px grid, 2px on, 1px off) ---------- */

const GLYPHS: Record<Glyph, string[]> = {
    intake: [
        "....##....",
        "....##....",
        "....##....",
        "....##....",
        "..######..",
        ".########.",
        "###.##.###",
        ".########.",
    ],
    sourcing: [
        "##########",
        "##########",
        "##########",
        "...#######",
        "...#######",
        "...#######",
        "..........",
        "....##.##.",
    ],
    bid: [
        "...####...",
        "..##..##..",
        ".##....##.",
        ".##....##.",
        "..##..##..",
        "...####...",
        ".....##...",
        "......##..",
    ],
    negotiation: [
        "..######..",
        "..######..",
        "..######..",
        "..######..",
        "..######..",
        "..######..",
        ".....###..",
        ".....###..",
    ],
    auction: [
        "....#.....",
        "...###....",
        "..#####...",
        "..######..",
        "..##.####.",
        "#.#....##.",
        "##.....###",
        "####....#.",
    ],
    award: [
        ".##....##.",
        "..##..##..",
        "...#..#...",
        "..######..",
        ".########.",
        ".########.",
        "..######..",
        "...####...",
    ],
}
const GLYPH_ORDER: Glyph[] = [
    "intake",
    "sourcing",
    "bid",
    "negotiation",
    "auction",
    "award",
]

function PixelGlyph({
    name,
    size,
    color,
    wipe,
}: {
    name: Glyph
    size: number
    color: string
    wipe: boolean
}) {
    const rows = GLYPHS[name] || GLYPHS.intake
    const cols = rows[0].length
    const w = cols * 3
    const h = rows.length * 3 - 1
    const rects: React.ReactNode[] = []
    rows.forEach((row, g) => {
        let start = -1
        for (let m = 0; m <= cols; m++) {
            const on = row[m] === "#"
            if (on && start < 0) start = m
            if (!on && start >= 0) {
                rects.push(
                    <rect
                        key={`${g}-${m}`}
                        x={start * 3}
                        y={g * 3}
                        width={(m - start) * 3}
                        height={2}
                        style={
                            wipe
                                ? {
                                      transformBox: "fill-box",
                                      transformOrigin: "left center",
                                      animation: `agWipe 420ms cubic-bezier(0.16,1,0.3,1) ${g * 0.04}s both`,
                                  }
                                : undefined
                        }
                    />
                )
                start = -1
            }
        }
    })
    return (
        <svg
            width={size}
            height={(size * h) / w}
            viewBox={`0 0 ${w} ${h}`}
            shapeRendering="crispEdges"
            aria-hidden
            style={{
                display: "block",
                fill: color,
                transition: "fill 200ms steps(2)",
            }}
        >
            {rects}
        </svg>
    )
}

/* ---------- Intro: blades that spiral in and become icons ---------- */

type Geo = {
    w: number
    h: number
    cx: number
    cy: number
    rx0?: number
    ry0?: number
    targets: { x: number; y: number }[]
}
// Apple-style curves. Settle: long, soft deceleration (things arriving).
// Glide: symmetric ease-in-out (things travelling between two places).
function bezier(x1: number, y1: number, x2: number, y2: number) {
    const cx = 3 * x1,
        bx = 3 * (x2 - x1) - cx,
        ax = 1 - cx - bx
    const cy = 3 * y1,
        by = 3 * (y2 - y1) - cy,
        ay = 1 - cy - by
    const sx = (t: number) => ((ax * t + bx) * t + cx) * t
    const sy = (t: number) => ((ay * t + by) * t + cy) * t
    const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx
    return (x: number) => {
        if (x <= 0) return 0
        if (x >= 1) return 1
        let t = x
        for (let k = 0; k < 6; k++) {
            const d = dx(t)
            if (Math.abs(d) < 1e-6) break
            t -= (sx(t) - x) / d
        }
        t = Math.max(0, Math.min(1, t))
        return sy(t)
    }
}
const SETTLE = bezier(0.16, 1, 0.3, 1)
const GLIDE = bezier(0.65, 0, 0.35, 1)
// slow start, long unhurried finish: how the outlines draw
const LINE_EASE = bezier(0.42, 0, 0.18, 1)
const SOFT = bezier(0.25, 0.1, 0.25, 1)
// Tame-style spin: slow to start, long glide out (their ring uses cubic-bezier(0.2, 0, 0.2, 1))
const SPIN = bezier(0.2, 0, 0.2, 1)
const AG_clamp = (x: number) => Math.max(0, Math.min(1, x))
const AG_seg = (p: number, a: number, b: number) => AG_clamp((p - a) / (b - a))
const AG_mix = (a: number, b: number, k: number) => a + (b - a) * k
const AG_wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180
// Overlapping beats, so one motion hands into the next with no stops:
// spin in 0–.62 · turn face-on .42–.72 · fly to place .66–.92 (staggered) · hand over .93–.985
const AG_FLY0 = 0.66,
    AG_FLY1 = 0.88,
    AG_HAND0 = 0.93,
    AG_HAND1 = 0.985

function AG_state(
    p: number,
    i: number,
    n: number,
    g: Geo,
    R1max: number,
    pre = 1
) {
    const theta = (i / n) * 360 - 90
    // Start inside the section so nothing gets cut at its edges
    const RX0 = g.rx0 ?? g.w / 2 - 110
    const RY0 = g.ry0 ?? g.h / 2 - 50
    const R1 = Math.min(
        g.w * (n > 3 ? 0.3 : 0.14),
        g.h * (n > 3 ? 0.36 : 0.15),
        R1max
    )
    const u = SPIN(AG_seg(p, 0, 0.62))
    const v = GLIDE(AG_seg(p, 0.42, 0.72))
    const st = (n > 1 ? i / (n - 1) : 0) * 0.04
    const w = GLIDE(AG_seg(p, AG_FLY0 + st, AG_FLY1 + st))
    // "pre" runs 0 → 1 while the grid scrolls into view, so the blades are already
    // turning before the section pins; it hands over seamlessly to the pinned spin
    const ang = theta - (1 - u) * 100 - (1 - pre) * 40 // one calm sweep, well under a full turn
    const rX = AG_mix(Math.max(RX0, R1), R1, u),
        rY = AG_mix(Math.max(RY0, R1), R1, u)
    const rad = (ang * Math.PI) / 180
    const rx = g.cx + rX * Math.cos(rad),
        ry = g.cy + rY * Math.sin(rad)
    const tg = g.targets[i] || { x: rx, y: ry }
    const arc = Math.sin(Math.PI * w) // lift through the middle of the flight
    return {
        x: AG_mix(rx, tg.x, w),
        y: AG_mix(ry, tg.y, w) - arc * 36,
        rotZ: AG_mix(AG_wrap(ang + 90 + (1 - u) * 20 + (1 - pre) * 10), 0, v),
        rotY: AG_mix(AG_mix(84, 64, u), 0, v),
        scale: AG_mix(1.7, 1, u) * (1 + arc * 0.06),
        opacity:
            SOFT(AG_seg(p, 0, 0.22)) *
            (1 - SOFT(AG_seg(p, AG_HAND0, AG_HAND1))),
        blur: 4 * (1 - SOFT(AG_seg(p, 0, 0.45))),
        tile: 1 - SOFT(AG_seg(p, AG_FLY0 + st + 0.06, AG_FLY1 + st)),
    }
}

const bladeState = (p: number, i: number, n: number, g: Geo, pre = 1) =>
    AG_state(p, i, n, g, 190, pre)

function Blade(p: {
    edge?: string
    i: number
    n: number
    prog: MotionValue<number>
    pre: MotionValue<number>
    geo: React.MutableRefObject<Geo>
    glyph: Glyph
    icon?: Img
    tile: string
    ink: string
    size: number
}) {
    const both = [p.prog, p.pre] as any
    const st = (v: number, e: number) =>
        bladeState(v, p.i, p.n, p.geo.current, e)
    const transform = useTransform(both, ([v, e]: number[]) => {
        const b = st(v, e)
        return `translate3d(${b.x - p.size / 2}px, ${b.y - p.size / 2}px, 0) rotateZ(${b.rotZ}deg) rotateY(${b.rotY}deg) scale(${b.scale})`
    })
    // fade in as the grid scrolls into view, not only once the section pins
    const opacity = useTransform(both, ([v, e]: number[]) => {
        const b = st(v, e)
        const handOff = 1 - SOFT(AG_seg(v, AG_HAND0, AG_HAND1))
        return Math.max(b.opacity, SOFT(AG_seg(e, 0.05, 0.5)) * handOff)
    })
    const filter = useTransform(
        both,
        ([v, e]: number[]) => `blur(${st(v, e).blur.toFixed(2)}px)`
    )
    const bg = useTransform(both, ([v, e]: number[]) => st(v, e).tile)
    return (
        <motion.div
            aria-hidden
            style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: p.size,
                height: p.size,
                transform,
                opacity,
                filter,
                transformStyle: "preserve-3d",
                willChange: "transform",
            }}
        >
            <motion.div
                style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: p.size * 0.26,
                    background: p.tile,
                    boxShadow:
                        p.edge ||
                        "0 0 0 1px rgba(255,255,255,0.08) inset, 0 20px 40px -18px rgba(0,0,0,0.7)",
                    opacity: bg,
                }}
            />
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {p.icon?.src ? (
                    <span
                        style={{
                            width: 44,
                            height: 44,
                            background: p.ink,
                            WebkitMaskImage: `url("${p.icon.src}")`,
                            maskImage: `url("${p.icon.src}")`,
                            WebkitMaskSize: "contain",
                            maskSize: "contain",
                            WebkitMaskRepeat: "no-repeat",
                            maskRepeat: "no-repeat",
                            WebkitMaskPosition: "center",
                            maskPosition: "center",
                        }}
                    />
                ) : (
                    <PixelGlyph
                        name={p.glyph}
                        size={44}
                        color={p.ink}
                        wipe={false}
                    />
                )}
            </div>
        </motion.div>
    )
}

/* ---------- Intro: each card fills with parallel lines while the blades spin ---------- */
// Lines on the brand 2:1 rhythm (8px line, 4px gap). Every line is an agent's trace: a small
// square agent runs along it with its own random start and pace, leaving the line behind,
// like the hero's agent field. Now and then one is orange. No feathering, no fade.
function Outline(p: {
    prog: MotionValue<number>
    enter: MotionValue<number>
    k: number
    radius: number
    hatch: string
    agent: string
    accent: string
    bg: string
    opacity: number
}) {
    const LW = 8,
        GAP = 4,
        PER = LW + GAP
    const a = p.k * 0.045
    const fill = useTransform(p.enter, (c) => AG_seg(c, a, a + 0.78))
    const boxRef = useRef<HTMLDivElement>(null)
    const cvRef = useRef<HTMLCanvasElement>(null)
    const draw = useRef<(f: number) => void>(() => {})
    useEffect(() => {
        const box = boxRef.current,
            cv = cvRef.current
        if (!box || !cv) return
        const ctx = cv.getContext("2d")!
        let W = 0,
            H = 0,
            rows: { s: number; d: number; hot: boolean }[] = []
        // seeded per card, so the pattern is the same every visit and scrubs back exactly
        let seed = 9973 * (p.k * 2 + 3)
        const rnd = () =>
            ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
        const size = () => {
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            W = box.offsetWidth
            H = box.offsetHeight
            cv.width = Math.max(1, Math.round(W * dpr))
            cv.height = Math.max(1, Math.round(H * dpr))
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            const n = Math.ceil(H / PER)
            while (rows.length < n) {
                const d = 0.22 + rnd() * 0.38 // how long this agent takes to cross
                rows.push({ s: rnd() * (1 - d), d, hot: rnd() < 0.12 }) // when it starts; a few are orange
            }
            draw.current(fill.get())
        }
        draw.current = (f: number) => {
            ctx.clearRect(0, 0, W, H)
            const n = Math.ceil(H / PER)
            const heads: { x: number; y: number; hot: boolean }[] = []
            ctx.fillStyle = p.hatch
            for (let r = 0; r < n; r++) {
                const q = rows[r]
                const t = LINE_EASE(AG_clamp((f - q.s) / q.d))
                if (t <= 0) continue
                const x = Math.round((t * (W + LW)) / 4) * 4 // the agent's front, on a 4px grid
                const w = Math.min(W, x - LW)
                if (w > 0) ctx.fillRect(0, r * PER, w, LW)
                if (t < 1) heads.push({ x: x - LW, y: r * PER, hot: q.hot })
            }
            // the agents: small outlined squares riding the front of each line
            ctx.lineWidth = 1.5
            heads.forEach((h) => {
                ctx.fillStyle = p.bg
                ctx.fillRect(h.x, h.y, LW, LW)
                ctx.strokeStyle = h.hot ? p.accent : p.agent
                ctx.strokeRect(h.x + 0.75, h.y + 0.75, LW - 1.5, LW - 1.5)
            })
        }
        size()
        const ro = new ResizeObserver(size)
        ro.observe(box)
        return () => ro.disconnect()
    }, [p.hatch, p.k])
    useMotionValueEvent(fill, "change", (f) => draw.current(f))
    return (
        <div
            ref={boxRef}
            aria-hidden
            style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                zIndex: 2,
                borderRadius: p.radius,
                overflow: "hidden",
                opacity: p.opacity,
            }}
        >
            <canvas
                ref={cvRef}
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    display: "block",
                }}
            />
        </div>
    )
}

/* ---------- Light field (WebGL) ---------- */

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_dpr;
uniform vec3 u_bg;
uniform vec3 u_line;
uniform vec3 u_beam;
uniform float u_int;
uniform float u_lineW;
uniform float u_gapW;
uniform float u_light;

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }

void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 uv = px / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 q = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  float period = (u_lineW + u_gapW) * u_dpr;
  float yy = px.y - u_time * 4.0 * u_dpr;
  float y = mod(yy, period);
  float row = floor(yy / period);
  float lw = u_lineW * u_dpr;
  float line = smoothstep(0.0, 1.0, y) * (1.0 - smoothstep(lw - 1.0, lw, y));

  float t = u_time;
  float ang = -0.62 + 0.10 * sin(t * 0.09);
  vec2 dir = vec2(cos(ang), sin(ang));
  vec2 nrm = vec2(-dir.y, dir.x);
  float off = 0.14 * sin(t * 0.12) + 0.05 * sin(t * 0.21 + 1.7);
  float d = dot(q, nrm) - off;
  float along = dot(q, dir);
  float core = exp(-pow(d / 0.07, 2.0));
  float glow = exp(-pow(d / 0.30, 2.0));
  float fade = smoothstep(-1.1, -0.2, along) * (1.0 - smoothstep(0.55, 1.25, along));
  float breathe = 0.85 + 0.15 * sin(t * 0.3);
  float beam = (0.65 * core + 0.35 * glow) * fade * breathe * u_int;

  float d2 = dot(q, vec2(-nrm.y, nrm.x)) + 0.45 + 0.06 * sin(t * 0.09);
  float side = exp(-pow(d2 / 0.45, 2.0)) * 0.18 * u_int;

  vec3 lit = mix(u_line, u_beam, smoothstep(0.35, 1.0, core * fade));
  float wave = 0.8 + 0.2 * sin(row * 0.22 - t * 0.55);
  float lineLight = (0.03 + beam * 0.24 + side * 0.12) * wave * mix(1.0, 1.7, u_light);
  vec3 col = u_bg;
  col = mix(col, lit, clamp(line * lineLight, 0.0, 1.0));
  col = mix(col, u_beam, clamp(core * fade * u_int * mix(0.025, 0.06, u_light), 0.0, 1.0));

  float v = smoothstep(1.25, 0.35, length(q * vec2(0.9, 1.15)));
  col *= mix(mix(0.55, 0.93, u_light), 1.0, v);
  col += (hash(px + fract(t)) - 0.5) * 0.012;

  gl_FragColor = vec4(col, 1.0);
}`
const VERT = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }"

function rgb01(c: string): [number, number, number] {
    const m = /^#?([0-9a-f]{6})$/i.exec((c || "").trim())
    if (!m) {
        const r = /rgba?\(([^)]+)\)/i.exec(c || "")
        if (r) {
            const [a, b, d] = r[1].split(",").map((x) => parseFloat(x))
            return [a / 255, b / 255, d / 255]
        }
        return [0.05, 0.05, 0.05]
    }
    const n = parseInt(m[1], 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

function LightField(p: {
    bg: string
    line: string
    beam: string
    running: boolean
    speed: number
}) {
    const ref = useRef<HTMLCanvasElement>(null)
    const [ok, setOk] = useState(true)
    const live = useRef(p)
    live.current = p

    useEffect(() => {
        const cv = ref.current
        if (!cv) return
        const gl = (cv.getContext("webgl", {
            antialias: false,
            premultipliedAlpha: false,
        }) ||
            cv.getContext("experimental-webgl")) as WebGLRenderingContext | null
        if (!gl) return setOk(false)
        const sh = (type: number, src: string) => {
            const s = gl.createShader(type)!
            gl.shaderSource(s, src)
            gl.compileShader(s)
            return s
        }
        const prog = gl.createProgram()!
        gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
        gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
        gl.linkProgram(prog)
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setOk(false)
        gl.useProgram(prog)
        const buf = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 3, -1, -1, 3]),
            gl.STATIC_DRAW
        )
        const loc = gl.getAttribLocation(prog, "a")
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
        const u = (n: string) => gl.getUniformLocation(prog, n)
        const U = {
            res: u("u_res"),
            time: u("u_time"),
            dpr: u("u_dpr"),
            bg: u("u_bg"),
            line: u("u_line"),
            beam: u("u_beam"),
            int: u("u_int"),
            lw: u("u_lineW"),
            gw: u("u_gapW"),
            light: u("u_light"),
        }
        const dpr = Math.min(1.5, window.devicePixelRatio || 1)
        let raf = 0,
            time = 8,
            last = performance.now()
        const frame = (now: number) => {
            const s = live.current
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            if (s.running) time += dt * s.speed
            const W = Math.max(1, Math.round(cv.clientWidth * dpr)),
                H = Math.max(1, Math.round(cv.clientHeight * dpr))
            if (cv.width !== W || cv.height !== H)
                ((cv.width = W), (cv.height = H))
            gl.viewport(0, 0, W, H)
            gl.uniform2f(U.res, W, H)
            gl.uniform1f(U.time, time)
            gl.uniform1f(U.dpr, dpr)
            const bg = rgb01(s.bg)
            gl.uniform3fv(U.bg, bg)
            gl.uniform3fv(U.line, rgb01(s.line))
            gl.uniform3fv(U.beam, rgb01(s.beam))
            gl.uniform1f(U.int, 1)
            gl.uniform1f(U.lw, 6)
            gl.uniform1f(U.gw, 3)
            gl.uniform1f(
                U.light,
                0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2] > 0.5 ? 1 : 0
            )
            gl.drawArrays(gl.TRIANGLES, 0, 3)
            raf = requestAnimationFrame(frame)
        }
        raf = requestAnimationFrame(frame)
        return () => cancelAnimationFrame(raf)
    }, [])

    return ok ? (
        <canvas
            ref={ref}
            style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                display: "block",
            }}
        />
    ) : (
        <div
            style={{
                position: "absolute",
                inset: 0,
                background: `repeating-linear-gradient(to bottom, rgba(255,255,255,0.04) 0 6px, transparent 6px 9px), radial-gradient(60% 50% at 45% 55%, rgba(255,90,31,0.12), transparent 70%), ${p.bg}`,
            }}
        />
    )
}

/* ---------- Headline: each line is written out by an agent ---------- */
// The same idea as the card traces: a small square agent runs along every line of the
// headline and the words appear behind it. Each line has its own start and pace, one
// agent is orange. Plays once when the headline comes into view.
function TraceLine(p: {
    prog: MotionValue<number>
    line: { top: number; left: number; width: number; height: number }
    s: number
    d: number
    hot: boolean
    bg: string
    agent: string
    accent: string
    sq: number
    traceOpacity: number
}) {
    const t = useTransform(p.prog, (v) => LINE_EASE(AG_clamp((v - p.s) / p.d)))
    const L = p.line
    // the agent's front, on a 4px grid so it steps crisply
    const x = useTransform(
        t,
        (k) => Math.round((k * (L.width + p.sq * 2)) / 4) * 4
    )
    const coverX = useTransform(x, (v) => L.left + v - p.sq)
    const coverW = useTransform(x, (v) => Math.max(0, L.width + 8 - v + p.sq))
    const agentX = useTransform(x, (v) => L.left + v - p.sq * 2)
    const agentOn = useTransform(t, (k) => (k > 0 && k < 1 ? 1 : 0))
    // the trace: one solid stroke under the line, drawn by the agent. Once the line is written
    // the stroke wipes itself away from the left, crisply on the 4px grid (no fade)
    const gone = useTransform(
        p.prog,
        (v) =>
            Math.round(
                (LINE_EASE(AG_clamp((v - p.s - p.d - 0.04) / 0.22)) * L.width) /
                    4
            ) * 4
    )
    const traceLeft = useTransform(gone, (g) => L.left + g)
    const traceW = useTransform([x, gone] as any, ([v, g]: number[]) =>
        Math.max(0, Math.min(L.width, v - p.sq * 2) - g)
    )
    // as tall as the type, on the 2:1 rhythm (4px line, 2px gap), sitting behind the words
    const band = Math.round((L.height * 0.84) / 6) * 6 - 2
    const bandTop = L.top + (L.height - band) / 2 + L.height * 0.04
    return (
        <>
            {p.traceOpacity > 0 && (
                <motion.span
                    aria-hidden
                    style={{
                        position: "absolute",
                        top: bandTop,
                        left: traceLeft,
                        width: traceW,
                        height: band,
                        zIndex: -1,
                        opacity: p.traceOpacity,
                        backgroundImage: `repeating-linear-gradient(to bottom, ${p.agent} 0 4px, transparent 4px 6px)`,
                        pointerEvents: "none",
                    }}
                />
            )}
            <motion.span
                aria-hidden
                style={{
                    position: "absolute",
                    top: L.top - 2,
                    height: L.height + 4,
                    left: coverX,
                    width: coverW,
                    background: p.bg,
                    pointerEvents: "none",
                }}
            />
            <motion.span
                aria-hidden
                style={{
                    position: "absolute",
                    top: L.top + L.height * 0.54 - p.sq / 2,
                    left: agentX,
                    width: p.sq,
                    height: p.sq,
                    boxSizing: "border-box",
                    border: `1.5px solid ${p.hot ? p.accent : p.agent}`,
                    background: p.bg,
                    opacity: agentOn,
                    pointerEvents: "none",
                }}
            />
        </>
    )
}

function AgentTitle(p: {
    text: string
    style: React.CSSProperties
    bg: string
    agent: string
    accent: string
    on: boolean
    duration: number
    traceOpacity: number
}) {
    const ref = useRef<HTMLHeadingElement>(null)
    const [lines, setLines] = useState<
        { top: number; left: number; width: number; height: number }[]
    >([])
    const prog = useMotionValue(p.on ? 0 : 1.3)
    const played = useRef(false)
    // find the visual lines from the word positions (they change with width and font)
    useEffect(() => {
        const h = ref.current
        if (!h) return
        const measure = () => {
            const rows: {
                top: number
                left: number
                right: number
                height: number
            }[] = []
            h.querySelectorAll<HTMLElement>("[data-w]").forEach((w) => {
                const top = w.offsetTop,
                    l = w.offsetLeft,
                    r = l + w.offsetWidth,
                    ht = w.offsetHeight
                const row = rows.find((q) => Math.abs(q.top - top) < ht * 0.5)
                if (row) {
                    row.left = Math.min(row.left, l)
                    row.right = Math.max(row.right, r)
                } else rows.push({ top, left: l, right: r, height: ht })
            })
            setLines(
                rows.map((q) => ({
                    top: q.top,
                    left: q.left,
                    width: q.right - q.left,
                    height: q.height,
                }))
            )
        }
        measure()
        const ro =
            typeof ResizeObserver !== "undefined"
                ? new ResizeObserver(measure)
                : null
        ro?.observe(h)
        ;(document as any).fonts?.ready?.then(measure)
        return () => ro?.disconnect()
    }, [p.text])
    // play once when most of the headline is on screen
    useEffect(() => {
        const h = ref.current
        if (!p.on) {
            prog.set(1.3)
            return
        }
        if (!h || typeof IntersectionObserver === "undefined") {
            prog.set(1.3)
            return
        }
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting && !played.current) {
                    played.current = true
                    // 0 → 1 writes the lines; the extra .3 lets each stroke wipe away after
                    animate(prog, 1.3, {
                        duration: p.duration * 1.3,
                        ease: "linear",
                    })
                }
            },
            { threshold: 0.6 }
        )
        io.observe(h)
        return () => io.disconnect()
    }, [p.on, p.duration])
    // each line's start and pace, seeded so it plays the same every time
    const plan = React.useMemo(() => {
        let seed = 4271
        const rnd = () =>
            ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
        const hot = Math.floor(rnd() * Math.max(1, lines.length))
        return lines.map((_, i) => {
            const d = 0.55 + rnd() * 0.3
            return {
                s: Math.min(1 - d, i * 0.12 + rnd() * 0.12),
                d,
                hot: i === hot,
            }
        })
    }, [lines.length])
    const sq = Math.max(
        8,
        Math.round(((p.style.fontSize as number) || 48) * 0.2)
    )
    return (
        <h2
            ref={ref}
            style={{ ...p.style, position: "relative", isolation: "isolate" }}
        >
            {p.text.split(/(\s+)/).map((w, i) =>
                /^\s+$/.test(w) ? (
                    w
                ) : (
                    <span key={i} data-w="" style={{ display: "inline-block" }}>
                        {w}
                    </span>
                )
            )}
            {p.on &&
                lines.map((L, i) => (
                    <TraceLine
                        key={i}
                        prog={prog}
                        line={L}
                        s={plan[i]?.s ?? 0}
                        d={plan[i]?.d ?? 1}
                        hot={!!plan[i]?.hot}
                        bg={p.bg}
                        agent={p.agent}
                        accent={p.accent}
                        sq={sq}
                        traceOpacity={p.traceOpacity}
                    />
                ))}
        </h2>
    )
}

/* ---------- Component ---------- */

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1200
 */
export default function AgentGrid(props: Props) {
    // Framer can pass undefined for props added after placement; fall back to defaults
    const t = { ...AgentGrid.defaultProps } as Props
    for (const k in props)
        if ((props as any)[k] !== undefined && (props as any)[k] !== null)
            (t as any)[k] = (props as any)[k]
    const light = t.theme === "Light"
    if (light) Object.assign(t, LIGHT)
    // Colours that differ by theme but are not controls
    const X = light
        ? {
              runTrack: "rgba(8,9,10,0.07)",
              queueBack: "rgba(247,249,251,0.78)",
              queueEdge:
                  "0 0 0 1px rgba(25,27,29,0.07), 0 1px 2px rgba(25,27,29,0.05), 0 24px 48px -20px rgba(25,27,29,0.2)",
              chipOff: "rgba(25,27,29,0.06)",
              rule: "rgba(25,27,29,0.08)",
              bladeEdge:
                  "0 0 0 1px rgba(10,10,10,0.06), 0 1px 2px rgba(10,10,10,0.04), 0 24px 48px -22px rgba(10,10,10,0.22)",
              cardEdge: "0 0 0 1px rgba(25,27,29,0.06) inset",
              cardOnEdge:
                  "0 0 0 1px rgba(10,10,10,0.07), 0 1px 2px rgba(10,10,10,0.04), 0 18px 40px -24px rgba(10,10,10,0.16)",
              serifW: 280,
              smoothing: "auto",
              outline: "rgba(58,62,66,0.38)",
              hatch: "rgba(58,62,66,0.12)",
              agent: "rgba(58,62,66,0.55)",
          }
        : {
              runTrack: "rgba(247,249,251,0.1)",
              queueBack: "rgba(236,239,243,0.82)",
              queueEdge:
                  "0 0 0 1px rgba(255,255,255,0.35) inset, 0 18px 40px -16px rgba(0,0,0,0.6)",
              chipOff: "rgba(25,27,29,0.06)",
              rule: "rgba(25,27,29,0.08)",
              bladeEdge:
                  "0 0 0 1px rgba(255,255,255,0.08) inset, 0 20px 40px -18px rgba(0,0,0,0.7)",
              cardEdge: "none",
              cardOnEdge: "none",
              serifW: 250,
              smoothing: "antialiased",
              outline: "rgba(197,203,210,0.42)",
              hatch: "rgba(197,203,210,0.11)",
              agent: "rgba(197,203,210,0.7)",
          }
    const D = AgentGrid.defaultProps.agents
    const agents = (t.agents?.length ? t.agents.slice(0, 6) : D).map(
        (a, i) => ({ ...D[i % D.length], ...a })
    ) as Agent[]
    const n = agents.length
    const isCanvas = RenderTarget.current() === RenderTarget.canvas

    const rootRef = useRef<HTMLDivElement>(null)
    const [width, setWidth] = useState(1200)
    const [active, setActive] = useState(0)
    const [hover, setHover] = useState(false)
    const [inView, setInView] = useState(isCanvas)
    const narrow = width < t.breakpoint
    const reduced =
        typeof window !== "undefined" &&
        !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

    useEffect(() => {
        if (!t.loadFonts || typeof document === "undefined") return
        if (document.querySelector("link[data-aerchain-fonts]")) return
        const l = document.createElement("link")
        l.rel = "stylesheet"
        l.href = FONTS_URL
        l.setAttribute("data-aerchain-fonts", "")
        document.head.appendChild(l)
    }, [t.loadFonts])

    useEffect(() => {
        const el = rootRef.current
        if (!el) return
        const m = () => setWidth(el.offsetWidth)
        m()
        if (typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver(m)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    useEffect(() => {
        if (isCanvas) return
        const el = rootRef.current
        if (!el || typeof IntersectionObserver === "undefined")
            return setInView(true)
        const io = new IntersectionObserver(
            ([e]) => setInView(e.isIntersecting),
            { threshold: 0.25 }
        )
        io.observe(el)
        return () => io.disconnect()
    }, [isCanvas])

    // ---------- intro ----------
    const intro = t.intro && !narrow && !isCanvas && !reduced
    const stageRef = useRef<HTMLDivElement>(null)
    const geo = useRef<Geo>({ w: 1200, h: 560, cx: 600, cy: 280, targets: [] })
    // Plays once, on time (not scrubbed by scroll), when the section comes into view.
    // Time-based motion is what makes it feel silky: every frame lands on the curve.
    // Scroll: the section pins and the intro follows your scroll, smoothed by a soft spring.
    // Time: plays once on its own when the grid comes into view.
    const scrollIntro = intro && t.introTrigger !== "Time"
    const trackRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: trackRef,
        offset: [`start ${t.navOffset}px`, "end end"],
    })
    const smooth = useSpring(scrollYProgress, {
        stiffness: 90,
        damping: 26,
        mass: 0.5,
        restDelta: 0.0001,
    })
    const timed = useMotionValue(intro ? 0 : 1)
    const modeRef = useRef(scrollIntro)
    modeRef.current = scrollIntro
    const prog = useTransform([smooth, timed] as any, ([a, b]: number[]) =>
        !intro ? 1 : modeRef.current ? a : b
    )
    const played = useRef(false)
    const run = useRef<{ stop: () => void } | null>(null)
    const [stageSeen, setStageSeen] = useState(false)
    useEffect(() => {
        // start when most of the grid is on screen, so the whole move is seen
        const el = stageRef.current
        if (!el || typeof IntersectionObserver === "undefined")
            return setStageSeen(true)
        const io = new IntersectionObserver(
            ([e]) => e.isIntersecting && setStageSeen(true),
            { threshold: 0.45 }
        )
        io.observe(el)
        return () => io.disconnect()
    }, [])
    useEffect(() => {
        if (!intro || scrollIntro) {
            timed.set(1)
            return
        }
        if (!stageSeen || played.current) return
        played.current = true
        timed.set(0)
        run.current = animate(timed, 1, {
            duration: t.introDuration,
            ease: "linear",
        })
    }, [intro, scrollIntro, stageSeen])
    useEffect(() => () => run.current?.stop(), [])
    // 0 → 1 while the grid scrolls up into view, before the section pins
    const { scrollYProgress: enterRaw } = useScroll({
        target: stageRef,
        offset: ["start end", "start 0.4"],
    })
    const enter = useSpring(enterRaw, {
        stiffness: 120,
        damping: 30,
        mass: 0.5,
        restDelta: 0.0001,
    })
    // Outline timeline: the first 40% plays while the grid rises into view, the rest
    // while the section is pinned, so the lines take the whole approach to form.
    // A soft spring on top gives the trailing, weighted feel of Apple's scroll pieces.
    const lineRaw = useTransform(
        [prog, enterRaw] as any,
        ([v, e]: number[]) => 0.4 * AG_clamp(e) + 0.6 * AG_seg(v, 0, 0.62)
    )
    // Blade spin before the pin: driven by the approach, then topped up by the first
    // bit of pinned scroll, so the motion never stops between the two
    const preRaw = useTransform([prog, enterRaw] as any, ([v, e]: number[]) =>
        AG_clamp(0.8 * AG_clamp(e) + 0.2 * AG_seg(v, 0, 0.12))
    )
    const pre = useSpring(preRaw, {
        stiffness: 70,
        damping: 22,
        mass: 0.8,
        restDelta: 0.0001,
    })
    const lineT = useSpring(lineRaw, {
        stiffness: 45,
        damping: 20,
        mass: 1,
        restDelta: 0.0001,
    })
    const cardIn = useTransform(prog, [0.68, 0.9], [0, 1], { ease: SOFT })
    const cardY = useTransform(prog, [0.68, 0.94], [18, 0], { ease: SETTLE })
    const cardScale = useTransform(prog, [0.68, 0.94], [0.985, 1], {
        ease: SETTLE,
    })
    const fieldIn = useTransform(prog, [0.62, 0.9], [0, 1], { ease: SOFT })
    const iconIn = useTransform(prog, [AG_HAND0, AG_HAND1], [0, 1], {
        ease: SOFT,
    })
    // the queue cards only exist once the field starts to show, so nothing peeks early
    const [fieldShown, setFieldShown] = useState(!intro)
    useMotionValueEvent(fieldIn, "change", (v) => setFieldShown(v > 0.01))
    useEffect(() => {
        if (!intro) setFieldShown(true)
    }, [intro])
    const [landed, setLanded] = useState(!intro)
    useMotionValueEvent(prog, "change", (v) => setLanded(v >= 0.99))
    useEffect(() => {
        if (!intro) setLanded(true)
        else setLanded(prog.get() >= 0.99)
    }, [intro])

    // Where each card's icon sits, relative to the stage, so blades land exactly on it
    useEffect(() => {
        const st = stageRef.current
        if (!st || !intro) return
        const measure = () => {
            const sr = st.getBoundingClientRect()
            const targets: { x: number; y: number }[] = []
            st.querySelectorAll<HTMLElement>("[data-ag-icon]").forEach((el) => {
                const r = el.getBoundingClientRect()
                targets[Number(el.dataset.agIcon)] = {
                    x: r.left - sr.left + r.width / 2,
                    y: r.top - sr.top + r.height / 2,
                }
            })
            geo.current = {
                w: sr.width,
                h: sr.height,
                cx: sr.width / 2,
                cy: sr.height / 2,
                rx0: sr.width / 2 - 110,
                ry0: sr.height / 2 - 60,
                targets,
            }
        }
        measure()
        const ro =
            typeof ResizeObserver !== "undefined"
                ? new ResizeObserver(measure)
                : null
        ro?.observe(st)
        const f = (document as any).fonts
        f?.ready?.then(measure)
        window.addEventListener("resize", measure)
        return () => {
            ro?.disconnect()
            window.removeEventListener("resize", measure)
        }
    }, [intro, n, width])

    const playing = inView && !hover && !isCanvas && !reduced && landed
    useEffect(() => {
        if (!playing) return
        const id = window.setTimeout(
            () => setActive((a) => (a + 1) % n),
            t.interval * 1000
        )
        return () => clearTimeout(id)
    }, [active, playing, t.interval, n])

    // ---------- type (Aerchain system, tuned after lio.ai) ----------
    const serif = (
        size: number,
        color: string,
        x: React.CSSProperties = {}
    ): React.CSSProperties => ({
        fontFamily: t.serifFont,
        fontVariationSettings: "'opsz' 72",
        fontWeight: X.serifW,
        fontSize: size,
        lineHeight: 1.1,
        letterSpacing: "-0.01em",
        color,
        margin: 0,
        ...x,
    })
    const sans = (
        size: number,
        color: string,
        x: React.CSSProperties = {}
    ): React.CSSProperties => ({
        fontFamily: t.sansFont,
        fontWeight: 400,
        fontSize: size,
        lineHeight: 1.4,
        letterSpacing: "-0.03em",
        color,
        margin: 0,
        ...x,
    })
    const mono = (
        size: number,
        color: string,
        x: React.CSSProperties = {}
    ): React.CSSProperties => ({
        fontFamily: t.monoFont,
        fontWeight: 400,
        fontSize: size,
        lineHeight: 1.3,
        letterSpacing: "0.02em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        color,
        margin: 0,
        ...x,
    })
    const ease = "cubic-bezier(.2,.8,.2,1)"

    const Icon = ({ on, a, i }: { on: boolean; a: Agent; i: number }) => {
        const color = on ? t.dOrange : t.dInkMuted
        if (a.icon?.src)
            return (
                <span
                    style={{
                        width: 44,
                        height: 44,
                        background: color,
                        WebkitMaskImage: `url("${a.icon.src}")`,
                        maskImage: `url("${a.icon.src}")`,
                        WebkitMaskSize: "contain",
                        maskSize: "contain",
                        WebkitMaskRepeat: "no-repeat",
                        maskRepeat: "no-repeat",
                        WebkitMaskPosition: "center",
                        maskPosition: "center",
                    }}
                />
            )
        const g =
            a.glyph && GLYPHS[a.glyph]
                ? a.glyph
                : GLYPH_ORDER[i % GLYPH_ORDER.length]
        return (
            <PixelGlyph
                key={on ? `on-${active}` : "off"}
                name={g}
                size={44}
                color={color}
                wipe={on && !reduced && !isCanvas}
            />
        )
    }

    // ---------- agent card ----------
    const card = (a: Agent, i: number) => {
        const on = i === active
        return (
            <div
                key={i}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                onMouseEnter={() => {
                    setHover(true)
                    setActive(i)
                }}
                onMouseLeave={() => setHover(false)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                onKeyDown={(e) =>
                    (e.key === "Enter" || e.key === " ") && setActive(i)
                }
                style={{
                    position: "relative",
                    background: on ? t.dCardOpen : t.dCard,
                    borderRadius: t.radius,
                    padding: narrow ? "20px 20px 22px" : "22px 24px 24px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                    overflow: "hidden",
                    cursor: on ? "default" : "pointer",
                    boxShadow: on ? X.cardOnEdge : X.cardEdge,
                    transition: "background 400ms ease, box-shadow 400ms ease",
                    minHeight: 0,
                    outline: "none",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                    }}
                >
                    <span style={mono(12, on ? t.dInk : t.dInkMuted)}>
                        [{String(i + 1).padStart(2, "0")}]
                    </span>
                    <motion.span
                        data-ag-icon={i}
                        style={{
                            display: "block",
                            opacity: intro ? iconIn : 1,
                        }}
                    >
                        <Icon on={on} a={a} i={i} />
                    </motion.span>
                </div>
                <span
                    style={sans(narrow ? 19 : 20, t.dInk, {
                        lineHeight: 1.1,
                        letterSpacing: "-0.04em",
                        marginTop: 4,
                    })}
                >
                    {a.name}
                </span>
                <span style={sans(15, t.dInkMuted, { maxWidth: 300 })}>
                    {a.line}
                </span>
                {/* time left on the active card */}
                <div
                    style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: 2,
                        background: on ? X.runTrack : "transparent",
                    }}
                >
                    <div
                        key={on ? `run-${active}-${playing}` : "idle"}
                        style={{
                            height: "100%",
                            width: "100%",
                            background: t.dInk,
                            transformOrigin: "left",
                            transform:
                                on && !playing ? "scaleX(1)" : "scaleX(0)",
                            animation:
                                on && playing
                                    ? `agRun ${t.interval}s linear both`
                                    : "none",
                        }}
                    />
                </div>
            </div>
        )
    }

    // ---------- queue: done items stack above, the current one sits in front ----------
    const queueItem = (a: Agent, i: number) => {
        let pos = (active - i + n) % n
        if (pos === n - 1) pos = -1 // the next item waits just below, hidden
        const visible = pos >= 0 && pos <= 2
        const y = pos === -1 ? 70 : pos === 0 ? 0 : pos === 1 ? -46 : -86
        const scale = pos <= 0 ? 1 : pos === 1 ? 0.93 : 0.86
        const opacity = pos === -1 ? 0 : pos === 0 ? 1 : pos === 1 ? 0.75 : 0.45
        const front = pos === 0
        return (
            <div
                key={"q" + i}
                aria-hidden={!front}
                style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: "min(420px, 84%)",
                    transform: `translate(-50%, -96px) translateY(${y}px) scale(${scale})`,
                    transformOrigin: "50% 0%",
                    opacity: visible || pos === -1 ? opacity : 0,
                    zIndex: 10 - Math.max(0, pos),
                    transition: `transform 700ms ${ease}, opacity 500ms ease`,
                    background: front ? t.dQueue : X.queueBack,
                    borderRadius: 14,
                    padding: front ? "18px 20px" : "12px 20px",
                    boxShadow: X.queueEdge,
                    backdropFilter: "blur(8px)",
                    WebkitBackdropFilter: "blur(8px)",
                    pointerEvents: "none",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                    }}
                >
                    <span style={mono(11, t.dQueueMuted)}>{a.ref}</span>
                    <span
                        style={{
                            ...sans(12, a.asks ? t.dOrange : t.dQueueMuted, {
                                letterSpacing: "-0.01em",
                            }),
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "3px 8px",
                            borderRadius: 6,
                            background: a.asks
                                ? "rgba(255,90,31,0.12)"
                                : X.chipOff,
                        }}
                    >
                        <span
                            style={{
                                width: 7,
                                height: 7,
                                boxSizing: "border-box",
                                border: `1.5px solid ${a.asks ? t.dOrange : t.dQueueMuted}`,
                                background:
                                    a.asks && front ? t.dOrange : "transparent",
                            }}
                        />
                        {a.asks ? "Ready for your decision" : "Done for you"} {/* PATCH: friendly status */}
                    </span>
                </div>
                {front && (
                    <>
                        <span
                            style={sans(17, t.dQueueInk, {
                                display: "block",
                                marginTop: 12,
                                lineHeight: 1.25,
                                letterSpacing: "-0.04em",
                            })}
                        >
                            {a.title}
                        </span>
                        <span
                            style={sans(14, t.dQueueMuted, {
                                display: "block",
                                marginTop: 6,
                            })}
                        >
                            {a.detail}
                        </span>
                        <div
                            style={{
                                height: 1,
                                background: X.rule,
                                margin: "14px 0 12px",
                            }}
                        />
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                            }}
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 16 16"
                                aria-hidden
                            >
                                <path
                                    d={
                                        a.asks
                                            ? "M6 2.5H10V6.5H6Z M3 13.5V11L5 9H11L13 11V13.5"
                                            : "M4.5 4.5H11.5V11.5H4.5Z"
                                    }
                                    fill="none"
                                    stroke={t.dQueueMuted}
                                    strokeWidth={1.5}
                                    strokeLinecap="square"
                                />
                            </svg>
                            <span style={sans(14, t.dQueueMuted)}>
                                {a.asks ? (
                                    <>
                                        You decide:{" "}
                                        <span style={{ color: t.dQueueInk }}>
                                            {a.decision}
                                        </span>
                                    </>
                                ) : (
                                    a.done
                                )}
                            </span>
                        </div>
                    </>
                )}
            </div>
        )
    }

    const field = (
        <div
            style={{
                position: "relative",
                borderRadius: t.radius,
                overflow: "hidden",
                minHeight: narrow ? 380 : 0,
                height: "100%",
            }}
        >
            <LightField
                bg={t.dFieldBg}
                line={t.dFieldLine}
                beam={t.dFieldBeam}
                running={!isCanvas && inView}
                speed={reduced ? 0 : 1}
            />
            {fieldShown && agents.map(queueItem)}
        </div>
    )

    const left = agents.slice(0, Math.ceil(n / 2))
    const right = agents.slice(Math.ceil(n / 2))
    const rows = Math.max(left.length, right.length)

    return (
        <div
            ref={rootRef}
            style={{
                ...t.style,
                width: "100%",
                boxSizing: "border-box",
                background: t.dPage,
                color: t.dInk,
                WebkitFontSmoothing: X.smoothing as any,
            }}
        >
            <div
                ref={trackRef}
                style={{
                    position: "relative",
                    height: scrollIntro
                        ? `calc(100vh - ${t.navOffset}px + ${t.introLength}vh)`
                        : "auto",
                }}
            >
                <div
                    style={
                        scrollIntro
                            ? {
                                  position: "sticky",
                                  top: t.navOffset,
                                  height: `calc(100vh - ${t.navOffset}px)`,
                                  display: "flex",
                                  flexDirection: "column",
                                  justifyContent: "center",
                              }
                            : undefined
                    }
                >
                    <style>
                        {
                            "@keyframes agRun{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes agWipe{from{transform:scaleX(0)}to{transform:scaleX(1)}}"
                        }
                    </style>

                    {/* Header: headline left, subhead and button right */}
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: narrow
                                ? "minmax(0,1fr)"
                                : "minmax(0,1.2fr) minmax(0,1fr)",
                            gap: narrow ? 20 : 64,
                            padding: narrow ? "0 0 40px" : "0 0 64px",
                            alignItems: "start",
                        }}
                    >
                        <AgentTitle
                            text={t.heading}
                            style={serif(
                                narrow ? t.headingSizeMobile : t.headingSize,
                                t.dInk,
                                {
                                    maxWidth: Math.round(t.headingSize * 11),
                                    textWrap: "balance" as any,
                                }
                            )}
                            bg={t.dPage}
                            agent={X.agent}
                            accent={t.dOrange}
                            on={t.titleTrace && !isCanvas && !reduced}
                            duration={t.titleTraceTime}
                            traceOpacity={t.titleTraceLine}
                        />
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 28,
                                alignItems: "flex-start",
                                paddingTop: narrow ? 0 : 8,
                            }}
                        >
                            <p
                                style={sans(narrow ? 16 : 20, t.dInkMuted, {
                                    maxWidth: 440,
                                })}
                            >
                                {t.subhead}
                            </p>
                            {t.buttonLabel && (
                                <a
                                    href={t.buttonLink || "#"}
                                    style={{
                                        ...sans(15, t.dPage, { lineHeight: 1 }),
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 10,
                                        minHeight: 44,
                                        padding: "0 20px",
                                        background: t.dInk,
                                        borderRadius: 999,
                                        textDecoration: "none",
                                    }}
                                >
                                    {t.buttonLabel}
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 16 16"
                                        fill="none"
                                        stroke={t.dPage}
                                        strokeWidth={1.6}
                                        strokeLinecap="square"
                                        aria-hidden
                                    >
                                        <path d="M3 8h9M8.5 4l4 4-4 4" />
                                    </svg>
                                </a>
                            )}
                        </div>
                    </div>

                    {narrow ? (
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 6,
                            }}
                        >
                            {field}
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        width > 560 ? "1fr 1fr" : "1fr",
                                    gap: 6,
                                }}
                            >
                                {agents.map(card)}
                            </div>
                        </div>
                    ) : (
                        <div ref={stageRef} style={{ position: "relative" }}>
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "minmax(0,1fr) minmax(0,1.45fr) minmax(0,1fr)",
                                    gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                                    gap: 6,
                                    height: t.gridHeight,
                                }}
                            >
                                {left.map((a, i) => (
                                    <div
                                        key={"l" + i}
                                        style={{
                                            gridColumn: 1,
                                            gridRow: i + 1,
                                            display: "grid",
                                            position: "relative",
                                        }}
                                    >
                                        {intro && !landed && (
                                            <Outline
                                                prog={prog}
                                                enter={lineT}
                                                k={i * 2}
                                                radius={t.radius}
                                                hatch={X.hatch}
                                                agent={X.agent}
                                                accent={t.dOrange}
                                                bg={t.dPage}
                                                opacity={t.traceOpacity}
                                            />
                                        )}
                                        <motion.div
                                            style={{
                                                display: "grid",
                                                opacity: intro ? cardIn : 1,
                                                y: intro ? cardY : 0,
                                                scale: intro ? cardScale : 1,
                                            }}
                                        >
                                            {card(a, i)}
                                        </motion.div>
                                    </div>
                                ))}
                                <div
                                    style={{
                                        gridColumn: 2,
                                        gridRow: `1 / span ${rows}`,
                                        position: "relative",
                                    }}
                                >
                                    {intro && !landed && (
                                        <Outline
                                            prog={prog}
                                            enter={lineT}
                                            k={0.5}
                                            radius={t.radius}
                                            hatch={X.hatch}
                                            agent={X.agent}
                                            accent={t.dOrange}
                                            bg={t.dPage}
                                            opacity={t.traceOpacity}
                                        />
                                    )}
                                    <motion.div
                                        style={{
                                            height: "100%",
                                            opacity: intro ? fieldIn : 1,
                                        }}
                                    >
                                        {field}
                                    </motion.div>
                                </div>
                                {right.map((a, i) => (
                                    <div
                                        key={"r" + i}
                                        style={{
                                            gridColumn: 3,
                                            gridRow: i + 1,
                                            display: "grid",
                                            position: "relative",
                                        }}
                                    >
                                        {intro && !landed && (
                                            <Outline
                                                prog={prog}
                                                enter={lineT}
                                                k={i * 2 + 1}
                                                radius={t.radius}
                                                hatch={X.hatch}
                                                agent={X.agent}
                                                accent={t.dOrange}
                                                bg={t.dPage}
                                                opacity={t.traceOpacity}
                                            />
                                        )}
                                        <motion.div
                                            style={{
                                                display: "grid",
                                                opacity: intro ? cardIn : 1,
                                                y: intro ? cardY : 0,
                                                scale: intro ? cardScale : 1,
                                            }}
                                        >
                                            {card(a, left.length + i)}
                                        </motion.div>
                                    </div>
                                ))}
                            </div>
                            {intro && !landed && (
                                <div
                                    style={{
                                        position: "absolute",
                                        inset: 0,
                                        pointerEvents: "none",
                                        perspective: 900,
                                        zIndex: 20,
                                    }}
                                >
                                    {agents.map((a, i) => (
                                        <Blade
                                            key={i}
                                            i={i}
                                            n={n}
                                            prog={prog}
                                            pre={pre}
                                            geo={geo}
                                            glyph={
                                                a.glyph && GLYPHS[a.glyph]
                                                    ? a.glyph
                                                    : GLYPH_ORDER[
                                                          i % GLYPH_ORDER.length
                                                      ]
                                            }
                                            icon={a.icon}
                                            tile={t.dCardOpen}
                                            edge={X.bladeEdge}
                                            ink={
                                                i === active
                                                    ? t.dOrange
                                                    : t.dInk
                                            }
                                            size={84}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

const ag = (
    name: string,
    line: string,
    ref: string,
    title: string,
    detail: string,
    asks: boolean,
    decision: string,
    done: string,
    glyph: Glyph
): Agent => ({
    name,
    line,
    glyph,
    ref,
    title,
    detail,
    asks,
    decision,
    done,
})

AgentGrid.defaultProps = {
    heading: "An agent runs each step of the sourcing cycle.",
    headingSize: 48,
    headingSizeMobile: 34,
    subhead:
        "Six agents take a request from intake to award, inside the limits you set. When one needs a person, it stops and asks.",
    buttonLabel: "Meet the agents",
    buttonLink: "/agents",
    agents: [
        ag(
            "Intake agents",
            "Capture the request and match it to a budget and a policy.",
            "REQ-0418",
            "Request matched to cost centre FAC-22.",
            "Facilities request for 40 desks. Budget and policy checked.",
            false,
            "",
            "Handled by the Intake agent",
            "intake"
        ),
        ag(
            "Sourcing agents",
            "Run the RFx and invite the right suppliers.",
            "RFQ-0912",
            "RFQ sent to 4 approved suppliers.",
            "Packaging, 3-bid policy. Invitations out, deadline Friday.",
            false,
            "",
            "Handled by the Sourcing agent",
            "sourcing"
        ),
        ag(
            "Bid analysis agents",
            "Score every bid on price, terms and risk.",
            "RFQ-0912",
            "Cheapest bid ships 9 days late.",
            "14% under the next bid, but a 21-day lead time against a 12-day SLA.",
            true,
            "accept or disqualify",
            "",
            "bid"
        ),
        ag(
            "Negotiation agents",
            "Run the rounds up to your walk-away price.",
            "NEG-0331",
            "Supplier held at 8% over target.",
            "Round 3 of 4. Walk-away price reached on 2 of 5 lines.",
            true,
            "accept or hold the line",
            "",
            "negotiation"
        ),
        ag(
            "E-auction agents",
            "Run the auction and watch the reserve.",
            "EA-0207",
            "Auction closed 6% under reserve.",
            "Corrugated board. 5 bidders, 14 rounds, winner inside policy.",
            false,
            "",
            "Handled by the E-auction agent",
            "auction"
        ),
        ag(
            "Award agents",
            "Model the split and raise the award.",
            "AW-1180",
            "Best split puts 72% on one supplier.",
            "Policy caps any supplier at 60%. The next-best split costs 1.8% more.",
            true,
            "approve or rebalance",
            "",
            "award"
        ),
    ] as Agent[],
    interval: 5,
    gridHeight: 560,
    breakpoint: 900,
    radius: 4,
    theme: "Dark",
    intro: true,
    introDuration: 4.5,
    introTrigger: "Scroll",
    introLength: 180,
    traceOpacity: 1,
    titleTrace: true,
    titleTraceTime: 1.8,
    titleTraceLine: 0.3,
    navOffset: 64,
    loadFonts: true,
    serifFont: "'Newsreader', Georgia, serif",
    sansFont: "'Special Gothic', 'Inter', system-ui, sans-serif",
    monoFont: "'Geist Mono', ui-monospace, monospace",
    dPage: "#3A3E42", // Steel 1250
    dCard: "#2B2E31", // Steel 1350
    dCardOpen: "#191B1D", // Steel 1450
    dInk: "#F7F9FB", // Steel 50
    dInkMuted: "#A3AAB0", // Steel 650
    dOrange: "#FF5A1F",
    dQueue: "#ECEFF3", // Steel 150
    dQueueInk: "#191B1D", // Steel 1450
    dQueueMuted: "#6C7277", // Steel 950
    dFieldBg: "#191B1D", // Steel 1450
    dFieldLine: "#C5CBD2", // Steel 450
    dFieldBeam: "#FF5A1F",
}

const V = AgentGrid.defaultProps
addPropertyControls(AgentGrid, {
    heading: {
        type: ControlType.String,
        title: "Heading",
        displayTextArea: true,
        defaultValue: V.heading,
    },
    headingSize: {
        type: ControlType.Number,
        title: "Heading Size",
        min: 24,
        max: 96,
        step: 1,
        unit: "px",
        defaultValue: V.headingSize,
    },
    headingSizeMobile: {
        type: ControlType.Number,
        title: "Heading Mobile",
        min: 20,
        max: 72,
        step: 1,
        unit: "px",
        defaultValue: V.headingSizeMobile,
    },
    subhead: {
        type: ControlType.String,
        title: "Subhead",
        displayTextArea: true,
        defaultValue: V.subhead,
    },
    buttonLabel: {
        type: ControlType.String,
        title: "Button",
        defaultValue: V.buttonLabel,
    },
    buttonLink: {
        type: ControlType.Link,
        title: "Button Link",
        defaultValue: V.buttonLink,
    },
    agents: {
        type: ControlType.Array,
        title: "Agents",
        maxCount: 6,
        defaultValue: V.agents,
        control: {
            type: ControlType.Object,
            controls: {
                name: { type: ControlType.String, title: "Name" },
                line: {
                    type: ControlType.String,
                    title: "Line",
                    displayTextArea: true,
                },
                glyph: {
                    type: ControlType.Enum,
                    title: "Icon",
                    options: GLYPH_ORDER,
                    optionTitles: [
                        "Intake",
                        "Sourcing",
                        "Bid analysis",
                        "Negotiation",
                        "E-auction",
                        "Award",
                    ],
                },
                icon: {
                    type: ControlType.ResponsiveImage,
                    title: "Custom Icon",
                },
                ref: { type: ControlType.String, title: "Ref" },
                title: { type: ControlType.String, title: "Item Title" },
                detail: {
                    type: ControlType.String,
                    title: "Item Detail",
                    displayTextArea: true,
                },
                asks: { type: ControlType.Boolean, title: "Needs Person" },
                decision: { type: ControlType.String, title: "Decision" },
                done: { type: ControlType.String, title: "Done Line" },
            },
        },
    } as any,
    interval: {
        type: ControlType.Number,
        title: "Advance Every",
        min: 2,
        max: 15,
        step: 0.5,
        unit: "s",
        defaultValue: V.interval,
    },
    gridHeight: {
        type: ControlType.Number,
        title: "Grid Height",
        min: 360,
        max: 900,
        step: 10,
        unit: "px",
        defaultValue: V.gridHeight,
    },
    breakpoint: {
        type: ControlType.Number,
        title: "Stack Below",
        min: 480,
        max: 1400,
        step: 10,
        unit: "px",
        defaultValue: V.breakpoint,
    },
    radius: {
        type: ControlType.Number,
        title: "Radius",
        min: 0,
        max: 32,
        step: 1,
        unit: "px",
        defaultValue: V.radius,
    },
    theme: {
        type: ControlType.Enum,
        title: "Theme",
        options: ["Dark", "Light"],
        defaultValue: "Dark",
        displaySegmentedControl: true,
    },
    intro: {
        type: ControlType.Boolean,
        title: "Scroll Intro",
        defaultValue: true,
        description: "Desktop only. Icons spin in and land on the cards.",
    },
    introTrigger: {
        type: ControlType.Enum,
        title: "Intro Plays",
        options: ["Scroll", "Time"],
        optionTitles: ["On scroll", "On its own"],
        defaultValue: "Scroll",
        displaySegmentedControl: true,
        hidden: (p: any) => !p.intro,
    },
    introLength: {
        type: ControlType.Number,
        title: "Scroll Length",
        min: 60,
        max: 400,
        step: 10,
        unit: "vh",
        defaultValue: V.introLength,
        hidden: (p: any) => !p.intro || p.introTrigger === "Time",
    },
    titleTrace: {
        type: ControlType.Boolean,
        title: "Heading Trace",
        defaultValue: true,
        description:
            "Agents write the heading in, line by line, when it comes into view.",
    },
    titleTraceTime: {
        type: ControlType.Number,
        title: "Trace Time",
        min: 0.6,
        max: 5,
        step: 0.1,
        unit: "s",
        defaultValue: V.titleTraceTime,
        hidden: (p: any) => !p.titleTrace,
    },
    titleTraceLine: {
        type: ControlType.Number,
        title: "Trace Stroke",
        min: 0,
        max: 1,
        step: 0.05,
        defaultValue: V.titleTraceLine,
        description:
            "The band of parallel lines each agent draws behind its line of the heading, wiped away once written. 0 hides it.",
        hidden: (p: any) => !p.titleTrace,
    },
    traceOpacity: {
        type: ControlType.Number,
        title: "Trace Opacity",
        min: 0,
        max: 1,
        step: 0.05,
        defaultValue: V.traceOpacity,
        description: "How strong the agent traces are while the cards fill.",
        hidden: (p: any) => !p.intro,
    },
    navOffset: {
        type: ControlType.Number,
        title: "Nav Offset",
        min: 0,
        max: 160,
        step: 1,
        unit: "px",
        defaultValue: V.navOffset,
        hidden: (p: any) => !p.intro || p.introTrigger === "Time",
    },
    introDuration: {
        type: ControlType.Number,
        title: "Intro Time",
        min: 1.5,
        max: 8,
        step: 0.1,
        unit: "s",
        defaultValue: V.introDuration,
        hidden: (p: any) => !p.intro || p.introTrigger !== "Time",
    },
    loadFonts: {
        type: ControlType.Boolean,
        title: "Load Fonts",
        defaultValue: true,
    },
    serifFont: {
        type: ControlType.String,
        title: "Headline Font",
        defaultValue: V.serifFont,
    },
    sansFont: {
        type: ControlType.String,
        title: "Text Font",
        defaultValue: V.sansFont,
    },
    monoFont: {
        type: ControlType.String,
        title: "Mono Font",
        defaultValue: V.monoFont,
    },
    dPage: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Background",
        defaultValue: V.dPage,
    },
    dCard: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Card",
        defaultValue: V.dCard,
    },
    dCardOpen: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Card Open",
        defaultValue: V.dCardOpen,
    },
    dInk: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Text",
        defaultValue: V.dInk,
    },
    dInkMuted: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Muted",
        defaultValue: V.dInkMuted,
    },
    dOrange: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Orange",
        defaultValue: V.dOrange,
    },
    dQueue: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Queue Card",
        defaultValue: V.dQueue,
    },
    dQueueInk: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Queue Text",
        defaultValue: V.dQueueInk,
    },
    dQueueMuted: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Queue Muted",
        defaultValue: V.dQueueMuted,
    },
    dFieldBg: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Field Background",
        defaultValue: V.dFieldBg,
    },
    dFieldLine: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Field Lines",
        defaultValue: V.dFieldLine,
    },
    dFieldBeam: {
        hidden: (p: any) => p.theme === "Light",
        type: ControlType.Color,
        title: "Field Beam",
        defaultValue: V.dFieldBeam,
    },
})
