// THE PEANUT'S WIRE. The talk's row C6.m05 (src/talk/triggers.ts, "A peanut lands in Sal's glass") waits for the
// happening `peanut.in_glass`, one of the talk's own names (src/talk/facts.ts, TABLE_KINDS). Before this file
// nothing in the game sent it: the shop raised only `hands.peanut.<man>` for a peanut (src/shop/items.ts).
//
// Here a night is played in which the player uses the peanuts on a man's glass, by the press a script, a gag or a
// hand gives the shop (`shop.use:<json>`, src/shop/gags.ts), and the wire is read at each of its ends:
//   - the shop raises `peanut.in_glass` once and gives it to the game on the next tick as the player's `thing`
//     (the lead's ruling B381, point 3: one event, one happening, one moment);
//   - the talk is told it once, at its one door (`tell` of the night's hook, src/talk/adapter.ts);
//   - a line of C6.m05 is chosen: its first entry C6.19 starts, and not before the talk was told.
// The press is written out as text and not built with `usePress`, so that this row reads the press's door itself.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { GameEvent, NightHookObject } from "../src/game/events";
import { MOMENT } from "../src/talk/data";
import { ROWS } from "../src/talk/triggers";

const EVENT = "peanut.in_glass";
const MOMENT_ID = "C6.m05";
/** The tick of the take the press is given on: one second in, the table calm. */
const PRESS_TICK = 60;
/** As long as the take of this moment in tests/talk.mouth-drawn.test.ts: the six lines are said inside it. */
const TICKS = 2700;

const inGlass = (man: string): string => `shop.use:${JSON.stringify({ item: "peanuts", kind: "in_glass", man })}`;

interface Thing {
  name: string;
  man: string | null;
  tick: number;
}

/** A later night from sitting down (seed 1987, the config's), with the presses given on their ticks. */
const play = (presses: Readonly<Record<number, string[]>>, ticks = TICKS) => {
  const night = startNight({
    preset: "night.later",
    seed: 1987,
    script: Object.entries(presses).map(([tick, list]) => ({ tick: Number(tick), presses: list })),
  });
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
  /** Every line that started, in order. */
  const lines: { lineId: string; momentId: string | null; startTick: number }[] = [];
  for (let t = 0; t < ticks; t++) {
    night.engine.step(1);
    const world = night.engine.world;
    for (const h of world.game.happenings) if (h.kind === "thing_done") happened.push({ name: h.name, man: h.man, tick: h.tick });
    for (const l of world.talk.started) lines.push({ lineId: l.lineId, momentId: l.momentId, startTick: l.startTick });
  }
  const events: readonly GameEvent[] = night.set.game.night()?.events ?? [];
  return { night, told, happened, lines, events, startTick: night.startTick };
};

describe("the peanut's wire: a peanut in Sal's glass starts the men's lines about it", () => {
  it("the talk's row C6.m05 waits for peanut.in_glass and for nothing else", () => {
    const row = ROWS.find((r) => r.moment === MOMENT_ID);
    expect(row, "the trigger table has no row C6.m05").toBeTruthy();
    expect(row!.on).toEqual([EVENT]);
    expect(MOMENT.get(MOMENT_ID)!.entries[0].id).toBe("C6.19");
  });

  it("the peanuts used on Sal's glass: peanut.in_glass is sent once, the talk is told it once, and C6.19 starts", () => {
    const { night, told, happened, lines, events, startTick } = play({ [PRESS_TICK]: [inGlass("Sal")] });
    expect(night.set.shop.refusedPresses(), "the shop refused the press").toEqual([]);

    // The shop raises it once, on the tick of the press, and gives it to the game on the tick after.
    const raised = night.set.shop.dispatchedEvents().filter((e) => e.event === EVENT);
    expect(raised.length, `${EVENT} was raised ${raised.length} times by the shop`).toBe(1);
    expect(raised[0].man).toBe("Sal");
    expect(raised[0].dispatchedTick).toBe(startTick + PRESS_TICK);
    expect(raised[0].givenTick).toBe(raised[0].dispatchedTick + 1);
    const asGiven: Thing[] = [{ name: EVENT, man: "Sal", tick: raised[0].givenTick as number }];

    // One happening, on that tick: what a man's scene reads, and what the night's transcript holds.
    expect(happened.filter((h) => h.name === EVENT)).toEqual(asGiven);
    const inTheNight = events.filter((e): e is Extract<GameEvent, { kind: "thing_done" }> => e.kind === "thing_done" && e.name === EVENT);
    expect(inTheNight.map((e) => ({ name: e.name, man: e.man, tick: e.tick }))).toEqual(asGiven);
    // The tick of the use travels with it (the lead's ruling B429, point 2).
    expect(inTheNight[0].happenedTick).toBe(raised[0].dispatchedTick);

    // The talk is told it exactly once, on that tick, and by nobody else.
    expect(told.filter((t) => t.name === EVENT)).toEqual(asGiven);

    // The row's line is chosen: C6.19, the moment's first entry, starts, and not before the talk was told.
    const own = lines.filter((l) => l.momentId === MOMENT_ID);
    expect(own.length, `no line of ${MOMENT_ID} started after ${EVENT} was told`).toBeGreaterThan(0);
    expect(own[0].lineId).toBe("C6.19");
    expect(own[0].startTick).toBeGreaterThanOrEqual(asGiven[0].tick);
    // The moment is a sequence of six: each is said once, in the script's order.
    expect(own.map((l) => l.lineId)).toEqual(["C6.19", "C6.20", "C6.21", "C6.22", "C6.23", "C6.24"]);
  });

  it("a second peanut in Sal's glass, after the six lines: it is sent again, the talk is told again, and no line of the row is said twice", () => {
    const SECOND = 2_700;
    const { night, told, lines } = play({ [PRESS_TICK]: [inGlass("Sal")], [SECOND]: [inGlass("Sal")] }, SECOND + 1_500);
    expect(night.set.shop.refusedPresses(), "the shop refused a press").toEqual([]);
    const raised = night.set.shop.dispatchedEvents().filter((e) => e.event === EVENT);
    expect(raised.map((e) => e.dispatchedTick)).toEqual([night.startTick + PRESS_TICK, night.startTick + SECOND]);
    expect(told.filter((t) => t.name === EVENT).length).toBe(2);
    expect(lines.filter((l) => l.momentId === MOMENT_ID).map((l) => l.lineId)).toEqual(["C6.19", "C6.20", "C6.21", "C6.22", "C6.23", "C6.24"]);
  });

  it.each(["Vince", "Donnie"])("the peanuts used on %s's glass: the press is taken, and nothing is sent (the script has lines for Sal's glass alone)", (man) => {
    const { night, told, lines } = play({ [PRESS_TICK]: [inGlass(man)] }, 900);
    expect(night.set.shop.refusedPresses(), "the shop refused the press").toEqual([]);
    expect(night.set.shop.dispatchedEvents().filter((e) => e.event === EVENT)).toEqual([]);
    expect(told.filter((t) => t.name === EVENT)).toEqual([]);
    expect(lines.filter((l) => l.momentId === MOMENT_ID)).toEqual([]);
  });

  it("a press that names no man, or a man who is none of the three, is refused as no use", () => {
    const noMan = `shop.use:${JSON.stringify({ item: "peanuts", kind: "in_glass" })}`;
    const { night, told } = play({ [PRESS_TICK]: [noMan, inGlass("You")] }, 300);
    expect(night.set.shop.refusedPresses().map((r) => r.why)).toEqual(["not a use", "not a use"]);
    expect(told.filter((t) => t.name === EVENT)).toEqual([]);
  });
});
