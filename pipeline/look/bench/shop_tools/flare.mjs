#!/usr/bin/env node
// Proof stills of the struck flare (kit/13-SHOP.md, section 5: "Strike the cap. Red light and smoke fill the
// room ... It burns out after shop.flareBurnSeconds. Nothing catches fire"). The take of the gag
// `use.flare.strike` is made in the game's page (the flare is bought, served and struck by presses), the flare is
// read from the take's world (world.shop.flare), and a frame is drawn at chosen moments of it: before it is
// struck, as it catches, burning, late in the burn, just out, and when the smoke has cleared. Each from the
// player's eyes through the seat's own lens, from the back of the room, and close on the burning end.
//
//   node pipeline/look/bench/shop_tools/flare.mjs --out /tmp/shop_passNN --tier film|rough
//        [--moments before,catch,burning,late,out,clearing,clear] [--lens eyes,room,near] [--allow-changes]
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

const HZ = cfg.clock.tickHz;
const TICKS_PER_FRAME = HZ / cfg.clock.captureFps;
const SEED = Number(flag("seed", cfg.seed));
const PRESET = "gag.use.flare.strike";
const EYES = [0, cfg.seat.eyeHeightM, cfg.seat.tableDiameterM / 2 + 0.3];
// A moment is a number of seconds from the tick it caught (since) or from the tick it goes out (until).
const MOMENTS = {
  before: ["since", -1],
  catch: ["since", 0.35],
  burning: ["since", 6],
  late: ["since", 16],
  out: ["until", 1],
  clearing: ["until", 5],
  clear: ["until", 10.5],
};
const moments = flag("moments", Object.keys(MOMENTS).join(",")).split(",").filter((m) => m in MOMENTS);
const lenses = flag("lens", "eyes,room,near").split(",").filter((l) => ["eyes", "room", "near"].includes(l));

