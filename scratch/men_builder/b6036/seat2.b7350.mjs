// B7350 (4): the seat's own eye, both trees in ONE process. The runner of B7205 (4) (out/work/men/b7205/seat.mjs) with a
// second dev server over the same working tree whose ONE file src/scenes/men/reach.ts is served as it stands on
// 0743e0b4 (read by `git show`, never written into the tree). By `git diff --stat 0743e0b4 de06a74e` the two trees
// differ in that file and in tests/men.topuprise.test.ts alone, and the page does not load the test.
// node seat2.mjs <tier> <tick> [<tick> ...]. Stills go to /dev/shm; nothing is written on root.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { launch } from "../../../../tools/lib/browser.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const S = "/dev/shm/men_builder-b6106";
const OUT = `${S}/b7350`;
const BASE = "0743e0b4e5e8990add0835022de9bcdd1b7c9ec5";
const REACH = path.join(ROOT, "src", "scenes", "men", "reach.ts");
const [tier, ...rest] = process.argv.slice(2);
const ticks = rest.map(Number);
const W = 2720, H = 1530, SEED = 1987;
const t0 = Date.now();
const sec = () => ((Date.now() - t0) / 1000).toFixed(1);
const sha = (b) => createHash("sha256").update(b).digest("hex");
const git = (...a) => execFileSync("git", a, { cwd: ROOT, maxBuffer: 1 << 26 });
const head = git("rev-parse", "HEAD").toString().trim();
const old = git("show", `${BASE}:src/scenes/men/reach.ts`).toString("utf8");
console.log(`SEAT2 checkout ${head}; reach.ts of the tree ${git("hash-object", REACH).toString().trim()}, of 0743e0b4 ${git("rev-parse", `${BASE}:src/scenes/men/reach.ts`).toString().trim()}`);
let served = 0;
const swap = { name: "reach-as-on-0743e0b4", enforce: "pre", load(id) { if (id.split("?")[0] === REACH) { served++; return old; } return null; } };
const trees = [
  { label: "de06a74e", port: 5199, cacheDir: `${S}/vite`, plugins: [] },
  { label: "0743e0b4", port: 5198, cacheDir: `${S}/vite.b7350`, plugins: [swap] },
];
const { page, consoleLines, close } = await launch({ width: 1920, height: 1080 });
const bad = [];
page.on("response", (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
page.on("requestfailed", (r) => bad.push(`failed ${r.url()}`));
let code = 0;
try {
  for (const tree of trees) {
    const server = await createServer({ root: ROOT, cacheDir: tree.cacheDir, logLevel: "warn", plugins: tree.plugins, server: { port: tree.port, strictPort: true, host: "127.0.0.1" } });
    await server.listen();
    const q = new URLSearchParams({ mode: "capture", tier, w: String(W), h: String(H), preset: "night.first", seed: String(SEED) });
    await page.goto(`http://127.0.0.1:${tree.port}/?${q}`, { waitUntil: "load", timeout: 180000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 300000 });
    await page.evaluate(() => window.vrPoker.ready);
    const auto = await page.evaluate(() => window.vrPoker.setAutoplay(true));
    let at = await page.evaluate(() => window.vrPoker.state().tick);
    console.log(`SEAT2 ${tree.label} page ready ${sec()} s; autoplay ${auto}; tick ${at}; reach.ts served as on 0743e0b4 ${served} times so far`);
    for (const target of ticks) {
      while (at < target) {
        const n = Math.min(2000, target - at);
        at = await page.evaluate((n) => { window.vrPoker.step(n); return window.vrPoker.state().tick; }, n);
      }
      const st = await page.evaluate(() => { const w = window.vrPoker.state(); const v = w.men.Vince; return { tick: w.tick, over: w.game.over, action: v.action, since: v.actionSince, cut: !!v.cut }; });
      const dataUrl = await page.evaluate(() => window.vrPoker.still("eyes"));
      const png = Buffer.from(dataUrl.split(",")[1], "base64");
      const file = `${OUT}/seat.${tree.label}.${tier}.t${target}.png`;
      writeFileSync(file, png);
      // The proof of the swap: a still of B7205 from the seat on the same tick, made on a checkout of that tree, if one is held.
      const heldName = `${S}/b7205/still.${tree.label === "de06a74e" ? "186b70d5" : tree.label}.${tier}.t${target}.png`;
      const held = existsSync(heldName) ? (sha(readFileSync(heldName)) === sha(png) ? "the same bytes as the still of B7205" : "NOT the bytes of the still of B7205") : "no still of B7205 on this tick";
      console.log(`SEAT2 still | ${tree.label} ${tier} | asked tick ${target}, the page's tick ${st.tick}, over ${st.over} | Vince: ${st.action} since ${st.since}${st.cut ? ", a cut" : ""} | ${file}, ${(png.length / 1e6).toFixed(2)} MB, sha256 ${sha(png).slice(0, 16)} | ${held} | at ${sec()} s`);
    }
    await page.goto("about:blank");
    await server.close();
  }
  if (served < 1) { code = 2; console.log("SEAT2 THE SWAP DID NOT TAKE: reach.ts was never served as on 0743e0b4; the second row is not that tree."); }
} catch (e) { code = 1; console.log(`SEAT2 RUN ERROR ${String(e.message).slice(0, 600)}`); }
for (const l of consoleLines.filter((l) => /^(error|pageerror|warning)/.test(l)).slice(0, 25)) console.log(`  page ${l.slice(0, 300)}`);
for (const l of bad.slice(0, 12)) console.log(`  not found ${l}`);
console.log(`SEAT2 END ${sec()} s, exit ${code}`);
await close().catch(() => {});
process.exit(code);
