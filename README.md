<p align="center">
  <a href="https://ahsaanlabs.github.io/"><img src="assets/og-image.png" alt="Ahsaan Labs: Intelligence, Made Visible" width="100%"></a>
</p>

<h1 align="center">Ahsaan Labs</h1>

<p align="center">
  Free, non-commercial, interactive AI labs that show <b>every calculation, one step at a time</b>.
</p>

<p align="center">
  <a href="https://ahsaanlabs.github.io/"><b>Open the live site</b></a> ·
  <a href="#the-labs">Labs</a> ·
  <a href="#run-it-locally">Run locally</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">
  <a href="https://ahsaanlabs.github.io/"><img src="https://img.shields.io/badge/live-ahsaanlabs.github.io-0D9488" alt="Live site"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-PolyForm%20Noncommercial-0D9488" alt="Code under PolyForm Noncommercial 1.0.0"></a>
  <img src="https://img.shields.io/badge/built%20with-plain%20JavaScript-0D9488" alt="Built with plain JavaScript">
</p>

---

## Why

Most explanations of neural networks stop at the diagram or hide the arithmetic inside a library call. Ahsaan Labs keeps both on screen: the picture of the network and the exact numbers moving through it, from the first input to the updated weight.

It is made for **students** who want to follow the mathematics, and **teachers** who want to demonstrate it live in class.

## The labs

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ahsaanlabs.github.io/dl/neural-network.html"><img src="assets/screens/neural-network.png" alt="Neural Network lab"></a>
      <h3>Neural Network</h3>
      Forward pass, loss, backpropagation and weight updates for any fully connected network you design.
    </td>
    <td width="50%" valign="top">
      <a href="https://ahsaanlabs.github.io/dl/cnn.html"><img src="assets/screens/cnn.png" alt="CNN lab"></a>
      <h3>Convolutional Neural Network</h3>
      Convolution, ReLU, pooling and softmax, plus an architecture builder with shapes and parameter counts.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ahsaanlabs.github.io/dl/rnn.html"><img src="assets/screens/rnn.png" alt="RNN lab"></a>
      <h3>Recurrent Neural Network</h3>
      A network unrolled through time, with backpropagation through time shown step by step.
    </td>
    <td width="50%" valign="top">
      <a href="https://ahsaanlabs.github.io/dl/lstm.html"><img src="assets/screens/lstm.png" alt="LSTM and GRU lab"></a>
      <h3>LSTM and GRU</h3>
      Gates and memory computed value by value, with an architecture view and a story that makes them memorable.
    </td>
  </tr>
</table>

## What you can do

| Feature | What it does |
|---|---|
| **Step by step** | Move through one operation at a time, with the formula and the real numbers |
| **Your own example** | Change inputs, weights, activations and layer sizes |
| **Architecture view** | See how the layers and operations connect |
| **Gradient check** | Compare backpropagation with a numerical estimate |
| **Training** | Watch the loss change as the network learns |
| **Guided tutorial** | A walkthrough for first-time users (Neural Network and CNN labs) |

The maths runs entirely in your browser and is checked against Python reference scripts in [`src/`](src).

## Access

The first part of each forward pass is open to everyone. The rest of the lab needs a free sign-in with any Google account. What is recorded is described in the [privacy policy](https://ahsaanlabs.github.io/privacy.html).

## Run it locally

No framework and no package install is needed.

```bash
git clone https://github.com/ahsaanlabs/ahsaanlabs.github.io.git
cd ahsaanlabs.github.io
python -m http.server 8000
```

Then open `http://localhost:8000/`.

The files in `dl/` are generated from `src/`. Edit the sources, then rebuild:

```bash
cd src
python build.py nn cnn rnn lstm
```

## Project layout

| Path | Contents |
|---|---|
| `index.html`, `assets/` | Home page, styles and images |
| `src/` | Lab sources, shared header and footer, tutorials, build script, Python references |
| `dl/` | Built labs, one self-contained HTML file each |
| `labs-auth.js`, `firestore.rules` | Sign-in, usage statistics and database access rules |
| `admin.html` | Dashboard, readable only by the site admin |

## Roadmap

Planned: Transformer lab, classic AI algorithms, machine learning, NLP and AI agents.

## Contribute

Bug reports, corrections, ideas and new labs are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) or [open an issue](https://github.com/ahsaanlabs/ahsaanlabs.github.io/issues/new). If the labs help you, a star helps others find them.

## Licensing at a glance

Ahsaan Labs is **founder-owned** and **free for non-commercial learning, teaching and research**.

| Material | Licence |
|---|---|
| Source code | [PolyForm Noncommercial 1.0.0](LICENSE) |
| Educational content and generated PDF/PPTX | [CC BY-NC-ND 4.0](CONTENT-LICENSE.md) |
| Name, logo, identity | Reserved: [BRAND.md](BRAND.md) |
| Third-party components | Their own licences: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) |
| Earlier versions published under MIT | Remain MIT for copies already granted: [LICENSE-MIT-HISTORICAL.txt](LICENSE-MIT-HISTORICAL.txt) |

Full map: [NOTICE.md](NOTICE.md). Commercial permission can be requested from the founder (below).

## Community and governance

Students, researchers, educators and developers are welcome to contribute. Contributions are accepted under the [CLA](CLA.md) and do not give ownership or governance rights. See [GOVERNANCE.md](GOVERNANCE.md), [CONTRIBUTING.md](CONTRIBUTING.md), [CONTRIBUTORS.md](CONTRIBUTORS.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md).

## Cite

Please cite Ahsaan Labs in papers, theses and course material. See [CITATION.cff](CITATION.cff) (GitHub shows a "Cite this repository" button).

## Report misuse

If someone sells, copies or rebrands Ahsaan Labs, [open a "Report misuse" issue](https://github.com/ahsaanlabs/ahsaanlabs.github.io/issues/new/choose) or e-mail asifahsaan1@gmail.com.

## Author

Created and owned by **Asif Ahsaan**, Lecturer in Machine Learning and AI. © 2026 Ahsaan Labs.
[Portfolio](https://asifahsaan.github.io/) · [GitHub](https://github.com/asifahsaan)
