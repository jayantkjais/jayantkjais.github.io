# How the five examples work

The [portfolio](https://jayantkjais.github.io/) serves HTML, CSS, native ES modules and local examples. There are no analytics, remote fonts or user uploads. All five exercises share one page. The URL fragment identifies the tool. Switching tabs keeps each exercise in memory. Refreshing resets the exercises. Only the appearance setting goes into session storage.

## FrameAssay

The [original](tools/eagle.png) and [JPEG](tools/eagle-copy.jpg) come from the [FrameAssay example set](https://github.com/jayantkjais/frameassay/tree/v0.4.0/public/examples). Both SHA-256 digests are compared to the files associated with the recorded inspection. The original PNG has a trusted Google content credential declaring generation. The JPEG has no credential. Missing credentials alone do not establish origin.

The slider reveals two aligned files. **Show differences** multiplies the absolute difference in each RGB channel by ten and clips it at 255. This shows the effect of compression. It cannot identify a generator. The portfolio uses the recorded labels and never downloads model files. The [full app](https://jayantkjais.github.io/frameassay/) runs new inspections on your device. A first standard inspection needs roughly 116 MB of downloads.

## Keepsake Check

The [coastal example](https://github.com/jayantkjais/keepsake-check/tree/v1.1.1/examples) assembles six originals and five copies in memory. SHA-256 identifies three unchanged files and a fourth that moved. The backup omits a motion clip and contains a modified caption file. The portfolio uses Web Crypto for these small files. The full tool reads large files in chunks.

## Tabspool

The [original list](./tools/reading-list.txt) and [five saved links](./tools/already-saved.txt) contain 17 and 5 entries. Two of the 17 are duplicates. Ten distinct URLs survive both filters. The importer, comparison and bookmark exporter in [tools/tabspool](./tools/tabspool/) come from [Tabspool 0.3.1](https://github.com/jayantkjais/tabspool/tree/v0.3.1/extension). The sample reads the two text files without requesting the addresses in them. It exports an HTML bookmark file only after a click.

## Pathlift

The seat labels come from two builds in the [ferry example](https://github.com/jayantkjais/pathlift/releases/download/v0.5.3/pathlift-example.zip). The old tab first gets a simulated missing script. Retaining it restores seats 6–10. Reloading starts a fresh booking with seats 4–9. The [full report](https://jayantkjais.github.io/pathlift/#booking) checks the actual builds and request order.

## MoveLint

The [sample and matcher](./tools/movelint/) come from [MoveLint 0.2.1](https://github.com/jayantkjais/movelint/tree/v0.2.1/src). Moving the refund file into the new package changes its designated reviewer and drops a test workflow and a folder guide. Moving the file within the payments service preserves all three. The comparison runs on each selection.

## Files and licenses

The [site code](../LICENSE) uses the MIT license. The portrait is Jayant’s GitHub photo and is outside the code license. [Bricolage Grotesque](fonts/bricolage-OFL.txt), [Public Sans](fonts/public-sans-OFL.txt) and [JetBrains Mono](fonts/jetbrains-mono-OFL.txt) use the SIL Open Font License. See the [sample and component notices](tools/README.md).

## Browser checks

Use Node.js 22 or later and Chrome. These checks run the local examples, exercise keyboard focus, read a downloaded bookmarks file and test a retry when an image no longer matches its report. Every page request is intercepted locally.

```sh
npm ci --ignore-scripts --no-bin-links
npm run test:browser
```

Set `CHROME_BIN` to the path of a Chromium executable if Chrome is installed outside its usual location. Playwright is used only for development.

## Older bookmarks

Earlier links to the video, planner and specific changes resolve to [the original examples](https://jayantkjais.github.io/examples.html). The demonstration of the booking problem is also available on the home page.

### Playback and timing

The controls run small JavaScript reproductions. They show the inputs and decisions behind each case without requiring the original applications or a server.

- [Video Sense #78](https://github.com/clean09/video-sense/pull/78) changed the overview formatter. The demo uses the regression video’s rate of 30,000/1,001 frames per second. At frames 1797 and 1798, the old label rolls the seconds up to 60. The fixed label rounds to tenths before calculating minutes. The bird is a visual guide to the frames.
- [Daybook Planner #24](https://github.com/Reeju2019/daybook-planner/pull/24) handles an untimed request for tonight. The dial shows the usable part of the local evening. If the usual slot has ended, the late window runs from the current time until midnight. The demo creates no reminders.
- [Pathlift](https://github.com/jayantkjais/pathlift) checks static site builds. The ticket uses the seat lists from its [example files](https://github.com/jayantkjais/pathlift/releases/download/v0.5.3/pathlift-example.zip). A missing response is simulated locally. The [full replay](https://jayantkjais.github.io/pathlift/#booking) checks requests against both builds.

### Editor and shell examples

The [examples](https://jayantkjais.github.io/examples.html#patches) explain specific fixes. They never run a visitor’s shell or editor. Each includes a link to the merged pull request.

- [Vim Table Mode](https://github.com/dhruvasagar/vim-table-mode/pull/254) shows recorded output from Vim 9.1 at [the original revision](https://github.com/dhruvasagar/vim-table-mode/tree/bb025308a45c67c7c8f0763ba37bc2ee3f534df0) and [the fix](https://github.com/dhruvasagar/vim-table-mode/tree/a9b6e00e2b41664ca401ba68d8f6b23e1d184186). To reproduce a row, paste the example into a clean buffer with the plugin loaded and run `:Tableize`. The bars separate cells.
- [Cascadia](https://github.com/andybalholm/cascadia/pull/115) compares the parser’s interpretation with the current browser. Each click creates a fresh select element, applies the selected size attribute and queries `option:checked`.
- [Oh My Zsh](https://github.com/ohmyzsh/ohmyzsh/pull/14398) shows the effect of quoting arguments with `SH_WORD_SPLIT` enabled. The remaining examples illustrate the behavior from their linked regression tests.
