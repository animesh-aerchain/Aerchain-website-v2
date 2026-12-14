// Minimal stand-in for Framer's "framer" package so Framer code components run unchanged.
// In Framer, property-control defaultValues are injected as props at runtime. Reproduce that by
// copying them into defaultProps (a component's own defaultProps win).
export function addPropertyControls(Component, controls) {
  const d = {}
  for (const [k, c] of Object.entries(controls || {})) if (c && "defaultValue" in c) d[k] = c.defaultValue
  Component.defaultProps = { ...d, ...(Component.defaultProps || {}) }
  Component.__controls = controls
}
export const ControlType = new Proxy({}, { get: (_, k) => String(k) })
export const RenderTarget = { canvas: "CANVAS", preview: "PREVIEW", export: "EXPORT", thumbnail: "THUMBNAIL", current: () => "PREVIEW", hasRestrictions: () => false }
export function useIsStaticRenderer() { return false }
export const Frame = (p) => p.children ?? null
