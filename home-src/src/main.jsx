import React from "react"
import { createRoot } from "react-dom/client"
import App from "./App.jsx"
import "./global.css"

// Framer's page declares its own text-style fonts (Newsreader 400, Special Gothic 400, Geist Mono 400,
// Bricolage Grotesque 300/400/500) as Google's static instances, after the components' variable
// fonts, so those weights render without an optical-size axis. assets/fonts/framer-page-fonts.css
// holds the same faces; appending it to <body> puts it after every stylesheet the components add to
// <head>, which reproduces Framer's glyph widths and line breaks.
const addPageFonts = () => {
  const link = document.createElement("link")
  link.rel = "stylesheet"
  link.href = `${import.meta.env.BASE_URL}assets/fonts/framer-page-fonts.css`
  document.body.appendChild(link)
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addPageFonts)
else addPageFonts()

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
