// The shop's events go through the game (the lead's ruling B381, point 3, Dec 4, 2026): one event, one happening,
// one moment. An event the shop raises on tick N is given to the game on tick N + 1 as the player's `thing`, on
// the list the move reader fills; the game says `thing_done`; the men's scenes read it in world.game.happenings,
// the night's transcript holds it, and the talk hears it there, once, through its own hook. The shop tells the
// talk nothing itself.
//
// Each of the 98 events of script/shop_events.json that has a moment is played by its gag in a night of its own
// preset (src/shop/gags.ts), and what the talk is told is counted at the talk's one door: `tell` of the night's
// hook (src/talk/adapter.ts), the door the game calls and the door the shop called before this ruling.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { inOrder } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { GameEvent, NightHookObject } from "../src/game/events";
import { gameNumbers } from "../src/game/numbers";
import { happeningInWords } from "../src/game/transcript";
import { presetOfGag, SHOP_GAGS } from "../src/shop/gags";
import { SHOP_EVENTS } from "../src/talk/data";

const hz = config.clock.tickHz;
const WITH_A_MOMENT = SHOP_EVENTS.filter((e) => e.moment);

interface Thing {
  name: string;
  man: string | null;
  tick: number;
}

/** A gag played through in a night of its own preset, with every `thing_done` counted at each place it is read. */
const play = (name: string) => {
  const gag = SHOP_GAGS[name];
  const night = startNight({ preset: presetOfGag(name) });
  const hook = night.set.talk.talk() as unknown as Required<Pick<NightHookObject, "tell">>;
  expect(hook, "the night has no talk").toBeTruthy();
  /** What the talk was told, by whoever told it. */
  const told: Thing[] = [];
  const tell = hook.tell;
  hook.tell = (e, v) => {
    if (e.kind === "thing_done") told.push({ name: e.name, man: e.man, tick: e.tick });
    return tell(e, v);
  };
  /** What a man's scene reads: world.game.happenings, tick by tick. */
  const happened: Thing[] = [];
  /** moment → the ticks a line of it started on */
  const started = new Map<string, number[]>();
  const ticks = gag.seconds * hz;
  for (let t = 0; t < ticks; t++) {
    night.engine.step(1);
    const world = night.engine.world;
    for (const h of world.game.happenings) if (h.kind === "thing_done") happened.push({ name: h.name, man: h.man, tick: h.tick });
    for (const l of world.talk.started) if (l.momentId) started.set(l.momentId, [...(started.get(l.momentId) ?? []), l.startTick]);
  }
  const events: readonly GameEvent[] = night.set.game.night()?.events ?? [];
  return { night, told, happened, started, events, lastTick: night.engine.world.tick - 1 };
};

describe("the shop's events go through the game", () => {
  it("98 events of script/shop_events.json have a moment", () => {
    expect(WITH_A_MOMENT.length).toBe(98);
  });

  // The lead's ruling B407: the engine's order stays the moves, then the giver, then the game.
  it("in the engine's order the shop's giver comes after every system of the slot \"moves\" and straight before the system named \"game\"", () => {
    for (const playerByHands of [false, true]) {
      const set = makeSystems({ playerByHands });
      // The engine's own order of the night's list (src/core/engine.ts: slot by slot, the list's order inside a slot).
      const ordered = inOrder(set.systems);
      const giver = ordered.indexOf(set.shop.gives);
      expect(giver, "the giver is in the night's list").toBeGreaterThanOrEqual(0);
      expect(ordered.filter((sy) => sy === set.shop.gives).length).toBe(1);
      const moves = ordered.map((sy, i) => (sy.slot === "moves" ? i : -1)).filter((i) => i >= 0);
      expect(moves.length).toBe(playerByHands ? 1 : 2);
      for (const i of moves) expect(i, `${ordered[i].name} is before the giver`).toBeLessThan(giver);
      expect(ordered[giver + 1].name).toBe("game");
      expect(ordered[giver + 1]).toBe(set.game);
      // Between the last system of the slot "moves" and the giver stands nothing but the game's other giver, by name.
      // RESTATED Dec 16, 2026 (was: nothing stands between, `giver` is the last move's place plus one): the lead's
      // fb58e58d put "game.activity" (src/core/activity.ts, the reader of the table's own results that gives to the
      // game) in the slot "game" before the shop's giver. Any other system there is red; a tree without it is green.
      expect(ordered.slice(Math.max(...moves) + 1, giver).map((sy) => sy.name).filter((name) => name !== "game.activity")).toEqual([]);
    }
  });

  it.each(WITH_A_MOMENT.map((e) => e.event))("%s: one happening on the tick after it is raised, in the transcript, and the talk is told it once", (name) => {
    const row = SHOP_EVENTS.find((e) => e.event === name)!;
    const { night, told, happened, started, events, lastTick } = play(name);
    const raised = night.set.shop.dispatchedEvents();
    const own = raised.filter((e) => e.event === name);
    expect(own.length, `${name} was not raised`).toBeGreaterThan(0);

    // Every event the shop raised in this night was given to the game on the next tick (one raised on the
    // night's last tick is still waiting, and is left out).
    const given = raised.filter((e) => e.dispatchedTick < lastTick);
    for (const e of given) expect(e.givenTick, `${e.event} raised on ${e.dispatchedTick}`).toBe(e.dispatchedTick + 1);
    const asGiven: Thing[] = given.map((e) => ({ name: e.event, man: e.man, tick: e.givenTick as number }));

    // One happening for each, on that tick: what a man's scene reads.
    expect(happened).toEqual(asGiven);
    // The night's transcript holds each, and says it in words.
    const inTheNight = events.filter((e): e is Extract<GameEvent, { kind: "thing_done" }> => e.kind === "thing_done");
    expect(inTheNight.map((e) => ({ name: e.name, man: e.man, tick: e.tick }))).toEqual(asGiven);
    const words = inTheNight.filter((e) => e.name === name).map((e) => happeningInWords(e, gameNumbers(config)));
    expect(words.length).toBe(own.length);
    for (const w of words) expect(w).toContain(`The player does a thing the game only carries: ${name}`);
    // The talk is told each exactly once, on that tick, and by nobody else.
    expect(told).toEqual(asGiven);
    expect(told.filter((t) => t.name === name).length).toBe(own.length);

    // Its moment: a line of it starts, and not before the talk was told.
    const first = Math.min(...own.map((e) => e.givenTick ?? Infinity));
    const lines = (started.get(row.moment as string) ?? []).filter((t) => t >= first);
    expect(lines.length, `no line of ${row.moment} started after ${name} was told`).toBeGreaterThan(0);
  });
});
