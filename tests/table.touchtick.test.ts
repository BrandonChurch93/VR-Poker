// THE DRAWN STACK WAITS FOR THE TICK THE MAN'S SCENE NAMES (the lead's B2817 (1), Dec 7, 2026: "On the men's
// carried road a man's drawn hand may be up to 18 drawn steps late while the engine's clock is not. A stack
// must never leave the felt before the drawn hand touches it. Give the men's scene one input by which it
// names the tick of the touch for a move of chips, and make the drawn stack wait for it. The engine's ticks,
// the pot and every amount stay as they are. Rows first: with no touch tick given the draw is as today; with
// one given, the stack's first moved step is at or after it.").
//
// The input is `registerTouchTick(seat, namer)` of src/scenes/table/handsteps.ts; the reader's use is
// `withNamedTouch` of src/scenes/table/onmove.ts. No scene is built here: the giver of steps and the namer are
// MADE UP from the move alone (the giver is the one tests/table.handsteps.test.ts uses), so these rows hold
// the table's reader, not any man's road. The men's scene tests its own namer.
//
// What is read, as drawn (`drawnOnMove`; where it says nothing, the world's own place):
//   1. no namer, and a namer that names nothing: every stamped thing is drawn at the same place on every tick
//      of hand.whole, to the last bit;
//   2. one stack on one move, the tick named from 5 ticks before the giver's touch to 72 ticks after it (18
//      drawn steps of 4 ticks), with and without a cut, with and without a giver, and `Infinity`: a tick named
//      at or before the tick the stack first moves changes nothing; a later one: the stack is where it lay on
//      every tick up to and on the named tick, no step is over 60 mm, and it ends at its landing place;
//   3. hand.whole of seeds 2, 5 and 9, the namer late by 0, 8, 20 or 72 ticks or naming nothing, by the
//      move: no stack is away from where it lay on a tick at or before its named tick; no step over 60 mm in
//      a tick within a move; the namer is asked for stacks alone; and (seed 2) the chips and the game (the
//      pot, every amount) are the same on every tick as with no namer, and every thing on each tenth tick.
// MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { STEPS, forgetNoSteps, landingTickOf, placeOnMove, registerHandSteps, registerTouchTick, type HandMove, type StepsGiver, type TouchNamer } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";

const clock = clockNumbers();
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
const SEED = 2;
/** 18 drawn steps, in ticks. */
const LATE_MOST = Math.round((18 * clock.tickHz) / clock.puppetStepHz);
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The made-up giver of tests/table.handsteps.test.ts: the hand is at the thing some ticks after the move's first tick and carries it half the way, a little above. */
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

const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

// ---- one stack on one move, made by hand ----
const FROM: Vec3 = [0.5, 0.75, 0.1];
const TO: Vec3 = [0.02, 0.75, 0.01];
const FIRST = 100;
/** A stack that lies where its move landed it in the world, with the stamp of a move of Vince's (handsteps.ts, the stamp). */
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
    data: { mvSeat: "Vince", mvKind: "ante", mvFirst: FIRST, mvNth: 0, mvOf: 1, mvFx: FROM[0], mvFy: FROM[1], mvFz: FROM[2], mvFace: false, mvAction: "ante", mvVariant: 0, mvSince: FIRST, mvKnown: FIRST, mvCut: cut },
  } as unknown as Thing;
  const world = { things: { list: [t] } } as unknown as World;
  const move: HandMove = { seat: "Vince", kind: "ante", thing: t.id, thingKind: "stack", first: FIRST, nth: 0, of: 1, from: FROM, to: TO, top: FROM, action: "ante", variant: 0, actionSince: FIRST, cutAt: cut };
  return { world, t, move };
};
/** Where the stack is drawn on a tick: `drawnOnMove`'s place, or the world's where it says nothing. */
const drawnAt = (world: World, t: Thing, tick: number): Vec3 => {
  const d = drawnOnMove(world, t, tick);
  return d ? d.p : [t.p[0], t.p[1], t.p[2]];
};

