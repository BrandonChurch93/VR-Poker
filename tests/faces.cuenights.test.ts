// VINCE'S TWO WRITTEN CUES ON THEIR OWN NIGHTS (the lead's B8283, Dec 16, 2026).
// The script has the low "huh" (F1.24) as cue G5.r02, after Sal finds the tonic's hair on his head, and the dry
// scoff (F1.26) as cue C8.r01, after the lamp comes back on. Each cue ships its own voice file and its own face
// file. This file plays the incident for real on a whole night (night.first, capture, the made-up player, the
// list read from the disk, the engine alone) and reads what the talk, the sound and Vince's face did.
//
// THE BARS, by ticks:
//   1. THE LIST: each cue is a cue row of script/lines.json of Vince naming its sound row, is the last entry of
//      its moment after the line above it, is an item of the shipped list with one voice file, and has a face
//      file of Vince of that length whose jaw opens.
//   2. THE TONIC NIGHT: the shop's own gag `use.tonic.grow.sal` (bought, served, opened, shaken on Sal). The talk
//      starts G5.13 (Sal), then G5.r02 as a cue of Vince in moment G5.m11 after Sal's line has ended, the list's
//      length long; no line of the talk is live inside it; the sound has one play row of that id from Vince's
//      mouth on the tick after its start; Vince's face plays that row to its last tick and its file's jaw is open
//      on a tick of it; the wordless module makes no F1.24 of its own on that night's ticks.
//   3. THE LAMP NIGHT: the chain is pressed twice (out, and on 600 ticks later). The same bars for C8.r01 in
//      moment C8.m02 after C8.05 (Donnie). The room's chain is handed to the talk by src/core/activity.ts, which
//      is the lead's and is not in every tree: where it is missing the night is played all the same and what it
//      does is PRINTED as a miss (no line of block C8 is said), not barred.
// PRINTED, not barred: the ticks, and how long after the incident the cue comes.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type SpokenLine, type World } from "../src/core/world";
import { lineAt } from "../src/faces/line";
import { readPerformance } from "../src/faces/performance";
import { wordlessOf } from "../src/faces/wordless";
import { faceRowWorld } from "../src/scenes/men/facerow";
import { readTheList } from "../src/sound/testing/listread";

const root = process.cwd();
const json = (p: string) => JSON.parse(readFileSync(resolve(root, p), "utf8"));
const ticksOf = (seconds: number) => Math.max(1, Math.round(seconds * config.clock.tickHz));
const CUES = [
  { cue: "G5.r02", sound: "F1.24", moment: "G5.m11", after: "G5.13", seconds: 0.76 },
  { cue: "C8.r01", sound: "F1.26", moment: "C8.m02", after: "C8.05", seconds: 0.52 },
] as const;
const HAS_LAMP_ROUTE = existsSync(resolve(root, "src/core/activity.ts"));

interface Read {
  lines: SpokenLine[];
  sounds: { tick: number; id: string; action: string; key: string | undefined }[];
  /** The ticks Vince's face row was the cue. */
  faceTicks: number[];
  /** The most the cue's file opened his jaw on a tick his face played it. */
  jaw: number;
  incidentTick: number | null;
  world: World;
}

/** Plays the night and reads it. `incident` says, each tick, whether the incident has just happened. */
const play = async (cue: string, o: { seed: number; gag?: string; presses?: Record<number, string[]>; ticks: number }, incident: (night: ReturnType<typeof startNight>) => boolean): Promise<Read> => {
  await readTheList();
  const night = startNight({ preset: "night.first", seed: o.seed, mode: "capture", autoplay: true, ...(o.gag ? { gag: o.gag } : {}) });
  const presses = o.presses;
  if (presses) night.setSource({ name: "scripted", at: (tick) => ({ ...stillInputs(tick, config), presses: presses[tick] ?? [] }) } as InputSource);
  const world = night.engine.world;
  const file = readPerformance(json(`public/faces/${cue}.json`), () => {});
  const read: Read = { lines: [], sounds: [], faceTicks: [], jaw: 0, incidentTick: null, world };
  let nSound = 0;
  for (let n = 0; n < o.ticks; n++) {
    night.engine.step(1);
    read.lines.push(...world.talk.started.map((l) => ({ ...l })));
    for (; nSound < world.sound.events.length; nSound++) {
      const e = world.sound.events[nSound] as { id: string; action?: string; key?: string };
      read.sounds.push({ tick: world.tick, id: e.id, action: e.action ?? "play", key: e.key });
    }
    if (world.men.Vince.faceLineId === cue) {
      read.faceTicks.push(world.tick);
      const line = lineAt({ man: "Vince", world: faceRowWorld(world, "Vince"), tick: world.tick, performance: file, lastPerformance: null }, config);
      if (line.state === "playing") read.jaw = Math.max(read.jaw, line.values?.jawOpen ?? 0);
    }
    if (read.incidentTick === null && incident(night)) read.incidentTick = world.tick;
  }
  return read;
};

