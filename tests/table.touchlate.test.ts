// THE NAMER ANSWERS MORE THAN A TICK (the men's builder's mail of 2:39 PM MT, Dec 7, 2026, on the lead's
// B2817 (1) and B2813 (2): on the men's carried road the drawn hand is H drawn steps late. Its touch, its let
// go and its hold are all late by the same steps, and the push's own clock ends, and his rest begins, while
// the drawn clip of the push still plays: "36 of them because his REST began at the end of the push's own
// clock ... while on road B the push's clip is still drawn to its last step after its clock's end, hand at
// the stack on the named tick. `withNamedTouch` then sends the stack alone from the named tick, with the
// drawn hand 76 to 108 mm off and coming.").
//
// The namer of src/scenes/table/handsteps.ts (`registerTouchTick`) may answer, besides a tick, an object
// { touch, letGo?, holdAt?, cutAt? }: the drawn hand's late let go and late hold, and the tick the DRAWN
// clip of the move's action is cut (null: drawn to its end). The reader is `withNamedTouch` of onmove.ts.
// No scene is built here: the giver and the namer are made up. The world is never written by a drawing.
// MEASURED in Node; Headset: UNKNOWN.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { STEPS, forgetNoSteps, landingTickOf, registerHandSteps, registerTouchTick, type HandMove, type StepsGiver, type TouchNamer } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";

const clock = clockNumbers();
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The made-up giver of tests/table.handsteps.test.ts: at the thing some ticks after the move's first tick, it carries it half the way, a little above. */
const RIDE = 16;
const madeUp: StepsGiver = (move) => {
  const touch = move.first + 8 + 4 * (move.nth % 8);
  const from = move.from;
  const to = move.to;
  return {
    touch,
    letGo: touch + RIDE,
    holdAt: (tick) => {
      const u = Math.min(1, Math.max(0, (tick - touch) / RIDE));
      return [from[0] + (to[0] - from[0]) * 0.5 * u, from[1] + 0.02 + 0.05 * u, from[2] + (to[2] - from[2]) * 0.5 * u];
    },
  };
};
/** The made-up giver's hand drawn `late` ticks late: what a scene on a carried road names. `cutAt` as the scene says it. */
const lateBy = (late: number, cutAt: number | null | undefined): TouchNamer => (move) => {
  const s = madeUp(move)!;
  return { touch: s.touch + late, letGo: s.letGo + late, holdAt: (tick: number) => s.holdAt(tick - late), ...(cutAt === undefined ? {} : { cutAt }) };
};

const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

