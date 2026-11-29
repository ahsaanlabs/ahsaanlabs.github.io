# Ahsaan Labs 2.0: implementation plan

Everything happens on branch `ahsaan-labs-v2`. `main` (the live site) is untouched until the founder approves a merge. Each phase ends with a commit and a review with the founder.

## Phase A: audit and foundation  ✅ in progress
- [x] Repository audit → `AUDIT.md`
- [x] This plan
- [x] Design tokens (`assets/tokens.css`), typography, colour system, light/dark themes
- [x] `BRAND_GUIDELINES.md`
- [ ] Baseline Lighthouse numbers for the current live site → `PERFORMANCE_REPORT.md`

## Phase B: homepage  ✅ in progress
- [x] Navigation (desktop + mobile menu, theme switch, GitHub, contributor CTA)
- [x] Hero with a live 2-2-1 neural network (real forward pass, editable inputs and weights)
- [x] Platform identity, labs catalogue (objectives, level, time, maths), learning framework, applications, founder, community, notify, what's new, footer
- [x] Subscription stack: email stored in Firestore `subscribers/{email}` (no emails sent yet)
- [x] Admin: subscribers list + CSV in `admin.html`
- [x] SEO basics: meta, Open Graph, canonical, `sitemap.xml`, `robots.txt`, JSON-LD
- [ ] Founder publishes the new Firestore rules (subscribers) before merge

## Phase C: labs, one at a time (NN first)
- Shared tokens and fonts in every lab; remove emoji; consistent header and tab bar
- Python/NumPy code tab generated from the current lab state
- Share experiment via URL; save locally
- Mobile: collapsible panels, no page-level horizontal scroll
- Unit tests: JS engine vs Python reference JSON (Node, no build step) → `SCIENTIFIC_VALIDATION.md`
- Performance: KaTeX moved to one shared cached file instead of being inlined four times
- Per-lab meta description, Open Graph, canonical

## Phase D: community
- `/contribute.html` with application form (Firestore `applications`, admin status + notes)
- `/contributors.html` (only approved, consented contributors)
- GitHub: CODE_OF_CONDUCT, SECURITY, issue and PR templates, good-first-issue labels

## Phase E: notifications (after Brevo account exists)
- Double opt-in, unsubscribe, preferences, branded templates, new-lab announcements

## Phase F: quality
- Test runner + CI on GitHub Actions, Playwright smoke tests
- Accessibility pass, Lighthouse before/after, `TEST_REPORT.md`, `DEPLOYMENT.md`

Out of scope for v2: new architectures (Transformer etc.), payments, certificates.
