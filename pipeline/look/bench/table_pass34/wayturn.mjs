#!/usr/bin/env node
// A man's cards on their way between his row and his hand, from the seat, one picture a tick (the lead's
// B1066 (2c), Dec 5, 2026).
//   node pipeline/look/bench/table_pass34/wayturn.mjs --name NAME [--repo DIR] [--tier rough|film] [--seed 2]
//        [--man Sal] [--from 4600] [--ticks 6] [--times 3]
// The night of the preset night.first is started at the seed with the made-up player playing the player's
// moves, and stepped to --from; from there the first way
// of the man's cards from row to hand is found in the world (`data.fanUp` of his cards a number), and the last
// --ticks ticks on which a card of his is on that way are drawn, with the tick after them (the cards in the
// hand), from the seat's eye place at --times the seat view's size, aimed half way between where his cards
// lie at the first of those ticks and where they stand at the last. One PNG a tick into out/work/table_pass34/,
// and a JSON of what was read from the world at each. No text is drawn in any picture.
// --repo: the clone to draw (left out, the one this file lies in), so that the same file draws an older
// commit from outside its tree.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i < 0 || i + 1 >= argv.length ? fallback : argv[i + 1];
};
const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(flag("repo", join(here, "..", "..", "..", "..")));
const { openPage, pngOf, writeRecord } = await import(pathToFileURL(join(repo, "tools", "lib", "page.mjs")).href);
const name = flag("name");
if (!name) throw new Error("Give --name, the first part of the pictures' file names.");
const tier = flag("tier", "rough");
const seed = Number(flag("seed", "2"));
const man = flag("man", "Sal");
const from = Number(flag("from", "4600"));
const ticks = Number(flag("ticks", "6"));
const times = Number(flag("times", "3"));
const format = tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const outDir = join(repo, "out", "work", "table_pass34");
mkdirSync(outDir, { recursive: true });
const git = (...a) => execFileSync("git", a, { cwd: repo, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const PRESET = "night.first";
const EYE = [0, 1.2, 0.9];
const FOV = 70;
const fov = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / times) * 180) / Math.PI;

const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed, query: { preset: PRESET } });
let code = 0;
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  // His cards as the world has them now.
  const read = () =>
    page.evaluate((man) => {
      const w = window.vrPoker.state();
      const cards = w.things.list
        .filter((t) => t.kind === "card" && t.data.seat === man && (t.data.spot === "fan" || t.data.spot === "row") && !t.data.path && t.where !== "away")
        .map((t) => ({ id: t.id, spot: t.data.spot, faceUp: t.data.faceUp === true, fanUp: typeof t.data.fanUp === "number" ? t.data.fanUp : null, p: [t.p[0], t.p[1], t.p[2]] }));
      return { tick: w.tick, action: w.men[man].action, cards };
    }, man);
  const start = async () => {
    await page.evaluate(({ seed, preset }) => void window.vrPoker.reset(seed, preset), { seed, preset: PRESET });
    await page.evaluate(() => window.vrPoker.ready);
    // The made-up player plays the player's moves, as in the whole nights of the tests: without him the night waits for the ante.
    if (!(await page.evaluate(() => window.vrPoker.setAutoplay(true)))) throw new Error("the made-up player could not be set to play");
    await page.evaluate((n) => void window.vrPoker.step(n), from);
  };
  // First pass, nothing drawn: the ticks of the first way up after --from.
  await start();
  const way = [];
  let after = null;
  for (let i = 0; i < 4000; i++) {
    const now = await read();
    const up = now.cards.some((c) => c.spot === "fan" && c.fanUp !== null);
    if (up) way.push(now);
    else if (way.length > 0) {
      after = now;
      break;
    }
    await page.evaluate(() => void window.vrPoker.step(1));
  }
  if (way.length === 0 || !after) throw new Error(`no way of ${man}'s cards from row to hand was found in 4000 ticks after tick ${from}`);
  const shown = [...way.slice(-ticks), after];
  const middle = (r) => {
    const m = [0, 0, 0];
    for (const c of r.cards) for (let k = 0; k < 3; k++) m[k] += c.p[k] / r.cards.length;
    return m;
  };
  const a = middle(shown[0]);
  const b = middle(after);
  const aim = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const camera = { place: EYE, aim, fov };
  // Second pass: the same night again, drawn at those ticks alone.
  await start();
  await page.evaluate((n) => void window.vrPoker.step(n), shown[0].tick - from);
  await page.evaluate(({ place, aim, fov }) => void window.vrPoker.setCamera(place, aim, fov), camera);
  const files = [];
  for (const want of shown) {
    const now = await read();
    if (now.tick !== want.tick) throw new Error(`the second pass is at tick ${now.tick}, not ${want.tick}`);
    const same = JSON.stringify(now.cards) === JSON.stringify(want.cards);
    const dataUrl = await page.evaluate(() => window.vrPoker.still("room.v1"));
    const out = join(outDir, `${name}_tick${now.tick}_${tier}.png`);
    writeFileSync(out, pngOf(dataUrl));
    writeRecord(out, { commit: fullCommit(), what: `${man}'s cards on their way from his row to his hand, from the seat at ${times} times`, tier, samples: info.samples, format, seed, preset: PRESET, tick: now.tick, action: now.action, camera, times, cards: now.cards, sameAsFirstPass: same, renderer: info.renderer });
    files.push(relative(repo, out));
    console.log(`${relative(repo, out)}  tick ${now.tick}  ${now.action}  fanUp ${now.cards.map((c) => (c.fanUp === null ? "-" : c.fanUp.toFixed(2))).join(" ")}  same as first pass ${same}`);
    await page.evaluate(() => void window.vrPoker.step(1));
  }
  writeFileSync(join(outDir, `${name}_${tier}.ticks.json`), JSON.stringify({ commit: fullCommit(), man, seed, tier, preset: PRESET, wayTicks: way.map((w) => w.tick), shown: shown.map((s) => s.tick), camera, files }, null, 2) + "\n");
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`wayturn.mjs failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
