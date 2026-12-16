// THE BOTTLE POURED, THE RANKING CARD TAKEN UP AND PUT DOWN, THE DICE SHAKEN IN THE HAND (src/sound/things.ts:
// stepPour and stepTaken; the sound builder, Dec 15, 2026).
//
// Four sounds that had a file and no caller: pour.stream ("while the player holds the bottle tipped"), pour.end
// ("the pour stops"), card.ranking ("the worn ranking card picked up or put down"), dice.shake ("dice shaken in the
// hand"). Each is read from what the table already says: its "spill" rows of a bottle in a hand, the hand a thing
// is in, where the thing is. Every test is a whole night of the game with a made-up hand (the table's own hold, carry
// and release). Asserted by ticks; MEASURED in Node. How it sounds, and a headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SoundEvent, Thing, World } from "../src/core/world";
import { carry, hold, makeThing, release } from "../src/scenes/table";
import { SOUND } from "../src/sound/book";
import { PLAYED_AHEAD, PLAYED_BY_A_LOOSE_THING } from "../src/sound/loader";
import { rankedOf } from "../src/sound/log";
import { DICE_SHAKE, POUR, POUR_KEY, POURING_KINDS, pouringNow } from "../src/sound/things";

const hz = config.clock.tickHz;
const HOLD_TICKS = Math.round(POUR.holdSeconds * hz);
const IDS = ["pour.stream", "pour.end", "card.ranking", "dice.shake"];
/** A turn about the room's z: a bottle held upright leans over sideways. */
const lean = (a: number): [number, number, number, number] => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
const AT: [number, number, number] = [0.2, 1.05, 0.45];

/** A night 300 ticks in, with one thing of `kind` in the player's right hand at AT. */
const nightHolding = (kind: string) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  for (let t = 0; t < 300; t++) night.engine.step(1);
  const world = (): World => night.engine.world;
  // The night has the whiskey bottle and the dice on the table; a beer is made as the shop's is, half full.
  const thing = (world().things.list.find((t) => t.kind === kind && t.where !== "away") ?? makeThing(world().things, kind, AT, { data: { fill: 0.5 } })) as Thing;
  expect(thing, kind).toBeDefined();
  expect(hold(world().things, thing.id, "right", { p: AT, q: lean(0) }), `the hand takes the ${kind}`).toBe(true);
  return { night, world, thing };
};
const mine = (events: readonly SoundEvent[], from: number): SoundEvent[] => events.slice(from).filter((e) => IDS.includes(e.id));
const said = (rows: readonly SoundEvent[]): string[] => rows.map((e) => `${e.tick} ${e.action} ${e.id}`);

/** A night in which the held bottle leans by `leanAt(t)` radians on step t. Returns the ticks of its "spill" rows and the rows of the four sounds. */
const pourNight = (kind: string, steps: number, leanAt: (t: number) => number) => {
  const { night, world, thing } = nightHolding(kind);
  const from = world().sound.events.length;
  const spills: number[] = [];
  const ran: number[] = [];
  for (let t = 0; t < steps; t++) {
    carry(world().things, thing.id, "right", { p: AT, q: lean(leanAt(t)) });
    const tick = world().tick;
    night.engine.step(1);
    const spilt = world().things.happened.some((r) => r.what === "spill" && r.id === thing.id);
    if (spilt) spills.push(tick);
    // The bottle pours on a tick its level fell (the "spill" row) or drink left its mouth (the table's data.pourTick).
    if (spilt || thing.data.pourTick === tick) ran.push(tick);
  }
  return { thing, spills, ran, rows: mine(world().sound.events, from), world: world() };
};
/** The goes of a pour: its ticks, parted wherever more than POUR.holdSeconds passed with none. */
const goesOf = (ran: readonly number[]): [number, number][] => {
  const goes: [number, number][] = [];
  for (const t of ran) {
    const last = goes[goes.length - 1];
    if (last && t - last[1] <= HOLD_TICKS) last[1] = t;
    else goes.push([t, t]);
  }
  return goes;
};
/** What the sound is asked to write for those goes. */
const askedOf = (goes: readonly [number, number][]): string[] => goes.flatMap(([a, b]) => [`${a} play pour.stream`, `${b + HOLD_TICKS} stop pour.stream`, `${b + HOLD_TICKS} play pour.end`]);

