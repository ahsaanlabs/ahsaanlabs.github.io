# Third-party notices

Ahsaan Labs uses the open components below. They are **not** covered by the Ahsaan Labs licences. Each keeps its own licence, which applies to that component only. Where a licence requires its notice to travel with the software, the notice is kept inside the file (for example the KaTeX build) or linked here.

| Component | Version | Used for | How it is used | Licence |
|---|---|---|---|---|
| [KaTeX](https://katex.org) | 0.19.1 | Maths formulas | Embedded in each lab page (`src/katex.js.part`, `src/katex.css.part`, including its fonts) | MIT. Copyright (c) Khan Academy and other contributors |
| [PptxGenJS](https://gitbrent.github.io/PptxGenJS/) | 3.12.0 | Creating PowerPoint files in the browser | Loaded from a CDN with a Subresource Integrity hash, only when a user asks for a deck | MIT. Copyright (c) Brent Ely |
| [html2canvas](https://html2canvas.hertzen.com) | 1.4.1 | Turning formulas and diagrams into slide pictures | Loaded from a CDN with a Subresource Integrity hash, only when a user asks for a deck | MIT. Copyright (c) Niklas von Hertzen |
| [Firebase JavaScript SDK](https://firebase.google.com) | 10.14.1 | Sign-in and the database | Loaded from Google's `gstatic.com` | Apache License 2.0. Copyright Google LLC |
| [Inter](https://rsms.me/inter/) | n/a | Page text | Google Fonts, loaded in the visitor's browser | SIL Open Font License 1.1 |
| [JetBrains Mono](https://www.jetbrains.com/lp/mono/) | n/a | Code and numbers | Google Fonts | SIL Open Font License 1.1 |
| [Space Grotesk](https://github.com/floriankarsten/space-grotesk) | n/a | Headings | Google Fonts | SIL Open Font License 1.1 |
| [IBM Plex Sans](https://github.com/IBM/plex) | n/a | Lab page text | Google Fonts | SIL Open Font License 1.1 |
| [Google Fonts service](https://fonts.google.com) | n/a | Delivers the four fonts above | A request to Google when a page loads (see the privacy page) | Service terms of Google |

## Original work in this repository

The PDF writer (`report-pdf.js`), including its QR-code encoder, the lab engines, and all lab pages are written by the founder for this project. The QR encoder follows the public QR code standard (ISO/IEC 18004); it is the founder's own implementation.

## Maintenance rules

- Before adding any dependency, record its name, version, licence and use here.
- Do not add components under licences that forbid the project's non-commercial terms or that require the project to be relicensed (for example strong copyleft such as GPL/AGPL) without the founder's approval.
- Vendored licence texts of the MIT, Apache-2.0 and OFL components are available from the links above.

## Not yet verified

An automated licence scan of the embedded KaTeX font files has not been run. This is listed in the unresolved issues in `CHANGELOG.md`.
