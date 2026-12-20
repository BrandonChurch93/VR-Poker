// A LOOSE THING SOUNDS WHERE IT LANDS (src/sound/things.ts; the sound builder, Dec 15, 2026).
//
// The table says what a loose thing did as a row of world.things.happened; the sound system reads the row on
// the tick it is said and writes the bought sound THING_SOUNDS names for it, at the row's place, its force
// from the row's speed. Here the table's own step runs in Node, a thing is held and let go as the table's
// own tests do it (`hold`, `release`), and the log is read: which sound, on which tick, where, how loud.
// Asserted by ticks. MEASURED in Node; how any of it sounds, and a headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { createRandom } from "../src/core/random";
import { makeSystems } from "../src/core/systems";
import { emptyWorld, noTurn, stillInputs, type Ctx, type SoundEvent, type Thing, type ThingHappening, type Vec3, type World } from "../src/core/world";
import { HAND, TABLE, cardOfThing, dealCard, hold, kindOf, makeThing, pathEnd, release, reservedForDealer, system as tableSystem } from "../src/scenes/table";
import { mouthOf } from "../src/scenes/table/peanut";
import { SOUND } from "../src/sound/book";
import { PLAYED_AHEAD, PLAYED_BY_A_LOOSE_THING, loadRank } from "../src/sound/loader";
import { forceOfSpeed, gainOfForce, rankedOf } from "../src/sound/log";
import { trimDbOf } from "../src/sound/levels";
import { createSoundSystem } from "../src/sound/system";
import { THING_SOUNDS, soundsOfThings, stepThings, type ThingSound } from "../src/sound/things";
import { TUNING } from "../src/sound/tuning";

const clock = clockNumbers();
const hz = clock.tickHz;
const Y = TABLE.feltY;
const IDS = new Set(THING_SOUNDS.map((r) => r.id));
type Said = { tick: number; h: ThingHappening };
type Heard = { tick: number; id: string; at: Vec3 | null; gain: number };

/** The table alone, stepped in Node, with the sound's reading of its rows after each step. */
const room = (table: readonly ThingSound[] = THING_SOUNDS) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  tableSystem.init(world, ctx);
  let tick = 0;
  const said: Said[] = [];
  const step = (n = 1) => {
    for (let i = 0; i < n; i++, tick++) {
      world.tick = tick;
      tableSystem.step(world, stillInputs(tick, config), tick, ctx);
      for (const h of world.things.happened) if (h.what !== "dealt") said.push({ tick, h: { ...h, at: [h.at[0], h.at[1], h.at[2]] } });
      stepThings(world, ctx, table);
    }
  };
  step(3);
  const own = (kind: string): Thing => {
    const t = world.things.list.find((g) => g.kind === kind && g.owner === "You");
    if (!t) throw new Error(`no ${kind} of the player's on the table`);
    return t;
  };
  const made = (kind: string, data: Thing["data"] = {}): Thing => makeThing(world.things, kind, [0.05, Y + kindOf(kind).size[1] / 2, 0.2], { data });
  /** Held at `from` and let go there at `v`, then so many ticks. */
  const letGo = (t: Thing, from: Vec3, v: Vec3, ticks = 300) => {
    if (!hold(world.things, t.id, "right", { p: from, q: noTurn() })) throw new Error(`${t.id} cannot be held`);
    release(world.things, t.id, v);
    step(ticks);
  };
  const heard = (): Heard[] => world.sound.events.filter((e) => IDS.has(e.id)).map((e) => ({ tick: e.tick, id: e.id, at: e.at ? [e.at[0], e.at[1], e.at[2]] : null, gain: e.gain }));
  /** One of the table's own of a kind, whoever's it is (a card of the deck). */
  const any = (kind: string): Thing => {
    const t = world.things.list.find((g) => g.kind === kind);
    if (!t) throw new Error(`no ${kind} on the table`);
    return t;
  };
  const at = (kind: string): Vec3 => {
    const g = own(kind);
    return [g.p[0], g.p[1], g.p[2]];
  };
  /** Where one of the table's own of a kind stands, whoever's it is. */
  const place = (kind: string): Vec3 => {
    const g = any(kind);
    return [g.p[0], g.p[1], g.p[2]];
  };
  return { world, ctx, step, said, own, any, made, letGo, heard, at, place, now: () => tick };
};
type Room = ReturnType<typeof room>;

