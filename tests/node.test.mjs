// Playset in Node, with no DOM: it loads by require and by import, and its pure parts work.
//   node --test tests/node.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

test("require gives the API", () => {
  const Playset = require("../playset.js");
  for (const k of ["choice", "seats", "confirm", "help", "fly", "calm"]) assert.equal(typeof Playset[k], "function", k);
  assert.deepEqual(Playset.SPEEDS, ["Normal", "Fast", "Instant"]);
  assert.equal(Playset.theme.get(), "auto", "no DOM: auto");
  assert.equal(Playset.calm(), false);
});

test("import gives the same, as default and named exports", async () => {
  const mod = await import("../playset.mjs");
  assert.equal(typeof mod.default.choice, "function");
  assert.equal(mod.choice, mod.default.choice);
  assert.equal(mod.version, mod.default.version);
});

test("the version matches everywhere", () => {
  const Playset = require("../playset.js");
  assert.equal(Playset.version, pkg.version);
  for (const file of ["playset.css", "playset.js", "playset.d.ts", "index.html"]) {
    assert.match(readFileSync(new URL("../" + file, import.meta.url), "utf8"), new RegExp("Playset v?" + pkg.version.replace(/\./g, "\\.")), file);
  }
  assert.match(readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8"), new RegExp("## " + pkg.version.replace(/\./g, "\\.")));
});

test("the package lists files that exist", () => {
  for (const f of pkg.files) assert.ok(require("node:fs").existsSync(new URL("../" + f, import.meta.url)), f);
  for (const f of [pkg.main, pkg.module, pkg.types, pkg.style, pkg.customElements]) assert.ok(pkg.files.includes(f), f + " is published");
});

test("fly does nothing without a DOM", async () => {
  const Playset = require("../playset.js");
  await Playset.fly(null, null, null);
});
