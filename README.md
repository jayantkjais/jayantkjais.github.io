# Jayant Jaiswal

[Try five tools in your browser](https://jayantkjais.github.io/)

I built these tools to work with files on your device. My portfolio lets you try each one using sample files. You can switch tools without losing your place.

<a href="https://jayantkjais.github.io/"><picture>
  <source media="(max-width: 640px)" srcset="preview/phone.jpg">
  <img width="100%" src="preview/desktop.jpg" alt="Choose one of five open-source tools and drag across a signed PNG and its JPEG copy">
</picture></a>

## Pick an example

- **[FrameAssay](https://jayantkjais.github.io/#frameassay)** · Compare the signed history and pixels of two copies of an eagle photo. [Repository](https://github.com/jayantkjais/frameassay)
- **[Keepsake Check](https://jayantkjais.github.io/#keepsake-check)** · Find a missing clip, a renamed photo and a changed caption in a backup. [Repository](https://github.com/jayantkjais/keepsake-check)
- **[Tabspool](https://jayantkjais.github.io/#tabspool)** · Recover ten missing browser links. Choose which folders to save as bookmarks. [Repository](https://github.com/jayantkjais/tabspool)
- **[Pathlift](https://jayantkjais.github.io/#pathlift)** · Load the seat map in a tab left open during a ferry site update. [Repository](https://github.com/jayantkjais/pathlift)
- **[MoveLint](https://jayantkjais.github.io/#movelint)** · Try two destinations for the same file and see which review rules still apply. [Repository](https://github.com/jayantkjais/movelint)

## Run locally

Serve the site from the repository root. A local HTTP server enables native modules and the Web Crypto checks.

```sh
python3 -m http.server 8080 --directory docs --bind 127.0.0.1
```

Open [localhost on port 8080](http://127.0.0.1:8080/). With the tool selector focused, use the arrow keys, Home or End. Tab moves into the selected example. Each tool has a direct link you can bookmark.

Run the tests with Node.js 22 or newer.

```sh
node --test tests/*.test.mjs
```

[How the examples work](docs/README.md) · [Code license](LICENSE) · [Sample files](docs/tools/README.md)
