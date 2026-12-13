# Session Handoff — Sandeep Singh Personal Website
**Date:** 2026-12-13 (originally written 2026-08-02)  
**Use this as starting context in the next AI session.**

---

## Current Project State

### Project Location
`c:\Workspace\Personal\my-website` (also cloned on Mac at `/Users/sandeepsingh/my-website`)

### Site Type
Static personal website built with plain HTML, CSS, and JavaScript. There is no bundler; deploys run one small copy script (`scripts/build-site.mjs`) that publishes only an allowlist of files.

There is no Astro/Next/build pipeline for the main site. A previous incomplete Astro attempt was removed. The site should be treated as a static site unless the user explicitly asks to migrate frameworks again.

The `testing-lab/` subfolder is a separate Vite + React app with its own `package.json` and publish workflow.

### Git State
- Branches: `main` (production) and `develop` (working branch). All other branches were deleted on 2026-12-13.
- Remote: `origin` at `https://github.com/sandeepsingh87/my-website.git`
- Latest commit: run `git log --oneline -1` before editing (was `58ca82f` on 2026-12-13, same on `main` and `develop`).
- Work on `develop`, never directly on `main`. See "Deploy And Branching" below.

Before making changes, always run:

```sh
git status --short --branch
git log --oneline --decorate -5
```

---

## What This Site Is

This is Sandeep Singh's personal website focused on:

- Quality Engineering leadership
- End-to-end testing
- Test automation
- Playwright and practical QE training
- AI-assisted testing exploration
- A growing searchable knowledge section now positioned as the main attraction

Primary public domain currently referenced in the site:

`https://sandeepsingh87.in/`

Key identity details used across the site:

- Name: Sandeep Singh
- Role: Manager, E2E, Quality Engineering
- Location: Pune, India
- Experience: 18+ years
- Current company mentioned: Western Union
- LinkedIn: `https://www.linkedin.com/in/sandeepsingh87/`
- Email: `mailsandeeps3@gmail.com`

---

## Current File Map

```text
c:\Workspace\Personal\my-website\
├── index.html                         # Home page / personal landing page
├── library.html                       # QE Playbook page
├── library-data.js                    # Data source for Playbook cards (7 entries)
├── links.html                         # Redirect to library.html
├── privacy.html                       # Privacy page (analytics providers, opt-out)
├── 404.html                           # Not-found page (noindex, root-absolute paths)
├── _redirects                         # Cloudflare Pages rewrites for Testing Lab deep routes
├── resume/                            # Resume view and PDF (see Resume View section)
├── sitemap.xml, robots.txt            # SEO (Archive/ disallowed in robots.txt)
├── manifest.json, favicon.svg         # PWA basics
├── profile.webp, profile.jpg          # Profile images
├── README.md
├── SESSION_HANDOFF.md                 # This file
├── assets/
│   ├── styles.css                     # Shared design tokens, nav, footer, layout
│   ├── home.css                       # Home page styles
│   ├── library.css                    # QE Playbook page styles
│   ├── session-shell.css              # Shared styles for session/article pages
│   ├── privacy.css                    # Privacy and 404 page styles
│   └── site.js                        # Theme toggle, mobile nav, scroll top, TOC, copy code
├── scripts/
│   ├── add-session-shell.js           # Adds shared shell to generated session HTML
│   └── build-site.mjs                 # Builds dist/ with public files only (used by Cloudflare)
├── testing-lab/                       # Vite + React QE demo app; only built output is published
├── sessions/
│   ├── _session-template.html
│   ├── planned-entries.md
│   ├── README.md
│   ├── ace-pune-team26-recap.html
│   ├── arteta-work-culture-playbook.html
│   ├── atlassian-training.html
│   ├── getting-started-with-playwright-2026.html
│   ├── website-hosting-tutorial.html
│   └── why-qe-is-not-just-testing.html
└── Archive/
    ├── index.html
    └── links.html
```

---

## Resume View Added — 2026-10-22

A third public view now lives at `resume/` and opens at `https://sandeepsingh87.in/resume/` without a redirect. It joins the book and classic views on the home page.

New files:

- `resume/index.html` — semantic resume page, metadata, actions, mobile dock, no-JavaScript fallbacks.
- `assets/resume.css` — two A4 sheets, desk, responsive reader, print rules.
- `assets/resume.js` — download, print, and share actions with scoped analytics.
- `resume/Sandeep-Singh-Resume.pdf` — static two-page A4 PDF, vector text.
- `assets/og-resume.jpg` — 1200 x 630 social preview.
- `resume/README.md` — content sources, metric gaps, PDF regeneration, and checks.

Home integration:

