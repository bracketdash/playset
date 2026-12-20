// Playset utils as an ES module: import { random, grid } from "playset/utils".
// Loading it also installs it into Playset, if Playset is (or is later) loaded.
import "./playset-utils.js";

const PlaysetUtils = globalThis.PlaysetUtils;
export default PlaysetUtils;
export const { version, plugin, random, store, grid, dice, combos, codes } = PlaysetUtils;
