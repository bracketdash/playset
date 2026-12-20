// Builds custom-elements.json from the JSDoc in playset.js. Run `npm run analyze`,
// which then runs tools/types.mjs to make the framework typings from the manifest.

// Leave out the internals: members starting with "_", anything that comes from the
// shared base class (its emit() helper looks like an event called "name"), and
// definitions that aren't of a class in the file.
const hidePrivate = () => ({
  name: "hide-private",
  packageLinkPhase({ customElementsManifest }) {
    for (const mod of customElementsManifest.modules) {
      // Playset.define(tag, Class), the helper for plugins, isn't an element called "tag".
      const classes = new Set((mod.declarations || []).filter((d) => d.kind === "class").map((d) => d.name));
      if (mod.exports)
        mod.exports = mod.exports.filter(
          (e) => e.kind !== "custom-element-definition" || classes.has(e.declaration.name),
        );
      for (const dec of mod.declarations || []) {
        const own = (x) => !x.name.startsWith("_") && x.inheritedFrom?.name !== "PsElement";
        if (dec.members) dec.members = dec.members.filter(own);
        if (dec.events) dec.events = dec.events.filter(own);
      }
    }
  },
});

export default {
  globs: ["playset.js"],
  outdir: ".",
  plugins: [hidePrivate()],
};
