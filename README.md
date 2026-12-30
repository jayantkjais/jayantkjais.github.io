# Jayant Jaiswal

[Try the demos](https://jayantkjais.github.io/) · [Explore eight fixes](https://jayantkjais.github.io/#patches) · [Search merged pull requests](https://jayantkjais.github.io/#log)

Three small experiments from my open-source work run in your browser.

- [Step through a video](https://jayantkjais.github.io/#video) at 29.97 fps and find the two frames that displayed the wrong minute in Video Sense.
- [Move the clock](https://jayantkjais.github.io/#tonight) past 9 pm to see how Daybook schedules a request for tonight.
- [Check the ferry seats](https://jayantkjais.github.io/#pathlift) in a tab left open during a release. Compare reloading with keeping the old file available.

[How to reproduce the examples](docs/README.md)

## Run locally

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the local site](http://127.0.0.1:8080/). The browser loads native JavaScript modules and local fonts. Search runs on a snapshot of public contributions bundled with the site.

With Node.js 22 or newer, run the test suite from the repository root.

```sh
node --test tests/*.test.mjs
```

GitHub Pages serves the [docs directory](docs/) on the main branch. The code uses the [MIT license](LICENSE). The portrait is my GitHub photo and is excluded from the code license. The [font licenses](docs/README.md#what-runs-in-your-browser) are included with the files.
