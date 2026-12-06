#!/usr/bin/env node
// A man's cards turned face up where they lie in his row, from the seat, one picture a tick (the lead's
// B1066 (1) and B1193 (1), Dec 5, 2026).
//   node pipeline/look/bench/table_pass36/showturn.mjs --name NAME [--man Donnie] [--repo DIR]
//        [--tier rough|film] [--seed 5] [--before 1] [--ticks 9] [--times 3]
// --man: the first such turn of that man's cards in the night (left out, the night's first of any man).
// The night of the preset night.first is started at the seed with the made-up player playing the player's
// moves and stepped with nothing drawn to the first tick on which a card that lay face down in a man's row,
// on no way and no path, is face up in the same row (read from the world: `data.faceUp`, `data.spot`,
// `data.fanUp`, `data.path`). Then the same night is started again, stepped to --before ticks before that tick,
// and drawn at that tick and the --ticks after it, from the seat's eye place at --times the seat view's size,
// aimed at the middle of those cards. One PNG a tick into out/work/table_pass36/, and a JSON of what was read.
// No text is drawn in any picture.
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
const seed = Number(flag("seed", "5"));
const before = Number(flag("before", "1"));
const ticks = Number(flag("ticks", "9"));
const times = Number(flag("times", "3"));
const format = tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const outDir = join(repo, "out", "work", "table_pass36");
const man = flag("man", "");
// The commit drawn; for a merge (a scratch merge with the heads' branch), its parents too.
const parents = () => git("rev-list", "--parents", "-n", "1", "HEAD").split(" ").slice(1);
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
  const start = async () => {
    await page.evaluate(({ seed, preset }) => void window.vrPoker.reset(seed, preset), { seed, preset: PRESET });
    await page.evaluate(() => window.vrPoker.ready);
    if (!(await page.evaluate(() => window.vrPoker.setAutoplay(true)))) throw new Error("the made-up player could not be set to play");
  };
  // First pass, nothing drawn: the first tick of the night on which cards are turned face up where they lie.
  await start();
  let found = null;
  for (let chunk = 0; chunk < 400 && !found; chunk++) {
    found = await page.evaluate((only) => {
      const men = only ? [only] : ["Sal", "Vince", "Donnie"];
      const lies = (t) => t.kind === "card" && men.includes(String(t.data.seat)) && t.data.spot === "row" && !t.data.path && t.where !== "away" && t.heldBy === null;
      const down = () => new Set(window.vrPoker.state().things.list.filter((t) => lies(t) && t.data.faceUp !== true && typeof t.data.fanUp !== "number").map((t) => t.id));
      let was = down();
      for (let i = 0; i < 1000; i++) {
        window.vrPoker.step(1);
        const w = window.vrPoker.state();
        if (w.game && w.game.over) return { over: true, tick: w.tick };
        const up = w.things.list.filter((t) => was.has(t.id) && lies(t) && t.data.faceUp === true && !(typeof t.data.fanUp === "number" && t.data.fanUp > 0));
        if (up.length > 0) return { tick: w.tick, man: up[0].data.seat, ids: up.map((t) => t.id), p: up.map((t) => [t.p[0], t.p[1], t.p[2]]) };
        was = down();
      }
      return null;
    }, man);
  }
  if (!found || found.over) throw new Error(`no card was turned face up where it lay in ${man ? `${man}'s` : "a man's"} row in the night of seed ${seed}${found ? ` (over at tick ${found.tick})` : ""}`);
  const aim = [0, 0, 0];
  for (const p of found.p) for (let k = 0; k < 3; k++) aim[k] += p[k] / found.p.length;
  const camera = { place: EYE, aim, fov };
  // Second pass: the same night again, drawn at those ticks alone.
  await start();
  await page.evaluate((n) => void window.vrPoker.step(n), found.tick - before);
  await page.evaluate(({ place, aim, fov }) => void window.vrPoker.setCamera(place, aim, fov), camera);
  const files = [];
  for (let i = 0; i <= before + ticks; i++) {
    const now = await page.evaluate((ids) => {
      const w = window.vrPoker.state();
      return { tick: w.tick, cards: w.things.list.filter((t) => ids.includes(t.id)).map((t) => ({ id: t.id, spot: t.data.spot, faceUp: t.data.faceUp === true, showUp: typeof t.data.showUp === "number" ? t.data.showUp : null })) };
    }, found.ids);
    if (now.tick !== found.tick - before + i) throw new Error(`the second pass is at tick ${now.tick}, not ${found.tick - before + i}`);
    const dataUrl = await page.evaluate(() => window.vrPoker.still("room.v1"));
    const out = join(outDir, `${name}_tick${now.tick}_${tier}.png`);
    writeFileSync(out, pngOf(dataUrl));
    writeRecord(out, { commit: fullCommit(), parents: parents(), what: `${found.man}'s cards turned face up where they lie in his row, from the seat at ${times} times`, tier, samples: info.samples, format, seed, preset: PRESET, tick: now.tick, camera, cards: now.cards });
    files.push(relative(repo, out));
    console.log(`${relative(repo, out)}  tick ${now.tick}  face up ${now.cards.map((c) => (c.faceUp ? 1 : 0)).join("")}  showUp ${now.cards.map((c) => (c.showUp === null ? "-" : c.showUp)).join(" ")}`);
    await page.evaluate(() => void window.vrPoker.step(1));
  }
  writeFileSync(join(outDir, `${name}_${tier}.ticks.json`), JSON.stringify({ commit: fullCommit(), man: found.man, seed, tier, preset: PRESET, turnedAt: found.tick, ids: found.ids, camera, files }, null, 2) + "\n");
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`showturn.mjs failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
