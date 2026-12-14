# PLAN — static rebuild of Framer page `/page-11` (Aerchain homepage)

Source: Framer project `a75TZo3TqHAxTxffH98w`, page node `NuOjhOUUn`. **Framer is strictly read-only** (never patch / insert / remove / publish).
Everything below was read from the Framer tree on 2026-12-14. Where the tree and the published site disagree it is called out.

---

## 0. Read this first (facts that change how you build)

1. **The Framer "Phone" breakpoint (everything < 1200 px, so iPad too) is broken in Framer itself.** Only 4 overrides exist on it (nav width, hero variant, two containers set to `1fr`). Most sections keep a fixed `1440px` inner frame inside an `overflow: clip` parent, so on the live site at 390 px and 1024 px the content is centre-cropped (see `ref/live-390x844-full.jpg`, `ref/live-1024x1366-full.jpg`). **Do not reproduce the cropping.** For < 1200 px we build a proper fluid layout (rules in §3) using the same content, type and colours. The reference for < 1200 is therefore "same design, made to fit", not a pixel match.
2. **≥ 1200 px is a pixel-match target.** References: `ref/framer-1440-full.jpg` (1440), `ref/live-1200x900-full.jpg`, `ref/live-1366x1024-full.jpg`.
3. **Almost all section content lives in code components.** Canvas-built parts are only: nav, hero text/CTA, "Trusted by" logo strip, the black wedge image, and the final CTA text/button. Sections that the brief listed as "VerticalFlow" hosts contain VerticalFlow only inside `visible:false` frames — **VerticalFlow is not rendered anywhere on this page; do not port it.**
4. **Two top-level frames render nothing** (`byrFsQwqv` "spendOs", `FEfS28oKq` with bob.png fill): their only visible child is a 0-px-high frame, so their height is 0. Keep them only as empty anchors (`<div id="spendos">`). `bob.png` is not visible on the page. `xhFDDV8Ph` is 0 px high. `qNdsNlwiM` is hidden.
5. **The hero uses a video** (blocker, see §9). Video bytes cannot be downloaded in this sandbox.
6. **The nav scroll-variant switch never fires**: its targets `Ssb3hYept` / `dC4KqnpqI` do not exist in the project. The nav stays in its default (dark glass) variant for the whole page. Implement the variant as CSS anyway (§5) but do not wire a trigger.
7. **No canvas element on this page has a link, appear effect, hover effect or scroll effect.** All motion comes from: code components, the logo ticker, the hero video, the custom cursor.

---

## 1. Architecture (scaffold exists at `/home/user/fhome`, keep it)

- Vite 5 + React 18 + framer-motion 11. `vite.config.js`: `base: "./"`, alias `framer` → `src/framer-shim/index.js`, build to `dist/` with `assetsDir: "home-assets"`.
- `src/framer/<FileName>.tsx` — each Framer code file copied **verbatim** (read with `(await api.files.read("X14.tsx")).source`; fetch in chunks with `withLineNumbers(a,b)` if the result is too large, then reassemble exactly). Do not edit these files. If a change is unavoidable, mark it `// PATCH(<reason>)` and list it in your hand-back.
- `src/sections/NN-name.jsx` — one default-exported component per section. `src/App.jsx` renders them in order. `src/main.jsx` mounts. `src/global.css` global styles.
- Static images: `public/assets/*` (already saved, §8). Reference them as `` `${import.meta.env.BASE_URL}assets/<file>` `` (base is `./`).

### 1.1 Shim change (Package A owns)
In Framer, property-control `defaultValue`s are injected as props at runtime. With a no-op `addPropertyControls` those defaults are lost. Change the shim so that defaults survive:

```js
export function addPropertyControls(Component, controls) {
  const d = {}
  for (const [k, c] of Object.entries(controls || {})) if (c && "defaultValue" in c) d[k] = c.defaultValue
  Component.defaultProps = { ...d, ...(Component.defaultProps || {}) }
  Component.__controls = controls
}
```
Keep `ControlType` proxy and `RenderTarget.current() === "PREVIEW"`. (React 18.3 logs a dev-only deprecation warning for `defaultProps` on function components; acceptable.)

### 1.2 Image props
Controls of type `ResponsiveImage` receive an **object** in Framer (`{ src, srcSet?, alt? }`), `Image` controls receive a string. Before passing an image prop, open the copied file and check how it reads the prop (`props.x?.src` vs `props.x`) and pass the matching shape. In §4 image props are written as `{ "src": "assets/…" }`; adapt if the file expects a string.

### 1.3 Fonts
Families/weights used by the page:

| Family | Where | Weights / axes |
|---|---|---|
| Newsreader | hero H1, all section titles inside code components, CTA title | variable, `opsz 6..72`, `wght 200..800` (used: 280, 300, 400) |
| Special Gothic | hero sub-line, CTA body + button, code components | `wght 400..700` |
| Geist Mono | labels inside code components, footer | 400, 500 |
| Bricolage Grotesque | "Trusted by", buttons, hero (<1200 variant), quotes, FAQ, footer | `opsz 12..96`, `wght 400..700` |
| Inter | nav links (Framer default font, 400) | 400 |
| Inter Display | nav wordmark "Aerchain" (400) | not on Google Fonts → use `"Inter Display","Inter",sans-serif` with Inter 400 |

Load once in `index.html` (Package A):
`https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..800&family=Special+Gothic:wght@400..700&family=Geist+Mono:wght@400;500&family=Bricolage+Grotesque:opsz,wght@12..96,400..700&family=Inter:wght@400;500&display=swap`
Code components also inject their own `<link>` when `loadFonts` is true — harmless duplicates, leave as is.

### 1.4 Global CSS (Package A owns `src/global.css`)
- `*,*::before,*::after{box-sizing:border-box}`; `html,body{margin:0}`; `body{background:#fff; overflow-x:clip; -webkit-font-smoothing:antialiased}`; `p,h1,h2,h3{margin:0}`.
- **Never put `overflow:hidden/clip` on an ancestor of a sticky code component in the block axis** (Sas.tsx, A.tsx, N1.tsx use `position: sticky` + `100vh` scroll tracks). Use `overflow-x: clip` only (not `hidden`, which creates a scroll container and kills sticky).
- Tokens: `--brand: rgb(245,90,0)`; `--ink-dark: rgb(25,27,29)`; `--beige: rgb(238,237,230)`; `--pad: 72px` (≥1200), `40px` (768–1199), `20px` (<768).
- `.container{width:100%;max-width:1440px;margin-inline:auto;padding-inline:var(--pad)}`.
- Framer text defaults when a node sets nothing: Inter 400, 16 px, line-height 1.2em, colour black, `white-space: pre-wrap`.

---

## 2. Page order and files

| # | Framer node | File | What |
|---|---|---|---|
| 00 | `w8RIu125S` (component `BHcRkYJyR`) | `src/sections/00-nav.jsx` | fixed nav |
| 01 | `zQmm2OIZy` (component `oK7ljVHYS`) | `01-hero.jsx` | hero, 90vh |
| 02 | `NBBOKUh81` | `02-logos.jsx` | "Trusted by" ticker |
| 03 | `g79iA7kZk` | `03-flow.jsx` | SpendOSFlow (X14.tsx) + wedge |
| 04 | `sbTGLDWOL` | `04-bento.jsx` | SpendOSBento (Sas.tsx) |
| – | `byrFsQwqv`, `FEfS28oKq` | in App.jsx | empty 0-height anchors (`id="spendos"`) |
| 05 | `tSyPOkHjL` | `05-knowledge.jsx` | KnowledgeHubScroll (A.tsx) |
| 06 | `fe9oqc5NT` (component `Z6CCqpnJP`) | `06-agents.jsx` | AgentGrid (N1.tsx) |
| 07 | `uunH80ENV` | `07-quotes.jsx` | CustomerQuotes (As.tsx) |
| 08 | `n4VgxrLlf` | `08-industry.jsx` | IndustryPicker (X19_1.tsx) |
| 09 | `Ps3w0uswH` | `09-faq.jsx` | FAQ (Faq.tsx) |
| 10 | `mvnLBRmu4` | `10-cta.jsx` | TileMosaic (Bg.tsx) + CTA text |
| 11 | `TCdlFnMfj` | `11-footer.jsx` | Footer (Footer.tsx) |

