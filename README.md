# Playset

A calm, phone-first UI kit for games and puzzles on the web.

One stylesheet styles plain HTML and adds the parts games need: letter tiles, keyboards, grid cells, pieces, boards, scores, who plays each side. An optional script adds five custom elements for the interactive bits, and [plugins](#plugins) add game logic, word lists and a game AI. Light and dark, no build step, no dependencies.

**[See every part live](https://bracketdash.github.io/playset/)** · [Guide](https://bracketdash.github.io/playset/guide.html) · [Plugins](https://bracketdash.github.io/playset/plugins.html) · [Examples](https://bracketdash.github.io/playset/examples/) · [Changelog](CHANGELOG.md)

- **Neutral frame, colorful game.** The page stays slate and gray, so your board and pieces carry the color. One accent, used only for the main action, the suggestion, the selection and focus.
- **Phone first.** A 352px column that fits a phone held upright, scaled up on bigger screens, with an opt-in two-pane layout for a board beside its panel.
- **Plain HTML.** Real buttons and inputs. Everything sits in a cascade layer, so your own CSS always wins, and every component is an opt-in `ps-` class.
- **Light and dark.** Follows the device, or a saved choice, with no flash.
- **Accessible.** One focus ring, radio groups with arrow keys, a proper modal help window, reduced motion respected, and WCAG AA contrast in both themes, checked with axe.
- **Typed.** TypeScript types, a custom elements manifest, and typings for React, Vue and Svelte templates.
- **Small.** About 75 KB of CSS and 33 KB of JS before compression, about 16 KB and 10 KB gzipped, and no dependencies.
- **Grows with plugins.** Shuffling, saving, undo, board math, dice odds, word lists and a look-ahead game AI are a script tag away, and [writing your own plugin](https://bracketdash.github.io/playset/plugins.html#writing-a-plugin) takes a few lines.

## Install

All you need is two files: no npm, no build step, no server.

**Download them** (the simplest): save [playset.css](https://raw.githubusercontent.com/bracketdash/playset/main/playset.css) and [playset.js](https://raw.githubusercontent.com/bracketdash/playset/main/playset.js) next to your page and link them. The page works opened straight from disk.

```html
<link rel="stylesheet" href="playset.css" />
<script src="playset.js" defer></script>
```

**Or link them** through jsDelivr, without downloading anything. `@1` serves the newest 1.x release.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/bracketdash/playset@1/playset.css" />
<script src="https://cdn.jsdelivr.net/gh/bracketdash/playset@1/playset.js" defer></script>
```

**In a project with a bundler** (Vite, webpack and so on). Playset isn't on npm yet, so for now npm installs it from GitHub:

```sh
npm install github:bracketdash/playset
```

```js
import "playset/playset.css";
import Playset from "playset"; // defines the elements
```

## Quick start

```html
<!DOCTYPE html>
<html lang="en" data-ps-theme="auto">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#28343f" />
    <script>
      try {
        document.documentElement.dataset.psTheme = localStorage.getItem("ps-theme") || "auto";
      } catch (e) {}
    </script>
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

|                 |                                                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frame**       | `.ps-app`, `.ps-header` (with `.ps-home` and `.ps-header__tools`), `.ps-container`, `.ps-panes` for two columns on big screens, `.ps-lead`, `.ps-footer`                                          |
| **Controls**    | Buttons (`--primary`, `--quiet`, `--danger`, `--icon`, `.ps-plain`), `.ps-segmented`, `.ps-chip`, `.ps-switch`, `.ps-options`, `.ps-stepper`, `.ps-field`, styled `select` and inputs             |
| **Feedback**    | `.ps-status`, `.ps-status-bar`, `.ps-progress`, `.ps-meter`, `.ps-panel--advice` with `.ps-answer`, `.ps-badge`, `.ps-notice`, `.ps-details`, `.ps-results`, `.ps-table`                          |
| **Game pieces** | `.ps-tile` (right, close and missed states for guessing games), `.ps-blank`, `.ps-keys`, `.ps-grid` and `.ps-cell`, `.ps-dot` (pieces, ghosts, winning rings), `.ps-turn`, `.ps-board`, `.ps-orb` |
| **Games**       | `.ps-seats`, `.ps-scores`, `.ps-facts`, `.ps-gallery`, a flying piece                                                                                                                             |
| **Elements**    | `<ps-theme-toggle>`, `<ps-help>`, `<ps-choice>`, `<ps-confirm>`, `<ps-seats>`                                                                                                                     |
| **Tokens**      | Over 100 `--ps-*` custom properties: colors (with eleven piece colors), type, space, corners, shadows, sizes                                                                                      |

The elements render into the light DOM, so `playset.css` and your own CSS style what they draw like any other markup. Each one is also a plain function (`Playset.choice`, `Playset.seats`, `Playset.confirm`, `Playset.help`) for markup you build yourself. See below for TypeScript and frameworks.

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

The [guide](https://bracketdash.github.io/playset/guide.html) covers every class, token, element, event and function.

## Plugins

A plugin is one more script. Load it in any order; it adds itself to Playset.

```html
<script src="playset.js" defer></script>
<script src="plugins/utils/playset-utils.js" defer></script>
<script src="plugins/words/playset-words.js" defer></script>
```

```js
const deck = Playset.random.shuffle(cards, Playset.random.seeded("monday"));
const history = Playset.store.history(100); // undo, ready to save
Playset.grid.arrow(square, event.key, 9, 9); // where an arrow key goes on a 9 by 9 board

await Playset.words.load("enable"); // 173,000 words, fetched when needed
Playset.words.isWord("zebra"); // true
Playset.words.anagrams("tinsel"); // ["elints", "enlist", "inlets", "listen", "silent", "tinsel", …]
```

| Plugin                                                    | Adds                                                                                                                                              | Where                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [Utils](https://bracketdash.github.io/playset/utils.html) | `Playset.random`, `store`, `grid`, `dice`, `combos`, `codes`: seeded shuffles, safe saving, undo, board math, dice odds, code-breaking arithmetic | [`plugins/utils`](plugins/utils), and `playset/utils` with npm      |
| [Words](https://bracketdash.github.io/playset/words.html) | `Playset.words`: two word lists packed small, your own lists, and lookups for words, patterns, anagrams and prefixes                              | [`plugins/words`](plugins/words), the `playset-words` package       |
| [MinnieMax](https://bracketdash.github.io/minnie-max/)    | A look-ahead engine for two-player games and a control bar for it                                                                                 | [bracketdash/minnie-max](https://github.com/bracketdash/minnie-max) |

Each plugin also works without Playset, in a page, a worker or Node. To write one:

```js
Playset.use({
  name: "confetti",
  install(Playset) {
    return { burst: () => {} }; // becomes Playset.confetti
  },
});
```

See [Plugins](https://bracketdash.github.io/playset/plugins.html) for the whole story: requirements, elements of your own, styling and types.

## TypeScript and frameworks

The elements are standard custom elements, so they work in any framework that renders HTML. The package includes:

- `playset.d.ts`: the functions, each element's class (`PsChoice`, `PsSeats` and so on) and its events' details, so `document.querySelector("ps-seats")` and `e.detail` are typed.
- Template typings, generated from the [custom elements manifest](custom-elements.json):

| Framework            | Add to a `.d.ts` file                                                                                                                                                |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React, Preact, Solid | `import type { CustomElements } from "playset/types/jsx";` then `declare module "react" { namespace JSX { interface IntrinsicElements extends CustomElements {} } }` |
| Vue                  | `import "playset/types/vue";`                                                                                                                                        |
| Svelte               | `import "playset/types/svelte";`                                                                                                                                     |

See [Frameworks and TypeScript](https://bracketdash.github.io/playset/guide.html#7-frameworks-and-typescript) in the guide.

## Theming

Override tokens in your own stylesheet. Playset is in a cascade layer (`@layer playset`), so plain rules of yours win without `!important`:

```css
:root {
  --ps-accent: #7a4e9c;
  --ps-header-bg: #2c2438;
}
```

If you use layers yourself, declare the order before linking Playset: `@layer reset, playset, app;`. See [Theming](https://bracketdash.github.io/playset/guide.html#8-theming) for dark-mode values.

## Browser support

Current Chrome, Edge, Firefox and Safari (the last two years or so). Playset uses cascade layers, `:where()`, `:has()`, `<dialog>`, `zoom` and custom elements. Older browsers still get a usable page; the two-pane layout and some polish need `:has()`.

## Development

The library itself has no dependencies; the tools need Node 22+, Chrome and `npm install`.

```sh
npm start              # the docs at http://localhost:8080/docs/
npm test               # browser tests and axe checks in headless Chrome, then the Node checks
npm run check:types    # type-check the typings
npm run format         # Prettier
npm run analyze        # rebuild custom-elements.json and types/ from playset.js
npm run words          # rebuild the packed word lists from their sources
npm run release        # cut a release (release-it)
```

The docs site is the `docs/` folder, published to GitHub Pages. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © Michael Hatch. The word lists in `plugins/words` keep their own terms: see [its LICENSE](plugins/words/LICENSE).
