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
Five nodes forming an "A": the apex in cyan, the crossbar nodes in gold, the base nodes in violet, joined by a cyan-to-gold gradient stroke. Inline SVG in `index.html`. Minimum size 20 px. Keep clear space of one node diameter around it.

## Colour
Same family as the founder's portfolio (cyan, violet, gold), so both sites feel connected. All values live in `assets/tokens.css`; never hard-code colours in components.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | #0B1118 | #F6F8FB | Page |
| `--surface` | #101923 | #FFFFFF | Cards, panels |
| `--text` | #EEF3F8 | #0E1A27 | Body text |
| `--text-2` | #93A4B5 | #55677A | Secondary text |
| `--accent` | #5CC0E6 cyan | #1D7FA6 | Links, live values |
| `--accent-2` | #8B6CF0 violet | #6A47D6 | Gradients, secondary glow |
| `--highlight` | #F0B429 gold | #B97D00 | Outputs, one phrase per view |
| `--c-green` | #3DDC97 | same | "Live" indicators |
| `--c-pk` | #01411C | same | Pakistan flag only |

`--grad` (cyan → violet → gold) is used for one key phrase per heading and for primary buttons.

**Scientific visualization:** inputs `--viz-input` (violet), hidden `--viz-hidden` (cyan), outputs `--viz-output` (gold), positive weights `--viz-pos`, negative weights `--viz-neg`. Same meaning in every lab and both themes.

## Pakistan's 1st
Shown as the first thing in the hero: a pill with the Pakistan flag, "Pakistan's 1st" in large animated gradient text and the full line below it, with a rotating gradient border; repeated in the rotating seal on the live-network card. Text is set in `SITE.claimTop` / `SITE.claimSub` in `assets/site.js`.

## Typography
- **Space Grotesk 500/600:** headlines and brand.
- **Inter 400/500/600:** body and interface.
- **JetBrains Mono 400/500/600:** numbers, equations, eyebrow labels.
Fluid sizes `--t-h1`, `--t-h2`, `--t-h3`. One font request to Google Fonts with only these weights.

## Layout and motion
- Glass cards with thin borders; alternating tinted bands with a faint grid separate sections.
- Section pattern: mono eyebrow with number (`01 Why Ahsaan Labs`), large headline, short lead.
- Motion only when it explains something (signal flowing along a weight) or reveals content on scroll. All motion is off under `prefers-reduced-motion`.
- Digital effects with a purpose: particle network in the hero and community panel (reacts to the pointer), signal dots flowing along weights, sliding convolution window, scrolling formula strip, auto-playing learning framework. All stop under `prefers-reduced-motion` and when off-screen.
- No emoji in interface text, no stock robots or AI-generated faces.
