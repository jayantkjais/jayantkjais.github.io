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
- **Inbox Run** generates a random phrase to put in a test message you send yourself. Check the seven steps and save a plain-text record with the completion times. Reset can be undone until you change the new checklist.

The project tabs share one workspace. Use the arrow keys, Home or End to switch tabs. Each tool keeps its state until you reload. A link to a project opens the sample data. Nothing you paste is included in the URL.

Run the local command in each code example from that tool’s checkout to compare the output. Use the project links to share a specific example. Edited rules stay in memory until you reload or reset.

The site uses local scripts, keeps the values you enter in memory, and includes no analytics. The fonts are [Bricolage Grotesque](fonts/bricolage-OFL.txt), [Public Sans](fonts/public-sans-OFL.txt) and [JetBrains Mono](fonts/jetbrains-mono-OFL.txt). The report embeds Figtree with its license. All four use the SIL Open Font License. The [redirect modules](redirects/LICENSE.txt) and [site](../LICENSE) use the MIT license.

## Local checks

From the repository root, run `node --test tests/*.test.mjs` with Node.js 22 or newer. The tests cover quoted CSV fields, key collisions, physical line numbers, input limits, redirect expectations and report links.

## Where the patch examples come from

The [examples](https://jayantkjais.github.io/#patches) explain specific fixes. They never run a visitor’s shell or editor. Each includes a link to the merged pull request.

- [Vim Table Mode](https://github.com/dhruvasagar/vim-table-mode/pull/254) shows recorded output from Vim 9.1 at [the original revision](https://github.com/dhruvasagar/vim-table-mode/tree/bb025308a45c67c7c8f0763ba37bc2ee3f534df0) and [the fix](https://github.com/dhruvasagar/vim-table-mode/tree/a9b6e00e2b41664ca401ba68d8f6b23e1d184186). To reproduce a row, paste the example into a clean buffer with the plugin loaded and run `:Tableize`. The bars separate cells.
- [Cascadia](https://github.com/andybalholm/cascadia/pull/115) compares the parser’s interpretation with the current browser. Each click creates a fresh select element, applies the selected size attribute and queries `option:checked`.
- [Oh My Zsh](https://github.com/ohmyzsh/ohmyzsh/pull/14398) shows the effect of quoting arguments with `SH_WORD_SPLIT` enabled. The remaining examples illustrate the behavior from their linked regression tests.

The night switch remembers your choice only for this tab. The interface follows the system theme until you choose a mode. The portrait comes from [my GitHub profile](https://github.com/jayantkjais) and is excluded from the MIT license.
