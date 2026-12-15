#!/usr/bin/env node
// node tools/wholehand.mjs [--seed n] [--gags a,b,c] [--gap S] [--out FILE.take.json]
// The take of Preview 01: "a preview video of one whole hand with banter and several gags"
// (kit/08-BUILD-ORDER.md, Phase 7; export.files.previewWholeHand). The preset hand.whole alone holds no gag, and
// the game's own take plays one gag at most (`gag=`), so this command plays the hand as hand.whole does, by the
// made-up player's hands, and starts the named gags of the shop (src/shop/gags.ts) one after the other through the
// shop's own playGag: each gag's presses are the ones a `gag=` take gives. Nothing is drawn and no browser is used.
// It is written down as the game writes a take (src/capture/worldtake.ts), and that is checked on every run: with
// no gag, the first ten seconds written here are the game's own take byte for byte. Then: the hand ends inside the
// take, each gag was played whole and the shop raised its event, lines are said, the length is 2 to 4 minutes; or
// exit 1. Draw it with: node tools/clip.mjs --take <file> --tier preview --format preview --name <name> --attached
import { join } from "node:path";
import { writeFileSync } from "node:fs";
import { UsageError, main, parse, whole, sha256, shown, recordOf, writeJson } from "./lib/cli.mjs";
import { workDir } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { DEFAULT_GAGS, lengthOf, faultsOf } from "./lib/wholehand-plan.mjs";

export const USAGE = "Usage: node tools/wholehand.mjs [--seed n] [--gags a,b,c] [--gap S] [--out FILE.take.json]";
const PRESET = "hand.whole";
// The same kinds src/capture/worldtake.ts marks (its list is not exported; the byte-for-byte check below fails if the two part).
const DISTURBING = ["pot_pushed", "keys_staked", "keys_won", "keys_lost", "out_of_money", "player_all_in", "roll_broken", "hand_shown", "thing_done"];
const FIRST_GAG_SECONDS = 8;
const LIMIT_SECONDS = 300;

/** Plays the hand once. `ticks` null: to the hand's end and the gags' end, nothing written. A number: written down as a take. */
const play = async ({ seed, gags, gap, ticks = null }) => {
  const { startNight, TAKE_SLICES } = await fromSrc("capture", "worldtake.ts");
  const { clockNumbers, config } = await fromSrc("core", "config.ts");
  const { SHOP_GAGS } = await fromSrc("shop", "gags.ts");
  const clock = clockNumbers(config);
  const hz = clock.tickHz;
  const night = startNight({ preset: PRESET, seed, mode: "capture" });
  const { engine, set } = night;
  if (ticks !== null && ticks > 0) set.shop.takeEndsAt(night.startTick + ticks - 1);
  const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, []]));
  const last = {};
  const soundCount = [];
  const disturbances = [];
  const write = (t) => {
    const world = engine.world;
    for (const s of TAKE_SLICES) {
      const text = JSON.stringify(world[s]);
      if (text !== last[s]) {
        last[s] = text;
        slices[s].push([t, JSON.parse(text)]);
      }
    }
    const n = world.sound.events.length;
    if (!soundCount.length || soundCount[soundCount.length - 1][1] !== n) soundCount.push([t, n]);
    if (t > 0) for (const e of world.game.happenings) if (DISTURBING.includes(e.kind)) disturbances.push({ tick: t, what: e.kind });
  };
  const saidBefore = engine.world.talk.said;
  const eventsBefore = set.shop.dispatchedEvents().length;
  const started = [];
  let next = 0;
  let readyAt = FIRST_GAG_SECONDS * hz;
  let gagsEndAt = 0;
  let handEndedAt = null;
  let handStarted = 0;
  if (ticks !== null) write(0);
  let t = 0;
  for (;;) {
    if (ticks !== null ? t >= ticks : t >= LIMIT_SECONDS * hz || (handEndedAt !== null && next >= gags.length && t >= gagsEndAt)) break;
    const g = set.shop.gag();
    if (next < gags.length && t >= readyAt && (!g || g.done === g.steps)) {
      set.shop.playGag(gags[next]);
      started.push({ name: gags[next], tick: t });
      gagsEndAt = t + SHOP_GAGS[gags[next]].seconds * hz;
      readyAt = gagsEndAt + gap * hz;
      next += 1;
    }
    engine.step(1);
    t += 1;
    for (const e of engine.world.game.happenings) {
      if (e.kind === "hand_ended" && handEndedAt === null) handEndedAt = t;
      else if (e.kind === "hand_started" && handEndedAt === null) handStarted += 1;
    }
    if (ticks !== null) write(t);
    // The last gag's own count of presses, read while it is still the shop's gag.
    const now = set.shop.gag();
    if (now && started.length && started[started.length - 1].name === now.name) Object.assign(started[started.length - 1], { done: now.done, steps: now.steps });
  }
  const events = set.shop.dispatchedEvents().slice(eventsBefore).map((d) => d.event);
  const measures = { handEndedAt, handStarted, gagsEndAt, ticks: t, tickHz: hz, gags: started.map((s) => ({ done: 0, steps: 0, ...s })), events, bought: engine.world.shop.bought.map((b) => b.item), lines: engine.world.talk.said - saidBefore, refused: set.shop.refusedPresses().length, notes: night.notes };
  if (ticks === null) return { measures };
  const take = {
    format: "vr-poker-world-take",
    version: 1,
    preset: night.preset,
    seed: night.seed,
    mode: "capture",
    startTick: night.startTick,
    ticks,
    clock,
    autoplay: night.autoplay,
    cards: null,
    line: null,
    captions: engine.world.ui.captionsOn,
    script: [],
    slices,
    sound: JSON.parse(JSON.stringify(engine.world.sound.events)),
    soundCount,
    disturbances,
    standIns: [...set.standIns],
    // Not a field of the game's take: the gags this command started, by ticks into the take.
    ...(started.length ? { gags: started.map((s) => ({ tick: s.tick, name: s.name })) } : {}),
  };
  return { measures, text: JSON.stringify(take) + "\n" };
};

