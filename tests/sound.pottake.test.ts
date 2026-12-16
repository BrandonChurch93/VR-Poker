// A STACK THE PLAYER'S OWN HAND TAKES OFF THE POT IS HEARD (the lead's B8537 and B8544, Dec 16, 2026: "coverage of
// visible actions with available recordings"; "yes to the real pickup check including key exclusion").
//
// WHAT WAS: the table says one row of world.things.happened on the tick the player's hand takes a piece of the pot
// (src/scenes/table/acts.ts, sayTaken: what "activity", cue "pot.take", at the piece). The men answer it (src/talk,
// "money.take.pot"); the sound had no line for the cue and counted it unheard.
// WHAT IS: a STACK taken is the list's own "a stack picked up" (money.handle, "the bills in a hand"): one play on the
// row's tick, at the row's place. Loose KEYS sound once at pickup (keys.handle, stepTaken). Staked keys
// may not be picked up (B8974), so an attempt makes no row and no sound. A ROLL has one set down or tossed in and none
// taken up: no line, silent, counted unheard (a gap that is said, not filled with another row's file).
// The sound listens only. No take is bought, none is borrowed.
//
// Both nights are the joined game (startNight) with the hands' own scripted source; the bars are ticks and places.
// Seconds are printed as measures. A real headset is UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, SoundEvent, Thing, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { ACTIVITY_SILENT, ACTIVITY_SOUNDS, KEYS_HAND, soundOfActivity, unheardActivities } from "../src/sound/things";

interface Row { tick: number; id: string; at: [number, number, number] }

/** Ask the same scripted right hand to pick up a piece in the pot or, for the positive keys control, before staking. */
const tryTake = (preset: string, seed: number, kind: string, ticksAfter: number, inPot = true) => {
  const night = startNight({ preset, seed });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  night.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
  let asked = -1;
  let took = -1;
  let piece = "";
  const rows: Row[] = [];
  const heard: SoundEvent[] = [];
  let from = 0;
  for (let i = 0; i < 1500 && (asked < 0 || world.tick - asked <= ticksAfter); i++) {
    const tick = world.tick;
    night.engine.step(1);
    if (asked < 0 && i >= 60) {
      const t = (world.things.list as Thing[]).find((x) => x.kind === kind && (x.data?.spot === "pot") === inPot && x.where === "table" && x.heldBy === null && x.data?.path !== true);
      if (t) {
        asked = tick;
        piece = t.id;
        from = world.sound.events.length;
        hands.add([{ do: "take", hand: "right", thing: piece }]);
      }
    }
    for (const h of world.things.happened as unknown as Array<Record<string, unknown>>) if (h.what === "activity" && h.cue === "pot.take") rows.push({ tick, id: String(h.id), at: h.at as [number, number, number] });
    const t = (world.things.list as Thing[]).find((x) => x.id === piece);
    if (took < 0 && t && t.heldBy === "right") took = tick;
  }
  for (const e of world.sound.events.slice(from)) if (e.action === "play" && (e.id === "money.handle" || e.id.startsWith("keys."))) heard.push(e);
  return { world, hz: night.engine.ctx.clock.tickHz, asked, took, piece, rows, heard };
};

describe("a piece of the pot taken by the player's hand", () => {
  it("by the rule: a stack is money.handle, not again within half a second; the keys are keys.handle by KEYS_HAND's own numbers; a roll has no line and no borrowed file", () => {
    expect(soundOfActivity("pot.take", "stack")).toEqual({ cue: "pot.take", kinds: ["stack"], id: "money.handle", once: 0.5 });
    expect(soundOfActivity("pot.take", "keys")).toEqual({ cue: "pot.take", kinds: ["keys"], id: KEYS_HAND.id, once: KEYS_HAND.once });
    expect(soundOfActivity("pot.take", "roll")).toBeNull();
    expect(soundOfActivity("pot.take", undefined)).toBeNull();
    expect(ACTIVITY_SOUNDS.filter((l) => l.cue === "pot.take")).toHaveLength(2);
    expect("pot.take" in ACTIVITY_SILENT).toBe(false);
  });

  it("a stack (night.later, seed 1987): one row of the table's on the tick the hand has it, one play of money.handle on that tick at that place, and no other placed one", () => {
    const a = tryTake("night.later", 1987, "stack", 240);
    expect(a.asked).toBeGreaterThan(0);
    expect(a.took, "the hand took the stack").toBeGreaterThan(a.asked);
    expect(a.rows.map((r) => `${r.tick} ${r.id}`)).toEqual([`${a.took} ${a.piece}`]);
    // The men's own handling of money plays at a seat (a named source); the pot's is at a place.
    const placed = a.heard.filter((e) => e.id === "money.handle" && e.source === null);
    expect(placed.map((e) => e.tick)).toEqual([a.took]);
    expect(placed[0]!.at).toEqual(a.rows[0]!.at);
    expect(a.heard.filter((e) => e.id.startsWith("keys."))).toEqual([]);
    expect(unheardActivities(a.world).get("pot.take")).toBeUndefined();
    console.log(`MEASURED: stack ${a.piece} asked for tick ${a.asked}, in the hand tick ${a.took} (${((a.took - a.asked) / a.hz).toFixed(2)} s); pot.take row tick ${a.rows[0]!.tick} at [${a.rows[0]!.at.map((v) => v.toFixed(3))}]; money.handle tick ${placed[0]!.tick}, gain ${placed[0]!.gain.toFixed(2)}, take ${placed[0]!.take}`);
  }, 240000);

  it("leaves staked keys in the pot without sounding a pickup when the right hand tries to take them", () => {
    const a = tryTake("keys.hand", 3, "keys", 240);
    expect(a.asked).toBeGreaterThan(0);
    expect(a.piece).toBe("keys");
    expect(a.world.game.view!.player.hasKeys).toBe(false);
    expect(a.took).toBe(-1);
    expect(a.world.things.list.find(t => t.id === a.piece)).toMatchObject({ data: { spot: "pot" }, heldBy: null });
    expect(a.rows).toEqual([]);
    expect(a.heard.filter(e => e.id === KEYS_HAND.id || (e.id === "money.handle" && e.source === null))).toEqual([]);
    expect(unheardActivities(a.world).get("pot.take")).toBeUndefined();
  }, 240000);

  it("the same hand taking the loose keys before the stake sounds one keys.handle at pickup, not a pot grab", () => {
    const a = tryTake("keys.offer", 3, "keys", 120, false);
    expect(a.asked).toBeGreaterThan(0);
    expect(a.piece).toBe("keys");
    expect(a.took).toBeGreaterThan(a.asked);
    expect(a.rows).toEqual([]);
    expect(a.heard.filter((e) => e.id === KEYS_HAND.id).map((e) => e.tick)).toEqual([a.took]);
    expect(a.heard.filter((e) => e.id === "money.handle" && e.source === null)).toEqual([]);
    expect(unheardActivities(a.world).get("pot.take")).toBeUndefined();
  }, 240000);
});