const FROM: Vec3 = [0.5, 0.75, 0.1];
const TO: Vec3 = [0.02, 0.75, 0.01];
const FIRST = 100;
/** A stack that lies where its move landed it in the world, with the stamp of a push of Vince's; `cut` is the table's own: the first tick he did another action. */
const stampedStack = (cut: number | null): { world: World; t: Thing; move: HandMove } => {
  const t = {
    id: "stack.Vince.3",
    kind: "stack",
    p: [TO[0], TO[1], TO[2]],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    heldBy: null,
    where: "table",
    owner: "Vince",
    data: { mvSeat: "Vince", mvKind: "bet", mvFirst: FIRST, mvNth: 0, mvOf: 1, mvFx: FROM[0], mvFy: FROM[1], mvFz: FROM[2], mvFace: false, mvAction: "bet", mvVariant: 0, mvSince: FIRST, mvKnown: FIRST, mvCut: cut },
  } as unknown as Thing;
  const world = { things: { list: [t] } } as unknown as World;
  const move: HandMove = { seat: "Vince", kind: "bet", thing: t.id, thingKind: "stack", first: FIRST, nth: 0, of: 1, from: FROM, to: TO, top: FROM, action: "bet", variant: 0, actionSince: FIRST, cutAt: cut };
  return { world, t, move };
};
const drawnAt = (world: World, t: Thing, tick: number): Vec3 => {
  const d = drawnOnMove(world, t, tick);
  return d ? d.p : [t.p[0], t.p[1], t.p[2]];
};
const END = FIRST + 500;
/** The stack's places from FIRST to END with this namer at Vince's seat and the made-up giver. */
const placesWith = (cut: number | null, namer: TouchNamer | null): Vec3[] => {
  takeAway.push(registerHandSteps("Vince", madeUp));
  if (namer) takeAway.push(registerTouchTick("Vince", namer));
  const { world, t } = stampedStack(cut);
  const out: Vec3[] = [];
  for (let tick = FIRST; tick <= END; tick++) out.push(drawnAt(world, t, tick));
  if (namer) takeAway.pop()!();
  takeAway.pop()!();
  return out;
};
/** How a stack's places read against a hand drawn `late` ticks late. */
const readLate = (got: Vec3[], late: number, ridesUntil: number) => {
  const { move } = stampedStack(null);
  const s = madeUp(move)!;
  const touch = s.touch + late;
  const sits = far(FROM, s.holdAt(s.touch));
  let awayEarly = 0;
  let offHold = 0;
  let rode = 0;
  let longest = 0;
  for (let tick = FIRST; tick <= END; tick++) {
    const at = got[tick - FIRST]!;
    if (tick <= touch && far(at, FROM) > 1e-12) awayEarly++;
    if (tick >= touch && tick <= ridesUntil) {
      rode++;
      // It sits in the late hold as it sat in it at the touch: no further from it and no nearer on any tick of the ride.
      if (Math.abs(far(at, s.holdAt(tick - late)) - sits) > 1e-9) offHold++;
    }
    if (tick > FIRST) longest = Math.max(longest, far(at, got[tick - FIRST - 1]!));
  }
  return { touch, letGo: s.letGo + late, awayEarly, offHold, rode, longest, landed: far(got[got.length - 1]!, TO) === 0 };
};