Page root (`l2CE7iSw3`): vertical stack, gap 0, align centre, fill `#fff`, `overflow: clip` (implement as `overflow-x: clip`).
11 visible sections + nav.

Approximate vertical extents at 1440 (from `ref/framer-1440-full.jpg`, cropped to `ref/sections-1440/*.jpg`): hero 0–810 · logos 810–960 · flow 960–2080 · bento 2080–≈5700 · knowledge ≈5700–≈9500 · agents ≈9500–10985 · quotes 10985–12320 · industry 12320–13560 · faq 13560–14490 · cta 14490–15316 · footer 15316–16427. Bento, knowledge hub and agents are scroll-driven sticky tracks; a full-page screenshot only shows one state of each.

---

## 3. Responsive rules

Our breakpoints: **Desktop ≥ 1440**, **"1200" 1200–1439.98**, **Small < 1200** (iPad landscape 1180 and portrait 768–1024, phones).

- Section pattern in Framer: full-width section → inner frame named "1440" with `width:1440px; max-width:1440px; padding: 0 72px`. Build every inner frame as `.container` (fluid, max 1440). At ≥1440 this equals Framer; at 1200–1439 it equals what Framer shows where the frame is `1fr` and is strictly better where Framer crops.
- Small (<1200): same `.container`, `--pad` 40 px (768–1199) / 20 px (<768). Section vertical paddings: keep 120 px ≥1200; 96 px for 768–1199; 72 px < 768.
- Code components are width-responsive on their own (ResizeObserver + props such as `titleSizeMobile`, `headingSizeMobile`, `breakpoint: 900`, `splitBelow: 1000`). Give them a fluid parent and do not override their internals. After wiring, check each one at 390, 768, 1024, 1180 for overflow; if a component overflows horizontally, fix in the section wrapper first (min-width:0, overflow-x:clip on the wrapper **only if** the component has no sticky descendants).
- iPad landscape 1200–1366 falls in the "1200" breakpoint; iPad landscape 1180 and iPad portrait fall in Small.
- Touch devices: disable the custom cursor (`@media (hover:none),(pointer:coarse)`).
- Reduced motion: code components already honour `prefers-reduced-motion`/`useReducedMotion`. Our own pieces: stop the ticker, pause the hero video (show poster), hide the cursor follower.
- `90vh` hero: use `height: 90vh; height: 90svh` and `min-height: 560px`.

---

## 4. Sections

Notation: `dir` stack direction, `gap`, `pad` = top right bottom left, colours as in Framer.

### 00 — Nav (`w8RIu125S`, component `BHcRkYJyR` "topo nav")
See §5 for full structure. Page instance: `position: fixed; top:0; left:0; right:0; z-index:7; height:auto`. Width 1440 px in Framer (right-pinned); build as `left:0; right:0`.

### 01 — Hero (`zQmm2OIZy`, component `oK7ljVHYS` "section 1")
See §6. Instance: `height: 90vh; width: 100%; id="section_01"`. Variant per breakpoint: Desktop `GcYi0rgCP`, 1200 `GjWbPBicF`, Small `jA9Amip7B`.

### 02 — Trusted-by strip (`NBBOKUh81`)
- Section: bg `rgb(238,237,230)`, vertical, align centre, `id="4th_fold_09"` (Framer reuses this id on 8 sections — do **not** emit duplicate ids; emit it here only). Custom cursor on (§7).
- Inner `RnPQcx5Lq` `.container` (pad 0 72), vertical, gap 46, align start. Its only visible child:
- Row `GWIxbSxyg`: height 150 px, horizontal, gap 24, align centre, `overflow: clip`, width 100 %.
  - Text `DWbrxrZ0f`: "Trusted by" — Bricolage Grotesque 400, 16 px, line-height 120 %, black, no wrap.
  - Ticker `rSR17SQcw`: `flex:1`, opacity 0.54, radius 10, overflow clip, horizontal, gap 10, items centred. **tickerEffect**: velocity 50 px/s, moving left, hoverModifier 100 % (no slow-down on hover), not draggable, default direction. Implement as a duplicated track with `@keyframes` translateX(0 → −50 %) linear infinite; duration = (trackWidth/2)/50 s (10 items × (125.73+10) = 1357.3 px → 27.15 s).
  - 10 items, each 125.73 × 80 px (aspect 1.57), image `object-fit: cover` (images are 877×558, same aspect), in this order: `logo-meta.png`, `logo-wework.png`, `logo-reliance.png`, `logo-unilever.png`, `logo-nse.png`, `logo-tata-communications.png`, `logo-hcg.png`, `logo-ega.png`, `logo-jde-peets.png`, `logo-jio.png` (dark-grey artwork on transparent).
- Other children: two hidden SVGs, a 0-height frame, a hidden frame — skip.
- Small: same; row height 110 px < 768; "Trusted by" stays left, ticker fills the rest.

### 03 — "The same request, without the chase." (`g79iA7kZk`)
- Section: bg `rgb(238,237,230)`, vertical, align centre, `position: relative`, overflow clip (x only). Custom cursor on.
- Inner `Uy30pRRea` `.container`, pad **0 72 120 72**, vertical, gap 46.
- Code component `cYlwPvdid` → `src/framer/X14.tsx` (`SpendOSFlow`, 1948 lines; imports react, framer, framer-motion; uses `useReducedMotion`, ResizeObserver). Width 100 %, height auto. Props:
```json
{"title":"The same request,","titleLine2":"without the chase.","titleSize":48,"titleSizeMobile":34,"titleWeight":280,"titleSpacing":-0.01,"titleLeading":1.1,"steps":true,"subtitle":"A laptop order, start to finish. See how it moves today, and how it moves on Aerchain.","oldLabel":"Old way","newLabel":"Aerchain way","oldCaption":"Six tools. Four approvers. Two weeks.","newCaption":"One connected flow. One human decision.","theme":"Light","start":"Play old → Aerchain","accent":"#FF5A1F","background":"","loadFonts":true}
```
- Wedge image `afW8KHvjw`: `position:absolute; left:0; bottom:-3px; width:170px; height:50px; z-index:1`, `assets/wedge-black.png` (340×100, near-black parallelogram that visually joins the dark section below). See bottom-left of `ref/sections-1440/03-flow.jpg`.
- Small: keep wedge at 120×35 px < 768.

### 04 — "SpendOS changes three things." (`sbTGLDWOL` "z")
- Section: bg `rgb(25,27,29)`, vertical, align centre, gap 40, pad **120 0 0 0**. Framer has overflow clip here — implement with **no overflow rule in the block axis** (sticky inside). No custom cursor.
- Inner `aIfoTR4Mj`: Framer width 1440 fixed, **no horizontal padding**, pad 0 0 80 0, vertical. Build `width:100%; max-width:1440px; margin-inline:auto`.
- Code component `pi8UlgCpX` → `src/framer/Sas.tsx` (`SpendOSBento`, 2326 lines; framer-motion `useScroll`, `position: sticky`, `100vh`). Width 100 %. Props:
```json
{"tiles":true,"tileStrength":0.1,"theme":"Dark","buttonLabel":"Explore SpendOS","buttonLink":"spendos.html","ctaLabel":"See what SpendOS reads","ctaLink":"knowledge-graph.html","freedomImage":{"src":"assets/bento-freedom.png"},"judgmentImage":{"src":"assets/bento-judgment.png"},"foresightImage":{"src":"assets/bento-foresight.png"},"titleLine1":"SpendOS changes","titleLine2":"three things.","line2Tone":"Same","lineGap":0,"titleSize":48,"titleSizeMobile":34,"titleWidth":0,"subheading":"One policy decides where agents act alone and where a person decides.","navOffset":64,"topSpace":80,"mode":"Scroll","stepLength":90,"interval":6.5,"accent":"#FF6A1F","background":"","radius":28,"loadFonts":true}
```
  Framer values for the links are `buttonLink:"/spendos"`, `ctaLink:"/knowledge-hub"`; the values above are the mapped targets (§10).
