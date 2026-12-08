/**
 * THE KEPT OUTLINES (the lead's B1881 (1), Dec 6, 2026): "The kept outlines: ALLOWED, one map by name. ...
 * landing.ts's one WeakMap goes on that row's list with this ruling's number beside it, under these rows, each
 * seen failing or reading before the map is in: (a) on every in-tick call of the four seeds' whole nights the
 * kept outline equals the outline made fresh to 1e-12 m, 0 differing; (b) with the map emptied in the middle of
 * a night the answers from there on are the same; (c) the 64 pinned answers stand as at 0b28f0af; (d) the times
 * read three times each on the commit, as the bar is timed. No second map without a ruling."
 *
 * (a) and (b) are read here; (c) is tests/table.freeplace's pins, not changed; (d) is tests/table.firstcall.child.
 *
 * The night: startNight's preset hand.whole (the made-up player plays the whole hand with his hands), 9,300
 * ticks, seeds 1987, 2, 5 and 9. On the table's own tip the made-up player's strokes do not call freePlaceNear
 * (MEASURED: 0 outlines read in the four nights; the call is made by the hands' tip), so the row makes the
 * calls itself, as the hand's stroke would: the night is stepped tick by tick and after every fifth tick
 * freePlaceNear is asked once, for the keys, the roll, the glass, the bottle and the ashtray in turn, at seven
 * places in turn, with no margin. Whatever the night's own ticks read of the kept outlines is counted with them.
 * (a) landing.ts hands every kept outline to KEPT_OUTLINES.check as it is read, inside the call that reads it.
 *     Here each is held against the same thing's outline made at that instant by footprintOf: the same count of
 *     points, each point within 1e-12 m; the two circles' middles and radii within 1e-12 m of those made from the
 *     fresh outline. A reading that differs is counted.
 * (b) the same night a second time, with the same calls: the map is emptied at tick 4,650 and again before every
 *     reading from there on, so nothing is kept. Every 10 ticks from there on every thing's place, turn, where
 *     and holder in the two nights are held equal to the last bit, and every answer of the calls from there on
 *     is held equal to the last bit to the first night's (where the outlines were kept all night).
 * (e) what blockersOf keeps from call to call beside the outlines (the 21 fixed places as blockers, and the
 *     outline around a pile on the kept outline of the pile's first thing; tests/table.steady-alloc, the
 *     fifteenth row): on seed 2's night blockersOf is asked twice after every 25 ticks, then a third time with
 *     the map emptied, and every blocker of the second answer is held equal to the last bit to the third's.
 */
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing } from "../src/core/world";
import { KEPT_OUTLINES, footprintOf, freePlaceNear, type KeptOutline } from "../src/scenes/table";
import { blockersOf } from "../src/scenes/table/landing";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const EVERY = 10;
const MIDDLE = 4650;
const TO_M = 1e-12;
const IDS = ["keys", "roll.You.0", "glass.You", "whiskey_bottle", "ashtray"];
/** One call after each this many ticks. */
const CALL_EVERY = 5;
/** blockersOf is read after each this many ticks, in (e). */
const PILE_EVERY = 25;
const CALLED_AT: [number, number][] = [[0.44, 0], [-0.12, 0.3], [0.05, -0.2], [0, 0.09], [-0.3, 0.2], [0.24, 0.33], [-0.44, -0.11]];

/** How far the kept outline is from the one made now, metres (Infinity: not the same count of points). */
const differs = (t: Thing, k: KeptOutline): number => {
  const fresh = footprintOf(t);
  if (fresh.length !== k.b.poly.length || k.stand.poly.length !== fresh.length) return Infinity;
  let worst = 0;
  let sx = 0;
  let sz = 0;
  for (let i = 0; i < fresh.length; i++) {
    worst = Math.max(worst, Math.abs(fresh[i]![0] - k.b.poly[i]![0]), Math.abs(fresh[i]![1] - k.b.poly[i]![1]), Math.abs(fresh[i]![0] - k.stand.poly[i]![0]), Math.abs(fresh[i]![1] - k.stand.poly[i]![1]));
    sx += fresh[i]![0];
    sz += fresh[i]![1];
  }
  const c: [number, number] = [sx / fresh.length, sz / fresh.length];
  let r = -Infinity;
  let rMid = -Infinity;
  for (const p of fresh) {
    r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1]));
    rMid = Math.max(rMid, Math.hypot(p[0] - t.p[0], p[1] - t.p[2]));
  }
  return Math.max(worst, Math.abs(k.b.c[0] - c[0]), Math.abs(k.b.c[1] - c[1]), Math.abs(k.b.r - r), Math.abs(k.stand.c[0] - t.p[0]), Math.abs(k.stand.c[1] - t.p[2]), Math.abs(k.stand.r - rMid), k.b.what === t.id && k.stand.what === t.id ? 0 : Infinity);
};

