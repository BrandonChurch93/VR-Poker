#!/usr/bin/env node
// Proof stills of the serve (kit/13-SHOP.md, section 4: Sal "reaches under his side of the table and slides the
// thing across the felt to where the player can take it"). For each thing named, the take of its own preset
// (`shop.<thing>`: the thing is bought and nothing else is done) is made in the game's page, the serve's phases
// are read from the take's world (world.shop.serve), and a frame is drawn at chosen moments of it: while Sal
// reaches under, when the thing is set down, half way, slowing, and at rest. Each from the player's eyes through
// the seat's own lens, and through a narrow lens from the same place aimed at the thing.
//
//   node pipeline/look/bench/shop_tools/serve.mjs --out /tmp/shop_passNN --tier film|rough [--things flare,boombox]
//        [--moments under,set-down,half,slowing,rest] [--lens both|eyes|near] [--allow-changes]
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

const things = flag("things", "flare,boombox").split(",").filter((t) => cfg.shop.items.some((it) => it.id === t));
const MOMENTS = { under: null, "set-down": 0.04, half: 0.5, slowing: 0.85, rest: null };
const moments = flag("moments", Object.keys(MOMENTS).join(",")).split(",").filter((m) => m in MOMENTS);
const lens = flag("lens", "both");
const SEED = Number(flag("seed", cfg.seed));
const HZ = cfg.clock.tickHz;
const TICKS_PER_FRAME = HZ / cfg.clock.captureFps;
const SLIDE = Math.max(1, Math.round(cfg.shop.slideAcrossSeconds * HZ));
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
  writeFileSync(file + ".record.json", JSON.stringify({ ...record(), commit: fullCommit, changes: changes.length, ...(changes.length ? { notAProof: "drawn with changes in the tree (--allow-changes)" } : {}), tier, format: { width: WIDTH, height: HEIGHT }, seed: SEED, ...extra }, null, 1) + "\n");
  written.push(name);
  console.log(`[${tier}] ${name}  ${extra.drawSeconds}s`);
};
try {
  if (!(await page.evaluate(() => Boolean(window.vrPokerShop?.sliding)))) throw new Error("window.vrPokerShop.sliding is not there: the shop's scene was not built, or is an older one.");
  for (const thing of things) {
    const preset = `shop.${thing}`;
    const made = await page.evaluate(async ({ preset, seed }) => {
      const t = await window.vrPoker.makeTake({ preset, seed });
      await window.vrPoker.loadTake(t.text);
      return t;
    }, { preset, seed: SEED });
    const take = JSON.parse(made.text);
    const sliceAt = (name, t) => {
      let last = take.slices[name][0][1];
      for (const [at, slice] of take.slices[name]) {
        if (at > t) break;
        last = slice;
      }
      return last;
    };
    // The serve's phases, read from the take's own world.
    const phases = [];
    let boughtTick = -1;
    for (let t = 0; t < made.ticks; t++) {
      const s = sliceAt("shop", t);
      const phase = s.serve ? s.serve.phase : null;
      if (phase && (phases.length === 0 || phases[phases.length - 1].phase !== phase)) phases.push({ phase, firstTick: t, since: s.serve.since, uid: s.serve.uid, item: s.serve.item });
      if (boughtTick < 0 && s.bought.some((b) => b.item === thing)) boughtTick = t;
    }
    const under = phases.find((p) => p.phase === "reaching_under");
    const slide = phases.find((p) => p.phase === "sliding");
    if (!under || !slide || boughtTick < 0) {
      errors.push(`${thing}: the take has no whole serve (phases ${phases.map((p) => p.phase).join(",") || "none"}, bought at ${boughtTick})`);
      continue;
    }
    // Where it comes to rest: the thing's own row in the take's world.things (the table makes it under the order's
    // uid and carries it to a place of its choosing; the shop places nothing, the lead's ruling B357).
    const atRest = sliceAt("things", boughtTick + Math.round(0.5 * HZ)).list.find((t) => t.id === slide.uid && t.where !== "away");
    if (!atRest) {
      errors.push(`${thing}: the take's world.things has no thing ${slide.uid} after the serve: the table's reader of world.shop.serve makes it, and it is not in this tree`);
      continue;
    }
    const landing = { id: atRest.id, kind: atRest.kind, centre: atRest.p, q: atRest.q, where: atRest.where };
    const tickOf = (m) => (m === "under" ? Math.round((under.since + slide.since) / 2) : m === "rest" ? boughtTick + Math.round(0.5 * HZ) : slide.since + Math.round(SLIDE * (1 - Math.sqrt(1 - MOMENTS[m]))));
    for (const m of moments) {
      const frame = Math.max(0, Math.min(Math.floor((made.ticks - 1) / TICKS_PER_FRAME), Math.round(tickOf(m) / TICKS_PER_FRAME)));
      const tick = frame * TICKS_PER_FRAME;
      const shop = sliceAt("shop", tick);
      const base = `serve.${thing}.${String(moments.indexOf(m) + 1).padStart(2, "0")}.${m}`;
      let sliding = null;
      const common = () => ({ thing, preset, moment: m, frame, tickOfTheTake: tick, serveInTheWorld: shop.serve ?? null, boughtInTheWorld: shop.bought.map((b) => b.item), slidingThing: sliding, landsAt: landing, phases, boughtTick, take: { ticks: made.ticks, sha256: made.sha256 }, loadSeconds });
      if (lens !== "near") {
        await page.evaluate(() => window.vrPoker.setCamera(null));
        const t0 = now();
        const eyes = await page.evaluate(({ frame }) => window.vrPoker.still("eyes", frame), { frame });
        sliding = await page.evaluate(() => window.vrPokerShop.sliding());
        save(`${base}.eyes.${tier}.png`, eyes, { what: "one frame of a thing being served, from the player's eyes, the seat's own lens", view: "eyes", ...common(), drawSeconds: +seconds(t0).toFixed(2) });
      }
      if (lens !== "eyes") {
        // Aimed half way between where the thing is set down and where it lands, so the lens does not follow it.
        const aim = [landing.centre[0] * 0.7, landing.centre[1], landing.centre[2] * 0.5 - 0.1].map((v) => +v.toFixed(4));
        const camera = { place: EYES, aim, fov: 42 };
        await page.evaluate((c) => window.vrPoker.setCamera(c.place, c.aim, c.fov), camera);
        const t0 = now();
        const near = await page.evaluate(({ frame }) => window.vrPoker.still("eyes", frame), { frame });
        sliding = await page.evaluate(() => window.vrPokerShop.sliding());
        save(`${base}.near.${tier}.png`, near, { what: "the same frame from the place of the player's eyes through a narrower lens that stays on the felt between Sal and the thing's place", camera, ...common(), drawSeconds: +seconds(t0).toFixed(2) });
      }
      // What the world says and what is in world.things agree: the serve's thing is in the room from the slide's first tick.
      if ((shop.serve?.phase === "sliding") !== Boolean(sliding)) errors.push(`${thing} ${m}: the world's serve is ${shop.serve?.phase ?? "none"} and the serve's thing is ${sliding ? "in world.things" : "not in world.things"}`);
    }
    rows.push({ thing, preset, ticks: made.ticks, phases, boughtTick, slideTicks: boughtTick - slide.since, landsAt: landing });
  }
  errors.push(...o.consoleLines.filter((l) => /^(error|pageerror)/.test(l)));
} finally {
  await o.close();
}
writeFileSync(join(outDir, `serve.${tier}.json`), JSON.stringify({ commit: fullCommit, changes: changes.length, tier, format: { width: WIDTH, height: HEIGHT }, seed: SEED, loadSeconds, things: rows, errors, files: written }, null, 1) + "\n");
console.log(`[${tier}] ${written.length} pictures in ${outDir}; ${errors.length} error(s)`);
if (errors.length) console.error(errors.join("\n"));
process.exit(0);