describe("the namer says the late let go, the late hold and where the drawn clip is cut (B2817, 1)", () => {
  it("his rest begins at the end of the push's own clock, before the late hand is at the stack: with the drawn clip not cut the stack stands until the named tick, rides the late hold to the late let go and lands; it does not go alone", () => {
    const lines: string[] = [];
    for (const late of [16, 40, 60, 88]) {
      // The giver's touch is 8 ticks in and its let go 24; the push's clock ends 30 ticks in and he rests: the table's own cut.
      for (const tablesCut of [FIRST + 30, FIRST + 8 + late - 12, FIRST + 8 + late, FIRST + 8 + late + 5, null]) {
        const got = placesWith(tablesCut, lateBy(late, null));
        const r = readLate(got, late, FIRST + 8 + RIDE + late);
        lines.push(`late ${late}, the table's cut ${tablesCut === null ? "none" : tablesCut - FIRST}: named ${r.touch - FIRST}, let go ${r.letGo - FIRST}; away at or before the named tick ${r.awayEarly}; rode ${r.rode} ticks, off the late hold on ${r.offHold}; longest step ${(r.longest * 1000).toFixed(1)} mm; landed ${r.landed}`);
        expect(r.awayEarly, `ticks at or before the named tick with the stack away from where it lay (late ${late}, the table's cut ${tablesCut})`).toBe(0);
        expect(r.rode).toBe(RIDE + 1);
        expect(r.offHold, `ticks of the ride on which the stack is not in the late hold as it sat at the touch (late ${late}, the table's cut ${tablesCut})`).toBe(0);
        expect(r.longest, "the longest step in a tick, metres").toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
        expect(r.landed, "it ends at its landing place").toBe(true);
      }
    }
    console.log(`MEASURED one stack on a push of 0.49 m, the giver's touch 8 ticks in and its let go ${8 + RIDE}, the namer answering the hand late with cutAt null:\n  ${lines.join("\n  ")}`);
  });

  it("the drawn clip is cut (a second start): before the late hand is at the stack it goes alone from the named tick and never rides; while it rides it goes alone from where it is at the cut; and the table's own cut is not read when the namer says its own", () => {
    const lines: string[] = [];
    const late = 40;
    const touch = FIRST + 8 + late;
    const letGo = touch + RIDE;
    const { move } = stampedStack(null);
    const s = madeUp(move)!;
    for (const drawnCut of [touch - 20, touch - 1, touch + 6, letGo + 3]) {
      for (const tablesCut of [null, FIRST + 30]) {
        const got = placesWith(tablesCut, lateBy(late, drawnCut));
        const ridesUntil = drawnCut < touch ? touch - 1 : Math.min(drawnCut, letGo);
        const r = readLate(got, late, ridesUntil);
        // After a cut before the let go the stack is never again at the hold's height over the felt but on the first tick after.
        let above = 0;
        if (drawnCut < touch) for (let tick = touch; tick <= END; tick++) if (got[tick - FIRST]![1] > FROM[1] + 1e-9) above++;
        lines.push(`the drawn clip cut ${drawnCut - FIRST} (named ${touch - FIRST}, let go ${letGo - FIRST}), the table's cut ${tablesCut === null ? "none" : tablesCut - FIRST}: away at or before the named tick ${r.awayEarly}; rode ${r.rode}, off the hold ${r.offHold}; ticks lifted with no hand ${above}; longest step ${(r.longest * 1000).toFixed(1)} mm; landed ${r.landed}`);
        expect(r.awayEarly).toBe(0);
        expect(r.offHold).toBe(0);
        expect(r.rode).toBe(drawnCut < touch ? 0 : Math.min(drawnCut, letGo) - touch + 1);
        expect(above, "ticks on which a stack whose hand never came is over the felt").toBe(0);
        expect(r.longest).toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
        expect(r.landed).toBe(true);
        // The table's own cut changes nothing when the namer says where the drawn clip is cut.
        expect(got.map((p) => p.join(","))).toEqual(placesWith(null, lateBy(late, drawnCut)).map((p) => p.join(",")));
        void s;
      }
    }
    console.log(`MEASURED the same stack, the hand 40 ticks late, the namer saying the tick the drawn clip is cut:\n  ${lines.join("\n  ")}`);
  });

  it("an object with the touch alone is the plain tick: the same places on every tick, to the last bit; and what cannot be (a let go before the touch, a hold that is no place) goes alone from the named tick", () => {
    let ticks = 0;
    for (const cut of [null, FIRST + 3, FIRST + 12, FIRST + 30]) {
      for (const late of [-5, 0, 1, 8, RIDE, RIDE + 1, 40, 72]) {
        const named = FIRST + 8 + late;
        const plain = placesWith(cut, () => named);
        const boxed = placesWith(cut, () => ({ touch: named }));
        expect(boxed.map((p) => p.join(",")), `named ${named}, cut ${cut}`).toEqual(plain.map((p) => p.join(",")));
        ticks += plain.length;
      }
    }
    const late = 40;
    const touch = FIRST + 8 + late;
    const lines: string[] = [];
    const cases: [string, TouchNamer][] = [
      ["a hold that is no place", (move) => ({ touch: madeUp(move)!.touch + late, letGo: madeUp(move)!.letGo + late, holdAt: () => [Number.NaN, 0, 0] as Vec3, cutAt: null })],
      ["no let go of its own and the giver's before the named tick", (move) => ({ touch: madeUp(move)!.touch + late, cutAt: null })],
    ];
    for (const [name, namer] of cases) {
      const got = placesWith(null, namer);
      let awayEarly = 0;
      let lifted = 0;
      let longest = 0;
      let notFinite = 0;
      for (let tick = FIRST; tick <= END; tick++) {
        const at = got[tick - FIRST]!;
        if (!at.every(Number.isFinite)) notFinite++;
        if (tick <= touch && far(at, FROM) > 1e-12) awayEarly++;
        if (at[1] > FROM[1] + 1e-9) lifted++;
        if (tick > FIRST) longest = Math.max(longest, far(at, got[tick - FIRST - 1]!));
      }
      lines.push(`${name}: places that are no place ${notFinite}, away at or before the named tick ${awayEarly}, ticks lifted ${lifted}, longest step ${(longest * 1000).toFixed(1)} mm, landed ${far(got[got.length - 1]!, TO) === 0}`);
      expect(notFinite).toBe(0);
      expect(awayEarly).toBe(0);
      expect(lifted).toBe(0);
      expect(longest).toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
      expect(far(got[got.length - 1]!, TO)).toBe(0);
    }
    // A let go named before the named touch is the touch: one tick in the hold.
    const got = placesWith(null, (move) => ({ touch: madeUp(move)!.touch + late, letGo: FIRST, holdAt: (tick: number) => madeUp(move)!.holdAt(tick - late), cutAt: null }));
    const r = readLate(got, late, touch);
    expect([r.awayEarly, r.offHold, r.rode, r.landed]).toEqual([0, 0, 1, true]);
    expect(r.longest).toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
    console.log(`MEASURED an object with the touch alone against the plain tick: ${ticks} ticks, 0 differ.\n  ${lines.join("\n  ")}`);
  });

  it("hand.whole, seed 2, the made-up giver at the three seats, every move of a stack drawn late by 16, 40 or 72 ticks in turn with the drawn clip not cut: no stack is away before its named tick, each rides its late hold, no step is over 60 mm, and the chips and the game are as with no namer on every tick", () => {
    const LATES = [16, 40, 72] as const;
    /** A move drawn 72 ticks late is over in fewer ticks than this from its first (MEASURED on the joined tip: under 130). */
    const SETTLE = 240;
    const play = (named: boolean) => {
      let nthMove = 0;
      const lates = new Map<string, number>();
      const lateOf = (move: Readonly<HandMove>): number => {
        const key = `${move.thing}|${move.first}`;
        if (!lates.has(key)) lates.set(key, LATES[nthMove++ % LATES.length]!);
        return lates.get(key)!;
      };
      const namer: TouchNamer = (move) => lateBy(lateOf(move), null)(move, 0, null as unknown as World);
      for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
      if (named) for (const man of MEN) takeAway.push(registerTouchTick(man, namer));
      const night = startNight({ preset: "hand.whole", seed: 2, mode: "capture" });
      const world = night.engine.world;
      const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
      const worlds: string[] = [];
      const r = { moves: 0, cutByTheTable: 0, stood: 0, awayEarly: 0, rode: 0, offHold: 0, over60: 0, longestMm: 0, notAtTheWorlds: 0, onItsWayAtTheEnd: 0, oldAtTheEnd: 0, ticksOn: 0 };
      const seen = new Map<string, { first: number; at: Vec3 | null; counted: boolean }>();
      for (let n = 0; n < ticks; n++) {
        night.engine.step(1);
        const tick = world.tick;
        worlds.push(JSON.stringify([(world.things.list as Thing[]).filter((t) => t.kind === "stack" || t.kind === "chip"), world.game]));
        if (!named) continue;
        for (const t of world.things.list as Thing[]) {
          if (t.kind !== "stack" || typeof t.data.mvSeat !== "string" || t.where === "away") continue;
          const on = stepsOnMove(world.things.list, t);
          if (!on || on.alone) continue;
          const first = Number(t.data.mvFirst);
          let s = seen.get(t.id);
          if (!s || s.first !== first) {
            s = { first, at: null, counted: false };
            seen.set(t.id, s);
          }
          const late = lateOf(on.move);
          const touch = on.steps.touch + late;
          const letGo = on.steps.letGo + late;
          if (!s.counted) {
            s.counted = true;
            r.moves++;
          }
          if (tick === letGo && on.move.cutAt !== null && on.move.cutAt <= letGo) r.cutByTheTable++;
          const drawn = drawnOnMove(world, t, tick);
          const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
          if (tick <= touch) {
            r.stood++;
            if (at && far(at, on.move.from) > 1e-12) r.awayEarly++;
          } else if (tick <= letGo) {
            r.rode++;
            const sits = far(on.move.from, on.steps.holdAt(on.steps.touch));
            if (!at || Math.abs(far(at, on.steps.holdAt(tick - late)) - sits) > 1e-9) r.offHold++;
          }
          if (s.at && at) {
            const step = far(s.at, at) * 1000;
            r.longestMm = Math.max(r.longestMm, step);
            if (step > STEPS.stepMostM * 1000 + 1e-6) r.over60++;
          }
          s.at = at;
          if (n === ticks - 1 && (!at || far(at, t.p) > 1e-12)) {
            r.onItsWayAtTheEnd++;
            if (tick - first > SETTLE) r.oldAtTheEnd++;
          }
        }
      }
      // RESTATED (the lead's B8157, Dec 15, 2026). Until this the stacks not drawn where the world has them
      // were counted on the hand's last tick and asked to be 0. Every pot is now the dealer's to push (B8053),
      // his giver here has steps for it, and on the joined tip he begins the push 9 ticks before that last
      // tick (MEASURED: first tick 8696, last 8705): 3 of its 7 pieces were still drawn where they lay, each
      // drawn late. So the night is stepped on, SETTLE ticks at the most, until every stack with steps of a
      // hand is drawn where the world has it, and it is asked that it comes to that and that no stack on its
      // way on the hand's last tick is of a move older than SETTLE ticks.
      const awayNow = (): number => {
        let away = 0;
        for (const t of world.things.list as Thing[]) {
          if (t.kind !== "stack" || typeof t.data.mvSeat !== "string" || t.where === "away") continue;
          const on = stepsOnMove(world.things.list, t);
          if (!on || on.alone) continue;
          const drawn = drawnOnMove(world, t, world.tick);
          if (drawn ? drawn.hidden || far(drawn.p, t.p) > 1e-12 : false) away++;
        }
        return away;
      };
      if (named) {
        r.notAtTheWorlds = awayNow();
        while (r.notAtTheWorlds > 0 && r.ticksOn < SETTLE) {
          night.engine.step(1);
          r.ticksOn++;
          r.notAtTheWorlds = awayNow();
        }
      }
      while (takeAway.length) takeAway.pop()!();
      return { worlds, r };
    };
    const none = play(false);
    const late = play(true);
    let differ = 0;
    for (let i = 0; i < none.worlds.length; i++) if (none.worlds[i] !== late.worlds[i]) differ++;
    const r = late.r;
    console.log(`MEASURED hand.whole, seed 2, each move of a stack drawn 16, 40 or 72 ticks late in turn, cutAt null: ${r.moves} moves with steps, ${r.cutByTheTable} of them cut by the table's own reading at or before the late let go; ${r.stood} stack-ticks at or before the named tick, away from where it lay on ${r.awayEarly}; ${r.rode} stack-ticks of the late ride, off the late hold on ${r.offHold}; steps over 60 mm ${r.over60}, longest ${r.longestMm.toFixed(1)} mm; stacks on their way on the hand's last tick ${r.onItsWayAtTheEnd} (${r.oldAtTheEnd} of a move over ${SETTLE} ticks old), all where the world has them ${r.ticksOn} ticks on (not: ${r.notAtTheWorlds}); the chips and the game differ from the night with no namer on ${differ} of ${none.worlds.length} ticks.`);
    expect(r.moves, "moves of a stack with steps of a hand").toBeGreaterThanOrEqual(4);
    expect(r.awayEarly, "stack-ticks at or before the named tick with the stack away from where it lay").toBe(0);
    expect(r.rode).toBeGreaterThan(50);
    expect(r.offHold, "stack-ticks of the late ride on which the stack is not in the late hold").toBe(0);
    expect(r.over60, "steps of a stack over 60 mm in a tick").toBe(0);
    expect(r.oldAtTheEnd, `stacks on their way on the hand's last tick whose move is over ${SETTLE} ticks old`).toBe(0);
    expect(r.notAtTheWorlds, `stacks not drawn where the world has them ${r.ticksOn} ticks after the hand's last tick`).toBe(0);
    expect(r.ticksOn, "ticks after the hand's last tick until every stack is where the world has it").toBeLessThan(SETTLE);
    expect(differ, "ticks on which the chips or the game differ from the night with no namer").toBe(0);
  });
});

