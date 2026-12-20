// THE THINGS' SOUNDS BY REAL HANDS IN THE WHOLE GAME (the lead's B8418, Dec 16, 2026: "prove as many free-hand
// sounds as possible, fix missing triggers at source. Use no paid calls and no silent replacements").
// Every row here is the joined game (startNight: the engine, the table, the men, the shop, the sound) with the
// hands' own scripted source: the hand reaches, takes, puts, drops and throws as src/hands/sources/scripted.ts
// moves it, the table's step is the real one, and the sound only listens. A bar is a tick: the sound's row stands
// on the tick of the table's own row (or, for a thing set down with no row, on the first tick it is at rest).
// Seconds are printed as measures. A real headset is UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Quat, SoundEvent, Thing, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { scriptFor } from "../src/hands/player-script";
import { tablePort } from "../src/hands/table-port";
import { lampPlaces } from "../src/scenes/room/room";
import { capPointOf } from "../src/scenes/table/beer";
import { mouthOf } from "../src/scenes/table/peanut";
import { mouthPointOf, rimOf } from "../src/scenes/table/pour";
import { gripPointOf, reservedForDealer } from "../src/scenes/table/queries";
import { handOf, rowCardPose } from "../src/scenes/table/cards";
import { insideReach, TABLE } from "../src/scenes/table/layout";
import { isFree } from "../src/scenes/table/things";
import { DICE_SHAKE, KEYS_HAND, POUR } from "../src/sound/things";

interface Said { tick: number; what: string; cue: string; id: string; on: string; speed: number }
interface Rest { tick: number; on: string; where: string }
type Step = Parameters<ReturnType<typeof scriptedHands>["add"]>[0][number];

/** The sounds this file reads: every one a loose thing or the player's wrist makes. The men's and the room's own go on beside them. */
const MINE = /^(drop\.|dice\.|cards\.floor|card\.ranking|glass\.|bottle\.|beer\.|pour\.|keys\.|peanut\.|watch\.|lamp\.)/;

/** The most ticks a bought thing is waited for (40 s, as tools/phase7take.mjs waits for its buy): a safety stop, never the bar. */
const CAMERA_MOST_TICKS = 2400;

/** A wrist led to a place over so many ticks (the way of tests/shop.by-hands.test.ts): closed, pinched, or as the source has the fingers. */
/** `letGo`: the source says the hand holds nothing (an open hand: what it held is let go at the hand's own speed). */
interface Leg { side: "left" | "right"; to: [number, number, number]; ticks: number; close?: boolean; pinch?: number; letGo?: boolean }

/**
 * night.later, seed 1987, the hands' scripted source from the first tick. `press` is pressed once, on tick 30 (a
 * thing bought in the game's own shop: no money of anyone's). `lead` leads a wrist through places from the next tick.
 */
const nightByHands = (press: string | null = null, preset = "night.later", seed = 1987) => {
  const night = startNight({ preset, seed });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let legs: Leg[] = [];
  let legsFrom = 0;
  let legsStart: [number, number, number] | null = null;
  /** A hand led by what it sees (the wrist's place and turn written on the hands' own inputs, tick by tick), or none. */
  let driver: ((inputs: Inputs, w: Readonly<World>) => void) | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (press !== null && n === 30) inputs.presses.push(press);
      let k = n - legsFrom;
      let i = 0;
      while (i < legs.length && k >= legs[i]!.ticks) k -= legs[i++]!.ticks;
      if (i < legs.length) {
        const leg = legs[i]!;
        const hand = inputs.hands[leg.side];
        legsStart ??= [hand.wrist.p[0], hand.wrist.p[1], hand.wrist.p[2]];
        const a = i === 0 ? legsStart : legs[i - 1]!.to;
        const u = (k + 1) / leg.ticks;
        hand.wrist = { p: [a[0] + (leg.to[0] - a[0]) * u, a[1] + (leg.to[1] - a[1]) * u, a[2] + (leg.to[2] - a[2]) * u], q: hand.wrist.q };
        if (leg.close) {
          hand.curl = [1, 1, 1, 1, 1];
          hand.pinch = 1;
        }
        if (leg.pinch !== undefined) hand.pinch = leg.pinch;
        if (leg.letGo) {
          hand.curl = [0, 0, 0, 0, 0];
          hand.pinch = 0;
          hand.holds = null;
        }
      }
      driver?.(inputs, w);
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  let from = 0;
  /** Plays so many ticks: the table's rows and this file's sounds in them, and where the watched thing first rests after a hand held it. */
  const play = (ticks: number, watch?: string) => {
    const said: Said[] = [];
    let rest: Rest | null = null;
    let held = false;
    for (let i = 0; i < ticks; i++) {
      const tick = world.tick;
      night.engine.step(1);
      for (const h of world.things.happened as unknown as Array<Record<string, unknown>>) {
        if (h.what === "dealt" || h.what === "spill") continue;
        said.push({ tick, what: String(h.what), cue: typeof h.cue === "string" ? h.cue : "", id: String(h.id), on: String(h.on), speed: Number(h.speed) });
      }
      if (watch) {
        const t = world.things.list.find((x: Thing) => x.id === watch);
        if (t && (t.heldBy === "left" || t.heldBy === "right")) held = true;
        else if (t && held && rest === null && t.where !== "air" && t.data?.path !== true) rest = { tick, on: String(t.data?.on), where: String(t.where) };
      }
    }
    const heard = world.sound.events.slice(from).filter((e: SoundEvent) => e.action === "play" && MINE.test(e.id));
    from = world.sound.events.length;
    return { said, heard, rest };
  };
  const lead = (list: Leg[]) => {
    legs = list;
    legsFrom = n;
    legsStart = null;
  };
  /** Where the wrist of a hand must be for its grip point to stand at a place. */
  const wristFor = (side: "left" | "right", at: [number, number, number]): [number, number, number] => {
    const wrist = world.hands[side].wrist;
    const g = gripPointOf(wrist);
    return [at[0] - (g[0] - wrist.p[0]), at[1] - (g[1] - wrist.p[1]), at[2] - (g[2] - wrist.p[2])];
  };
  const drive = (f: ((inputs: Inputs, w: Readonly<World>) => void) | null) => void (driver = f);
  return { night, world, hands, play, lead, drive, wristFor, hz: night.engine.ctx.clock.tickHz };
};

/** 120 ticks in, the script is given and `ticks` ticks are played. */
const play = (script: Step[], ticks: number, watch?: string) => {
  const n = nightByHands();
  n.play(120);
  n.hands.add(script);
  return { world: n.world, hz: n.hz, ...n.play(ticks, watch) };
};
const of = (heard: readonly SoundEvent[], id: string): SoundEvent[] => heard.filter((e) => e.id === id);
const came = (said: readonly Said[], what: string, id: string, on: string): Said[] => said.filter((s) => s.what === what && s.id === id && s.on === on && s.speed > 0);
const told = (heard: readonly SoundEvent[]): string => heard.map((e) => `${e.tick} ${e.id} ${e.gain.toFixed(2)}`).join("; ");

