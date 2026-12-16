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

interface Said { tick: number; what: string; cue: string; id: string; on: string; speed: number }
interface Rest { tick: number; on: string; where: string }
type Step = Parameters<ReturnType<typeof scriptedHands>["add"]>[0][number];

/** The sounds this file reads: every one a loose thing or the player's wrist makes. The men's and the room's own go on beside them. */
const MINE = /^(drop\.|dice\.|cards\.floor|card\.ranking|glass\.|bottle\.|beer\.|pour\.|keys\.|peanut\.|watch\.)/;

/** night.later, seed 1987: 120 ticks in, the script is given and `ticks` ticks are played. */
const play = (script: Step[], ticks: number, watch?: string) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  night.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
  night.engine.step(120);
  const from = world.sound.events.length;
  hands.add(script);
  const said: Said[] = [];
  /** The first tick the watched thing, let go by the hand that held it, is at rest on the table (not on a way). */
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
  return { world, said, heard, rest, hz: night.engine.ctx.clock.tickHz };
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
});