describe("no touch tick given: the draw is as it was (B2817, 1)", () => {
  it(`hand.whole, seed ${SEED}, the made-up giver at the three seats: with a namer that names nothing every stamped thing is drawn where it is with no namer, on every tick, to the last bit`, () => {
    const read = (namer: TouchNamer | null): { places: string[]; moves: number } => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
      if (namer) for (const man of MEN) takeAway.push(registerTouchTick(man, namer));
      const night = startNight({ preset: "hand.whole", seed: SEED, mode: "capture" });
      const world = night.engine.world;
      const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
      const places: string[] = [];
      const firsts = new Set<string>();
      for (let n = 0; n < ticks; n++) {
        night.engine.step(1);
        for (const t of world.things.list as Thing[]) {
          if (typeof t.data.mvSeat !== "string" || t.where === "away") continue;
          firsts.add(`${t.id}|${String(t.data.mvFirst)}`);
          const d = drawnOnMove(world, t, world.tick);
          places.push(`${world.tick} ${t.id} ${d ? `${d.part} ${d.hidden} ${d.p.join(",")} ${d.q.join(",")}` : "as the world has it"}`);
        }
      }
      while (takeAway.length) takeAway.pop()!();
      return { places, moves: firsts.size };
    };
    const none = read(null);
    let asked = 0;
    const names = read(() => {
      asked++;
      return null;
    });
    let differ = 0;
    for (let i = 0; i < none.places.length; i++) if (none.places[i] !== names.places[i]) differ++;
    console.log(`MEASURED hand.whole, seed ${SEED}, the made-up giver: ${none.moves} moves, ${none.places.length} thing-ticks drawn with no namer and ${names.places.length} with a namer that names nothing (asked ${asked} times); ${differ} differ.`);
    expect(none.moves).toBeGreaterThan(40);
    expect(asked, "the namer was asked").toBeGreaterThan(100);
    expect(names.places.length).toBe(none.places.length);
    expect(differ, "thing-ticks drawn elsewhere with a namer that names nothing").toBe(0);
  });
});

