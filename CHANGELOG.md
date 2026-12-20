# Changelog

All notable changes to Playset. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/). The words plugin (`playset-words`) is released with Playset under the same version.

## [Unreleased]

## [1.0.3] - 2026-12-20

### Changed

- **Playset is on npm**: `npm install playset`, and `npm install playset-words` for the words plugin. The docs now install from npm, and their CDN links use jsDelivr's npm address (`cdn.jsdelivr.net/npm/playset@1/…`).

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
- The words plugin (`plugins/words`, the `playset-words` package): the `enable` list (173,000 words) and the `common` list (the 46,000 most used, in order), packed small and loaded when asked for; `isWord`, `match`, `anagrams` and `startingWith`; `add` for your own lists; flat tries for solvers; and the `playset-words` tool to pack a text file into a list.
- An ES module entry (`playset.mjs`) and TypeScript types (`playset.d.ts`), with typed element classes, event details and plugins.
- A custom elements manifest generated from the source, and typings made from it for JSX (React, Preact, Solid), Vue and Svelte (`playset/types/jsx`, `/vue`, `/svelte`).
- The docs site: the components page, the guide, pages for plugins, utils and words, and three example games.
- Tests in headless Chrome and Node, axe accessibility checks on every docs page in light and dark, and type checks.

[Unreleased]: https://github.com/bracketdash/playset/compare/v1.0.3...HEAD
[1.0.3]: https://github.com/bracketdash/playset/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/bracketdash/playset/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/bracketdash/playset/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/bracketdash/playset/releases/tag/v1.0.0
