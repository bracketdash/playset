// Build the GitHub Pages site in _site/: npm run site.
//
// docs/ becomes the site's root, with the library files beside it, so the guide is at
// /playset/guide.html rather than /playset/docs/guide.html. In the repo the pages link
// the library and its plugins one folder up (../playset.css, ../plugins/, so they work
// straight from disk); here
// those links lose one ../ to match.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "_site");
const LIBRARY = ["playset.css", "playset.js", "playset.mjs", "playset.d.ts", "custom-elements.json"];

rmSync(OUT, { recursive: true, force: true });
cpSync(join(ROOT, "docs"), OUT, { recursive: true });
for (const file of LIBRARY) cpSync(join(ROOT, file), join(OUT, file));
// The plugins, for the pages and examples that use them (not the lists' sources or the tools).
cpSync(join(ROOT, "plugins"), join(OUT, "plugins"), {
  recursive: true,
  filter: (path) => !/[\\/](sources|tools|node_modules)([\\/]|$)/.test(path),
});

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

let rewritten = 0;
for (const file of walk(OUT).filter((f) => f.endsWith(".html"))) {
  const before = readFileSync(file, "utf8");
  const after = before.replace(
    /((?:\.\.\/)+)(playset\.(?:css|js|mjs|d\.ts)|custom-elements\.json|plugins\/)/g,
    (m, ups, name) => ups.slice(3) + name,
  );
  if (after !== before) {
    writeFileSync(file, after);
    rewritten++;
  }
}

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, ".nojekyll"), "");
console.log(`Built ${relative(ROOT, OUT)}/ (${rewritten} pages relinked).`);