describe("a touch tick given: the stack's first moved step is at or after it (B2817, 1)", () => {
  it(`one stack on one move, the tick named from 5 ticks before the giver's touch to ${LATE_MOST} ticks after it: named at or before the tick it first moves, the draw is as it was; named later, the stack is where it lay up to and on the named tick, no step is over 60 mm, and it ends at its landing place`, () => {
    const lines: string[] = [];
    for (const cut of [null, FIRST + 3, FIRST + 12]) {
      for (const giver of [true, false]) {
        if (giver) takeAway.push(registerHandSteps("Vince", madeUp));
        const { world, t, move } = stampedStack(cut);
        const steps = giver ? madeUp(move)! : null;
        // The tick the stack first moves with no tick named, and where it is on each tick then.
        const end = FIRST + 400;
        const plain: Vec3[] = [];
        for (let tick = FIRST; tick <= end; tick++) plain.push(drawnAt(world, t, tick));
        // With no giver at the seat nothing says a hand moves the thing: it is drawn where the world has it, landed, cut or not.
        if (!giver) expect(plain.filter((p) => far(p, TO) > 0).length, "ticks drawn away from the world's place with no giver").toBe(0);
        let movesFirst = giver ? plain.findIndex((p) => far(p, FROM) > 0) : -1;
        movesFirst = movesFirst < 0 ? Infinity : FIRST + movesFirst - 1;
        if (steps) expect(plain.map((p) => p.join(","))).toEqual(plain.map((_, i) => (FIRST + i >= landingTickOf(move, steps, clock.tickHz) ? TO : placeOnMove(move, steps, FIRST + i, clock.tickHz).p).join(",")));
        const touch = steps ? steps.touch : FIRST + 8;
        let same = 0;
        let later = 0;
        let leftEarly = 0;
        let longest = 0;
        let notLanded = 0;
        for (const late of [-5, 0, 1, 4, 8, 12, RIDE, RIDE + 1, 20, 40, LATE_MOST]) {
          const named = touch + late;
          takeAway.push(registerTouchTick("Vince", () => named));
          const got: Vec3[] = [];
          for (let tick = FIRST; tick <= end; tick++) got.push(drawnAt(world, t, tick));
          takeAway.pop()!();
          // With no giver a tick named at or before the move's first tick changes nothing; a later one makes the stack stand where
          // it lay and go alone from the named tick.
          const unchanged = giver ? named <= movesFirst : named <= FIRST;
          if (unchanged) {
            same++;
            expect(got.map((p) => p.join(",")), `named ${named} (the touch ${touch}, first moves ${movesFirst}, cut ${cut}, giver ${giver})`).toEqual(plain.map((p) => p.join(",")));
            continue;
          }
          later++;
          for (let tick = FIRST; tick <= end; tick++) {
            const at = got[tick - FIRST]!;
            if (tick <= named && far(at, FROM) > 0) leftEarly++;
            if (tick > FIRST) longest = Math.max(longest, far(at, got[tick - FIRST - 1]!));
          }
          if (far(got[got.length - 1]!, TO) > 0) notLanded++;
        }
        lines.push(`cut ${cut === null ? "none" : cut - FIRST}, ${giver ? "giver" : "no giver"}: first moves ${Number.isFinite(movesFirst) ? movesFirst - FIRST : "never"} ticks in; ${same} named ticks change nothing, ${later} later: away before or on the named tick ${leftEarly}, longest step ${(longest * 1000).toFixed(1)} mm, not landed ${notLanded}`);
        expect(later, "named ticks later than the tick it first moves").toBeGreaterThan(0);
        expect(leftEarly, `ticks at or before the named tick with the stack away from where it lay (cut ${cut}, giver ${giver})`).toBe(0);
        expect(longest, "the longest step in a tick, metres").toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
        expect(notLanded, "named ticks after which the stack did not end at its landing place").toBe(0);
        // While the scene cannot say yet (`Infinity`), the stack stands where it lay.
        takeAway.push(registerTouchTick("Vince", () => Number.POSITIVE_INFINITY));
        let away = 0;
        for (let tick = FIRST; tick <= FIRST + 2000; tick++) if (far(drawnAt(world, t, tick), FROM) > 0) away++;
        takeAway.pop()!();
        expect(away, `ticks with the stack away from where it lay while Infinity is named (cut ${cut}, giver ${giver})`).toBe(0);
        if (giver) takeAway.pop()!();
      }
    }
    console.log(`MEASURED one stack on one move of 0.49 m, the giver's touch 8 ticks in and its let go ${8 + RIDE} ticks in:\n  ${lines.join("\n  ")}`);
  });

  const LATES = [null, 0, 8, 20, LATE_MOST] as const;
  /** hand.whole of one seed with the made-up giver; with `named`, each move of a stack takes the next of the five in turn (named 0, 8, 20 or 72 ticks after the giver's touch, or not at all), in the order the moves are first asked for. */
  const play = (seed: number, named: boolean, keepWorlds: boolean) => {
    let nthMove = 0;
    const lateBy = new Map<string, number | null>();
    const lateOf = (move: Readonly<HandMove>): number | null => {
      const key = `${move.thing}|${move.first}`;
      if (!lateBy.has(key)) lateBy.set(key, LATES[nthMove++ % LATES.length]!);
      return lateBy.get(key)!;
    };
    const askedOf: Record<string, number> = {};
    const namer: TouchNamer = (move) => {
      askedOf[move.thingKind] = (askedOf[move.thingKind] ?? 0) + 1;
      const late = lateOf(move);
      return late === null ? null : madeUp(move)!.touch + late;
    };
    for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
    if (named) for (const man of MEN) takeAway.push(registerTouchTick(man, namer));
    const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
    const world = night.engine.world;
    const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
    const worlds: string[] = [];
    const r = { moves: 0, namedMoves: 0, byLate: {} as Record<string, number>, leftEarly: 0, leftEarlyIs: "", over60: 0, longestMm: 0, longestIs: "", stoodTicks: 0, latestFirstStep: 0 };
    const seen = new Map<string, { first: number; at: Vec3 | null; landed: boolean; left: boolean }>();
    const counted = new Set<string>();
    for (let n = 0; n < ticks; n++) {
      night.engine.step(1);
      const tick = world.tick;
      // The chips and the game (the pot, every amount) on every tick; every thing on each tenth tick and the last.
      if (keepWorlds) worlds.push(JSON.stringify([n % 10 === 9 || n === ticks - 1 ? world.things.list : (world.things.list as Thing[]).filter((t) => t.kind === "stack" || t.kind === "chip"), world.game]));
      if (!named) continue;
      for (const t of world.things.list as Thing[]) {
        if (t.kind !== "stack" || typeof t.data.mvSeat !== "string" || t.where === "away") continue;
        const on = stepsOnMove(world.things.list, t);
        const drawn = drawnOnMove(world, t, tick);
        const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
        const first = Number(t.data.mvFirst);
        let s = seen.get(t.id);
        if (!s || s.first !== first) {
          s = { first, at: null, landed: false, left: false };
          seen.set(t.id, s);
        }
        if (on && !counted.has(`${t.id}|${first}`)) {
          counted.add(`${t.id}|${first}`);
          r.moves++;
          const late = lateOf(on.move);
          r.byLate[String(late)] = (r.byLate[String(late)] ?? 0) + 1;
          if (late !== null) r.namedMoves++;
        }
        if (on && !s.landed) {
          const late = lateOf(on.move);
          const namedTick = late === null ? null : on.steps.touch + late;
          const away = at ? far(at, on.move.from) : 0;
          if (namedTick !== null && tick <= namedTick) {
            r.stoodTicks++;
            if (away > 1e-12) {
              r.leftEarly++;
              if (!r.leftEarlyIs) r.leftEarlyIs = `${t.id}, ${String(t.data.mvSeat)} ${String(t.data.mvKind)}, tick ${tick}, named ${namedTick} (the giver's touch ${on.steps.touch}), ${(away * 1000).toFixed(1)} mm from where it lay`;
            }
          }
          if (namedTick !== null && away > 1e-12 && !s.left) {
            s.left = true;
            r.latestFirstStep = Math.max(r.latestFirstStep, tick - namedTick);
          }
        }
        if (s.at && at && !s.landed) {
          const step = far(s.at, at);
          if (step * 1000 > r.longestMm) {
            r.longestMm = step * 1000;
            r.longestIs = `${t.id}, ${String(t.data.mvSeat)} ${String(t.data.mvKind)}, tick ${tick}, ${drawn ? drawn.part : "as the world has it"}`;
          }
          if (step > STEPS.stepMostM + 1e-9) r.over60++;
        }
        if (!drawn && !t.data.path) s.landed = true;
        s.at = at;
      }
    }
    while (takeAway.length) takeAway.pop()!();
    return { r, worlds, askedOf };
  };

  for (const seed of [2, 5, 9]) {
    it(`hand.whole, seed ${seed}, the made-up giver, each move of chips named 0, 8, 20 or ${LATE_MOST} ticks after the giver's touch or not at all: no stack is away from where it lay at or before its named tick, no step in a move is over 60 mm, and the namer is asked for stacks alone${seed === SEED ? "; and the chips and the game are the same on every tick as with no namer, and every thing on each tenth" : ""}`, () => {
      const late = play(seed, true, seed === SEED);
      const r = late.r;
      let worldsLine = "";
      if (seed === SEED) {
        const plain = play(seed, false, true);
        let worldsDiffer = 0;
        for (let i = 0; i < plain.worlds.length; i++) if (plain.worlds[i] !== late.worlds[i]) worldsDiffer++;
        worldsLine = `; of ${plain.worlds.length} ticks the chips and the game (and, on each tenth tick and the last, every thing) differ from the night with no namer on ${worldsDiffer}`;
        expect(late.worlds.length).toBe(plain.worlds.length);
        expect(plain.worlds.length).toBeGreaterThan(6000);
        expect(worldsDiffer, "ticks on which the chips and the game (each tenth tick: every thing) are not what they are with no namer").toBe(0);
      }
      console.log(
        `MEASURED hand.whole, seed ${seed}, the made-up giver and a made-up namer: ${r.moves} moves of stacks, ${r.namedMoves} of them with a tick named (by ticks after the giver's touch: ${JSON.stringify(r.byLate)}); ${r.stoodTicks} stack-ticks at or before a named tick, the stack away from where it lay on ${r.leftEarly}${r.leftEarlyIs ? ` (the first: ${r.leftEarlyIs})` : ""}; the first step away is at most ${r.latestFirstStep} ticks after the named tick; steps over 60 mm within a move ${r.over60} (the longest ${r.longestMm.toFixed(1)} mm: ${r.longestIs}); the namer was asked ${JSON.stringify(late.askedOf)}${worldsLine}.`,
      );
      expect(r.namedMoves, "moves of stacks with a tick named").toBeGreaterThanOrEqual(3);
      expect(r.stoodTicks, "stack-ticks at or before a named tick").toBeGreaterThan(50);
      expect(r.leftEarly, `stack-ticks at or before the named tick with the stack away from where it lay; the first: ${r.leftEarlyIs}`).toBe(0);
      expect(r.over60, `steps over 60 mm in a tick within a move; the longest ${r.longestMm.toFixed(1)} mm: ${r.longestIs}`).toBe(0);
      expect(Object.keys(late.askedOf), "the kinds of thing the namer was asked for").toEqual(["stack"]);
    });
  }
});