describe("the four are on the list, have left the plan and wait with what a loose thing plays", () => {
  it("each has its pieces, no entry of the plan, a place on the loader's list of loose things and none ahead of the lines", () => {
    const plan = JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] };
    for (const id of IDS) {
      expect(SOUND.get(id), id).toBeDefined();
      expect(rankedOf(id).length, id).toBeGreaterThan(0);
      expect(plan.entries.some((e) => e.id === id), id).toBe(false);
      expect(PLAYED_BY_A_LOOSE_THING, id).toContain(id);
      expect(PLAYED_AHEAD, id).not.toContain(id);
    }
    expect(SOUND.get("pour.stream")?.loop).toBe(true);
    // What the table has no row for stays planned: a short pour. Until the table said the pour as an action with a
    // thing (src/scenes/table/pour.ts; Dec 15, 2026) pour.glug and pour.overflow stood here too: they are played now
    // (stepActivities; tests/sound.activity.test.ts).
    expect(plan.entries.some((e) => e.id === "pour.short")).toBe(true);
    for (const id of ["pour.glug", "pour.overflow"]) expect(plan.entries.some((e) => e.id === id), id).toBe(false);
  });
});

describe("the bottle poured from the player's hand", () => {
  it.each(POURING_KINDS.map((k) => [k]))("the %s tipped over 4 s: one looped stream from the first tick it loses drink, stopped POUR.holdSeconds after the last tick drink leaves its mouth, and the pour's end on that tick", (kind) => {
    // Upright for a second, over to 2.4 rad in 4 s, held there, and back.
    const { thing, spills, ran, rows } = pourNight(kind, 900, (t) => (t < 60 ? 0 : t < 300 ? ((t - 60) / 240) * 2.4 : t < 420 ? 2.4 : Math.max(0, 2.4 - ((t - 420) / 60) * 2.4)));
    expect(spills.length).toBeGreaterThan(5);
    // The table's rows come on ticks running: the bottle loses on each tick what it leans past.
    expect(spills.at(-1)! - spills[0]!).toBe(spills.length - 1);
    // What left the level runs out of the mouth at the mouth's flow (src/scenes/table/pour.ts, since Dec 15, 2026):
    // on ticks running, from the first "spill" row, for longer than the level falls. Until then the stream was held
    // to the "spill" rows alone and stopped while drink still ran.
    expect(ran[0]).toBe(spills[0]);
    expect(ran.at(-1)! - ran[0]!).toBe(ran.length - 1);
    expect(ran.length).toBeGreaterThan(spills.length);
    const stop = ran.at(-1)! + HOLD_TICKS;
    expect(said(rows)).toEqual([`${ran[0]} play pour.stream`, `${stop} stop pour.stream`, `${stop} play pour.end`]);
    const [stream, stopRow, end] = rows as [SoundEvent, SoundEvent, SoundEvent];
    expect(stream.loop).toBe(true);
    expect(stream.key).toBe(POUR_KEY);
    expect(stream.source).toBe(`thing:${thing.id}`);
    expect(stopRow.key).toBe(POUR_KEY);
    expect(stopRow.fadeTicks).toBe(Math.max(1, Math.round(POUR.fadeSeconds * hz)));
    expect(end.source).toBe(`thing:${thing.id}`);
    expect(end.loop).toBe(false);
    for (const row of [stream, end]) {
      expect(row.gain).toBeGreaterThan(0);
      expect(row.gain).toBeLessThanOrEqual(1);
      expect(row.take).toBeLessThan(rankedOf(row.id).length);
    }
    console.log(`MEASURED, ${kind}: ${spills.length} "spill" rows on ticks ${spills[0]} to ${spills.at(-1)} (${(spills.length / hz).toFixed(2)} s); drink left the mouth on ${ran.length} ticks, to ${ran.at(-1)}; the stream ${stop - spills[0]!} ticks (${((stop - spills[0]!) / hz).toFixed(2)} s), gain ${stream.gain.toFixed(3)}; pour.end on tick ${stop}, gain ${end.gain.toFixed(3)}`);
  }, 120000);

  it("drink that stops running for less than POUR.holdSeconds is one pour; for longer it is two, each with its stop row and its end", () => {
    // Over to 1.45 rad (some of it out), still for `still` steps, then on to 2.4 rad. What left the level in the first
    // go runs out of the mouth for some 6.3 s after the wrist is still (MEASURED: to step 497), so the wrist is held
    // still till just after that, or well after it.
    // RESTATED Dec 15, 2026, 11:45 PM MT by the table's second builder (the lead's B8200: the bottle's flow follows
    // its lean, src/scenes/table/pour.ts, POUR.riseRad): held still at 1.45 rad the bottle is within 0.2 rad of the
    // lean that holds what is left, so it lets less than its whole flow go and runs longer (was: to step 270). The
    // two still times were 160 and 200 steps and the nights 700; what is asked of the rows is as it was.
    const twoGoes = (still: number) => (t: number) => (t < 120 ? (t / 120) * 1.45 : t < 120 + still ? 1.45 : Math.min(2.4, 1.45 + ((t - 120 - still) / 120) * 0.95));
    const short = pourNight("whiskey_bottle", 900, twoGoes(384));
    const gapsShort = short.ran.slice(1).map((t, i) => t - short.ran[i]!).filter((g) => g > 1);
    expect(gapsShort.length).toBe(1);
    expect(gapsShort[0]!).toBeLessThan(HOLD_TICKS);
    expect(said(short.rows)).toEqual([`${short.ran[0]} play pour.stream`, `${short.ran.at(-1)! + HOLD_TICKS} stop pour.stream`, `${short.ran.at(-1)! + HOLD_TICKS} play pour.end`]);

    const long = pourNight("whiskey_bottle", 900, twoGoes(424));
    const second = long.ran.findIndex((t, i) => i > 0 && t - long.ran[i - 1]! > 1);
    expect(second).toBeGreaterThan(0);
    expect(long.ran[second]! - long.ran[second - 1]!).toBeGreaterThan(HOLD_TICKS);
    const firstStop = long.ran[second - 1]! + HOLD_TICKS;
    const lastStop = long.ran.at(-1)! + HOLD_TICKS;
    expect(said(long.rows)).toEqual([
      `${long.ran[0]} play pour.stream`, `${firstStop} stop pour.stream`, `${firstStop} play pour.end`,
      `${long.ran[second]} play pour.stream`, `${lastStop} stop pour.stream`, `${lastStop} play pour.end`,
    ]);
    console.log(`MEASURED, still 384 steps: drink ran ${JSON.stringify(goesOf(short.ran))}, a gap of ${gapsShort[0]} ticks inside it; still 424 steps: ${JSON.stringify(goesOf(long.ran))}`);
    expect(said(long.rows)).toEqual(askedOf(goesOf(long.ran)));
  }, 120000);

  it("only a bottle in a hand of the player pours: a glass in his hand, and a bottle no hand holds, do not", () => {
    const thing = (kind: string, heldBy: string | null) => ({ id: kind, kind, heldBy, where: heldBy ? "hand" : "table", p: [0, 1, 0], data: { fill: 0.2 } });
    const worldOf = (t: unknown) => ({ tick: 5, things: { list: [t], happened: [{ what: "spill", id: (t as { id: string }).id, at: [0, 1, 0], speed: 0.1, on: "felt" }] } }) as unknown as World;
    expect(pouringNow(worldOf(thing("whiskey_bottle", "right")))?.id).toBe("whiskey_bottle");
    expect(pouringNow(worldOf(thing("beer_bottle", "left")))?.id).toBe("beer_bottle");
    expect(pouringNow(worldOf(thing("glass", "right")))).toBeNull();
    expect(pouringNow(worldOf(thing("whiskey_bottle", null)))).toBeNull();
    expect(pouringNow(worldOf(thing("whiskey_bottle", "Sal")))).toBeNull();
    expect(pouringNow({ tick: 5 } as unknown as World)).toBeNull();
    // Drink leaving the mouth with no "spill" row on the tick (the table's data.pourTick): the bottle pours; not on
    // another tick, not a glass, and not a bottle at his mouth (data.sipTick: he drinks it, and no row is of drinking).
    const running = (kind: string, data: Record<string, number>) => ({ tick: 5, things: { list: [{ id: kind, kind, heldBy: "right", where: "hand", p: [0, 1, 0], data: { fill: 0.2, ...data } }], happened: [] } }) as unknown as World;
    expect(pouringNow(running("whiskey_bottle", { pourTick: 5 }))?.id).toBe("whiskey_bottle");
    expect(pouringNow(running("beer_bottle", { pourTick: 5 }))?.id).toBe("beer_bottle");
    expect(pouringNow(running("whiskey_bottle", { pourTick: 4 }))).toBeNull();
    expect(pouringNow(running("glass", { pourTick: 5 }))).toBeNull();
    expect(pouringNow(running("whiskey_bottle", { pourTick: 5, sipTick: 5 }))).toBeNull();
    const drunk = worldOf({ ...thing("whiskey_bottle", "right"), data: { fill: 0.2, sipTick: 5 } });
    expect(pouringNow(drunk)).toBeNull();
    // The bottle held upright the whole time: the table says no "spill", and nothing sounds.
    const upright = pourNight("whiskey_bottle", 200, () => 0);
    expect(upright.spills).toEqual([]);
    expect(upright.rows).toEqual([]);
  }, 120000);
});

