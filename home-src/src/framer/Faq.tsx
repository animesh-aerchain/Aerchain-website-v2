// FAQ: questions, answered. Title on the left (it stays in view), the questions on the right.
// One open at a time; the answer opens smoothly. A blank line in an answer starts a new paragraph.

import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type Item = { q: string; a: string; linkLabel?: string; linkUrl?: string }
type Props = {
    kicker: string
    title: string
    note: string
    contactLabel: string
    contactUrl: string
    items: Item[]
    openFirst: boolean
    bg: string
    fg: string
    muted: string
    faint: string
    rule: string
    accent: string
    displayFont: string
    monoFont: string
    style?: React.CSSProperties
}

const ITEMS: Item[] = [
    {
        q: "What is Aerchain?",
        a: "Aerchain makes Spend OS, the operating system for every dollar your enterprise spends.\n\nMost procurement software waits for you to act. Spend OS doesn't. It runs the operational work on its own, brings everything your enterprise knows to every decision, and spots the next opportunity before anyone thinks to look. It comes to you only when a decision truly needs you.",
    },
    {
        q: "What problem does Aerchain solve?",
        a: "Every wave of procurement technology solved a data problem. Excel digitised information. RPA automated set steps. Orchestrators connected systems and workflows. Each made data easier to store, move or reach. None of them made it think.\n\nA decade of pricing history, negotiation outcomes and category trends sits inside your systems, and nothing puts it to work. Spend OS closes that gap. Procurement has never lacked talent, only a system that lets that talent think instead of getting stuck in grunt work.",
    },
    {
        q: "How does Aerchain work with our existing systems?",
        a: "Aerchain connects to your P2P, ERP, CLM, catalogs, vendor discovery and enterprise data systems. It adds an intelligent execution layer on top, so nothing gets ripped out.",
        linkLabel: "Explore integrations →",
        linkUrl: "",
    },
    {
        q: "Is Aerchain built for enterprise procurement?",
        a: "Yes. Aerchain is built for complex, high-stakes enterprise environments, with governance, security, auditability and human oversight built into how agents work. It runs in production with global enterprises such as Unilever, JDE Peet's and Meta.",
    },
    {
        q: "What makes Aerchain different from other sourcing software?",
        a: "Enterprises like Reliance, AB InBev and EGA have evaluated Aerchain against nearly every other option, and they choose it for the outcomes.\n\nSpend OS owns category strategy end to end. It defines the strategy, prescribes action as markets move, and executes down to the individual commodity, without anyone having to ask.",
    },
    {
        q: "Why does this matter now?",
        a: "Because procurement finally gets to think.\n\nBrilliant procurement minds still spend hours comparing three quotes in three formats. With Aerchain, that work disappears. What's left is the work you were hired for: the negotiations, the category strategy, the call only a person can make. Autonomous when it can be. Human where it should be.",
    },
]

