// The utilities plugin (plugins/utils/playset-utils.js): random, store, grid, dice, combos and codes.
//   node --test tests/utils.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const utils = require("../plugins/utils/playset-utils.js");
const { random, store, grid, dice, combos, codes } = utils;

// Small helpers, so each check reads as one line.
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let group = "";
const check = (name, ok) =>
  test(group + name, () => {
    if (typeof ok === "function") assert.notEqual(ok(), false);
    else assert.ok(ok);
  });
// The values are compared now, not when the test runs: later checks may change them.
const eq = (name, got, want) => {
  const ok = same(got, want);
  const detail = ok ? "" : `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`;
  test(group + name, () => assert.ok(ok, detail));
};
const section = (name, fn) => {
  group = name + ": ";
  fn();
  group = "";
};

section("grid", () => {
  const { orth, around } = grid.neighbors(4);
  eq(
    "corners, edges and the middle (8-way)",
    [0, 1, 5].map((i) => around[i].length),
    [3, 5, 8],
  );
  eq(
    "corners, edges and the middle (across and down)",
    [0, 1, 5].map((i) => orth[i].length),
    [2, 3, 4],
  );
  eq("listed row by row", around[5], [0, 1, 2, 4, 6, 8, 9, 10]);
  eq("a 6 × 6 middle", grid.neighbors(6).around[14], [7, 8, 9, 13, 15, 19, 20, 21]);
  const wide = grid.neighbors(2, 3);
  eq("a 2 × 3 board", [wide.around.length, wide.orth[1]], [6, [0, 2, 4]]);
  check("kept once worked out", grid.neighbors(4) === grid.neighbors(4, 4));
  eq("at", [grid.at(1, 2, 3), grid.at(-1, 0, 3), grid.at(0, 3, 3)], [5, -1, -1]);
  eq("rowCol", grid.rowCol(7, 3), [2, 1]);
  eq("distance", grid.distance(0, 8, 3), 4);
  eq(
    "arrows stop at the edge",
    [grid.arrow(0, "ArrowUp", 3), grid.arrow(0, "ArrowRight", 3), grid.arrow(4, "ArrowDown", 3)],
    [0, 1, 7],
  );
  eq("other keys", grid.arrow(0, "Enter", 3), -1);
  eq(
    "wrap",
    [grid.arrow(0, "ArrowUp", 3, 3, { wrap: true }), grid.arrow(2, "ArrowRight", 3, 3, { wrap: true })],
    [6, 0],
  );
  eq(
    "flow runs left and right across rows",
    [
      grid.arrow(2, "ArrowRight", 3, 3, { flow: true }),
      grid.arrow(3, "ArrowLeft", 3, 3, { flow: true }),
      grid.arrow(8, "ArrowRight", 3, 3, { flow: true }),
      grid.arrow(1, "ArrowUp", 3, 3, { flow: true }),
    ],
    [3, 2, 8, 1],
  );
  const taken = new Set([1, 2]);
  eq("skip passes over taken squares", grid.arrow(0, "ArrowRight", 4, 4, { skip: (i) => taken.has(i) }), 3);
  eq(
    "and stays put when everything that way is taken",
    grid.arrow(0, "ArrowRight", 3, 3, { skip: (i) => taken.has(i) }),
    0,
  );
  const three = grid.lines(3, 3);
  eq("lines: 3 × 3 has 8 lines of three", three.length, 8);
  eq(
    "lines: rows, columns and both diagonals",
    [three[0], three[1], three[2], three.find((l) => l[0] === 2 && l[1] === 4)],
    [
      [0, 1, 2],
      [0, 3, 6],
      [0, 4, 8],
      [2, 4, 6],
    ],
  );
  eq("lines: four in a row on 7 × 6 (69, as in Connect Four)", grid.lines(4, 7, 6).length, 69);
  eq("lines: five in a row on 6 × 6 (32, as in Pentago)", grid.lines(5, 6).length, 32);
  eq("lines: 4 × 4 has 10 lines of four", grid.lines(4, 4).length, 10);
  check(
    "lines: every run is straight and on the board",
    grid.lines(4, 7, 6).every((l) => {
      const [r0, c0] = grid.rowCol(l[0], 7),
        [r1, c1] = grid.rowCol(l[1], 7);
      return l.every(
        (i, k) =>
          i >= 0 &&
          i < 42 &&
          grid.rowCol(i, 7)[0] === r0 + k * (r1 - r0) &&
          grid.rowCol(i, 7)[1] === c0 + k * (c1 - c0),
      );
    }),
  );
  check("lines: kept once worked out", grid.lines(5, 6) === grid.lines(5, 6, 6));
  const rays = grid.rays(8);
  eq(
    "rays: a corner has 3 directions, each 7 long",
    rays[0].map((r) => r.length),
    [7, 7, 7],
  );
  eq("rays: from the corner, across, down and the diagonal, nearest first", rays[0], [
    [1, 2, 3, 4, 5, 6, 7],
    [8, 16, 24, 32, 40, 48, 56],
    [9, 18, 27, 36, 45, 54, 63],
  ]);
  eq("rays: a middle square has all 8", rays[27].length, 8);
  eq("rays: up and to the left from d4", rays[27][0], [18, 9, 0]);
  eq(
    "rays: every square reaches what a queen would (8 × 8: 1456)",
    rays.reduce((n, r) => n + r.reduce((m, ray) => m + ray.length, 0), 0),
    1456,
  );
  eq("rays: on a board wider than tall", grid.rays(3, 2)[0], [[1, 2], [3], [4]]);
  check("rays: kept once worked out", grid.rays(8) === grid.rays(8, 8));
});

