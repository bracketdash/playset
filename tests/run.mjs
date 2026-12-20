// Run the browser tests (tests/index.html) in headless Chrome, then the Node checks.
//
//   npm test            or   node tests/run.mjs
//
// No packages: Node 22+ (for its built-in WebSocket) serves the repo itself and drives
// Chrome over the DevTools protocol. Chrome is found at the usual places, or set CHROME
// to its path. Exits with code 1 if any check fails.
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() {
  const candidates = [
    process.env.CHROME,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  return candidates.find((p) => existsSync(p));
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  const file = join(ROOT, path);
  if (!file.startsWith(ROOT) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(readFileSync(file));
});

let failed = false;

async function browser() {
  const chromePath = findChrome();
  if (!chromePath) throw new Error("Chrome not found: set CHROME to its path.");
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  const cdp = port + 1;
  const profile = mkdtempSync(join(tmpdir(), "playset-tests-"));
  const chrome = spawn(chromePath, ["--headless=new", "--disable-gpu", "--no-sandbox", `--remote-debugging-port=${cdp}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
  try {
    let url;
    for (let i = 0; i < 50 && !url; i++) {
      try { url = (await (await fetch(`http://127.0.0.1:${cdp}/json`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {}
      if (!url) await sleep(200);
    }
    if (!url) throw new Error("Chrome didn't start.");
    const ws = new WebSocket(url);
    await new Promise((r) => ws.addEventListener("open", r, { once: true }));
    let id = 0;
    const pending = new Map();
    ws.addEventListener("message", (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    });
    const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
    const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.result?.value;

    // A phone, then a computer: the panes and header behave differently on each.
    const runs = [["phone", 375, 812, "index.html"], ["desktop", 1440, 820, "index.html"], ["loaded in head", 1440, 820, "head.html"]];
    for (const [label, width, height, page] of runs) {
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
      await send("Page.navigate", { url: `http://127.0.0.1:${port}/tests/${page}?t=${Date.now()}` });
      let r = null;
      for (let i = 0; i < 60 && !r; i++) {
        await sleep(250);
        r = await evaluate("JSON.stringify(window.testResults || null)").then((v) => v && JSON.parse(v)).catch(() => null);
      }
      if (!r) { failed = true; console.log(`TIME browser (${label}): didn't finish`); continue; }
      if (r.failed) failed = true;
      console.log(`${r.failed ? "FAIL" : "ok  "} browser (${label}, ${width}px): ${r.passed} passed, ${r.failed} failed${r.failed ? "\n     " + r.failures.join("\n     ") : ""}`);
    }
  } finally {
    chrome.kill();
    server.close();
    await sleep(300);
    try { rmSync(profile, { recursive: true, force: true }); } catch {}
  }
}

try {
  await browser();
} catch (e) {
  failed = true;
  console.log("FAIL browser: " + e.message);
}

const node = spawnSync(process.execPath, ["--test", join(ROOT, "tests", "node.test.mjs")], { encoding: "utf8" });
const summary = (node.stdout.match(/^[#ℹ] (pass|fail) \d+$/gm) || []).map((l) => l.slice(2)).join(", ");
console.log(`${node.status ? "FAIL" : "ok  "} node: ${summary}`);
if (node.status) { failed = true; console.log(node.stdout); }

process.exitCode = failed ? 1 : 0;
