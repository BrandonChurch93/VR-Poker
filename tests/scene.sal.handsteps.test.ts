// B572 (2): Sal's HandSteps giver for deal, gather the cards, and pot/take_back, measured on both film and rough GLBs
// and across real hand.whole replays (seeds 2, 5, 9).
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import { paceSeconds } from "../src/game/gaps";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { placeOf, rowPlace, TABLE } from "../src/scenes/table/layout";
import { STEPS, forgetNoSteps, handStepsOf, landingTickOf, noSteps, placeOnMove, type HandMove } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";

const clock = clockNumbers(config);
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const fy = TABLE.feltY;
const deckPos: Vec3 = [placeOf("deck").at[0], fy + 0.005, placeOf("deck").at[1]];
const potPos: Vec3 = [placeOf("pot").at[0], fy + 0.015, placeOf("pot").at[1]];
const salRowPos: Vec3 = [rowPlace("Sal", 2)[0], fy + 0.002, rowPlace("Sal", 2)[1]];
const donRowPos: Vec3 = [rowPlace("Donnie", 2)[0], fy + 0.002, rowPlace("Donnie", 2)[1]];
const youRowPos: Vec3 = [rowPlace("You", 2)[0], fy + 0.002, rowPlace("You", 2)[1]];

const unregister: (() => void)[] = [];
afterEach(() => {
  while (unregister.length) unregister.pop()!();
  forgetNoSteps();
});

const measureMove = (move: HandMove) => {
  const steps = handStepsOf(move);
  expect(steps, `${move.kind} (${move.action} v${move.variant})`).not.toBeNull();
  const s = steps!;
  // Determinism: asking again gives identical touch/letGo/holdAt.
  const again = handStepsOf(move)!;
  expect(again.touch).toBe(s.touch);
  expect(again.letGo).toBe(s.letGo);
  expect(again.holdAt(s.touch)).toEqual(s.holdAt(s.touch));

  expect(s.touch).toBeGreaterThanOrEqual(move.first);
  expect(s.letGo).toBeGreaterThanOrEqual(s.touch);

  const lands = landingTickOf(move, s, clock.tickHz);
  let prev = placeOnMove(move, s, move.first, clock.tickHz).p;
  let longestM = 0;
  let leftEarly = false;
  for (let t = move.first; t <= lands + 2; t++) {
    const at = placeOnMove(move, s, t, clock.tickHz);
    if (t < s.touch && far(at.p, move.from) > 1e-9) leftEarly = true;
    longestM = Math.max(longestM, far(at.p, prev));
    prev = at.p;
  }
  const touchDistM = far(move.from, s.holdAt(s.touch));
  return {
    touch: s.touch,
    letGo: s.letGo,
    lands,
    durationS: (lands - move.first) / clock.tickHz,
    longestMm: longestM * 1000,
    touchDistMm: touchDistM * 1000,
    leftEarly,
  };
};