- Static look: `ref/node-desktop-bento.jpg` (1440 × 5039 — the scroll track is ≈ 5000 px tall at 1440).

### (anchors) `byrFsQwqv` id `spendos`, `FEfS28oKq`
Render `<div id="spendos" />` (0 height) between sections 04 and 05. Nothing else.

### 05 — Knowledge Hub (`tSyPOkHjL`)
- Section: bg `rgb(25,27,29)`, vertical, centre, gap 40, pad **80 0 0 0**. No block-axis overflow rule (sticky inside). No custom cursor.
- Inner `ysS9tnR0j` `.container`, pad **0 72 80 72** → child `hlq_ixl0o` (vertical, gap 80, width 100 %).
- Code component `pv3IG_OEs` → `src/framer/A.tsx` (`KnowledgeHubScroll`, 2285 lines; `useScroll`, canvas 2D, `100vh`, matchMedia). Props:
```json
{"title":"SpendOS watches your contracts, prices and suppliers","titleSize":56,"titleSizeMobile":34,"titleWeight":300,"titleFont":"Newsreader, 'Times New Roman', serif","titleColor":"#ECEFF3","subtitle":"The Knowledge Hub links every supplier, item, contract, price and market index you buy against.","subtitleSize":18,"subtitleWeight":400,"subtitleColor":"#91979E",
"links":[{"label":"60 agents each run one step of source to pay.","url":"agents.html"},{"label":"Your ERP stays the system of record.","url":"integrations.html"}],
"linkSize":16,"linkColor":"#ECEFF3","titleAnim":"Words","titleAnimTime":0.9,"leftWidth":50,"splitBelow":1000,"loadFonts":true,"chatImage":{"src":"assets/knowledge-chat.png"},"chatBg":"rgb(56, 56, 56)","chatOverlay":0.25,"chatRadius":24,"glassBlur":18,"scrollLength":300,"navOffset":64,"smooth":true,"preview":0.92,"hubLabel":"Knowledge Hub","ghostCount":64,"ghostOpacity":0.26,
"sources":[{"title":"Your ERP","icon":"erp"},{"title":"Contracts & rate cards","icon":"doc"},{"title":"Orders, receipts & invoices","icon":"box"},{"title":"Supplier records","icon":"people"},{"title":"Market indices","icon":"chart"},{"title":"Requests from people","icon":"inbox"}],
"entities":[{"name":"Item","icon":"item"},{"name":"Contract","icon":"contract"},{"name":"Supplier","icon":"supplier"},{"name":"Price","icon":"price"},{"name":"Plant","icon":"plant"},{"name":"Person","icon":"person"},{"name":"Policy","icon":"policy"}],
"insights":[
{"title":"Consolidation opportunity","body":"Three plants buy the same bearing from four suppliers, at prices up to 22% apart.","sources":"1, 3, 4","links":"Supplier, Item, Plant, Price"},
{"title":"Copper down 6% this month","body":"Two cable contracts are linked to the copper index and reprice on the 1st.","sources":"2, 5","links":"Contract, Price"},
{"title":"Freight above the market","body":"The Chicago to Dallas lane is billed 12% above this week's spot rate.","sources":"2, 3, 5","links":"Supplier, Contract, Price, Policy"},
{"title":"Contract expiring in 21 days","body":"Orbit Catering asks for +14% at renewal. The brief is ready for the category lead.","sources":"2, 4","links":"Supplier, Contract, Person"},
{"title":"Invoice above contract","body":"INV-2231 is billed 8% over the agreed rate. Payment is held, the dispute is ready.","sources":"2, 3","links":"Contract, Price, Policy, Person"}],
"background":"","card":"rgba(20,21,23,0.92)","cardEdge":"rgba(197,203,210,0.12)","ink":"#ECEFF3","muted":"#7E858B","line":"#5B6065","globe":"#E1E6EB","orange":"rgb(249, 96, 24)","sansFont":"\"Bricolage Grotesque\", -apple-system, \"SF Pro Text\", system-ui, sans-serif","monoFont":"\"Geist Mono\", ui-monospace, monospace"}
```
  Note: the Framer instance sets the two `links` **without** `url` (they render `href="#"`). The component's own defaults point them at the live site's `agents.html` and `integrations.html`; the `url` values above add that mapping. `chatImage` is the same asset as `freedomImage` (`knowledge-chat.png` is a copy of `bento-freedom.png`).
- Static look: `ref/node-desktop-knowledgehub.jpg` (1440 × 4961).

### 06 — Agents (`fe9oqc5NT`, component `Z6CCqpnJP` "5th fold 2")
All three breakpoints render the primary variant `uNPsMK0_e` (the Phone override points at a variant id that no longer exists).
- Section: bg `rgb(25,27,29)`, vertical, centre, pad **120 0 120 0**, `id="agents"`. Custom cursor on. No block-axis overflow rule (sticky inside N1.tsx).
- Inner `tMB7WdVO8` `.container` (pad 0 72) → `bnuw6nHsJ` (vertical, gap 24, width 100 %).
- Code component `mn1rSnnTP` → `src/framer/N1.tsx` (`AgentGrid`, 2316 lines; `useScroll`, sticky, canvas 2D + WebGL, IntersectionObserver). Props:
```json
{"heading":"An agent runs each step of the sourcing cycle.","headingSize":48,"headingSizeMobile":34,"subhead":"Six agents take a request from intake to award, inside the limits you set. When one needs a person, it stops and asks.","buttonLabel":"Meet the agents","buttonLink":"agents.html",
"agents":[
{"name":"Intake agents","line":"Capture the request and match it to a budget and a policy.","glyph":"intake","ref":"REQ-0418","title":"Request matched to cost centre FAC-22.","detail":"Facilities request for 40 desks. Budget and policy checked.","asks":false,"decision":"","done":"Handled by the Intake agent"},
{"name":"Sourcing agents","line":"Run the RFx and invite the right suppliers.","glyph":"sourcing","ref":"RFQ-0912","title":"RFQ sent to 4 approved suppliers.","detail":"Packaging, 3-bid policy. Invitations out, deadline Friday.","asks":false,"decision":"","done":"Handled by the Sourcing agent"},
{"name":"Bid analysis agents","line":"Score every bid on price, terms and risk.","glyph":"bid","ref":"RFQ-0912","title":"Cheapest bid ships 9 days late.","detail":"14% under the next bid, but a 21-day lead time against a 12-day SLA.","asks":true,"decision":"accept or disqualify","done":""},
{"name":"Negotiation agents","line":"Run the rounds up to your walk-away price.","glyph":"negotiation","ref":"NEG-0331","title":"Supplier held at 8% over target.","detail":"Round 3 of 4. Walk-away price reached on 2 of 5 lines.","asks":true,"decision":"accept or hold the line","done":""},
{"name":"E-auction agents","line":"Run the auction and watch the reserve.","glyph":"auction","ref":"EA-0207","title":"Auction closed 6% under reserve.","detail":"Corrugated board. 5 bidders, 14 rounds, winner inside policy.","asks":false,"decision":"","done":"Handled by the E-auction agent"},
{"name":"Award agents","line":"Model the split and raise the award.","glyph":"award","ref":"AW-1180","title":"Best split puts 72% on one supplier.","detail":"Policy caps any supplier at 60%. The next-best split costs 1.8% more.","asks":true,"decision":"approve or rebalance","done":""}],
"interval":2,"gridHeight":770,"breakpoint":900,"radius":4,"theme":"Dark","intro":true,"introTrigger":"Scroll","introLength":180,"titleTrace":true,"titleTraceTime":1.8,"titleTraceLine":0.3,"traceOpacity":0.3,"navOffset":64,"introDuration":4.5,"loadFonts":true,"serifFont":"'Newsreader', Georgia, serif","sansFont":"'Special Gothic', 'Inter', system-ui, sans-serif","monoFont":"'Geist Mono', ui-monospace, monospace","dPage":"rgb(25, 27, 29)","dCard":"#2B2E31","dCardOpen":"#191B1D","dInk":"#F7F9FB","dInkMuted":"#A3AAB0","dOrange":"#FF5A1F","dQueue":"#ECEFF3","dQueueInk":"#191B1D","dQueueMuted":"#6C7277","dFieldBg":"#191B1D","dFieldLine":"#C5CBD2","dFieldBeam":"#FF5A1F"}
```
  Framer `buttonLink` is `/agents`.