/** Every thing's place, turn, where and holder, as one line. */
const stateOf = (list: readonly Thing[]): string => list.map((t) => `${t.id}|${t.where}|${t.heldBy}|${t.p.join(",")}|${t.q.join(",")}`).join(";");

interface First { read: number; kept: number; inTicks: number; differing: number; worst: number; first: string; calls: number; answers: Map<number, string>; states: Map<number, string> }
const FIRST = new Map<number, First>();
/** The first night of a seed: the outlines kept all night; made once, by the first row that asks. */
const firstOf = (seed: number): First => {
  const had = FIRST.get(seed);
  if (had) return had;
  const night = startNight({ preset: "hand.whole", seed });
  const f: First = { read: 0, kept: 0, inTicks: 0, differing: 0, worst: 0, first: "", calls: 0, answers: new Map(), states: new Map() };
  let inCall = false;
  KEPT_OUTLINES.check = (t, k, wasKept) => {
    f.read++;
    if (!inCall) f.inTicks++;
    if (wasKept) f.kept++;
    const d = differs(t, k);
    if (d > f.worst) f.worst = d;
    if (d > TO_M) {
      f.differing++;
      if (!f.first) f.first = `${t.id} at tick ${night.engine.world.tick}, ${d === Infinity ? "another outline" : `${(d * 1000).toExponential(2)} mm`}`;
    }
  };
  try {
    for (let t = 1; t <= TICKS; t++) {
      night.engine.step(1);
      if (t >= MIDDLE && t % EVERY === 0) f.states.set(t, stateOf(night.engine.world.things.list));
      if (t % CALL_EVERY) continue;
      inCall = true;
      const answer = freePlaceNear(night.engine.world.things, IDS[f.calls % IDS.length]!, CALLED_AT[f.calls % CALLED_AT.length]!);
      inCall = false;
      if (t >= MIDDLE) f.answers.set(t, JSON.stringify(answer));
      f.calls++;
    }
  } finally {
    KEPT_OUTLINES.check = null;
  }
  FIRST.set(seed, f);
  return f;
};

