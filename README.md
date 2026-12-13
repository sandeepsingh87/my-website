# Sandeep Singh — Personal Website

This repository contains the source for a static personal website created by Sandeep Singh. The site is built with plain HTML, CSS, and JavaScript, and includes a home page with book and classic views, a resume view, the QE Playbook, a Testing Lab demo app, and useful links/resources.

Live site: [sandeepsingh87.in](https://sandeepsingh87.in/)

## Project overview

- `index.html` — personal landing page for Sandeep Singh, featuring a professional profile, experience highlights, and navigation to other site sections. The page offers a book view and a classic view, switched from the home page.
- `resume/` — third public view at `/resume/`, with a two-page A4 resume, print and download actions, and a static PDF.
- `assets/resume.css`, `assets/resume.js` — resume sheets, responsive reader, print styles, and resume actions/analytics.
- `assets/og-resume.jpg` — 1200 x 630 social preview for the resume page.
- `resume/README.md` — resume sources, fact-check notes, content gaps, and PDF regeneration steps.
- `library.html` — QE Playbook page that displays session notes, training material, and learning resources using `library-data.js`.
- `links.html` — redirect page that sends visitors to `library.html`.
- `library-data.js` — data source for the QE Playbook catalog, including session metadata, descriptions, tags, and file links.
- `testing-lab/` — Vite + React demo app for hands-on QE practice (published as static files).
- `assets/analytics.js` — shared analytics layer (Cloudflare Web Analytics, Microsoft Clarity, optional GA4).
- `assets/site.js` — shared JavaScript for theme switching, mobile navigation, scroll-to-top, table of contents highlighting, copy buttons, and reading progress.
- `assets/session-shell.css` — reusable shell styles for generated session pages.
- `scripts/add-session-shell.js` — helper script that adds the shared header, footer, reading progress bar, and site JavaScript to generated session HTML files.
- `sitemap.xml`, `robots.txt`, `manifest.json`, `favicon.svg` — SEO and PWA basics.
- `privacy.html`, `assets/privacy.css` — what the site measures (Cloudflare, Clarity, GA4) and how to opt out. Update it if analytics providers change in `assets/analytics.js`.
- `404.html` — real 404 page. Without it, Cloudflare Pages answers unknown URLs with the home page and a 200.
- `_redirects` — Cloudflare Pages rewrites so Testing Lab deep links (`/testing-lab/money-transfer/transfer`, etc.) load the app after a refresh.
- `scripts/build-site.mjs` — copies only public files into `dist/` so internal notes, prompts and sources are not deployed.
- `blog/` — directory reserved for future blog content (currently unused).
- `sessions/` — directory containing session and training note pages.
- `sessions/_session-template.html` — starter template for new session pages.
- `sessions/planned-entries.md` — draft ideas for future Playbook entries.
- `Archive/` — archived site pages and content (excluded from crawlers via `robots.txt`).

## Goals

- Create a personal website to showcase experience in Quality Engineering, end-to-end testing, and training resources.
- Build a clean, responsive static site with easy navigation and a polished design.
- Maintain a growing QE Playbook of resources, notes, and session material.

## How to use

1. Open `index.html` in a browser to view the homepage.
2. Open `resume/` or click Resume in the home navigation to view the two-page resume.
3. Open `library.html` to explore the QE Playbook and session notes.
4. Open `testing-lab/` to try the interactive QE demo app.
5. Update `library-data.js` to add new Playbook entries and link them to pages in `sessions/`.

## Resume view and PDF

The resume is a static page at `resume/index.html` with two exact A4 sheets for screen and print. The top bar and the mobile dock offer Download PDF, Print, and Share. Print calls the browser print dialog; the download action serves `resume/Sandeep-Singh-Resume.pdf`. The PDF is a real, selectable-text two-page artifact, not a screenshot, and contains no browser header or footer.

Visible copy and print styles are the source of truth. After any copy or layout change, regenerate the PDF and bump its query version in `resume/index.html`. Full instructions, content sources, known metric gaps, and acceptance checks are in `resume/README.md`.

The site has no bundler and no PDF dependency (deploys run only the small copy step described under Deploying). Use the browser print dialog or a local headless Chrome/Edge print with A4, margins none, scale 100%, background graphics on, and headers and footers off.

## Adding a new session page

Best option:

1. Copy `sessions/_session-template.html` to a new file in `sessions/`.
2. Replace the title, metadata, and main content.
3. Add the new page metadata to `library-data.js`.

If a page is generated outside the repo by an AI tool or written manually as a full HTML file, place it in `sessions/` and run:

```sh
# From the repo root
node scripts/add-session-shell.js sessions/new-session.html
```

If you are already inside the `sessions/` folder, run:

```sh
node ../scripts/add-session-shell.js new-session.html
```

This adds the consistent Sandeep Singh header, QE Playbook back button, shared footer, scroll-to-top button, reading progress bar, and shared site JavaScript.

## Analytics

The public site uses a single shared layer in `assets/analytics.js`. Pages load that file once. Do not paste third-party snippets into individual HTML files.

Configuration lives at the top of `assets/analytics.js` in `ANALYTICS_CONFIG`. Do not put passwords, OTPs, personal information, or user data there.

### Cloudflare Web Analytics

Primary traffic analytics: page views, visitors, URLs, referrers, and available RUM/performance data.

Configure in `assets/analytics.js`:

- `cloudflareEnabled` (default `true`)
- `cloudflareToken` — site token from Cloudflare Dashboard → Web Analytics → your site → JS snippet

Two valid setups (use only one, or you will double-count page views):

1. **Automatic (Cloudflare Pages / proxied hostname):** enable Web Analytics in the Cloudflare dashboard and leave `cloudflareToken` empty. Cloudflare can inject the beacon at the edge.
2. **Manual JS beacon:** paste the site token into `cloudflareToken`. The shared script loads `https://static.cloudflareinsights.com/beacon.min.js`.

Verify: open a public page, then check the Cloudflare Web Analytics dashboard for the hostname after a visit. In DevTools Network, look for a request to `/cdn-cgi/rum` or `cloudflareinsights.com` when the manual token is set.

### Microsoft Clarity

Behavioural analytics: session recordings, heatmaps, clicks, and scrolling.

Configure in `assets/analytics.js`:

- `clarityEnabled`
- `clarityProjectId` — Project ID from https://clarity.microsoft.com/

Recordings mask passwords, OTPs, emails, phone numbers, and money-transfer amounts (`data-clarity-mask`).

### Google Analytics 4

Optional. The site does not use Google Tag Manager.

Configure in `assets/analytics.js`:

- `googleAnalyticsEnabled`
- `googleMeasurementId` — GA4 Measurement ID (`G-…`) from Google Analytics Admin → Data streams

### How to view analytics data

Merge to `main` (the production branch) before expecting Clarity or GA4 hits on the live site; see Deploying below.

Use a normal browser without an ad blocker when testing, then wait a few minutes (Clarity recordings can take longer the first time).

**Cloudflare Web Analytics (traffic)**

1. Open https://dash.cloudflare.com
2. Left sidebar: **Analytics** → **Web analytics**
3. Click **sandeepsingh87.in**
4. Use this for page views, visits, URLs, referrers, and performance/RUM
5. Site uses **Automatic setup** — no token in the repo

**Microsoft Clarity (behaviour)**

1. Open https://clarity.microsoft.com and sign in with the Microsoft account that owns the project
2. Open the project for `sandeepsingh87.in`
3. **Dashboard** — overview
4. **Recordings** — session playback
5. **Heatmaps** — clicks and scroll
6. Custom events (login, playbook views, lab) appear as Clarity events after people use those pages

**Google Analytics 4**

1. Open https://analytics.google.com
2. Select the property for this site
3. **Reports** → **Realtime** — confirm a visit within a few minutes
4. **Reports** → **Engagement** → **Events** — `page_view`, `playbook_article_view`, Testing Lab events
5. **Reports** → **Engagement** → **Pages and screens** — which URLs people open

**Quick test after deploy**

1. Visit https://sandeepsingh87.in/
2. Open https://sandeepsingh87.in/library.html
3. Open any page under `/sessions/`
4. Open https://sandeepsingh87.in/testing-lab/
5. Open https://sandeepsingh87.in/resume/
6. Check Cloudflare (counts), GA4 Realtime (this visit), Clarity later the same day (recordings)

### Custom events

All custom events go through `window.Analytics.track(name, params)`. Pages should not call Cloudflare, Clarity, or GA4 APIs directly.

| Event | When |
| --- | --- |
| `playbook_article_view` | Once per load for pages under `sessions/`. Includes `page_title` and `page_path` only. |
| `testing_lab_view` | Testing Lab or Money Transfer Lab opens (`lab`: `qe` or `money_transfer`) |
| `testing_lab_form_view` | QE Lab Forms view |
| `login_form_view` | Auth lab login UI shown |
| `otp_login_started` | Demo OTP send succeeded (`method`: `email` or `phone` — never the identifier) |
| `login_success` | Login succeeded (`method`: `password` or `otp`) |
| `registration_started` | User begins creating a test account |
| `registration_success` | Test account or QE lab profile saved (`surface` only) |
| `resume_download` | Resume PDF download link clicked (`format`: `pdf`) |
| `resume_print` | Resume print action used (`format`: `a4`) |
| `resume_share` | Resume link shared or copied (`method`: `native` or `clipboard`) |

Sensitive user-entered values are never sent: no passwords, OTPs, emails, phone numbers, card, or bank details. `Analytics.track` also drops parameter keys/values that look like those fields.

## Notes

- The site is static and does not require a server to run locally.
- The site is published via GitHub + Cloudflare Pages at `sandeepsingh87.in`.
- See `SESSION_HANDOFF.md` for detailed project context for AI-assisted editing sessions.

## Deploying

Hosting is Cloudflare Pages (project `my-website`), connected to the GitHub repository.

### Branches

| Branch | Purpose |
|---|---|
| `main` | Production. Every push to `main` builds and goes live at https://sandeepsingh87.in. |
| `develop` | Working branch. Every push builds a preview at https://develop.my-website-bfk.pages.dev. |

Workflow: commit and push on `develop`, check the preview, then merge `develop` into `main` to publish.

```sh
git switch develop
# ...edit, commit, push, check the preview...
git switch main && git pull --ff-only origin main
git merge --ff-only develop && git push origin main
git switch develop
```

Do not commit straight to `main`. For a larger change, branch from `develop` (for example `feature/short-name`); Cloudflare Pages normally gives other pushed branches a preview URL of the form `<branch>.my-website-bfk.pages.dev` (confirmed for `develop`; check the deployment's check run on GitHub for the exact URL).

### Build settings (Cloudflare dashboard)

These live in the dashboard, not in the repo (Workers & Pages, my-website, Settings, Builds):

- Framework preset: None
- Build command: `node scripts/build-site.mjs`
- Build output directory: `dist`
- Production branch: `main`
- Root directory: blank

`scripts/build-site.mjs` copies only an allowlist of public files into `dist/` (git-ignored). Handoff notes, prompts, `scripts/`, the Testing Lab source and docs, and all `.md` files are never published. **A new top-level page or folder must be added to `FILES` or `DIRS` in the script or it will not be published.**

Preview the real output locally:

```sh
node scripts/build-site.mjs
python -m http.server 8000 --directory dist
```

### Hosting behaviour to know

- Cloudflare Pages serves clean URLs: `/privacy.html` redirects (308) to `/privacy`. Internal links using `.html` still work.
- `404.html` is the not-found page. Without it, unknown URLs would return the home page with a 200.
- `_redirects` rewrites Testing Lab deep routes (`/testing-lab/money-transfer/transfer` and so on) to the app so a refresh works. Add a rule there when a new app route is added in `testing-lab/src/main.jsx`.
- After a settings change, push a new commit or choose Retry deployment; settings apply from the next build.
- The Testing Lab is built separately: `cd testing-lab && npm run publish:static` writes the built files that are committed under `testing-lab/`.
