// Type-checked by `npm run check:types` (tsc --noEmit); never run.
import Playset, { choice, type PsChoiceChangeDetail, type PsSeats } from "playset";
import type { CustomElements } from "playset/types/jsx";

// The API.
const v: string = Playset.version;
const ctl = choice(document.createElement("div"), { options: [{ id: "a", name: "A" }], onPick: (id) => id });
ctl.set("a");
Playset.theme.set("dark");
// @ts-expect-error: not a theme
Playset.theme.set("blue");

// Elements from the DOM are typed, events and all.
const pick = document.querySelector("ps-choice")!;
pick.value = "fast";
pick.addEventListener("change", (e) => {
  const d: PsChoiceChangeDetail = e.detail;
  d.value.toUpperCase();
});
const seats: PsSeats = document.createElement("ps-seats");
seats.thinking(1);
seats.addEventListener("change", (e) => e.detail.values.join());
document.querySelector("ps-confirm")!.shouldAsk = () => false;
document.querySelector("ps-help")!.open();
document.addEventListener("ps-themechange", (e) => e.detail.dark);
// @ts-expect-error: value is a string array
seats.value = "manual";

// JSX props, as React or Preact would check them.
const props: CustomElements["ps-seats"] = { sides: "Red,Blue", onchange: (e) => e.detail.side };
const choiceProps: CustomElements["ps-choice"] = { label: "Speed", value: "fast" };
export { v, props, choiceProps };

// Plugins: a plugin of your own, and what it adds.
declare module "playset" {
  interface PlaysetAPI {
    confetti: { burst(pieces: number): void };
  }
}
Playset.use({ name: "confetti", version: "1.0.0", requires: ["utils"], install: () => ({ burst() {} }) }).has(
  "confetti",
);
Playset.confetti.burst(20);
const pluginVersion: string = Playset.plugins.confetti.version;
// @ts-expect-error: a plugin needs an install function
Playset.use({ name: "broken" });
class MyTimer extends Playset.Element {
  setup() {
    this.emit("tick", { left: 3 });
  }
}
Playset.define("my-timer", MyTimer);

// The utils plugin: on Playset, and as its own module.
import utils, { random, grid, store, type UndoHistory } from "playset/utils";
const shuffled: number[] = Playset.random.shuffle([1, 2, 3], random.seeded("today"));
const pickOne: string | undefined = random.pick(["a", "b"]);
const next: number = grid.arrow(4, "ArrowUp", 3, 3, { wrap: true, skip: (i) => i === 1 });
const undo: UndoHistory<{ board: string }> = store.history(50, [], (s) => ({ board: String(s) }));
undo.push({ board: "x" });
const saved = store.read<{ level: number }>("save", { level: 1 }).level;
const marks: ("green" | "yellow" | "gray")[] = Playset.codes.colors("crane", "trace");
const [exact, near] = utils.codes.score("abcd", "abdc");
const chance: number = Playset.dice.outcomes(2)[0].p;
const pairs: string[][] = Playset.combos.combinations(["a", "b", "c"], 2);
// @ts-expect-error: a seed is a number or text
random.seeded(true);

// The words plugin: its own package, and Playset.words once "playset-words/playset" is imported.
import words, { isWord, type FlatTrie } from "playset-words";
import "playset-words/playset";
const real: boolean = isWord("zebra");
const fits: string[] = Playset.words.match("h?ll?", "enable");
const made: string[] = words.anagrams("tinsel", "enable", { min: 3 });
const trie: FlatTrie = words.trie();
words.load("enable").then((list) => list.length);
words.add("pets", ["cat", "dog"]);
const costs: Map<string, number> = words.wordCosts({ ranked: words.list("common") });
// @ts-expect-error: no such format
words.pack(["a"], "zip");
