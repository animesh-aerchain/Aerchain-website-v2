// Spend OS · Cube
// The Spend OS cube drawn only with horizontal parallel lines (2:1 stroke to gap).
// Each face is the colored part of the rows it covers; every edge is a break in the line.
// Faces are shaded by which way they point, so the turn reads as solid and smooth.
// The cube rests, then turns 90° on its vertical axis, at a set interval.
// Agents (small squares) keep arriving along the lines from both sides, speed up as they
// near the cube, and merge into it: the row they land on lights up for a moment.

import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const { useEffect, useRef, useState } = React

type Colors = {
    bg: string
    line: string
    ambient: string
    top: string
    left: string
    right: string
    agent: string
    trail: string
    pulse: string
}

const DARK: Colors = {
    bg: "#171717",
    line: "#2A2A27",
    ambient: "#31312D",
    top: "#FF5A1F",
    left: "#E8501B",
    right: "#C94415",
    agent: "#B9B9B1",
    trail: "#3A3A36",
    pulse: "#FFB394",
}

const LIGHT: Colors = {
    bg: "#DADAD0",
    line: "#E4E4DA",
    ambient: "#ECECE4",
    top: "#FF5A1F",
    left: "#E8501B",
    right: "#C94415",
    agent: "#141412",
    trail: "#CDCDC2",
    pulse: "#FF9468",
}

