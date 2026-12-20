// Playset in Node, with no DOM: it loads by require and by import, and its pure parts work.
//   node --test tests/node.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";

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

/** A fresh copy of Playset, as if the script had just loaded. */
function freshPlayset(queued) {
  delete require.cache[require.resolve("../playset.js")];
  const before = { Playset: globalThis.Playset, PlaysetPlugins: globalThis.PlaysetPlugins };
  if (queued) globalThis.PlaysetPlugins = queued;
  else delete globalThis.PlaysetPlugins;
  const fresh = require("../playset.js");
  const push = globalThis.PlaysetPlugins.push;
  Object.assign(globalThis, before);
  delete require.cache[require.resolve("../playset.js")];
  return { Playset: fresh, push };
}

test("plugins: use installs once, and what install returns becomes Playset[name]", () => {
  const { Playset: P } = freshPlayset();
  let installs = 0;
  const plugin = {
    name: "counter",
    version: "2.1.0",
    install(playset, options) {
      installs++;
      assert.equal(playset, P);
      return { step: options.step };
    },
  };
  assert.equal(P.has("counter"), false);
  assert.equal(P.use(plugin, { step: 5 }), P, "use returns Playset");
  P.use(plugin, { step: 9 });
  assert.equal(installs, 1);
  assert.equal(P.counter.step, 5);
  assert.equal(P.has("counter"), true);
  assert.deepEqual(P.plugins.counter, { name: "counter", version: "2.1.0" });
  assert.equal(P.has("toString"), false, "only real plugins count");
});

test("plugins: a bad plugin, a missing one it needs, and replacing Playset's own parts all throw", () => {
  const { Playset: P } = freshPlayset();
  assert.throws(() => P.use({ name: "x" }), /a name and an install function/);
  assert.throws(() => P.use({ install() {} }), /a name and an install function/);
  assert.throws(() => P.use({ name: "b", requires: ["a"], install() {} }), /"b" plugin needs the "a" plugin/);
  const theme = P.theme;
  assert.throws(() => P.use({ name: "rude", install: (p) => void (p.theme = null) }), /tried to replace Playset.theme/);
  assert.equal(P.theme, theme, "and it's put back");
  assert.throws(() => P.use({ name: "fly", install: () => ({}) }), /name is taken/);
  assert.equal(P.has("rude"), false);
  P.use({ name: "adds", install: (p) => void (p.extra = 1) });
  assert.equal(P.extra, 1, "adding to Playset is fine");
});

test("plugins: ones queued before Playset loads are installed, in an order that works", () => {
  const order = [];
  const make = (name, requires) => ({ name, requires, install: () => void order.push(name) });
  // "b" needs "a", but queued itself first.
  const { Playset: P, push } = freshPlayset([make("b", ["a"]), make("a"), [make("c", ["b"]), {}]]);
  assert.deepEqual(order, ["a", "b", "c"]);
  // After loading, the same queue takes plugins straight away, and holds ones that must wait.
  push(make("e", ["d"]));
  assert.equal(P.has("e"), false);
  push(make("d"));
  assert.deepEqual(order, ["a", "b", "c", "d", "e"]);
});

test("plugins: a queued plugin that throws doesn't stop Playset or the rest", () => {
  const errors = [];
  const error = console.error;
  console.error = (e) => errors.push(String(e));
  try {
    const bad = {
      name: "bad",
      install: () => {
        throw new Error("boom");
      },
    };
    const { Playset: P } = freshPlayset([bad, { name: "good", install: () => 1 }]);
    assert.equal(P.good, 1);
    assert.equal(P.has("bad"), false);
    assert.match(errors[0], /boom/);
  } finally {
    console.error = error;
  }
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

test("the package installs from GitHub without a build", () => {
  // npm prepares a git dependency that has workspaces or a prepare script, and that can fail.
  assert.equal(pkg.workspaces, undefined);
  for (const script of ["prepare", "prepack", "install", "postinstall", "build"])
    assert.equal(pkg.scripts[script], undefined, script);
});

test("the plugins have the same version as Playset", () => {
  const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");
  for (const [file, name] of [
    ["plugins/utils/playset-utils.js", "utils"],
    ["plugins/words/playset-words.js", "words"],
  ]) {
    const text = read(file);
    assert.ok(text.includes(`Playset ${name} v${pkg.version}:`), file + " header");
    assert.ok(text.includes(`const VERSION = "${pkg.version}";`), file + " VERSION");
    assert.ok(
      read(file.replace(".js", ".d.ts")).startsWith(`// Type definitions for Playset ${name} ${pkg.version}\n`),
      file + " types",
    );
  }
  const words = JSON.parse(read("plugins/words/package.json"));
  assert.equal(words.version, pkg.version);
  assert.equal(words.peerDependencies.playset, `^${pkg.version.split(".")[0]}.0.0`);
  for (const file of words.files) assert.ok(existsSync(new URL("../plugins/words/" + file, import.meta.url)), file);
  assert.ok(existsSync(new URL("../plugins/words/" + words.bin["playset-words"], import.meta.url)));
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
