# Contributing to Playset

Thanks for helping. Playset is small on purpose, so the bar for a new part is that it helps many games or puzzles, not one.

## Ground rules

- **Plain files.** `playset.css`, `playset.js` and the plugins are written by hand and shipped as they are: no build step, and no dependencies for people who use Playset. The dev tools (Prettier, axe, the manifest analyzer, TypeScript, release-it) are dev dependencies only.
- **Tokens, not values.** Every color, size and space comes from a `--ps-*` property. A new color goes in the tokens, with a dark-mode value, and text colors meet WCAG AA contrast in both themes.
- **In the layer, opt-in and prefixed.** Rules go inside the right `@layer` block in `playset.css` (`playset.tokens`, `playset.base` or `playset.components`). New components are classes starting `ps-`.
- **Phone first.** Check at 375px wide. Nothing for big screens applies below 720px.
- **Light and dark.** Check both, and with "reduce motion" on.
- **Real controls.** Buttons, inputs and selects, with a name for anything that shows only an icon.
- **The elements stay light DOM.** They draw with the same classes as the CSS, so people can style them.
- **The core stays small.** Logic that only some pages need goes in a plugin, and a plugin works without Playset too.

## Working on it

```sh
npm install
npm start              # the docs at http://localhost:8080/docs/, and tests/
npm test               # browser tests and axe checks in headless Chrome, then the Node checks
npm run check:types    # type-check playset.d.ts and the framework typings
npm run format         # Prettier; CI runs format:check
```

The tools need Node 22 or newer and Chrome (set `CHROME` to its path if it isn't found).

The repo:

| Path                                       | What it is                                                                                 |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `playset.css`, `playset.js`, `playset.mjs` | The library                                                                                |
| `playset.d.ts`                             | Its types, written by hand; a test checks them against the manifest                        |
| `custom-elements.json`, `types/`           | Generated from the JSDoc in `playset.js` by `npm run analyze`; don't edit them             |
| `plugins/utils/`                           | The utils plugin: part of the `playset` package (`playset/utils`)                          |
| `plugins/words/`                           | The words plugin: its own package, `playset-words`, with its lists, their sources and tool |
| `docs/`                                    | The docs site, published to GitHub Pages: components, guide, plugin pages and examples     |
| `tests/`                                   | The browser tests, the Node checks, the type checks and the runner                         |
| `tools/`                                   | The dev server, the Pages build, the typings and the version script                        |

When you add or change something:

1. Update `playset.css` / `playset.js`. For an element, keep its JSDoc (`@tag`, `@attr`, `@fires`, `@slot`) up to date and run `npm run analyze`.
2. Show it on the components page (`docs/index.html`), with its markup.
3. Document it in the guide (`docs/guide.html`), and in `playset.d.ts` if it's script.
4. Add checks to `tests/index.html` (and `tests/node.test.mjs` for anything that runs without a DOM). When you fix a bug, add the check that would have caught it.

For a plugin, the same goes with its own files: the code in `plugins/<name>/`, its types beside it, its page in `docs/`, and its checks in `tests/<name>.test.mjs` (Node) and `tests/plugins.html` (in a page). After changing a word list's source in `plugins/words/sources/`, run `npm run words` to pack it again.

Then:

5. Add a line under "Unreleased" in `CHANGELOG.md`.

CI fails if Prettier would change anything, if `custom-elements.json` or `types/` are out of date, if the types don't check, or if any test or axe check fails.

## Releasing

```sh
npm run release            # asks which version; or: npm run release -- minor
```

release-it runs every check, bumps the version in `package.json`, writes it into the files that show it, the plugins and `plugins/words/package.json` included (`tools/version.mjs`), moves the "Unreleased" notes in `CHANGELOG.md` under the new version, commits, tags `vX.Y.Z`, pushes and makes the GitHub release. Publishing to npm is off until Playset goes on npm. Then it's two packages, published in this order after `npm login`: `npm publish` for `playset`, and `npm publish -w playset-words` for the words plugin (or set `"publish": true` under `npm` in `.release-it.json` for the first, and add the second to its `after:release` hook). It needs a clean `main` and a `GITHUB_TOKEN` (`GITHUB_TOKEN=$(gh auth token) npm run release`). Add `--dry-run` to see what it would do.

## Writing style

Plain, friendly American English, short sentences. Docs say why, not only what.