- Static look: `ref/node-desktop-agents.jpg`.

### 07 — Customer quotes (`uunH80ENV`)
- Section: **no fill** (page white shows), vertical, centre, pad **120 0 120 0**. Custom cursor on.
- Inner `FsdQeCTvw` `.container` (pad 0 72) → `b8F7jbyGX` (vertical, gap 24).
- Code component `IMJQ56R86` → `src/framer/As.tsx` (`CustomerQuotes`, 699 lines; react + framer only). Props:
```json
{"intro":"Procurement leaders say what changed, and their finance teams measured it.",
"stories":[
{"company":"AB InBev","person":"Ronan Gaeti","role":"Sr. Global Director, AB InBev","quote":"Aerchain revolutionized our invoice processing, cutting time from days to minutes.","image":{"src":"assets/customer-abinbev.png"},"stat":"97%","statLine":"less time to process an invoice.","measure":"30 minutes per invoice, down from about 10 days. Measured from invoice arrival to approval for payment."},
{"company":"Manjushree","person":"Ayanish Sen","role":"Head of Purchase, Manjushree","quote":"Aerchain dramatically increased our auction efficiency, with 87% vendor participation.","image":{"src":"assets/customer-manjushree.png"},"stat":"4.5%","statLine":"hard cash savings in e-auctions.","measure":"87% of invited suppliers bid. Savings are measured against the last price paid for the same items."},
{"company":"Cars24","person":"Anupam Iyer","role":"Supply Chain Director, Cars24","quote":"Aerchain revolutionized our P2P operations at Cars24, increasing procurement efficiency multi-fold.","image":{"src":"assets/customer-cars24.png"},"stat":"99%","statLine":"of invited people use SpendOS to buy.","measure":"Procure to pay runs end to end on SpendOS, and payments stay in the ERP."},
{"company":"Across our customers","person":"Kiran Kumar Reddy G","role":"Principal Category Manager, FCA","quote":"The interesting shift here is from AI helping procurement teams to AI actually participating in the workflow.","image":{"src":"assets/customer-fca.png"},"stat":"$67B","statLine":"of enterprise spend runs on SpendOS.","measure":"1 in 5 of APAC's top 50 enterprises run procurement on SpendOS."}],
"autoAdvance":true,"interval":7,"introSize":17,"quoteSize":60,"statSize":132,"imageDim":0.45,"imageWidth":50,"breakpoint":900,"serifFont":"\"Newsreader\", \"Times New Roman\", serif","sansFont":"\"Bricolage Grotesque\", \"Inter\", system-ui, sans-serif","background":"#EBEBEB","ink":"#2E2E2E","muted":"#4A4A4A","soft":"#8A8A8A","accent":"#FF5A1F","loadFonts":true}
```
  Stories have no `link` in Framer (the component renders `<a href={s.link}>` only if set — verify in file; optional mapping in §10).

### 08 — Industry picker (`n4VgxrLlf`)
- Section: bg `#fff`, vertical, centre, pad **120 0 120 0**. Custom cursor on.
- Inner `tUZAoelu2` `.container` (pad 0 72) → `JofFoctEv` (vertical, gap 24, align start).
- Code component `IAgbCFXwg` → `src/framer/X19_1.tsx` (`IndustryPicker`, 2360 lines; framer-motion, `useReducedMotion`). Framer sizes it `width:auto` inside a start-aligned column; build as `width:100%` and confirm against `ref/sections-1440/08-industry.jpg`. Props (title contains a real line break):
```json
{"title":"Every industry buys differently,\nso see what SpendOS can give back.","subtitle":"Pick your industry and your company’s size.","theme":"Light","accent":"#FF5A1F","background":"","exploreBase":"/industries/",
"automotiveImage":{"src":"assets/industry-automotive.png"},"manufacturingImage":{"src":"assets/industry-manufacturing.png"},"chemicalsImage":{"src":"assets/industry-chemicals.png"},"pharmaImage":{"src":"assets/industry-pharma.png"},"fmcgImage":{"src":"assets/industry-fmcg.png"},"bfsiImage":{"src":"assets/industry-bfsi.png"},"healthcareImage":{"src":"assets/industry-healthcare.png"},"techImage":{"src":"assets/industry-tech.png"},"retailImage":{"src":"assets/industry-retail.png"},"energyImage":{"src":"assets/industry-energy.png"},"infraImage":{"src":"assets/industry-infra.png"},
"disclaimer":"A directional estimate from sector benchmarks, not your data and not a promise.","method":"Each figure is revenue × sector spend share × benchmark leak rates by spend type.","loadFonts":true}
```
  The component builds its link as `` `${exploreBase}${SLUG[id]}` `` with slugs `automotive, manufacturing, chemicals, pharma, consumer-goods, financial-services, healthcare, technology, retail, energy, infrastructure`. The live site pages are `industry-<slug>.html`, so a prop alone cannot produce the `.html` suffix → handled by the link rewriter (§10): keep `exploreBase:"/industries/"`.

### 09 — FAQ (`Ps3w0uswH`)
- Section: bg `rgb(247,247,243)`, vertical, centre, pad **120 0 120 0**. Custom cursor on.
- Inner `u7etQZGq_` `.container` (pad 0 72) → `BrsGXJi30` (vertical, gap 24).
- Code component `Q0sOcRAlF` → `src/framer/Faq.tsx` (`FAQ`, 211 lines). Props:
```json
{"kicker":"FAQ","title":"Questions, answered.","note":"Anything else, our team will walk you through it.","contactLabel":"Talk to us →","contactUrl":"contact.html",
"items":[
{"q":"What is Aerchain?","a":"Aerchain makes Spend OS, the operating system for every dollar your enterprise spends.\n\nMost procurement software waits for you to act. Spend OS doesn't. It runs the operational work on its own, brings everything your enterprise knows to every decision, and spots the next opportunity before anyone thinks to look. It comes to you only when a decision truly needs you."},
{"q":"What problem does Aerchain solve?","a":"Every wave of procurement technology solved a data problem. Excel digitised information. RPA automated set steps. Orchestrators connected systems and workflows. Each made data easier to store, move or reach. None of them made it think.\n\nA decade of pricing history, negotiation outcomes and category trends sits inside your systems, and nothing puts it to work. Spend OS closes that gap. Procurement has never lacked talent, only a system that lets that talent think instead of getting stuck in grunt work."},
{"q":"How does Aerchain work with our existing systems?","a":"Aerchain connects to your P2P, ERP, CLM, catalogs, vendor discovery and enterprise data systems. It adds an intelligent execution layer on top, so nothing gets ripped out.","linkLabel":"Explore integrations →","linkUrl":"integrations.html"},
{"q":"Is Aerchain built for enterprise procurement?","a":"Yes. Aerchain is built for complex, high-stakes enterprise environments, with governance, security, auditability and human oversight built into how agents work. It runs in production with global enterprises such as Unilever, JDE Peet's and Meta."},
{"q":"What makes Aerchain different from other sourcing software?","a":"Enterprises like Reliance, AB InBev and EGA have evaluated Aerchain against nearly every other option, and they choose it for the outcomes.\n\nSpend OS owns category strategy end to end. It defines the strategy, prescribes action as markets move, and executes down to the individual commodity, without anyone having to ask."},
{"q":"Why does this matter now?","a":"Because procurement finally gets to think.\n\nBrilliant procurement minds still spend hours comparing three quotes in three formats. With Aerchain, that work disappears. What's left is the work you were hired for: the negotiations, the category strategy, the call only a person can make. Autonomous when it can be. Human where it should be."}],
"openFirst":true,"bg":"rgba(245, 247, 250, 0)","fg":"#191B1D","muted":"rgb(33, 33, 33)","faint":"rgb(0, 0, 0)","rule":"rgb(166, 165, 157)","accent":"#FF5A1F","displayFont":"'Bricolage Grotesque', 'Helvetica Neue', Arial, sans-serif","monoFont":"'Geist Mono', ui-monospace, Menlo, monospace"}
```
  In Framer `contactUrl` and item 3 `linkUrl` are **unset** (anchors without href). The values above are mapped targets; `\n\n` in answers are real blank lines.

