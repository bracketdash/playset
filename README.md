# Playset

A calm, phone-first UI kit for games and puzzles on the web.

One stylesheet styles plain HTML and adds the parts games need: letter tiles, keyboards, grid cells, pieces, boards, scores, who plays each side. An optional script adds five custom elements for the interactive bits. Light and dark, no build step, no dependencies.

**[See every part live](https://bracketdash.github.io/playset/)** · [Guide](docs/guide.md) · [Example game](examples/tic-tac-toe.html) · [Changelog](CHANGELOG.md)

- **Neutral frame, colorful game.** The page stays slate and gray, so your board and pieces carry the color. One accent, used only for the main action, the suggestion, the selection and focus.
- **Phone first.** A 352px column that fits a phone held upright, scaled up on bigger screens, with an opt-in two-pane layout for a board beside its panel.
- **Plain HTML.** Real buttons and inputs, styled with zero-specificity defaults, so your own CSS always wins. Every component is an opt-in `ps-` class.
- **Light and dark.** Follows the device, or a saved choice, with no flash.
- **Accessible.** One focus ring, radio groups with arrow keys, a proper modal help window, reduced motion respected.
- **Small.** About 70 KB of CSS and 25 KB of JS before compression, about 16 KB and 8 KB gzipped, and no dependencies.

## Install

From a CDN:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/playset@0.1/playset.css" />
<script src="https://cdn.jsdelivr.net/npm/playset@0.1/playset.js" defer></script>
```

From npm:

```sh
npm install playset
```

```js
import "playset/playset.css";
import Playset from "playset"; // defines the elements
```

Or download `playset.css` and `playset.js` and link them. Pages work straight from disk.

## Quick start

```html
<!DOCTYPE html>
<html lang="en" data-ps-theme="auto">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#28343f" />
    <script>try{document.documentElement.dataset.psTheme=localStorage.getItem("ps-theme")||"auto"}catch(e){}</script>
    <link rel="stylesheet" href="playset.css" />
    <script src="playset.js" defer></script>
  </head>
  <body>
    <main class="ps-app">
      <header class="ps-header">
        <h1>Word Guess</h1>
        <div class="ps-header__tools">
          <ps-help>
            <h2>How to play Word Guess</h2>
            <p>Guess the five-letter word in six tries.</p>
          </ps-help>
          <ps-theme-toggle></ps-theme-toggle>
        </div>
      </header>
      <div class="ps-container">
        <p class="ps-lead">Type a word and press Enter.</p>
        <div class="ps-tiles">
          <span class="ps-tile is-correct">c</span>
          <span class="ps-tile is-present">r</span>
          <span class="ps-tile is-absent">a</span>
          <span class="ps-tile is-absent">n</span>
          <span class="ps-tile is-correct">e</span>
        </div>
        <div class="ps-row">
          <button class="ps-btn--primary">Guess</button>
          <ps-confirm again="Tap again to give up"><button>Give up</button></ps-confirm>
        </div>
      </div>
    </main>
  </body>
</html>
```

The line in `<head>` applies a saved light or dark choice before the page paints.

## What's inside

| | |
| --- | --- |
| **Frame** | `.ps-app`, `.ps-header` (with `.ps-home` and `.ps-header__tools`), `.ps-container`, `.ps-panes` for two columns on big screens, `.ps-lead`, `.ps-footer` |
| **Controls** | Buttons (`--primary`, `--quiet`, `--danger`, `--icon`, `.ps-plain`), `.ps-segmented`, `.ps-chip`, `.ps-switch`, `.ps-options`, `.ps-stepper`, `.ps-field`, styled `select` and inputs |
| **Feedback** | `.ps-status`, `.ps-status-bar`, `.ps-progress`, `.ps-meter`, `.ps-panel--advice` with `.ps-answer`, `.ps-badge`, `.ps-notice`, `.ps-details`, `.ps-results`, `.ps-table` |
| **Game pieces** | `.ps-tile` (right, close and missed states for guessing games), `.ps-blank`, `.ps-keys`, `.ps-grid` and `.ps-cell`, `.ps-dot` (pieces, ghosts, winning rings), `.ps-turn`, `.ps-board`, `.ps-orb` |
| **Games** | `.ps-seats`, `.ps-scores`, `.ps-facts`, `.ps-gallery`, a flying piece |
| **Elements** | `<ps-theme-toggle>`, `<ps-help>`, `<ps-choice>`, `<ps-confirm>`, `<ps-seats>` |
| **Tokens** | Over 100 `--ps-*` custom properties: colors (with eleven piece colors), type, space, corners, shadows, sizes |

The elements render into the light DOM, so `playset.css` and your own CSS style what they draw like any other markup. Each one is also a plain function (`Playset.choice`, `Playset.seats`, `Playset.confirm`, `Playset.help`) for markup you build yourself. TypeScript types (`playset.d.ts`) and a [custom elements manifest](custom-elements.json) come in the package.

## Elements at a glance

```html
<ps-choice label="Speed" value="normal">
  <option value="normal">Normal</option>
  <option value="fast">Fast</option>
</ps-choice>

<ps-seats sides="P1,P2" value="manual,medium"></ps-seats>

<script>
  document.querySelector("ps-choice").addEventListener("change", (e) => setSpeed(e.detail.value));
  const seats = document.querySelector("ps-seats");
  seats.addEventListener("change", (e) => setPlayer(e.detail.side, e.detail.value));
  seats.thinking(1); // P2's orb turns while its AI thinks
</script>
```

The [guide](docs/guide.md) covers every class, token, element, event and function.

## Theming

Override tokens on `:root`:

```css
:root { --ps-accent: #7a4e9c; --ps-header-bg: #2c2438; }
```

See [Theming](docs/guide.md#7-theming) for dark-mode values.

## Browser support

Current Chrome, Edge, Firefox and Safari (the last two years or so). Playset uses `:where()`, `:has()`, `<dialog>`, `zoom` and custom elements. Older browsers still get a usable page; the two-pane layout and some polish need `:has()`.

## Development

```sh
npm start   # serve the repo at http://localhost:8080 to browse the docs, example and tests
npm test    # the browser tests in headless Chrome, then the Node checks
```

No install step: the tools use only Node 22+ and Chrome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Where it came from

Playset began as the design system for [Hatchlings](https://bracketdash.github.io/hatchlings/), a collection of small puzzle and game helper apps, and grew into a kit for anyone's.

## License

[MIT](LICENSE) © Michael Hatch
