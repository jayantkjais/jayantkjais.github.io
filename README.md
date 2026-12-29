# Jayant Jaiswal

[Open the portfolio](https://jayantkjais.github.io/) · [Eight merged fixes](https://jayantkjais.github.io/#patches) · [How the demos work](docs/README.md)

Would the shop take back a purchase on day 21? Move the slider to compare a published return policy with a shorter draft. Every example runs in the browser.

[![Jayant Jaiswal and the Textwake return policy demo](docs/preview.png)](https://jayantkjais.github.io/)

## Try an example

- [Textwake](https://jayantkjais.github.io/#static-copy-diff) shows which parts of a return policy changed. Open a line to find it in the downloadable report.
- [Routefinch](https://jayantkjais.github.io/#pages-redirect-check) runs Cloudflare Pages redirect rules. Save a path, edit a rule and see whether its destination changes.
- [Rowdock](https://jayantkjais.github.io/#csv-intake-check) checks a CSV for duplicate records. Pick the columns that identify a row and download the schema.
- [Inbox Run](https://jayantkjais.github.io/#contact-form-checklist) follows a test message from a contact form to your inbox. The checklist never submits a message.

Try [the same CSV row in two versions of Vim Table Mode](https://jayantkjais.github.io/#vim-table-mode), or [ask your browser which option is selected](https://jayantkjais.github.io/#cascadia). Each example links to the pull request in its original project.

## Run locally

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the local site](http://127.0.0.1:8080/). The browser loads native JavaScript modules and local fonts. The demo data stays in the current tab unless you download a file.

With Node.js 22 or newer, run the test suite from the repository root.

```sh
node --test tests/*.test.mjs
```

GitHub Pages serves the [docs directory](docs/) on the main branch. The code uses the [MIT license](LICENSE). The portrait is my GitHub photo and is excluded from the code license. The [font credits and licenses](docs/README.md#what-runs-in-your-browser) are included with the files.
