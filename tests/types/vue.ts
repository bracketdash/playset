// Checks types/vue.d.ts the way a Vue project sees it: through GlobalComponents.
import "playset/types/vue";
import type { GlobalComponents } from "vue";
type Choice = GlobalComponents["ps-choice"];
export type { Choice };