section("dice", () => {
  const five = dice.outcomes(5);
  eq("five dice land 252 different ways", five.length, 252);
  check("and the chances add up to 1", Math.abs(five.reduce((a, o) => a + o.p, 0) - 1) < 1e-12);
  const yahtzee = five.filter((o) => o.counts.includes(5)).reduce((a, o) => a + o.p, 0);
  check("five of a kind: 6 in 7776", Math.abs(yahtzee - 6 / 7776) < 1e-15, yahtzee);
  check("kept once worked out", dice.outcomes(5) === five);
  eq("two four-sided dice", dice.outcomes(2, 4).length, 10);
  eq("no dice: one outcome, certain", dice.outcomes(0), [{ counts: [0, 0, 0, 0, 0, 0, 0], p: 1 }]);
  eq("diceOf", dice.diceOf([0, 1, 0, 2, 0, 0, 0]), [1, 3, 3]);
  eq("countsOf", dice.countsOf([3, 1, 3]), [0, 1, 0, 2, 0, 0, 0]);
  const rng = random.seeded(7);
  const rolls = dice.rollMany(600, 6, rng);
  check("rolls are 1 to 6, each turning up", rolls.every((r) => r >= 1 && r <= 6) && new Set(rolls).size === 6);
  eq("a seeded roll repeats", dice.rollMany(5, 6, random.seeded(7)), rolls.slice(0, 5));
  eq("roll is one die of rollMany", dice.roll(6, random.seeded(7)), rolls[0]);
  check(
    "roll stays on the die's faces",
    Array.from({ length: 200 }, () => dice.roll(4)).every((r) => r >= 1 && r <= 4),
  );
});

section("combos", () => {
  eq("choose 2 of 3", combos.combinations(["a", "b", "c"], 2), [
    ["a", "b"],
    ["a", "c"],
    ["b", "c"],
  ]);
  eq("choose 0", combos.combinations([1, 2], 0), [[]]);
  eq("choose too many", combos.combinations([1, 2], 3), []);
  eq("5 choose 2", combos.combinations([0, 1, 2, 3, 4], 2).length, 10);
  const rerolls = combos.subsets([0, 1, 2, 3, 4], { max: 4 });
  eq(
    "which of 5 dice to roll again: 30 choices, smallest first",
    [rerolls.length, rerolls[0], rerolls[5], rerolls[29]],
    [30, [0], [0, 1], [1, 2, 3, 4]],
  );
  eq("all subsets", combos.subsets([1, 2, 3], { min: 0 }).length, 8);
  const perms = combos.permutations([1, 2, 3]);
  eq("permutations", [perms.length, perms[0], perms[5]], [6, [1, 2, 3], [3, 2, 1]]);
});

