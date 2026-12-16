// SAL'S FAN WAITS IN HIS HOLD FOR THE STEP OF HIS SHOW THAT LAYS IT (the men's ask of Dec 15, 2026, by the lead's
// B8053: "then Sal fan"). His performance "sal.action.show-his-cards.1" is 45 puppet steps and lays his cards at
// its step 25; the table laid them on the game's hand_shown, so played he would lift and turn an empty hand
// (src/scenes/sal/built/played.ts, NOT_YET).
//
// WHAT IS ASKED (src/scenes/table/cards.ts: SAL_SHOW, holdSalShow, stepSalShow), in night.first, seed 2, the
// player played by the game, the sound's list read, stepped to Sal's first show (hand_shown on tick 8,308):
//   1. with no step named (SAL_SHOW.layStep null, as it is until the men play the performance) his cards are
//      laid on the tick after hand_shown, face up, as before: nothing is changed;
//   2. with step 25 named and his action as long as the performance (45 steps): his five cards stay in his fan,
//      face down, through the tick 13 before the step's; they are laid face up 12 ticks before it; on the tick
//      before the step's and on the step's tick each lies in its place of his row, face up, on the table; no
//      card lies there on the tick before that;
//   3. with step 25 named and his action as it is today (18 steps: it ends before the step): his cards are laid
//      face up no later than the tick he begins "show his cards" (he begins within a puppet step of hand_shown);
//   4. with step 25 named and the show cut at its step 10 (his action ended there): his cards are laid face up
//      on the tick after the cut, and lie in his row a way's ticks later; the mark is on no card on any of the
//      1,500 ticks read after that.
// HOW ROW 2 AND 4 ARE MADE: the men's action lasts 18 puppet steps today. The test writes the performance's 45
// steps (row 2) or the cut (row 4) into his state on the tick he begins; the men's commit that plays the
// performance makes the length itself. STATED, not shown here: that commit sets SAL_SHOW.layStep.
// WHAT THIS DOES NOT SHOW: how the show looks (nothing is drawn here; the drawer has a card of his fan in his
// left hold and one on its way on the line to it, tests/table.carryfan.test.ts); a show cut by an action that
// has his fan on the felt; Vince's or Donnie's show (theirs are their own: src/scenes/men/holds.ts); any seed
// but 2. Ticks are asserted; nothing is timed.
// MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import { afterEach, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { FAN_WAY_TICKS, SAL_SHOW, rowCardPose } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 2;
const PER_STEP = clockNumbers().tickHz / clockNumbers().puppetStepHz;
/** The step of "sal.action.show-his-cards.1" that lays his cards, and the performance's steps (the men's numbers). */
const LAY_STEP = 25;
const SHOW_STEPS = 45;
const TICKS_MOST = 12000;
/** A card lies in its place of the row within this, metres (the cards of his row lie on one another: MEASURED 0.3 and 0.6 mm over the felt's place once they have settled). */
const LIES_M = 0.001;

interface Tick { tick: number; spots: string[]; faceUp: boolean[]; where: string[]; off: number; marked: number }
interface Show { shownAt: number; began: number; until: number; ticks: Map<number, Tick> }

const salsCards = (world: World): Thing[] => world.things.list.filter((t) => t.kind === "card" && t.data.seat === "Sal");
const offRow = (t: Thing): number => {
  const p = rowCardPose("Sal", Number(t.data.slot), true).p;
  return Math.hypot(t.p[0] - p[0], t.p[1] - p[1], t.p[2] - p[2]);
};