/** The bars every cue night shares. */
const barTheCue = (r: Read, c: (typeof CUES)[number]) => {
  const said = r.lines.filter((l) => l.lineId === c.cue);
  expect(said.length, `${c.cue} is started once`).toBe(1);
  const cue = said[0]!;
  expect({ speaker: cue.speaker, what: cue.what, moment: cue.momentId }).toEqual({ speaker: "Vince", what: "cue", moment: c.moment });
  expect(cue.endTick - cue.startTick, "the list's length").toBe(ticksOf(c.seconds));
  expect(cue.startTick, "after the incident").toBeGreaterThan(r.incidentTick!);
  // After the line above it, that line over.
  const above = r.lines.filter((l) => l.lineId === c.after && l.momentId === c.moment);
  expect(above.length).toBe(1);
  expect(cue.startTick).toBeGreaterThanOrEqual(above[0]!.endTick);
  // No line of the talk is live inside it.
  const inside = r.lines.filter((l) => l !== cue && l.startTick < cue.endTick && (l.cutTick ?? l.endTick) > cue.startTick);
  expect(inside.map((l) => `${l.speaker} ${l.lineId} ${l.startTick}..${l.endTick}`)).toEqual([]);
  // One play row of that id, from his mouth, on the tick after its start.
  const rows = r.sounds.filter((s) => s.id === c.cue);
  expect(rows).toEqual([{ tick: cue.startTick + 1, id: c.cue, action: "play", key: "line:Vince" }]);
  expect(r.sounds.filter((s) => s.id === c.sound && s.tick >= cue.startTick - 60 && s.tick <= cue.endTick + 60), `no second ${c.sound} beside it`).toEqual([]);
  // His face plays the row to its last tick, and the file moves his jaw.
  expect(r.faceTicks.length).toBeGreaterThan(0);
  expect(r.faceTicks[0]!).toBeLessThanOrEqual(cue.startTick + 4);
  expect(r.faceTicks[r.faceTicks.length - 1]!).toBeGreaterThanOrEqual(cue.endTick - 1);
  expect(r.faceTicks.length, "every tick between").toBe(r.faceTicks[r.faceTicks.length - 1]! - r.faceTicks[0]! + 1);
  expect(r.jaw).toBeGreaterThan(0.02);
  // The wordless module makes none of its own there.
  expect(wordlessOf(r.world).filter((m) => m.id === c.sound && m.tick >= cue.startTick - 60 && m.tick <= cue.endTick + 60)).toEqual([]);
  console.log(`${c.cue} (${c.sound}): the incident on tick ${r.incidentTick}; ${c.after} ${above[0]!.startTick}..${above[0]!.endTick}; the cue ${cue.startTick}..${cue.endTick} (${cue.startTick - r.incidentTick!} ticks, ${((cue.startTick - r.incidentTick!) / config.clock.tickHz).toFixed(1)} s, after the incident); its play row on ${rows[0]!.tick}; on his face ${r.faceTicks[0]}..${r.faceTicks[r.faceTicks.length - 1]}; jaw to ${r.jaw.toFixed(3)}`);
  return cue;
};

