# Performance report

Status: **byte sizes measured; Lighthouse not run yet.** Lighthouse/Web Vitals numbers will be added after a run under the same conditions for `main` and `ahsaan-labs-v2` (Phase F).

## Home page, own files (measured 2026-11-29)

| File | Raw | Gzip |
|---|---|---|
| `index.html` (old, `main`) | 15.6 KB | – |
| `index.html` (new) | 24.7 KB | 7.0 KB |
| `assets/tokens.css` + `assets/site.css` | 21.3 KB | 5.6 KB |
| `assets/site.js` | 16.5 KB | 6.5 KB |
| `labs-auth.js` | 21.9 KB | 7.3 KB |
| **Own code total** | **84.4 KB** | **≈ 26.4 KB** |

Also loaded: Google Fonts CSS + 3 families (≈ 100–150 KB woff2, cached across pages) and the Firebase SDK modules from gstatic (≈ 200 KB, loaded by `labs-auth.js`). The new home page uses no images except inline SVG, so it should stay well under the 500 KB target; to be confirmed with a network trace.

## Labs (unchanged so far)
Each lab HTML is ≈ 0.8 MB because KaTeX (≈ 640 KB of CSS + JS) is inlined into all four files. Plan (Phase C): serve KaTeX once as a shared, cached file.

## Ideas queued
- Load the Firebase SDK on the home page only when the subscribe form is used (saves ≈ 200 KB on first view).
- Self-host the three font families with `font-display: swap` and subsetting.
