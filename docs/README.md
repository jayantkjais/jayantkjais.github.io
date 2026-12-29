# Jayant Jaiswal’s project examples

[Try the examples](https://jayantkjais.github.io/) or serve the directory from the repository root.

```sh
python3 -m http.server 8080 --directory docs --bind 127.0.0.1
```

Open [localhost on port 8080](http://127.0.0.1:8080). No build or package install is required.

## What runs in your browser

- **Routefinch** runs the [redirect parser and matcher](https://github.com/jayantkjais/pages-redirect-check/tree/8f09afdd1e7ec49813d512c2f2e0e988aa0bbe01/src) in `redirects/`. Choose **Save as test** to remember the current destination, status or absence of a match. Edit a rule and see which saved paths change. Download up to 50 cases as `routes.json` and run the displayed `--expect` command with version 0.3.0 or newer. The preview accepts 16,000 characters and 1,000 characters per line. Use the CLI for a full file. A local match cannot account for edge settings or Pages Functions.
- **Rowdock** shows two [inventory exports](https://github.com/jayantkjais/csv-intake-check/tree/main/examples). The item and batch form the key. Choose **Paste CSV** for a local check of comma-separated rows. Select the columns that identify one record. The schema download contains the ordered headings, delimiter and optional key. Run the command with your CSV saved as `data.csv` beside `schema.json`.
- **Textwake** replays the change between two [HTML pages](https://github.com/jayantkjais/static-copy-diff/tree/main/examples), with or without the surrounding text. [The policy example](examples/returns.html) is a self-contained HTML report produced by the CLI.

Run the command in each panel from that tool’s checkout to compare the output. Use the project links to share a specific example. Edited rules stay in memory until you reload or reset.

The site uses local scripts, keeps the values you enter in memory, and includes no analytics. The fonts are [Bricolage Grotesque](fonts/bricolage-OFL.txt), [Public Sans](fonts/public-sans-OFL.txt) and [JetBrains Mono](fonts/jetbrains-mono-OFL.txt). The report embeds Figtree with its license. All four use the SIL Open Font License. The [redirect modules](redirects/LICENSE.txt) and [site](../LICENSE) use the MIT license.

## Local checks

From the repository root, run `node --test tests/*.test.mjs` with Node.js 22 or newer. The tests cover quoted CSV fields, key collisions, physical line numbers, input limits, redirect expectations and report links.

The [drawing](crossing.svg) contains the mountains, train and foreground as separate layers. Toggle the moon or sun to change the time of day. The train button plays, pauses and resumes the crossing. Keyboard users can press Space or Enter. The button is hidden when the device requests reduced motion.
