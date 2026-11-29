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
Five nodes forming an "A": the apex in Intelligence Teal, the crossbar nodes in Champagne, the base in the text colour, with thin connecting strokes. Inline SVG in `index.html`. Minimum size 20 px. Keep clear space of one node diameter around it.

## Colour
All values live in `assets/tokens.css`. Never hard-code colours in components.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | #0B111B Midnight | #F6F5F0 | Page |
| `--surface` | #101A28 Deep Navy | #FFFFFF | Cards, panels |
| `--text` | #F1F3ED Warm White | #0F1722 | Body text |
| `--text-2` | #A5B1C0 Slate | #4A5666 | Secondary text |
| `--accent` | #79E7BE Intelligence Teal | #0C7A57 | Primary action, live values |
| `--highlight` | #D9B77B Champagne | #8A6528 | One phrase per view, output values |

Light-mode accent and highlight are darker so they pass WCAG AA on the light background.

**Scientific visualization:** inputs `--viz-input` (blue), hidden `--viz-hidden` (teal), outputs `--viz-output` (champagne), positive weights `--viz-pos`, negative weights `--viz-neg`. The same meaning in every lab and both themes.

## Typography
- **Space Grotesk 500/600:** headlines and brand.
- **Inter 400/500/600:** body and interface.
- **JetBrains Mono 400/500/600:** numbers, equations, eyebrow labels.
Fluid sizes `--t-h1`, `--t-h2`, `--t-h3`. One font request to Google Fonts with only these weights.

## Layout and motion
- Hairline rules (`--line`) instead of heavy cards; whitespace does the separating.
- Section pattern: mono eyebrow with number (`01 Why Ahsaan Labs`), large headline, short lead.
- Motion only when it explains something (signal flowing along a weight) or reveals content on scroll. All motion is off under `prefers-reduced-motion`.
- No gradient text, no glow blobs, no emoji in interface text, no stock robots or AI-generated faces.