function hexToRgb(h: string): [number, number, number] {
    let x = (h || "#000").replace("#", "").trim()
    if (x.startsWith("rgb")) {
        const m = x.match(/[\d.]+/g) || ["0", "0", "0"]
        return [+m[0], +m[1], +m[2]]
    }
    if (x.length === 3)
        x = x
            .split("")
            .map((ch) => ch + ch)
            .join("")
    const n = parseInt(x.slice(0, 6), 16) || 0
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function mix(a: string, b: string, t: number) {
    if (a.startsWith("rgb") || b.startsWith("rgb")) {
        const pa = parseRgb(a),
            pb = parseRgb(b)
        return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`
    }
    const pa = hexToRgb(a),
        pb = hexToRgb(b)
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`
}

function parseRgb(s: string): number[] {
    if (s.startsWith("#")) return hexToRgb(s)
    const m = s.match(/[\d.]+/g) || ["0", "0", "0"]
    return [+m[0], +m[1], +m[2]]
}

const THEMES: Record<string, Colors> = { dark: DARK, light: LIGHT }

/* ---------- geometry ---------- */

type V3 = [number, number, number]

const VERTS: V3[] = [
    [-1, -1, -1],
    [1, -1, -1],
    [1, 1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
    [1, -1, 1],
    [1, 1, 1],
    [-1, 1, 1],
]
// faces as vertex indices (counter-clockwise from outside) + outward normal
const FACES: { idx: number[]; n: V3 }[] = [
    { idx: [3, 2, 6, 7], n: [0, 1, 0] }, // top
    { idx: [0, 4, 5, 1], n: [0, -1, 0] }, // bottom
    { idx: [4, 7, 6, 5], n: [0, 0, 1] }, // front
    { idx: [0, 1, 2, 3], n: [0, 0, -1] }, // back
    { idx: [1, 5, 6, 2], n: [1, 0, 0] }, // right
    { idx: [0, 3, 7, 4], n: [-1, 0, 0] }, // left
]

function rotate(p: V3, yaw: number, pitch: number): V3 {
    // yaw around Y, then tilt the camera down (around X)
    const cy = Math.cos(yaw),
        sy = Math.sin(yaw)
    const x1 = p[0] * cy + p[2] * sy
    const z1 = -p[0] * sy + p[2] * cy
    const y1 = p[1]
    const cp = Math.cos(pitch),
        sp = Math.sin(pitch)
    const y2 = y1 * cp - z1 * sp
    const z2 = y1 * sp + z1 * cp
    return [x1, y2, z2]
}

type Face2D = { pts: [number, number][]; n: V3 }

function project(
    yaw: number,
    pitch: number,
    scale: number,
    cx: number,
    cy: number
): Face2D[] {
    const out: Face2D[] = []
    for (const f of FACES) {
        const n = rotate(f.n, yaw, pitch)
        if (n[2] <= 1e-3) continue // facing away
        out.push({
            n,
            pts: f.idx.map((i) => {
                const v = rotate(VERTS[i], yaw, pitch)
                return [cx + v[0] * scale, cy - v[1] * scale] as [
                    number,
                    number,
                ]
            }),
        })
    }
    return out
}

// horizontal extent of a convex polygon at screen y, or null
function spanAtY(pts: [number, number][], y: number): [number, number] | null {
    let lo = Infinity,
        hi = -Infinity
    for (let i = 0; i < pts.length; i++) {
        const a = pts[i],
            b = pts[(i + 1) % pts.length]
        const miny = Math.min(a[1], b[1]),
            maxy = Math.max(a[1], b[1])
        if (y < miny || y > maxy || maxy - miny < 1e-6) continue
        const t = (y - a[1]) / (b[1] - a[1])
        const x = a[0] + t * (b[0] - a[0])
        if (x < lo) lo = x
        if (x > hi) hi = x
    }
    return hi > lo ? [lo, hi] : null
}

// Framer color styles arrive as CSS variables (var(--token…)); a canvas can't use those,
// so resolve every color to plain rgb through the DOM first.
function resolveColors<T extends Record<string, string>>(
    el: HTMLElement | null,
    obj: T
): T {
    if (!el || typeof getComputedStyle === "undefined") return obj
    const probe = document.createElement("span")
    probe.style.display = "none"
    el.appendChild(probe)
    const out: Record<string, string> = {}
    for (const key of Object.keys(obj)) {
        probe.style.color = ""
        probe.style.color = obj[key]
        out[key] =
            (probe.style.color && getComputedStyle(probe).color) || obj[key]
    }
    el.removeChild(probe)
    return out as T
}

const ease = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 800
 * @framerIntrinsicHeight 800
 */
export default function SpendOSCube(props) {
    const {
        theme,
        colors,
        columns,
        cubeSize,
        restAngle,
        tilt,
        edgeGap,
        interval,
        turnTime,
        direction,
        ambient,
        live,
        agents,
        agentRate,
        agentSpeed,
        agentStyle,
        agentSides,
        trailLength,
        style,
    } = props

    const overrides = Object.fromEntries(
        Object.entries(colors || {}).filter(([, v]) => !!v)
    )
    const c: Colors = { ...(THEMES[theme] || DARK), ...overrides }
    const colorsRef = useRef(c)
    colorsRef.current = c

    const onCanvas = RenderTarget.current() === RenderTarget.canvas
    const animate = live && !onCanvas

    const wrapRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [size, setSize] = useState(800)

    useEffect(() => {
        const el = wrapRef.current
        if (!el) return
        const set = () => {
            const w = el.clientWidth || 800
            const h = el.clientHeight > 40 ? el.clientHeight : w
            const s = Math.max(40, Math.min(w, h))
            setSize((p) => (p === s ? p : s))
        }
        set()
        if (typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver(set)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    useEffect(() => {
        const cv = canvasRef.current
        if (!cv) return
        const dpr = Math.min(
            2,
            typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1
        )
        cv.width = Math.round(size * dpr)
        cv.height = Math.round(size * dpr)
        const ctx = cv.getContext("2d")
        if (!ctx) return

        // rows: stroke 2, gap 1, snapped to whole pixels
        const n = Math.max(8, Math.round(columns))
        const pitch = size / n
        const pitchTilt = (tilt * Math.PI) / 180
        const rest = (restAngle * Math.PI) / 180
        const dir = direction === "left" ? -1 : 1

        // fit the cube: measure its widest pose at unit scale
        let w = 0,
            h = 0
        for (let a = 0; a < Math.PI / 2; a += Math.PI / 36) {
            const xs: number[] = [],
                ys: number[] = []
            for (const v of VERTS) {
                const r = rotate(v, a, pitchTilt)
                xs.push(r[0])
                ys.push(r[1])
            }
            w = Math.max(w, Math.max(...xs) - Math.min(...xs))
            h = Math.max(h, Math.max(...ys) - Math.min(...ys))
        }
        const scale = (size * cubeSize) / Math.max(w, h)
        const gap = size * edgeGap

        const k = resolveColors(wrapRef.current, colorsRef.current)

        // row geometry (whole pixels)
        const rowY0: number[] = [],
            rowH: number[] = []
        for (let i = 0; i < n; i++) {
            const y0 = Math.round(i * pitch)
            rowY0.push(y0)
            rowH.push(Math.round(i * pitch + (pitch * 2) / 3) - y0)
        }

        // agents
        type Agent = {
            row: number
            side: 1 | -1
            x: number
            x0: number
            v: number
        }
        type Pulse = { row: number; t0: number; side: 1 | -1 }
        const agentsList: Agent[] = []
        const pulses: Pulse[] = []
        const rowSpan: ([number, number] | null)[] = new Array(n).fill(null)
        const rowSegs: [number, number][][] = Array.from(
            { length: n },
            () => []
        )
        let seed = 11
        const rand = () => {
            seed = (seed * 16807) % 2147483647
            return (seed - 1) / 2147483646
        }
        const baseSpeed = size * 0.22 * (agentSpeed || 1) // px per second at entry
        const trail = size * (trailLength ?? 0.16)
        const PULSE = 520

        const spawn = () => {
            const rows: number[] = []
            for (let i = 0; i < n; i++) if (rowSpan[i]) rows.push(i)
            if (!rows.length) return
            const row = rows[Math.floor(rand() * rows.length)]
            const side: 1 | -1 =
                agentSides === "left"
                    ? 1
                    : agentSides === "right"
                      ? -1
                      : rand() < 0.5
                        ? 1
                        : -1
            const lh = rowH[row]
            const x = side === 1 ? -lh : size
            agentsList.push({
                row,
                side,
                x,
                x0: x,
                v: baseSpeed * (0.75 + rand() * 0.6),
            })
        }

        const draw = (yaw: number, now: number, dt: number) => {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.fillStyle = k.bg
            ctx.fillRect(0, 0, size, size)

            const faces = project(
                yaw,
                pitchTilt,
                scale,
                size / 2,
                size / 2
            ).map((f) => ({
                ...f,
                // top keeps its color; the sides blend from left to right shade by where they face
                color:
                    f.n[1] > 0.5
                        ? k.top
                        : mix(
                              k.left,
                              k.right,
                              Math.min(1, Math.max(0, (f.n[0] + 1) / 2))
                          ),
            }))

            // 1. lines + ambient
            for (let i = 0; i < n; i++) {
                const y0 = rowY0[i],
                    lh = rowH[i],
                    yc = y0 + lh / 2
                ctx.fillStyle = k.line
                ctx.fillRect(0, y0, size, lh)
                if (ambient) {
                    const d = (yc - size / 2) / (size / 2)
                    const len = Math.round(size * 0.19 * d * d)
                    if (len > 1) {
                        ctx.fillStyle = k.ambient
                        ctx.fillRect(0, y0, len, lh)
                        ctx.fillRect(
                            size - Math.round(len * 0.75),
                            y0,
                            Math.round(len * 0.75),
                            lh
                        )
                    }
                }
            }

            // 2. agent trails (under the cube)
            if (agents) {
                ctx.fillStyle = k.trail
                for (const a of agentsList) {
                    const y0 = rowY0[a.row],
                        lh = rowH[a.row]
                    if (a.side === 1) {
                        const from = Math.max(a.x0, a.x - trail)
                        ctx.fillRect(
                            Math.round(from),
                            y0,
                            Math.max(0, Math.round(a.x - from)),
                            lh
                        )
                    } else {
                        const to = Math.min(a.x0 + lh, a.x + lh + trail)
                        ctx.fillRect(
                            Math.round(a.x + lh),
                            y0,
                            Math.max(0, Math.round(to - a.x - lh)),
                            lh
                        )
                    }
                }
            }

            // 3. the cube: each visible face is one segment, trimmed so edges read as breaks
            for (let i = 0; i < n; i++) {
                const y0 = rowY0[i],
                    lh = rowH[i],
                    yc = y0 + lh / 2
                let lo = Infinity,
                    hi = -Infinity
                rowSegs[i].length = 0
                for (const f of faces) {
                    const sp = spanAtY(f.pts, yc)
                    if (!sp) continue
                    const x0 = Math.round(sp[0] + gap / 2)
                    const x1 = Math.round(sp[1] - gap / 2)
                    if (x1 - x0 >= 2) {
                        ctx.fillStyle = f.color
                        ctx.fillRect(x0, y0, x1 - x0, lh)
                        rowSegs[i].push([x0, x1])
                        if (x0 < lo) lo = x0
                        if (x1 > hi) hi = x1
                    }
                }
                rowSpan[i] = hi > lo ? [lo, hi] : null
            }

            if (!agents) return

            // 4. merge pulses: the row an agent lands on lights up, then settles
            for (let j = pulses.length - 1; j >= 0; j--) {
                const pu = pulses[j]
                const age = now - pu.t0
                if (age > PULSE) {
                    pulses.splice(j, 1)
                    continue
                }
                ctx.globalAlpha = 1 - age / PULSE
                ctx.fillStyle = k.pulse
                // only the face the agent entered lights up
                const segs = rowSegs[pu.row]
                if (segs.length) {
                    const sorted = [...segs].sort((p, q) => p[0] - q[0])
                    const [x0, x1] =
                        pu.side === 1 ? sorted[0] : sorted[sorted.length - 1]
                    ctx.fillRect(x0, rowY0[pu.row], x1 - x0, rowH[pu.row])
                }
            }
            ctx.globalAlpha = 1

            // 5. agents: move, speed up near the cube, merge on contact
            for (let j = agentsList.length - 1; j >= 0; j--) {
                const a = agentsList[j]
                const lh = rowH[a.row],
                    y0 = rowY0[a.row]
                const span = rowSpan[a.row]
                const target = span
                    ? a.side === 1
                        ? span[0] - lh
                        : span[1]
                    : size / 2
                const dist = Math.abs(target - a.x)
                const boost = 1 + 2.2 * Math.max(0, 1 - dist / (size * 0.35))
                a.x += a.side * a.v * boost * dt
                const arrived = a.side === 1 ? a.x >= target : a.x <= target
                if (arrived) {
                    agentsList.splice(j, 1)
                    if (span) pulses.push({ row: a.row, t0: now, side: a.side })
                    continue
                }
                const x = Math.round(a.x)
                if (agentStyle === "filled") {
                    ctx.fillStyle = k.agent
                    ctx.fillRect(x, y0, lh, lh)
                } else {
                    const sw = Math.max(1.5, lh * 0.2)
                    ctx.strokeStyle = k.agent
                    ctx.lineWidth = sw
                    ctx.strokeRect(x + sw / 2, y0 + sw / 2, lh - sw, lh - sw)
                }
            }
        }

        if (!animate) {
            // static frame: lay out a few agents mid-flight
            draw(rest, 0, 0)
            if (agents) {
                for (let i = 0; i < 9; i++) spawn()
                for (const a of agentsList) {
                    const sp = rowSpan[a.row]
                    if (!sp) continue
                    const t = 0.25 + rand() * 0.6
                    a.x =
                        a.side === 1
                            ? a.x0 + (sp[0] - a.x0) * t
                            : a.x0 - (a.x0 - sp[1]) * t
                }
                draw(rest, 0, 0)
            }
            return
        }

        let raf = 0
        const hold = Math.max(0.2, interval) * 1000
        const turn = Math.max(0.2, turnTime) * 1000
        const cycle = hold + turn
        const t0 = performance.now()
        let last = t0
        let nextSpawn = 0
        const loop = (now: number) => {
            const t = now - t0
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            const step = Math.floor(t / cycle)
            const local = t - step * cycle
            const p = local < hold ? 0 : ease((local - hold) / turn)
            if (agents && t >= nextSpawn) {
                spawn()
                const rate = Math.max(0.2, agentRate || 6)
                nextSpawn = t + (1000 / rate) * (0.5 + rand())
            }
            draw(rest + dir * (step + p) * (Math.PI / 2), now, dt)
            raf = requestAnimationFrame(loop)
        }
        raf = requestAnimationFrame(loop)
        return () => cancelAnimationFrame(raf)
    }, [
        size,
        animate,
        columns,
        cubeSize,
        restAngle,
        tilt,
        edgeGap,
        interval,
        turnTime,
        direction,
        ambient,
        agents,
        agentRate,
        agentSpeed,
        agentStyle,
        agentSides,
        trailLength,
        theme,
        JSON.stringify(overrides),
    ])

    return (
        <div
            ref={wrapRef}
            style={{
                ...style,
                position: "relative",
                width: "100%",
                height: "100%",
                minHeight: 40,
                aspectRatio: "1 / 1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                background: c.bg,
            }}
        >
            <canvas
                ref={canvasRef}
                style={{ width: size, height: size, display: "block" }}
            />
        </div>
    )
}

SpendOSCube.defaultProps = {
    theme: "dark",
    colors: {},
    columns: 40,
    cubeSize: 0.62,
    restAngle: 35,
    tilt: 35,
    edgeGap: 0.03,
    interval: 2.4,
    turnTime: 1.4,
    direction: "right",
    ambient: true,
    live: true,
    agents: true,
    agentRate: 6,
    agentSpeed: 1,
    agentStyle: "outline",
    agentSides: "both",
    trailLength: 0.16,
}

const color = (title: string) => ({
    type: ControlType.Color,
    title,
    optional: true,
})

addPropertyControls(SpendOSCube, {
    theme: {
        type: ControlType.Enum,
        title: "Theme",
        options: ["dark", "light"],
        optionTitles: ["Dark", "Light"],
        displaySegmentedControl: true,
        defaultValue: "dark",
    },
    live: { type: ControlType.Boolean, title: "Animate", defaultValue: true },
    interval: {
        type: ControlType.Number,
        title: "Rest (s)",
        min: 0.2,
        max: 10,
        step: 0.1,
        defaultValue: 2.4,
    },
    turnTime: {
        type: ControlType.Number,
        title: "Turn (s)",
        min: 0.2,
        max: 5,
        step: 0.1,
        defaultValue: 1.4,
    },
    direction: {
        type: ControlType.Enum,
        title: "Direction",
        options: ["right", "left"],
        optionTitles: ["Right", "Left"],
        displaySegmentedControl: true,
        defaultValue: "right",
    },
    columns: {
        type: ControlType.Number,
        title: "Lines",
        min: 12,
        max: 120,
        step: 1,
        defaultValue: 40,
    },
    cubeSize: {
        type: ControlType.Number,
        title: "Cube Size",
        min: 0.2,
        max: 0.95,
        step: 0.01,
        defaultValue: 0.62,
    },
    restAngle: {
        type: ControlType.Number,
        title: "Angle",
        min: 0,
        max: 90,
        step: 1,
        unit: "°",
        defaultValue: 35,
    },
    tilt: {
        type: ControlType.Number,
        title: "Tilt",
        min: 5,
        max: 60,
        step: 1,
        unit: "°",
        defaultValue: 35,
    },
    edgeGap: {
        type: ControlType.Number,
        title: "Edge Gap",
        min: 0,
        max: 0.12,
        step: 0.005,
        defaultValue: 0.045,
    },
    ambient: {
        type: ControlType.Boolean,
        title: "Ambient",
        defaultValue: true,
    },
    agents: { type: ControlType.Boolean, title: "Agents", defaultValue: true },
    agentRate: {
        type: ControlType.Number,
        title: "Agents / s",
        min: 0.5,
        max: 30,
        step: 0.5,
        defaultValue: 6,
        hidden: (p) => !p.agents,
    },
    agentSpeed: {
        type: ControlType.Number,
        title: "Agent Speed",
        min: 0.2,
        max: 4,
        step: 0.1,
        defaultValue: 1,
        hidden: (p) => !p.agents,
    },
    agentSides: {
        type: ControlType.Enum,
        title: "From",
        options: ["both", "left", "right"],
        optionTitles: ["Both", "Left", "Right"],
        displaySegmentedControl: true,
        defaultValue: "both",
        hidden: (p) => !p.agents,
    },
    agentStyle: {
        type: ControlType.Enum,
        title: "Square",
        options: ["outline", "filled"],
        optionTitles: ["Outline", "Filled"],
        displaySegmentedControl: true,
        defaultValue: "outline",
        hidden: (p) => !p.agents,
    },
    trailLength: {
        type: ControlType.Number,
        title: "Trail",
        min: 0,
        max: 0.5,
        step: 0.01,
        defaultValue: 0.16,
        hidden: (p) => !p.agents,
    },
    colors: {
        type: ControlType.Object,
        title: "Colors",
        controls: {
            bg: color("Background"),
            line: color("Lines"),
            ambient: color("Ambient"),
            top: color("Cube Top"),
            left: color("Cube Left"),
            right: color("Cube Right"),
            agent: color("Agent"),
            trail: color("Agent Trail"),
            pulse: color("Merge Glow"),
        },
    },
})
