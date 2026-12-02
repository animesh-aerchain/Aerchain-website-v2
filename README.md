# Aerchain marketing site

The public website for Aerchain SpendOS, an AI-native procurement platform. It is plain static HTML, CSS and JavaScript: no framework, no build step at serve time, no server code. Any static host can serve this folder as it is. It is set up for GitHub Pages.

**Do not edit this folder by hand.** It is an export. Every file here is produced by `build/release.py` from the working copy (see "How to rebuild" below). A hand edit is lost on the next export.

## Folder layout

| Path | What it is |
|---|---|
| `index.html` | Home page |
| `home.html` | A small redirect to `./` for old links to `home.html` (noindex) |
| `*.html` | One file per page: `spendos`, `products` and the five product pages, `agents` and the agent pages, `industries` and the eleven `industry-*` pages, `story-*`, `trust`, company and resource pages |
| `brief.html` | The printable one-page spend leak summary (noindex; opened from the industry lens) |
| `404.html` | "Page not found", shown by GitHub Pages for any missing address. It sets its own `<base>`, so it works at any depth |
| `assets/` | Stylesheets, scripts, fonts (`assets/fonts/`), photos (`assets/img/`), share images (`assets/og/`), thumbnails, video |
| `assets/site-config.js` | **The settings file**: contact inbox and footer legal links (see below) |
| `favicon.ico`, `favicon.svg`, `apple-touch-icon.png` | Browser and home-screen icons |
| `robots.txt`, `sitemap.xml` | For search engines and AI crawlers. Both use the address `https://www.aerchain.io/` |
| `llms.txt`, `llms-full.txt` | The list of every page, and the full text of the site, for AI assistants |
| `facts.md` | The short fact sheet for AI assistants: what Aerchain and SpendOS are, and how to describe them correctly |
| `faq.md` | Every question and answer on the site in one file, each with its source page |
| `md/` | A plain Markdown copy of every page (`md/index.md` is Home). Each page links to its copy from its `<head>` |
| `data/` | The same facts, questions and page list as JSON files for programs: `data/facts.json`, `data/faq.json` and `data/pages.json` |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## Page families and what each loads

Every page also loads `assets/aiera-widget.css`, `assets/site-config.js` and `assets/aiera-widget.js` (the Ask Aiera bar) from its `<head>`.

| Family | Pages | CSS | JS |
|---|---|---|---|
| Home | `index.html` | `site`, `home2`, `lift`, `home3`, `home4`, `home5`, `kit-polish` | `site`, `lens-data`, `home2`, `home3`, `home5`, `kit-polish`, `motion` |
| SpendOS | `spendos.html` | `site`, `lift`, `home5`, `spendos2`, `kit-polish` | `site`, `orch`, `spendos2`, `motion` |
| Hubs (own design) | `industries.html`, `products.html` | `kit-polish` plus styles inside the page | scripts inside the page (own nav and footer) |
| Products | `buying`, `sourcing`, `negotiation`, `should-cost`, `suppliers`, `integrations`, `implementation` | `site`, `pages`, `lift`, `kit`, `kit-products` (buying: no `kit-products`) | `site`, `pages`, `kit`, `motion` |
| Agents | `agents`, `agent-*` (6), `aiera`, `knowledge-graph`, `lab` | `site`, `pages`, `lift`, `kit`, `kit-agents`, `walk` | `site`, `pages`, `kit`, `motion` (lab adds `walk`) |
| Industries | `industry-*` (11) | `site`, `pages`, `lens`, `lift`, `kit`, `ind2`, `kit-industries` | `site`, `pages`, `lens-data`, `lens`, `ind-config`, `leak-depth`, `ind2`, `kit`, `motion` |
| Consumer goods pack | `cg-pack.html` | `site`, `pages`, `lens`, `lift`, `kit`, `pack`, `kit-industries` | `site`, `pages`, `pack`, `motion` |
| Stories | `customers`, `story-*` (6) | `site`, `pages`, `lift`, `kit`, `kit-stories` | `site`, `pages`, `kit`, `motion` |
| Company and resources | `trust`, `why-spendos`, `about`, `careers`, `contact`, `resources`, `guides` | `site`, `pages`, `lift`, `kit`, `kit-company` (contact adds `forms`; trust has no `pages`) | `site`, `pages`, `kit`, `motion` (contact adds `contact`) |
| Glossary | `glossary.html` | `site`, `pages`, `lift` | `site`, `pages`, `motion` |
| Print summary | `brief.html` | `site`, `lift` | `lens-data`, `leak-depth`, `brief` |

`assets/site.js` draws nothing on most pages at load: the nav, drawers, mobile menu and footer are already written into each page by the build (`build/stamp.py`). It adds their behaviour, and draws them only on a page that does not carry them (the 404 page).

## Settings: contact inbox and legal links

Open `assets/site-config.js`:

```js
window.AER_CONFIG = {
  contactEmail: "",          // e.g. "hello@aerchain.io"
  securityEmail: "",         // optional; security-pack requests go here, else to contactEmail
  legal: { terms: "", privacy: "", cookies: "", linkedin: "" }   // full URLs
};
```