/** The level of a row of the log, against the level its happening's speed gives: inside the seeded spread. */
const levelOffDb = (h: Heard, speed: number | null): number => {
  const force = speed === null ? TUNING.plainForce : forceOfSpeed(h.id, speed);
  const plain = Math.min(1, gainOfForce(force) * Math.pow(10, trimDbOf(h.id, config.mix) / 20));
  return Math.abs(20 * Math.log10(h.gain / plain));
};
const levelHolds = (h: Heard, speed: number | null) =>
  expect(levelOffDb(h, speed), `${h.id} at tick ${h.tick}: decibels from the level of its speed`).toBeLessThanOrEqual(TUNING.levelSpreadDb + 0.01);
/** Every row heard stands on the tick and at the place of a row the table said, and at that row's level. */
const eachOnItsRow = (r: Room) => {
  for (const h of r.heard()) {
    const rows = r.said.filter((s) => s.tick === h.tick && h.at !== null && s.h.at.every((v, k) => Math.abs(v - h.at![k]!) < 1e-9));
    expect(rows.length, `${h.id} at tick ${h.tick} stands on a row of the table`).toBeGreaterThan(0);
    // Two rows may stand at one place on one tick (a glass tipped and hit): the level is that of one of them.
    const off = Math.min(...rows.map((s) => levelOffDb(h, s.h.speed > 0 ? s.h.speed : null)));
    expect(off, `${h.id} at tick ${h.tick}: decibels from the level of its row's speed`).toBeLessThanOrEqual(TUNING.levelSpreadDb + 0.01);
  }
};
const line = (name: string, r: Room) =>
  console.log(`MEASURED ${name}: the table said ${r.said.map((s) => `${s.tick} ${s.h.what} ${s.h.id} on ${s.h.on} ${s.h.speed.toFixed(2)}`).join("; ") || "nothing"} | heard ${r.heard().map((h) => `${h.tick} ${h.id} ${h.gain.toFixed(3)}`).join("; ") || "nothing"}`);

