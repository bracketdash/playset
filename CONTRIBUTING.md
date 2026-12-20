# Contributing to Playset

Thanks for helping. Playset is small on purpose, so the bar for a new part is that it helps many games or puzzles, not one.

## Ground rules

- **Plain files.** `playset.css` and `playset.js` are written by hand and shipped as they are. No build step, no dependencies, not even for the tools.
- **Tokens, not values.** Every color, size and space comes from a `--ps-*` property. A new color goes in the tokens, with a dark-mode value.
- **Opt-in and prefixed.** New components are classes starting `ps-`. Element defaults go inside `:where()` so they weigh nothing.
- **Phone first.** Check at 375px wide. Nothing for big screens applies below 720px.
- **Light and dark.** Check both, and with "reduce motion" on.
- **Real controls.** Buttons, inputs and selects, with a name for anything that shows only an icon.
- **The elements stay light DOM.** They draw with the same classes as the CSS, so people can style them.

## Working on it

```sh
npm start   # http://localhost:8080: the specimen page, examples/ and tests/
npm test    # browser tests in headless Chrome, then the Node checks
```

The tools need Node 22 or newer and Chrome (set `CHROME` to its path if it isn't found).

When you add or change something:

1. Update `playset.css` / `playset.js`.
2. Show it on the specimen page (`index.html`), with its markup.
3. Document it in `docs/guide.md`, and in `playset.d.ts` and `custom-elements.json` if it's script.
4. Add checks to `tests/index.html` (and `tests/node.test.mjs` for anything that runs without a DOM). When you fix a bug, add the check that would have caught it.
5. Add a line under "Unreleased" in `CHANGELOG.md`.

## Releasing

1. Move the "Unreleased" notes under the new version in `CHANGELOG.md`.
2. Set the version in `package.json`, the top comments of `playset.css` and `playset.js`, `VERSION` in `playset.js`, `playset.d.ts` and the specimen page. `npm test` checks they agree.
3. Commit, tag `vX.Y.Z`, push, then `npm publish`.

## Writing style

Plain, friendly American English, short sentences. Docs say why, not only what.
