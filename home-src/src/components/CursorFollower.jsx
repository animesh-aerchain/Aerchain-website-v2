import React, { useEffect, useState } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

// Framer component iaVX1E8yI "cursor aerchain": a 17.25px square with a 4px brand border.
// Used as customCursor (follow, placement bottom, alignment centre, offset 20/20) on sections
// that opt in with [data-cursor]. The native cursor stays visible; the square trails below it.
const SIZE = 17.25
const OFFSET_X = 20
const OFFSET_Y = 20
const SPRING = { stiffness: 500, damping: 40 }

function canUse() {
  if (typeof window === "undefined" || !window.matchMedia) return false
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

export default function CursorFollower() {
  const [enabled, setEnabled] = useState(canUse)
  const [visible, setVisible] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, SPRING)
  const sy = useSpring(y, SPRING)

  useEffect(() => {
    if (!window.matchMedia) return
    const queries = [
      window.matchMedia("(hover: hover) and (pointer: fine)"),
      window.matchMedia("(prefers-reduced-motion: reduce)"),
    ]
    const update = () => setEnabled(canUse())
    queries.forEach((q) => q.addEventListener?.("change", update))
    return () => queries.forEach((q) => q.removeEventListener?.("change", update))
  }, [])

  useEffect(() => {
    if (!enabled) {
      setVisible(false)
      return
    }
    let first = true
    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return
      // placement bottom + alignment centre: square's top-centre sits at pointer + offset
      const nx = e.clientX + OFFSET_X - SIZE / 2
      const ny = e.clientY + OFFSET_Y
      if (first) {
        // jump on first sight so it does not fly in from the corner
        sx.jump(nx)
        sy.jump(ny)
        first = false
      }
      x.set(nx)
      y.set(ny)
      const over = !!(e.target && e.target.closest && e.target.closest("[data-cursor]"))
      setVisible(over)
    }
    const onLeave = () => setVisible(false)
    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        x: sx,
        y: sy,
        width: SIZE,
        height: SIZE,
        border: "4px solid rgb(245, 90, 0)",
        boxSizing: "border-box",
        pointerEvents: "none",
        zIndex: 50,
        opacity: visible ? 1 : 0,
        transition: "opacity 0.15s linear",
      }}
    />
  )
}