/** A case: what is let go, and the sounds of THING_SOUNDS the log then holds, in order. */
interface Case {
  name: string;
  go: (r: Room) => void;
  hears: string[];
}
const OFF_EDGE: Vec3 = [0, 0.3, 1.0];
const CASES: Case[] = [
  { name: "a peanut let go over the ashtray", go: (r) => { const a = r.at("ashtray"); r.letGo(r.made("peanut"), [a[0], a[1] + 0.25, a[2]], [0, 0, 0]); }, hears: ["peanut.ashtray", "peanut.land"] },
  { name: "a peanut let go over the player's glass, half full", go: (r) => { const a = r.at("glass"); r.letGo(r.made("peanut"), [a[0], a[1] + 0.3, a[2]], [0, 0, 0]); }, hears: ["peanut.plop"] },
  { name: "a peanut let go over the player's glass, empty", go: (r) => { r.own("glass").data.fill = 0; const a = r.at("glass"); r.letGo(r.made("peanut"), [a[0], a[1] + 0.3, a[2]], [0, 0, 0]); }, hears: [] },
  { name: "a peanut let go 0.3 m over the felt (it lands twice inside half a second)", go: (r) => r.letGo(r.made("peanut"), [0, Y + 0.3, 0.1], [0, 0, 0]), hears: ["peanut.land"] },
  { name: "a peanut pushed off the table's edge", go: (r) => r.letGo(r.made("peanut"), [0, Y + 0.3, 0.5], OFF_EDGE), hears: ["peanut.land"] },
  { name: "a die tossed onto the felt (it lands three times)", go: (r) => r.letGo(r.own("die"), [0.1, Y + 0.2, 0.4], [-0.2, -0.3, -1.5]), hears: ["dice.roll"] },
  { name: "a die pushed off the table's edge", go: (r) => r.letGo(r.own("die"), [0, Y + 0.3, 0.5], OFF_EDGE), hears: ["dice.floor"] },
  { name: "a die thrown at the wall", go: (r) => r.letGo(r.own("die"), [0, Y + 0.5, 0.5], [0, 2, 8]), hears: ["drop.wall", "dice.floor"] },
  { name: "a second glass let go over the rail", go: (r) => r.letGo(r.made("glass", { fill: 0.5 }), [0, Y + 0.2, TABLE.radius - 0.04], [0, 0, 0]), hears: ["glass.down_wood"] },
  { name: "a second glass let go over the felt", go: (r) => r.letGo(r.made("glass", { fill: 0.5 }), [0, Y + 0.15, 0.1], [0, 0, 0]), hears: ["glass.down_felt"] },
  // The table breaks a glass that meets the floor at BREAK.hardMps or more (src/scenes/table/things.ts, Dec 15, 2026):
  // off the table's edge it breaks. Its smash is the table's action (stepActivities; tests/sound.breaksays.test.ts);
  // of THING_SOUNDS it has nothing, on the tick it breaks and when what is left of it comes down again. Until then
  // this case heard glass.bounce.
  { name: "a second glass pushed off the table's edge (it breaks: no sound of a glass that lands)", go: (r) => r.letGo(r.made("glass", { fill: 0.5 }), [0, Y + 0.3, 0.5], OFF_EDGE), hears: [] },
  { name: "a second glass let go 0.15 m over the floor beside the table (under the speed that breaks it)", go: (r) => r.letGo(r.made("glass", { fill: 0 }), [-0.3, 0.15 + kindOf("glass").size[1] / 2, 1.3], [0, 0, 0]), hears: ["glass.bounce"] },
  { name: "the player's own glass let go over the felt (it goes to its place by a way: the table says no row)", go: (r) => r.letGo(r.own("glass"), [0.2, Y + 0.15, 0.1], [0, 0, 0]), hears: [] },
  { name: "the whiskey bottle let go over the felt", go: (r) => r.letGo(r.own("whiskey_bottle"), [0, Y + 0.25, 0.1], [0, 0, 0]), hears: ["bottle.down"] },
  { name: "a beer bottle let go over the felt", go: (r) => r.letGo(r.made("beer_bottle"), [0, Y + 0.25, 0.1], [0, 0, 0]), hears: ["beer.down"] },
  { name: "a beer bottle let go over the rail", go: (r) => r.letGo(r.made("beer_bottle"), [0, Y + 0.25, TABLE.radius - 0.04], [0, 0, 0]), hears: ["beer.down"] },
  { name: "the car keys let go over the felt", go: (r) => r.letGo(r.own("keys"), [0, Y + 0.25, 0.1], [0, 0, 0]), hears: ["keys.drop"] },
  { name: "the lighter let go over the felt", go: (r) => r.letGo(r.own("lighter"), [0.2, Y + 0.2, 0.3], [0, 0, 0]), hears: ["drop.felt"] },
  { name: "the lighter pushed off the table's edge", go: (r) => r.letGo(r.own("lighter"), [0, Y + 0.3, 0.5], OFF_EDGE), hears: ["drop.metal_floor"] },
  { name: "the lighter thrown at the wall", go: (r) => r.letGo(r.own("lighter"), [0, Y + 0.5, 0.5], [0, 2, 8]), hears: ["drop.wall", "drop.metal_floor"] },
  { name: "a camera pushed off the table's edge", go: (r) => r.letGo(r.made("camera"), [0, Y + 0.3, 0.5], OFF_EDGE), hears: ["drop.plastic_floor"] },
  { name: "a boombox pushed off the table's edge", go: (r) => r.letGo(r.made("boombox"), [0, Y + 0.3, 0.6], OFF_EDGE), hears: ["drop.plastic_floor"] },
  // The beer case (on its crate at the player's left). The glass is knocked over by it, bumps it, and goes to the floor.
  // (It broke on the floor since the table breaks glasses, Dec 15, 2026: until then glass.bounce was heard third.)
  { name: "a second glass thrown at the beer case", go: (r) => { const a = r.place("beer_case"); r.letGo(r.made("glass"), [a[0] + 0.4, a[1], a[2]], [-3, 0, 0]); }, hears: ["glass.tip", "beer.crate"] },
  { name: "the beer case lifted 0.1 m and let go", go: (r) => { const a = r.place("beer_case"); r.letGo(r.any("beer_case"), [a[0], a[1] + 0.1, a[2]], [0, 0, 0]); }, hears: ["beer.crate"] },
  { name: "a die let go over the beer case (too light to shift the bottles)", go: (r) => { const a = r.place("beer_case"); r.letGo(r.own("die"), [a[0], a[1] + 0.3, a[2]], [0, 0, 0]); }, hears: [] },
];