describe("B572 (2): Sal HandSteps giver (deal, gather, pot)", () => {
  let filmMan: BuiltSal;
  let roughMan: BuiltSal;

  beforeAll(async () => {
    filmMan = await joinFromDisk("film");
    seatSal(filmMan, config);
    roughMan = await joinFromDisk("rough");
    seatSal(roughMan, config);
  });

  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: deal, gather, pull in the pot, push the pot all yield <= 60 mm/tick and 0 left-early from the clips' own keys`, () => {
      const man = tier === "film" ? filmMan : roughMan;
      unregister.push(registerSalHandSteps(man, config));

      const cases: Array<{ label: string; move: HandMove; gapS: number }> = [
        { label: "deal v0 #0", move: { seat: "Sal", kind: "deal", thing: "card.1", thingKind: "card", first: 100, nth: 0, of: 20, from: deckPos, to: donRowPos, action: "deal", variant: 0, actionSince: 100, cutAt: null }, gapS: paceSeconds.deal },
        { label: "deal v1 #10", move: { seat: "Sal", kind: "deal", thing: "card.11", thingKind: "card", first: 200, nth: 10, of: 20, from: deckPos, to: youRowPos, action: "deal", variant: 1, actionSince: 200, cutAt: null }, gapS: paceSeconds.deal },
        { label: "deal v2 #19", move: { seat: "Sal", kind: "deal", thing: "card.20", thingKind: "card", first: 300, nth: 19, of: 20, from: deckPos, to: salRowPos, action: "deal", variant: 2, actionSince: 300, cutAt: null }, gapS: paceSeconds.deal },
        { label: "deal the draw v0 #2/3", move: { seat: "Sal", kind: "deal", thing: "card.25", thingKind: "card", first: 400, nth: 2, of: 3, from: deckPos, to: donRowPos, action: "deal the draw", variant: 0, actionSince: 402, cutAt: null }, gapS: paceSeconds.manDraw[1] },
        { label: "dealer draws v0 #1/2", move: { seat: "Sal", kind: "deal", thing: "card.28", thingKind: "card", first: 500, nth: 1, of: 2, from: deckPos, to: salRowPos, action: "dealer draws", variant: 0, actionSince: 501, cutAt: null }, gapS: paceSeconds.manDraw[1] },
        { label: "gather v0 #0/20", move: { seat: "Sal", kind: "gather", thing: "card.3", thingKind: "card", first: 600, nth: 0, of: 20, from: donRowPos, to: deckPos, action: "gather the cards", variant: 0, actionSince: 600, cutAt: null }, gapS: paceSeconds.gatherCards },
        { label: "pull in the pot v0", move: { seat: "Sal", kind: "pot", thing: "stack.Sal.1", thingKind: "stack", first: 700, nth: 0, of: 4, from: potPos, to: [-0.28, fy + 0.015, -0.32], action: "pull in the pot", variant: 0, actionSince: 700, cutAt: null }, gapS: paceSeconds.potPush },
        { label: "pull in the pot v1", move: { seat: "Sal", kind: "pot", thing: "stack.Sal.2", thingKind: "stack", first: 800, nth: 0, of: 4, from: potPos, to: [-0.28, fy + 0.015, -0.32], action: "pull in the pot", variant: 1, actionSince: 800, cutAt: null }, gapS: paceSeconds.potPush },
        { label: "pull in the pot v2", move: { seat: "Sal", kind: "pot", thing: "stack.Sal.3", thingKind: "stack", first: 900, nth: 0, of: 4, from: potPos, to: [-0.28, fy + 0.015, -0.32], action: "pull in the pot", variant: 2, actionSince: 900, cutAt: null }, gapS: paceSeconds.potPush },
        { label: "push the pot v0", move: { seat: "Sal", kind: "pot", thing: "stack.You.1", thingKind: "stack", first: 1000, nth: 0, of: 4, from: potPos, to: [0.0, fy + 0.015, 0.35], action: "push the pot", variant: 0, actionSince: 1000, cutAt: null }, gapS: paceSeconds.potPush },
        { label: "slide stacks back v0", move: { seat: "Sal", kind: "take_back", thing: "stack.You.2", thingKind: "stack", first: 1100, nth: 0, of: 1, from: potPos, to: [0.0, fy + 0.015, 0.35], action: "slide stacks back", variant: 0, actionSince: 1100, cutAt: null }, gapS: paceSeconds.potPush },
        { label: "take stacks back v0", move: { seat: "Sal", kind: "take_back", thing: "stack.Sal.4", thingKind: "stack", first: 1200, nth: 0, of: 1, from: potPos, to: [-0.28, fy + 0.015, -0.32], action: "take stacks back", variant: 0, actionSince: 1200, cutAt: null }, gapS: paceSeconds.potPush },
        { label: "ante v0", move: { seat: "Sal", kind: "ante", thing: "stack.Sal.5", thingKind: "stack", first: 1300, nth: 0, of: 1, from: [-0.28, fy + 0.015, -0.32], to: potPos, action: "ante", variant: 0, actionSince: 1300, cutAt: null }, gapS: paceSeconds.manAnte },
        { label: "ante v1", move: { seat: "Sal", kind: "ante", thing: "stack.Sal.6", thingKind: "stack", first: 1400, nth: 0, of: 1, from: [-0.28, fy + 0.015, -0.32], to: potPos, action: "ante", variant: 1, actionSince: 1400, cutAt: null }, gapS: paceSeconds.manAnte },
        { label: "ante v2", move: { seat: "Sal", kind: "ante", thing: "stack.Sal.7", thingKind: "stack", first: 1500, nth: 0, of: 2, from: [-0.28, fy + 0.015, -0.32], to: potPos, action: "ante", variant: 2, actionSince: 1500, cutAt: null }, gapS: paceSeconds.manAnte },
        { label: "bet v0", move: { seat: "Sal", kind: "bet", thing: "stack.Sal.8", thingKind: "stack", first: 1600, nth: 0, of: 1, from: [-0.28, fy + 0.015, -0.32], to: potPos, action: "push a bet", variant: 0, actionSince: 1600, cutAt: null }, gapS: paceSeconds.manMove[0] },
        { label: "bet match-keys v0", move: { seat: "Sal", kind: "bet", thing: "stack.Sal.9", thingKind: "stack", first: 1700, nth: 0, of: 1, from: [-0.28, fy + 0.015, -0.32], to: potPos, action: "match the keys", variant: 0, actionSince: 1700, cutAt: null }, gapS: paceSeconds.manMatchesKeys },
        { label: "call v0", move: { seat: "Sal", kind: "call", thing: "stack.Sal.10", thingKind: "stack", first: 1800, nth: 0, of: 1, from: [-0.28, fy + 0.015, -0.32], to: potPos, action: "call", variant: 0, actionSince: 1800, cutAt: null }, gapS: paceSeconds.manMove[0] },
        { label: "call v1", move: { seat: "Sal", kind: "call", thing: "stack.Sal.11", thingKind: "stack", first: 1900, nth: 0, of: 1, from: [-0.28, fy + 0.015, -0.32], to: potPos, action: "call", variant: 1, actionSince: 1900, cutAt: null }, gapS: paceSeconds.manMove[0] },
        { label: "call v2", move: { seat: "Sal", kind: "call", thing: "stack.Sal.12", thingKind: "stack", first: 2000, nth: 0, of: 1, from: [-0.28, fy + 0.015, -0.32], to: potPos, action: "call", variant: 2, actionSince: 2000, cutAt: null }, gapS: paceSeconds.manMove[0] },
        { label: "raise v0", move: { seat: "Sal", kind: "raise", thing: "stack.Sal.13", thingKind: "stack", first: 2100, nth: 0, of: 1, from: [-0.28, fy + 0.015, -0.32], to: potPos, action: "raise", variant: 0, actionSince: 2100, cutAt: null }, gapS: paceSeconds.manMove[0] },
        { label: "raise v1", move: { seat: "Sal", kind: "raise", thing: "stack.Sal.14", thingKind: "stack", first: 2200, nth: 0, of: 2, from: [-0.28, fy + 0.015, -0.32], to: potPos, action: "raise", variant: 1, actionSince: 2200, cutAt: null }, gapS: paceSeconds.manMove[0] },
        { label: "raise v2", move: { seat: "Sal", kind: "raise", thing: "stack.Sal.15", thingKind: "stack", first: 2300, nth: 1, of: 2, from: [-0.28, fy + 0.015, -0.32], to: potPos, action: "raise", variant: 2, actionSince: 2300, cutAt: null }, gapS: paceSeconds.manMove[0] },
        { label: "fold v0", move: { seat: "Sal", kind: "fold", thing: "card.31", thingKind: "card", first: 2400, nth: 0, of: 5, from: salRowPos, to: potPos, action: "fold", variant: 0, actionSince: 2400, cutAt: null }, gapS: paceSeconds.manMove[0] },
        { label: "fold v1", move: { seat: "Sal", kind: "fold", thing: "card.32", thingKind: "card", first: 2500, nth: 0, of: 5, from: salRowPos, to: potPos, action: "fold", variant: 1, actionSince: 2500, cutAt: null }, gapS: paceSeconds.manMove[0] },
        { label: "fold v2", move: { seat: "Sal", kind: "fold", thing: "card.33", thingKind: "card", first: 2600, nth: 0, of: 5, from: salRowPos, to: potPos, action: "fold", variant: 2, actionSince: 2600, cutAt: null }, gapS: paceSeconds.manMove[0] },
        { label: "top_up v0", move: { seat: "Sal", kind: "top_up", thing: "stack.Sal.16", thingKind: "stack", first: 2700, nth: 0, of: 1, from: [-0.17, fy + 0.16, -0.45], to: [-0.28, fy + 0.015, -0.32], action: "top up", variant: 0, actionSince: 2700, cutAt: null }, gapS: paceSeconds.manMove[0] },
      ];

      for (const c of cases) {
        const m = measureMove(c.move);
        expect(m.leftEarly, c.label).toBe(false);
        expect(m.longestMm, `${tier} ${c.label}`).toBeLessThanOrEqual(STEPS.stepMostM * 1000 + 1e-6);
        const overrunS = m.durationS - c.gapS;
        if (tier === "film") {
          console.log(`MEASURED Sal HandSteps [${c.label}]: touchDist=${m.touchDistMm.toFixed(1)}mm longest=${m.longestMm.toFixed(1)}mm dur=${m.durationS.toFixed(2)}s gap=${c.gapS.toFixed(2)}s overrun=${overrunS > 0 ? "+" + overrunS.toFixed(2) + "s" : "0.00s"}`);
        }
      }
      expect(noSteps.size).toBe(0);
    });
  }

  const PLAY_KINDS = new Set(["ante", "bet", "call", "raise", "fold", "top_up"]);
  interface HandWholeWalk {
    dealMoves: number;
    dealNoSteps: number;
    dealLeftEarly: number;
    dealOver30AtTouch: number;
    dealOver60: number;
    dealLongestMm: number;
    dealMaxTouchMm: number;
    playMoves: number;
    playNoSteps: number;
    playLeftEarly: number;
    playOver60: number;
    playLongestMm: number;
    playByKind: Map<string, number>;
  }
  const walkCache = new Map<string, HandWholeWalk>();
  function walkHandWhole(tier: "film" | "rough", seed: number): HandWholeWalk {
    const cacheKey = `${tier}:${seed}`;
    const hit = walkCache.get(cacheKey);
    if (hit) return hit;

    const unreg = registerSalHandSteps(tier === "film" ? filmMan : roughMan, config);
    forgetNoSteps();
    try {
      const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
      const world = night.engine.world;
      const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);

      let dealMoves = 0;
      let dealLeftEarly = 0;
      let dealOver30AtTouch = 0;
      let dealOver60 = 0;
      let dealLongestMm = 0;
      let dealMaxTouchMm = 0;
      const dealSeen = new Map<string, { first: number; at: Vec3 | null; landed: boolean; touchChecked: boolean }>();

      let playMoves = 0;
      let playLeftEarly = 0;
      let playOver60 = 0;
      let playLongestMm = 0;
      const playByKind = new Map<string, number>();
      const playSeen = new Map<string, { first: number; at: Vec3 | null; landed: boolean }>();

      for (let n = 0; n < ticks; n++) {
        night.engine.step(1);
        const tick = world.tick;
        for (const t of world.things.list as Thing[]) {
          if (t.data.mvSeat !== "Sal" || t.where === "away") continue;
          const kind = String(t.data.mvKind);
          if (kind === "deal") {
            const on = stepsOnMove(world.things.list, t);
            const drawn = drawnOnMove(world, t, tick);
            const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
            const first = Number(t.data.mvFirst);
            let s = dealSeen.get(t.id);
            if (!s || s.first !== first) {
              s = { first, at: null, landed: false, touchChecked: false };
              dealSeen.set(t.id, s);
              dealMoves++;
            }
            if (on && !s.landed) {
              if (tick < on.steps.touch && at && far(at, on.move.from) > 1e-9) dealLeftEarly++;
              if (!s.touchChecked && tick >= on.steps.touch) {
                s.touchChecked = true;
                const tdMm = far(on.move.from, on.steps.holdAt(on.steps.touch)) * 1000;
                if (tdMm > dealMaxTouchMm) dealMaxTouchMm = tdMm;
                if (tdMm > 30 + 1e-6) dealOver30AtTouch++;
              }
            }
            if (s.at && at && !s.landed) {
              const stepMm = far(s.at, at) * 1000;
              if (stepMm > dealLongestMm) dealLongestMm = stepMm;
              if (stepMm > STEPS.stepMostM * 1000 + 1e-6) dealOver60++;
            }
            if (!drawn && !t.data.path) s.landed = true;
            s.at = at;
          } else if (PLAY_KINDS.has(kind)) {
            const on = stepsOnMove(world.things.list, t);
            const drawn = drawnOnMove(world, t, tick);
            const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
            const first = Number(t.data.mvFirst);
            const key = `${t.id}:${kind}`;
            let s = playSeen.get(key);
            if (!s || s.first !== first) {
              s = { first, at: null, landed: false };
              playSeen.set(key, s);
              playMoves++;
              playByKind.set(kind, (playByKind.get(kind) ?? 0) + 1);
            }
            if (on && !s.landed) {
              const releaseTick = on.move.cutAt !== null ? Math.min(on.steps.touch, on.move.cutAt) : on.steps.touch;
              if (tick < releaseTick && at && far(at, on.move.from) > 1e-9) playLeftEarly++;
            }
            if (s.at && at && !s.landed) {
              const stepMm = far(s.at, at) * 1000;
              if (stepMm > playLongestMm) playLongestMm = stepMm;
              if (stepMm > STEPS.stepMostM * 1000 + 1e-6) playOver60++;
            }
            if (!drawn && !t.data.path) s.landed = true;
            s.at = at;
          }
        }
      }

      const result: HandWholeWalk = {
        dealMoves,
        dealNoSteps: noSteps.get("Sal deal") ?? 0,
        dealLeftEarly,
        dealOver30AtTouch,
        dealOver60,
        dealLongestMm,
        dealMaxTouchMm,
        playMoves,
        playNoSteps: [...PLAY_KINDS].reduce((sum, k) => sum + (noSteps.get(`Sal ${k}`) ?? 0), 0),
        playLeftEarly,
        playOver60,
        playLongestMm,
        playByKind,
      };
      walkCache.set(cacheKey, result);
      return result;
    } finally {
      unreg();
      forgetNoSteps();
    }
  }

  for (const tier of ["film", "rough"] as const) {
    for (const seed of [2, 5, 9]) {
      it(`hand.whole ${tier} seed ${seed}: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60`, () => {
        const m = walkHandWhole(tier, seed);
        console.log(
          `MEASURED Sal deal (hand.whole ${tier} seed ${seed}): moves=${m.dealMoves}, noSteps=${m.dealNoSteps}, leftEarly=${m.dealLeftEarly}, over30AtTouch=${m.dealOver30AtTouch}, over60=${m.dealOver60}, longest=${m.dealLongestMm.toFixed(1)}mm, maxTouch=${m.dealMaxTouchMm.toFixed(1)}mm`,
        );
        expect(m.dealMoves).toBeGreaterThan(20);
        expect(m.dealNoSteps).toBe(0);
        expect(m.dealLeftEarly).toBe(0);
        expect(m.dealOver30AtTouch).toBe(0);
        expect(m.dealOver60).toBe(0);
      });
    }
  }

  for (const tier of ["film", "rough"] as const) {
    for (const seed of [2, 5, 9]) {
      it(`hand.whole ${tier} seed ${seed}: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60`, () => {
        const m = walkHandWhole(tier, seed);
        console.log(
          `MEASURED Sal play moves (hand.whole ${tier} seed ${seed}): moves=${m.playMoves} (${[...m.playByKind.entries()].map(([k, v]) => `${k}=${v}`).join(", ")}), noSteps=${m.playNoSteps}, leftEarly=${m.playLeftEarly}, over60=${m.playOver60}, longest=${m.playLongestMm.toFixed(1)}mm`,
        );
        expect(m.playMoves).toBeGreaterThan(0);
        expect(m.playNoSteps).toBe(0);
        expect(m.playLeftEarly).toBe(0);
        expect(m.playOver60).toBe(0);
      });
    }
  }
});
