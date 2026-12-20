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
  for (const file of ["playset.css", "playset.js", "playset.d.ts", "docs/index.html", "docs/guide.html"]) {
    assert.match(
      readFileSync(new URL("../" + file, import.meta.url), "utf8"),
      new RegExp("Playset v?" + pkg.version.replace(/\./g, "\\.")),
      file,
    );
  }
  // The changelog has this version's notes, or (before its first release) an Unreleased section.
  const changelog = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8");
  assert.ok(changelog.includes(`## [${pkg.version}]`) || changelog.includes("## [Unreleased]"), "CHANGELOG.md");
});

test("the package lists files that exist", () => {
  for (const f of pkg.files) assert.ok(require("node:fs").existsSync(new URL("../" + f, import.meta.url)), f);
  for (const f of [pkg.main, pkg.module, pkg.types, pkg.style, pkg.customElements])
    assert.ok(pkg.files.includes(f), f + " is published");
});

test("fly does nothing without a DOM", async () => {
  const Playset = require("../playset.js");
  await Playset.fly(null, null, null);
});

test("playset.d.ts matches the custom elements manifest", () => {
  const dts = readFileSync(new URL("../playset.d.ts", import.meta.url), "utf8");
  const manifest = JSON.parse(readFileSync(new URL("../custom-elements.json", import.meta.url), "utf8"));
  const elements = manifest.modules.flatMap((m) => m.declarations || []).filter((d) => d.customElement);
  assert.equal(elements.length, 5, "five elements in the manifest");
  for (const el of elements) {
    assert.match(dts, new RegExp(`"${el.tagName}": ${el.name};`), `${el.tagName} is in HTMLElementTagNameMap`);
    const body = new RegExp(`export declare class ${el.name} extends HTMLElement \\{([\\s\\S]*?)\\n\\}`).exec(dts);
    assert.ok(body, `${el.name} is declared`);
    for (const m of el.members || []) {
      assert.match(body[1], new RegExp(`\\b${m.name}\\b[?(:]`), `${el.name}.${m.name} is typed`);
    }
    const map = new RegExp(`export type ${el.name}EventMap = (.*)$`, "m").exec(dts);
    assert.ok(map, `${el.name}EventMap is declared`);
    for (const ev of el.events || []) {
      assert.ok(
        map[1].includes(`${ev.name}:`) || (map[1].startsWith("WithChange<") && ev.name === "change"),
        `${el.name} fires ${ev.name}, typed in its event map`,
      );
    }
  }
});
