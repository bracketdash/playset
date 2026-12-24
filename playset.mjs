// Playset as an ES module: import Playset from "playset" (or "./playset.mjs").
// Loading it defines the custom elements, as the plain script does.
import "./playset.js";

const Playset = globalThis.Playset;
export default Playset;
export const {
  version,
  SPEEDS,
  calm,
  theme,
  choice,
  seats,
  confirm,
  autoplay,
  help,
  fly,
  icons,
  use,
  has,
  plugins,
  define,
} = Playset;