describe("the ranking card picked up and put down", () => {
  it("sounds once on the tick a hand takes it, not while it is carried, and once on the tick it is at rest on the table again", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    for (let t = 0; t < 300; t++) night.engine.step(1);
    const world = (): World => night.engine.world;
    const card = world().things.list.find((t) => t.kind === "ranking_card" && t.where !== "away") as Thing;
    expect(card).toBeDefined();
    expect(card.where).toBe("table");
    const from = world().sound.events.length;
    const up: [number, number, number] = [card.p[0], card.p[1] + 0.12, card.p[2]];
    const taken = world().tick;
    expect(hold(world().things, card.id, "right", { p: up, q: [0, 0, 0, 1] })).toBe(true);
    for (let t = 0; t < 90; t++) {
      carry(world().things, card.id, "right", { p: up, q: [0, 0, 0, 1] });
      night.engine.step(1);
    }
    expect(said(mine(world().sound.events, from))).toEqual([`${taken} play card.ranking`]);
    expect(mine(world().sound.events, from)[0]!.source).toBe(`thing:${card.id}`);
    release(world().things, card.id, [0, 0, 0]);
    const letGo = world().tick;
    // The table says no "landed" for it: it goes home along a path and is on the table again.
    let down = -1;
    let landedRows = 0;
    for (let t = 0; t < 240; t++) {
      const tick = world().tick;
      night.engine.step(1);
      landedRows += world().things.happened.filter((r) => r.what === "landed" && r.id === card.id).length;
      if (down < 0 && card.where === "table" && card.data.path !== true) down = tick;
    }
    expect(down).toBeGreaterThan(letGo);
    const rows = mine(world().sound.events, from);
    expect(said(rows)).toEqual([`${taken} play card.ranking`, `${down} play card.ranking`]);
    for (const row of rows) {
      expect(row.gain).toBeGreaterThan(0);
      expect(row.gain).toBeLessThanOrEqual(1);
      expect(row.loop).toBe(false);
    }
    console.log(`MEASURED, the ranking card: taken on tick ${taken}, let go from 0.12 m on tick ${letGo}, at rest on the table on tick ${down} (${landedRows} "landed" rows of the table's); card.ranking on ticks ${rows.map((r) => r.tick).join(" and ")}`);
  }, 120000);
});

