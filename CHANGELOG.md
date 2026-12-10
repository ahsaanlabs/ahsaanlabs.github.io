# Changelog

## 10 December 2026 (Transformer export, colour logo)

- Transformer Lab now has PDF and PowerPoint export like the other labs: cover, 8 concept cards, 23 numbered steps with the architecture diagram and the real matrices, closing notice.
- The Ahsaan Labs atom logo is now in colour (blue, pink and green orbits; orange, blue, purple, green and pink nodes), on the site, labs, favicon, PDF/PPTX and the student report. Brand rules in BRAND.md are unchanged.
- Home page chip says Non-commercial instead of Open Source, to match the licence.

## 10 December 2026 (licensing and governance)

- **Licensing restructured.** Future versions of founder-owned code move from MIT to the official, unmodified **PolyForm Noncommercial 1.0.0** (`LICENSE`). Original educational content and generated documents are **CC BY-NC-ND 4.0** (`CONTENT-LICENSE.md`). The name, logo and identity are reserved (`BRAND.md`). Third-party components keep their own licences (`THIRD-PARTY-NOTICES.md`). The earlier MIT text is kept in `LICENSE-MIT-HISTORICAL.txt`: copies already obtained under MIT stay under MIT. `NOTICE.md` maps every kind of material to its licence.
- New: `CLA.md` (draft, needs legal review), `GOVERNANCE.md`, `CONTRIBUTORS.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CITATION.cff`, `.github/CODEOWNERS`, pull-request template, "Report misuse" issue template and an automatic CLA check (`.github/workflows/cla-check.yml`).
- New website page `about.html`: founder, platform, contributors, how to contribute, licensing, citation, report misuse, contact. Footers now state the real licences.
- PDF: branded cover (logo, QR to the lab, document ID, version), copyright and licence notice. PowerPoint: closing notice slide with a lab-specific QR and a correct slide-count estimate.
- **Unresolved, needs the founder or a lawyer:** see the summary in the commit message and `NOTICE.md`.

## 10 December 2026

- Admin Studio: new multi-page dashboard, logo loader and collapsible sidebar.
- Individual student reports are now real PDF files made in the browser (`report-pdf.js`): Summary (one page) and Detailed (daily chart, full day-by-day history, suggested next steps, definitions, QR code to the public site). Every figure is calculated from the loaded Firebase records and cross-checked against the daily records. Text is selectable and searchable. Nothing is uploaded.
- New logo asset `assets/logo-atom.svg`.
- PowerPoint export now shows a preview of every slide first. The file is saved, and a teacher download is counted, only when Download is pressed in the preview. PDF export already worked this way.

## 9 December 2026

- New N-Gram Lab (`dl/ngram.html`): unigram, bigram and trigram language models on a five-sentence corpus with start and end tokens. A 16-step lesson (counts, probabilities, chain rule, text generation, the zero-probability problem, add-one smoothing, perplexity, limits), a Playground for your own text (kept in the browser), an 11-question quiz and an exam question. PDF and PowerPoint export work like the other labs. Home page card, menu link and sitemap added.
- Firestore rules in the repository now list the `ngram` and `transformer` labs. They still have to be published in the Firebase console before their usage appears in the admin statistics.

- Transformer Lab, stage 2: a Step by step tab that runs a tiny trained Transformer (4 numbers per word, 2 heads, 1 + 1 layers) on four sentences and shows every calculation from embedding to softmax, word-by-word translation and the training loss. Click any result to see its arithmetic.

## 8 December 2026

