// Playset as an ES module: import Playset from "playset" (or "./playset.mjs").
// Loading it defines the custom elements, as the plain script does.
import "./playset.js";

const Playset = globalThis.Playset;
export default Playset;
export const {
  version,
  SPEEDS,
  calm,
  zoom,
  theme,
  speed,
  choice,
  seats,
  confirm,
  autoplay,
  puzzle,
  motion,
  help,
  fly,
  icons,
  use,
  has,
  plugins,
  define,
} = Playset;