describe("the dice shaken in the hand", () => {
  /** A night in which a die in the hand is at AT + `offAt(t)` metres along x on step t. Returns the dice.shake ticks and the tick of the first step. */
  const shakeNight = (steps: number, offAt: (t: number) => number) => {
    const { night, world, thing } = nightHolding("die");
    const from = world().sound.events.length;
    const first = world().tick;
    for (let t = 0; t < steps; t++) {
      carry(world().things, thing.id, "right", { p: [AT[0] + offAt(t), AT[1], AT[2]], q: [0, 0, 0, 1] });
      night.engine.step(1);
    }
    const rows = mine(world().sound.events, from);
    return { thing, first, rows };
  };
  /** Back and forth: `step` metres a tick, turning every `every` ticks. */
  const zigzag = (step: number, every: number) => (t: number) => {
    const phase = t % (2 * every);
    return step * (phase < every ? phase : 2 * every - phase);
  };

  it("back and forth at 1.2 m/s, a turn every 3 ticks: dice.shake on the third turn, then not again inside DICE_SHAKE.restSeconds", () => {
    const { thing, first, rows } = shakeNight(240, zigzag(0.02, 3));
    expect(0.02 * hz).toBeGreaterThanOrEqual(DICE_SHAKE.speedMps);
    expect(rows.length).toBeGreaterThanOrEqual(2);
    expect(rows.every((r) => r.id === "dice.shake" && r.action === "play" && r.source === `thing:${thing.id}`)).toBe(true);
    // The die's first step in the hand is only remembered; its way is known from the second; turns come every 3 ticks after.
    expect(rows[0]!.tick - first).toBeLessThanOrEqual(Math.ceil(DICE_SHAKE.windowSeconds * hz));
    const rest = Math.round(DICE_SHAKE.restSeconds * hz);
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i]!.tick - rows[i - 1]!.tick).toBeGreaterThanOrEqual(rest);
      expect(rows[i]!.tick - rows[i - 1]!.tick).toBeLessThan(rest + 3 * DICE_SHAKE.turns + 1);
    }
    for (const row of rows) {
      expect(row.gain).toBeGreaterThan(0);
      expect(row.gain).toBeLessThanOrEqual(1);
    }
    console.log(`MEASURED, the die shaken for 240 ticks from tick ${first}: dice.shake on ticks ${rows.map((r) => r.tick).join(", ")}`);
  }, 120000);

  it("a die held still, carried slowly back and forth, or carried fast one way is not shaken", () => {
    expect(shakeNight(180, () => 0).rows).toEqual([]);
    expect(0.005 * hz).toBeLessThan(DICE_SHAKE.speedMps);
    expect(shakeNight(180, zigzag(0.005, 3)).rows).toEqual([]);
    expect(shakeNight(12, (t) => 0.02 * t).rows).toEqual([]);
  }, 120000);
});
