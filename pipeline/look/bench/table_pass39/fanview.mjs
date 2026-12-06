#!/usr/bin/env node
// THE PLAYER'S OWN FAN HELD UP TO LOOK, FROM THE CAMERA OF THE HANDS' BENCH VIEW "fan", AS THE PAGE DRAWS IT
// (the lead's B1306 (4), Dec 5, 2026: a card's edge that reads against the white face of the card behind;
// "the hands' reader finds 5 of 5 edges on the bench's fan view on both tiers").
//   node pipeline/look/bench/table_pass39/fanview.mjs --name NAME [--repo DIR] [--tier rough|film]
//        [--seed 1987] [--still 30] [--times 3]
// WHY NOT THE BENCH'S OWN PICTURE: the hands' run_views.ts draws the fan of its view "fan" as five shapes of its
// own, each a copy of the table's card with the table's program taken off (`m.onBeforeCompile = () => {}`), so
// nothing the table's own draw does to a held card is in that picture. Here the cards are the game's own, held
// by the game's own hand and drawn by the table's draw: the preset hand.whole (one whole hand, played by the
// made-up player's hands) is started at the seed and stepped with nothing drawn to the first tick on which one
// of the player's hands holds his fan of five cards and no card of it has moved 0.1 mm in the --still ticks
// before. Then the same preset is started again, stepped to that tick and drawn at 2720x1530 on either tier
// (the bench's size): from the bench's camera (place 0, 1.2, 0.9, aim 0, 0.86, 0.05, 70 degrees: run_views.ts
// SEAT_CAM), and from the same place aimed at the middle of the five cards at --times the size.
// Beside the pictures a JSON of what was read: the tick, the hand, each card's place and turn, and for each
// card the ends of its two long edges in the first picture (a plain pinhole, the camera has no roll), with
// which of the two lies on the face of the card behind it. Those ends are the rough edges handed to the hands'
// reader (pipeline/look/bench/hands_tools/fan_measure.py --edges), which finds each edge again from the
// picture's own steps of brightness. No text is drawn in any picture.
// --repo: the clone to draw (left out, the one this file lies in).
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
const format = { width: 2720, height: 1530, name: "2720x1530" };
/** The hands' bench view "fan" (pipeline/look/bench/hands_tools/run_views.ts, SEAT_CAM). */
const BENCH = { place: [0, 1.2, 0.9], aim: [0, 0.86, 0.05], fov: 70 };
/** A card's half width and half length, metres (the model's: src/scenes/table/kinds.ts). */
const HALF_WIDE = 0.03175, HALF_LONG = 0.0445;
const outDir = join(repo, "out", "work", "table_pass39");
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
  // Where a point of the room is in the bench's picture, pixels (x right, y down): a plain pinhole, no roll.
  const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const unit = (u) => { const l = Math.hypot(u[0], u[1], u[2]); return [u[0] / l, u[1] / l, u[2] / l]; };
  const ahead = unit(sub(BENCH.aim, BENCH.place)), right = unit(cross(ahead, [0, 1, 0])), up = cross(right, ahead);
  const inPicture = (p) => {
    const d = sub(p, BENCH.place), k = format.height / 2 / Math.tan((BENCH.fov * Math.PI) / 360) / dot(d, ahead);
    return [Number((format.width / 2 + dot(d, right) * k).toFixed(1)), Number((format.height / 2 - dot(d, up) * k).toFixed(1))];
  };
  const inRoom = (c, v) => { const r = turn(c.q, v); return [c.p[0] + r[0], c.p[1] + r[1], c.p[2] + r[2]]; };
  const inCard = (c, p) => turn([-c.q[0], -c.q[1], -c.q[2], c.q[3]], sub(p, c.p));
  // Each card's two long edges, from its top end (its own -z) to its lower end, and which lies on the card behind.
  // The cards are named back card first: the one no other card's face side is turned to.
  const faceWay = (c) => turn(c.q, [0, 1, 0]);
  const backFirst = dot(sub(found.cards[4].p, found.cards[0].p), faceWay(found.cards[0])) > 0 ? found.cards : [...found.cards].reverse();
  const edges = backFirst.map((c, i) => {
    const one = (x) => {
      const middle = inRoom(c, [x, 0, 0]);
      const behind = i > 0 ? inCard(backFirst[i - 1], middle) : null;
      return { x, top: inPicture(inRoom(c, [x, 0, -HALF_LONG])), low: inPicture(inRoom(c, [x, 0, HALF_LONG])), onTheCardBehind: !!behind && Math.abs(behind[0]) < HALF_WIDE && Math.abs(behind[2]) < HALF_LONG };
    };
    const both = [one(-HALF_WIDE), one(HALF_WIDE)];
    // The edge the reader is handed: the one on the card behind; for the back card, the one no other card covers
    // (the one farther from the second card's middle).
    let read = both.find((e) => e.onTheCardBehind) ?? null;
    if (i === 0) {
      const next = inCard(c, backFirst[1].p)[0];
      read = both[next > 0 ? 0 : 1];
    }
    return { card: i + 1, id: c.id, slot: c.slot, edges: both, read };
  });
  const files = [];
  const shots = [
    { shot: "bench", camera: BENCH, what: "The player's fan of five held up to look, from the camera of the hands' bench view fan" },
    { shot: "near", camera: { place: BENCH.place, aim, fov }, what: `The player's fan of five held up to look, from the same place aimed at the cards' middle, at ${times} times` },
  ];
  for (const s of shots) {
    await page.evaluate((c) => void window.vrPoker.setCamera(c.place, c.aim, c.fov), s.camera);
    const dataUrl = await page.evaluate(() => window.vrPoker.still("eyes"));
    const stats = await page.evaluate(() => window.vrPoker.stats());
    const out = join(outDir, `${name}_${s.shot}_${tier}.png`);
    writeFileSync(out, pngOf(dataUrl));
    writeRecord(out, { commit: fullCommit(), parents: parents(), what: s.what, tier, samples: info.samples, format, seed, preset: PRESET, tick: found.tick, hand: found.side, head: at.head, camera: s.camera, draws: stats?.perSample?.calls ?? null, triangles: stats?.perSample?.triangles ?? null, fanOpensDegrees: opens, eachCardOnDegrees: each, cards: found.cards, renderer: info.renderer });
    files.push(relative(repo, out));
    console.log(`${relative(repo, out)}  tick ${found.tick}  ${found.side} hand  opens ${opens.toFixed(2)} degrees  ${stats?.perSample?.calls ?? "?"} draws`);
  }
  writeFileSync(join(outDir, `${name}_${tier}.fan.json`), JSON.stringify({ commit: fullCommit(), parents: parents(), seed, tier, preset: PRESET, tick: found.tick, hand: found.side, head: at.head, bench: BENCH, aim, fov, fanOpensDegrees: opens, eachCardOnDegrees: each, cards: found.cards, edgesInTheBenchPicture: edges, files }, null, 2) + "\n");
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`playerfan.mjs failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