describe("the things' sounds by the player's real hands, in the whole game (night.later, seed 1987)", () => {
  it("the lighter dropped on the felt and thrown to the floor: drop.felt and drop.metal_floor on the tick of the table's landing", () => {
    const a = play([{ do: "take", hand: "right", thing: "lighter" }, { do: "drop", hand: "right" }], 260);
    const felt = came(a.said, "landed", "lighter", "felt");
    expect(felt.length).toBeGreaterThan(0);
    expect(of(a.heard, "drop.felt").map((e) => e.tick)).toEqual([felt[0]!.tick]);
    const b = play([{ do: "take", hand: "right", thing: "lighter" }, { do: "toss", hand: "right", toward: [1.6, 0.2] }], 330);
    const floor = came(b.said, "landed", "lighter", "floor");
    expect(floor.length).toBeGreaterThan(0);
    expect(of(b.heard, "drop.metal_floor").map((e) => e.tick)).toEqual([floor[0]!.tick]);
    console.log(`MEASURED: lighter dropped: landed on felt tick ${felt[0]!.tick} at ${felt[0]!.speed.toFixed(2)} m/s, heard ${told(a.heard)}; thrown: landed on floor tick ${floor[0]!.tick} at ${floor[0]!.speed.toFixed(2)} m/s, heard ${told(b.heard)}`);
  }, 120000);

  it("the dice thrown on the felt and off the table: dice.roll and dice.floor on the landing's tick", () => {
    const a = play([{ do: "take", hand: "right", thing: "dice.0" }, { do: "toss", hand: "right", toward: [0, 0] }], 300);
    const felt = a.said.filter((s) => s.what === "landed" && s.id.startsWith("dice.") && s.on === "felt" && s.speed > 0);
    expect(felt.length).toBeGreaterThan(0);
    expect(of(a.heard, "dice.roll")[0]?.tick).toBe(felt[0]!.tick);
    const b = play([{ do: "take", hand: "right", thing: "dice.0" }, { do: "toss", hand: "right", toward: [1.6, 0.2] }], 360);
    const floor = b.said.filter((s) => s.what === "landed" && s.id.startsWith("dice.") && s.on === "floor" && s.speed > 0);
    expect(floor.length).toBeGreaterThan(0);
    expect(of(b.heard, "dice.floor")[0]?.tick).toBe(floor[0]!.tick);
    console.log(`MEASURED: dice on felt tick ${felt[0]!.tick}, heard ${told(of(a.heard, "dice.roll"))}; dice on floor tick ${floor[0]!.tick}, heard ${told(of(b.heard, "dice.floor"))}`);
  }, 180000);

  const throwCard = (thing: string): Step[] => [{ do: "take", hand: "right", thing }, { do: "toss", hand: "right", toward: [1.6, 0.2] }];

  it("card.51 in the dealer's deck rejects the scripted reach: no grip, floor landing or floor sound", () => {
    const n = nightByHands();
    n.play(120);
    const id = "card.51";
    const w = n.world;
    const card = w.things.list.find(t => t.id === id)!;
    const position = [...card.p];
    let requested = false;
    n.drive(inputs => { if (inputs.hands.right.holds === id) requested = true; });
    n.hands.add(throwCard(id));
    for (let i = 0; i < 300; i++) {
      const { said, heard } = n.play(1);
      expect(reservedForDealer(w.things, card)).toBe(true);
      expect(card).toMatchObject({ heldBy: null, where: "table", p: position, data: { spot: "deck" } });
      expect([w.hands.left.holds, w.hands.right.holds]).not.toContain(id);
      expect(said.filter(h => h.id === id && h.what === "landed" && h.on === "floor")).toEqual([]);
      expect(of(heard, "cards.floor")).toEqual([]);
    }
    expect(requested).toBe(true);
    expect(n.hands.skipped).toEqual([]);
  }, 180000);

  it("a dealt player card thrown off the table: cards.floor once on the landing's tick, then free in its slot", () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
    const w = engine.world;
    const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
    setSource(hands);
    const wait = (what: "ante" | "turn") => {
      const end = w.tick + 4500;
      while (w.tick < end && !(hands.idle() && w.game.pending?.actor === "You" && w.game.pending.what === what)) engine.step(1);
      expect(w.game.pending).toMatchObject({ actor: "You", what });
      expect(hands.idle()).toBe(true);
    };
    wait("ante");
    hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
    wait("turn");
    const slot = 2;
    const card = handOf(w.things, "You").find(t => t.data.slot === slot)!;
    expect(card).toMatchObject({ owner: "You", heldBy: null, data: { spot: "row", slot } });
    expect(reservedForDealer(w.things, card)).toBe(false);
    // The row is one grip target. Only once the left hand lifts it can the right take one card.
    hands.add([{ do: "take", hand: "left", thing: "fan.You" }, { do: "look", hand: "left" }]);
    wait("turn");
    expect(w.hands.left.holds).toBe("fan.You");
    expect(card).toMatchObject({ heldBy: "left", data: { spot: "fan", slot } });
    const start = w.tick;
    const landings: number[] = [], returns: number[] = [];
    let grip = -1, release = -1, exit = -1, home = -1;
    hands.add(throwCard(card.id));
    for (let i = 0; i < 300; i++) {
      const tick = w.tick;
      engine.step(1);
      if (grip < 0 && card.heldBy === "right" && w.hands.right.holds === card.id) grip = tick;
      const [x, , z] = card.p;
      if (grip >= 0 && exit < 0 && (Math.hypot(x, z) > TABLE.radius || !insideReach([x, z]))) exit = tick;
      if (grip >= 0 && release < 0 && card.heldBy === null) {
        expect(w.hands.right.holds).toBeNull();
        expect(card.where).toBe("air");
        expect(isFree(card)).toBe(true);
        release = tick;
      }
      for (const h of w.things.happened) if (h.id === card.id) {
        if (h.what === "landed" && h.on === "floor") {
          expect(h.speed).toBeGreaterThan(0);
          landings.push(tick);
        }
        if (h.what === "came_back") returns.push(tick);
      }
      if (returns.length && home < 0 && isFree(card) && card.asleep && card.data.spot === "row" && card.data.on === "felt") home = tick;
    }
    const heard = of(w.sound.events, "cards.floor").filter(e => e.tick >= start);
    console.log(`MEASURED: ${card.id} grip ${grip}, exit ${exit}, release ${release}, floor ${landings}, heard ${told(heard)}, returned ${returns}, home ${home} in [${start}, ${w.tick})`);
    expect(hands.skipped).toEqual([]);
    expect(grip).toBeGreaterThanOrEqual(start);
    expect(release).toBeGreaterThan(grip);
    expect(landings).toHaveLength(1);
    expect(landings[0]).toBeGreaterThan(release);
    expect(heard.map(e => [e.action, e.tick])).toEqual([["play", landings[0]]]);
    expect(heard[0]!.gain).toBeGreaterThan(0);
    expect(returns).toHaveLength(1);
    expect(returns[0]).toBeGreaterThan(landings[0]!);
    expect(home).toBeGreaterThan(returns[0]!);
    expect(exit).toBeGreaterThanOrEqual(grip);
    expect(home - exit).toBeLessThanOrEqual(Math.round(config.shop.returnSeconds * engine.ctx.clock.tickHz));
    expect(handOf(w.things, "You").find(t => t.data.slot === slot)).toBe(card);
    expect(card).toMatchObject({ owner: "You", where: "table", asleep: true, p: rowCardPose("You", slot).p, data: { spot: "row", slot } });
    expect(isFree(card)).toBe(true);
  }, 180000);

  it("the bottle SET DOWN by the hand: the table says no landing, and bottle.down sounds once, plain, on the first tick it is at rest (felt and rail)", () => {
    for (const at of [[0.1, 0.3], [0, 0.52]] as Array<[number, number]>) {
      const a = play([{ do: "take", hand: "right", thing: "whiskey_bottle" }, { do: "put", hand: "right", at }], 280, "whiskey_bottle");
      // The table's own words for it: taken (its action row, silent by the list), and no coming down at all.
      expect(a.said.filter((s) => s.id === "whiskey_bottle" && (s.what === "landed" || s.what === "hit" || s.what === "struck" || s.what === "tipped"))).toEqual([]);
      expect(a.rest).not.toBeNull();
      expect(a.rest!.where).toBe("table");
      expect(a.rest!.on).toBe(at[1] > 0.5 ? "rail" : "felt");
      const rows = of(a.heard, "bottle.down");
      expect(rows.map((e) => e.tick)).toEqual([a.rest!.tick]);
      const t = a.world.things.list.find((x: Thing) => x.id === "whiskey_bottle")!;
      expect(Math.hypot(rows[0]!.at![0] - t.p[0], rows[0]!.at![2] - t.p[2])).toBeLessThan(0.2);
      console.log(`MEASURED: bottle put at [${at}]: no row of the table's; at rest on the ${a.rest!.on} tick ${a.rest!.tick}; heard ${told(a.heard)}`);
    }
  }, 120000);

  it("the bottle DROPPED sounds once, by the table's landing and at its speed: the set-down listening adds no second row", () => {
    const a = play([{ do: "take", hand: "right", thing: "whiskey_bottle" }, { do: "drop", hand: "right" }], 300, "whiskey_bottle");
    const felt = came(a.said, "landed", "whiskey_bottle", "felt");
    expect(felt.length).toBeGreaterThan(0);
    const rows = of(a.heard, "bottle.down");
    expect(rows.map((e) => e.tick)).toEqual([felt[0]!.tick]);
    // Louder than a thing set down (plain force) on the same night.
    const plain = of(play([{ do: "take", hand: "right", thing: "whiskey_bottle" }, { do: "put", hand: "right", at: [0.1, 0.3] }], 280).heard, "bottle.down")[0]!;
    expect(rows[0]!.gain).toBeGreaterThan(plain.gain);
    console.log(`MEASURED: bottle dropped: landed on felt tick ${felt[0]!.tick} at ${felt[0]!.speed.toFixed(2)} m/s, gain ${rows[0]!.gain.toFixed(2)} (set down: ${plain.gain.toFixed(2)}); at rest tick ${a.rest?.tick}; heard ${told(a.heard)}`);
  }, 120000);

  it("the bottle thrown off the table pours as it goes and breaks: pour.stream, pour.end, bottle.smash on the table's own rows, and no bottle.down", () => {
    const a = play([{ do: "take", hand: "right", thing: "whiskey_bottle" }, { do: "toss", hand: "right", toward: [1.6, 0.2] }], 330, "whiskey_bottle");
    const broke = a.said.filter((s) => s.what === "activity" && s.cue === "bottle.smash" && s.id === "whiskey_bottle");
    expect(broke.length).toBe(1);
    expect(of(a.heard, "bottle.smash").map((e) => e.tick)).toEqual([broke[0]!.tick]);
    expect(of(a.heard, "bottle.down")).toEqual([]);
    const stream = of(a.heard, "pour.stream");
    const end = of(a.heard, "pour.end");
    expect(stream.length).toBe(1);
    expect(end.length).toBe(1);
    expect(stream[0]!.tick).toBeLessThan(end[0]!.tick);
    expect(end[0]!.tick).toBeLessThanOrEqual(broke[0]!.tick);
    console.log(`MEASURED: bottle thrown: heard ${told(a.heard)}; broke on tick ${broke[0]!.tick}`);
  }, 120000);

  it("the player's glass let go is carried home by the table with no row: glass.down_felt once, on the tick it is at rest at its place", () => {
    const a = play([{ do: "take", hand: "right", thing: "glass.You" }, { do: "put", hand: "right", at: [0.1, 0.3] }], 260, "glass.You");
    expect(a.said.filter((s) => s.id === "glass.You" && (s.what === "landed" || s.what === "hit" || s.what === "struck" || s.what === "tipped"))).toEqual([]);
    expect(a.rest).not.toBeNull();
    expect(a.rest!.on).toBe("felt");
    expect(of(a.heard, "glass.down_felt").map((e) => e.tick)).toEqual([a.rest!.tick]);
    expect(of(a.heard, "glass.down_wood")).toEqual([]);
    console.log(`MEASURED: glass put at [0.1,0.3]: at rest on the felt tick ${a.rest!.tick}; heard ${told(a.heard)}`);
  }, 120000);

  it("the glass in the hand brought down on the rail: glass.down_wood on the tick of the table's struck row, then glass.down_felt where it is set at home", () => {
    const a = play([{ do: "take", hand: "right", thing: "glass.You" }, { do: "put", hand: "right", at: [0, 0.57] }], 260, "glass.You");
    const struck = came(a.said, "struck", "glass.You", "rail");
    expect(struck.length).toBeGreaterThan(0);
    expect(of(a.heard, "glass.down_wood").map((e) => e.tick)).toEqual([struck[0]!.tick]);
    expect(a.rest).not.toBeNull();
    expect(of(a.heard, "glass.down_felt").map((e) => e.tick)).toEqual([a.rest!.tick]);
    expect(a.rest!.tick).toBeGreaterThan(struck[0]!.tick);
    console.log(`MEASURED: glass on the rail in the hand: struck tick ${struck[0]!.tick} at ${struck[0]!.speed.toFixed(2)} m/s; at rest on the felt tick ${a.rest!.tick}, ${((a.rest!.tick - struck[0]!.tick) / a.hz).toFixed(2)} s after; heard ${told(a.heard)}`);
  }, 120000);

  it("the glass thrown past the bottle touches it, a bowl thrown at a man's glass knocks it over: glass.clink and glass.tip on the table's own rows", () => {
    const a = play([{ do: "take", hand: "right", thing: "glass.You" }, { do: "toss", hand: "right", toward: [0.4, -0.14] }], 240);
    const clink = a.said.filter((s) => s.what === "activity" && s.cue === "glass.clink");
    expect(clink.length).toBeGreaterThan(0);
    expect(of(a.heard, "glass.clink")[0]?.tick).toBe(clink[0]!.tick);
    const b = play([{ do: "take", hand: "right", thing: "peanut_bowl" }, { do: "toss", hand: "right", toward: [0.4, -0.14] }], 340);
    const tipped = b.said.filter((s) => s.what === "tipped" && s.id === "glass.Donnie");
    expect(tipped.length).toBe(1);
    expect(of(b.heard, "glass.tip").map((e) => e.tick)).toEqual([tipped[0]!.tick]);
    // A man's glass the player's hand never held is not "set down" by this file's rule.
    expect(of(b.heard, "glass.down_felt")).toEqual([]);
    console.log(`MEASURED: glass.You met ${clink[0]!.on} tick ${clink[0]!.tick}, heard ${told(a.heard)}; glass.Donnie tipped tick ${tipped[0]!.tick}, heard ${told(b.heard)}`);
  }, 120000);

  it("the ranking card taken and put down, the watch's button pressed: card.ranking twice, watch.button once", () => {
    const a = play([{ do: "take", hand: "right", thing: "ranking_card" }, { do: "put", hand: "right", at: [0.1, 0.3] }], 320, "ranking_card");
    const rows = of(a.heard, "card.ranking");
    expect(rows.length).toBe(2);
    expect(a.rest).not.toBeNull();
    expect(rows[1]!.tick).toBe(a.rest!.tick);
    const b = play([{ do: "watch", up: true }, { do: "press", item: "watch", seconds: 0.3 }], 180);
    expect(of(b.heard, "watch.button").length).toBe(1);
    console.log(`MEASURED: ranking card: heard ${told(rows)} (at rest tick ${a.rest!.tick}); watch: heard ${told(b.heard)}`);
  }, 120000);

  it("a small metal thing thrown at the wall, a bought camera thrown to the floor: drop.wall on the table's hit, drop.plastic_floor on its landing", () => {
    const a = play([{ do: "take", hand: "left", thing: "lighter" }, { do: "toss", hand: "left", toward: [-1.6, 0.2] }], 320);
    const wall = a.said.filter((s) => s.what === "hit" && s.id === "lighter" && s.on === "wall" && s.speed > 0);
    expect(wall.length).toBeGreaterThan(0);
    expect(of(a.heard, "drop.wall").map((e) => e.tick)).toEqual([wall[0]!.tick]);
    // The camera is bought in the game's own shop by a press on tick 30. No count of ticks says when it has come
    // (the lead's B9330, Dec 16, 2026: the price is taken before the dealer reaches under, so it comes later than
    // it did): the night plays until it lies asleep on the table and the serve is over. The most is a safety stop.
    const n = nightByHands("shop.buy:camera");
    const lying = () => (n.world.shop.serve === null ? n.world.things.list.find((t: Thing) => t.kind === "camera" && t.where !== "away" && t.asleep) : undefined);
    let waited = 0;
    while (!lying() && waited < CAMERA_MOST_TICKS) {
      n.play(1);
      waited++;
    }
    const camera = lying();
    expect(camera, `no camera lay served on the table within ${CAMERA_MOST_TICKS} ticks of the night`).toBeDefined();
    n.hands.add([{ do: "take", hand: "right", thing: camera!.id }, { do: "toss", hand: "right", toward: [1.6, 0.2] }]);
    const b = n.play(440);
    const floor = came(b.said, "landed", camera!.id, "floor");
    expect(floor.length).toBeGreaterThan(0);
    expect(of(b.heard, "drop.plastic_floor").map((e) => e.tick)).toEqual([floor[0]!.tick]);
    console.log(`MEASURED: lighter hit the wall tick ${wall[0]!.tick} at ${wall[0]!.speed.toFixed(2)} m/s, heard ${told(a.heard)}; camera ${camera!.id} served and still after ${waited} ticks of the night (${(waited / n.hz).toFixed(2)} s), on the floor tick ${floor[0]!.tick} at ${floor[0]!.speed.toFixed(2)} m/s, heard ${told(b.heard)}`);
  }, 180000);

  it("the lamp's chain pinched, pulled down and let go: lamp.chain at the pull, lamp.swing when the hand lets go", () => {
    const n = nightByHands();
    n.play(120);
    const h = lampPlaces(n.world.room).handle as [number, number, number];
    const down: [number, number, number] = [h[0], h[1] - 0.12, h[2]];
    n.lead([{ side: "right", to: h, ticks: 50 }, { side: "right", to: h, ticks: 10, pinch: 1 }, { side: "right", to: down, ticks: 20, pinch: 1 }, { side: "right", to: down, ticks: 10, pinch: 0 }]);
    const pulls = n.world.room.lamp.pulls;
    const a = n.play(210);
    expect(n.world.room.lamp.pulls).toBe(pulls + 1);
    const chain = of(a.heard, "lamp.chain");
    const swing = of(a.heard, "lamp.swing");
    expect(chain.length).toBe(1);
    expect(swing.length).toBe(1);
    // The pull is inside the 20 ticks the pinched hand goes down; the swing on the first tick the pinch is open.
    expect(chain[0]!.tick).toBeGreaterThanOrEqual(120 + 60);
    expect(chain[0]!.tick).toBeLessThan(120 + 80);
    expect(swing[0]!.tick).toBe(120 + 80);
    console.log(`MEASURED: the chain: heard ${told(a.heard)}; pulls ${pulls} to ${n.world.room.lamp.pulls}`);
  }, 120000);

  it("a hand closed in the peanut bowl, the peanut let go over Sal's glass and over the ashtray: peanut.bowl, peanut.plop, peanut.ashtray on the table's own ticks", () => {
    for (const target of ["glass.Sal", "ashtray"]) {
      const n = nightByHands();
      n.play(120);
      const bowl = n.world.things.list.find((t: Thing) => t.kind === "peanut_bowl")!;
      const to = n.wristFor("right", [bowl.p[0], bowl.p[1] + 0.02, bowl.p[2]]);
      const above: [number, number, number] = [to[0], to[1] + 0.25, to[2]];
      n.lead([{ side: "right", to: above, ticks: 25 }, { side: "right", to, ticks: 25 }, { side: "right", to, ticks: 40, close: true }, { side: "right", to: above, ticks: 25 }]);
      const a = n.play(200);
      const peanut = n.world.things.list.find((t: Thing) => t.kind === "peanut" && t.where !== "away");
      expect(peanut, "no peanut was made").toBeDefined();
      // "Fingers in the peanut bowl": once, on the first tick the hand is closed in the bowl.
      expect(of(a.heard, "peanut.bowl").map((e) => e.tick)).toEqual([120 + 50]);
      n.hands.add([{ do: "take", hand: "left", thing: peanut!.id }]);
      n.play(180);
      expect(n.world.hands.left.holds).toBe(peanut!.id);
      const g = n.world.things.list.find((t: Thing) => t.id === target)!;
      const wrist = n.world.hands.left.wrist.p;
      const over: [number, number, number] = [wrist[0] + g.p[0] - peanut!.p[0], wrist[1] + g.p[1] + 0.2 - peanut!.p[1], wrist[2] + g.p[2] - peanut!.p[2]];
      n.lead([{ side: "left", to: over, ticks: 60 }, { side: "left", to: over, ticks: 90 }]);
      n.play(90);
      n.hands.add([{ do: "drop", hand: "left" }]);
      const b = n.play(200);
      if (target === "ashtray") {
        const hit = b.said.filter((s) => s.what === "hit" && s.id === peanut!.id && s.on === "ashtray" && s.speed > 0);
        expect(hit.length).toBeGreaterThan(0);
        expect(of(b.heard, "peanut.ashtray").map((e) => e.tick)).toEqual([hit[0]!.tick]);
      } else {
        const inGlass = came(b.said, "landed", peanut!.id, "glass.Sal");
        expect(inGlass.length).toBe(1);
        expect(of(b.heard, "peanut.plop").map((e) => e.tick)).toEqual([inGlass[0]!.tick]);
        expect(of(b.heard, "peanut.land")).toEqual([]);
      }
      console.log(`MEASURED: peanut ${peanut!.id} out of the bowl, heard ${told(a.heard)}; let go over ${target}, heard ${told(b.heard)}`);
    }
  }, 180000);

  it("a beer taken from the case, set down, dropped and thrown: beer.crate at the take, beer.down once (plain set down, louder dropped), beer.smash where it breaks", () => {
    const got: Record<string, string> = {};
    for (const how of ["put", "drop", "toss"] as const) {
      const n = nightByHands();
      n.play(120);
      const crate = n.world.things.list.find((t: Thing) => t.kind === "beer_case")!;
      const to = n.wristFor("left", [crate.p[0], crate.p[1] + 0.12, crate.p[2]]);
      const above: [number, number, number] = [to[0], to[1] + 0.25, to[2]];
      n.lead([{ side: "left", to: above, ticks: 30 }, { side: "left", to, ticks: 30 }, { side: "left", to, ticks: 40, close: true }, { side: "left", to: above, ticks: 30, close: true }]);
      n.play(200);
      const beer = n.world.things.list.find((t: Thing) => t.kind === "beer_bottle" && t.where !== "away");
      expect(beer, "the case gave no beer").toBeDefined();
      n.hands.add([{ do: "take", hand: "left", thing: beer!.id }]);
      const a = n.play(180);
      expect(n.world.hands.left.holds).toBe(beer!.id);
      const taken = a.said.filter((s) => s.what === "activity" && s.cue === "beer.take" && s.id === beer!.id);
      expect(taken.length).toBe(1);
      expect(of(a.heard, "beer.crate").map((e) => e.tick)).toEqual([taken[0]!.tick]);
      n.hands.add([how === "put" ? { do: "put", hand: "left", at: [-0.1, 0.3] } : how === "drop" ? { do: "drop", hand: "left" } : { do: "toss", hand: "left", toward: [-1.6, 0.2] }]);
      const b = n.play(260, beer!.id);
      const down = of(b.heard, "beer.down");
      if (how === "put") {
        expect(b.said.filter((s) => s.id === beer!.id && (s.what === "landed" || s.what === "hit" || s.what === "struck" || s.what === "tipped"))).toEqual([]);
        expect(b.rest?.on).toBe("felt");
        expect(down.map((e) => e.tick)).toEqual([b.rest!.tick]);
        got.put = down[0]!.gain.toFixed(2);
      } else if (how === "drop") {
        const landed = b.said.filter((s) => s.what === "landed" && s.id === beer!.id && s.speed > 0);
        expect(landed.length).toBeGreaterThan(0);
        expect(down.map((e) => e.tick)).toEqual([landed[0]!.tick]);
        got.drop = down[0]!.gain.toFixed(2);
      } else {
        const broke = b.said.filter((s) => s.what === "activity" && s.cue === "beer.smash" && s.id === beer!.id);
        expect(broke.length).toBe(1);
        expect(of(b.heard, "beer.smash").map((e) => e.tick)).toEqual([broke[0]!.tick]);
        expect(down).toEqual([]);
        // On its way it meets the plaster wall and does not break there: "a thrown thing hits the plaster wall" (B8428).
        const wall = came(b.said, "hit", beer!.id, "wall");
        expect(wall.length).toBeGreaterThan(0);
        expect(wall[0]!.tick).toBeLessThan(broke[0]!.tick);
        expect(of(b.heard, "drop.wall").map((e) => e.tick)).toEqual([wall[0]!.tick]);
      }
      console.log(`MEASURED: beer ${beer!.id} taken tick ${taken[0]!.tick}, heard ${told(a.heard)}; ${how}: heard ${told(b.heard)}`);
    }
    expect(Number(got.drop)).toBeGreaterThan(Number(got.put));
  }, 240000);

  it("the player's glass flung low over the floor lands without breaking: glass.bounce on the table's landing; let go slower it is carried home and set down", () => {
    // The table's own numbers: a glass let go at GLASS_THROW.mps (3 m/s) or faster is thrown (B8064), and one that
    // lands on the floor under BREAK.hardMps (2.5 m/s) does not break. A fall from the felt's height is 3.8 m/s: off
    // the table a glass always breaks (glass.smash), so "a tumbler lands without breaking" is a low throw.
    const fling = (mps: number) => {
      const n = nightByHands();
      n.play(120);
      n.hands.add([{ do: "take", hand: "right", thing: "glass.You" }]);
      n.play(120);
      expect(n.world.hands.right.holds).toBe("glass.You");
      const step = mps / n.hz;
      const a: [number, number, number] = [0.45, 0.3, 0.85];
      const b: [number, number, number] = [a[0] + step * 10, a[1], a[2]];
      const c: [number, number, number] = [b[0] + step * 4, a[1], a[2]];
      n.lead([{ side: "right", to: [0.45, 0.9, 0.85], ticks: 40 }, { side: "right", to: a, ticks: 50 }, { side: "right", to: a, ticks: 20 }, { side: "right", to: b, ticks: 10 }, { side: "right", to: c, ticks: 4, letGo: true }, { side: "right", to: c, ticks: 400, letGo: true }]);
      return { n, ...n.play(330, "glass.You") };
    };
    const fast = fling(3.6);
    const floor = came(fast.said, "landed", "glass.You", "floor");
    expect(floor.length).toBeGreaterThan(0);
    expect(floor[0]!.speed).toBeLessThan(2.5);
    expect(fast.said.filter((s) => s.what === "activity" && s.cue === "glass.smash")).toEqual([]);
    expect(of(fast.heard, "glass.bounce").map((e) => e.tick)).toEqual([floor[0]!.tick]);
    expect(of(fast.heard, "glass.down_felt")).toEqual([]);
    const slow = fling(2);
    expect(came(slow.said, "landed", "glass.You", "floor")).toEqual([]);
    expect(of(slow.heard, "glass.bounce")).toEqual([]);
    expect(slow.rest?.on).toBe("felt");
    expect(of(slow.heard, "glass.down_felt").map((e) => e.tick)).toEqual([slow.rest!.tick]);
    console.log(`MEASURED: glass flung at 3.6 m/s from 0.3 m: landed on the floor tick ${floor[0]!.tick} at ${floor[0]!.speed.toFixed(2)} m/s, heard ${told(fast.heard)}; at 2 m/s: carried home, at rest tick ${slow.rest!.tick}, heard ${told(slow.heard)}`);
  }, 120000);

  it("the car keys at the keys offer (keys.offer, seed 3), taken up and laid past the line by the hand: keys.handle at the taking, keys.drop where and when they come down, and the game's stake sounds no second one", () => {
    const n = nightByHands(null, "keys.offer", 3);
    n.play(30);
    n.hands.add([{ do: "take", hand: "right", thing: "keys" }, { do: "put", hand: "right", at: [0, 0] }]);
    const heard: SoundEvent[] = [];
    let took = -1;
    let laid = -1;
    let staked = -1;
    for (let i = 0; i < 300; i++) {
      const tick = n.world.tick;
      heard.push(...n.play(1).heard);
      const keys = n.world.things.list.find((t: Thing) => t.id === "keys")!;
      const inHand = keys.heldBy === "left" || keys.heldBy === "right";
      if (took < 0 && inHand) took = tick;
      if (took >= 0 && laid < 0 && !inHand) laid = tick;
      if (staked < 0 && n.world.game.happenings.some((e) => e.kind === "keys_staked")) staked = tick;
    }
    expect(took).toBeGreaterThan(0);
    expect(laid).toBeGreaterThan(took);
    expect(staked, "the game took the keys laid past the line as the stake").toBeGreaterThan(laid);
    expect(of(heard, "keys.handle").map((e) => e.tick)).toEqual([took]);
    const drops = of(heard, "keys.drop");
    expect(drops.map((e) => e.tick)).toEqual([laid]);
    expect(drops[0]!.source).toBeNull();
    const keys = n.world.things.list.find((t: Thing) => t.id === "keys")!;
    expect(Math.hypot(drops[0]!.at![0] - keys.p[0], drops[0]!.at![2] - keys.p[2])).toBeLessThan(0.02);
    // The number that holds the game's row back stands over the game's own commit time, and over what was measured.
    expect(KEYS_HAND.stakeSeconds).toBeGreaterThan(config.game.commitSeconds);
    expect(staked - laid).toBeLessThanOrEqual(Math.round(KEYS_HAND.stakeSeconds * n.hz));
    console.log(`MEASURED: keys taken tick ${took}, laid past the line tick ${laid}, staked by the game tick ${staked} (${((staked - laid) / n.hz).toFixed(2)} s); heard ${told(heard.filter((e) => e.id.startsWith("keys.")))}`);
  }, 120000);

  it("a stake with no hand in it (keys.hand, seed 3, the made-up player) sounds at the seat on the game's tick, as before", () => {
    const night = startNight({ preset: "keys.hand", seed: 3 });
    const world = night.engine.world as World;
    night.engine.step(5);
    const keys = world.sound.events.filter((e) => e.action === "play" && e.id.startsWith("keys."));
    expect(keys.map((e) => `${e.id} ${e.source}`)).toEqual(["keys.drop seat:You"]);
    console.log(`MEASURED: keys.drop at seat:You tick ${keys[0]!.tick}, the night at tick ${world.tick}`);
  }, 240000);
});