/** Steps the night through Sal's first show and `after` ticks more. `onBegin` may write his state on the tick he begins. */
const readShow = async (onBegin: ((world: World) => void) | null, onTick: ((world: World, began: number) => void) | null = null, after = 260): Promise<Show> => {
  await readTheList();
  const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
  const world: World = n.engine.world;
  const show: Show = { shownAt: -1, began: -1, until: -1, ticks: new Map() };
  while (world.tick < TICKS_MOST && !world.game.over) {
    n.engine.step(1);
    const tick = world.tick;
    if (show.shownAt < 0) for (const e of world.game.happenings) if (e.kind === "hand_shown" && e.seat === "Sal") show.shownAt = tick;
    if (show.shownAt < 0) continue;
    const sal = world.men.Sal;
    if (show.began < 0 && sal.action === "show his cards" && sal.actionSince >= show.shownAt - PER_STEP) {
      show.began = sal.actionSince;
      onBegin?.(world);
      show.until = world.men.Sal.actionUntil;
    }
    if (show.began >= 0) onTick?.(world, show.began);
    const cards = salsCards(world);
    show.ticks.set(tick, {
      tick,
      spots: cards.map((t) => String(t.data.spot)),
      faceUp: cards.map((t) => t.data.faceUp === true),
      where: cards.map((t) => t.where),
      off: cards.reduce((most, t) => Math.max(most, offRow(t)), 0),
      marked: world.things.list.filter((t) => t.kind === "card" && "showFrom" in t.data).length,
    });
    if (tick >= show.shownAt + after) break;
  }
  return show;
};
const all = (list: readonly unknown[], v: unknown): boolean => list.length === 5 && list.every((x) => x === v);
const firstLaid = (s: Show): number => [...s.ticks.values()].find((t) => all(t.spots, "row"))?.tick ?? -1;
const firstLying = (s: Show): number => [...s.ticks.values()].find((t) => all(t.spots, "row") && all(t.faceUp, true) && all(t.where, "table") && t.off <= LIES_M)?.tick ?? -1;

