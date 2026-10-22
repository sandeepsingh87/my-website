# Resume View

Third public view of sandeepsingh87.in, served at <https://sandeepsingh87.in/resume/>. It opens directly; it does not redirect through the home page.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic two-page resume, metadata, header actions, mobile dock, no-JavaScript fallbacks. |
| `../assets/resume.css` | Two A4 sheets, warm desk, responsive reader, print rules, reduced-motion and no-JavaScript styles. |
| `../assets/resume.js` | Download, print, and share actions plus scoped analytics events. |
| `Sandeep-Singh-Resume.pdf` | Static two-page A4 PDF generated from this page. |
| `../assets/og-resume.jpg` | 1200 x 630 social preview with the two-page label. |

Shared dependencies are `../assets/styles.css` for reset and base tokens and `../assets/analytics.js` for analytics. The page does not load `home.css`, `book.css`, or `book.js`.

## Document structure

One `<article id="resume">` contains two semantic page sections. Each screen sheet is exactly 210 x 297 mm. Print forces a page break after page 1, and the document never creates a third page.

**Page 1 — The Leader**

- Masthead: name, title, domain line, contact, and `18+ Years · 5 Companies · 30+ QA Professionals`.
- `01 / Profile` and `02 / Core Competencies`.
- Western Union: Mar 2018 – Present, current title, progression line, team and delivery scope, five bullets.
- Capgemini: Sep 2014 – Feb 2018, clients, three bullets.
- Footer with `01 / 02`.

**Page 2 — The Career and Credentials**

- Slim running header with name, email, LinkedIn, and `02 / 02`.
- `03 / Experience / Continued`: Cognizant, ITC Infotech, and Infosys, each with client and two bullets.
- `04 / Selected Recognition`: WUTAAS, Best Team and Flair Award plus WU Glint, and the Capgemini Certificate of Recognition.
- `05 / Technical Toolkit`: seven label/content rows.
- `06 / Education & Certifications`: education and the full certification list.
- `07 / Selected Writing & Community`: seven Playbook field guides and Atlassian Community event recaps.
- Footer with `02 / 02`.

## Content sources and fact reconciliation

The copy follows the two-page brief in `RESUME_VIEW_PROMPT_2PAGE.md`. Facts were checked against the current public site, the public LinkedIn profile, and the user-supplied September 2025 CV.

Where sources conflict, the current public source wins:

- Experience total is **18+ years**, not the older CV's 16 years.
- Western Union is one role from **Mar 2018 – Present**, not a 6+ year tenure.
- The current official title is **Manager, Solution Engineering - End-to-End Quality Engineering**; "Test Manager" is not used as the current title.
- Capgemini, Cognizant, ITC Infotech, and Infosys dates follow the current LinkedIn profile.
- The **30+ QA professionals** scope is used only as the user-supplied team scope; it does not describe direct reports.
- The phone number in the older CV is intentionally excluded. Contact is Pune, email, LinkedIn, and the website only.
- The screen layout uses the typographic `SS` monogram, not a headshot; the print layout omits the decorative masthead and monogram so extracted text begins with the name.
- Atlassian activity is described as event recaps, not speaking or conference presentations.

## Fit decisions

Page 1 fits at its target sizes: profile and bullets are 9.8pt, core competencies 9.6pt, and section labels 7.5pt. Page 2 uses a 9.5–9.6pt body and 7pt labels.

To keep page 2 on one sheet, the brief's fallback order was applied:

1. The optional selected-writing examples line was omitted.
2. The optional Development row was omitted.

All required content remains: name, contact, current role header, progression, education, and core certifications. No third page or appendix exists.

## Known content gaps

The resume is intentionally metric-light. The following are not public or confirmed and were therefore omitted:

- Direct-report counts and reporting structure
- Defect reduction, automation coverage, or release-cycle metrics
- Revenue, transaction volume, or cost outcomes
- Additional awards and external speaking claims

Add these only after Sandeep confirms the exact numbers. Replace a weaker bullet rather than adding a line, and keep the two-page limit.

## PDF regeneration

The PDF is a static artifact generated from this HTML and print CSS. It is not generated at runtime and must be regenerated whenever visible copy or print styles change.

Recommended process:

1. Start a local static server from the repository root, for example `python -m http.server 8000`.
2. Open `http://localhost:8000/resume/` in Chrome or Edge.
3. Use the Print action and choose **Save as PDF**.
4. Set A4 portrait, margins **None**, scale **100%**, and **Background graphics** on.
5. Turn off browser headers and footers.
6. Save over `resume/Sandeep-Singh-Resume.pdf`.
7. Bump the PDF query version in `resume/index.html` so returning visitors do not receive a cached copy.

The shipped file was produced with Chrome DevTools Protocol `Page.printToPDF` using `preferCSSPageSize: true`, `printBackground: true`, zero margins, and headers and footers off, after waiting for `document.fonts.ready` and two animation frames. The page title was set to `Sandeep Singh - Quality Engineering Leader - Resume` immediately before printing so the PDF metadata title matches the brief.

An unattended Chrome command can produce the same layout:

```sh
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="resume/Sandeep-Singh-Resume.pdf" \
  "http://localhost:8000/resume/"
```

The command uses the HTML title as the PDF title. Use the print dialog or the DevTools Protocol method when the exact metadata title matters.

Do not screenshot the pages, rasterise them, or add a PDF library, build step, or runtime dependency.

## Current PDF checks

- Exactly two pages; `/Count 2` and two form feeds in `pdftotext`.
- Each page A4 portrait: MediaBox 594.96 x 841.92 pt, within 1pt of 595 x 842.
- No third or blank page.
- Vector text; selectable, searchable, and copyable.
- Page 1 extracted text begins with `SANDEEP SINGH`, followed by the headline and contact line; no decorative masthead precedes it.
- Eight link annotations across five destinations: email (2), LinkedIn (2), website, Playbook, and resume URL (2).
- Page 1 footer `01 / 02`; page 2 running header and footer `02 / 02`.
- No browser header, footer, URL, or date.
- File size approximately 272 KB (278,481 bytes).
- Title metadata: `Sandeep Singh - Quality Engineering Leader - Resume`. The CDP generator does not expose author or subject fields.
- No phone number, stale first-page counter, or stale page-count claim in the extracted text.

After regenerating, run `pdftotext -layout` and confirm that page 1 ends after the Capgemini footer, page 2 starts with the running header, dates stay beside the correct employers, and the text ends with a single page-2 footer.

## Analytics

`../assets/resume.js` sends three scoped events through the shared analytics layer:

| Event | Parameters |
| --- | --- |
| `resume_download` | `format: 'pdf'` |
| `resume_print` | `format: 'a4'` |
| `resume_share` | `method: 'native'` or `method: 'clipboard'` |

The page loads `analytics.js` once, so it does not send a duplicate resume page view. The share action always uses the canonical URL `https://sandeepsingh87.in/resume/` without query parameters. No names, email addresses, or user-entered data are sent.

## SEO

- Canonical URL: `https://sandeepsingh87.in/resume/`
- Description and social copy say two-page A4 resume.
- Structured data: `ProfilePage` with `Person`
- Sitemap entry: `/resume/` with `lastmod` 2026-10-22
- The PDF is not listed in the sitemap; the HTML page is the canonical entry.
- The OG card is 1200 x 630 and labels the document as two A4 pages.

## Related files

- Home view switch and navigation: `../index.html`, `../assets/book.css`
- Sitemap: `../sitemap.xml`
- Site overview and analytics notes: `../README.md`