export const run = async (argv) => {
  const o = parse(argv, { valued: ["seed", "gags", "gap", "out"] });
  if (o._.length) throw new UsageError(`Unknown word ${o._[0]}.`);
  const { config } = await fromSrc("core", "config.ts");
  const { isGag } = await fromSrc("shop", "gags.ts");
  const { gamePresets } = await fromSrc("capture", "presets.ts");
  const { makeWorldTake, worldTakeText } = await fromSrc("capture", "worldtake.ts");
  const seed = o.seed === undefined ? config.seed : whole(o.seed, "seed");
  const gap = o.gap === undefined ? 2 : whole(o.gap, "gap", 0, 60);
  const gags = o.gags === undefined ? DEFAULT_GAGS : o.gags.split(",").map((s) => s.trim()).filter(Boolean);
  for (const g of gags) if (!isGag(g)) throw new UsageError(`${g} is no gag of the shop (src/shop/gags.ts).`);

  // 1. This command writes a take as the game does.
  const plainTicks = 600;
  const own = (await play({ seed, gags: [], gap, ticks: plainTicks })).text;
  const games = worldTakeText(makeWorldTake({ preset: PRESET, seed, ticks: plainTicks }));
  const sameAsTheGames = own === games;
  console.log(`wholehand: with no gag, the first ${plainTicks} ticks written here ${sameAsTheGames ? "are" : "ARE NOT"} the game's own take byte for byte (${sha256(own).slice(0, 12)} and ${sha256(games).slice(0, 12)}).`);
  if (!sameAsTheGames) throw new Error("This command no longer writes a take as src/capture/worldtake.ts does; nothing is written.");

  // 2. How long: to the hand's end and the last gag's end. 3. The take.
  const first = (await play({ seed, gags, gap })).measures;
  const tail = gamePresets[PRESET].seconds - (await play({ seed, gags: [], gap })).measures.handEndedAt / first.tickHz;
  const ticks = lengthOf({ handEndedAt: first.handEndedAt, gagsEndAt: first.gagsEndAt, tickHz: first.tickHz, tailSeconds: Math.max(0, tail) });
  const { measures: m, text } = await play({ seed, gags, gap, ticks });
  const faults = faultsOf(m);
  const out = o.out ?? join(workDir("takes"), `wholehand.s${seed}.take.json`);
  writeFileSync(out, text);
  const takeSha256 = sha256(text);
  writeJson(`${out}.record.json`, await recordOf(import.meta.url, { what: "the take of one whole hand with banter and several gags", preset: PRESET, seed, takeSha256, bytes: text.length, seconds: m.ticks / m.tickHz, sameAsTheGamesWriterWithNoGag: sameAsTheGames, ...m, faults }));
  console.log(`  seed ${seed}; ${m.ticks} ticks = ${m.ticks / m.tickHz} s; the hand ends ${(m.handEndedAt / m.tickHz).toFixed(1)} s in; ${m.lines} lines said; ${m.bought.length} things bought (${m.bought.join(", ")}); ${m.events.length} events of the shop.`);
  for (const g of m.gags) console.log(`  gag ${g.name}: started ${(g.tick / m.tickHz).toFixed(1)} s in, ${g.done} of ${g.steps} presses given, its event ${m.events.includes(g.name) ? "raised" : "NOT raised"}.`);
  console.log(`  take: ${shown(out)} (${takeSha256.slice(0, 12)}, ${(text.length / 1e6).toFixed(0)} MB)`);
  if (faults.length) throw new Error(`Not the take the kit asks for: ${faults.join("; ")}.`);
  console.log(`wholehand: one whole hand, ${m.gags.length} gags played whole, ${m.lines} lines said, ${m.ticks / m.tickHz} s. MEASURED from the game's own steps; no frame is drawn here and nobody has looked at one.`);
};

await main(import.meta.url, "wholehand", USAGE, run);
