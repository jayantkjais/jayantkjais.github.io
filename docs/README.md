# Jayant Jaiswal’s project examples

[Try the examples](https://jayantkjais.github.io/) or serve the directory from the repository root.

```sh
python3 -m http.server 8080 --directory docs --bind 127.0.0.1
```

Open [localhost on port 8080](http://127.0.0.1:8080). No build or package install is required.

## What runs in your browser

The site uses local scripts, keeps the values you enter in memory, and includes no analytics. The fonts are [Bricolage Grotesque](fonts/bricolage-OFL.txt), [Public Sans](fonts/public-sans-OFL.txt) and [JetBrains Mono](fonts/jetbrains-mono-OFL.txt). All three use the SIL Open Font License. The [site](../LICENSE) uses the MIT license.

## Local checks

From the repository root, run `node --test tests/*.test.mjs` with Node.js 22 or newer. The tests cover navigation, sample outputs and pull request links.

## Three browser demos

The controls run small JavaScript reproductions. They show the inputs and decisions behind each case without requiring the original applications or a server.

- [Video Sense #78](https://github.com/clean09/video-sense/pull/78) changed the overview formatter. The demo uses the regression video’s rate of 30,000/1,001 frames per second. At frames 1797 and 1798, the old label rolls the seconds up to 60. The fixed label rounds to tenths before calculating minutes. The bird is a visual guide to the frames.
- [Daybook Planner #24](https://github.com/Reeju2019/daybook-planner/pull/24) handles an untimed request for tonight. The dial shows the usable part of the local evening. If the usual slot has ended, the late window runs from the current time until midnight. The demo creates no reminders.
- [Pathlift](https://github.com/jayantkjais/pathlift) checks static site builds. The ticket uses the seat lists from its [example files](https://github.com/jayantkjais/pathlift/releases/download/v0.5.2/pathlift-example.zip). A missing response is simulated locally. The [full replay](https://jayantkjais.github.io/pathlift/#booking) checks requests against both builds.

The [contribution log](https://jayantkjais.github.io/#log) is a dated snapshot of merged public pull requests authored by jayantkjais in other accounts’ repositories. Each entry links to the original pull request. The site filters the local list without sending queries to GitHub.

## Where the patch examples come from

The [examples](https://jayantkjais.github.io/#patches) explain specific fixes. They never run a visitor’s shell or editor. Each includes a link to the merged pull request.

- [Vim Table Mode](https://github.com/dhruvasagar/vim-table-mode/pull/254) shows recorded output from Vim 9.1 at [the original revision](https://github.com/dhruvasagar/vim-table-mode/tree/bb025308a45c67c7c8f0763ba37bc2ee3f534df0) and [the fix](https://github.com/dhruvasagar/vim-table-mode/tree/a9b6e00e2b41664ca401ba68d8f6b23e1d184186). To reproduce a row, paste the example into a clean buffer with the plugin loaded and run `:Tableize`. The bars separate cells.
- [Cascadia](https://github.com/andybalholm/cascadia/pull/115) compares the parser’s interpretation with the current browser. Each click creates a fresh select element, applies the selected size attribute and queries `option:checked`.
- [Oh My Zsh](https://github.com/ohmyzsh/ohmyzsh/pull/14398) shows the effect of quoting arguments with `SH_WORD_SPLIT` enabled. The remaining examples illustrate the behavior from their linked regression tests.

The night switch remembers your choice only for this tab. The interface follows the system theme until you choose a mode. The portrait comes from [my GitHub profile](https://github.com/jayantkjais) and is excluded from the MIT license.
