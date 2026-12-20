# Changelog

All notable changes to Playset. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/): while it's 0.x, a minor version may rename or remove things, and the notes will say how to update.

## 0.1.0 (unreleased)

The first release, spun out of the Hatchlings design system and its games plugin.

### Added

- `playset.css`: the tokens, element defaults and every component from the Hatchlings design system, with the games parts (players, scores, facts, two-tap buttons, flying pieces) merged in, all under a `ps-` prefix.
- Five custom elements in `playset.js`, rendering into the light DOM: `<ps-theme-toggle>`, `<ps-help>`, `<ps-choice>`, `<ps-confirm>` and `<ps-seats>`.
- `Playset.theme` (get, set, toggle, isDark, storageKey) and the `ps-themechange` event.
- `Playset.help(dialog)`, the help window as a function.
- `.ps-header__tools` and `.ps-header-btn`, for any number of buttons at the right of the header, and `--ps-header-tools` to keep the title centered.
- `.ps-gallery`, a grid of picture cards, with `--ps-gallery-ratio`.
- An ES module entry (`playset.mjs`), TypeScript types (`playset.d.ts`) and a custom elements manifest.
- The specimen page, the guide, an example game, and tests that run in headless Chrome and Node with no dependencies.

### Changed, coming from the Hatchlings design system

- Every `hl-` class and `--hl-` token is now `ps-` and `--ps-`; `data-hl-theme` is `data-ps-theme`, saved as `ps-theme`.
- The page frame is `.ps-app`, `.ps-header` and `.ps-container` (was `.app-container`, `.header` and `.container`).
- The light / dark switch and the help button are elements you place, not buttons added to the header by the script.
- `HLGames.*` is `Playset.*`, and `hatchlings-games.css` / `.js` are part of the main files.
- `choice()` and `seats()` no longer call `onPick` when the option already picked is tapped again, and both gained `get()`.

### Removed

- The Hatchlings directory's `.hl-apps` grid (see `.ps-gallery`) and `.hl-header-end` (see `.ps-header__tools`).