export default function FAQ(props: Props) {
    const p = { ...FAQ.defaultProps, ...props } as Props
    const items = p.items && p.items.length ? p.items : ITEMS
    const [open, setOpen] = React.useState<number>(p.openFirst ? 0 : -1)

    const vars = {
        "--bg": p.bg,
        "--fg": p.fg,
        "--muted": p.muted,
        "--faint": p.faint,
        "--rule": p.rule,
        "--accent": p.accent,
        "--display": p.displayFont,
        "--mono": p.monoFont,
    } as React.CSSProperties

    return (
        <section className="fq" style={{ ...vars, ...p.style }}>
            <style>{CSS}</style>
            <div className="l">
                <div className="kk">{p.kicker}</div>
                <h2>{p.title}</h2>
                {p.note && <p>{p.note}</p>}
                {p.contactLabel && (
                    <a className="more" href={p.contactUrl || undefined}>
                        {p.contactLabel}
                    </a>
                )}
            </div>
            <div className="list">
                {items.map((it, i) => {
                    const on = open === i
                    const id = `fq-${i}`
                    return (
                        <div className={"it" + (on ? " on" : "")} key={i}>
                            <button
                                aria-expanded={on}
                                aria-controls={id}
                                onClick={() => setOpen(on ? -1 : i)}
                            >
                                <span className="no">
                                    {String(i + 1).padStart(2, "0")}
                                </span>
                                <span className="q">{it.q}</span>
                                <i className="pm" aria-hidden="true" />
                            </button>
                            <div className="ans" id={id} role="region">
                                <div className="in">
                                    {(it.a || "")
                                        .split(/\n\s*\n/)
                                        .map((para, k) => (
                                            <p key={k}>{para}</p>
                                        ))}
                                    {it.linkLabel && (
                                        <a
                                            className="more sm"
                                            href={it.linkUrl || undefined}
                                        >
                                            {it.linkLabel}
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </section>
    )
}

const CSS = `
.fq{width:100%;box-sizing:border-box;background:var(--bg);color:var(--fg);font-family:var(--display);display:grid;grid-template-columns:minmax(0,4fr) minmax(0,7fr);gap:64px;align-items:start;container-type:inline-size}
.fq *{box-sizing:border-box}
@container (max-width:860px){.fq{grid-template-columns:1fr;gap:32px}.fq .l{position:static}}
.fq .l{position:sticky;top:120px}
.fq .kk{display:flex;align-items:center;gap:10px;font:500 12px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.fq .kk:before{content:"";width:10px;height:10px;box-shadow:inset 0 0 0 1.5px var(--fg)}
.fq h2{margin:14px 0 0;font-size:52px;font-weight:500;letter-spacing:-.04em;line-height:1.02}
.fq .l p{margin:18px 0 0;color:var(--muted);font-size:16px;line-height:1.6;max-width:32ch}
.fq .more{display:inline-flex;width:max-content;margin-top:24px;font:500 16px var(--display);color:var(--fg);text-decoration:none;border-bottom:1px solid currentColor;padding-bottom:2px}
.fq .more.sm{margin-top:4px;font-size:15px}
.fq .list{border-top:1px solid var(--rule)}
.fq .it{border-bottom:1px solid var(--rule)}
.fq button{all:unset;box-sizing:border-box;width:100%;cursor:pointer;display:grid;grid-template-columns:44px minmax(0,1fr) 20px;align-items:center;gap:12px;padding:26px 0}
.fq button:focus-visible{outline:2px solid var(--fg);outline-offset:4px}
.fq .no{font:500 11px var(--mono);letter-spacing:.12em;color:var(--faint);transition:color .25s}
.fq .q{font-size:22px;font-weight:500;letter-spacing:-.025em;line-height:1.25}
.fq .it.on .no{color:var(--fg)}
.fq .pm{position:relative;width:14px;height:14px;justify-self:end}
.fq .pm:before,.fq .pm:after{content:"";position:absolute;left:0;right:0;top:50%;height:1.5px;margin-top:-.75px;background:var(--fg);transition:transform .35s cubic-bezier(.2,.7,.2,1)}
.fq .pm:after{transform:rotate(90deg)}
.fq .it.on .pm:after{transform:rotate(0deg)}
.fq button:hover .q{opacity:.7}
.fq .ans{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.2,.7,.2,1)}
.fq .it.on .ans{grid-template-rows:1fr}
.fq .in{overflow:hidden;padding-left:56px;padding-right:32px}
.fq .in p{margin:0 0 14px;color:var(--muted);font-size:16.5px;line-height:1.65;max-width:62ch}
.fq .in > :last-child{margin-bottom:28px}
@container (max-width:560px){.fq .in{padding-left:0;padding-right:0}.fq button{grid-template-columns:32px minmax(0,1fr) 16px}.fq h2{font-size:38px}.fq .q{font-size:19px}}
`

FAQ.defaultProps = {
    kicker: "FAQ",
    title: "Questions, answered.",
    note: "Anything else, our team will walk you through it.",
    contactLabel: "Talk to us →",
    contactUrl: "",
    items: ITEMS,
    openFirst: true,
    bg: "#F7F9FB",
    fg: "#191B1D",
    muted: "#5B6065",
    faint: "#91979E",
    rule: "#E1E6EB",
    accent: "#FF5A1F",
    displayFont: "'Bricolage Grotesque', 'Helvetica Neue', Arial, sans-serif",
    monoFont: "'Geist Mono', ui-monospace, Menlo, monospace",
}

const col = (title: string) => ({ type: ControlType.Color, title })
addPropertyControls(FAQ, {
    kicker: { type: ControlType.String, title: "Kicker" },
    title: { type: ControlType.String, title: "Title", displayTextArea: true },
    note: { type: ControlType.String, title: "Note", displayTextArea: true },
    contactLabel: { type: ControlType.String, title: "Contact Label" },
    contactUrl: { type: ControlType.Link, title: "Contact Link" },
    items: {
        type: ControlType.Array,
        title: "Questions",
        control: {
            type: ControlType.Object,
            controls: {
                q: { type: ControlType.String, title: "Question" },
                a: {
                    type: ControlType.String,
                    title: "Answer",
                    displayTextArea: true,
                },
                linkLabel: { type: ControlType.String, title: "Link Label" },
                linkUrl: { type: ControlType.Link, title: "Link" },
            },
        },
        defaultValue: ITEMS,
    },
    openFirst: { type: ControlType.Boolean, title: "Open First" },
    bg: col("Background"),
    fg: col("Text"),
    muted: col("Muted"),
    faint: col("Faint"),
    rule: col("Rule"),
    accent: col("Accent"),
    displayFont: { type: ControlType.String, title: "Display Font" },
    monoFont: { type: ControlType.String, title: "Mono Font" },
})
