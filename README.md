<div align="center">

# OpenBoards

**Solve CBSE Class 10 PYQs without any worries.**

A free, open, no-login archive of CBSE Class 10 previous year question papers.
Preview any paper in your browser, or download a whole subject as a ZIP.

[![Deploy](https://github.com/meoponly/OpenBoards/actions/workflows/deploy.yml/badge.svg)](https://github.com/meoponly/OpenBoards/actions/workflows/deploy.yml)
![No ads](https://img.shields.io/badge/ads-none-0f766e)
![No login](https://img.shields.io/badge/login-not%20needed-0f766e)
![No trackers](https://img.shields.io/badge/trackers-none-0f766e)
![Built with](https://img.shields.io/badge/built%20with-HTML%20%C2%B7%20CSS%20%C2%B7%20vanilla%20JS-44403c)

[**Open the site**](https://meoponly.github.io/OpenBoards/) &nbsp;|&nbsp; [**Report a problem**](https://github.com/meoponly/OpenBoards/issues) &nbsp;|&nbsp; [**Made by @meoponly**](https://github.com/meoponly)

</div>

---

## What you get

- **783 papers** across **7 subjects**: Mathematics, Science, Social Science, English, Hindi Course A, Hindi Course B and AI / IT
- **Instant preview** in a built-in PDF viewer, with previous / next arrows and keyboard support
- **Filters that stay out of your way**: subject, year, exam type, sort order and a search box
- **ZIP downloads** for a whole subject, or in parts of 50 papers
- **Light and dark mode**, remembered between visits
- **Shareable links**, like `papers.html?subject=science`
- **No ads, no login, no trackers, no framework.** Plain HTML, CSS and JavaScript

## How it works

```mermaid
flowchart LR
    A["assets/data/papers.js<br/>(the paper list)"] --> B["assets/js/app.js<br/>sidebar, filters, table"]
    C["papers/&lt;subject&gt;/*.pdf"] --> D["PDF viewer<br/>and downloads"]
    B --> D
    E["GitHub Release<br/>subject ZIP files"] --> F["Download ZIP menu"]
    B --> F
```

## Project structure

```text
OpenBoards/
├── index.html                  landing page
├── papers.html                 the app: sidebar, filters, table, viewer
├── legal.html                  privacy policy and terms
├── sitemap.xml
├── favicon.svg / .ico / .png   the OpenBoards icon
├── assets/
│   ├── css/site.css            the whole theme (light + dark)
│   ├── js/
│   │   ├── config.js           site settings: repo, release URL, PDF locations
│   │   └── app.js              the papers app and the light / dark switch
│   └── data/papers.js          the list of every paper
├── papers/                     the PDFs, one folder per subject
│   ├── math/  science/  social/  english/
│   └── hindi_a/  hindi_b/  ait/
└── .github/workflows/deploy.yml
```

## Run it on your computer

No build step. Download the repo and open `index.html` in a browser.
If you prefer a local server, any one will do, for example `python -m http.server` and then visit `http://localhost:8000`.

## Add or change a paper

1. Put the PDF in `papers/<subject>/`.
2. Add one entry to that subject's list in `assets/data/papers.js`:

```js
{ "n": 1, "file": "papers/math/01_2026_main_set1.pdf", "year": 2026,
  "exam": "Main", "set": "1", "type": "Board", "source": "CBSE Official", "size": 2831744 }
```

| Field | Meaning |
| --- | --- |
| `n` | running number inside the subject |
| `file` | path to the PDF, starting with `papers/` |
| `year` | exam year |
| `exam` | `Main`, `Compartment` or `Sample` |
| `set` | paper set or code, or an empty string |
| `type` | `Board` or `Sample` |
| `source` | where the paper came from |
| `size` | file size in bytes |

## ZIP downloads

The "Download ZIP" menu links to files attached to the **v1.0.0** release of this repo:

- one file per subject: `math.zip`, `science.zip`, `social.zip`, `english.zip`, `hindi_a.zip`, `hindi_b.zip`, `ait.zip`
- parts of 50 papers: `math_part1.zip` to `math_part5.zip`, `science_part1.zip` to `science_part3.zip`, and so on

To use a different release, change `releases` in `assets/js/config.js`.

## Hosting notes

The site is published with GitHub Pages (**Settings → Pages → Source: GitHub Actions**).
GitHub limits a published Pages site to **1 GB**. If the PDFs ever outgrow that, move some subjects to a second repository with its own Pages site and point to it from `pdfBase` in `assets/js/config.js`. No other code needs to change.

## Disclaimer

OpenBoards is an independent student-friendly project. It is **not affiliated with CBSE or NCERT**. Question papers belong to their original owners and are shared here for personal, non-commercial study. If you own something here and want it removed, [open an issue](https://github.com/meoponly/OpenBoards/issues). Always check [cbseacademic.nic.in](https://cbseacademic.nic.in/) for official, current material.

## Credits

Made by [@meoponly](https://github.com/meoponly). Dashboard layout inspired by PyqHub.
