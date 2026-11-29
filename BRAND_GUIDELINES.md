# Ahsaan Labs brand guidelines

## Name and lines
- **Name:** Ahsaan Labs (two words, capital A and L).
- **Primary tagline:** Intelligence, Made Visible.
- **Secondary tagline:** Built in Pakistan. Open to the World.
- **Positioning line:** Pakistan's 1st interactive, open-source AI visualization platform. It is set in one place (`SITE.claim` in `assets/site.js`). The fallback wording, if ever needed, is "Pakistan's pioneering open-source AI visualization platform."
- Supporting hooks, used one at a time, never stacked: *AI shouldn't be a black box. · Stop reading. Start experimenting. · Behind every prediction is an equation. · From curiosity to clarity. · Great ideas need great minds. · Never miss a discovery.*

## Voice
Scientific, plain and warm. Short sentences. Show the number instead of describing it. No hype, no invented statistics, no testimonials we do not have.

## Logo
Five nodes forming an "A": the apex node in emerald, the other nodes and strokes in the text colour. Inline SVG. Minimum size 20 px.

## Colour
Clean and neutral with **one accent**. All values live in `assets/tokens.css`; never hard-code colours.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | #0A0F17 graphite | #F7F8FA | Page |
| `--surface` | #111823 | #FFFFFF | Cards, panels |
| `--text` | #E6EAF0 | #0B1220 | Headings and body |
| `--text-2` | #8A96A6 | #4B5565 | Secondary text |
| `--accent` | #10B981 emerald | #047857 | Buttons, links, live values only |

Rules: headings and sentences stay one colour (no gradient or multi-colour text). The accent is never used for decoration. Scientific diagrams use muted `--viz-*` colours (input slate-blue, hidden emerald, output light grey, negative weights soft red).

## Pakistan's first
One quiet line above the headline: a small flag and "Pakistan's first interactive, open-source AI visualization platform" in small mono caps. Text is set in `SITE.claimTop` / `SITE.claimSub` in `assets/site.js`.

## Typography
- **Space Grotesk 500/600:** headlines and brand.
- **Inter 400/500/600:** body and interface.
- **JetBrains Mono 400/500/600:** numbers, equations, eyebrow labels.
Fluid sizes `--t-h1`, `--t-h2`, `--t-h3`. One font request to Google Fonts with only these weights.

## Layout and motion
- Thin-bordered cards; alternating faintly tinted bands separate sections.
- Section pattern: mono eyebrow with number (`01 Why Ahsaan Labs`), large headline, short lead.
- Motion only when it explains something (signal flowing along a weight) or reveals content on scroll. All motion is off under `prefers-reduced-motion`.
- Allowed motion: the moving-dots network behind the hero and community panel (one neutral colour, reacts to the pointer), signal dots along weights in lab previews, scroll reveals, auto-playing learning framework. No scan lines, marquees, rotating badges or glow blobs. Everything stops under `prefers-reduced-motion`.
- No emoji in interface text, no stock robots or AI-generated faces.
