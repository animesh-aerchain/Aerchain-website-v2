// Aerchain · Tile Mosaic
// An image re-set as a grid of colour tiles. On hover, cells near the cursor flip to a slightly
// darker or lighter shade of their own colour and flip back when it leaves. No trail, no glow.
// Built to sit behind content: hover is read from the whole window, so text and buttons on top don't block it.
// Paste into a Framer code file, drop it in a frame set to fill, pick the image in the properties panel.

import { useEffect, useRef } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type Props = {
    image?: { src: string } | string
    tileWidth: number
    tileHeight: number
    gap: number
    saturation: number
    contrast: number
    brightness: number
    hover: boolean
    motion: "flip" | "fold" | "fade"
    radius: number
    tone: number
    flipSpeed: number
    reveal: boolean
    revealDuration: number
    background: string
    emptyTile: string
    style?: React.CSSProperties
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const hash = (x: number, y: number) => {
    const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
    return h - Math.floor(h)
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 1440
 * @framerIntrinsicHeight 900
 */
export default function TileMosaic(props: Props) {
    const p = { ...TileMosaic.defaultProps, ...props } as Props
    const wrap = useRef<HTMLDivElement>(null)
    const cv = useRef<HTMLCanvasElement>(null)
    const pr = useRef(p)
    pr.current = p
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const src = typeof p.image === "string" ? p.image : p.image?.src || ""

    const { style, ...rest } = p
    const key = JSON.stringify(rest)

    useEffect(() => {
        const el = wrap.current,
            canvas = cv.current
        if (!el || !canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        const reduced = !!window.matchMedia?.(
            "(prefers-reduced-motion: reduce)"
        ).matches
        const animate = !isCanvas && !reduced

        let img: HTMLImageElement | null = null
        let w = 0,
            h = 0,
            raf = 0,
            last = 0,
            t0 = performance.now()
        let cols = 0,
            rows = 0,
            xOff = 0,
            yOff = 0,
            pxp = 1,
            pyp = 1,
            n = 0
        let rgb = new Uint8ClampedArray(0),
            delay = new Float32Array(0)
        let A = new Float32Array(0),
            K = new Float32Array(0),
            D = new Float32Array(0),
            ON = new Uint8Array(0)
        let pointer: { x: number; y: number } | null = null
        let dirty = true

        const build = () => {
            const P = pr.current
            const g = P.gap
            pxp = P.tileWidth + g
            pyp = P.tileHeight + g
            cols = Math.max(1, Math.floor((w + g) / pxp))
            rows = Math.max(1, Math.floor((h + g) / pyp))
            xOff = (w - (cols * pxp - g)) / 2
            yOff = (h - (rows * pyp - g)) / 2
            n = cols * rows
            rgb = new Uint8ClampedArray(n * 3)
            A = new Float32Array(n)
            K = new Float32Array(n)
            D = new Float32Array(n)
            ON = new Uint8Array(n)
            delay = new Float32Array(n)
            for (let r = 0; r < rows; r++)
                for (let c = 0; c < cols; c++)
                    delay[r * cols + c] = hash(c, r) * 0.35 + (c / cols) * 0.55
            if (!img) {
                rgb.fill(40)
                return
            }
            // cover-fit the image into the frame, then average it down to one pixel per tile
            const ar = w / h,
                iw = img.naturalWidth,
                ih = img.naturalHeight
            let sw = iw,
                sh = iw / ar
            if (sh > ih) {
                sh = ih
                sw = ih * ar
            }
            let cur = document.createElement("canvas")
            cur.width = Math.max(1, Math.round(sw))
            cur.height = Math.max(1, Math.round(sh))
            cur.getContext("2d")!.drawImage(
                img,
                (iw - sw) / 2,
                (ih - sh) / 2,
                sw,
                sh,
                0,
                0,
                cur.width,
                cur.height
            )
            while (cur.width / 2 > cols && cur.height / 2 > rows) {
                const nx = document.createElement("canvas")
                nx.width = cur.width >> 1
                nx.height = cur.height >> 1
                const c2 = nx.getContext("2d")!
                c2.imageSmoothingQuality = "high"
                c2.drawImage(cur, 0, 0, nx.width, nx.height)
                cur = nx
            }
            const s = document.createElement("canvas")
            s.width = cols
            s.height = rows
            const sx = s.getContext("2d", { willReadFrequently: true })!
            sx.imageSmoothingQuality = "high"
            sx.drawImage(cur, 0, 0, cols, rows)
            let px: Uint8ClampedArray
            try {
                px = sx.getImageData(0, 0, cols, rows).data
            } catch {
                rgb.fill(40)
                return
            } // image host without CORS
            const adj = (v: number) =>
                clamp((v / 255 - 0.5) * P.contrast + 0.5 + P.brightness, 0, 1)
            for (let i = 0; i < n; i++) {
                const r = adj(px[i * 4]),
                    gg = adj(px[i * 4 + 1]),
                    b = adj(px[i * 4 + 2])
                const L = 0.2126 * r + 0.7152 * gg + 0.0722 * b
                rgb[i * 3] = (L + (r - L) * P.saturation) * 255
                rgb[i * 3 + 1] = (L + (gg - L) * P.saturation) * 255
                rgb[i * 3 + 2] = (L + (b - L) * P.saturation) * 255
            }
        }

        const step = (dt: number) => {
            const P = pr.current
            const now = new Uint8Array(n)
            if (P.hover && pointer) {
                const R = P.radius,
                    x = pointer.x,
                    y = pointer.y
                const c0 = Math.max(0, Math.floor((x - R - xOff) / pxp)),
                    c1 = Math.min(cols - 1, Math.floor((x + R - xOff) / pxp))
                const r0 = Math.max(0, Math.floor((y - R - yOff) / pyp)),
                    r1 = Math.min(rows - 1, Math.floor((y + R - yOff) / pyp))
                for (let r = r0; r <= r1; r++)
                    for (let c = c0; c <= c1; c++) {
                        const cx = xOff + c * pxp + P.tileWidth / 2,
                            cy = yOff + r * pyp + P.tileHeight / 2
                        const inside =
                            Math.abs(x - cx) <= pxp / 2 &&
                            Math.abs(y - cy) <= pyp / 2
                        const d = Math.hypot(cx - x, cy - y)
                        if (!inside && d > R) continue
                        const i = r * cols + c
                        now[i] = 1
                        if (!ON[i] && A[i] < 0.05) {
                            K[i] =
                                (Math.random() < 0.5 ? -1 : 1) *
                                (0.55 + Math.random() * 0.45)
                            D[i] =
                                (d / Math.max(1, R)) * 0.14 +
                                Math.random() * 0.05
                        }
                    }
            }
            const flip = P.motion !== "fade",
                rate = dt / Math.max(0.05, P.flipSpeed)
            const kin = 1 - Math.exp(-dt / 0.09),
                kout = 1 - Math.exp(-dt / 0.16)
            let active = false
            for (let i = 0; i < n; i++) {
                ON[i] = now[i]
                if (flip) {
                    if (now[i]) {
                        if (D[i] > 0) D[i] -= dt
                        else if (A[i] < 1) A[i] = Math.min(1, A[i] + rate)
                    } else if (A[i]) {
                        A[i] = Math.max(0, A[i] - rate)
                        D[i] = 0
                    }
                } else if (now[i]) A[i] += (1 - A[i]) * kin
                else if (A[i]) {
                    A[i] -= A[i] * kout
                    if (A[i] < 0.004) A[i] = 0
                }
                if (A[i] || now[i]) active = true
            }
            return active
        }

        const draw = (t: number) => {
            const P = pr.current
            ctx.fillStyle = P.background
            ctx.fillRect(0, 0, w, h)
            const tw = P.tileWidth,
                th = P.tileHeight
            const rp =
                P.reveal && animate ? t / Math.max(0.1, P.revealDuration) : 99
            for (let r = 0; r < rows; r++) {
                const y = yOff + r * pyp
                for (let c = 0; c < cols; c++) {
                    const i = r * cols + c,
                        x = xOff + c * pxp
                    if ((rp - delay[i] * 0.55) / 0.45 <= 0) {
                        ctx.fillStyle = P.emptyTile
                        ctx.fillRect(x, y, tw, th)
                        continue
                    }
                    let R = rgb[i * 3],
                        G = rgb[i * 3 + 1],
                        B = rgb[i * 3 + 2]
                    const q = A[i]
                    const amt = P.motion === "fade" ? q : q > 0.5 ? 1 : 0
                    if (amt) {
                        const k = K[i] * amt * P.tone * 0.55
                        if (k < 0) {
                            const m = 1 + Math.max(-0.85, k)
                            R *= m
                            G *= m
                            B *= m
                        } else {
                            const m = Math.min(0.85, k)
                            R += (255 - R) * m
                            G += (255 - G) * m
                            B += (255 - B) * m
                        }
                    }
                    ctx.fillStyle = `rgb(${R | 0},${G | 0},${B | 0})`
                    if (q && P.motion !== "fade") {
                        const e =
                            q < 0.5
                                ? 2 * q * q
                                : 1 - Math.pow(-2 * q + 2, 2) / 2
                        const sc = Math.max(
                            0.06,
                            Math.abs(Math.cos(Math.PI * e))
                        )
                        if (P.motion === "fold")
                            ctx.fillRect(
                                x + (tw * (1 - sc)) / 2,
                                y,
                                tw * sc,
                                th
                            )
                        else
                            ctx.fillRect(
                                x,
                                y + (th * (1 - sc)) / 2,
                                tw,
                                th * sc
                            )
                    } else ctx.fillRect(x, y, tw, th)
                }
            }
        }

        const tick = (nowMs: number) => {
            const dt = last ? Math.min(0.05, (nowMs - last) / 1000) : 0
            last = nowMs
            const t = (nowMs - t0) / 1000
            const busy = step(dt)
            const revealing =
                pr.current.reveal && t < pr.current.revealDuration + 0.2
            if (busy || revealing || dirty) {
                draw(t)
                dirty = false
            }
            raf = requestAnimationFrame(tick)
        }

        const resize = () => {
            const r = el.getBoundingClientRect()
            w = Math.max(1, r.width)
            h = Math.max(1, r.height)
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            canvas.width = Math.round(w * dpr)
            canvas.height = Math.round(h * dpr)
            canvas.style.width = w + "px"
            canvas.style.height = h + "px"
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            build()
            dirty = true
            if (!animate) draw(99)
        }

        // hover is read from the window, so content layered above the background doesn't block it
        const onMove = (e: PointerEvent) => {
            const r = el.getBoundingClientRect()
            const x = e.clientX - r.left,
                y = e.clientY - r.top
            pointer =
                x >= 0 && y >= 0 && x <= r.width && y <= r.height
                    ? { x, y }
                    : null
        }
        const onLeave = () => {
            pointer = null
        }

        const ro = new ResizeObserver(resize)
        ro.observe(el)
        if (src) {
            const im = new Image()
            im.crossOrigin = "anonymous"
            im.onload = () => {
                img = im
                t0 = performance.now()
                resize()
            }
            im.src = src
        }
        resize()
        if (animate) {
            window.addEventListener("pointermove", onMove, { passive: true })
            document.addEventListener("pointerleave", onLeave)
            raf = requestAnimationFrame(tick)
        }
        return () => {
            ro.disconnect()
            cancelAnimationFrame(raf)
            window.removeEventListener("pointermove", onMove)
            document.removeEventListener("pointerleave", onLeave)
        }
    }, [key, src, isCanvas])

    return (
        <div
            ref={wrap}
            style={{
                ...p.style,
                position: "relative",
                overflow: "hidden",
                background: p.background,
                width: "100%",
                height: "100%",
            }}
        >
            <canvas
                ref={cv}
                style={{ display: "block", position: "absolute", inset: 0 }}
            />
        </div>
    )
}

TileMosaic.defaultProps = {
    tileWidth: 34,
    tileHeight: 20,
    gap: 4,
    saturation: 1.1,
    contrast: 1,
    brightness: 0,
    hover: true,
    motion: "flip",
    radius: 140,
    tone: 0.35,
    flipSpeed: 0.34,
    reveal: true,
    revealDuration: 2.2,
    background: "#0D0D0D",
    emptyTile: "#1A1A18",
}

const d = TileMosaic.defaultProps
addPropertyControls(TileMosaic, {
    image: { type: ControlType.ResponsiveImage, title: "Image" },
    tileWidth: {
        type: ControlType.Number,
        title: "Tile Width",
        min: 4,
        max: 120,
        step: 1,
        unit: "px",
        defaultValue: d.tileWidth,
    },
    tileHeight: {
        type: ControlType.Number,
        title: "Tile Height",
        min: 2,
        max: 80,
        step: 1,
        unit: "px",
        defaultValue: d.tileHeight,
    },
    gap: {
        type: ControlType.Number,
        title: "Gap",
        min: 0,
        max: 20,
        step: 1,
        unit: "px",
        defaultValue: d.gap,
    },
    saturation: {
        type: ControlType.Number,
        title: "Saturation",
        min: 0,
        max: 2,
        step: 0.05,
        defaultValue: d.saturation,
    },
    contrast: {
        type: ControlType.Number,
        title: "Contrast",
        min: 0.3,
        max: 3,
        step: 0.05,
        defaultValue: d.contrast,
    },
    brightness: {
        type: ControlType.Number,
        title: "Brightness",
        min: -0.5,
        max: 0.5,
        step: 0.01,
        defaultValue: d.brightness,
    },
    hover: { type: ControlType.Boolean, title: "Hover", defaultValue: d.hover },
    motion: {
        type: ControlType.Enum,
        title: "Cell Motion",
        options: ["flip", "fold", "fade"],
        optionTitles: ["Flip", "Fold sideways", "Fade"],
        defaultValue: d.motion,
        hidden: (p: any) => !p.hover,
    },
    radius: {
        type: ControlType.Number,
        title: "Radius",
        min: 10,
        max: 600,
        step: 5,
        unit: "px",
        defaultValue: d.radius,
        hidden: (p: any) => !p.hover,
    },
    tone: {
        type: ControlType.Number,
        title: "Tone",
        min: 0,
        max: 1,
        step: 0.05,
        defaultValue: d.tone,
        hidden: (p: any) => !p.hover,
    },
    flipSpeed: {
        type: ControlType.Number,
        title: "Flip Speed",
        min: 0.12,
        max: 1,
        step: 0.02,
        unit: "s",
        defaultValue: d.flipSpeed,
        hidden: (p: any) => !p.hover || p.motion === "fade",
    },
    reveal: {
        type: ControlType.Boolean,
        title: "Reveal on Load",
        defaultValue: d.reveal,
    },
    revealDuration: {
        type: ControlType.Number,
        title: "Reveal Time",
        min: 0.4,
        max: 6,
        step: 0.1,
        unit: "s",
        defaultValue: d.revealDuration,
        hidden: (p: any) => !p.reveal,
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: d.background,
    },
    emptyTile: {
        type: ControlType.Color,
        title: "Empty Tile",
        defaultValue: d.emptyTile,
    },
})
