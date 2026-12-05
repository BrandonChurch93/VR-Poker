#!/usr/bin/env node
// Proof stills of the shop's gags (src/shop/gags.ts): each gag is played as a take of its own preset in the
// game's page, and one frame of it is drawn from the seat: the frame in the middle of the first line the
// men say for the gag's event (or, for an event with no moment in the script, one second after it was done).
// The captions on the picture are the game's own.
//
//   node pipeline/look/bench/shop_tools/gags.mjs --out /tmp/shop_passNN --tier film|rough [--gags a,b|all] [--allow-changes]
//
// --out must be outside the repo (kit/addenda/015). Each picture gets a .record.json that names the full
// commit; with anything changed or untracked in the tree the tool stops unless --allow-changes is given.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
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

const EVENTS = JSON.parse(readFileSync(join(root, "script/shop_events.json"), "utf8")).events;
const ITEMS = cfg.shop.items.map((it) => it.id);
// The usual set: the three bad ideas with fire in them, the flare, one cut, one of "Fun and games", one hand on a man and one temper.
const USUAL = ["use.hairspray.fire.vince", "use.firecrackers.string", "use.bottle_rocket.launch", "use.flare.strike", "use.extinguisher.blast.sal", "use.clippers.mullet.donnie", "use.tonic.grow.sal", "use.camera.shot.sal", "use.boombox.play", "hands.slap.donnie", "temper.sal.3", "buy.short"];
const asked = flag("gags", USUAL.join(","));
const names = asked === "all" ? EVENTS.map((e) => e.event) : asked.split(",").filter((n) => EVENTS.some((e) => e.event === n));
const presetOf = (name) => (name.startsWith("buy.") && ITEMS.includes(name.slice(4)) ? `shop.${name.slice(4)}` : `gag.${name}`);
const SEED = Number(flag("seed", cfg.seed));
const HZ = cfg.clock.tickHz;
const TICKS_PER_FRAME = HZ / cfg.clock.captureFps;

const written = [];
const errors = [];
const rows = [];
const tLoad = now();
const o = await openPage({ width: WIDTH, height: HEIGHT, tier, seed: SEED, query: { preset: "night.later" } });
const loadSeconds = +seconds(tLoad).toFixed(2);
const { page } = o;
try {
  const info = await page.evaluate(() => (window.vrPokerShop ? window.vrPokerShop.info() : null));
  if (!info) throw new Error("window.vrPokerShop is not there: the shop's scene was not built.");
  for (const name of names) {
    const row = EVENTS.find((e) => e.event === name);
    const preset = presetOf(name);
    const made = await page.evaluate(async ({ preset, seed }) => {
      const t = await window.vrPoker.makeTake({ preset, seed });
      await window.vrPoker.loadTake(t.text);
      return t;
    }, { preset, seed: SEED });
    const take = JSON.parse(made.text);
    // The lines of the event's moment, as the take's talk slices hold them.
    const said = new Map();
    for (const [, slice] of take.slices.talk) for (const l of slice.speaking ?? []) if (row.moment && l.momentId === row.moment && !said.has(l.lineId)) said.set(l.lineId, l);
    const first = [...said.values()].sort((a, b) => a.startTick - b.startTick)[0] ?? null;
    const startTick = take.startTick ?? 0;
    let tick;
    if (first) tick = Math.round((first.startTick + Math.min(first.endTick, first.startTick + 2 * HZ)) / 2) - startTick;
    else tick = Math.min(made.ticks - 1, Math.round(made.ticks - 9 * HZ));
    if (row.moment && !first) errors.push(`${name}: no line of ${row.moment} is in the take`);
    const frame = Math.max(0, Math.min(Math.floor(made.ticks / TICKS_PER_FRAME), Math.round(tick / TICKS_PER_FRAME)));
    const t0 = now();
    await page.evaluate(() => window.vrPoker.setCamera(null));
    const dataUrl = await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame });
    const drawSeconds = +seconds(t0).toFixed(2);
    const file = join(outDir, `gag.${name}.${tier}.jpg`);
    const tmp = file + ".tmp.png";
    writeFileSync(tmp, pngOf(dataUrl));
    execFileSync("ffmpeg", ["-v", "error", "-nostdin", "-y", "-i", tmp, "-q:v", "2", "-pix_fmt", "yuvj444p", file]);
    unlinkSync(tmp);
    const shopAtEnd = take.slices.shop.at(-1)[1];
    const rec = {
      ...record(),
      what: "one frame of a gag's take from the seat (view room.v1), in the middle of the first line said for the gag's event",
      commit: fullCommit,
      changes: changes.length,
      ...(changes.length ? { notAProof: "drawn with changes in the tree (--allow-changes)" } : {}),
      tier,
      format: { width: WIDTH, height: HEIGHT },
      seed: SEED,
      gag: name,
      preset,
      event: row,
      frame,
      tickOfTheTake: frame * TICKS_PER_FRAME,
      line: first ? { id: first.lineId, speaker: first.speaker, startTick: first.startTick, endTick: first.endTick } : null,
      linesOfTheMomentInTheTake: [...said.values()].map((l) => ({ id: l.lineId, speaker: l.speaker, startTick: l.startTick, endTick: l.endTick })),
      bought: shopAtEnd.bought,
      take: { ticks: made.ticks, sha256: made.sha256 },
      drawSeconds,
    };
    writeFileSync(file + ".record.json", JSON.stringify(rec, null, 2) + "\n");
    written.push(`gag.${name}.${tier}.jpg`);
    rows.push({ gag: name, preset, frame, line: rec.line, bought: shopAtEnd.bought.map((b) => b.item) });
    console.log(`[${tier}] gag.${name}  frame ${frame}  ${first ? first.speaker + " " + first.lineId : "no line"}  ${drawSeconds}s`);
  }
  errors.push(...o.consoleLines.filter((l) => /^(error|pageerror)/.test(l)));
} finally {
  await o.close();
}
writeFileSync(join(outDir, `gags.${tier}.json`), JSON.stringify({ commit: fullCommit, changes: changes.length, tier, format: { width: WIDTH, height: HEIGHT }, seed: SEED, loadSeconds, shots: rows, errors, files: written }, null, 2) + "\n");
console.log(`[${tier}] ${written.length} pictures in ${outDir}; ${errors.length} error(s)`);
if (errors.length) console.error(errors.join("\n"));
process.exit(0);