// ---- MORE OF THE PLAYER'S OWN, BY A HAND THAT TURNS AND IS LED BY WHAT IT HOLDS (the lead's B8609, Dec 16, 2026:
// "Continue free wiring and tests"; his B8418). The same joined game and the same scripted hands. What is new: the
// wrist's turn is written too (a bottle is leant by turning the hand), and a hand is led tick by tick to where the
// thing in it must be (its mouth over a glass, the opener at a cap, a peanut at the player's mouth), by no more than
// 20 mm a tick. Nothing of the table's is written: the table's own step says every row, the sound listens.
const qmul = (a: Quat, b: Quat): Quat => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
/** A turn of `rad` about the room's z (the way across the player): a bottle upright in the hand leans to his side. */
const leanZ = (rad: number): Quat => [0, 0, Math.sin(rad / 2), Math.cos(rad / 2)];
const STEP_MOST_M = 0.02;
type V3 = [number, number, number];
/** One step of a wrist at `p` that brings the point `now` (of the thing in the hand) toward `to`, by no more than STEP_MOST_M. */
const toward = (p: V3, now: readonly number[], to: readonly number[]): V3 => {
  const d: V3 = [to[0]! - now[0]!, to[1]! - now[1]!, to[2]! - now[2]!];
  const len = Math.hypot(d[0], d[1], d[2]);
  const k = len > STEP_MOST_M ? STEP_MOST_M / len : 1;
  return [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
};
const closedOn = (inputs: Inputs, side: "left" | "right", p: V3, q?: Quat) => {
  const hand = inputs.hands[side];
  hand.wrist = { p: [p[0], p[1], p[2]], q: q ?? hand.wrist.q };
  hand.curl = [1, 1, 1, 1, 1];
  hand.pinch = 1;
};

/**
 * The whiskey bottle taken by the right hand, carried upright till its mouth is high over the glass, leant to
 * `leanDeg` over `leanTicks` ticks while the mouth comes down to 100 mm over the rim, held so `heldTicks`, stood up
 * again over 40 and held 120 more. Returns the table's rows, this file's sounds, every pour row of the log and the
 * ticks drink left the bottle's mouth.
 */
const pourByHand = (glassId: string, heldTicks: number, leanDeg = -95, leanTicks = 50) => {
  const n = nightByHands();
  n.play(120);
  n.hands.add([{ do: "take", hand: "right", thing: "whiskey_bottle" }]);
  n.play(150);
  expect(n.world.hands.right.holds).toBe("whiskey_bottle");
  const bottle = n.world.things.list.find((t: Thing) => t.id === "whiskey_bottle")!;
  const glass = n.world.things.list.find((t: Thing) => t.id === glassId)!;
  const q0 = [...n.world.hands.right.wrist.q] as Quat;
  let p = [...n.world.hands.right.wrist.p] as V3;
  let share = 0;
  const HIGH_M = 0.4;
  const LOW_M = 0.1;
  n.drive((inputs, w) => {
    const rim = rimOf(glass);
    const b = w.things.list.find((t) => t.id === "whiskey_bottle") as Thing;
    p = toward(p, mouthPointOf(b), [rim[0], rim[1] + HIGH_M + (LOW_M - HIGH_M) * share, rim[2]]);
    closedOn(inputs, "right", p, qmul(leanZ(((leanDeg * Math.PI) / 180) * share), q0));
  });
  const from = n.world.sound.events.length;
  const said: Said[] = [];
  const heard: SoundEvent[] = [];
  const ran: number[] = [];
  const go = (ticks: number, to: number) => {
    const was = share;
    for (let i = 0; i < ticks; i++) {
      share = was + (to - was) * ((i + 1) / ticks);
      const tick = n.world.tick;
      const a = n.play(1);
      said.push(...a.said);
      heard.push(...a.heard);
      if (bottle.data.pourTick === tick) ran.push(tick);
    }
  };
  go(70, 0);
  go(leanTicks, 1);
  go(heldTicks, 1);
  go(40, 0);
  go(120, 0);
  const pours = n.world.sound.events.slice(from).filter((e: SoundEvent) => e.id.startsWith("pour.")).map((e: SoundEvent) => `${e.tick} ${e.action} ${e.id}`);
  const cues = said.filter((x) => x.what === "activity" && x.id === "whiskey_bottle").map((x) => `${x.tick} ${x.cue} on ${x.on}`);
  return { n, said, heard, ran, pours, cues, bottle, glass, hz: n.hz };
};

describe("more of the player's own by his real hands: the pour, the shell, the dice in the fist, the cap", () => {
  it("the bottle leant over his own glass by the hand's turn, and over Sal's: pour.stream from the first tick drink leaves the mouth, pour.glug once on the table's pour.own or pour.for, pour.overflow once on its pour.overfill, pour.end when it is stood up; nothing else of the bottle or a glass", () => {
    for (const [glassId, cue, on] of [["glass.You", "pour.own", "You"], ["glass.Sal", "pour.for", "Sal"]] as const) {
      const a = pourByHand(glassId, 200);
      const first = a.ran[0]!;
      const last = a.ran[a.ran.length - 1]!;
      const stop = last + Math.round(POUR.holdSeconds * a.hz);
      console.log(`MEASURED (${glassId}): the table said ${a.cues.join("; ")}; drink left the mouth on ${a.ran.length} ticks, ${first} to ${last}; the sound wrote ${a.pours.join("; ")}; beside them ${told(a.heard.filter((e) => !e.id.startsWith("pour."))) || "nothing"}`);
      expect(a.cues).toEqual([expect.stringMatching(new RegExp(`^\\d+ ${cue.replace(".", "\\.")} on ${on}$`)), expect.stringMatching(new RegExp(`^\\d+ pour\\.overfill on ${on}$`))]);
      const said = (c: string) => a.said.filter((x) => x.what === "activity" && x.cue === c)[0]!.tick;
      expect(a.ran.length, "ticks drink left the mouth, running").toBe(last - first + 1);
      expect(a.pours).toEqual([`${first} play pour.stream`, `${said(cue)} play pour.glug`, `${said("pour.overfill")} play pour.overflow`, `${stop} stop pour.stream`, `${stop} play pour.end`]);
      // a clean hand: the bottle met nothing, no glass was touched or set down, no short pour was said
      expect(a.heard.filter((e) => !e.id.startsWith("pour.")).map((e) => e.id)).toEqual([]);
      expect(a.n.world.hands.right.holds).toBe("whiskey_bottle");
    }
  }, 240000);

  it("a short pour by the hand (leant and stood up again at once): pour.short once, on the tick of the table's row; the stream stops on that tick and no pour.end and no pour.glug stand beside it", () => {
    for (const held of [6, 14]) {
      const a = pourByHand("glass.You", held);
      console.log(`MEASURED (held leant ${held} ticks): the table said ${a.cues.join("; ")}; drink left the mouth on ${a.ran.length} ticks, ${a.ran[0]} to ${a.ran[a.ran.length - 1]}; into the glass ${Number(a.bottle.data.pourL).toFixed(4)} l; the sound wrote ${a.pours.join("; ")}`);
      expect(a.cues).toEqual([expect.stringMatching(/^\d+ pour\.short on You$/)]);
      const short = a.said.filter((x) => x.what === "activity" && x.cue === "pour.short")[0]!.tick;
      expect(a.pours).toEqual([`${a.ran[0]} play pour.stream`, `${short} stop pour.stream`, `${short} play pour.short`]);
      expect(a.heard.filter((e) => !e.id.startsWith("pour.")).map((e) => e.id)).toEqual([]);
    }
  }, 240000);

  it("a peanut out of the bowl brought to his mouth: peanut.crack once on the table's crack, then peanut.crunch once on its eaten row", () => {
    const n = nightByHands();
    n.play(120);
    const bowl = n.world.things.list.find((t: Thing) => t.kind === "peanut_bowl")!;
    const to = n.wristFor("right", [bowl.p[0], bowl.p[1] + 0.02, bowl.p[2]]);
    const above: [number, number, number] = [to[0], to[1] + 0.25, to[2]];
    n.lead([{ side: "right", to: above, ticks: 25 }, { side: "right", to, ticks: 25 }, { side: "right", to, ticks: 40, close: true }, { side: "right", to: above, ticks: 25 }]);
    const a = n.play(200);
    const peanut = n.world.things.list.find((t: Thing) => t.kind === "peanut" && t.where !== "away");
    expect(peanut, "no peanut was made").toBeDefined();
    n.hands.add([{ do: "take", hand: "left", thing: peanut!.id }]);
    n.play(180);
    expect(n.world.hands.left.holds).toBe(peanut!.id);
    let p = [...n.world.hands.left.wrist.p] as V3;
    n.drive((inputs, w) => {
      const t = w.things.list.find((x) => x.id === peanut!.id) as Thing | undefined;
      if (t && t.heldBy === "left") p = toward(p, t.p, mouthOf(w));
      closedOn(inputs, "left", p);
    });
    const b = n.play(240);
    const crack = b.said.filter((s) => s.what === "activity" && s.cue === "peanut.crack" && s.id === peanut!.id);
    const eaten = b.said.filter((s) => s.what === "eaten" && s.id === peanut!.id);
    console.log(`MEASURED: peanut ${peanut!.id} out of the bowl (heard ${told(a.heard)}); the table said the crack on tick ${crack[0]?.tick} and eaten on tick ${eaten[0]?.tick}; heard ${told(b.heard)}`);
    expect(crack.length).toBe(1);
    expect(eaten.length).toBe(1);
    expect(crack[0]!.tick).toBeLessThan(eaten[0]!.tick);
    expect(b.heard.map((e) => `${e.tick} ${e.id}`)).toEqual([`${crack[0]!.tick} peanut.crack`, `${eaten[0]!.tick} peanut.crunch`]);
  }, 180000);

  it("the dice taken and shaken in the closed hand: dice.shake once the die has turned back at speed (DICE_SHAKE), not again within its rest, and none from a hand that carries them slowly", () => {
    const n = nightByHands();
    n.play(120);
    n.hands.add([{ do: "take", hand: "right", thing: "dice.0" }]);
    n.play(150);
    expect(n.world.hands.right.holds).toBe("dice.0");
    const p0 = [...n.world.hands.right.wrist.p] as V3;
    const up: V3 = [p0[0], p0[1] + 0.2, p0[2]];
    // carried slowly up: 200 mm over 60 ticks, 0.2 m/s
    n.lead([{ side: "right", to: up, ticks: 60, close: true }]);
    const slow = n.play(60);
    expect(of(slow.heard, "dice.shake")).toEqual([]);
    // shaken: 120 mm to and fro, 6 ticks each way (1.2 m/s), 2 s of it
    const fro: V3 = [up[0] + 0.12, up[1], up[2]];
    const legs: Leg[] = [];
    for (let i = 0; i < 20; i++) legs.push({ side: "right", to: i % 2 === 0 ? fro : up, ticks: 6, close: true });
    n.lead(legs);
    const start = n.world.tick;
    const a = n.play(120);
    const rows = of(a.heard, "dice.shake").map((e) => e.tick);
    console.log(`MEASURED: dice.0 in the right hand, shaken from tick ${start} (each way 6 ticks, ${((0.12 / 6) * n.hz).toFixed(1)} m/s): dice.shake on ${rows.join(", ")}; all heard ${told(a.heard)}`);
    expect(n.world.hands.right.holds).toBe("dice.0");
    expect(rows.length).toBeGreaterThanOrEqual(1);
    // The first: no sooner than two turns back of this shake (the turn from the way the die was last carried at speed
    // counts as one, MEASURED: the row on the second turn back), and inside the window.
    expect(rows[0]! - start).toBeGreaterThanOrEqual((DICE_SHAKE.turns - 1) * 6);
    expect(rows[0]! - start).toBeLessThanOrEqual(Math.round(DICE_SHAKE.windowSeconds * n.hz) + 12);
    for (let i = 1; i < rows.length; i++) expect(rows[i]! - rows[i - 1]!).toBeGreaterThanOrEqual(Math.round(DICE_SHAKE.restSeconds * n.hz));
    expect(a.heard.map((e) => e.id).filter((id) => id !== "dice.shake")).toEqual([]);
  }, 180000);

  it("a beer from the case in one hand, the opener in the other brought to its cap: beer.cap once, on the tick of the table's beer.pop, at the cap", () => {
    const n = nightByHands();
    n.play(120);
    const crate = n.world.things.list.find((t: Thing) => t.kind === "beer_case")!;
    const to = n.wristFor("left", [crate.p[0], crate.p[1] + 0.12, crate.p[2]]);
    const above: [number, number, number] = [to[0], to[1] + 0.25, to[2]];
    n.lead([{ side: "left", to: above, ticks: 30 }, { side: "left", to, ticks: 30 }, { side: "left", to, ticks: 40, close: true }, { side: "left", to: above, ticks: 30, close: true }]);
    n.play(200);
    const beer = n.world.things.list.find((t: Thing) => t.kind === "beer_bottle" && t.where !== "away");
    expect(beer, "the case gave no beer").toBeDefined();
    n.hands.add([{ do: "take", hand: "left", thing: beer!.id }]);
    n.play(180);
    expect(n.world.hands.left.holds).toBe(beer!.id);
    expect(beer!.data.sealed).toBe(true);
    const opener = n.world.things.list.find((t: Thing) => t.kind === "bottle_opener")!;
    n.hands.add([{ do: "take", hand: "right", thing: opener.id }]);
    const taking = n.play(200);
    expect(n.world.hands.right.holds).toBe(opener.id);
    expect(of(taking.heard, "beer.cap")).toEqual([]);
    let p = [...n.world.hands.right.wrist.p] as V3;
    n.drive((inputs, w) => {
      const o = w.things.list.find((x) => x.id === opener.id) as Thing;
      const b = w.things.list.find((x) => x.id === beer!.id) as Thing;
      p = toward(p, o.p, capPointOf(b));
      closedOn(inputs, "right", p);
    });
    const a = n.play(240);
    const pop = a.said.filter((s) => s.what === "activity" && s.cue === "beer.pop" && s.id === beer!.id);
    const rows = of(a.heard, "beer.cap");
    console.log(`MEASURED: beer ${beer!.id} in the left hand, opener ${opener.id} in the right brought to its cap: the table said beer.pop on tick ${pop[0]?.tick}; heard ${told(a.heard)}; the table's rows ${a.said.filter((s) => s.what !== "landed" || !s.id.startsWith("stack.")).map((s) => `${s.tick} ${s.what}${s.cue ? ":" + s.cue : ""} ${s.id} on ${s.on}`).join("; ")}`);
    expect(pop.length).toBe(1);
    expect(rows.map((e) => e.tick)).toEqual([pop[0]!.tick]);
    expect(beer!.data.sealed).toBe(false);
    const cap = capPointOf(beer!);
    expect(Math.hypot(rows[0]!.at![0] - cap[0], rows[0]!.at![1] - cap[1], rows[0]!.at![2] - cap[2])).toBeLessThan(0.3);
  }, 240000);
});
