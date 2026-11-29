# Ahsaan Labs: audit (v2 starting point)

Date: 2026-11-29. Branch: `ahsaan-labs-v2`, cut from `main` at `879f992`.

## 1. What exists

| Area | Files | State |
|---|---|---|
| Hub page | `index.html` (16 KB, inline CSS/JS) | Works. Dark/light toggle, 4 lab cards, "coming soon" cards, live GitHub star count, sign-in chip. |
| Labs (built) | `dl/neural-network.html`, `dl/cnn.html`, `dl/rnn.html`, `dl/lstm.html` (≈0.8 MB each) | Work. Generated from `src/` by `src/build.py`. Never edited by hand. |
| Lab sources | `src/*.template.html`, `src/*_build.js`, `src/*_arch.js`, `src/common.{js,css}`, `src/panel.js` | Vanilla JS, KaTeX, SVG. No framework, no npm. |
| Python references | `src/{nn,cnn,rnn,lstm}_ref.py` → `*_ref.json` | Reference numbers for the default examples. No automated JS-vs-Python test runs them. |
| Sign-in and stats | `labs-auth.js`, `firestore.rules`, `admin.html`, `privacy.html` | Firebase (Spark plan): Google sign-in limited to UOL domains, usage events, unique visitors, teacher download quota, admin dashboard. |
| Docs | `README.md`, `CONTRIBUTING.md`, `FIREBASE_SETUP.md`, `LICENSE` (MIT) | Short. No code of conduct, security policy, issue or PR templates. |
| Deploy | GitHub Pages from `main`, `.nojekyll` | No CI, no tests, no sitemap or robots.txt. |

### Lab inventory (tabs)

- **Neural Network:** Step by step, Architecture (guided forward/backward, look inside), Show all, Gradient check, Training, Custom network. PDF/PPTX export.
- **CNN:** Step by step, Architecture builder (presets incl. AlexNet, shapes, parameters, receptive field), Show all, Gradient check, Training, Custom (image, filters, stride, padding).
- **RNN:** Step by step, Architecture, BPTT, letter/word examples, custom sequence, vanishing/exploding gradients.
- **LSTM/GRU:** Step by step, Architecture, Story (biryani/pasta), LSTM ↔ GRU switch, BPTT.

Git history: 13 commits, all on `main`, linear, no tags.

## 2. Findings

### Design and brand
- Hub and labs use different visual systems: hub is dark with Space Grotesk/Inter and a blue-violet-gold gradient; labs are light with IBM Plex Sans and their own colours. No shared tokens.
- Gradient text, gradient buttons and glow blobs on the hub read as template-like.
- Emoji in interface text (sign-in bar and chip in `labs-auth.js`).
- No founder story, no "why", no learning method, no community depth on the hub.

### Functionality
- All four labs work and compute real numbers. Default examples match the Python references (checked by hand during development).
- No shareable experiment URLs, no saved experiments, no Python code view, no challenges.
- The CNN lab lets learners draw/edit a grid image; there is no photo upload.
- "Coming soon" cards (Transformer, ML, NLP, Agents) promise work that is out of scope for v2.

### Performance
- Each lab is one ≈0.8 MB HTML file. About 0.64 MB of that is inlined KaTeX CSS+JS, repeated in all four files, so nothing is shared across labs in the browser cache.
- Labs load IBM Plex Sans from Google Fonts (render-blocking stylesheet).
- Firebase SDK (≈3 modules from gstatic) loads on every page, including the hub.
- The hub is light (16 KB + fonts + Firebase).

### Mobile and accessibility
- Hub nav hides "Start here" on phones but has no menu; works but cramped.
- Labs have a viewport tag; wide SVG diagrams scroll horizontally on phones.
- Theme toggle button uses a symbol (◐) with an aria-label (good). Lab tab bars are buttons without tab roles.
- Reveal animations respect `prefers-reduced-motion` on the hub.

### SEO
- Labs have titles but **no meta description, no Open Graph/Twitter tags, no canonical URL**.
- No `sitemap.xml`, no `robots.txt`, no structured data, no social preview image.

### Security and privacy
- Firebase web config in `labs-auth.js` is public by design; protection is in `firestore.rules` (reviewed: writes are field-whitelisted, admin reads only). The API key is not restricted by HTTP referrer yet.
- Admin page is `noindex` and only shows data to the admin account (enforced by rules, not just UI).

### Dependencies
- Runtime: KaTeX (inlined), Google Fonts, Firebase JS SDK 10.14.1 from gstatic. No npm, no lockfile.
- Build: Python 3 (standard library only).

## 3. Design inspiration review (mindhyve.ai)

Observed qualities worth learning from (not copied): warm near-black background, thin hairline rules, small mono "eyebrow" labels with version-style numbering, one warm accent colour used sparingly on a key phrase, large light-weight headline, numbered table-of-contents card, generous whitespace, few but deliberate animations.

## 4. Decisions taken with the founder (2026-11-29)

1. **Keep the UOL sign-in gate** on the labs for now (guests: first 70 % of the forward pass).
2. **Keep Firebase** as the only backend (no Supabase).
3. **Subscriptions now only store the email** in Firestore. No emails are sent yet; double opt-in, unsubscribe and announcements come later with Brevo.
4. **"Pakistan's 1st" positioning:** the founder confirms the claim; it stays configurable in one place (`assets/site.js`).
5. **Photos:** founder will supply; layout reserves the spaces now (see `MEDIA_REQUIREMENTS.md`).
6. **Social accounts** use the handle `asifahsaan`; only links confirmed to exist are shown.