- **`contactEmail` empty** (as shipped): the contact form is in preview mode. It says so on the page, and nothing is sent.
- **`contactEmail` set**: the form opens the visitor's email app with their note (name, company, role, topic, message and the page they came from) addressed to that inbox. The page wording changes to match. **The site should not go live with this empty.**
- **`legal`**: a footer link appears only when its URL is set. Today none is set, so the footer shows no Terms, Privacy, Cookies or LinkedIn links.

Change these in the **working copy** (`final2/assets/site-config.js`), then run `stamp.py` and `release.py` (below). The footers are written into each page at build time; the browser also redraws the legal links from this file, so a change shows even before a rebuild.

## What AI assistants and AI agents read

AI assistants such as ChatGPT, Claude, Gemini and Perplexity read this site in three ways: crawlers collect it for training, search crawlers index it, and agents fetch a page when a person asks a question. These files are for them.

- `robots.txt` allows every crawler and names the AI crawlers one by one. It keeps the `md/` copies out of Google and Bing, so the copies never compete with the real pages.
- `llms.txt` is the front door. Its "Start here" section points to `facts.md`, `faq.md`, `llms-full.txt` and the JSON files in `data/`.
- `facts.md` is written by hand in `build/ai_facts.md`. **It must only hold facts the owner has confirmed.** The founding year, the team size and customer names stay out until they are confirmed.
- `faq.md` and `md/` are generated from the pages, so they always say what the pages say.
- `data/` holds the same information as JSON files for programs. `data/pages.json` lists every page with its address and its Markdown copy, `data/faq.json` holds every question and answer, and `data/facts.json` is `facts.md` turned into data, so the two never say different things.
- Every page carries JSON-LD (schema.org) in its `<head>`: the company, the product, the page, its breadcrumb and its questions.

`build/ai_layer.py` writes all of this. `build/release.py` runs it as its last step, so nothing extra is needed. To check a release by hand: `python3 build/ai_layer.py release --check`.

**Moving to a new address.** The site address is set in two places: `base_url` in `build/seo.json` and `SITE` in `build/release.py`. Change both, rebuild and export. Every canonical link, share tag, JSON-LD id, sitemap entry and AI file follows.

## How to preview

```sh
python3 -m http.server 8000
```

Then open <http://127.0.0.1:8000/>. Any static server works. Opening the files straight from disk (`file://`) is not supported.

## How to rebuild

The source of truth is the working copy and its build scripts, not this folder.

1. Edit in the working copy. Generated pages are changed in their generator under `build/` (the `depth_*.py` scripts, `spendos_relook.py`); pages with no generator (`glossary`, `brief`) and everything in `assets/` are edited directly.
2. `build/rebuild.sh final2`: runs every generator in order, then `stamp.py` (head block, nav, footer, sitemap, robots, llms files).
3. `python3 build/release.py`: exports the clean site into `release/`. It leaves out the internal pages (the preview index of all pages, the depth-kit demo, two unlinked prototypes) and any asset no shipped page uses, turns `home.html` into `index.html`, and checks the result. It stops with an error if anything is left over or missing.
4. `build/qa_gate.sh release http://127.0.0.1:8768/ index.html` (with `release/` served on port 8768): the full QA gate. Every line must say PASS.
5. Commit `release/` and push.

## Publishing on GitHub Pages

1. Create the repository and push this folder to the `main` branch. The `.nojekyll` file must stay.
2. Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`. Wait for the first build and open the `github.io` address. A project site lives under `https://<user>.github.io/<repo>/`; every link in the site is relative, so it works there.
3. Custom domain (see the note below): set `www.aerchain.io` in Settings → Pages. In DNS, point `www` (CNAME) at `<user>.github.io`, and the bare `aerchain.io` at GitHub's four A records (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) so it redirects to `www`. Lower the DNS TTL an hour before switching. Tick "Enforce HTTPS" once the certificate is issued (up to an hour).
4. If today's aerchain.io runs on another host, keep it up until step 3 shows the new site on HTTPS, and leave the MX and other mail records untouched.
5. GitHub Pages caches files for 10 minutes and cannot set custom headers. If a CSS or JS file changes after launch, visitors may see the old one for up to 10 minutes; add `?v=2` to that file's link if a fix must show at once.

<!--
Custom domain: not decided. When it is, add a file named CNAME with one line, the domain, and follow steps 3-4.
-->

**The 404 page and user sites.** `404.html` finds the site's folder from the address: on `<user>.github.io/<repo>/` it uses `/<repo>/`; on a custom domain it uses `/`. The one case it misses is a *user* site (a repository named `<user>.github.io`, served at the root of `github.io`, with no folder): there it would take the first part of the missing address as the folder. If the site is ever published that way, change the `github.io` line in `404.html` to use `/`.

## After it is live

- Open `/`, `/products.html`, `/industry-automotive.html`, `/contact.html`, `/lab.html`, a made-up address (the 404 page), `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/facts.md`, `/faq.md`, `/md/index.md`, `/data/pages.json`.
- Check on a real iPhone and iPad (both orientations) in Safari; the automated checks run in Chromium only.
- Send a real enquiry through the contact form and confirm it arrives.
- Paste the home URL into LinkedIn's Post Inspector and Slack to confirm the preview image; submit the sitemap in Google Search Console and Bing Webmaster Tools; run PageSpeed Insights on `/` and `/industry-automotive.html` (mobile).