### 10 — Final CTA (`mvnLBRmu4`)
- Section: height **826 px** (≥1200), horizontal stack centred, `position:relative`, overflow clip, no fill. No custom cursor.
- Background `GTX_gRZH5` → `src/framer/Bg.tsx` (`TileMosaic`, 517 lines; canvas 2D, rAF, reduced-motion aware). Framer: `position:absolute; bottom:0; width:100%; height:649.5px; z-index:0`. The 1440 reference shows the mosaic covering the whole 826 px block — build it `position:absolute; inset:0` and compare with `ref/sections-1440/10-cta.jpg`; fall back to the 649.5 px bottom-pinned box only if the reference disagrees. Props:
```json
{"image":{"src":"assets/cta-skyline.jpg"},"tileWidth":8,"tileHeight":8,"gap":2,"saturation":1.1,"contrast":1,"brightness":-0.08,"hover":false,"motion":"fade","radius":140,"tone":0.35,"flipSpeed":0.34,"reveal":true,"revealDuration":2.2,"background":"#0D0D0D","emptyTile":"#1A1A18"}
```
- Foreground `EV7d3OgyJ` (flex 1, max-width 1440, height 100 %) → `RRuod6Y05` (pad **80 72 80 72**, centre) → card `n4pGnLTQu`: horizontal, gap 56, pad 80, radius 19, centred both axes, z-index 2, no fill, fills the padded box.
  - Left `KdBkVEj91` width 50 %: text `FACrC8n78` "One platform for every procurement decision you make" — Newsreader 400, 40 px, line-height 100 %, `#fff`.
  - Right `dldc529K9` vertical, gap 24, align start, width auto:
    - text `AQxtEQkFm` "Unify sourcing execution, category intelligence, and proactive spend control in one agentic AI platform." — Special Gothic 400, 24 px, line-height 1.2em, `#fff`, width **568 px**.
    - button `QWqHnteFU`: height 48, pad 0 24, radius 171 (pill), fill `#000`, label `bwFamdP47` "Book a demo" Special Gothic 400 16 px `#fff`. **No link in Framer** → `<a href="contact.html">`.
- Small: card becomes vertical (gap 32, pad 40 0), left text width 100 % at 32 px, right text `width:100%; max-width:568px` at 20 px; section `min-height: 640px; height:auto`.

### 11 — Footer (`TCdlFnMfj`)
- Section: bg `rgb(18,18,18)`, border-top `0.5px solid rgba(255,255,255,0.05)`, vertical, centre, pad **120 0 120 0**. Custom cursor on.
- Inner `m8i60fGaS` `.container` (pad 0 72) → `efuFxzIMV` (gap 24) → `Lnw_jn6cN` (horizontal centre).
- Code component `ngu0P_PQM` → `src/framer/Footer.tsx` (`Footer`, 191 lines). Props:
```json
{"columns":[
{"title":"Product","links":"Spend OS, Intake, Sourcing, Bid analysis, Negotiation, E-auction, Award, Integrations"},
{"title":"Solutions","links":"Tail spend, Sourcing events, Category strategy, Supplier onboarding, Contract renewals"},
{"title":"Trust","links":"Security, Trust Center, Data privacy, Responsible AI"},
{"title":"Resources","links":"Customer stories, Blog, Guides, Events, Press"},
{"title":"Company","links":"About, Careers, Contact, Book a demo"}],
"wordmark":"aerchain","logo":{"src":"assets/footer-logo.svg"},"legal":"Terms of use, Privacy policy, Cookie policy, Security policy, Cookie settings","social":"LinkedIn, X, YouTube","copyright":"© 2026 Aerchain. All rights reserved.","padX":80,"bg":"rgba(18, 18, 18, 0)","fg":"#EDEDE7","muted":"#9B9B93","faint":"#64645E","rule":"#262626","mark":"#EDEDE7","displayFont":"'Bricolage Grotesque', 'Helvetica Neue', Arial, sans-serif","monoFont":"'Geist Mono', ui-monospace, Menlo, monospace"}
```
  `Footer.tsx` renders every link as a bare `<a>` with **no href** → link rewriter (§10). `footer-logo.svg` is the original SVG (540×98, white at 14 % opacity).

---

## 5. Nav component `BHcRkYJyR` "topo nav"

Variants: `pPDeqTGA6` "Desktop" (primary, 1440 wide), `WixVzeS65` "Desktop 2" (only change: width 1200; used by the Phone breakpoint with width `1fr`), `fwgZBf6k0` "Variant 3" (light: never triggered, see §0.6).

Structure (primary):
```
bar pPDeqTGA6   horizontal, centre/centre, pad 24, height auto (≈81 px incl. border)
                fill rgba(0,0,0,0.19), backdrop-filter: blur(10px),
                border-bottom 0.5px solid rgba(255,255,255,0.1)
                transition spring 0.4s bounce 0.2 (variant changes)
└ inner diujPZCfK   width 1400, max-width 1440, pad 0 72, horizontal, space-between, align centre
   ├ logo  (component UYHFacCDj "new", variant SQZrN7TEQ)
   │    horizontal, gap 8, align centre, radius 8
   │    ├ SVG "Union" 17×19 px  → assets/aerchain-mark.svg (fill #ED3D0E)
   │    └ text "Aerchain"  Inter Display 400, 16 px, #fff
   └ links (component FJvXnjwzK "nav2", variant jciy6AIus)
        horizontal, gap 32, align centre, pad 0, no fill/border/shadow/blur
        ├ "Platform"   Inter 400 14 px #fff
        ├ "Agents"     Inter 400 14 px #fff
        ├ "Customers"  Inter 400 14 px #fff
        ├ "Resources"  Inter 400 14 px #fff
        └ pill CbG9z4UVf  76×34 px, radius 415 (pill), fill rgb(10,10,10), centred
             └ "Book"  Inter 400 14 px #fff
```
- At 1440 the logo starts at x = 92 and the pill ends at x = 1348 (inner frame 1400 wide centred, 72 pad). Build: bar `padding:24px`, inner `max-width:1400px; margin-inline:auto; padding-inline:72px` → fluid.
- "Variant 3" (light, for completeness, class `.nav--light`): bar fill `rgba(255,255,255,0.26)`; logo variant `uU9_foIXw`; links variant `Ua0wB6QUK` (read these two from Framer if you implement it; not needed for this page).
- **No links exist in Framer.** Wire: logo → `index.html`; Platform → `spendos.html`; Agents → `agents.html`; Customers → `customers.html`; Resources → `resources.html`; Book → `contact.html`.
- Small (<1200): Framer just crops the 1200-wide bar (see `ref/live-1024x1366-full.jpg`: logo cut off). Build instead: inner padding `var(--pad)`, bar padding 16 px vertical; 900–1199 keep all links with gap 24; **< 900 px**: show logo + "Book" pill + hamburger button (24 px, 2 lines, white); drawer = full-width panel under the bar, bg `rgba(10,10,10,0.92)` + blur 10, links stacked 20 px Inter, 16 px vertical padding each, closes on link tap / Esc, `aria-expanded` on the button. The drawer is our addition (Framer has none).

