/*!
 * Playset utils v1.5.0: helpers for the logic of games and puzzles. https://github.com/bracketdash/playset
 * MIT License · (c) Michael Hatch
 *
 * A Playset plugin. Load it with Playset, in either order:
 *   <script src="playset.js" defer></script>
 *   <script src="playset-utils.js" defer></script>
 * and each group of helpers is on Playset:
 *   Playset.random   shuffle, pick, sample, int, another, seeded, seedFrom, today
 *   Playset.store    read, write, forget, history
 *   Playset.grid     neighbors, at, rowCol, distance, arrow, keys, lines, rays
 *   Playset.dice     roll, rollMany, outcomes, diceOf, countsOf
 *   Playset.combos   combinations, subsets, permutations
 *   Playset.codes    score, allCodes, fits, scores, colors
 *
 * Only grid.keys touches the page, and only when it's called, so the file also works alone, as the global PlaysetUtils,
 * and in Node:
 *   const { random, grid } = require("playset/utils");
 *   import { random, grid } from "playset/utils";
 *
 * The guide: https://bracketdash.github.io/playset/utils.html
 */
(function (root) {
  "use strict";

  const VERSION = "1.5.0";

  /* ---------- random ----------
     Shuffling, picking, and repeatable random numbers. Those that pick at random take an optional
     `rng`, a function that gives numbers in [0, 1): Math.random unless you pass another,
     such as seeded(7), so a puzzle or a test comes out the same every time. */

  const random = (() => {
    /** Shuffle `list` in place (Fisher–Yates) and return it. `rng` gives numbers in [0, 1). */
    function shuffle(list, rng = Math.random) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }

    /** A random item from `list`, but not `last` when there's another to give (for "another random puzzle"). */
    function another(list, last, rng = Math.random) {
      const skip = list.length > 1 ? list.indexOf(last) : -1;
      if (skip < 0) return list[Math.floor(rng() * list.length)];
      const i = Math.floor(rng() * (list.length - 1));
      return list[i >= skip ? i + 1 : i];
    }

    /** A random item from `list` (undefined if it's empty). */
    function pick(list, rng = Math.random) {
      return list[Math.floor(rng() * list.length)];
    }

    /** A random whole number from `min` to `max`, both included. */
    function int(min, max, rng = Math.random) {
      return min + Math.floor(rng() * (max - min + 1));
    }

    /** `k` different items from `list`, in a random order, as a new array. `list` isn't changed. */
    function sample(list, k, rng = Math.random) {
      return shuffle(list.slice(), rng).slice(0, Math.max(0, k));
    }

    /** A seed (a whole number) from some text, such as a puzzle's name: the same text gives the same seed. */
    function seedFrom(text) {
      let h = 2166136261;
      for (const ch of String(text)) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
      return (h % 2147483646) + 1;
    }

    /**
     * Today's date as a number, 20260314 for 14 March 2026, by the device's clock: a seed
     * for a puzzle that's the same for everyone all day. Pass a Date for another day.
     * Give it to seeded as text, seeded(String(today())), so each day starts afresh.
     */
    function today(date = new Date()) {
      return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
    }

    /**
     * A repeatable stand-in for Math.random: the same seed always gives the same numbers.
     * The seed is a whole number, or text (which seedFrom turns into one). Whole numbers
     * that are close together start with nearly the same number; text seeds don't.
     */
    function seeded(seed = 1) {
      if (typeof seed === "string") seed = seedFrom(seed);
      let s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    }

    return { shuffle, pick, sample, int, another, seeded, seedFrom, today };
  })();

  /* ---------- store ----------
     Saving in the browser, and an undo history. Read a save, or start fresh if it's
     missing or broken; write one, or carry on without in private browsing or when storage
     is full. A broken save never stops a page loading. Without localStorage (in Node, say)
     reads give the fallback and writes do nothing. */

  const store = (() => {
    const storage = () => {
      try {
        return root.localStorage || null;
      } catch (e) {
        return null; // some browsers refuse access outright
      }
    };

    /**
     * The saved value under `key`, or `fallback` if there's none or it can't be read.
     * Always check what comes back: a save from an older version can hold anything.
     * A page that renamed its key reads the old one the same way when the new one is missing:
     *   const saved = store.read(KEY) || upgrade(store.read(OLD_KEY));
     */
    function read(key, fallback = null) {
      const store = storage();
      if (!store) return fallback;
      try {
        const text = store.getItem(key);
        const value = text === null ? null : JSON.parse(text);
        return value === null ? fallback : value;
      } catch (e) {
        return fallback; // broken: start fresh
      }
    }

    /**
     * Save `value` under `key`. Returns true if it was saved.
     * If storage is full and `shrink` is given, shrink(value) is called to make
     * it smaller (it returns false when it can't) and the save is tried again.
     */
    function write(key, value, { shrink } = {}) {
      const store = storage();
      if (!store) return false;
      for (let tries = 0; tries < 30; tries++) {
        try {
          store.setItem(key, JSON.stringify(value));
          return true;
        } catch (e) {
          if (!shrink || shrink(value) === false) return false;
        }
      }
      return false;
    }

    /** Delete the save under `key`. */
    function forget(key) {
      const store = storage();
      try {
        if (store) store.removeItem(key);
      } catch (e) {
        /* nothing to do */
      }
    }

    /**
     * An undo history that keeps at most `limit` steps, dropping the oldest.
     *   const history = store.history(200, saved.history);
     *   history.push(state); state = next;   // before each change
     *   if (history.canUndo()) state = history.undo();
     *   store.write(key, { state, history: history.list });
     * `list` is the plain array, to save. `start` is an earlier list, from a save;
     * pass `normalize` to check each step of it.
     */
    function history(limit = 200, start = [], normalize = (x) => x) {
      const list = Array.isArray(start) ? start.slice(-limit).map(normalize) : [];
      return {
        list,
        push(step) {
          list.push(step);
          if (list.length > limit) list.splice(0, list.length - limit);
        },
        undo: () => list.pop(),
        canUndo: () => list.length > 0,
        clear() {
          list.length = 0;
        },
        /** Drop the oldest half: for write()'s `shrink` when storage is full. */
        halve() {
          if (list.length < 2) return false;
          list.splice(0, Math.ceil(list.length / 2));
          return true;
        },
        get length() {
          return list.length;
        },
      };
    }

    return { read, write, forget, history };
  })();

  /* ---------- grid ----------
     Squares on a rectangular board, numbered row by row: square i of a board `cols` wide
     is at row Math.floor(i / cols), column i % cols. */

  const grid = (() => {
    const cache = new Map();

    /**
     * For every square, the squares touching it: `orth` across and up and down
     * (up to 4), `around` diagonals too (up to 8). Each list runs row by row,
     * top left first. Worked out once per board size, then kept, so don't change them.
     */
    function neighbors(rows, cols = rows) {
      const key = rows + "x" + cols;
      if (cache.has(key)) return cache.get(key);
      const orth = [];
      const around = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const o = [];
          const a = [];
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (!dr && !dc) continue;
              const rr = r + dr;
              const cc = c + dc;
              if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
              a.push(rr * cols + cc);
              if (!dr || !dc) o.push(rr * cols + cc);
            }
          }
          orth.push(o);
          around.push(a);
        }
      }
      const out = { orth, around };
      cache.set(key, out);
      return out;
    }

    /** The square at row r, column c, or -1 if that's off a board `cols` wide and `rows` tall. */
    function at(r, c, cols, rows = cols) {
      return r < 0 || c < 0 || r >= rows || c >= cols ? -1 : r * cols + c;
    }

    /** [row, column] of square i on a board `cols` wide. */
    function rowCol(i, cols) {
      return [Math.floor(i / cols), i % cols];
    }

    /** Steps from square a to square b, moving across and up and down only. */
    function distance(a, b, cols) {
      return Math.abs(Math.floor(a / cols) - Math.floor(b / cols)) + Math.abs((a % cols) - (b % cols));
    }

    /**
     * Where an arrow key ("ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight") goes
     * from square i. Returns i if it can't move, and -1 for any other key.
     * Options, for the different ways a board can be moved around:
     *   wrap   off one edge comes back on at the other (default: stop at the edge)
     *   flow   left and right run on to the end of the row before or the start of
     *          the row after, as in reading; up and down still stop at the edge
     *   skip   a test for squares to pass over, such as taken ones; it keeps
     *          going the same way to the next square that passes
     */
    function arrow(i, key, cols, rows = cols, { wrap = false, flow = false, skip = null } = {}) {
      const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[key];
      if (!step) return -1;
      const total = rows * cols;
      let at = i;
      for (let tries = 0; tries < total; tries++) {
        let r = Math.floor(at / cols) + step[0];
        let c = (at % cols) + step[1];
        if (flow && step[1]) {
          const j = at + step[1];
          if (j < 0 || j >= total) return i;
          at = j;
        } else if (wrap) {
          at = ((r + rows) % rows) * cols + ((c + cols) % cols);
        } else {
          if (r < 0 || c < 0 || r >= rows || c >= cols) return i;
          at = r * cols + c;
        }
        if (at === i) return i;
        if (!skip || !skip(at)) return at;
      }
      return i;
    }

    /**
     * Keyboard play on a board of buttons: arrow keys move from square to square, and the keyboard
     * keeps its place when the square it's on turns off or is drawn again. Tab, Enter and Space
     * already work, since the squares are buttons.
     *
     *   const keys = grid.keys(board, { cells: () => squares, cols: 8 });
     *   keys.keep(); // at the end of each drawing of the board
     *
     * `cells` is the squares in reading order, and `cols` (and `rows`) the board's size. Any of
     * them can be a function, for a board that changes. `skip(i, el)` says which squares to pass
     * over: unless you say, the ones that are disabled or can't be reached with Tab. `wrap` and
     * `flow` are arrow()'s. `to(i, event)` can answer for itself where a key goes from square i:
     * a square, -1 to leave the key alone, or nothing for the usual way.
     */
    function keys(board, { cells, cols, rows, skip = isOff, wrap = false, flow = false, to = null }) {
      const value = (option) => (typeof option === "function" ? option() : option);
      const list = () => Array.from(value(cells));
      const page = board.ownerDocument;
      const listening = new AbortController();
      const { signal } = listening;
      let last = -1; // the square the keyboard was on last; -1 when it isn't on the board
      const squareAt = (target) => list().findIndex((el) => el && el.contains(target));

      board.addEventListener(
        "keydown",
        (e) => {
          const i = (last = squareAt(e.target));
          if (i < 0 || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
          const squares = list();
          let next = to ? to(i, e) : undefined;
          if (next === undefined) {
            const width = value(cols);
            const height = value(rows) ?? Math.ceil(squares.length / width);
            const pass = (j) => j >= squares.length || skip(j, squares[j]);
            next = arrow(i, e.key, width, height, { wrap, flow, skip: pass });
          }
          if (next < 0) return;
          e.preventDefault();
          if (next !== i && squares[next]) squares[next].focus();
        },
        { signal },
      );
      // Moving on with Tab, or taking up the mouse, lets the place go.
      page.addEventListener(
        "focusin",
        (e) => {
          if (last >= 0) last = squareAt(e.target);
        },
        { signal },
      );
      page.addEventListener("pointerdown", () => (last = -1), { signal, capture: true });

      return {
        /**
         * Call it once the board is drawn: if the square the keyboard was on can't be used any more,
         * the nearest one that can gets the focus. It does nothing for a mouse or a finger, or when
         * the focus is somewhere else.
         */
        keep() {
          const now = page.activeElement;
          if (last < 0 || (now && now !== page.body && !now.disabled)) return;
          const width = value(cols);
          const far = (i) => Math.hypot(Math.floor(i / width) - Math.floor(last / width), (i % width) - (last % width));
          const squares = list();
          let nearest = -1;
          squares.forEach((el, i) => {
            if (!skip(i, el) && (nearest < 0 || far(i) < far(nearest))) nearest = i;
          });
          if (nearest >= 0) squares[nearest].focus({ preventScroll: true });
        },
        /** Stop listening, for a board that's going away. */
        stop: () => listening.abort(),
      };
    }

    const isOff = (i, el) => !el || el.disabled || el.tabIndex < 0;

    const lineCache = new Map();

    /**
     * Every straight run of `length` squares: across, down, and both diagonals, as
     * lists of square numbers (for three, four or five in a row). Runs are listed by
     * their first square, row by row; each list runs left to right, or top to bottom.
     * Worked out once per size, then kept, so don't change them.
     */
    function lines(length, cols, rows = cols) {
      const key = length + ":" + rows + "x" + cols;
      if (lineCache.has(key)) return lineCache.get(key);
      const out = [];
      const ways = [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1],
      ]; // across, down, down-right, down-left
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          for (const [dr, dc] of ways) {
            const er = r + dr * (length - 1);
            const ec = c + dc * (length - 1);
            if (er >= rows || ec < 0 || ec >= cols) continue;
            out.push(Array.from({ length }, (_, k) => (r + dr * k) * cols + c + dc * k));
          }
        }
      }
      lineCache.set(key, out);
      return out;
    }

    const rayCache = new Map();

    /**
     * For every square, the squares in each of the 8 directions, nearest first, out to
     * the edge: what a queen could reach on an empty board, or the discs a move
     * might flip. Directions with no squares are left out. Worked out once per size, then
     * kept, so don't change them.
     */
    function rays(cols, rows = cols) {
      const key = rows + "x" + cols;
      if (rayCache.has(key)) return rayCache.get(key);
      const ways = [
        [-1, -1],
        [-1, 0],
        [-1, 1],
        [0, -1],
        [0, 1],
        [1, -1],
        [1, 0],
        [1, 1],
      ];
      const out = [];
      for (let i = 0; i < rows * cols; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const mine = [];
        for (const [dr, dc] of ways) {
          const ray = [];
          for (let k = 1, j; (j = at(r + dr * k, c + dc * k, cols, rows)) >= 0; k++) ray.push(j);
          if (ray.length) mine.push(ray);
        }
        out.push(mine);
      }
      rayCache.set(key, out);
      return out;
    }

    return { neighbors, at, rowCol, distance, arrow, keys, lines, rays };
  })();

  /* ---------- dice ----------
     Rolling dice, and every way a handful of dice can land. A roll can be written two ways:
       dice    the faces, in any order: [3, 1, 3]
       counts  how many of each face, with counts[f] for face f and counts[0] unused: [0, 1, 0, 2, 0, 0, 0] */

  const dice = (() => {
    const FACT = [1];
    const fact = (n) => {
      for (let i = FACT.length; i <= n; i++) FACT[i] = FACT[i - 1] * i;
      return FACT[n];
    };

    const cache = new Map();

    /**
     * Every different way k dice can land, ignoring order, each with its chance:
     * [{ counts, p }]. Five six-sided dice give 252 outcomes rather than 7776
     * rolls, and the chances add up to 1. Kept once worked out, so don't change them.
     */
    function outcomes(k, sides = 6) {
      const key = k + "d" + sides;
      if (cache.has(key)) return cache.get(key);
      const list = [];
      const c = new Array(sides + 1).fill(0);
      const total = sides ** k;
      (function rec(face, left) {
        if (face === sides) {
          c[sides] = left;
          let ways = fact(k);
          for (let f = 1; f <= sides; f++) ways /= fact(c[f]);
          list.push({ counts: c.slice(), p: ways / total });
          return;
        }
        for (let n = 0; n <= left; n++) {
          c[face] = n;
          rec(face + 1, left - n);
        }
      })(1, k);
      cache.set(key, list);
      return list;
    }

    /** The faces in a counts array, lowest first: [0, 1, 0, 2, 0, 0, 0] gives [1, 3, 3]. */
    function diceOf(counts) {
      const dice = [];
      for (let f = 1; f < counts.length; f++) for (let i = 0; i < counts[f]; i++) dice.push(f);
      return dice;
    }

    /** The counts array for some faces: [3, 1, 3] gives [0, 1, 0, 2, 0, 0, 0]. */
    function countsOf(dice, sides = 6) {
      const counts = new Array(sides + 1).fill(0);
      for (const f of dice) counts[f]++;
      return counts;
    }

    /** Roll one die: a whole number from 1 to `sides`. `rng` gives numbers in [0, 1). */
    function roll(sides = 6, rng = Math.random) {
      return Math.floor(rng() * sides) + 1;
    }

    /** Roll k dice: an array of faces. */
    function rollMany(k, sides = 6, rng = Math.random) {
      return Array.from({ length: k }, () => roll(sides, rng));
    }

    return { outcomes, diceOf, countsOf, roll, rollMany };
  })();

  /* ---------- combos ----------
     Choosing some things from a list. */

  const combos = (() => {
    /**
     * Every way to choose k items from `list`, keeping their order:
     * combinations(["a", "b", "c"], 2) gives [["a", "b"], ["a", "c"], ["b", "c"]].
     */
    function combinations(list, k) {
      const out = [];
      const pick = [];
      (function rec(start) {
        if (pick.length === k) {
          out.push(pick.slice());
          return;
        }
        for (let i = start; i <= list.length - (k - pick.length); i++) {
          pick.push(list[i]);
          rec(i + 1);
          pick.pop();
        }
      })(0);
      return out;
    }

    /**
     * Every choice of between `min` and `max` items, the smallest choices first:
     * subsets([0, 1, 2], { max: 2 }) gives [0], [1], [2], [0, 1], [0, 2], [1, 2].
     * Handy for "which dice to roll again".
     */
    function subsets(list, { min = 1, max = list.length } = {}) {
      const out = [];
      for (let k = min; k <= Math.min(max, list.length); k++) out.push(...combinations(list, k));
      return out;
    }

    /** Every ordering of `list`: permutations([1, 2, 3]) gives 6 arrays. */
    function permutations(list) {
      if (list.length <= 1) return [list.slice()];
      const out = [];
      list.forEach((item, i) => {
        const rest = list.slice(0, i).concat(list.slice(i + 1));
        for (const p of permutations(rest)) out.push([item, ...p]);
      });
      return out;
    }

    return { combinations, subsets, permutations };
  })();

  /* ---------- codes ----------
     The arithmetic of code-breaking games. A code is a string ("abcd") or an array
     (["a", "b", "c", "d"]) of symbols. A guess is scored as [exact, near]: symbols in the
     right place, and symbols in the code but in another place (each symbol counted once). */

  const codes = (() => {
    /** Score a guess against a code: [exact, near]. */
    function score(guess, code) {
      let exact = 0;
      const left = {};
      const missed = [];
      for (let i = 0; i < guess.length; i++) {
        if (guess[i] === code[i]) exact++;
        else {
          left[code[i]] = (left[code[i]] || 0) + 1;
          missed.push(guess[i]);
        }
      }
      let near = 0;
      for (const s of missed) {
        if (left[s]) {
          near++;
          left[s]--;
        }
      }
      return [exact, near];
    }

    /** Every code of `length` symbols drawn from `symbols`, in order, as arrays. */
    function allCodes(symbols, length) {
      let codes = [[]];
      for (let i = 0; i < length; i++) {
        const next = [];
        for (const code of codes) for (const s of symbols) next.push([...code, s]);
        codes = next;
      }
      return codes;
    }

    /** Whether `code` could be the secret, given clues of the form [guess, exact, near]. */
    function fits(clues, code) {
      return clues.every(([guess, exact, near]) => {
        const [e, n] = score(guess, code);
        return e === exact && n === near;
      });
    }

    /** Every score a guess of `length` symbols can get. [length - 1, 1] can't happen. */
    function scores(length) {
      const out = [];
      for (let exact = 0; exact <= length; exact++) {
        for (let near = 0; exact + near <= length; near++) {
          if (exact === length - 1 && near === 1) continue;
          out.push([exact, near]);
        }
      }
      return out;
    }

    /**
     * The colors a five-letter word game shows for `guess` when the answer is `answer`: an
     * array of "green" (right letter, right place), "yellow" (in the word, another place)
     * and "gray", one per letter. Greens are marked first; each other letter turns yellow
     * only while the answer still has an unclaimed copy of it, which is how such games
     * treat repeated letters. Works for words (or codes) of any length.
     */
    function colors(guess, answer) {
      const out = new Array(guess.length).fill("gray");
      const unclaimed = {};
      for (let i = 0; i < guess.length; i++) {
        if (guess[i] === answer[i]) out[i] = "green";
        else unclaimed[answer[i]] = (unclaimed[answer[i]] || 0) + 1;
      }
      for (let i = 0; i < guess.length; i++) {
        if (out[i] !== "green" && unclaimed[guess[i]] > 0) {
          out[i] = "yellow";
          unclaimed[guess[i]]--;
        }
      }
      return out;
    }

    return { score, allCodes, fits, scores, colors };
  })();

  /* ---------- the plugin ---------- */

  const groups = { random, store, grid, dice, combos, codes };

  /** The Playset plugin: puts each group of helpers on Playset (Playset.random and so on). */
  const plugin = {
    name: "utils",
    version: VERSION,
    install(Playset) {
      Object.assign(Playset, groups);
    },
  };

  const PlaysetUtils = { version: VERSION, plugin, ...groups };

  if (typeof module === "object" && module.exports) module.exports = PlaysetUtils;
  root.PlaysetUtils = PlaysetUtils;
  // Install into Playset now, or as soon as it loads.
  (root.PlaysetPlugins = root.PlaysetPlugins || []).push(plugin);
})(typeof globalThis !== "undefined" ? globalThis : this);
