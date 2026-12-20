/// <reference types="svelte" />
// Checks types/svelte.d.ts the way a Svelte project sees it: through svelteHTML.
import "playset/types/svelte";
const svelte5: svelteHTML.IntrinsicElements["ps-choice"] = {
  label: "Speed",
  value: "fast",
  onchange: (e) => e.detail.value,
};
const svelte4: svelteHTML.IntrinsicElements["ps-seats"] = { sides: "Red,Blue", "on:change": (e) => e.detail.values };
export { svelte5, svelte4 };