- Resume appears in both view switches (desktop and mobile) and the footer, not as a separate primary navigation item.
- The home view switch uses a link for Resume, not a state button, so it has no `aria-pressed`.
- The desktop navigation keeps all six section links from 1024px with a compact 16px link gap between 1024 and 1279, so the logo, links, Book/Classic/Resume switch, and theme toggle stay on one line. Between 1024 and 1199 the header CTA is hidden to make room for the switch; the hamburger menu (with its own switch) is used below 1024px. The breakpoint is 1024 in both `assets/styles.css` and `assets/site.js`.
- The resume page does not load `book.js` or `book.css` and has no theme toggle. Dark mode changes the desk and chrome only; the sheet stays paper-light.
- The two-page deck uses page 1 for the profile, competencies, Western Union, and Capgemini; page 2 carries the earlier roles, recognition, toolkit, education, and writing. The optional writing-examples line and Development row are omitted to keep page 2 on one sheet. No third page is generated.
- Print uses native square list markers so the PDF text order stays logical for ATS; the screen keeps the custom brass markers.
- The resume rail is hidden below 1280px. Resume switch links meet the 44px touch target on coarse pointers.

Visible copy and print styles are the source of truth. After any change, regenerate the PDF and bump its query version. See `resume/README.md` for the full procedure.

---

## Deploy And Branching — Updated 2026-12-13

Hosting: Cloudflare Pages, project `my-website`, connected to GitHub.

- `main` is the production branch. A push to `main` builds and goes live at `https://sandeepsingh87.in`.
- `develop` is the working branch. A push builds a preview at `https://develop.my-website-bfk.pages.dev`. (`my-website.pages.dev` belongs to someone else; the project subdomain is `my-website-bfk`.)
- Flow: commit on `develop`, push, check the preview, then fast-forward `main` to `develop` and push. Do not commit straight to `main`.
- Earlier practice (a temporary branch pushed straight to `main`) is retired. `harkbranch` and `Analytics` were merged and deleted.
- Cloudflare build settings live in the dashboard, not the repo: framework None, build command `node scripts/build-site.mjs`, output directory `dist`, root directory blank. Settings apply from the next build.
- `scripts/build-site.mjs` uses an allowlist. **A new top-level page or folder is not published until it is added to `FILES` or `DIRS`.** All `.md` files, `scripts/`, `.agents/`, `.cursor/`, `skills-lock.json`, `sessions/_session-template.html` and the Testing Lab source and docs are intentionally not published. Before 2026-12-13 the whole repo root was deployed and `SESSION_HANDOFF.md` was publicly readable.
- Cloudflare serves clean URLs (`/privacy.html` redirects to `/privacy`), and `404.html` gives unknown URLs a real 404.
- `_redirects` rewrites Testing Lab deep routes to the app. Targets must be the folder path (`/testing-lab/money-transfer/`), not `index.html`, or Cloudflare answers with a 308. Add a rule when a new app route is added.
- Previews build with the same dashboard settings as production.

## Audit Fixes — 2026-12-13

- Added `privacy.html` (Cloudflare Web Analytics, Microsoft Clarity, GA4, local storage, Google Fonts, opt-out) with a Privacy link in the footers of home, Playbook, all session pages, the session template and `add-session-shell.js`. There is no consent banner; analytics load on every visit. A consent gate is a possible future change in `assets/analytics.js`.
- Added `_redirects`, `404.html` and `scripts/build-site.mjs` (see above). Sitemap now lists `/privacy.html` and `/testing-lab/money-transfer/`.

Open items from the same audit, not yet done:

- `og:image` / `twitter:card` and image dimensions missing on `getting-started-with-playwright-2026.html` and `why-qe-is-not-just-testing.html`; the session template also lacks canonical and `og:image`.
- Only 2 of 7 session articles have `Article` JSON-LD.
- `sitemap.xml` `lastmod` dates are hand-maintained and partly stale.
- Testing Lab `dev.html` has no canonical, Open Graph tags or `<h1>`.
- Playbook filter chips lack `aria-pressed`; `library.html` builds cards with `innerHTML` (safe today because the data is trusted).
- `ace-pune`, `arteta` and `atlassian-training` pages do not load `session-shell.css`.
- `Archive/` has broken links (it is disallowed in `robots.txt`).
- "18+ years" is hard-coded in several places.

---

## Important Recent Decisions

### 1. Keep Static Site for Now
An earlier AI tool started an Astro migration by adding untracked files such as:

- `astro.config.mjs`
- `package.json`
- `src/`
- `tailwind.config.mjs`
- `tsconfig.json`

That migration was incomplete and was removed. The recommendation was to keep the current static site stable and improve it incrementally.

### 2. Rename "Library" to "QE Playbook"
The user wanted the library to become the main attraction of the site and asked for a better name.

Chosen product-facing name:

**QE Playbook**

Reasoning:

- More active and practical than "Library"
- Stronger fit for Quality Engineering audience
- Suggests usable guides, patterns, field notes, and training material
- Still professional and not gimmicky

