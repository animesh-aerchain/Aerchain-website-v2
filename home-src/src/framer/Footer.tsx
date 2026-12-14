// Footer: five link columns, the wordmark big and drawn in the brand's 2:1 lines, then legal, social and copyright.
// Columns are editable: a title and comma-separated links. Drop the real logo in "Logo" to replace the lined wordmark.

import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type Col = { title: string; links: string }
type Props = {
    columns: Col[]
    wordmark: string
    logo?: { src?: string } | string
    legal: string
    social: string
    copyright: string
    bg: string
    fg: string
    muted: string
    faint: string
    rule: string
    mark: string
    padX: number
    displayFont: string
    monoFont: string
    style?: React.CSSProperties
}

const COLS: Col[] = [
    {
        title: "Product",
        links: "Spend OS, Intake, Sourcing, Bid analysis, Negotiation, E-auction, Award, Integrations",
    },
    {
        title: "Solutions",
        links: "Tail spend, Sourcing events, Category strategy, Supplier onboarding, Contract renewals",
    },
    {
        title: "Trust",
        links: "Security, Trust Center, Data privacy, Responsible AI",
    },
    {
        title: "Resources",
        links: "Customer stories, Blog, Guides, Events, Press",
    },
    { title: "Company", links: "About, Careers, Contact, Book a demo" },
]

const split = (s: string) =>
    (s || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)

export default function Footer(props: Props) {
    const p = { ...Footer.defaultProps, ...props } as Props
    const cols = p.columns && p.columns.length ? p.columns : COLS
    const logo = typeof p.logo === "string" ? p.logo : p.logo?.src
    const vars = {
        "--bg": p.bg,
        "--fg": p.fg,
        "--muted": p.muted,
        "--faint": p.faint,
        "--rule": p.rule,
        "--mark": p.mark,
        "--px": `${p.padX}px`,
        "--display": p.displayFont,
        "--mono": p.monoFont,
        "--n": cols.length,
    } as React.CSSProperties

    return (
        <footer className="ft" style={{ ...vars, ...p.style }}>
            <style>{CSS}</style>
            <nav className="cols" aria-label="Footer">
                {cols.map((c) => (
                    <div className="col" key={c.title}>
                        <h4>{c.title}</h4>
                        <ul>
                            {split(c.links).map((l) => (
                                <li key={l}>
                                    <a>{l}</a>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>
            <div className="wm" aria-label={p.wordmark}>
                {logo ? (
                    <img src={logo} alt={p.wordmark} />
                ) : (
                    <span className="lined">{p.wordmark}</span>
                )}
            </div>
            <div className="bar">
                <div className="lg">
                    {split(p.legal).map((l) => (
                        <a key={l}>{l}</a>
                    ))}
                </div>
                <div className="so">
                    {split(p.social).map((l) => (
                        <a key={l}>{l}</a>
                    ))}
                </div>
                <div className="cp">{p.copyright}</div>
            </div>
        </footer>
    )
}

const CSS = `
.ft{width:100%;box-sizing:border-box;background:var(--bg);color:var(--fg);font-family:var(--display);padding:72px var(--px) 32px;container-type:inline-size}
.ft *{box-sizing:border-box}
.ft a{color:inherit;text-decoration:none;cursor:pointer;transition:color .2s}
.ft .cols{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:32px}
.ft h4{margin:0 0 20px;font:500 11px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--faint);display:flex;align-items:center;gap:9px}
.ft h4:before{content:"";width:7px;height:7px;background:var(--faint)}
.ft ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:11px}
.ft li a{font-size:15px;color:var(--muted)}
.ft li a:hover,.ft .bar a:hover{color:var(--fg)}
.ft .wm{margin:96px 0 56px;display:flex;justify-content:center}
.ft .wm img{width:min(100%,960px);height:auto;display:block}
/* the wordmark, set huge and cut into the brand's parallel lines (2:1, stroke to gap) */
.ft .lined{display:block;width:100%;text-align:center;font-weight:600;letter-spacing:-.06em;line-height:.8;font-size:clamp(72px,19cqw,300px);color:var(--mark);
  -webkit-mask:repeating-linear-gradient(180deg,#000 0 calc(1cqw + 4px),transparent calc(1cqw + 4px) calc(1.5cqw + 6px));
  mask:repeating-linear-gradient(180deg,#000 0 calc(1cqw + 4px),transparent calc(1cqw + 4px) calc(1.5cqw + 6px))}
.ft .bar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:24px;padding-top:24px;border-top:1px solid var(--rule);font-size:13.5px;color:var(--muted)}
.ft .lg,.ft .so{display:flex;flex-wrap:wrap;gap:20px}
.ft .cp{justify-self:end;font:500 11px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--faint)}
@container (max-width:900px){.ft .cols{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:40px}.ft .bar{grid-template-columns:1fr}.ft .cp{justify-self:start}.ft .wm{margin:64px 0 40px}}
`

Footer.defaultProps = {
    columns: COLS,
    wordmark: "aerchain",
    legal: "Terms of use, Privacy policy, Cookie policy, Security policy, Cookie settings",
    social: "LinkedIn, X, YouTube",
    copyright: "© 2026 Aerchain. All rights reserved.",
    bg: "#121212",
    fg: "#EDEDE7",
    muted: "#9B9B93",
    faint: "#64645E",
    rule: "#262626",
    mark: "#EDEDE7",
    padX: 80,
    displayFont: "'Bricolage Grotesque', 'Helvetica Neue', Arial, sans-serif",
    monoFont: "'Geist Mono', ui-monospace, Menlo, monospace",
}

const col = (title: string) => ({ type: ControlType.Color, title })
addPropertyControls(Footer, {
    columns: {
        type: ControlType.Array,
        title: "Columns",
        maxCount: 6,
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Title" },
                links: {
                    type: ControlType.String,
                    title: "Links",
                    displayTextArea: true,
                },
            },
        },
        defaultValue: COLS,
    },
    wordmark: { type: ControlType.String, title: "Wordmark" },
    logo: { type: ControlType.ResponsiveImage, title: "Logo" },
    legal: { type: ControlType.String, title: "Legal", displayTextArea: true },
    social: { type: ControlType.String, title: "Social" },
    copyright: { type: ControlType.String, title: "Copyright" },
    padX: {
        type: ControlType.Number,
        title: "Side Padding",
        min: 0,
        max: 200,
        step: 1,
        unit: "px",
    },
    bg: col("Background"),
    fg: col("Text"),
    muted: col("Muted"),
    faint: col("Faint"),
    rule: col("Rule"),
    mark: col("Wordmark Colour"),
    displayFont: { type: ControlType.String, title: "Display Font" },
    monoFont: { type: ControlType.String, title: "Mono Font" },
})