describe("the list: the two cues as written and as shipped", () => {
  const lines = json("script/lines.json") as { lines?: unknown[] } | unknown[];
  const rows = (Array.isArray(lines) ? lines : (lines.lines ?? [])) as { id: string; speaker: string; kind: string; sound_id?: string; when: string }[];
  const moments = json("script/moments.json") as { moments?: unknown[] } | unknown[];
  const all = (Array.isArray(moments) ? moments : (moments.moments ?? [])) as { id: string; entries: { id: string; kind: string; speaker: string; after: string[] }[] }[];
  const manifest = json("public/audio/manifest.json") as { items: Record<string, { kind: string; pieces: { file: string; seconds: number }[] }> };
  it.each(CUES.map((c) => [c.cue, c] as const))("%s", (_id, c) => {
    const row = rows.find((x) => x.id === c.cue)!;
    expect({ speaker: row.speaker, kind: row.kind, sound: row.sound_id }).toEqual({ speaker: "Vince", kind: "cue", sound: c.sound });
    const moment = all.find((m) => m.id === c.moment)!;
    const at = moment.entries.findIndex((e) => e.id === c.cue);
    expect(at).toBeGreaterThan(0);
    expect(moment.entries[at - 1]!.id).toBe(c.after);
    expect(moment.entries[at]!.after).toEqual([c.after]);
    const item = manifest.items[c.cue]!;
    expect({ kind: item.kind, pieces: item.pieces.length, file: item.pieces[0]!.file, seconds: item.pieces[0]!.seconds }).toEqual({ kind: "line", pieces: 1, file: `voice/${c.cue}`, seconds: c.seconds });
    const face = json(`public/faces/${c.cue}.json`) as { man: string; seconds: number; hz: number; frames: number };
    expect({ man: face.man, seconds: face.seconds }).toEqual({ man: "Vince", seconds: c.seconds });
    const file = readPerformance(face, () => {})!;
    expect(file.id).toBe(c.cue);
    expect(Math.abs(file.frames / file.hz - c.seconds)).toBeLessThanOrEqual(2 / file.hz);
  });
});

describe("the tonic night: Sal's hair grows, and Vince's low huh (G5.r02, F1.24) follows Sal's line", () => {
  it.each([2, 5])("seed %i", async (seed) => {
    let seen = 0;
    const r = await play("G5.r02", { seed, gag: "use.tonic.grow.sal", ticks: 4400 }, (night) => {
      const d = night.set.shop.dispatchedEvents();
      const now = d.slice(seen).some((e) => e.event === "use.tonic.grow.sal");
      seen = d.length;
      return now;
    });
    expect(r.incidentTick, "the tonic grew Sal's hair").not.toBeNull();
    const cue = barTheCue(r, CUES[0]);
    // Donnie's line of the moment comes after it, not into it.
    const donnie = r.lines.find((l) => l.lineId === "G5.14" && l.momentId === "G5.m11");
    expect(donnie).toBeDefined();
    expect(donnie!.startTick).toBeGreaterThanOrEqual(cue.endTick);
  }, 120_000);
});

describe("the lamp night: the light comes back, and Vince's dry scoff (C8.r01, F1.26) follows Donnie's line", () => {
  const OUT = 3000;
  const ON = 3600;
  const lampNight = async (seed: number) => {
    let was = true;
    return play("C8.r01", { seed, presses: { [OUT]: ["lamp.chain"], [ON]: ["lamp.chain"] }, ticks: 5000 }, (night) => {
      const lamp = night.engine.world.room.lamp;
      const relit = lamp.on && !was && lamp.pulls === 2;
      was = lamp.on;
      return relit;
    });
  };
  it.runIf(HAS_LAMP_ROUTE).each([3, 5])("seed %i", async (seed) => {
    const r = await lampNight(seed);
    expect(r.incidentTick, "the lamp came back on").not.toBeNull();
    expect(r.world.room.lamp.pulls).toBe(2);
    barTheCue(r, CUES[1]);
  }, 120_000);
  it.runIf(!HAS_LAMP_ROUTE)("PRINTED, a miss of this tree: the chain is pulled twice and nothing of block C8 is said (src/core/activity.ts is not here)", async () => {
    const r = await lampNight(3);
    expect(r.incidentTick, "the lamp came back on").not.toBeNull();
    expect(r.world.room.lamp.pulls).toBe(2);
    const c8 = r.lines.filter((l) => l.lineId.startsWith("C8."));
    console.log(`MISS: the lamp went out on tick ${OUT + 1} and came back on tick ${r.incidentTick}; lines of block C8 said in ${r.world.tick} ticks: ${c8.length}; C8.r01 on Vince's face for ${r.faceTicks.length} ticks. The talk is not told of the lamp in this tree.`);
  }, 120_000);
});
