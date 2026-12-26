# Changelog

All notable changes to Playset. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.6.0] - 2026-12-26

### Added

- **`Playset.puzzle(app)`**: a whole puzzle page, one people can play and the page can solve. You say how the puzzle works and draw it. Playset runs the moves, small notes, Undo, hints that say why, Solve, Auto, setting up a puzzle of your own, and saving. It uses the utils plugin. [The guide](https://bracketdash.github.io/playset/guide.html#puzzle) has the whole list.
- **`<ps-speed-toggle>`**: a normal / fast switch for animations, for the header. The choice is saved for every page on the site, and it hides itself when the device asks for reduced motion. From script it's `Playset.speed`, and `document` gets a `ps-speedchange` event.
- **`Playset.motion()`**: runs animations at the switch's speed, and stops them all with one call, for a tap or an Undo that comes in the middle of a move.
- **`renew(change)`** on what `Playset.autoplay` returns: makes a change, such as dealing another puzzle, and carries on with it if it was on.
- **`Playset.zoom(el)`**: how much bigger an element is drawn than its CSS says, for positions measured on a big screen.
- **`.ps-turn-line`**: the line above a board, with whose turn it is in the middle and room for a small button at each side. `.ps-narrow-only` hides a button once `.ps-panes` sit side by side.
- `Playset.icons.slow` and `Playset.icons.fast`.

### Changed

- `Playset.autoplay` goes at the speed of the switch when you don't give it a `rate`. Without a switch on the site, that's normal speed, as before.

## [1.5.0] - 2026-12-25

### Added

- **`--ps-page`**, the color behind everything. It was `--ps-surface` before; now the page is a shade off white (or a shade darker in the dark theme), so panels, boards and buttons stand on it.

### Changed

- **A gentle polish of the whole look.** Nothing changes size or place. Grays are a touch cooler and clearer, shadows softer, and the dark theme has more depth between the page and what's on it. Panels, options and details have their own fill and a faint shadow, the header has a hairline under it, and the borders of buttons and chips darken when you point at them.
- The main button's words stay readable while it's disabled, since they can still say something, such as "Solved".

### Upgrading

- If something of yours is meant to blend into the page, such as a sticky bar, give it `var(--ps-page)` in place of `var(--ps-surface)`.

## [1.4.0] - 2026-12-24

### Added

- **`Playset.autoplay(button, options)`**: a button that plays by itself until it's tapped again. Give it a `step` that makes the next move and says how long to wait. It can go on to a new game when one ends, goes at whatever speed `rate` says, and holds off while a window is open. [The guide](https://bracketdash.github.io/playset/guide.html#autoplay) shows how.
- `Playset.icons.play` and `Playset.icons.pause`.
- The guide says how to fit a board to the window's height on big screens, where the page is scaled up.

## [1.3.0] - 2026-12-23

### Added

- **`Playset.grid.keys(board, options)`** (utils plugin): keyboard play on a board of buttons. Arrow keys move from square to square, passing over the ones that are off, and `keep()` holds the keyboard's place when its square turns off or is drawn again. [The docs](https://bracketdash.github.io/playset/utils.html#keys) show how.
- **`.ps-hint--board`**, for the line under a board: centered, with room kept for two lines (`--ps-hint-lines` for more), so nothing below it moves as its words change.

## [1.2.1] - 2026-12-23

### Fixed

- Docs: the plugin lists call AnnaGram by its name, `Playset.AnnaGram`, not by the old plugin's.

## [1.2.0] - 2026-12-23

### Changed

- **The words plugin is now [AnnaGram](https://bracketdash.github.io/anna-gram/)**, a library with its own repo and package (`anna-gram`). With Playset on the page it's `Playset.AnnaGram`, with everything the plugin had and a lot more. `playset-words` still works, but gets no more updates; [the guide](https://bracketdash.github.io/anna-gram/guide.html#from-playset-words) says how to move over. In short, load `anna-gram.js` in place of `playset-words.js`. `PlaysetWords` and `Playset.words` are now `AnnaGram`.

### Fixed

- **A long `<ps-help>` window can be scrolled with the keyboard in every browser.** When its text is too long for the window, `.ps-help__body` takes Tab, is named by the title and shows the focus ring. A window that fits has no extra Tab stop, and opening still puts focus on the close button.
- `<ps-help>`: calling `open()` while the window is open no longer fires `open` again.
- `<ps-theme-toggle>` keeps up with the theme after it's moved to another place on the page. Before, its icon and label stayed as they were.
- `<ps-theme-toggle storage-key="…">` picks up the saved choice on a page without the theme line in `<head>`. Before, it was saved but never used.
- `<ps-choice>` and `<ps-seats>` can always be reached with Tab: with nothing picked, or a disabled option picked, the first option that works is the Tab stop.
- The small number on a suggested key (`.ps-key.is-suggested > small`) was too faint to read on the accent color. It now matches the letter.
- Docs: for a daily puzzle, the docs and examples now seed with `random.seeded(String(random.today()))`: with the number itself, `random.pick` could give the same item for weeks.

## [1.1.2] - 2026-12-20

### Fixed

- **A switch after a label's text sits level with it.** `<label>Text <span class="ps-switch"><input type="checkbox"></span></label>` outside a `.ps-options` list put the switch about 6px above the middle of the words. The switch now takes one line's height and centers in it, at any font size.

## [1.1.1] - 2026-12-20

### Fixed

- **The two-pane frame holds on wide screens.** From 960px, an app's own plain rule could shift a pane: a top margin on the pane's first item pushed that pane down, and `display` on the container undid the side-by-side layout, because every Playset rule sat in the cascade layer. The frame (`.ps-panes`, `.ps-pane` and a pane's first item) now sits outside the layer, so it weighs in by specificity, and a more specific rule of yours still wins.

## [1.1.0] - 2026-12-20

### Added

- **A system mode for `<ps-theme-toggle>`**: it now moves through light, dark and system (follow the device), which is where everyone starts. Its icon shows the mode (a sun, a moon or a screen; `Playset.icons.monitor` is new), and `Playset.theme.next()` says which mode a tap moves to.
- **Header button tooltips**: `data-ps-tip` on a `.ps-header-btn` shows a small tooltip under it on hover and keyboard focus. The theme toggle's says its mode and what a tap does next ("Light mode — click for dark"), and `<ps-help>`'s says its name. They replace the browser's slower `title` tooltips.

### Changed

- **`Playset.theme.toggle()`** moves on to the next mode, light, dark, then auto, instead of flipping between light and dark.

## [1.0.3] - 2026-12-20

### Changed

- **Playset is on npm**: `npm install playset`, and `npm install playset-words` for the words plugin (now [`anna-gram`](https://bracketdash.github.io/anna-gram/)). The docs now install from npm, and their CDN links use jsDelivr's npm address (`cdn.jsdelivr.net/npm/playset@1/…`).

## [1.0.2] - 2026-12-20

### Fixed

- **Help windows are left-aligned.** `<ps-help>` puts its window inside the header, so the window's text took the header's centering. It now sets its own text styles.
- **A help window is as tall as what's in it**, up to nearly the whole page, where it scrolls. A short one no longer opens as a tall, mostly empty sheet.
- `<th scope="row">` in a `.ps-table` reads like its row. It was styled as a column title, in small capitals, which mangled names such as functions.

### Changed

- The docs: function names in the plugin pages are no longer shown in capitals, long links wrap on phones, the element demos line up, Utils and Words sit under Plugins in the menu, and the words page says how to get the plugin before it's on npm.

## [1.0.1] - 2026-12-20

### Fixed

- `npm install github:bracketdash/playset` works again. In 1.0.0 the root package listed the words plugin as a workspace, which made npm try to build the package after cloning it, and fail.

## [1.0.0] - 2026-12-20

The first release.

### Added

- `playset.css`: tokens, element defaults and components for games and puzzles, all opt-in under a `ps-` prefix: the page frame, controls, feedback, letter tiles, keyboards, grids and cells, pieces, boards, scores, seats and a gallery.
- Cascade layers: everything is in `@layer playset` (`playset.tokens`, `playset.base`, `playset.components`), so a page's own unlayered CSS always wins.
- Five custom elements in `playset.js`, rendering into the light DOM: `<ps-theme-toggle>`, `<ps-help>`, `<ps-choice>`, `<ps-confirm>` and `<ps-seats>`, each also a plain function (`Playset.choice`, `seats`, `confirm`, `help`), plus `Playset.fly` and `Playset.calm`.
- `Playset.theme` (get, set, toggle, isDark, storageKey) and the `ps-themechange` event. The browser's bar matches the header in light and dark, from the moment the page opens.
- Plugins: `Playset.use(plugin, options)`, `Playset.has(name)` and `Playset.plugins`. A plugin loaded by a script tag queues itself in `PlaysetPlugins`, so load order doesn't matter, and plugins wait for the ones they require. `Playset.Element` and `Playset.define` let a plugin add elements of its own.
- The utils plugin (`plugins/utils`, `playset/utils`): `random` (shuffle, pick, sample, int, another, seeded, seedFrom, today), `store` (read, write, forget, and an undo history), `grid` (neighbors, at, rowCol, distance, arrow, lines, rays), `dice` (outcomes with their chances, rolls), `combos` (combinations, subsets, permutations) and `codes` (scoring for code-breaking and word-guessing games).
- The words plugin (`plugins/words`, the `playset-words` package; now [AnnaGram](https://bracketdash.github.io/anna-gram/)): the `enable` list (173,000 words) and the `common` list (the 46,000 most used, in order), packed small and loaded when asked for; `isWord`, `match`, `anagrams` and `startingWith`; `add` for your own lists; flat tries for solvers; and the `playset-words` tool to pack a text file into a list.
- An ES module entry (`playset.mjs`) and TypeScript types (`playset.d.ts`), with typed element classes, event details and plugins.
- A custom elements manifest generated from the source, and typings made from it for JSX (React, Preact, Solid), Vue and Svelte (`playset/types/jsx`, `/vue`, `/svelte`).
- The docs site: the components page, the guide, pages for plugins, utils and words, and three example games.
- Tests in headless Chrome and Node, axe accessibility checks on every docs page in light and dark, and type checks.

[Unreleased]: https://github.com/bracketdash/playset/compare/v1.6.0...HEAD
[1.6.0]: https://github.com/bracketdash/playset/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/bracketdash/playset/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/bracketdash/playset/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/bracketdash/playset/compare/v1.2.1...v1.3.0
[1.2.1]: https://github.com/bracketdash/playset/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/bracketdash/playset/compare/v1.1.2...v1.2.0
[1.1.2]: https://github.com/bracketdash/playset/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/bracketdash/playset/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/bracketdash/playset/compare/v1.0.3...v1.1.0
[1.0.3]: https://github.com/bracketdash/playset/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/bracketdash/playset/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/bracketdash/playset/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/bracketdash/playset/releases/tag/v1.0.0