## 6. Hero component `oK7ljVHYS` "section 1"

Common: frame `height: 90vh` (instance), `overflow: clip`, pad **0 0 80 0**, horizontal stack, content bottom-aligned, `position: relative`.

### 6.1 Desktop ≥ 1440 — variant `GcYi0rgCP`
Layers (bottom → top), all `position:absolute; inset:0` unless noted:
1. `dtmMQ8Aqm` "bg": fill `#BBDDFF` (never visible; use `#000` as the fallback colour behind the video).
2. Video `xwdPORj1w` (Framer Video component): fills the hero (measured rect = full frame), `object-fit: cover`, autoplay, loop, muted, playsInline, no controls, poster enabled, bg transparent, z 0. Source file `final 124_low.mp4` (1920×1080) → §9.
3. Gradient `RId59TELY`: `linear-gradient(180deg, rgba(0,0,0,0) 0.2%, rgba(0,0,0,0.75) 60%)`, z 0.
4. Code component `qjUMVqqNQ` → `src/framer/Agnets_bg.tsx` (`AgentField`, 875 lines, canvas 2D, rAF, IntersectionObserver), z 1. Props:
```json
{"strokeWidth":6,"gap":3,"agents":12,"stopEvery":3,"focusX":72,"loop":18,"stopHold":3.2,"markLength":72,"previewInEditor":false,"intro":false,"introTime":2.4,"blinds":true,"blindsBlur":7,"blindsTint":"rgba(41,41,41,0.22)","showLabels":true,"calloutOpacity":0.75,"calloutBand":30,
"signals":"Contract expiring in 21 days | Orbit Catering asks for +14% at renewal. | Renewal brief sent to the category lead\nConsolidation opportunity spotted | Three plants buy the same bearing from four suppliers. | One RFQ drafted for all three plants\nCopper down 6% this month | Two index-linked cable contracts can be repriced. | Repricing request drafted for approval\nTender stuck for 20 days | RFQ-3307 is waiting on a technical sign-off. | Engineer reminded, escalates on day 22\nInvoice above contract | INV-2231 is billed 8% over the agreed rate. | Payment held, dispute ready to send\nSupplier certificate lapsed | A packaging supplier's ISO 9001 certificate expired. | New orders paused, renewal requested",
"calloutFont":"-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Inter\", system-ui, sans-serif","calloutBg":"rgba(30,30,28,0.22)","calloutText":"rgba(255,255,255,0.86)","calloutMuted":"rgba(255,255,255,0.5)","background":"rgba(0,0,0,0)","lineColor":"#F0EEE9","traceColor":"rgba(222, 219, 211, 0.14)","agentColor":"#AFACA2","accentColor":"#FF5A1F"}
```
   (`signals` is one string, 6 lines separated by `\n`, fields by ` | `.)
5. Content `diBok9HXu`: z 3, in flow, `width:100%; max-width:1400px; margin-inline:auto; padding: 0 72px`, children bottom-aligned → instance of component `vf58N4CxO` "Frame 7", variant `AivqJOd89`:
```
column, gap 32, align start
└ row KcmETQl_L (gap 32, align centre) → ELIHt5_xC (width 959 px) → column hYIMb4J4U → DAHRJk7vr (column, gap 48, align start)
   ├ H1 gXalXBBWM  text style "Heading 1": Newsreader 300, 56 px, line-height 100 %, #fff, tag h1
   │     content = "\nThe AI-native procurement \nplatform for all spend."
   │     (there is an EMPTY first line → 3 lines of 56 px; render two <br>-separated lines plus the leading empty line, or margin-top:56px)
   └ row SBtOMcbZY (gap 24, align centre)
        ├ bar Zd3lQrXhD   4 px wide, full row height, fill rgba(255,255,255,0.5)
        ├ text cY515ICVC  Special Gothic 400, 32 px, line-height 1.2em, width 603 px
        │     line 1 "Autonomous when it can be."  colour #fff
        │     line 2 "Human where it should be."   colour rgba(255,255,255,0.73)
        └ button (component tbSwaBbMd, variant BYU94F79g, title "Experience SpendOS")
```
   Button `BYU94F79g`: height 48, pad **8 8 8 16**, gap 10, radius 252 (pill), fill `#fff`, horizontal centre; label Bricolage Grotesque 700, 16 px, letter-spacing 0.02em, `#000`; circle 32×32, radius 91, fill `rgb(245,90,0)`, containing "→" Bricolage Grotesque 700 16 px `#000`. No link in Framer → `spendos.html`. No hover state defined.
   Measured at 1440×1080 node render (`ref/node-desktop-hero.jpg`): H1 left edge x = 92, button at x ≈ 747–982.

### 6.2 "1200" 1200–1439 — variant `GjWbPBicF`
Same as 6.1 except:
- Content frame has no max-width (pad 0 72 → text at x = 72).
- Video source is a different file `final 122.mp4` (§9).
- Gradient: `rgba(0,0,0,0) 0.2% → rgba(0,0,0,0.82) 60%`, box pinned `left:0; right:0; bottom:0; height:568px`.
- Line field is a **different code file**: `KzkkgJDCm` → `src/framer/Line_1.tsx` (`AgentField`, 834 lines), pinned `right:0; bottom:0; width:1440px; height:593px` (so it is cropped on the left below 1440), z 1. Props = same `signals` and `calloutFont` as 6.1 plus:
```json
{"strokeWidth":6,"gap":3,"agents":9,"stopEvery":2,"focusX":74,"loop":18,"stopHold":3.2,"markLength":72,"previewInEditor":true,"intro":false,"introTime":2.4,"blinds":true,"blindsBlur":7,"blindsTint":"rgba(41,41,41,0.22)","showLabels":true,"calloutBg":"rgba(18, 18, 18, 0.38)","calloutText":"#FFFFFF","calloutMuted":"rgba(255,255,255,0.62)","background":"rgba(0, 0, 0, 0)","lineColor":"rgba(235, 235, 235, 0.38)","traceColor":"rgba(204, 204, 204, 0.21)","agentColor":"#AFACA2","accentColor":"#FF5A1F"}
```
- Reference: `ref/node-1200-hero.jpg`, `ref/live-1200x900-full.jpg`. Two files export a default named `AgentField`; import them under different local names.

