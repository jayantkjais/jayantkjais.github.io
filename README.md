# Jayant Jaiswal

[Visit my portfolio](https://jayantkjais.github.io/) · [Read the implementation notes](docs/README.md) · [See the patches](https://jayantkjais.github.io/#patches)

A single page with working examples of the tools I build for website launches and data imports. Try an old URL, paste a few CSV rows or check the wording of a returns policy.

[![A red train crossing the valley above the project list](docs/preview.png)](https://jayantkjais.github.io/)

## Try an example

- [Routefinch](https://jayantkjais.github.io/#pages-redirect-check) runs Cloudflare Pages redirect rules. Save a path as a test, then change the rule to see whether its destination still matches.
- [Rowdock](https://jayantkjais.github.io/#csv-intake-check) checks a CSV for duplicate records. Select the two columns that identify a row and download the resulting schema.
- [Textwake](https://jayantkjais.github.io/#static-copy-diff) shows which parts of a return policy changed. Each line opens the corresponding section of the offline report.
- [Inbox Run](https://jayantkjais.github.io/contact-form-checklist/) walks you through testing a contact form, from the first click to the message in your inbox.

## Run locally

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the local site](http://127.0.0.1:8080/). The browser loads native JavaScript modules, local fonts and an SVG drawing. The demo data stays in the current tab unless you download a file.

With Node.js 22 or newer, run the test suite from the repository root.

```sh
node --test tests/*.test.mjs
```

GitHub Pages serves the [docs directory](docs/) on the main branch. The site uses the [MIT license](LICENSE). The [font credits and licenses](docs/README.md#what-runs-in-your-browser) are included with the files.
