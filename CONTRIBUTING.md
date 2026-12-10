# Contributing to Ahsaan Labs

Thank you for helping. Good first contributions:

- Report a mistake or unclear explanation (open an issue).
- Suggest a new lab, with the topic and the example you would teach.
- Improve wording, accessibility or phone layout.
- Build a new lab in the same style.

## Style of a lab

- One operation per step, with the real numbers shown.
- Colour-paired operands, so learners see which values are multiplied.
- Concepts explained before the calculation, in plain English, with formulas in LaTeX.
- A custom tab, so learners can change the example.
- Works offline as one HTML file (no frameworks).

## How to work

1. Fork the repo and create a branch.
2. Edit files in `src/` (never edit `dl/*.html` by hand), then run `python src/build.py <lab>`.
3. Check the lab in your browser and compare your numbers against a small Python reference.
4. Open a pull request and describe what you changed.

## Before your pull request can be merged

1. **Accept the [CLA](CLA.md).** Tick the CLA box in the pull request template. An automatic check blocks merging until you do. The CLA lets the founder keep the project under one owner and relicense it. You keep your own copyright.
2. **No ownership comes with contributing.** Contributions do not give ownership, partnership, equity or governance rights ([GOVERNANCE.md](GOVERNANCE.md)). You are credited in [CONTRIBUTORS.md](CONTRIBUTORS.md).
3. **Founder approval** is required for changes to core architecture, branding, licensing and official releases.
4. **Licences.** Code you add is used under [PolyForm Noncommercial 1.0.0](LICENSE) and content under [CC BY-NC-ND 4.0](CONTENT-LICENSE.md), as the founder's project. Record any new dependency in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
5. **Privacy.** Never include secrets, keys, student names, marks or rosters.
6. Be kind: see the [Code of Conduct](CODE_OF_CONDUCT.md). Security problems go to [SECURITY.md](SECURITY.md), not to a public issue.
