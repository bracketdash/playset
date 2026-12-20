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