The URL remains `library.html` for now to avoid breaking existing links.

### 3. Recent Committed Improvements
Notable commits since the QE Playbook rename:

- `734048b` — Clean up repo hygiene, dedupe CSS, add SEO/PWA basics (`robots.txt`, `sitemap.xml`, `manifest.json`, `favicon.svg`)
- `b19c674` — Fix missing Testing Lab nav link and duplicate nav/footer on 2 pages

Earlier commit `2a4603f` includes:

- Visible nav/footer labels changed from `Library` to `QE Playbook`
- Home hero primary CTA changed to `Explore QE Playbook`
- New home-page `QE Playbook` feature section added near the top
- `library.html` hero redesigned around the Playbook positioning
- Playbook search placeholder and labels updated
- Top nav overlap on home page fixed
- Missing design token issues fixed for hero spacing/text sizing
- Stale `links.html` labels updated

### 4. Mobile And Theme Rules
Mobile compatibility and theme consistency are important project requirements.

- Default theme should be `light`.
- User-selected theme is stored in `localStorage` under the key `theme`.
- `assets/site.js` is the source of truth for theme toggle behavior.
- Theme toggle should work globally across pages that include `assets/site.js`.
- Session pages should use `<html data-theme="light">` and respond to `[data-theme="dark"]` where they define page-specific styles.
- On mobile, verify there is no horizontal overflow and fixed nav/progress bars do not cover page content.

---

## Current Page Behavior

### Home Page: `index.html`
Primary purpose:

- Introduce Sandeep as a QE leader
- Drive visitors into the QE Playbook
- Still provide About, Experience, Skills, LinkedIn, and Contact sections

Important sections:

- Fixed top navigation
- Hero with profile image and stats
- Primary CTA: `Explore QE Playbook`
- QE Playbook feature section
- About
- Experience
- Skills
- Certifications
- LinkedIn badge section
- Contact
- Footer

Known note:

- The top nav is fixed. When editing hero spacing, verify it does not overlap content.

### QE Playbook Page: `library.html`
Primary purpose:

- Searchable collection of learning/session/training content
- Uses `library-data.js` as the content catalog
- Renders featured cards and all entries dynamically

Current visible title:

**QE Playbook**

Current dynamic features:

- Total entries count
- Category count
- Latest added date
- Search input
- Category filter chips
- Sort dropdown
- Featured section
- Empty state

### Data Source: `library-data.js`
Each Playbook entry uses this shape:

```js
{
  id: "unique-id",
  title: "Entry title",
  category: "Training",
  date: "2026-05-18",
  duration: "20 min read",
  description: "Short description.",
  tags: ["Tag One", "Tag Two"],
  file: "sessions/example.html",
  featured: true
}
```

Currently active entries include:

- `website-hosting-tutorial`
- `atlassian-infrastructure-deep-dive`
- `playwright-getting-started-2026`
- `qe-is-not-just-testing`

Several possible future entries are present but commented out.

---

## Design System Notes

The site uses hand-written CSS.

### Shared Design Tokens
Defined in:

`assets/styles.css`

Important token groups:

- Fonts:
  - `--font-display`: Instrument Serif
  - `--font-body`: DM Sans
- Text sizes:
  - `--text-xs`
  - `--text-sm`
  - `--text-base`
  - `--text-lg`
  - `--text-xl`
  - `--text-2xl`
  - `--text-3xl`
- Spacing:
  - `--space-1` through `--space-32`
- Colors:
  - Light/dark theme variables
  - Category colors for Training, Course, Session, Project, Workshop

### JavaScript Behavior
Shared behavior lives in:

`assets/site.js`

It handles:

- Theme toggle with localStorage
- Mobile navigation
- Scroll-to-top button
- Reading progress bar
- Table of contents active state
- Copy-code buttons
- LinkedIn badge theme sync

Avoid duplicating these behaviors inline unless there is a clear reason.

---

## How To Add A New Playbook Entry

1. Create a new HTML file in `sessions/`.
2. Prefer starting from:

```text
sessions/_session-template.html
```

3. Add or update the entry in:

```text
library-data.js
```

4. If the page was generated externally and does not have the shared shell, run:

```sh
node scripts/add-session-shell.js sessions/new-session.html
```

5. Test locally:

```sh
python3 -m http.server 8000
```

Open:

```text
http://127.0.0.1:8000/index.html
http://127.0.0.1:8000/library.html
```

---

## Recommended Next Improvements

### High Priority
1. Improve the QE Playbook content model:
   - Add `level`: Beginner / Intermediate / Advanced
   - Add `topic`: Automation / QE Strategy / AI / Web / Platform
   - Add `summaryBullets` or `takeaways`
   - Add `recommendedFor`