describe("Sal's fan and the step of his show that lays it", () => {
  afterEach(() => {
    SAL_SHOW.layStep = null;
  });

  it("no step named: his cards are laid on the tick after hand_shown, face up, as before", async () => {
    expect(SAL_SHOW.layStep, "no step is named until the men play the performance").toBeNull();
    const s = await readShow(null);
    expect(s.shownAt, "Sal's first show of the night").toBe(8308);
    expect(all(s.ticks.get(s.shownAt)!.spots, "fan"), "in his fan on the tick of hand_shown").toBe(true);
    expect(firstLaid(s), "laid on the tick after hand_shown").toBe(s.shownAt + 1);
    expect(all(s.ticks.get(s.shownAt + 1)!.faceUp, true), "face up").toBe(true);
    console.log(`MEASURED no step named: hand_shown ${s.shownAt}, he begins +${s.began - s.shownAt} for ${(s.until - s.began) / PER_STEP} steps, laid +${firstLaid(s) - s.shownAt}, lying +${firstLying(s) - s.shownAt}`);
  }, 120000);

  it("step 25 named, the action as long as the performance: his fan stays in his hold, is laid 12 ticks before the step's tick and lies face up in his row on the tick before it and on it", async () => {
    SAL_SHOW.layStep = LAY_STEP;
    const s = await readShow((world) => {
      world.men.Sal.actionUntil = world.men.Sal.actionSince + SHOW_STEPS * PER_STEP;
    });
    const at = s.began + LAY_STEP * PER_STEP;
    expect(s.began, "he begins within a puppet step of hand_shown").toBeGreaterThanOrEqual(s.shownAt);
    expect(s.began, "he begins within a puppet step of hand_shown").toBeLessThanOrEqual(s.shownAt + PER_STEP);
    expect(s.until - s.began, "his action is the performance's 45 steps").toBe(SHOW_STEPS * PER_STEP);
    const inFan: number[] = [];
    for (let t = s.shownAt; t <= at - FAN_WAY_TICKS; t++) {
      const k = s.ticks.get(t)!;
      // The table reads the game's happenings on the step after the game's: the mark is on from the tick after hand_shown.
      if (!all(k.spots, "fan") || !all(k.faceUp, false) || (t > s.shownAt && k.marked !== 5)) inFan.push(t);
    }
    expect(inFan, "ticks from hand_shown to 12 before the step's on which a card is out of his fan, face up or unmarked").toEqual([]);
    expect(firstLaid(s), "laid a way's ticks before the step's tick, less the tick the world is drawn after its step").toBe(at - FAN_WAY_TICKS + 1);
    expect(all(s.ticks.get(firstLaid(s))!.faceUp, true), "laid face up").toBe(true);
    expect(firstLying(s), "each lies in its place of his row from the tick before the step's (the way takes no step on the tick his body steps)").toBe(at - 1);
    const on = s.ticks.get(at)!;
    expect([all(on.spots, "row"), all(on.faceUp, true), all(on.where, "table"), on.off <= LIES_M], "on the step's tick: in his row, face up, on the table, in place").toEqual([true, true, true, true]);
    expect(s.ticks.get(at - 2)!.off, "two ticks before the step's a card is still on its way, metres").toBeGreaterThan(0.005);
    expect(on.marked, "no card is marked once they are laid").toBe(0);
    console.log(`MEASURED step 25 named, 45 steps: hand_shown ${s.shownAt}, he begins +${s.began - s.shownAt}; in his fan through +${at - FAN_WAY_TICKS - s.shownAt}; laid +${firstLaid(s) - s.shownAt} (step's tick less ${at - firstLaid(s)}); lying +${firstLying(s) - s.shownAt} (step's tick less ${at - firstLying(s)}); ${(s.ticks.get(at - 2)!.off * 1000).toFixed(2)} mm from the row 2 ticks before the step's`);
  }, 120000);

  it("step 25 named, the action as it is today (it ends before the step): his cards are laid face up no later than the tick after he begins", async () => {
    SAL_SHOW.layStep = LAY_STEP;
    const s = await readShow(null);
    expect(s.until - s.began, "today's action ends before the step that lays").toBeLessThan(LAY_STEP * PER_STEP);
    expect(firstLaid(s), "laid no later than the tick after he begins").toBeLessThanOrEqual(s.began + 1);
    expect(firstLaid(s), "and not before hand_shown").toBeGreaterThan(s.shownAt);
    expect(all(s.ticks.get(firstLaid(s))!.faceUp, true), "face up").toBe(true);
    expect(firstLying(s), "lying within a way and a puppet step of that").toBeLessThanOrEqual(firstLaid(s) + FAN_WAY_TICKS + PER_STEP);
    console.log(`MEASURED step 25 named, today's ${(s.until - s.began) / PER_STEP} steps: he begins +${s.began - s.shownAt}, laid +${firstLaid(s) - s.shownAt}, lying +${firstLying(s) - s.shownAt}`);
  }, 120000);

  it("step 25 named, the show cut at its step 10: his cards are laid face up on the tick after the cut and lie in his row a way later; no card is marked after that", async () => {
    SAL_SHOW.layStep = LAY_STEP;
    const CUT = 10 * PER_STEP;
    const s = await readShow(
      (world) => {
        world.men.Sal.actionUntil = world.men.Sal.actionSince + SHOW_STEPS * PER_STEP;
      },
      (world, began) => {
        if (world.tick === began + CUT && world.men.Sal.action === "show his cards") world.men.Sal.actionUntil = world.tick;
      },
      1500,
    );
    const cut = s.began + CUT;
    expect(all(s.ticks.get(cut)!.spots, "fan"), "in his fan on the tick of the cut").toBe(true);
    expect(firstLaid(s), "laid on the tick after the cut").toBe(cut + 1);
    expect(all(s.ticks.get(cut + 1)!.faceUp, true), "face up").toBe(true);
    expect(firstLying(s), "lying within a way and a puppet step of that").toBeLessThanOrEqual(cut + 1 + FAN_WAY_TICKS + PER_STEP);
    const marked = [...s.ticks.values()].filter((t) => t.tick > cut + 1 && t.marked > 0).map((t) => t.tick);
    expect(marked, "ticks after the lay on which any card is marked").toEqual([]);
    console.log(`MEASURED step 25 named, cut at step 10: cut +${cut - s.shownAt}, laid +${firstLaid(s) - s.shownAt}, lying +${firstLying(s) - s.shownAt}; ${s.ticks.size} ticks read, none marked after the lay`);
  }, 120000);
});
