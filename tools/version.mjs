// Write a version into every file that shows it: node tools/version.mjs 0.2.0
// release-it runs this after it bumps package.json (see .release-it.json), and
// `npm test` checks that the files agree.
import { readFileSync, writeFileSync } from "node:fs";

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version || "")) {
  console.error("Usage: node tools/version.mjs <x.y.z>");
  process.exit(1);
}
const [major] = version.split(".");
const VER = String.raw`\d+\.\d+\.\d+(?:-[\w.]+)?`;

const edits = {
  "playset.css": [[new RegExp(`Playset v${VER}`), `Playset v${version}`]],
  "playset.js": [
    [new RegExp(`Playset v${VER}`), `Playset v${version}`],
    [new RegExp(`const VERSION = "${VER}";`), `const VERSION = "${version}";`],
  ],
  "playset.d.ts": [[new RegExp(`Type definitions for Playset ${VER}`), `Type definitions for Playset ${version}`]],
  "plugins/utils/playset-utils.js": [
    [new RegExp(`Playset utils v${VER}`), `Playset utils v${version}`],
    [new RegExp(`const VERSION = "${VER}";`), `const VERSION = "${version}";`],
  ],
  "plugins/utils/playset-utils.d.ts": [
    [new RegExp(`Type definitions for Playset utils ${VER}`), `Type definitions for Playset utils ${version}`],
  ],
  // The words plugin is its own package, released with Playset under the same version.
  "plugins/words/playset-words.js": [
    [new RegExp(`Playset words v${VER}`), `Playset words v${version}`],
    [new RegExp(`const VERSION = "${VER}";`), `const VERSION = "${version}";`],
  ],
  "plugins/words/playset-words.d.ts": [
    [new RegExp(`Type definitions for Playset words ${VER}`), `Type definitions for Playset words ${version}`],
  ],
  "plugins/words/package.json": [
    [new RegExp(`"version": "${VER}"`), `"version": "${version}"`],
    [/"playset": "\^[\d.]+"/, `"playset": "^${major}.0.0"`],
  ],
  "docs/index.html": [
    [new RegExp(`>v${VER}<`, "g"), `>v${version}<`],
    [new RegExp(`Playset v${VER}`, "g"), `Playset v${version}`],
  ],
  "docs/guide.html": [
    [new RegExp(`Playset v${VER}`, "g"), `Playset v${version}`],
    [new RegExp(`&quot;${VER}&quot;`, "g"), `&quot;${version}&quot;`],
  ],
};
for (const file of ["docs/plugins.html", "docs/utils.html", "docs/words.html"]) {
  edits[file] = [
    [new RegExp(`Playset v${VER}`, "g"), `Playset v${version}`],
    [new RegExp(`&quot;${VER}&quot;`, "g"), `&quot;${version}&quot;`],
  ];
}
// CDN links pin the major version: playset@1, playset-words@1
for (const file of ["README.md", "docs/index.html", "docs/guide.html", "docs/utils.html", "docs/words.html"]) {
  (edits[file] ||= []).push([/playset(-words)?@\d+(?![\d.])/g, `playset$1@${major}`]);
}

for (const [file, list] of Object.entries(edits)) {
  const url = new URL("../" + file, import.meta.url);
  let text = readFileSync(url, "utf8");
  const before = text;
  for (const [find, replace] of list) text = text.replace(find, replace);
  if (text !== before) writeFileSync(url, text);
  console.log(`${text === before ? "same   " : "updated"} ${file}`);
}