2. Make the Playbook cards more compelling:
   - Show "Start here" badge for beginner content
   - Add reading path sections
   - Add topic-based grouping
   - Add "Latest", "Most practical", or "For QE leaders" views

3. Add more real content:
   - AI in Testing
   - Playwright MCP / agentic testing
   - API testing with Postman/RestAssured
   - Test strategy for fintech products
   - QE role in SAFe/Agile programs

### Medium Priority
1. SEO enhancements (basics done):
   - ~~`robots.txt`~~ ✓ (includes `Disallow: /Archive/`)
   - ~~`sitemap.xml`~~ ✓
   - Session-level canonical + OG tags on all 7 articles ✓
   - ~~JSON-LD Person schema on home~~ ✓ (also on resume and two session pages)
   - ~~dedicated OG image (1200×630)~~ ✓ for home and resume (`assets/og-home.jpg`, `assets/og-resume.jpg`)

2. PWA basics (done):
   - ~~`manifest.json`~~ ✓
   - ~~`favicon.svg`~~ ✓
   - ~~theme color~~ ✓
   - Still todo: installable PWA (service worker, PNG icons) if desired

3. Improve image performance:
   - Keep `profile.webp` as the preferred profile image
   - Keep `profile.jpg` as fallback where useful
   - Add explicit dimensions and loading behavior

4. Add a content workflow:
   - Use a repeatable template for AI-generated sessions
   - Keep all session metadata in `library-data.js`

### Low Priority
1. Analytics are already live (`assets/analytics.js`: Cloudflare Web Analytics, Clarity, GA4) and disclosed on `privacy.html`. Keep that page in step if providers change.

2. Consider framework migration later:
   - Astro is still a good future fit
   - Do not restart migration unless there is time to migrate all pages and session content cleanly

---

## Known Cautions For Future AI Tools

1. Do not start an Astro/Next/Tailwind migration without explicit approval.
2. Do not delete or rewrite `sessions/` content casually.
3. Keep `library.html` URL unless the user explicitly approves a redirect/rename plan.
4. Do not recreate or force-push over `main`; it is the live site. (The old `legacy` branch no longer exists.)
5. Always check `git status` before editing, and work on `develop`.
6. If there are uncommitted user changes, do not overwrite or revert them.
7. The site uses static relative links, so check links in local static server.
8. If changing nav labels, update all relevant files:
   - `index.html`
   - `library.html`
   - `links.html`
   - session shell/template if needed
9. If adding session pages, also update `library-data.js`.
10. Verify the fixed nav does not overlap hero/page content.
11. Verify mobile compatibility at around 390px wide before shipping visual changes.
12. Do not add page-specific theme logic if shared `assets/site.js` can handle it.

---

## Suggested Prompt For Next AI Session

Use this exact prompt to resume with another AI tool:

```text
You are working on my static personal website at /Users/sandeepsingh/my-website.
First read SESSION_HANDOFF.md and README.md.
Then inspect git status, index.html, library.html, library-data.js, assets/styles.css, assets/library.css, and assets/site.js before making changes.

Important: this is currently a static HTML/CSS/JS site. Do not migrate to Astro/Next/Tailwind unless I explicitly ask. The main attraction is the QE Playbook at library.html. Preserve existing content and avoid overwriting user changes.

After changes, run a local static server with python3 -m http.server 8000 and verify index.html and library.html visually.
```

---

## Best Way To Work Across Multiple AI Tools

When using Codex, Cursor, Perplexity, Claude, or other tools on the same project, use this workflow:

1. **Start every session with the handoff**
   - Share `SESSION_HANDOFF.md`
   - Ask the tool to read it before proposing changes

2. **Make the tool inspect the repo**
   - Require `git status --short --branch`
   - Require reading the specific files it will edit
   - Do not rely only on pasted summaries

3. **Work in small, committed steps**
   - One goal per session
   - Commit after each stable improvement
   - Use clear commit messages

4. **Update this handoff after meaningful changes**
   - Add latest commit hash
   - Add changed files
   - Add decisions made
   - Add next steps

5. **Avoid parallel edits in different tools**
   - Finish or commit work in one tool before opening another
   - If switching mid-work, paste `git diff --stat` and `git status`

6. **Keep a "do not do" section**
   - For this project: do not casually migrate frameworks, rename URLs, or delete session pages

7. **Ask for verification, not just code**
   - The tool should run a local static server
   - It should verify home page, Playbook page, mobile nav, and search/filter behavior

8. **Use Git as the source of truth**
   - If an AI summary conflicts with `git status`, trust Git
   - If unsure, inspect the files directly

---

## Current Recommended Next Task

The best next step is to deepen the **QE Playbook** experience:

- Add richer metadata to `library-data.js`
- Create topic/learning-path groupings
- Make cards show why each entry is valuable
- Add one or two new high-quality session pages using the existing template

This improves the main attraction without risking another framework migration.
