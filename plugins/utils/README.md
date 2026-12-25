# Playset utils

The logic most games and puzzles end up writing, in one file with no dependencies: `random`, `store`, `grid`, `dice`, `combos` and `codes`. It's a [Playset](https://github.com/bracketdash/playset) plugin, and it works without Playset too, in a page, a worker or Node.

**[The docs](https://bracketdash.github.io/playset/utils.html)**

```html
<script src="playset.js" defer></script>
<script src="playset-utils.js" defer></script>
```

```js
const { random, store, grid } = Playset; // or PlaysetUtils, without Playset

const rng = random.seeded(String(random.today())); // the same numbers for everyone, all day
const board = random.shuffle([...tiles], rng);

const history = store.history(200, store.read("my-game", {}).history); // undo that survives a reload
grid.arrow(square, "ArrowRight", 9, 9, { skip: (i) => given[i] }); // where an arrow key goes
```

With npm it's part of the `playset` package:

```js
import { random, dice } from "playset/utils";
```

| Group    | What's in it                                                                                      |
| -------- | ------------------------------------------------------------------------------------------------- |
| `random` | `shuffle`, `pick`, `sample`, `int`, `another`, `seeded`, `seedFrom`, `today`                      |
| `store`  | `read`, `write`, `forget` and `history`: saving that never throws, and undo                       |
| `grid`   | `neighbors`, `at`, `rowCol`, `distance`, `arrow`, `keys` (arrow keys on a board), `lines`, `rays` |
| `dice`   | `roll`, `rollMany`, `outcomes` (every way dice can land, with its chance), `diceOf`, `countsOf`   |
| `combos` | `combinations`, `subsets`, `permutations`                                                         |
| `codes`  | `score`, `allCodes`, `fits`, `scores`, `colors`: code-breaking and word-guess scores              |

MIT License.
