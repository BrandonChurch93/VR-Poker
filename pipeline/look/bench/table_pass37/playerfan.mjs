#!/usr/bin/env node
// The player's own fan held up to look, from his eyes (the lead's B1235 (2), Dec 5, 2026: "draw it from the
// eyes beside H5 on both tiers").
//   node pipeline/look/bench/table_pass37/playerfan.mjs --name NAME [--repo DIR] [--tier rough|film]
//        [--seed 1987] [--still 30] [--times 3]
// The preset hand.whole (one whole hand, played by the made-up player's hands) is started at the seed and
// stepped with nothing drawn to the first tick on which one of the player's hands holds his fan of five cards
// and no card of it has moved 0.1 mm in the --still ticks before (read from the world: `hands.<side>.holds`,
// each card's `where` and `p`). Then the same preset is started again, stepped to that tick and drawn twice:
// from the player's eyes as the page draws them (the view "eyes"), and from the same place aimed at the middle
// of the five cards at --times the size. Two PNGs into out/work/table_pass37/ and a JSON of what was read: the
// tick, the hand, each card's place and turn, and the angle the fan opens (between the first card's long edge
// and the last's). No text is drawn in any picture.
// --repo: the clone to draw (left out, the one this file lies in), so that the same file draws another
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
const seed = Number(flag("seed", "1987"));
const still = Number(flag("still", "30"));
const times = Number(flag("times", "3"));
const format = tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const outDir = join(repo, "out", "work", "table_pass37");
mkdirSync(outDir, { recursive: true });
const git = (...a) => execFileSync("git", a, { cwd: repo, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const parents = () => git("rev-list", "--parents", "-n", "1", "HEAD").split(" ").slice(1);
const PRESET = "hand.whole";
const FOV = 70;
const fov = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / times) * 180) / Math.PI;
const turn = (q, v) => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const degBetween = (a, b) => {
  const u = turn(a, [0, 0, 1]), v = turn(b, [0, 0, 1]);
  return (Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) * 180) / Math.PI;
};

const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed, query: { preset: PRESET } });
let code = 0;
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  const start = async () => {
    await page.evaluate(({ seed, preset }) => void window.vrPoker.reset(seed, preset), { seed, preset: PRESET });
    await page.evaluate(() => window.vrPoker.ready);
  };
  // First pass, nothing drawn: the first tick on which the fan of five has been held still.
  await start();
  let found = null;
  for (let chunk = 0; chunk < 40 && !found; chunk++) {
    found = await page.evaluate((still) => {
      const read = () => {
        const w = window.vrPoker.state();
        const side = w.hands.left.holds === "fan.You" ? "left" : w.hands.right.holds === "fan.You" ? "right" : null;
        const cards = w.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && t.data.spot === "fan" && t.where === "hand").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
        return { w, side, cards };
      };
      let was = null;
      let stood = 0;
      for (let i = 0; i < 500; i++) {
        window.vrPoker.step(1);
        const { w, side, cards } = read();
        if (!side || cards.length !== 5) { was = null; stood = 0; continue; }
        const now = cards.map((t) => [t.p[0], t.p[1], t.p[2]]);
        const moved = was && was.length === 5 ? Math.max(...now.map((p, k) => Math.hypot(p[0] - was[k][0], p[1] - was[k][1], p[2] - was[k][2]))) : Infinity;
        stood = moved < 1e-4 ? stood + 1 : 0;
        was = now;
        if (stood >= still) return { tick: w.tick, side, head: w.hands.head, cards: cards.map((t) => ({ id: t.id, slot: Number(t.data.slot), p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]] })) };
      }
      return null;
    }, still);
  }
  if (!found) throw new Error(`the player's fan of five was never held still for ${still} ticks in ${PRESET}, seed ${seed}`);
  const aim = [0, 0, 0];
  for (const c of found.cards) for (let k = 0; k < 3; k++) aim[k] += c.p[k] / found.cards.length;
  const opens = degBetween(found.cards[0].q, found.cards[4].q);
  const each = [1, 2, 3, 4].map((i) => degBetween(found.cards[i - 1].q, found.cards[i].q));
  // Second pass: the same preset again, drawn at that tick alone.
  await start();
  const startTick = await page.evaluate(() => window.vrPoker.state().tick);
  await page.evaluate((n) => void window.vrPoker.step(n), found.tick - startTick);
  const at = await page.evaluate(() => {
    const w = window.vrPoker.state();
    return { tick: w.tick, head: w.hands.head, cards: w.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && t.data.spot === "fan" && t.where === "hand").sort((a, b) => Number(a.data.slot) - Number(b.data.slot)).map((t) => [t.p[0], t.p[1], t.p[2]]) };
  });
  if (at.tick !== found.tick) throw new Error(`the second pass is at tick ${at.tick}, not ${found.tick}`);
  const off = Math.max(...at.cards.map((p, k) => Math.hypot(p[0] - found.cards[k].p[0], p[1] - found.cards[k].p[1], p[2] - found.cards[k].p[2])));
  if (at.cards.length !== 5 || off > 1e-9) throw new Error(`the second pass's cards are not the first's (${at.cards.length} cards, ${off} m off)`);
  const files = [];
  const shots = [
    { shot: "eyes", camera: null, what: "The player's fan of five held up to look, from his eyes as the page draws them" },
    { shot: "near", camera: { place: at.head.p, aim, fov }, what: `The player's fan of five held up to look, from his eyes' place aimed at the cards' middle, at ${times} times` },
  ];
  for (const s of shots) {
    await page.evaluate((c) => void (c ? window.vrPoker.setCamera(c.place, c.aim, c.fov) : window.vrPoker.setCamera(null)), s.camera);
    const dataUrl = await page.evaluate(() => window.vrPoker.still("eyes"));
    const out = join(outDir, `${name}_${s.shot}_${tier}.png`);
    writeFileSync(out, pngOf(dataUrl));
    writeRecord(out, { commit: fullCommit(), parents: parents(), what: s.what, tier, samples: info.samples, format, seed, preset: PRESET, tick: found.tick, hand: found.side, head: at.head, camera: s.camera ?? "the view eyes", fanOpensDegrees: opens, eachCardOnDegrees: each, cards: found.cards, renderer: info.renderer });
    files.push(relative(repo, out));
    console.log(`${relative(repo, out)}  tick ${found.tick}  ${found.side} hand  opens ${opens.toFixed(2)} degrees`);
  }
  writeFileSync(join(outDir, `${name}_${tier}.fan.json`), JSON.stringify({ commit: fullCommit(), parents: parents(), seed, tier, preset: PRESET, tick: found.tick, hand: found.side, head: at.head, aim, fov, fanOpensDegrees: opens, eachCardOnDegrees: each, cards: found.cards, files }, null, 2) + "\n");
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`playerfan.mjs failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
