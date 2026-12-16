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
import type { Inputs, InputSource, SoundEvent, Thing, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { lampPlaces } from "../src/scenes/room/room";
import { gripPointOf } from "../src/scenes/table/queries";
import { KEYS_HAND } from "../src/sound/things";

interface Said { tick: number; what: string; cue: string; id: string; on: string; speed: number }
interface Rest { tick: number; on: string; where: string }
type Step = Parameters<ReturnType<typeof scriptedHands>["add"]>[0][number];

/** The sounds this file reads: every one a loose thing or the player's wrist makes. The men's and the room's own go on beside them. */
const MINE = /^(drop\.|dice\.|cards\.floor|card\.ranking|glass\.|bottle\.|beer\.|pour\.|keys\.|peanut\.|watch\.|lamp\.)/;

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
  return { night, world, hands, play, lead, wristFor, hz: night.engine.ctx.clock.tickHz };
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

  it("the dice thrown on the felt and off the table, a card thrown off the table: dice.roll, dice.floor, cards.floor on the landing's tick", () => {
    const a = play([{ do: "take", hand: "right", thing: "dice.0" }, { do: "toss", hand: "right", toward: [0, 0] }], 300);
    const felt = a.said.filter((s) => s.what === "landed" && s.id.startsWith("dice.") && s.on === "felt" && s.speed > 0);
    expect(felt.length).toBeGreaterThan(0);
    expect(of(a.heard, "dice.roll")[0]?.tick).toBe(felt[0]!.tick);
    const b = play([{ do: "take", hand: "right", thing: "dice.0" }, { do: "toss", hand: "right", toward: [1.6, 0.2] }], 360);
    const floor = b.said.filter((s) => s.what === "landed" && s.id.startsWith("dice.") && s.on === "floor" && s.speed > 0);
    expect(floor.length).toBeGreaterThan(0);
    expect(of(b.heard, "dice.floor")[0]?.tick).toBe(floor[0]!.tick);
    const c = play([{ do: "take", hand: "right", thing: "card.51" }, { do: "toss", hand: "right", toward: [1.6, 0.2] }], 300);
    const card = came(c.said, "landed", "card.51", "floor");
    expect(card.length).toBe(1);
    expect(of(c.heard, "cards.floor").map((e) => e.tick)).toEqual([card[0]!.tick]);
    console.log(`MEASURED: dice on felt tick ${felt[0]!.tick}, heard ${told(of(a.heard, "dice.roll"))}; dice on floor tick ${floor[0]!.tick}, heard ${told(of(b.heard, "dice.floor"))}; card.51 on floor tick ${card[0]!.tick}, heard ${told(of(c.heard, "cards.floor"))}`);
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
    // The camera is bought in the game's own shop by a press on tick 30 and stands on the table when it has come.
    const n = nightByHands("shop.buy:camera");
    n.play(600);
    const camera = n.world.things.list.find((t: Thing) => t.kind === "camera" && t.where !== "away");
    expect(camera, "no camera came").toBeDefined();
    n.hands.add([{ do: "take", hand: "right", thing: camera!.id }, { do: "toss", hand: "right", toward: [1.6, 0.2] }]);
    const b = n.play(440);
    const floor = came(b.said, "landed", camera!.id, "floor");
    expect(floor.length).toBeGreaterThan(0);
    expect(of(b.heard, "drop.plastic_floor").map((e) => e.tick)).toEqual([floor[0]!.tick]);
    console.log(`MEASURED: lighter hit the wall tick ${wall[0]!.tick} at ${wall[0]!.speed.toFixed(2)} m/s, heard ${told(a.heard)}; camera ${camera!.id} on the floor tick ${floor[0]!.tick} at ${floor[0]!.speed.toFixed(2)} m/s, heard ${told(b.heard)}`);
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
