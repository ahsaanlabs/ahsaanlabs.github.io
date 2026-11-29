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
Five nodes forming an "A" in three tones: apex node teal, crossbar nodes pale mint, base nodes and strokes in the text colour. Inline SVG, animated: three faint orbits with electrons circling the A (nav, footer, legal pages, hero). Minimum size 20 px.

## Colour
The site opens in the **white (light) theme** by default; dark is optional from the toggle (saved as `al-theme`).

Midnight base and **teal** as the only accent (also used for highlights). All values live in `assets/tokens.css`; never hard-code colours.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | #0B111B midnight | #FFFFFF | Page |
| `--surface` | #101A28 deep navy | #FFFFFF | Cards, panels |
| `--text` | #F1F3ED warm white | #0F1722 | Headings and body |
| `--text-2` | #A5B1C0 slate | #4A5666 | Secondary text |
| `--accent` | #79E7BE teal | #0D9488 teal | Buttons, links, live values |
| `--highlight` | #79E7BE teal | #0D9488 | "Made Visible.", "Open to the World.", "Pakistan's 1st", network output values |
| `--mint` | #C3F5E1 | #5EC4B6 | Logo crossbar nodes, output nodes in diagrams |

Rules: no gradient or multi-colour text inside a sentence; the highlight colour is used for one phrase at a time. Diagrams: input blue `--viz-input`, hidden teal `--viz-hidden`, output pale mint `--viz-output`, negative weights soft red `--viz-neg`.

## Pakistan's 1st
One quiet line above the headline: a small flag, "Pakistan's 1st" in teal, then "interactive, open-source AI visualization platform" in slate. Text is set in `SITE.claimTop` / `SITE.claimSub` in `assets/site.js`.

## Typography
- **Space Grotesk 500/600:** headlines and brand.
- **Inter 400/500/600:** body and interface.
- **JetBrains Mono 400/500/600:** numbers, equations, eyebrow labels.
Fluid sizes `--t-h1`, `--t-h2`, `--t-h3`. One font request to Google Fonts with only these weights.

## Layout and motion
- Thin-bordered cards; alternating faintly tinted bands separate sections.
- Section pattern: mono eyebrow with number (`01 Why Ahsaan Labs`), large headline, short lead.
- Motion only when it explains something (signal flowing along a weight) or reveals content on scroll. All motion is off under `prefers-reduced-motion`.
- Atomic logo at the live-network card corner: the A with three electron orbits (0°, 60°, 120°) and two slow planet rings (desktop only).
- Learning framework (desktop): a vertical rail with a glowing dot that slides to the active step; the active step glows softly.
- Allowed motion: the moving-dots network behind the hero and community panel (one neutral colour, reacts to the pointer), signal dots along weights in lab previews, scroll reveals, auto-playing learning framework. No scan lines, marquees, rotating badges or glow blobs. Everything stops under `prefers-reduced-motion`.
- No emoji in interface text, no stock robots or AI-generated faces.