section("store", () => {
  // A stand-in for the browser's localStorage, with a size limit.
  const data = new Map();
  let limit = Infinity;
  globalThis.localStorage = {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => {
      if (v.length > limit) throw new Error("QuotaExceededError");
      data.set(k, String(v));
    },
    removeItem: (k) => data.delete(k),
  };
  try {
    eq("nothing saved gives the fallback", store.read("x", { fresh: true }), { fresh: true });
    check("a value saves", store.write("x", { a: [1, 2] }));
    eq("and reads back", store.read("x"), { a: [1, 2] });
    data.set("broken", "{not json");
    eq("a broken save gives the fallback", store.read("broken", "fresh"), "fresh");
    store.forget("x");
    eq("forget", store.read("x"), null);

    const h = store.history(3, [1, 2, 3, 4, 5], (n) => n * 10);
    eq("a history starts from a save, keeping the newest", h.list, [30, 40, 50]);
    h.push(60);
    eq("and drops the oldest past its limit", h.list, [40, 50, 60]);
    eq("undo gives the newest", [h.undo(), h.length, h.canUndo()], [60, 2, true]);
    h.clear();
    eq("clear", [h.length, h.canUndo(), h.undo()], [0, false, undefined]);
    eq("a broken history starts empty", store.history(5, "nope").list, []);

    const big = store.history(100);
    for (let i = 0; i < 40; i++) big.push("x".repeat(20));
    limit = 300;
    const state = { board: "abc", history: big.list };
    check("when storage is full, shrink and try again", store.write("big", state, { shrink: () => big.halve() }));
    check(
      "so the save fits, with the newest steps kept",
      data.get("big").length <= 300 && big.length > 0 && big.length < 40,
      big.length,
    );
    limit = 5;
    check("and give up when it can't shrink any more", !store.write("big", state, { shrink: () => big.halve() }));
    check("a write without shrink just fails", !store.write("y", "too long"));
  } finally {
    delete globalThis.localStorage;
  }
  eq("without localStorage, reads give the fallback", store.read("x", 7), 7);
  check("and writes do nothing", store.write("x", 1) === false);
});

/* ---------- codes ---------- */
check("all right", () => assert.deepStrictEqual(codes.score("abcd", "abcd"), [4, 0]));
check("all colors, wrong places", () => assert.deepStrictEqual(codes.score("abcd", "dcba"), [0, 4]));
check("a repeat in the guess only scores once", () => assert.deepStrictEqual(codes.score("aabb", "abcc"), [1, 1]));
check("exact takes priority over near", () => assert.deepStrictEqual(codes.score("aaab", "abbb"), [2, 0]));
check("strings and arrays score the same", () =>
  assert.deepStrictEqual(codes.score(["a", "a", "b", "c"], ["c", "a", "a", "d"]), codes.score("aabc", "caad")),
);
check("6 colors, 4 places: 1296 codes", () => {
  const all = codes.allCodes("abcdef", 4);
  assert.strictEqual(all.length, 1296);
  assert.deepStrictEqual(all[0], ["a", "a", "a", "a"]);
  assert.deepStrictEqual(all[1295], ["f", "f", "f", "f"]);
});
check("fits is exact", () => {
  assert.ok(!codes.fits([["aabb", 0, 1]], "bbaa"));
  assert.ok(codes.fits([["aabb", 0, 1]], "bccc"));
  assert.ok(codes.fits([], "abcd"));
});
check("scores lists every possible result once", () => {
  const scores = codes.scores(4);
  assert.strictEqual(scores.length, 14);
  assert.ok(!scores.some(([e, n]) => e === 3 && n === 1));
  const seen = new Set(codes.allCodes("abcdef", 4).map((c) => codes.score("abcd", c).join()));
  assert.deepStrictEqual([...seen].sort(), scores.map((s) => s.join()).sort());
});

check("colors: greens, yellows and grays", () => {
  assert.deepStrictEqual(codes.colors("crate", "trace"), ["yellow", "green", "green", "yellow", "green"]);
  assert.deepStrictEqual(codes.colors("crate", "crate"), Array(5).fill("green"));
  assert.deepStrictEqual(codes.colors("fuzzy", "crate"), Array(5).fill("gray"));
});
check("colors: a repeated letter is yellow only while the answer has a copy left", () => {
  // SPEED against ABIDE: one E is yellow, the other gray.
  assert.deepStrictEqual(codes.colors("speed", "abide"), ["gray", "gray", "yellow", "gray", "yellow"]);
  // EERIE against THEME: the E in place is green first, then one more E is yellow.
  assert.deepStrictEqual(codes.colors("eerie", "theme"), ["yellow", "gray", "gray", "gray", "green"]);
  // A green claims its copy before any yellow: LLAMA against HELLO.
  assert.deepStrictEqual(codes.colors("llama", "hello"), ["yellow", "yellow", "gray", "gray", "gray"]);
});
check("colors agree with exact and near counts", () => {
  const words = ["crate", "speed", "abide", "eerie", "theme", "llama", "hello", "mamma", "array"];
  for (const g of words)
    for (const a of words) {
      const c = codes.colors(g, a);
      const [exact, near] = codes.score(g, a);
      assert.strictEqual(c.filter((x) => x === "green").length, exact, `${g} ${a}`);
      assert.strictEqual(c.filter((x) => x === "yellow").length, near, `${g} ${a}`);
    }
});

