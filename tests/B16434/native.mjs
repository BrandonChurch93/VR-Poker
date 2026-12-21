// Run from this checkout with the separate, clean baseline checkout as argv[2].
import { build } from "vite";
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { homedir } from "node:os";
import { gzipSync } from "node:zlib";
import assert from "node:assert/strict";

const home = join(homedir(), ".cache/ms-playwright");
const executablePath = join(home, readdirSync(home).filter(d => /^chromium-\d+$/.test(d)).sort().at(-1),
  "chrome-linux64/chrome");
const report = resolve(process.argv[3]);
const cases = ["watch", "voiceRelease", "handoff", "pauseThenRunningLeave"];
const browser = await chromium.launch({ executablePath, headless: true, args: [
  "--mute-audio", "--autoplay-policy=no-user-gesture-required", "--disable-background-timer-throttling"
] });
console.log("Chromium", browser.version());
try {
  for (const [label, root, hash] of [
    ["base", resolve(process.argv[2]), "cece056a0cf90915b5db718778a6035ee3182cf6"],
    ["candidate", process.cwd(), "0cc2ed01558f7e963ec7fcccf10476a45738c761"]
  ]) {
    const git = (...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
    assert.equal(git("rev-parse", "HEAD:src"), git("rev-parse", hash + ":src"));
    assert.equal(git("diff", hash, "--", "src", "public", "config", "audio/FORMAT.json", "script", "sound"), "");
    console.log(label, hash, git("rev-parse", "HEAD:src/sound/player.ts"));
    const output = await build({ root: process.cwd(), configFile: false, logLevel: "error", publicDir: false,
      resolve: { alias: { "@game": join(root, "src") }, dedupe: ["three", "@iwsdk/core", "iwer"] },
      build: { write: false, minify: false, target: "esnext",
        lib: { entry: resolve("tests/B16434/probe.js"), formats: ["es"], fileName: "probe" } } });
    const chunks = (Array.isArray(output) ? output : [output]).flatMap(b => b.output)
      .filter(c => c.type === "chunk");
    const routes = new Map(chunks.map(c => ["/" + c.fileName, ["text/javascript", c.code]]));
    const entry = chunks.find(c => c.isEntry);
    routes.set("/", ["text/html", '<!doctype html><script type="module" src="/' + entry.fileName + '"></script>']);
    const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json")));
    routes.set("/manifest", ["application/json", JSON.stringify({ version: manifest.version,
      sets: manifest.sets, items: manifest.items })]);
    for (const id of ["watch.button", "E1.01", "bed.radio_static", "tape.hiss"]) {
      for (const p of manifest.items[id].pieces) {
        const name = "/audio/opus/" + p.file + ".ogg";
        routes.set(name, ["audio/ogg", readFileSync(join(root, "public", name))]);
      }
    }
    const server = createServer((req, res) => {
      const hit = routes.get(req.url);
      if (!hit) { res.writeHead(404).end(); return; }
      res.writeHead(200, { "content-type": hit[0], "cache-control": "no-store" }).end(hit[1]);
    });
    await new Promise(ok => server.listen(0, "127.0.0.1", ok));
    try {
      const page = await browser.newPage();
      page.on("pageerror", e => console.error("page error", e.message));
      const address = "http://127.0.0.1:" + server.address().port;
      await page.route("**/*", route => new URL(route.request().url()).origin === address ?
        route.continue() : route.abort());
      await page.goto(address);
      await page.waitForFunction(() => typeof window.measureSeat === "function");
      for (const name of cases) {
        const result = await page.evaluate(name => window.measureSeat(name), name);
        const { blocks, ...summary } = result;
        writeFileSync(join(report, label + "-" + name + ".json.gz"),
          gzipSync(JSON.stringify({ hash, browser: browser.version(), ...result }) + "\n"), { flag: "wx" });
        console.log(JSON.stringify({ label, ...summary }));
      }
      await page.close();
    } finally { server.close(); }
  }
} finally { await browser.close(); }
