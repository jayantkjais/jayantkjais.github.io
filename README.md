# Jayant Jaiswal

[Open the portfolio](https://jayantkjais.github.io/) · [Eight merged fixes](https://jayantkjais.github.io/#patches) · [How the examples work](docs/README.md)

## Try an example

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