### 6.3 Small < 1200 — variant `jA9Amip7B` (a different, older-looking hero)
Framer content (see `ref/live-1024x1366-full.jpg` top, `ref/node-phone-hero.jpg`):
- Background: `KzkkgJDCm` → `Line_1.tsx` with `background:"rgb(0, 0, 0)"` (opaque black, so the video behind it is **not visible**), pinned right/bottom, 1445×760. Props as 6.2 except: `strokeWidth:12, gap:6, agents:11, stopEvery:3, focusX:60, calloutBg:"rgba(30,30,28,0.38)", background:"rgb(0, 0, 0)", lineColor:"#F0EEE9", traceColor:"rgba(255, 255, 255, 0.1)"`. (A second AgentField from `Backgorunf.tsx` sits underneath inside the bg frame and is fully covered — skip it. The video is also covered — do not load a video < 1200.) No gradient layer.
- Content: Frame 7 variant `qrTn_ldVT`, column centred, gap 32:
  - Row (gap 32, centred):
    - Glass card `z1ezgQVAD`: pad 24, radius 24, fill `rgba(255,255,255,0.13)`, backdrop blur 22 px, `box-shadow: inset 0 1px 2px rgba(255,255,255,0.34)`, column gap 12, centred: tile `eepfeHAee` 80×56… (aspect 1 → renders 80×80 in the live shot), radius 12, containing code component `x7puc6G6H` → `src/framer/Os.tsx` (`SpendOSCube`, 759 lines, canvas 2D) with props `{"theme":"dark","live":true,"interval":0.8,"turnTime":1.3,"direction":"right","columns":16,"cubeSize":0.78,"restAngle":35,"tilt":35,"edgeGap":0.06,"ambient":true,"agents":true,"agentRate":6,"agentSpeed":1,"agentSides":"both","agentStyle":"outline","trailLength":0.18}`; label "SpendOS" Bricolage Grotesque 700 18 px line-height 100 % `#fff`.
    - Column (gap 24, centred): title "Procurement that runs itself." Bricolage Grotesque 700, 56 px, line-height 100 %, centre, `#fff`; then row (gap 24, centred): text "Agents handle the everyday work, your team makes the calls that matter, and every request makes the next one better." Bricolage Grotesque 400 18 px `#fff` width 603; button variant `TdRRAOJPy` title "Book a demo" (same geometry as 6.1 button; fill `rgb(245,90,0)`, label `#fff`, circle fill `rgb(250,252,255)` with black "→") → `contact.html`.
  - Row `x9AlxGEMr`: height 80, gap 24, align centre, width 959: text "$67B" (Bricolage 400 16 px `#fff`) + line break + "in enterprise spend / runs on SpendOS" (Bricolage 400 14 px `rgba(255,255,255,0.54)`), line-height 120 %; ticker (width 822, opacity 0.54, radius 10, gap 10, velocity 50) of white logos in cells 80 px high: `logo-white-meta.png` (126×80 cell auto), `logo-white-jio.png` 31×33 in 140-wide cell, `logo-white-tata-communications.png` 67.5×17.8 in 140, `logo-white-hcg.png` 50×20 in 140, `logo-white-nse.png` 74×27 in 140, `logo-white-wework.png` 104×22 in 140, `logo-white-unilever.png` 38×45 in 65, `logo-white-reliance.png` 126×80.
- **Our fluid adaptation (required, Framer crops this):**
  - 900–1199: as Framer/live iPad shot: glass card left, title + (text | button) right; title `clamp(40px, 5.4vw, 56px)`; text `flex:1; max-width:603px`; `$67B` row full container width with ticker `flex:1`.
  - < 900: single column, left-aligned content, bottom-anchored: glass card (smaller: pad 16, tile 56), title 40 px (< 480: 34 px) left-aligned, text 16–18 px full width, button below text; `$67B` block above a full-width ticker. Hero `min-height: 640px`.
- **Decision flag for the owner:** this Small hero has different copy and typography from the ≥1200 hero. Export a constant `HERO_SMALL = "framer-phone"` in `01-hero.jsx`; implement the alternative `"desktop-scaled"` (6.1 content, H1 `clamp(34px,6vw,56px)`, sub-line `clamp(20px,3.4vw,32px)`, button under the sub-line < 900, Agnets_bg field, video/poster) so the switch is a one-line change.

## 7. Custom cursor component `iaVX1E8yI` "cursor aerchain"

Single variant `ONDkuKJAW`: a 17.25 × 17.25 px square, `border: 4px solid rgba(245,90,0,1)`, no fill, no radius.
Used as `customCursor` (follow: true, placement bottom, alignment centre, offsetX 20 px, offsetY 20 px, default spring) on sections **02, 03, 06, 07, 08, 09, 11** (not hero, bento, knowledge hub, CTA). The native cursor stays visible; the square follows the pointer, positioned below it (top-centre of the square ≈ pointer + (20, 20)), and is shown only while the pointer is over those sections.
Implement once (`src/components/CursorFollower.jsx`, Package A): one fixed `pointer-events:none; z-index:50` element, position driven by framer-motion `useSpring` (stiffness 500, damping 40) on `pointermove`, opacity 1 when `event.target.closest("[data-cursor]")`, else 0. Sections opt in with `data-cursor`. Disabled on coarse pointers and reduced motion.

## 8. Assets saved (`/home/user/fhome/public/assets`, 42 files)

| File | Framer asset | Used by |
|---|---|---|
| `aerchain-mark.svg` | SVG node `a7W9F5UQZ` | nav logo |
| `footer-logo.svg` | `el8Q5htH3pPH4ui8x1xByJfrnA.svg` | Footer `logo` |
| `logo-{meta,wework,reliance,unilever,nse,tata-communications,hcg,ega,jde-peets,jio}.png` (877×558, dark grey) | 10 fills in `rSR17SQcw` | section 02 ticker |
| `logo-white-{meta,jio,tata-communications,hcg,nse,wework,unilever,reliance}.png` | fills in Frame 7 variant `qrTn_ldVT` | Small hero ticker |
| `wedge-black.png` (340×100) | `oJ418a6Q9ONel1gK3dSr32X00k.png` | section 03 |
| `bento-freedom.png` (1611×1002), `bento-judgment.png` (928×1232), `bento-foresight.png` (1672×941) | `nqlC3…`, `g2SffE…`, `NuhYLO…` | Sas.tsx |
| `knowledge-chat.png` | `nqlC3…` (same as freedom) | A.tsx `chatImage` |
| `customer-{abinbev,manjushree,cars24,fca}.png` (618×651) | `TIvTDg…`, `5EvSEP…`, `ThgZXI…`, `mGMMAv…` | As.tsx stories 1–4 |
| `industry-{automotive,manufacturing,chemicals,pharma,fmcg,bfsi,healthcare,tech,retail,energy,infra}.png` (228×228) | 11 image props | X19_1.tsx |
| `cta-skyline.jpg` (1025×1200) | `EfZ6aH…jpg` | Bg.tsx `image` |
| `bob.png` | `FZXWxC…png` | **not rendered** (0-height frame); unused |

PNG files are Framer-optimised (palettised) versions at original pixel size.
Reference screenshots (`/home/user/fhome/ref`): `framer-1440-full.jpg`, `live-1200x900-full.jpg`, `live-1366x1024-full.jpg`, `live-1024x1366-full.jpg`, `live-390x844-full.jpg` (full-page captures of the published URL), `sections-1440/01…11-*.jpg` (crops of the 1440 capture), `node-desktop-hero.jpg`, `node-1200-hero.jpg`, `node-phone-hero.jpg`, `node-desktop-bento.jpg`, `node-desktop-knowledgehub.jpg`, `node-desktop-agents.jpg` (canvas renders of single nodes).

## 9. Blocker — hero video

| Breakpoint | Original file | Presumed URL (not verifiable from the sandbox) |
|---|---|---|
| ≥ 1440 | `final 124_low.mp4` 1920×1080 | `https://framerusercontent.com/assets/FlTAeYIbJyA7u7QiXLUz6k0dg.mp4` |
| 1200–1439 | `final 122.mp4` 1920×1080 | `https://framerusercontent.com/assets/Tirv95CPFBPmGizT0vVcKgpQy4.mp4` |
| < 1200 (covered, not needed) | `kling_…_3415_0.mp4` | `https://framerusercontent.com/assets/xNR6oYqcAoqNeOrNLApTd2fxbmE.mp4` |

`framerusercontent.com` is blocked here, so the files cannot be saved or the URLs checked. Build:
- `<video autoplay loop muted playsinline preload="metadata" poster=…>` with `<source src="assets/hero-1440.mp4">` first and the Framer URL as second `<source>`; choose the 1440 or 1200 file by `matchMedia("(min-width:1440px)")`. If the owner supplies the mp4 files they drop into `public/assets/hero-1440.mp4` / `hero-1200.mp4` with no code change.
- Poster/fallback: no clean frame is available (node screenshots have the line field and text baked in). Use `assets/cta-skyline.jpg` (same sunset-skyline subject) with `object-fit:cover; object-position:50% 70%; filter:blur(6px) brightness(.8); transform:scale(1.05)` as the poster layer until the video paints, and as the permanent image under reduced motion. State this substitution in the hand-back.

