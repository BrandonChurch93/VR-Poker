#!/usr/bin/env node
// npm run look -- --part <id> [--unit <unit>] [--round <n>] [--view <view>] [--tier rough|preview]
// A look is a low-tier still an agent draws to see what it is tuning. It is never a judged view
// (kit/05-ARCHITECTURE.md, The helper commands). Each look adds a row to out/work/looks.csv. Past
// work.tuningLooksPerPartPerRound looks of one part in one round it draws nothing and says so.
import { writeFileSync, appendFileSync, existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { createServer as netServer } from "node:net";
import { createServer } from "vite";
import { launch } from "./lib/browser.mjs";
import { root, config, workDir, mountainTime, commit, dirty, agentName } from "./lib/paths.mjs";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
const cfg = config();
const part = flag("part");
if (!part) {
  console.error("Usage: npm run look -- --part <id> [--unit <unit>] [--round <n>] [--view <view>] [--tier rough|preview]");
  process.exit(2);
}
const unitNames = Object.keys(cfg.units);
const unit = flag("unit", unitNames.find((u) => part === u || part.startsWith(u + ".")) ?? "none");
const round = flag("round", "0");
const tier = flag("tier", "rough");
if (!["rough", "preview"].includes(tier)) {
  console.error(`A look is a low-tier still: --tier is rough or preview, not ${tier}. Judged stills are made by npm run still.`);
  process.exit(2);
}
const fixedViews = { sal: "sal.seat", room: "room.v1", table: "table.top", hands: "hands.seat", vince: "vince.seat", donnie: "donnie.seat", shop: "shop.things" };
const view = flag("view", fixedViews[unit] ?? "room.v1");
const width = Number(flag("width", cfg.formats.preview.width));
const height = Number(flag("height", cfg.formats.preview.height));

const logPath = join(workDir(), "looks.csv");
const header = "time,agent,part,unit,round,commit,tier,file\n";
if (!existsSync(logPath)) writeFileSync(logPath, header);
const rows = readFileSync(logPath, "utf8").trim().split("\n").slice(1).map((l) => l.split(","));
const used = rows.filter((r) => r[2] === part && r[4] === String(round)).length;
const cap = cfg.work.tuningLooksPerPartPerRound;
if (used >= cap) {
  console.log(`No look drawn: part ${part} has had ${used} of ${cap} looks in round ${round}. It goes to this round's review as it stands (kit/03-METHOD.md).`);
  process.exit(3);
}

const freePort = () =>
  new Promise((resolve, reject) => {
    const s = netServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

const port = await freePort();
const server = await createServer({ root, logLevel: "error", clearScreen: false, server: { host: "127.0.0.1", port, strictPort: true } });
await server.listen();
let exitCode = 0;
const { browser, page, consoleLines } = await launch({ width, height });
try {
  await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=${tier}&w=${width}&h=${height}`, { waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 120000 });
  await page.evaluate(() => window.vrPoker.ready);
  const started = process.hrtime.bigint();
  const dataUrl = await page.evaluate((v) => window.vrPoker.still(v), view);
  const seconds = Number(process.hrtime.bigint() - started) / 1e9;
  const info = await page.evaluate(() => window.vrPoker.info());
  const n = String(used + 1).padStart(2, "0");
  const safe = part.replace(/[^a-zA-Z0-9._-]/g, "_");
  const dir = workDir("looks");
  const file = join(dir, `look.${safe}.r${round}.${n}.${view}.${tier}.png`);
  writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  const rel = relative(root, file);
  const sha = commit() + (dirty() ? "+changes" : "");
  appendFileSync(logPath, [mountainTime().replace(/,/g, ""), agentName(), part, unit, round, sha, tier, rel].join(",") + "\n");
  console.log(`Look ${used + 1} of ${cap} for part ${part} (unit ${unit}, round ${round}): ${rel}`);
  console.log(`View ${view}, tier ${tier}, ${width}x${height}, drawn in ${seconds.toFixed(2)} s by ${info.renderer}. Stand-ins on this page: ${info.standIns.join(", ") || "none"}.`);
} catch (e) {
  exitCode = 1;
  console.error(`Look failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await browser.close();
  await server.close();
}
process.exit(exitCode);