/* ---------- random ---------- */
check("a seed repeats", () => {
  const a = random.seeded(42),
    b = random.seeded(42);
  for (let i = 0; i < 5; i++) assert.strictEqual(a(), b());
});
check("seeded numbers are in [0, 1)", () => {
  const r = random.seeded(7);
  for (let i = 0; i < 1000; i++) {
    const x = r();
    assert.ok(x >= 0 && x < 1);
  }
});
check("a seed of 0 still works", () => {
  const r = random.seeded(0);
  assert.notStrictEqual(r(), r());
});
check("shuffle keeps every item and works in place", () => {
  const list = [1, 2, 3, 4, 5, 6, 7, 8];
  const out = random.shuffle(list, random.seeded(3));
  assert.strictEqual(out, list);
  assert.deepStrictEqual(
    [...out].sort((x, y) => x - y),
    [1, 2, 3, 4, 5, 6, 7, 8],
  );
});
check("shuffle reaches every order", () => {
  const r = random.seeded(9);
  const seen = new Set();
  for (let i = 0; i < 600; i++) seen.add(random.shuffle(["a", "b", "c"], r).join(""));
  assert.strictEqual(seen.size, 6);
});

check("another never repeats the last one, and reaches all the others evenly", () => {
  const r = random.seeded(5);
  const list = ["a", "b", "c", "d"];
  const counts = { a: 0, b: 0, c: 0, d: 0 };
  for (let i = 0; i < 3000; i++) {
    const got = random.another(list, "b", r);
    assert.notStrictEqual(got, "b");
    counts[got]++;
  }
  assert.strictEqual(counts.b, 0);
  for (const k of ["a", "c", "d"]) assert.ok(counts[k] > 850 && counts[k] < 1150, JSON.stringify(counts));
});

check("another with no last, an unknown last, or only one item to give", () => {
  const r = random.seeded(6);
  const seen = new Set();
  for (let i = 0; i < 200; i++) seen.add(random.another(["a", "b", "c"], null, r));
  assert.strictEqual(seen.size, 3);
  assert.strictEqual(random.another(["only"], "only", r), "only"); // never loops forever
  assert.strictEqual(random.another([], null, r), undefined);
});

section("random: the extras", () => {
  const rng = () => random.seeded(11);
  eq("pick is repeatable with a seed", random.pick([1, 2, 3, 4, 5], rng()), random.pick([1, 2, 3, 4, 5], rng()));
  check("pick from an empty list is undefined", random.pick([]) === undefined);
  const r = random.seeded(5);
  const ints = Array.from({ length: 500 }, () => random.int(2, 4, r));
  eq("int covers min to max, both included", [...new Set(ints)].sort(), [2, 3, 4]);
  const list = [1, 2, 3, 4, 5, 6];
  const some = random.sample(list, 3, random.seeded(2));
  check(
    "sample gives k different items from the list",
    some.length === 3 && new Set(some).size === 3 && some.every((x) => list.includes(x)),
  );
  eq("and leaves the list alone", list, [1, 2, 3, 4, 5, 6]);
  eq("asking for more than there is gives them all", random.sample([1, 2], 5, random.seeded(2)).sort(), [1, 2]);
  check(
    "seedFrom: the same text, the same whole number",
    random.seedFrom("daily") === random.seedFrom("daily") &&
      Number.isInteger(random.seedFrom("daily")) &&
      random.seedFrom("daily") > 0,
  );
  check("different text, a different seed", random.seedFrom("a") !== random.seedFrom("b"));
  eq("seeded takes text", random.seeded("puzzle 7")(), random.seeded(random.seedFrom("puzzle 7"))());
  eq("today is the date as a number", random.today(new Date(2026, 2, 14)), 20260314);
  check("today with no date is a date this century", random.today() > 20250000 && random.today() < 21000000);
});

section("the plugin", () => {
  const Playset = require("../playset.js");
  check("it installed itself", Playset.has("utils") && Playset.plugins.utils.version === utils.version);
  check(
    "each group is on Playset",
    ["random", "store", "grid", "dice", "combos", "codes"].every((g) => Playset[g] === utils[g]),
  );
  test("the module gives the same, as default and named exports", async () => {
    const mod = await import("../plugins/utils/playset-utils.mjs");
    assert.equal(mod.default, utils);
    assert.equal(mod.grid, grid);
    assert.equal(mod.plugin.name, "utils");
  });
});
