#!/usr/bin/env node
// Proof stills of the house card under the player's hands (src/shop/cardhands.ts, src/shop/touch.ts). Each play
// is a take of its own preset in the game's page (`shop.card.in-hand`, `shop.card.where-it-lies`): the hands
// are scripted poses, the script gives no press, and the shop reads every tap from the fingertips. A frame is
// drawn from the player's eyes at each change of the card (taken up, a tag, a tile, Buy, Back, laid down), one
// through the seat's own lens and one through a narrow lens aimed at the card.
//
//   node pipeline/look/bench/shop_tools/cardhands.mjs --out /tmp/shop_passNN --tier film|rough [--plays in-hand,where-it-lies] [--allow-changes]
//
// --out must be outside the repo (kit/addenda/015). Each picture gets a .record.json that names the full
// commit; with anything changed or untracked in the tree the tool stops unless --allow-changes is given.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { openPage, pngOf, now, seconds, record } from "../../../../tools/lib/page.mjs";
import { root, config, git } from "../../../../tools/lib/paths.mjs";

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : fallback;
};
const tier = flag("tier", "rough");
const cfg = config();
const FORMAT = tier === "film" ? cfg.formats.seatStill : cfg.formats.preview;
const WIDTH = Number(flag("width", FORMAT.width));
const HEIGHT = Number(flag("height", FORMAT.height));
if (!flag("out", "")) throw new Error("--out <folder outside the repo> is needed.");
const outDir = resolve(flag("out", ""));
if (!relative(root, outDir).startsWith("..")) throw new Error(`--out must be outside the repo (kit/addenda/015): ${outDir}`);
mkdirSync(outDir, { recursive: true });

const fullCommit = git("rev-parse", "HEAD");
const changes = git("status", "--porcelain").split("\n").filter((l) => l.trim().length > 0);
if (changes.length > 0 && !argv.includes("--allow-changes")) {
  console.error(`The tree has ${changes.length} changed or untracked file(s); a proof is drawn from a clean commit. First: ${changes[0]}`);
  process.exit(2);
}

const plays = flag("plays", "in-hand,where-it-lies").split(",").filter((p) => ["in-hand", "where-it-lies"].includes(p));
// --lens eyes|read|both: which of the two lenses. --whats a,b: only these changes of the card (taken-up, in-the-fingers, opened, tag, tile, buy, back, laid-down, shut).
const lens = flag("lens", "both");
const whats = flag("whats", "").split(",").filter((w) => w.length > 0);
const SEED = Number(flag("seed", cfg.seed));
const HZ = cfg.clock.tickHz;
const TICKS_PER_FRAME = HZ / cfg.clock.captureFps;
const EYES = [0, cfg.seat.eyeHeightM, cfg.seat.tableDiameterM / 2 + 0.3];