- New Transformer Lab, stage 1 (`dl/transformer.html`): the full encoder and decoder architecture with eight numbered, clickable components, an 18-step guided walkthrough and small worked examples. Not yet linked from the home page.
- LSTM lab: Step by step now shows one large cell diagram (cell state, four gate columns, read-out and loss) with a time strip; backward runs on the same picture. GRU keeps the grid view; `?view=grid` shows it for LSTM too.
- RNN lab: Step by step now shows one large cell diagram with a time strip; each step lights the parts used in its calculation, backward runs in red on the same picture. The older grid view is kept at `?view=grid`.
- Fixed two formulas that showed as plain text (the learning rate symbol in all labs, a fraction in NN and RNN).
- New teal site icon and phone home-screen icon; rewritten README with screenshots of the four labs.
- Any Google account can sign in (UOL teacher accounts keep downloads). Admin dashboard can filter by institution.
- Home address moved to https://ahsaanlabs.github.io/ .

## Unreleased
- Testimonials: signed-in UOL users leave a rating and comment with their Google name and picture (with consent); admin approves before it appears on the home page.
- Time spent per lab is recorded for signed-in users (new `usage` collection; publish firestore.rules).
- Admin dashboard rebuilt: period and role filters, active users and time KPIs, daily charts, per-lab usage, ranking of the heaviest users, per-user history with Save as PDF and email.
- Privacy policy covers time tracking and usage reports.

## 2026-12-03
- CNN lab: guided tours for Step by step, Custom example and the Architecture builder.

## 2026-12-02
### Added
- Neural Network lab: separate tours for building and running your own network (Custom network tab) and for the Architecture tab.
- Neural Network lab: guided tour (welcome pop-up, 17 spotlight steps, click-to-continue, Tutorial button in the header).
### Fixed
- Diagrams: weights and biases always visible without overlap; smaller arrowheads.

## Earlier (branch `ahsaan-labs-v2`)
### Added
- New home page: "Intelligence, Made Visible." with a live 2-2-1 neural network (real forward pass, editable inputs and weights, equation inspector), lab catalogue with objectives, level, time and maths, the 7-step Ahsaan learning framework, applications, founder story, community, What's New, and a full footer.
- Design tokens (`assets/tokens.css`), site styles and script; dark and light themes; mobile menu.
- Lab-update subscription: emails stored in Firestore `subscribers` with consent. No emails are sent yet.
- Admin dashboard: subscribers table and CSV export.
- Terms of Use page; redesigned Privacy Policy (now covers subscriptions).
- SEO: meta descriptions, canonical URLs, Open Graph/Twitter tags, JSON-LD, `sitemap.xml`, social preview image.
- Internal planning notes.
### Changed
- Hero follows the page theme (white with dark lattice in light mode, glowing in dark mode); smaller Neural Lattice so the hero fits a laptop screen; atomic A with orbiting electrons at the centre of the lattice.
- Distinctive identity: dark hero band with the Neural Lattice (a turning 3D grid of neurons with signals passing input to output); live network moved into the Why section; numbered section rail on wide screens; all four labs now share the site header (atom logo, lab switcher, Asif Ahsaan link), footer and teal accent. Rollback point: git tag pre-lattice.
- Navigation: prominent "Asif Ahsaan" portfolio link (monogram, teal outline) set apart from the menu; also first item in the phone menu and on the legal pages.
- Clean professional look: midnight base, teal accent, champagne highlights, three-colour logo, no gradient text; hero keeps a subtle moving-dots network; quiet Pakistan's 1st line (champagne); animated lab previews, auto-playing learning framework, timeline for What's New.
- Atomic A logo with orbiting electrons at the live-network card; learning framework rail with a sliding, glowing dot (desktop); white (light) theme is now the default for everyone; teal accent in both themes; animated atom logo in nav and footer; fixed invisible text on Launch Lab buttons on hover.
- Sign-in pop-up, bar and chip: no emoji; the chip is hidden on the home page.

## 2026-11-29
- Removed the privacy note from the sign-in pop-up.

## 2026-11-24
- CNN Architecture Builder.
- Neural Network lab: modern step-by-step diagram; segmented controls in all labs.

## 2026-11-23
- Neural Network Architecture tab.
- UOL Google sign-in, usage stats, admin dashboard, teacher download limits, guest limit (first 70 % of the forward pass).
- Ahsaan Labs launched with the Neural Network, CNN, RNN and LSTM/GRU labs.