## 10. Links

Live site: `https://animesh-aerchain.github.io/Aerchain-website-v2/`; this page ships as its homepage, so use **relative** hrefs (`spendos.html`).

| Element | Framer value | Target |
|---|---|---|
| Nav logo | none | `index.html` |
| Nav Platform / Agents / Customers / Resources / Book | none | `spendos.html` / `agents.html` / `customers.html` / `resources.html` / `contact.html` |
| Hero button "Experience SpendOS" | none | `spendos.html` |
| Small hero button "Book a demo" | none | `contact.html` |
| Bento `buttonLink` | `/spendos` | `spendos.html` |
| Bento `ctaLink` | `/knowledge-hub` | `knowledge-graph.html` (no `knowledge-hub` page exists; closest match — flag) |
| Knowledge Hub links | none on instance (defaults: live `agents.html`, `integrations.html`) | `agents.html`, `integrations.html` |
| Agents `buttonLink` | `/agents` | `agents.html` |
| Quotes stories | none | optional: `story-ab-inbev.html`, `story-manjushree.html`, `story-cars24.html`, 4th `customers.html` — only if the component shows a link affordance when `link` is set; otherwise leave unset |
| Industry "Explore" | `/industries/<slug>` | `industry-<slug>.html` (all 11 exist: automotive, manufacturing, chemicals, pharma, consumer-goods, financial-services, healthcare, technology, retail, energy, infrastructure) |
| FAQ "Talk to us →" | none | `contact.html` |
| FAQ "Explore integrations →" | none | `integrations.html` |
| CTA "Book a demo" | none | `contact.html` |
| Footer Product | none | Spend OS `spendos.html`; Intake `agent-intake.html`; Sourcing `agent-sourcing.html`; Bid analysis `agent-bid-analysis.html`; Negotiation `agent-negotiation.html`; E-auction `agent-e-auction.html`; Award `agent-award.html`; Integrations `integrations.html` |
| Footer Solutions (Tail spend, Sourcing events, Category strategy, Supplier onboarding, Contract renewals) | none | **no matching pages** → leave without href |
| Footer Trust (Security, Trust Center, Data privacy, Responsible AI) | none | all `trust.html` |
| Footer Resources | none | Customer stories `customers.html`; Guides `guides.html`; Blog `resources.html`; Events, Press → **no page** |
| Footer Company | none | About `about.html`; Careers `careers.html`; Contact `contact.html`; Book a demo `contact.html` |
| Footer legal (5) and social (LinkedIn, X, YouTube) | none | **no pages / URLs known** → leave without href |

**Link rewriter (Package A, `src/lib/linkRewriter.js`, mounted in App.jsx):** code files stay verbatim, so fix hrefs from outside. On mount and on DOM mutations (MutationObserver on `#root`, childList+subtree, debounced):
1. `a[href^="/industries/"]` → `industry-<slug>.html`.
2. Inside `[data-section="footer"]`: for each `<a>` without `href`, look up its trimmed text in the footer map above and set `href`.
3. Safety net: `a[href="/spendos"]`→`spendos.html`, `/agents`→`agents.html`, `/knowledge-hub`→`knowledge-graph.html`.
Each section root carries `data-section="<name>"`.

## 11. Work split (4 packages, parallel)

Shared contract for all: section root = `<section data-section="…" [data-cursor]>`; use `.container`; no duplicate ids; do not edit files owned by another package; code files verbatim under `src/framer/`; import paths `../framer/X14.tsx`.

**Package A — shell + top of page**
- Owns shared items: `index.html` (font link, meta), `src/main.jsx`, `src/App.jsx` (imports all 12 section files by the names in §2 — create stubs for other packages' files only if missing), `src/global.css`, `src/framer-shim/index.js` (§1.1), `src/components/CursorFollower.jsx` (§7), `src/lib/linkRewriter.js` (§10).
- Sections: 00 nav (+ drawer), 01 hero (3 variants, video, `HERO_SMALL` flag), 02 logos ticker.
- Code files: `Agnets_bg.tsx`, `Line_1.tsx`, `Os.tsx` (2 468 lines total).

**Package B — flow + bento**
- Sections: 03 flow (+ wedge), 04 bento, the `#spendos` anchor div (hand to A as a note; A places it).
- Code files: `X14.tsx` (1 948), `Sas.tsx` (2 326).

**Package C — knowledge hub + agents**
- Sections: 05 knowledge hub, 06 agents.
- Code files: `A.tsx` (2 285), `N1.tsx` (2 316).

**Package D — lower page**
- Sections: 07 quotes, 08 industry, 09 FAQ, 10 CTA, 11 footer.
- Code files: `As.tsx` (699), `X19_1.tsx` (2 360), `Faq.tsx` (211), `Bg.tsx` (517), `Footer.tsx` (191).

Prop check every builder should run against Framer after wiring (read-only): `const n = await api.tree.serialize("<instanceId>"); return Object.fromEntries(Object.entries(n).filter(([k]) => k.startsWith("$control__")))` and diff against the JSON passed in the section file.

## 12. Risks

1. **Hero video** unavailable locally (§9) — poster substitute differs from the real footage.
2. **Control defaults**: any prop a code file reads that is neither passed nor in `defaultProps` relies on §1.1. If a component renders blank/NaN, check this first.
3. **Sticky scroll tracks** (Sas, A, N1) break under any ancestor with `overflow` hidden/auto/clip in the block axis, or under a transformed ancestor. `navOffset: 64` assumes a fixed nav ≈ 64–81 px tall.
4. **`RenderTarget`/static checks**: files compare `RenderTarget.current()` with `RenderTarget.canvas`; shim returns `"PREVIEW"` so they animate.
5. **TypeScript in verbatim files**: Vite/esbuild strips types without type-checking; do not add `tsc` to the build.
6. **Published vs canvas drift**: the plan follows the current canvas tree; the published capture agrees for everything checked (hero copy at 1200/1366/1440, section order, Small hero).
7. **Small-screen behaviour of code components** was not designed/verified in Framer (the page crops there). Expect to tune wrappers; the Bento, Knowledge Hub and Agents tracks are the likeliest to need attention at 390–768.
8. **Fonts**: Inter Display is not on Google Fonts (Inter substitute for one word). Newsreader weight 280 needs the variable font range (loaded).
9. **Canvas/WebGL cost** on phones: hero AgentField, Knowledge Hub canvas, AgentGrid WebGL, TileMosaic all animate; they pause off-screen via IntersectionObserver where the source implements it — do not add extra always-on loops.
10. **Duplicate element ids** in Framer (`4th_fold_09` ×8) — emit once.

## 13. Acceptance checks

- `npm run build` passes; no console errors on load or during a full scroll.
- Visual diff vs references at 1440×900 (`ref/framer-1440-full.jpg`, `ref/sections-1440/*`), 1200×900, 1366×1024; section order, copy, fonts, colours and spacings match; hero text x-offset 92 px at 1440 and 72 px at 1200.
- 1024×1366, 1180×820, 768×1024, 390×844: `document.documentElement.scrollWidth === clientWidth` (no horizontal overflow), no cropped text, nav usable (drawer < 900), every section readable.
- Motion: logo ticker moves left at 50 px/s; hero line field animates with callout cards; flow toggle plays old → Aerchain; bento, knowledge hub and agents advance with scroll and stay pinned; quotes auto-advance every 7 s; FAQ opens/closes with first item open; CTA mosaic reveals; cursor square follows the pointer only over sections 02, 03, 06, 07, 08, 09, 11.
- `prefers-reduced-motion: reduce`: ticker static, video paused on poster, cursor follower off, code components fall back to their static states, page still fully readable.
- Links: every mapped target in §10 resolves to an existing file in `/home/user/aerchain-website-v2`; unmapped footer items have no href.
- Framer project unchanged (`changedNodeCount` 0 on every call).
