import React from "react"
import "./Ticker.css"

// Framer tickerEffect: a row that moves left at `velocity` px/s forever (hover does not slow it,
// not draggable). Built as N copies of the item set in one flex track; the track moves by exactly
// one set (set width + gap) per loop, so the seam is invisible. Sizes are static, so the shift is
// computed here and no measuring is needed. Reduced motion: static (see CSS).
//
// items: [{ key, width, height?, cell?: number, src, alt, fit? }]
//   width/height: the image box; cell: optional wider cell the image is centred in.
export default function Ticker({ items, gap = 10, velocity = 50, copies = 3, className = "", style, label }) {
  const setWidth = items.reduce((s, it) => s + (it.cell || it.width), 0) + gap * items.length
  const duration = setWidth / velocity
  const track = []
  for (let c = 0; c < copies; c++) {
    items.forEach((it, i) => {
      const w = it.cell || it.width
      track.push(
        <li
          key={`${c}-${i}`}
          className="ticker__item"
          aria-hidden={c > 0 ? "true" : undefined}
          style={{ width: w, height: it.cellHeight || it.height }}
        >
          <img
            src={it.src}
            alt={c > 0 ? "" : it.alt}
            width={Math.round(it.width)}
            height={Math.round(it.height)}
            loading="lazy"
            decoding="async"
            draggable="false"
            style={{ width: it.width, height: it.height, objectFit: it.fit || "cover" }}
          />
        </li>
      )
    })
  }
  return (
    <div className={`ticker ${className}`} style={style} aria-label={label} role={label ? "group" : undefined}>
      <ul
        className="ticker__track"
        style={{ gap, "--ticker-shift": `-${setWidth}px`, "--ticker-dur": `${duration}s` }}
      >
        {track}
      </ul>
    </div>
  )
}
