// The hands builder: eight whole frames of each of two world takes, drawn from an eye over the felt (the free
// camera of capture), rough tier; PNGs into /tmp/wp/fo3/fr/<name>. A page fed two takes from /tmp: a read.
//   node /tmp/wp/fo3/strip2.mjs <name> <takeA.json> <holdTickA> <takeB.json> <holdTickB> [test]
// Frames of a row: round(i * last / 7), i = 0..7, last = ceil(holdTick / 2) + 3 (30 frames a second, 60 ticks).
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { openPage, pngOf, record } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
const [name, takeA, holdA, takeB, holdB, test] = process.argv.slice(2);
const out = `/tmp/wp/fo3/fr/${name}`;
mkdirSync(out, { recursive: true });
const EYE = { place: [0.075, 1.54, 0.53], aim: [0.075, 0.74, 0.28], fieldOfView: 28 };
const framesOf = (hold) => { const last = Math.ceil(Number(hold) / 2) + 3; return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => Math.round((i * last) / 7)); };
const rows = [{ name: "a", take: takeA, frames: framesOf(holdA) }, { name: "b", take: takeB, frames: framesOf(holdB) }];
if (test) for (const r of rows) r.frames = [r.frames[0], r.frames[7]];
const free = () => Number(execFileSync("df", ["-m", "/home/user"], { encoding: "utf8" }).trim().split("\n").pop().split(/\s+/)[3]);
if (free() < 5000) throw new Error(`free ${free()} MB: nothing drawn under 5,000 MB`);
const { page, close } = await openPage({ width: 1280, height: 720, tier: "rough", seed: 1987, query: { preset: "night.later" } });
let least = free();
const said = [];
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  await page.evaluate((e) => window.vrPoker.setCamera(e.place, e.aim, e.fieldOfView), EYE);
  // The game's caption carries a man's drawn face: the page's own switch turns captions off for these frames.
  const captions = await page.evaluate(() => window.vrPoker.setCaptions(false));
  for (const r of rows) {
    const text = readFileSync(r.take, "utf8");
    await page.evaluate(async (t) => { await window.vrPoker.loadTake(t); }, text);
    for (const f of r.frames) {
      const url = await page.evaluate(({ f }) => window.vrPoker.still("eyes", f), { f });
      writeFileSync(`${out}/${r.name}.${String(f).padStart(3, "0")}.png`, pngOf(url));
      least = Math.min(least, free());
    }
    said.push({ row: r.name, take: r.take, frames: r.frames });
  }
  writeFileSync(`${out}/made.json`, JSON.stringify({ ...record({ what: "frames of two world takes fed from /tmp: a read", view: "free camera", eye: EYE, captions, tier: "rough", samples: info.samples, width: 1280, height: 720, rows: said, leastFreeMb: least }) }, null, 2));
  console.log(`drawn; least free ${least} MB; samples ${info.samples}`);
} finally { await close(); }