describe("the kept outlines (the lead's B1881, 1)", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: (a) on every reading of a whole night the kept outline is the outline made fresh, to 1e-12 m`, () => {
      const f = firstOf(seed);
      console.log(`MEASURED seed ${seed}, hand.whole, ${TICKS} ticks, ${f.calls} calls of freePlaceNear: ${f.read} outlines read (${f.inTicks} of them by the night's own ticks), ${f.kept} of them kept from before and ${f.read - f.kept} made at the reading; ${f.differing} differ from the outline made fresh by more than 1e-12 m; the worst ${(f.worst * 1000).toExponential(2)} mm${f.first ? `; the first: ${f.first}` : ""}`);
      expect(f.read, "outlines read").toBeGreaterThan(10000);
      expect(f.kept, "outlines kept from before").toBeGreaterThan(f.read / 2);
      expect(f.differing, `kept outlines that differ from the fresh; the first: ${f.first}`).toBe(0);
    });

    it(`seed ${seed}: (b) with the map emptied in the middle of the night the answers from there on are the same`, () => {
      const f = firstOf(seed);
      const night = startNight({ preset: "hand.whole", seed });
      const empty = () => { KEPT_OUTLINES.epoch++; };
      night.engine.step(MIDDLE - 1);
      let made = 0;
      let keptThere = 0;
      let states = 0;
      let statesDiffer = 0;
      let answers = 0;
      let answersDiffer = 0;
      let firstOff = "";
      // the calls made before the middle changed nothing (they read; (a)'s night is this night): they are counted on, not made again
      let calls = Math.floor((MIDDLE - 1) / CALL_EVERY);
      KEPT_OUTLINES.check = (_t, _k, wasKept) => { if (wasKept) keptThere++; else made++; empty(); };
      try {
        for (let t = MIDDLE; t <= TICKS; t++) {
          empty();
          night.engine.step(1);
          if (t % EVERY === 0) {
            states++;
            if (stateOf(night.engine.world.things.list) !== f.states.get(t)) {
              statesDiffer++;
              if (!firstOff) firstOff = `the things at tick ${t}`;
            }
          }
          if (t % CALL_EVERY) continue;
          empty();
          const answer = JSON.stringify(freePlaceNear(night.engine.world.things, IDS[calls % IDS.length]!, CALLED_AT[calls % CALLED_AT.length]!));
          answers++;
          if (answer !== f.answers.get(t)) {
            answersDiffer++;
            if (!firstOff) firstOff = `the answer for ${IDS[calls % IDS.length]} asked (${CALLED_AT[calls % CALLED_AT.length]!.join(", ")}) at tick ${t}: ${f.answers.get(t)} with the outlines kept, ${answer} with the map emptied`;
          }
          calls++;
        }
      } finally {
        KEPT_OUTLINES.check = null;
      }
      console.log(`MEASURED seed ${seed}, hand.whole, ticks ${MIDDLE} to ${TICKS}, the map emptied before every reading: ${made} outlines made anew, ${keptThere} read kept; ${states} readings of every thing's place, turn, where and holder, ${statesDiffer} differ from the night with the outlines kept; ${answers} answers of freePlaceNear, ${answersDiffer} differ${firstOff ? `; the first: ${firstOff}` : ""}`);
      expect(calls, "the calls of the two nights are the same calls").toBe(f.calls);
      expect(made, "outlines made anew").toBeGreaterThan(10000);
      expect(keptThere, "outlines read kept after the map was emptied").toBe(0);
      expect(answers, "answers read").toBeGreaterThan(500);
      expect(statesDiffer, `readings of the things that differ; the first: ${firstOff}`).toBe(0);
      expect(answersDiffer, `answers that differ; the first: ${firstOff}`).toBe(0);
    });
  }

  it(`seed ${SEEDS[1]}: (e) what blockersOf keeps from call to call (the fixed places, the outline around a pile) is what it makes anew, to the last bit`, () => {
    const seed = SEEDS[1]!;
    const night = startNight({ preset: "hand.whole", seed });
    let readings = 0;
    let blockers = 0;
    let keptObjects = 0;
    let differing = 0;
    let first = "";
    for (let t = PILE_EVERY; t <= TICKS; t += PILE_EVERY) {
      night.engine.step(PILE_EVERY);
      const list = night.engine.world.things.list;
      const before = blockersOf(list, false);
      // The second call is given what the first kept; then the map is emptied and all of it is made anew.
      const kept = blockersOf(list, false);
      KEPT_OUTLINES.epoch++;
      const fresh = blockersOf(list, false);
      readings++;
      blockers += kept.length;
      if (kept.length !== fresh.length) {
        differing++;
        if (!first) first = `tick ${t}: ${kept.length} kept against ${fresh.length} made anew`;
        continue;
      }
      for (let n = 0; n < kept.length; n++) {
        const a = kept[n]!;
        const b = fresh[n]!;
        if (a === before[n]) keptObjects++;
        let same = a.what === b.what && a.poly.length === b.poly.length && Object.is(a.c[0], b.c[0]) && Object.is(a.c[1], b.c[1]) && Object.is(a.r, b.r);
        for (let i = 0; same && i < a.poly.length; i++) same = Object.is(a.poly[i]![0], b.poly[i]![0]) && Object.is(a.poly[i]![1], b.poly[i]![1]);
        if (!same) {
          differing++;
          if (!first) first = `tick ${t}, ${a.what}`;
        }
      }
    }
    console.log(`MEASURED seed ${seed}, hand.whole, ${TICKS} ticks, blockersOf asked three times after every ${PILE_EVERY} ticks (twice, then with the map emptied): ${readings} readings, ${blockers} blockers held against the ones made anew, ${keptObjects} of them the very object the call before gave; differing ${differing}${first ? ` (the first: ${first})` : ""}.`);
    expect(readings, "readings").toBe(Math.floor(TICKS / PILE_EVERY));
    expect(blockers, "blockers held against the ones made anew").toBeGreaterThan(10000);
    expect(differing, `blockers kept that differ from the ones made anew; the first: ${first}`).toBe(0);
  });
});