describe("a loose thing sounds where it lands (src/sound/things.ts)", () => {
  it("names only sounds of the list that have a kept piece, and no money (the table says money itself)", () => {
    for (const row of THING_SOUNDS) {
      expect(SOUND.get(row.id), row.id).toBeTruthy();
      expect(rankedOf(row.id).length, `${row.id} has a kept piece`).toBeGreaterThan(0);
      for (const kind of [...row.kinds, ...(row.onKinds ?? [])]) {
        expect(() => kindOf(kind), `${row.id}: the table has the kind ${kind}`).not.toThrow();
        expect(["roll", "stack", "bill"], `${row.id} is not money's`).not.toContain(kind);
      }
    }
    expect(THING_SOUNDS.length).toBe(25); // 22 and the three struck lines (glass, whiskey, beer on the rail)
    expect(IDS.size).toBe(21);
  });

  for (const c of CASES) {
    it(`${c.name}: ${c.hears.length ? c.hears.join(", then ") : "nothing sounds"}`, () => {
      const r = room();
      c.go(r);
      line(c.name, r);
      expect(r.heard().map((h) => h.id)).toEqual(c.hears);
      eachOnItsRow(r);
      // With an empty table of sounds the same letting go writes none of them: the rows are this file's alone.
      const silent = room([]);
      c.go(silent);
      expect(silent.heard()).toEqual([]);
      expect(silent.said.length, "the table says the same with and without the sounds").toBe(r.said.length);
    });
  }

  it("a card still in the dealer's deck cannot be held or thrown and makes no floor sound", () => {
    const r = room();
    const card = r.any("card");
    const position = [...card.p];
    expect(card.data.spot).toBe("deck");
    expect(reservedForDealer(r.world.things, card)).toBe(true);
    expect(() => r.letGo(card, [0, Y + 0.3, 0.6], [0, 1, 4])).toThrowError(`${card.id} cannot be held`);
    r.step(300);
    expect(card).toMatchObject({ heldBy: null, where: "table", p: position, data: { spot: "deck" } });
    expect(r.said.filter(({ h }) => h.id === card.id && h.what === "landed" && h.on === "floor")).toEqual([]);
    expect(r.heard()).toEqual([]);
  });

  it("a dealt card thrown off the table: cards.floor once at the landing tick, position and force", () => {
    const toss = (r: Room) => {
      // Deal the same card the deck test could not lift. Let the table finish its flight and slide.
      const card = r.any("card");
      expect(dealCard(r.world.things, cardOfThing(card), "You", 2, r.now(), clock)).toBe(card);
      r.step(pathEnd(card) - r.now() + 1);
      expect(card).toMatchObject({ owner: "You", where: "table", asleep: true, data: { spot: "row", slot: 2 } });
      expect(reservedForDealer(r.world.things, card)).toBe(false);
      const start = r.now();
      r.letGo(card, [0, Y + 0.3, 0.6], [0, 1, 4]);
      const floors = r.said.filter(({ tick, h }) => tick >= start && h.id === card.id && h.what === "landed" && h.on === "floor");
      expect(floors).toHaveLength(1);
      expect(floors[0]!.h.speed).toBeGreaterThan(0);
      return floors[0]!;
    };
    const r = room();
    const floor = toss(r);
    line("a dealt card thrown off the table", r);
    const heard = r.heard();
    expect(heard.map(h => h.id)).toEqual(["cards.floor"]);
    expect(heard[0]).toMatchObject({ tick: floor.tick, at: floor.h.at });
    expect(r.world.sound.events.filter(e => e.id === "cards.floor").map(e => e.action)).toEqual(["play"]);
    levelHolds(heard[0]!, floor.h.speed);
    eachOnItsRow(r);
    const silent = room([]);
    expect(toss(silent)).toEqual(floor);
    expect(silent.heard()).toEqual([]);
    expect(silent.said).toEqual(r.said);
  });

  it("a peanut brought to the player's mouth: peanut.crunch on the tick it is eaten, at his mouth, at plain force", () => {
    const r = room();
    const p = r.made("peanut");
    const mouth = mouthOf(r.world);
    expect(hold(r.world.things, p.id, "right", { p: mouth, q: noTurn() })).toBe(true);
    p.p = [mouth[0], mouth[1], mouth[2]];
    r.step(5);
    line("a peanut at the mouth", r);
    const eaten = r.said.filter((s) => s.h.what === "eaten");
    expect(eaten.length).toBe(1);
    const heard = r.heard();
    expect(heard.map((h) => h.id)).toEqual(["peanut.crunch"]);
    expect(heard[0]!.tick).toBe(eaten[0]!.tick);
    expect(heard[0]!.at).toEqual(eaten[0]!.h.at);
    levelHolds(heard[0]!, null);
  });

  it("a second glass thrown into a man's glass: one glass.tip and one glass.clink on the tick they meet, and no setting down of a glass that lies", () => {
    const r = room();
    const sal = r.world.things.list.find((t) => t.id === "glass.Sal")!;
    r.letGo(r.made("glass", { fill: 0.5 }), [sal.p[0] + 0.3, sal.p[1] + 0.02, sal.p[2] + 0.3], [-1.5, 0, -1.5]);
    line("a glass into a glass", r);
    const tipped = r.said.filter((s) => s.h.what === "tipped");
    const met = r.said.filter((s) => s.h.what === "hit" && r.world.things.list.some((t) => t.id === s.h.on && t.kind === "glass"));
    expect(tipped.length, "glasses the table says tipped").toBeGreaterThanOrEqual(1);
    expect(met.length, "a glass said to hit a glass").toBeGreaterThanOrEqual(1);
    const heard = r.heard();
    expect(heard.filter((h) => h.id === "glass.tip").map((h) => h.tick)).toEqual([tipped[0]!.tick]);
    expect(heard.filter((h) => h.id === "glass.clink").map((h) => h.tick)).toEqual([met[0]!.tick]);
    expect(heard.filter((h) => h.id === "glass.down_felt" || h.id === "glass.down_wood"), "a lying glass is not set down").toEqual([]);
    eachOnItsRow(r);
  });

  it("two dice let go together are one roll; a die let go after the roll's 1.5 s is a second one", () => {
    const r = room();
    const one = r.own("die");
    const two = r.world.things.list.find((t) => t.kind === "die" && t.id !== one.id) ?? r.made("die");
    hold(r.world.things, one.id, "right", { p: [0.1, Y + 0.2, 0.4], q: noTurn() });
    hold(r.world.things, two.id, "left", { p: [0.16, Y + 0.2, 0.4], q: noTurn() });
    release(r.world.things, one.id, [-0.2, -0.3, -1.5]);
    release(r.world.things, two.id, [-0.2, -0.3, -1.4]);
    r.step(200);
    const landings = r.said.filter((s) => s.h.what === "landed" && s.h.on === "felt" && s.h.speed > 0);
    const first = r.heard();
    expect(new Set(landings.map((s) => s.h.id)).size, "both dice landed on the felt").toBe(2);
    expect(landings.length).toBeGreaterThan(2);
    expect(first.map((h) => h.id)).toEqual(["dice.roll"]);
    expect(first[0]!.tick).toBe(landings[0]!.tick);
    r.letGo(one, [0.1, Y + 0.2, 0.4], [-0.2, -0.3, -1.5]);
    const both = r.heard();
    line("two dice, then one", r);
    expect(both.map((h) => h.id)).toEqual(["dice.roll", "dice.roll"]);
    expect(both[1]!.tick - both[0]!.tick).toBeGreaterThanOrEqual(Math.round(1.5 * hz));
  });

  it("reads a row purely: a hit said either way round, no sound for a speed of 0, for a thing it does not know or for a kind no row names", () => {
    const r = room();
    const peanut = r.made("peanut");
    const ashtray = r.own("ashtray");
    const stack = r.world.things.list.find((t) => t.kind === "stack") ?? r.made("stack");
    const say = (rows: ThingHappening[]) => {
      r.world.things.happened = rows;
      return soundsOfThings(r.world, hz).map((s) => `${s.id}@${s.speed}`);
    };
    const at: Vec3 = [0.1, Y, 0.1];
    expect(say([{ what: "hit", id: peanut.id, at, speed: 2, on: ashtray.id }])).toEqual(["peanut.ashtray@2"]);
    expect(say([{ what: "hit", id: ashtray.id, at, speed: 2, on: peanut.id }])).toEqual(["peanut.ashtray@2"]);
    expect(say([{ what: "landed", id: peanut.id, at, speed: 0, on: "felt" }])).toEqual([]);
    expect(say([{ what: "landed", id: "nothing.9", at, speed: 2, on: "felt" }])).toEqual([]);
    expect(say([{ what: "landed", id: stack.id, at, speed: 2, on: "felt" }]), "money is the table's to say").toEqual([]);
    expect(say([{ what: "landed", id: ashtray.id, at, speed: 2, on: "felt" }]), "no row names an ashtray that lands").toEqual([]);
    expect(say([{ what: "hit", id: peanut.id, at, speed: 3, on: "Sal" }]), "a thing on a man is the shop's to say").toEqual([]);
    // Two landings of a peanut on one tick are one sound; the same two with a table that has no `once` are two.
    const twice: ThingHappening[] = [{ what: "landed", id: peanut.id, at, speed: 2, on: "felt" }, { what: "landed", id: peanut.id, at, speed: 1, on: "floor" }];
    expect(say(twice)).toEqual(["peanut.land@2"]);
    r.world.things.happened = twice;
    expect(soundsOfThings(r.world, hz, [{ what: "landed", kinds: ["peanut"], id: "peanut.land" }]).length).toBe(2);
    r.world.things.happened = [];
    expect(soundsOfThings(r.world, hz)).toEqual([]);
  });

  it("a night nobody plays in holds no row of a loose thing: the log is the same, row for row, with and without the table of sounds", () => {
    const night = (thingSounds?: readonly ThingSound[]) => {
      const systems = makeSystems().systems.map((s) => (s.slot === "sound" ? createSoundSystem({ thingSounds }) : s));
      return createEngine({ seed: 3, mode: "capture", preset: "night.first", config, systems, autoplay: true }).step(6000).sound.events as SoundEvent[];
    };
    const withThem = night();
    const without = night([]);
    console.log(`MEASURED a night of 6,000 ticks, seed 3, no player: ${withThem.length} rows with the table of sounds, ${without.length} without`);
    expect(withThem.length).toBeGreaterThan(100);
    expect(JSON.stringify(withThem)).toBe(JSON.stringify(without));
  });

  it("fingers in the peanut bowl: peanut.bowl on the tick an empty hand closes in the bowl, at the bowl, at plain force; one a peanut taken, none for a hand that stays closed or closes beside it", () => {
    const r = room();
    const bowl = r.any("peanut_bowl");
    const hand = r.world.hands.right;
    const o = HAND.gripOffset;
    const handAt = (at: Vec3) => void (hand.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] });
    const open = () => { hand.pinch = 0; hand.curl = [0, 0, 0, 0, 0]; };
    const bowls = () => r.world.sound.events.filter((e) => e.id === "peanut.bowl");
    const peanuts = () => r.world.things.list.filter((t) => t.kind === "peanut" && t.where !== "away").length;
    const inBowl: Vec3 = [bowl.p[0], bowl.p[1] + 0.03, bowl.p[2]];
    open(); handAt(inBowl); r.step(5);
    expect([peanuts(), bowls().length], "an open hand in the bowl").toEqual([0, 0]);
    hand.pinch = 1;
    const closedOn = r.now();
    r.step(1);
    expect([peanuts(), bowls().length], "the tick the hand closed in the bowl").toEqual([1, 1]);
    const first = bowls()[0]!;
    expect(first.tick).toBe(closedOn);
    expect(first.action).toBe("play");
    expect(first.at).toEqual([bowl.p[0], bowl.p[1], bowl.p[2]]);
    levelHolds({ tick: first.tick, id: first.id, at: null, gain: first.gain }, null);
    r.step(30);
    expect(bowls().length, "the hand stays closed").toBe(1);
    // He lets the peanut fall beside the bowl, opens and closes again in the bowl: a second peanut, a second sound.
    const held = r.world.things.list.find((t) => t.kind === "peanut" && t.heldBy !== null);
    if (held) release(r.world.things, held.id, [0, 0, 0]);
    open(); r.step(3);
    hand.pinch = 1; r.step(1);
    expect(bowls().length, "opened and closed again in the bowl").toBe(2);
    open(); handAt([bowl.p[0] - 0.2, bowl.p[1] + 0.03, bowl.p[2]]); r.step(3);
    hand.pinch = 1; r.step(3);
    expect(bowls().length, "closed 0.2 m beside the bowl").toBe(2);
    // With a made-up table of sounds (a test's own rows) the bowl is silent too.
    const silent = room([]);
    const h2 = silent.world.hands.right;
    h2.pinch = 0; h2.curl = [0, 0, 0, 0, 0]; h2.wrist = { p: [inBowl[0] - o[0], inBowl[1] - o[1], inBowl[2] - o[2]], q: [0, 0, 0, 1] };
    silent.step(3); h2.pinch = 1; silent.step(2);
    expect(silent.world.things.list.filter((t) => t.kind === "peanut").length).toBe(1);
    expect(silent.world.sound.events.length).toBe(0);
    console.log(`MEASURED fingers in the bowl: the hand closed on tick ${closedOn}; peanut.bowl on tick ${first.tick} at (${first.at!.map((v) => v.toFixed(3)).join(", ")}), gain ${first.gain.toFixed(3)}; ${bowls().length} sounds for 2 peanuts taken, 0 for a hand that stayed closed or closed beside the bowl`);
  });

  it("is asked for when the player comes to it and not ahead of the lines: every sound that only a loose thing plays is on the loader's list of them", () => {
    const planned = new Set((JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] }).entries.map((e) => e.id));
    for (const id of IDS) expect(planned.has(id), `${id} left the plan`).toBe(false);
    // peanut.bowl is the one that is no row of the table's: the peanut made says it (`takenFromTheBowl`). The lighter's wheel
    // is read from the shop's row of its flame (`stepLighter`; tests/sound.lighter.test.ts). A peanut on a man's head or
    // jacket (peanut.head, peanut.leather) is read from the table's "hit" row in src/sound/peanutman.ts
    // (tests/sound.peanutman.test.ts; Dec 15, 2026). The pour, the ranking card and the dice shaken are read from the table's
    // "spill" rows and the things the player's hands hold (`stepPour`, `stepTaken`; tests/sound.pour.test.ts). The player's
    // chair as he gets up is read from the game's `player_left` (`stepLeft`; tests/sound.activity.test.ts).
    // The breaks, the cap, the shell and the short pour are the tables' actions (`stepActivities`; tests/sound.breaksays.test.ts).
    // The ash is read from the shop's state of the player's cigar (`stepCigarOut`; tests/sound.cigarsays.test.ts; Dec 16, 2026).
    for (const id of PLAYED_BY_A_LOOSE_THING) {
      expect(IDS.has(id) || ["peanut.bowl", "lighter.strike", "lighter.flame", "lighter.close", "peanut.head", "peanut.leather", "pour.stream", "pour.end", "card.ranking", "dice.shake", "chair.scrape", "pour.glug", "pour.overflow", "glass.smash", "bottle.smash", "beer.smash", "beer.cap", "peanut.crack", "pour.short", "cigar.cut", "cigar.light", "lighter.open", "lighter.miss", "cigar.ash"].includes(id), id).toBe(true);
      expect(PLAYED_AHEAD, id).not.toContain(id);
      expect(loadRank(id, "sound").ahead, id).toBeUndefined();
    }
    // The three that a line of the game's own plays too (a man's glass after a sip, the keys staked, the keys handled) stay ahead.
    expect([...IDS].filter((id) => !PLAYED_BY_A_LOOSE_THING.includes(id)).sort()).toEqual(["glass.down_felt", "keys.drop", "keys.handle"]);
  });
});
