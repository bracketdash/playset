# The Playset guide

Everything in Playset, with the reasons behind it. The [specimen page](../index.html) shows each part live, in light and dark, with its markup.

1. [Principles](#1-principles)
2. [Setting up a page](#2-setting-up-a-page)
3. [Tokens](#3-tokens)
4. [Components](#4-components)
5. [Custom elements](#5-custom-elements)
6. [JavaScript API](#6-javascript-api)
7. [Theming](#7-theming)
8. [Accessibility](#8-accessibility)
9. [A checklist for a page](#9-a-checklist-for-a-page)

---

## 1. Principles

Playset grew out of a collection of small puzzle and game apps. They share a few habits, and the kit is built to make them easy:

- **One job per screen.** Type in or tap out what's in front of you; the page says what to do next.
- **Little chrome.** No menus, settings pages or onboarding. The board is the interface.
- **Hidden depth.** A page can run a serious solver or game AI, but none of that needs to show: one suggestion, a few odds, or "Solved!".

And the design follows from them:

1. **Familiar first.** Pages that do the same thing look and work the same way, so learning one teaches the rest.
2. **Neutral frame, colorful game.** The page is grays. Color goes on the pieces and on the one thing the page wants you to do.
3. **One accent, used sparingly.** A calm steel blue (`--ps-accent`), only for the main action, the current suggestion, what's selected, and focus. Everything else is gray.
4. **Color means the same thing everywhere.** Green: right, solved or done. Amber: close, or present elsewhere. Red: wrong, a clash, or remove. Accent: "try this".
5. **Quiet until needed.** Hints are small and gray. Extras (rules, keys, settings) fold away in a `details` box. Status messages take one line.
6. **Touchable and keyboardable.** Controls are at least 34px tall (28px small); list rows and keys are 44px. Every control is a real `<button>`, `<input>` or `<select>`, and shows the same focus ring.
7. **Fits a 375px phone.** The column is 352px and never wider than the screen minus 24px. Nothing spills past the edge.
8. **Grows on bigger screens.** Phones keep exactly the 352px column; nothing for bigger screens applies below 720px wide. On a tablet or computer the column scales up, and a page with a board and a panel can set them side by side.

## 2. Setting up a page

```html
<!DOCTYPE html>
<html lang="en" data-ps-theme="auto">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#28343f" />
    <script>try{document.documentElement.dataset.psTheme=localStorage.getItem("ps-theme")||"auto"}catch(e){}</script>
    <link rel="stylesheet" href="playset.css" />
    <link rel="stylesheet" href="styles.css" />   <!-- your own, after Playset -->
    <script src="playset.js" defer></script>
  </head>
  <body>
    <main class="ps-app">
      <header class="ps-header">
        <h1>My Game</h1>
        <div class="ps-header__tools"><ps-theme-toggle></ps-theme-toggle></div>
      </header>
      <div class="ps-container"> … </div>
    </main>
  </body>
</html>
```

How the stylesheet is built:

- **Tokens.** Every value is a `--ps-*` custom property on `:root`. Override one for the whole page, or on one element (`.my-board { --ps-cell: 44px }`).
- **Weightless defaults.** Plain elements (`button`, `select`, `input`, `textarea`, `fieldset`, `h2`, `small`) are styled inside `:where()`, which has no specificity. Any rule of yours beats them, so adding Playset to a page never breaks its layout. It only fills in what you didn't set.
- **Opt-in components.** Every component is a class starting `ps-`, so it can't clash with your own `.row`, `.tile` or `.board`.
- **No build step.** Plain CSS and one plain script; pages work opened straight from disk.

**Dark mode** is opt-in. `data-ps-theme="auto"` on `<html>` follows the device; `"dark"` or `"light"` forces one. Without the attribute the page is always light. The one-line script in `<head>` applies a saved choice before anything paints, so the page never flashes the wrong theme; `<ps-theme-toggle>` saves the choice under `ps-theme`, so every page on the same site shares it. Check your own board colors in dark too: anything you hard-code won't change by itself.

**`theme-color`** colors a phone's browser bar. Set it to the header's slate (`#28343f`); `playset.js` keeps it matched to the header as the theme changes.

## 3. Tokens

### Color

| Token | Light | Use |
| --- | --- | --- |
| `--ps-ink` | `#1d2733` | Headings, letters on tiles |
| `--ps-text` | `#2f3b48` | Body text |
| `--ps-muted` | `#5f6c7a` | Labels, hints, secondary numbers |
| `--ps-faint` | `#98a3af` | Placeholders, disabled, used up |
| `--ps-line` | `#e2e6ea` | Hairlines, panel borders |
| `--ps-line-strong` | `#c6cdd5` | Control and tile borders |
| `--ps-surface` | `#ffffff` | Page, panels, buttons, empty tiles |
| `--ps-surface-2/3/4` | `#f4f6f8` / `#e9edf1` / `#dde2e8` | Hover and sunken trays / pressed and tracks / switch track |
| `--ps-accent` | `#36658c` | Main action, suggestion, selection, focus |
| `--ps-accent-hover` / `-press` | `#2e5878` / `#274b67` | |
| `--ps-accent-soft` / `-line` / `-ink` | `#e8f0f6` / `#a9c2d6` / `#284d6a` | Suggested or selected fill, its outline, its text |
| `--ps-ring` | 3px accent halo | Focus on text fields |
| `--ps-header-bg` | `#28343f` | The header bar; `--ps-header-text` and `--ps-header-muted` for text on it |
| `--ps-success` / `-soft` | `#2b7a50` / `#e3f1e8` | Right, solved, done |
| `--ps-warning` / `-soft` | `#a8780f` / `#fbf1d9` | Present elsewhere, caution |
| `--ps-danger` / `-soft` | `#b73b34` / `#fbe8e6` | Wrong, clash, remove |
| `--ps-on-color` | `#ffffff` | Text on solid green, amber or red |

**Piece colors**, for players, dice, pegs and markers: `--ps-piece-red`, `-orange`, `-yellow`, `-lime`, `-green`, `-teal`, `-blue`, `-purple`, `-pink`, `-dark` and `-light`. They're muted, so they sit together on white without buzzing, and each has a dark-mode value that stays recognizable. `--ps-wood` and `--ps-wood-edge` color wooden tiles and boards, and `--ps-wood-ink` the letters on them (it stays dark in dark mode, since the wood stays light).

### Type

- **Font:** `--ps-font`, the system UI font (San Francisco, Segoe UI or Roboto). **Mono:** `--ps-font-mono`, for typed puzzle text.
- **Sizes:** 12 / 13 / 14 / 16 / 18 / 22 / 28px (`--ps-text-xs`, `-sm`, `-md`, `-lg`, `-xl`, `-2xl`, `-3xl`). Line height `--ps-leading`, 1.45. Body and controls are 14px; anything you type into is 16px, which stops phones zooming in; the page title is 22px.
- **Weights:** 400 text; 500 controls and the title; 600 headings, labels, main buttons and answers; 700 only for letters on tiles.

### Space, shape, size

| Group | Values |
| --- | --- |
| Space | 4 / 8 / 12 / 16 / 24 / 32 / 48px (`--ps-space-1` … `-7`) |
| Corners | 5px tiles and cells (`--ps-radius-sm`), 8px controls (`--ps-radius`), 12px panels and trays (`--ps-radius-lg`), round pills and dots (`--ps-radius-round`) |
| Depth | `--ps-shadow-sm` on buttons and keys, `--ps-shadow` on raised things, `--ps-shadow-raised` on the rare thing that floats. Hairlines, never glossy. |
| Column | `--ps-width: 352px`, never wider than the screen minus 24px |
| Larger screens | `--ps-zoom` scales the column: 1.15 from 720×600, 1.25 from 1024×720, 1.4 from 1280×800, 1.5 from 1600×940, 1.75 from 2400×1300. `--ps-gutter: 48px` between panes. |
| Controls | 34px (`--ps-control-h`), 28px small (`--ps-control-h-sm`); rows and keys 44px |
| Motion | `--ps-ease`, 140ms, for hover, press and color changes |
| Pieces | `--ps-tile: 40px` letter tiles, `--ps-cell: 36px` grid cells; resize them per board |

## 4. Components

### Page frame

```html
<main class="ps-app">
  <header class="ps-header">
    <a class="ps-home" href="/" aria-label="Home"></a>
    <h1>Quixo</h1>
    <div class="ps-header__tools">
      <ps-help> … </ps-help>
      <ps-theme-toggle></ps-theme-toggle>
    </div>
  </header>
  <div class="ps-container">
    <p class="ps-lead">Tap a cube on the edge, then where to push it.</p>
    …
    <p class="ps-footer">Quixo is a game by Thierry Chapeau.</p>
  </div>
</main>
```

- **`.ps-home`** is a quiet way back, in the header's left corner. Leave it empty; the chevron is drawn in CSS.
- **`.ps-header__tools`** holds buttons at the header's right: `<ps-help>`, `<ps-theme-toggle>`, or your own `<button class="ps-header-btn">` with an SVG icon. The header pads both sides to match, so the title stays centered; it assumes two buttons, so set `--ps-header-tools` on the header to the number you have.
- **`.ps-header--stacked`** with a `<p class="ps-subtitle">` under the title makes a home page's header with a tagline.
- **`.ps-lead`** is one centered gray line at the top of the column saying what the page does. Help about a board sits under the board as `.ps-hint`.
- **`.ps-footer`** is a small gray line for credits. For more than one line, put each in its own `<p>`.

### Larger screens

Everything is designed for a phone first. Bigger screens get two things on top, neither below 720px wide.

**The column scales up.** `.ps-app > .ps-container` gets `zoom: var(--ps-zoom)`, so boards, text and tap targets grow together and keep their proportions. Each step needs a minimum width *and* height, so a board never outgrows a short laptop window.

**Two panes, side by side.** A board and a panel (or a form and its results) can opt in:

```html
<div class="ps-container ps-panes">
  <div class="ps-pane ps-pane--sticky"> … the board … </div>
  <div class="ps-pane"> … pieces, players, buttons … </div>
</div>
```

- Below 960px a pane is `display: contents`, so its children behave as if the wrapper weren't there: the page is the same single column.
- From 960px the panes sit side by side, each one column wide, `--ps-gutter` apart. The first child of each pane loses its top margin, so the tops line up. Until the second pane has something showing, the first stays centered alone.
- **`--ps-pane-1` / `--ps-pane-2`** on the container let a pane grow when there's room, up to that width (a long list of results). A pane never shrinks below `--ps-width`.
- **`.ps-pane--middle`** centers a short pane on a tall board; **`.ps-pane--sticky`** keeps a pane in view while the other scrolls.
- **Watch structural selectors.** Wrapping changes what counts as a `:first-child`. A rule like `h2:first-child { margin-top: 0 }` also catches the second pane's first heading on phones; exclude it with `:not(.ps-pane + .ps-pane > *)`.

### Layout and text

| Class | Use |
| --- | --- |
| `.ps-row` | A centered, wrapping row of controls. `--start`, `--end`, `--between` align it; `--nowrap` keeps it on one line; `--tight` closes the gaps. |
| `.ps-stack` | A column with even gaps |
| `.ps-grow` | Takes the spare room in a row |
| `.ps-divider` | A hairline between sections (on an `<hr>`) |
| `.ps-center`, `.ps-mono`, `.ps-muted`, `.ps-nums` | Centered, monospace, gray, and numbers that line up |
| `.ps-label` | A small heading over a group: "Pieces left". Gray, 12px, semibold capitals. In a `.ps-row` it sits beside the controls instead. |
| `.ps-hint` | One line of help under a control |
| `.ps-kbd` | A key in a shortcut hint |
| `.ps-sr-only` | Text for screen readers only |

### Buttons

| Markup | What it is |
| --- | --- |
| `<button>` | The default button. It needs no class. |
| `.ps-btn--primary` | The one main action on a screen: Solve, Suggest. At most one per screen. |
| `.ps-btn--quiet` | Low-key actions with no box: Clear, Reset, Copy |
| `.ps-btn--danger` | Remove something, clear everything |
| `.ps-btn--sm`, `.ps-btn--icon`, `.ps-btn--block` | Small; square, for one symbol; full width |
| `.ps-btn--link` | A button that reads as a link inside a sentence |
| `.ps-btn` | The button look on an `<a>` or `<label>` |
| `.ps-plain` | A `<button>` with none of the button look, so your CSS draws it: a board square, a piece, a pit. Tab reaches it, Enter and Space press it, and it gets the focus ring. Give it an `aria-label`. |
| `.ps-btn-group` | Buttons joined into one bar: ◀ 2 of 5 ▶ |
| `aria-pressed="true"` | Shows a toggle button as on |
| `.is-suggested` | A button the page suggests pressing, in the accent |

Disabled buttons fade; hover and press darken one step; nothing jumps or changes size. Draw symbols in small square buttons (− + ×) as a small SVG with a 2px stroke rather than typing them: a typed "+" sits on the font's baseline, a pixel or two off center.

### Choosing

| Class | Use |
| --- | --- |
| `.ps-segmented` | Pick one of a few: board size, difficulty. Buttons inside take `role="radio"` and `aria-checked`, or use `<ps-choice>`. Labels wrapping radio inputs also work. |
| `.ps-chip` in `.ps-chips` | Pick any number, such as filters. Wrap a checkbox, or use `aria-pressed`. `.ps-chip--done` crosses one out. |
| `.ps-switch` | On / off: `<label class="ps-switch"><input type="checkbox"> Allow repeats</label>` |
| `.ps-check` | A plain checkbox or radio with its text |
| `.ps-options` | A short list of settings, one per 44px row, each with a switch or checkbox at the right |
| `<select>` | Already styled; for long lists |

### Numbers and fields

| Class | Use |
| --- | --- |
| `.ps-stepper` | − value +, for counts. `.ps-stepper--vertical` stacks it ▲ value ▼. |
| `.ps-plusminus` | A small green + and red − beside rows |
| `.ps-field` | Label, control and hint stacked; `.ps-field--inline` puts the label on the left |
| `.ps-input-puzzle` | Monospace, upper case, letter-spaced: for puzzle text and letters in hand |
| `.is-invalid` | Turns a field red |

### Feedback

| Class | Use |
| --- | --- |
| `.ps-status` | One line saying what's going on: `.is-busy` (a spinner), `.is-done` (green), `.is-error` (red), `.is-quiet` (no box) |
| `.ps-status-bar` | A thin 6px bar under a board when text would be too much: gray waiting, accent pulsing while working (`.is-busy`), green solved, red stuck |
| `.ps-progress`, `.ps-meter` | A bar that fills; a name, value and bar together |
| `.ps-panel` | A grouped box. `.ps-panel--advice` is the soft accent box for a suggestion; `.ps-panel--sunken` is gray. |
| `.ps-answer` | The big line in the advice panel: "Guess E" |
| `.ps-badge` | A small count or tag: `--accent`, `--success`, `--warning`, `--danger` |
| `.ps-notice` | A short note with a colored left edge: `--success`, `--warning`, `--danger` |
| `.ps-details` | Collapsible extras: rules, advanced settings |
| `.ps-help` | The help window (a `<dialog>`); see `<ps-help>` |

### Lists

| Class | Use |
| --- | --- |
| `.ps-results` | Ranked answers, one per row, with `.ps-results__meta` for scores; `.is-best` highlights the top row; `.ps-results--columns` lays short words out in columns |
| `.ps-table` | Tables. `.ps-num` right-aligns numbers; `tr.is-best` highlights a row, `tr.is-done` crosses one out. |

### Game pieces

**`.ps-tile`** is a letter in a box, on a `div`, `span` or `input`; `.ps-tiles` lines them up. States: `.is-empty` (light outline), `.is-filled` (dark outline), `.is-correct` (green), `.is-present` (amber), `.is-absent` (gray), `.is-suggested` (accent), `.is-error` (red). `.ps-tile--wood` gives a wooden look.

**`.ps-blank`** is a letter on a line, for fill-in puzzles; `.is-hint` marks letters a solver filled in, `.is-error` clashes.

**`.ps-keys` and `.ps-key`** are a tappable alphabet or number pad, with odds in a `<small>`. `.is-used` (on the board), `.is-crossed` (tried and missed), `.is-suggested` (the page's pick). Set the columns with `--ps-keys-cols`.

**`.ps-grid` and `.ps-cell`** are puzzle grids: set `--ps-cols`, and optionally `--ps-cell`. States: `.is-given`, `.is-solved` (in accent type), `.is-selected`, `.is-suggested`, `.is-blocked`, `.is-error`, `.is-clue`.

**`.ps-dot`** is a round piece or marker: `.ps-dot--red` and so on, or set `--ps-dot`; `.ps-dot--hollow` is a ring; size it with `--ps-dot-size`. `.ps-dot--ghost` is a faint copy where a piece would go; `.is-suggested` rings it in the accent; `.is-won` rings the winning line in green. On a board that isn't `--ps-surface`, set `--ps-ring-gap` to the board's color.

**`.ps-turn`** says whose turn it is, with a small piece first: `<p class="ps-turn"><span class="ps-dot ps-dot--red"></span>Red to move</p>`. `.is-over` turns it green for "Red wins!".

**`.ps-board`** is a soft gray tray behind a board. **`.ps-orb`** is the thinking orb: gray at rest, turning and pulsing with `.is-active`.

### Games

For a whole game played on the page. A player's color is a piece token set as `--ps-dot` on the part, so its dot, its bar and anything else in it take the color at once.

| Part | Markup | Use |
| --- | --- | --- |
| Players | `<ps-seats>` → `.ps-seats` > `.ps-seat` | Who plays each side: **Manual** (a person) or the AI at **Low**, **Mid** or **High**, with an orb that turns while that side thinks. Either side can change at any time, which covers playing the AI, two people sharing a screen, and watching the AI play itself, with no setup screen. |
| Scores | `.ps-scores` > `.ps-score` | Name and score on a line, a bar in the player's color, an optional striped `.is-next` part for next turn's gain, and a `<small>` line of facts. `.is-turn` marks the side to move. |
| Facts | `<dl class="ps-facts">` | A centered line of small labeled numbers under the turn line: round, moves left. `.is-used` crosses one out. |
| Two taps | `<ps-confirm>` → `.ps-confirming` | A second tap before something that throws work away, with no pop-up |
| Speed | `Playset.SPEEDS` | Offer the same three speeds, Normal, Fast and Instant, as a `<ps-choice>` |
| Moving pieces | `Playset.fly(…)` → `.ps-flyer` | A dot moving from one square to another |

What a game can leave out: a title screen (open on the board, carrying on a saved game), setup windows (a "New game" `.ps-details`), toasts (messages go in the `.ps-hint` under the board), banners and confetti. Keep your game's own look on its board, drawn with the tokens; everything around the board is Playset's.

### Gallery

`.ps-gallery` is a two-column grid of `.ps-gallery__item` links, each an `<img>`, a name `<span>` and an optional `<small>` line: a list of games, levels or puzzles. Pictures are 4 by 5 unless you set `--ps-gallery-ratio`. Pointing at a card darkens its frame and tints its name; nothing moves. Set more columns for wider screens in your own CSS (`grid-template-columns: repeat(4, 1fr)`).

## 5. Custom elements

`playset.js` defines five elements. They render into the **light DOM** with the classes above, so `playset.css` and your own CSS style them like any other markup, and they work inside any framework that renders HTML. Each element sets itself up once its children are parsed, so it's fine to load the script with `defer` or at the end of `<body>`.

### `<ps-theme-toggle>`

A moon or sun button that switches light and dark and saves the choice.

| | |
| --- | --- |
| Attributes | `storage-key` (default `ps-theme`): where the choice is saved |
| Events | `change` (detail: `{ theme, dark }`) |
| Properties | `button`: the button it draws |

### `<ps-help>`

A "?" button that opens its contents in a window. Put an `<h2>` first: it becomes the title, in a bar with a close button, and the rest scrolls under it. Esc, the × or a tap outside closes it, focus goes back to the "?", and keys typed in it never reach the page behind.

```html
<ps-help>
  <h2>How to play Kakuro</h2>
  <p>Kakuro is a crossword made of numbers…</p>
</ps-help>
```

| | |
| --- | --- |
| Attributes | `label`: the button's name. Without it, a title starting "How to play" gives "How to play", any other "Help". |
| Events | `open`, `close` |
| Methods / properties | `open()`, `close()`, `dialog`, `button` |

### `<ps-choice>`

A row of choices, one picked: a `.ps-segmented` radio group with arrow keys.

```html
<ps-choice label="Speed" value="normal">
  <option value="normal">Normal</option>
  <option value="fast">Fast</option>
  <option value="instant" disabled>Instant</option>
</ps-choice>
```

| | |
| --- | --- |
| Attributes | `label` (its accessible name), `value` (the picked option's value) |
| Events | `change` (detail: `{ value }`), only when a person picks |
| Properties | `value` (read or set; setting doesn't fire `change`) |

### `<ps-confirm>`

Wraps a button. The first tap turns it red and asks again; the second fires `confirm`. After `ms` without a second tap, or if focus leaves, it goes back to how it was.

```html
<ps-confirm again="Tap again to start over"><button>New game</button></ps-confirm>
```

| | |
| --- | --- |
| Attributes | `again` (default "Tap again to be sure"), `ms` (default 4000) |
| Events | `confirm` |
| Properties / methods | `shouldAsk`: a function; when it returns false (nothing to lose), one tap confirms. `reset()`, `button`. |

### `<ps-seats>`

Who plays each side.

```html
<ps-seats sides="P1,P2" value="manual,medium"></ps-seats>
```

| | |
| --- | --- |
| Attributes | `sides` (default `P1,P2`; the first moves first), `value` (per side: `manual` or a level id), `levels` (default `low:Low,medium:Mid,high:High`), `manual` (default "Manual"), `label` (default "AI") |
| Events | `change` (detail: `{ side, value, values }`) |
| Methods / properties | `thinking(side)` turns that side's orb, `thinking(-1)` stops it; `value` (the array, read or set) |

## 6. JavaScript API

`playset.js` also sets `window.Playset` (and exports it, as `playset.mjs` for `import` or via `require`). The functions are what the elements use, for markup you build yourself.

| Call | Returns | What it does |
| --- | --- | --- |
| `Playset.choice(el, { label, options, value, onPick })` | `{ set(id), get() }` | Fills `el` with a `.ps-segmented` radio group. `options` is `[{ id, name, disabled? }]`. |
| `Playset.seats(el, { sides, levels?, manual?, label?, value, onPick(side, id) })` | `{ set(values), get(), thinking(side) }` | Fills `el` with the player rows |
| `Playset.confirm(button, { again, ms?, when?, onConfirm })` | `{ reset() }` | Two taps before `onConfirm`; `when()` says whether there's anything to lose |
| `Playset.help(dialog, { opener? })` | `{ open(), close(), dialog }` | Turns a `<dialog>` into a help window |
| `Playset.fly(layer, from, to, { text?, dot?, ms? })` | `Promise` | Flies a dot from one element to another over `layer` (a positioned box holding both); resolves when it lands, at once for `ms: 0` or reduced motion |
| `Playset.theme.get()` / `.set(mode)` / `.toggle()` / `.isDark()` | | Read and change light / dark. `set` saves the choice and fires `ps-themechange` on `document`. `theme.storageKey` is where it's saved. |
| `Playset.calm()` | `boolean` | True when the device asks for reduced motion |
| `Playset.SPEEDS` | `string[]` | `["Normal", "Fast", "Instant"]` |
| `Playset.icons` | `object` | The SVG strings Playset draws: `moon`, `sun`, `question`, `cross` |
| `Playset.version` | `string` | `"0.1.0"` |

## 7. Theming

A theme is a few token overrides. Change the accent, say, for light and dark:

```css
:root {
  --ps-accent: #7a4e9c;
  --ps-accent-hover: #6a4388;
  --ps-accent-press: #5b3975;
  --ps-accent-soft: #f2ebf7;
  --ps-accent-line: #cbb4dc;
  --ps-accent-ink: #553570;
}
:root[data-ps-theme="dark"] { --ps-accent: #b58fd6; /* … */ }
@media (prefers-color-scheme: dark) {
  :root[data-ps-theme="auto"] { --ps-accent: #b58fd6; /* … */ }
}
```

Keep the meaning colors (`--ps-success`, `--ps-warning`, `--ps-danger`) meaning what they mean, and keep the accent for one thing on a screen.

## 8. Accessibility

- Every control is a real `<button>`, `<input>` or `<select>`, so Tab, Enter and Space work everywhere. A square or piece you draw yourself is a `<button type="button" class="ps-plain">` with an `aria-label` saying what's on it; one that can't be picked is `disabled`, so Tab skips it.
- One focus ring for everything (`:focus-visible`), never removed.
- `<ps-choice>` and `<ps-seats>` are radio groups: one Tab stop each, arrow keys move along them, and each has a name.
- `<ps-help>` is a modal `<dialog>` labeled by its title; focus goes into it on opening and back to the button on closing.
- Color is never the only signal: chosen chips get a tick, crossed-out things are struck through, the turn line names the player.
- "Reduce motion" stops the orb, the busy bar, the help window's rise and every transition; `Playset.fly` lands at once.
- Text sizes meet WCAG AA contrast on both themes; anything you type into is 16px.

## 9. A checklist for a page

1. `<html data-ps-theme="auto">`, the theme line, `playset.css` before your own CSS, `theme-color`.
2. `.ps-app` > `.ps-header` (title, tools) > `.ps-container`.
3. Parts from Playset before new CSS; your own classes don't start with `ps-`.
4. At most one `.ps-btn--primary` on a screen; the accent only for the main action, the suggestion, the selection and focus.
5. Real buttons and inputs; drawn squares are `.ps-plain` buttons with labels.
6. Nothing spills at 375px; check 1440×820 and 1920×970 too.
7. Check light and dark, including your board's own colors.
8. Check with "reduce motion" on.
