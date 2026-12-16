// A THING A MAN TOSSES BACK TO ITS PLACE IS HEARD WHERE IT COMES DOWN (the lead's B8537 and B8544, Dec 16, 2026:
// "coverage of visible actions with available recordings").
//
// WHAT WAS: the table puts a thing back by a man's hand (src/scenes/table/queries.ts, comeBack: the row "came_back",
// on the man; it waits in his hand, flies a computed path and ends it with "landed" at speed 0). Speed 0 is no
// landing to the sound (a card dealt ends its way the same), so the bottle, the keys and the ranking card were seen
// to come down at their place and nothing was heard.
// WHAT IS: src/sound/things.ts, TOSSED_BACK and stepTaken: on the first tick such a thing is at rest on a top of the
// table it sounds as it does when the player's hand sets it there (bottle.down, keys.drop, glass.down_felt), and the
// ranking card is card.ranking, "put down". One play, at the thing. No file is bought or borrowed: each row is the
// list's own sound of that thing coming down on that top.
//
// The nights are the joined game (startNight). The bottle goes the whole real way: the scripted hand takes it and
// tosses it off the table, it breaks on the floor, the table brings it back whole. The keys and the ranking card are
// laid on the floor by the test (the state a stray has) and the table's own bringBackStrays does the rest.
// The bars are ticks and places. Seconds are printed as measures. A real headset is UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, SoundEvent, Thing, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { THING_SOUNDS, TOSSED_BACK } from "../src/sound/things";

type Step = Parameters<ReturnType<typeof scriptedHands>["add"]>[0][number];

/** night.later seed 1987 with the scripted hands. At step 60 the script is given, or the thing is laid on the floor. */
const back = (id: string, script: Step[] | null) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  night.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
  const thing = (): Thing => (world.things.list as Thing[]).find((x) => x.id === id)!;
  let from = 0;
  let cameBack = -1;
  let by = "";
  let leftHand = -1;
  let atRest = -1;
  let landedZero = -1;
  for (let i = 0; i < 1500 && (atRest < 0 || world.tick - atRest <= 120); i++) {
    const tick = world.tick;
    night.engine.step(1);
    const t = thing();
    if (i === 60) {
      from = world.sound.events.length;
      if (script) hands.add(script);
      else {
        t.p = [0.3, 0.02, 1.2];
        t.where = "floor";
        t.v = [0, 0, 0];
        t.w = [0, 0, 0];
        t.asleep = true;
      }
    }
    for (const h of world.things.happened as unknown as Array<Record<string, unknown>>) {
      if (h.id !== id) continue;
      if (h.what === "came_back" && cameBack < 0) { cameBack = tick; by = String(h.on); }
      if (h.what === "landed" && cameBack >= 0 && h.speed === 0) landedZero = tick;
    }
    if (cameBack >= 0 && leftHand < 0 && t.where === "air") leftHand = tick;
    if (cameBack >= 0 && atRest < 0 && t.where === "table" && t.data?.path !== true) atRest = tick;
  }
  const t = thing();
  const heard: SoundEvent[] = world.sound.events.slice(from).filter((e) => e.action === "play" && e.tick >= cameBack && cameBack >= 0);
  return { world, hz: night.engine.ctx.clock.tickHz, t, cameBack, by, leftHand, atRest, landedZero, heard };
};

const off = (e: SoundEvent, t: Thing): number => (e.at ? Math.hypot(e.at[0] - t.p[0], e.at[1] - t.p[1], e.at[2] - t.p[2]) : Infinity);

describe("a thing a man tosses back to its place", () => {
  it("by the rule: each kind sounds as the player's hand setting it there does, on the tops the list has a sound for, and a landing at speed 0 is still no landing", () => {
    expect(Object.keys(TOSSED_BACK).sort()).toEqual(["beer_bottle", "glass", "keys", "whiskey_bottle"]);
    expect(TOSSED_BACK.glass).toEqual({ felt: "glass.down_felt", rail: "glass.down_wood", "side table": "glass.down_wood", crate: "glass.down_wood" });
    expect(TOSSED_BACK.keys).toEqual({ felt: "keys.drop" });
    // Each id is the one the table's own landing of that kind on that top has (THING_SOUNDS): nothing is borrowed.
    for (const [kind, tops] of Object.entries(TOSSED_BACK)) for (const [top, id] of Object.entries(tops)) {
      const own = THING_SOUNDS.filter((r) => r.what === "landed" && r.kinds.includes(kind) && (r.on ?? []).includes(top === "crate" ? "side table" : top)).map((r) => r.id);
      expect(own, `${kind} on ${top}`).toContain(id);
    }
  });

  it("the whiskey bottle the player breaks on the floor comes back whole from a man's hand and is heard set down at its place, once", () => {
    const r = back("whiskey_bottle", [{ do: "take", hand: "right", thing: "whiskey_bottle" }, { do: "wait", seconds: 0.5 }, { do: "toss", hand: "right", toward: [0.9, 1.6] }]);
    expect(r.cameBack).toBeGreaterThan(0);
    expect(["Sal", "Vince", "Donnie"]).toContain(r.by);
    expect(r.leftHand).toBeGreaterThan(r.cameBack);
    expect(r.atRest).toBeGreaterThan(r.leftHand);
    expect(r.landedZero).toBe(r.atRest);
    expect(r.t.data.broken).not.toBe(true);
    const downs = r.heard.filter((e) => e.id === "bottle.down");
    expect(downs.length).toBe(1);
    expect(downs[0]!.tick).toBe(r.atRest);
    expect(off(downs[0]!, r.t)).toBeLessThan(0.01);
    // In his hand and in the air it makes no sound of a bottle.
    expect(r.heard.filter((e) => e.id.startsWith("bottle.") && e.tick < r.atRest).map((e) => `${e.tick} ${e.id}`)).toEqual([]);
    console.log(`the bottle: back by ${r.by} at tick ${r.cameBack}, out of his hand ${r.leftHand}, at rest ${r.atRest} (${((r.atRest - r.cameBack) / r.hz).toFixed(2)} s, measure), bottle.down at ${downs[0]!.tick}, ${(off(downs[0]!, r.t) * 1000).toFixed(0)} mm from it`);
  }, 120000);

  it("the car keys and the ranking card that lie on the floor come back and are heard at their place, once each", () => {
    for (const [id, sound] of [["keys", "keys.drop"], ["ranking_card", "card.ranking"]] as const) {
      const r = back(id, null);
      expect(r.cameBack, id).toBeGreaterThan(0);
      expect(r.atRest, id).toBeGreaterThan(r.leftHand);
      expect(r.landedZero, id).toBe(r.atRest);
      expect(r.t.where, id).toBe("table");
      const downs = r.heard.filter((e) => e.id === sound);
      expect(downs.map((e) => e.tick), id).toEqual([r.atRest]);
      if (downs[0]!.at) expect(off(downs[0]!, r.t), id).toBeLessThan(0.01);
      else expect(downs[0]!.source, id).toBe(`thing:${id}`);
      console.log(`${id}: back by ${r.by} at tick ${r.cameBack}, out of his hand ${r.leftHand}, at rest ${r.atRest} (${((r.atRest - r.cameBack) / r.hz).toFixed(2)} s, measure), ${sound} at ${downs[0]!.tick}`);
    }
  }, 120000);
});