// Said beside every picture (the lead's ruling B359, point 3): the flare's red lights nothing in the room yet.
// The shop's scene holds no light; the room, the men, the hands and the loose things take no red from the flare
// until the world's light reads world.shop.flare. `flareAsDrawn.light` is the level the shop publishes for that
// light (0 to 1), not a light that was drawn. The red in the picture is the shop's glare around the burning end,
// its glow, its sparks and the tint of its own smoke: flat pieces that face the lens.
const ROOM_LIGHT = {
  theFlareLightsTheRoom: false,
  said: "The flare's red lights nothing in the room yet: no light is drawn for it. flareAsDrawn.light is the level published for the world's light, which does not read it yet. The red in this picture is a glare, a glow, sparks and tinted smoke that face the lens.",
};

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
let flare = null;
let ticks = 0;
try {
  if (!(await page.evaluate(() => Boolean(window.vrPokerShop?.flare)))) throw new Error("window.vrPokerShop.flare is not there: the shop's scene was not built, or is an older one.");
  const made = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return t;
  }, { preset: PRESET, seed: SEED });
  ticks = made.ticks;
  const take = JSON.parse(made.text);
  const sliceAt = (name, t) => {
    let last = take.slices[name][0][1];
    for (const [at, slice] of take.slices[name]) {
      if (at > t) break;
      last = slice;
    }
    return last;
  };
  let firstTick = -1;
  let lastTick = -1;
  for (let t = 0; t < made.ticks; t++) {
    const f = sliceAt("shop", t).flare;
    if (!f) continue;
    if (!flare) {
      flare = f;
      firstTick = t;
    }
    lastTick = t;
  }
  if (!flare) throw new Error(`the take of ${PRESET} never has a flare in world.shop`);
  // The flare is a thing of the table's (world.things), named by world.shop.flare.thing; the shop draws its model
  // and its flame at that thing's pose. A take with no such thing has no flare to look at: the table's reader of
  // world.shop is not in this build.
  const thingAt = (t) => (sliceAt("things", t).list ?? []).find((x) => x && x.id === flare.thing && x.where !== "away") ?? null;
  const lying = flare.thing ? (thingAt(Math.min(made.ticks - 1, firstTick + HZ)) ?? thingAt(firstTick)) : null;
  if (!lying) throw new Error(`the take of ${PRESET} has no thing "${flare.thing}" in world.things while the flare burns: the table's system that makes the bought things is not in this build, so there is no flare to draw`);
  const tip = { centre: lying.p };
  const cameras = {
    eyes: null,
    // From the back of the room behind the player's seat, wide: how much of the room the light and smoke fill.
    room: { place: [0.55, 1.55, 1.85], aim: [0, 1.25, -0.6], fov: 62 },
    // From the place of the player's eyes through a narrow lens on the flare.
    near: { place: EYES, aim: [tip.centre[0], tip.centre[1] + 0.07, tip.centre[2]].map((v) => +v.toFixed(4)), fov: 22 },
  };
  for (const m of moments) {
    const [from, secs] = MOMENTS[m];
    const want = flare[from] + Math.round(secs * HZ);
    const frame = Math.max(0, Math.min(Math.floor((made.ticks - 1) / TICKS_PER_FRAME), Math.round(want / TICKS_PER_FRAME)));
    const tick = frame * TICKS_PER_FRAME;
    const inWorld = sliceAt("shop", tick).flare ?? null;
    for (const l of lenses) {
      const camera = cameras[l];
      await page.evaluate((c) => (c ? window.vrPoker.setCamera(c.place, c.aim, c.fov) : window.vrPoker.setCamera(null)), camera);
      const t0 = now();
      const url = await page.evaluate(({ frame }) => window.vrPoker.still("eyes", frame), { frame });
      const drawn = await page.evaluate(() => window.vrPokerShop.flare());
      const name = `flare.${String(moments.indexOf(m) + 1).padStart(2, "0")}.${m}.${l}.${tier}.png`;
      save(name, url, {
        what: l === "eyes" ? "one frame of the flare's take, from the player's eyes, the seat's own lens" : l === "room" ? "the same frame from the back of the room behind the seat, a wide lens" : "the same frame from the place of the player's eyes through a narrow lens on the flare",
        ...(camera ? { camera } : { view: "eyes" }),
        preset: PRESET,
        moment: m,
        secondsFrom: { [from]: +((tick - flare[from]) / HZ).toFixed(3) },
        frame,
        tickOfTheTake: tick,
        flareInTheWorld: inWorld,
        flareAsDrawn: drawn,
        roomLight: ROOM_LIGHT,
        drawSeconds: +seconds(t0).toFixed(2),
      });
      rows.push({ name, moment: m, lens: l, tick, flareInTheWorld: inWorld, flareAsDrawn: drawn });
      // What the world says and what was drawn agree.
      const burning = Boolean(inWorld) && tick >= inWorld.since && tick < inWorld.until;
      if (burning !== drawn.light > 0) errors.push(`${m} ${l}: the world's flare ${burning ? "burns" : "does not burn"} and the light drawn is ${drawn.light}`);
      if (!inWorld && (drawn.smoke > 0 || drawn.puffs > 0)) errors.push(`${m} ${l}: no flare in the world and smoke ${drawn.smoke}, ${drawn.puffs} puffs drawn`);
    }
  }
  await page.evaluate(() => window.vrPoker.setCamera(null));
  rows.unshift({ preset: PRESET, ticks: made.ticks, flare, firstTickWithAFlare: firstTick, lastTickWithAFlare: lastTick, burnSeconds: (flare.until - flare.since) / HZ, flareLiesAt: tip });
  errors.push(...o.consoleLines.filter((l) => /^(error|pageerror)/.test(l)));
} catch (e) {
  errors.push(String(e?.stack ?? e));
} finally {
  await o.close();
}
writeFileSync(join(outDir, `flare.${tier}.json`), JSON.stringify({ commit: fullCommit, changes: changes.length, roomLight: ROOM_LIGHT, tier, format: { width: WIDTH, height: HEIGHT }, seed: SEED, loadSeconds, ticks, rows, errors, files: written }, null, 2) + "\n");
console.log(`[${tier}] ${written.length} pictures in ${outDir}; ${errors.length} error(s)`);
if (errors.length) console.error(errors.join("\n"));
process.exit(0);