// THE ARRIVAL AFTER A LATE LET GO (the lead's B2813 (2)(c): "the arrival stays on the clock's tick while the
// slide left is at least half its own length, else late by the difference"; B2901 (3), Dec 7, 2026: "my
// choice is (c), the slide between half and whole its length with the first step held at 50 mm and the
// slowing kept, so the 60 mm row never reads red and a stack still comes to rest softly. ... (b) is out: a
// stop in one tick reads as a snap.").
// With the first step held at 50 mm a slide of half its own ticks is an even pace: it has no slowing left.
// So the least is a share of its own length between the two (STEPS.lateLeastShare).
describe("the arrival after a late let go (B2813 (2)(c), B2901 (3))", () => {
  /** The stack's steps after the tick `letGo`, in metres, to its rest; and the tick it is at rest from. */
  const slideOf = (got: Vec3[], letGo: number) => {
    const steps: number[] = [];
    let rests = -1;
    for (let tick = letGo + 1; tick <= END; tick++) {
      const step = far(got[tick - FIRST]!, got[tick - FIRST - 1]!);
      if (far(got[tick - FIRST]!, TO) === 0 && rests < 0) rests = tick;
      if (rests < 0 || tick === rests) steps.push(step);
    }
    return { steps, rests };
  };

  it("a stack let go late by 1 to 72 ticks comes to rest on the clock's tick while that leaves the slide the least share of its own length or more, else after the least share of it; the first step of the slide is its longest and 50 mm or less, the steps never grow, the last is under 15 mm; not late, it is the slide as it was to the last bit", () => {
    const { move } = stampedStack(null);
    const s = madeUp(move)!;
    const plain = placesWith(null, null);
    const clockRests = slideOf(plain, s.letGo).rests;
    const own = clockRests - s.letGo;
    const least = Math.ceil(own * STEPS.lateLeastShare);
    expect(clockRests).toBe(landingTickOf(move, s, clock.tickHz));
    expect(own, "the slide's own length, in ticks").toBeGreaterThanOrEqual(8);
    expect(placesWith(null, lateBy(0, null)).map((p) => p.join(","))).toEqual(plain.map((p) => p.join(",")));
    const lines: string[] = [];
    for (const late of [1, 2, 3, 4, 8, 16, 40, 72]) {
      const got = placesWith(null, lateBy(late, null));
      const letGo = s.letGo + late;
      const r = slideOf(got, letGo);
      const n = r.rests - letGo;
      const want = Math.max(own - late, least);
      const first = r.steps[0]!;
      const last = r.steps[r.steps.length - 1]!;
      let grows = 0;
      for (let i = 1; i < r.steps.length; i++) if (r.steps[i]! > r.steps[i - 1]! + 1e-12) grows++;
      lines.push(`late ${late}: the slide ${n} ticks (its own ${own}, the least ${least}); at rest ${r.rests - clockRests} ticks after the clock's tick, ${own - n} sooner than a slide of its own length; first step ${(first * 1000).toFixed(1)} mm, last ${(last * 1000).toFixed(1)} mm, steps that grow ${grows}`);
      expect(n, `late ${late}: the slide's ticks`).toBe(want);
      expect(r.rests - clockRests, `late ${late}: ticks after the clock's tick`).toBe(Math.max(0, late - (own - least)));
      expect(first, `late ${late}: the first step`).toBeLessThanOrEqual(STEPS.goFirstStepM + 1e-9);
      expect(Math.max(...r.steps), `late ${late}: the longest step`).toBe(first);
      expect(grows, `late ${late}: steps longer than the one before`).toBe(0);
      expect(last, `late ${late}: the last step before it rests`).toBeLessThan(0.015);
    }
    console.log(`MEASURED a stack of Vince's, the made-up giver (a way of ${(far(plain[s.letGo - FIRST]!, TO) * 1000).toFixed(0)} mm after the let go, its own slide ${own} ticks, first step ${(far(plain[s.letGo + 1 - FIRST]!, plain[s.letGo - FIRST]!) * 1000).toFixed(1)} mm, last ${(far(plain[clockRests - FIRST]!, plain[clockRests - 1 - FIRST]!) * 1000).toFixed(1)} mm):\n  ${lines.join("\n  ")}`);
  });

  it("night.first played to its end, seeds 2, 1987 and 3, the made-up giver at the three seats, every move of a stack let go 24, 40, 60 or 72 ticks late in turn: each slide is its least share or what the clock leaves, never its own length; no step of a slide is over 50 mm; no stack is at rest later than its hand is late", { timeout: 600_000 }, () => {
    const LATES = [24, 40, 60, 72] as const;
    const lines: string[] = [];
    const held: (() => void)[] = [];
    for (const seed of [2, 1987, 3]) {
      let nthMove = 0;
      const lates = new Map<string, number>();
      const lateOf = (move: Readonly<HandMove>): number => {
        const key = `${move.thing}|${move.first}`;
        if (!lates.has(key)) lates.set(key, LATES[nthMove++ % LATES.length]!);
        return lates.get(key)!;
      };
      const namer: TouchNamer = (move) => lateBy(lateOf(move), null)(move, 0, null as unknown as World);
      for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
      for (const man of MEN) takeAway.push(registerTouchTick(man, namer));
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world;
      type Seen = { first: number; at: Vec3 | null; letGo: number; own: number; ownAtRest: number; clockRests: number; late: number; rests: number; longest: number; last: number; cut: boolean };
      const seen = new Map<string, Seen>();
      const done: Seen[] = [];
      for (let i = 0; i < 400000 && !world.game.over; i++) {
        night.engine.step(1);
        const tick = world.tick;
        for (const t of world.things.list as Thing[]) {
          if (t.kind !== "stack" || typeof t.data.mvSeat !== "string" || t.where === "away") continue;
          const on = stepsOnMove(world.things.list, t);
          if (!on || on.alone) continue;
          const first = Number(t.data.mvFirst);
          let m = seen.get(t.id);
          if (!m || m.first !== first) {
            const late = lateOf(on.move);
            const letGo = on.steps.letGo + late;
            const clockRests = landingTickOf(on.move.cutAt === null ? on.move : { ...on.move, cutAt: null }, on.steps, clock.tickHz);
            m = { first, at: null, letGo, own: clockRests - on.steps.letGo, ownAtRest: 0, clockRests, late, rests: -1, longest: 0, last: 0, cut: false };
            seen.set(t.id, m);
            done.push(m);
          }
          if (on.move.cutAt !== null && on.move.cutAt <= m.letGo) m.cut = true;
          const drawn = drawnOnMove(world, t, tick);
          const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
          if (m.rests < 0) {
            // Where it lands is read anew on each tick: the pile it lands on may have grown since the push began
            // (MEASURED seed 2, tick 44233, and seed 1987, tick 88233: a landing place 6 mm higher on the very
            // tick of the rest, the slide's own length a tick shorter by it). `ownAtRest` is as of this tick,
            // `own` and `clockRests` as of the tick before.
            const rests = landingTickOf(on.move.cutAt === null ? on.move : { ...on.move, cutAt: null }, on.steps, clock.tickHz);
            if (m.ownAtRest > 0) {
              m.own = m.ownAtRest;
              m.clockRests = on.steps.letGo + m.ownAtRest;
            }
            m.ownAtRest = rests - on.steps.letGo;
          }
          if (tick > m.letGo && m.rests < 0 && m.at && at) {
            const step = far(m.at, at);
            m.longest = Math.max(m.longest, step);
            if (far(at, on.move.to) < 1e-12) {
              m.rests = tick;
              m.last = step;
            }
          }
          m.at = at;
        }
      }
      while (takeAway.length) takeAway.pop()!();
      const over = world.game.over;
      held.push(() => expect(over, `seed ${seed}: the night was played to its end`).toBe(true));
      const read = done.filter((m) => m.rests > 0);
      const range = (xs: number[]) => (xs.length ? `${Math.min(...xs)} to ${Math.max(...xs)}` : "none");
      const n = read.map((m) => m.rests - m.letGo);
      const sooner = read.map((m) => m.own - (m.rests - m.letGo));
      const afterClock = read.map((m) => m.rests - m.clockRests);
      const laterThanHand = read.filter((m) => m.rests - m.clockRests > m.late).length;
      const asLateAsHand = read.filter((m) => m.rests - m.clockRests === m.late).length;
      // The slide is over on the first tick it has gone the least of its length as the landing place stands on
      // that tick: between the least by the place of that tick and the least by the place of the tick before.
      const leastOf = (m: Seen, own: number) => Math.max(m.clockRests - m.own + own - m.letGo, Math.ceil(own * STEPS.lateLeastShare));
      const notLeast = read.filter((m) => !(m.rests - m.letGo >= leastOf(m, m.ownAtRest) && m.rests - m.letGo <= leastOf(m, m.own))).length;
      const placeMoved = read.filter((m) => m.ownAtRest !== m.own).length;
      const longest = Math.max(...read.map((m) => m.longest));
      const last = Math.max(...read.map((m) => m.last));
      lines.push(`seed ${seed}, ${world.tick} ticks: ${done.length} moves of a stack with steps, ${done.filter((m) => m.cut).length} of them with his next action begun at or before the late let go (the drawn clip is said not cut: they ride on), ${read.length} read to their rest, ${placeMoved} of them with a landing place that moved on the tick of the rest so that the slide's own length changed; the slide's own length ${range(read.map((m) => m.own))} ticks, the slide as drawn ${range(n)} ticks, ${range(sooner)} ticks sooner than its own length; at rest ${range(afterClock)} ticks after the clock's tick (the hand ${range(read.map((m) => m.late))} late); as late as the hand ${asLateAsHand}, later than the hand ${laterThanHand}; the longest step of a slide ${(longest * 1000).toFixed(1)} mm, the longest last step ${(last * 1000).toFixed(1)} mm`);
      held.push(() => {
        expect(read.length, `seed ${seed}: slides read`).toBeGreaterThanOrEqual(20);
        expect(notLeast, `seed ${seed}: slides that are neither what the clock leaves nor the least share`).toBe(0);
        expect(laterThanHand, `seed ${seed}: stacks at rest later than the hand is late`).toBe(0);
        expect(asLateAsHand, `seed ${seed}: stacks at rest as late as the hand (a slide of its own length)`).toBe(0);
        expect(longest, `seed ${seed}: the longest step of a slide`).toBeLessThanOrEqual(STEPS.goFirstStepM + 1e-9);
      });
    }
    console.log(`MEASURED three nights, each move of a stack let go 24, 40, 60 or 72 ticks late in turn (the made-up giver; no man's own hand is read here):\n  ${lines.join("\n  ")}`);
    for (const bar of held) bar();
  });
});