const written = [];
const errors = [];
const rows = [];
const tLoad = now();
const o = await openPage({ width: WIDTH, height: HEIGHT, tier, seed: SEED, query: { preset: "night.later" } });
const loadSeconds = +seconds(tLoad).toFixed(2);
const { page } = o;
const save = (name, dataUrl, extra) => {
  const file = join(outDir, name);
  writeFileSync(file, pngOf(dataUrl));
  writeFileSync(file + ".record.json", JSON.stringify({ ...record(), commit: fullCommit, changes: changes.length, ...(changes.length ? { notAProof: "drawn with changes in the tree (--allow-changes)" } : {}), tier, format: { width: WIDTH, height: HEIGHT }, seed: SEED, ...extra }, null, 2) + "\n");
  written.push(name);
  console.log(`[${tier}] ${name}  ${extra.drawSeconds}s`);
};
try {
  if (!(await page.evaluate(() => Boolean(window.vrPokerShop)))) throw new Error("window.vrPokerShop is not there: the shop's scene was not built.");
  for (const play of plays) {
    const preset = `shop.card.${play}`;
    const made = await page.evaluate(async ({ preset, seed }) => {
      const t = await window.vrPoker.makeTake({ preset, seed });
      await window.vrPoker.loadTake(t.text);
      return t;
    }, { preset, seed: SEED });
    const take = JSON.parse(made.text);
    if ((take.script ?? []).length) errors.push(`${play}: the take has a script of its own (${take.script.length} rows); the play is by hands alone`);
    // The card's changes, read from the take's own shop and things slices.
    const sliceAt = (name, t) => {
      let last = take.slices[name][0][1];
      for (const [at, slice] of take.slices[name]) {
        if (at > t) break;
        last = slice;
      }
      return last;
    };
    const cardOf = (t) => sliceAt("things", t).list.find((x) => x.kind === "house_card");
    const faceOf = (t) => {
      const s = sliceAt("shop", t);
      return { open: s.cardOpen, view: s.card.view, category: s.card.category, selected: s.card.selected, dollars: s.card.dollars, heldBy: cardOf(t)?.heldBy ?? null };
    };
    const changesOfTheCard = [];
    let before = faceOf(0);
    for (let t = 1; t < made.ticks; t++) {
      const f = faceOf(t);
      const what = f.heldBy !== before.heldBy ? (f.heldBy ? "taken-up" : "laid-down") : f.open !== before.open ? (f.open ? "opened" : "shut") : f.category !== before.category ? "tag" : f.view !== before.view ? (f.view === "detail" ? "tile" : "back") : f.dollars !== before.dollars ? "buy" : null;
      if (what) changesOfTheCard.push({ tick: t, what, face: f });
      before = f;
    }
    // One frame for each change: two ticks after it, with the finger still on the face (for the card taken up
    // or laid down: one second after, when the hand has come to rest). And one frame in the middle of the take-up.
    const shots = changesOfTheCard.map((c, i) => ({ ...c, at: c.what === "taken-up" || c.what === "laid-down" ? c.tick + HZ * (c.what === "taken-up" ? 2 : 1) : c.tick + 2, n: i + 1 }));
    const up = changesOfTheCard.find((c) => c.what === "taken-up");
    if (up) shots.push({ tick: up.tick, what: "in-the-fingers", face: up.face, at: up.tick + Math.round(0.35 * HZ), n: 0 });
    shots.sort((a, b) => a.at - b.at);
    for (const shot of shots) {
      if (whats.length && !whats.includes(shot.what)) continue;
      const frame = Math.max(0, Math.min(Math.floor((made.ticks - 1) / TICKS_PER_FRAME), Math.round(shot.at / TICKS_PER_FRAME)));
      const tick = frame * TICKS_PER_FRAME;
      await page.evaluate(() => window.vrPoker.setCamera(null));
      let t0 = now();
      let eyes = null;
      let drawn = null;
      if (lens !== "read") {
        eyes = await page.evaluate(({ frame }) => window.vrPoker.still("eyes", frame), { frame });
        drawn = await page.evaluate(() => window.vrPokerShop.card());
      }
      const common = {
        play,
        preset,
        change: { what: shot.what, tickOfTheChange: shot.tick, card: shot.face },
        frame,
        tickOfTheTake: tick,
        worldAtTheFrame: { card: faceOf(tick), hands: { left: sliceAt("hands", tick).left, right: sliceAt("hands", tick).right }, houseCard: cardOf(tick) },
        cardDrawnAt: drawn,
        take: { ticks: made.ticks, sha256: made.sha256, scriptRows: (take.script ?? []).length },
        loadSeconds,
      };
      const base = `cardhands.${play}.${String(shots.indexOf(shot) + 1).padStart(2, "0")}.${shot.what}`;
      if (lens !== "read") save(`${base}.eyes.${tier}.png`, eyes, { what: "one frame of a play of the house card by hands, from the player's eyes (the head as the take turns it), the seat's own lens", view: "eyes", ...common, drawSeconds: +seconds(t0).toFixed(2) });
      if (lens !== "eyes") {
        const camera = { place: EYES, aim: (drawn?.centre ?? cardOf(tick).p).map((v) => +v.toFixed(4)), fov: 30 };
        await page.evaluate((c) => window.vrPoker.setCamera(c.place, c.aim, c.fov), camera);
        t0 = now();
        const near = await page.evaluate(({ frame }) => window.vrPoker.still("eyes", frame), { frame });
        common.cardDrawnAt = await page.evaluate(() => window.vrPokerShop.card());
        save(`${base}.read.${tier}.png`, near, { what: "the same frame from the place of the player's eyes through a narrow lens aimed at the card", camera, ...common, drawSeconds: +seconds(t0).toFixed(2) });
      }
    }
    const end = faceOf(made.ticks - 1);
    rows.push({ play, preset, ticks: made.ticks, changes: changesOfTheCard.map((c) => `${c.tick} ${c.what}`), boughtAtTheEnd: sliceAt("shop", made.ticks - 1).bought.map((b) => b.item), cardAtTheEnd: end });
  }
  errors.push(...o.consoleLines.filter((l) => /^(error|pageerror)/.test(l)));
} finally {
  await o.close();
}
writeFileSync(join(outDir, `cardhands.${tier}.json`), JSON.stringify({ commit: fullCommit, changes: changes.length, tier, format: { width: WIDTH, height: HEIGHT }, seed: SEED, loadSeconds, plays: rows, errors, files: written }, null, 2) + "\n");
console.log(`[${tier}] ${written.length} pictures in ${outDir}; ${errors.length} error(s)`);
if (errors.length) console.error(errors.join("\n"));
process.exit(0);
