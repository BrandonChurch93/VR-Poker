// A THING MOVES WHEN THE HAND THAT MOVES IT IS AT IT (the lead's rulings B528, 5 and B572, 1): the table's
// reader with a MADE-UP giver of steps. No scene is built here; the steps are invented from the move alone,
// so this holds the reader and the stamp, not any man's clips. The men's scenes test their own givers.
//
// Over hand.whole and the seeds 2, 5 and 9, for every move of chips or cards by a man's hand, as drawn:
//   nothing leaves before the hand is at it; at the touch the thing is within 30 mm of the hold;
//   no step is over 60 mm in a tick.
// "Nothing leaves": before the touch the thing is never further from where the move starts than it was the
// tick before. A stack, and a card that lay in a row, is at that place from the move's first tick, as this
// test held from the start (0 further than 1e-9 m). A card that was in the man's own hand when the move was
// said (a fold, a discard, a gather: it stood in his fan a tick before) comes down to that place over the
// ticks before the touch (the lead's B850 (2): it is not drawn in the row at once), so it starts away from the
// place and only nears it; at the touch it is there, by the line on the touch.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { STEPS, forgetNoSteps, handStepsOf, landingTickOf, noSteps, placeOnMove, registerHandSteps, stampMen, stampMove, type HandMove, type HandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";

const clock = clockNumbers();
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
const SEEDS = [2, 5, 9];
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The made-up giver: the hand is at the thing some ticks after the move's first tick, later for each next thing, and carries it half the way, a little above. */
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

const aMove = (over: Partial<HandMove> = {}): HandMove => ({ seat: "Vince", kind: "ante", thing: "stack.Vince.3", thingKind: "stack", first: 100, nth: 0, of: 1, from: [0.5, 0.75, 0.1], to: [0.02, 0.75, 0.01], action: "ante", variant: 1, actionSince: 99, cutAt: null, ...over });

describe("the names a scene registers against (handsteps.ts)", () => {
  it("no giver, no answer and an answer that cannot be: no steps, counted once a move by seat and kind", () => {
    expect(handStepsOf(aMove())).toBeNull();
    expect(handStepsOf(aMove())).toBeNull();
    expect(noSteps.get("Vince ante")).toBe(1);
    takeAway.push(registerHandSteps("Vince", (m) => (m.kind === "call" ? null : m.kind === "raise" ? { touch: m.first - 1, letGo: m.first + 5, holdAt: () => [0, 0, 0] } : m.kind === "bet" ? { touch: m.first + 5, letGo: m.first + 4, holdAt: () => [0, 0, 0] } : madeUp(m))));
    expect(handStepsOf(aMove({ kind: "call" }))).toBeNull();
    expect(handStepsOf(aMove({ kind: "raise" }))).toBeNull();
    expect(handStepsOf(aMove({ kind: "bet" }))).toBeNull();
    expect(handStepsOf(aMove({ first: 200 }))).not.toBeNull();
    expect(Object.fromEntries(noSteps)).toEqual({ "Vince ante": 1, "Vince call": 1, "Vince raise": 1, "Vince bet": 1 });
    // Taken away, the seat has no giver again.
    takeAway.pop()!();
    expect(handStepsOf(aMove({ first: 300 }))).toBeNull();
    expect(noSteps.get("Vince ante")).toBe(2);
  });

  it("the reader: stands until the touch, rides at the hold, goes on with no step over 60 mm, lands on the tick it says", () => {
    const move = aMove();
    const steps = madeUp(move)!;
    const lands = landingTickOf(move, steps, clock.tickHz);
    let was = placeOnMove(move, steps, move.first, clock.tickHz).p;
    let longest = 0;
    for (let tick = move.first; tick <= lands + 3; tick++) {
      const at = placeOnMove(move, steps, tick, clock.tickHz);
      expect(at.part).toBe(tick < steps.touch ? "stands" : tick <= steps.letGo ? "rides" : tick < lands ? "goes" : "landed");
      if (tick < steps.touch) expect(far(at.p, move.from)).toBe(0);
      if (tick === steps.touch) expect(far(at.p, move.from)).toBe(0); // it does not jump to the hold
      if (tick >= lands) expect(far(at.p, move.to)).toBe(0);
      longest = Math.max(longest, far(at.p, was));
      was = at.p;
    }
    expect(longest).toBeLessThanOrEqual(STEPS.stepMostM);
    expect(longest).toBeGreaterThan(0.01);
  });

  it("an action cut before the hand has the thing: it goes alone, in 0.2 s or more, never in one tick; cut while it rides: it goes on from where it was", () => {
    for (const cutAt of [103, 112]) {
      const move = aMove({ cutAt });
      const steps = madeUp(move)!;
      expect(steps.touch).toBe(108);
      const lands = landingTickOf(move, steps, clock.tickHz);
      expect(lands - cutAt).toBeGreaterThanOrEqual(Math.ceil(STEPS.aloneLeastSeconds * clock.tickHz));
      let was = placeOnMove(move, steps, move.first, clock.tickHz).p;
      let longest = 0;
      for (let tick = move.first; tick <= lands; tick++) {
        const at = placeOnMove(move, steps, tick, clock.tickHz);
        if (tick < Math.min(cutAt, steps.touch)) expect(at.part).toBe("stands");
        if (tick > cutAt && tick < lands) expect(at.part).toBe("goes");
        longest = Math.max(longest, far(at.p, was));
        was = at.p;
      }
      expect(far(was, move.to)).toBe(0);
      expect(longest).toBeLessThanOrEqual(STEPS.stepMostM);
    }
  });
});

interface Read {
  moves: number;
  byKind: Record<string, number>;
  leftEarly: number;
  farAtTouch: number;
  farthestAtTouchMm: number;
  over60: number;
  longestStepMm: number;
  longestIs: string;
  /** A thing whose next move began before the one before had landed as drawn, and the step that made. */
  overtaken: number;
  overtakenOver60: number;
  /** Moves of a man's hand that had no steps (none here: the made-up giver answers every one). */
  noSteps: Record<string, number>;
}

/** Plays hand.whole of a seed with the made-up giver for the three men and reads every stamped move as it is drawn, tick by tick. */
const readNight = (seed: number): Read => {
  const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
  const world = night.engine.world;
  const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
  const r: Read = { moves: 0, byKind: {}, leftEarly: 0, farAtTouch: 0, farthestAtTouchMm: 0, over60: 0, longestStepMm: 0, longestIs: "", overtaken: 0, overtakenOver60: 0, noSteps: {} };
  /** Per thing: the stamp it was last seen with, where it was drawn a tick ago, and whether that move had landed as drawn. */
  const seen = new Map<string, { first: number; at: Vec3 | null; landed: boolean; early: boolean; far: boolean; over: boolean; fromMost: number }>();
  for (let n = 0; n < ticks; n++) {
    night.engine.step(1);
    const tick = world.tick;
    for (const t of world.things.list as Thing[]) {
      if (typeof t.data.mvSeat !== "string" || t.where === "away") continue;
      const on = stepsOnMove(world.things.list, t);
      const drawn = drawnOnMove(world, t, tick);
      const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
      const first = Number(t.data.mvFirst);
      let s = seen.get(t.id);
      if (!s || s.first !== first) {
        // A new move of this thing. Was the one before still on its way as drawn?
        if (s && !s.landed) {
          r.overtaken++;
          if (s.at && at && far(s.at, at) > STEPS.stepMostM + 1e-9) r.overtakenOver60++;
        }
        // How far from the move's start it may be before the touch: nothing, but for a card that comes down from his hand.
        s = { first, at: null, landed: false, early: false, far: false, over: false, fromMost: t.kind === "card" && typeof t.data.fanDx === "number" ? Infinity : 0 };
        seen.set(t.id, s);
        r.moves++;
        const kind = `${t.data.mvSeat} ${t.data.mvKind} ${t.kind}`;
        r.byKind[kind] = (r.byKind[kind] ?? 0) + 1;
      }
      if (on && !s.landed) {
        const from = on.move.from;
        // Nothing leaves before the hand is at it.
        if (tick < on.steps.touch && at) {
          const d = far(at, from);
          if (d > s.fromMost + 1e-9 && !s.early) {
            s.early = true;
            r.leftEarly++;
          }
          s.fromMost = Math.min(s.fromMost, d);
        }
        // At the touch the thing is within 30 mm of the hold.
        if (tick === on.steps.touch && at) {
          const d = far(at, on.steps.holdAt(tick));
          r.farthestAtTouchMm = Math.max(r.farthestAtTouchMm, d * 1000);
          if (d > STEPS.touchMostM + 1e-9 && !s.far) {
            s.far = true;
            r.farAtTouch++;
          }
        }
      }
      // No step over 60 mm in a tick, from the move's first tick to the tick after it has landed as drawn.
      if (s.at && at && !s.landed) {
        const step = far(s.at, at);
        if (step * 1000 > r.longestStepMm) {
          r.longestStepMm = step * 1000;
          r.longestIs = `${t.id}, ${t.data.mvSeat} ${t.data.mvKind}, tick ${tick}, ${drawn ? drawn.part : "as the world has it"}`;
        }
        if (step > STEPS.stepMostM + 1e-9 && !s.over) {
          s.over = true;
          r.over60++;
        }
      }
      if (!drawn && !t.data.path) s.landed = true;
      s.at = at;
    }
  }
  r.noSteps = Object.fromEntries(noSteps);
  return r;
};

describe("hand.whole with a made-up giver for the three men: every move of chips or cards by a man's hand, as drawn", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: nothing leaves before the hand is at it; within 30 mm of the hold at the touch; no step over 60 mm in a tick`, () => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
      const r = readNight(seed);
      console.log(`Hand steps, MEASURED (hand.whole, seed ${seed}, made-up giver): ${r.moves} moves ${JSON.stringify(r.byKind)}; left early ${r.leftEarly}; over 30 mm at the touch ${r.farAtTouch} (farthest ${r.farthestAtTouchMm.toFixed(1)} mm); over 60 mm in a tick ${r.over60} (longest ${r.longestStepMm.toFixed(1)} mm: ${r.longestIs}); a move begun before the one before had landed ${r.overtaken}, of them a step over 60 mm ${r.overtakenOver60}; no steps ${JSON.stringify(r.noSteps)}.`);
      expect(r.moves).toBeGreaterThan(40);
      expect(r.leftEarly).toBe(0);
      expect(r.farAtTouch).toBe(0);
      expect(r.over60).toBe(0);
      expect(r.noSteps).toEqual({});
    });
  }

  it("with no giver the things move as before: every move is counted by seat and kind, and the drawing is the world's", () => {
    const night = startNight({ preset: "hand.whole", seed: 2, mode: "capture" });
    const world = night.engine.world;
    let drawnElsewhere = 0;
    const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
    for (let n = 0; n < ticks; n++) {
      night.engine.step(1);
      for (const t of world.things.list as Thing[]) if (drawnOnMove(world, t, world.tick)) drawnElsewhere++;
    }
    expect(drawnElsewhere).toBe(0);
    console.log(`Hand steps, MEASURED (hand.whole, seed 2, no giver): drawn elsewhere than the world has it ${drawnElsewhere}; no steps ${JSON.stringify(Object.fromEntries(noSteps))}.`);
    expect([...noSteps.values()].reduce((a, b) => a + b, 0)).toBeGreaterThan(40);
  });
});

// ---- the stamp of a gather and of a pot (the lead's B785, 4) ----
describe("stampMen writes a gather as \"gather the cards\" and a pot as \"pull in the pot\", whatever the man does", () => {
  const aThing = (id: string, kind: "card" | "stack"): Thing => ({ id, kind, p: [0.1, 0.75, 0.1], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], where: "table", heldBy: null, owner: null, asleep: false, data: {} }) as unknown as Thing;
  const man = (action: string, variant: number, actionSince: number) => ({ Sal: { action, variant, actionSince } }) as never;
  const WAIT = 4;
  it("he is doing something else: the stamp waits the puppet step, then names the move's own action with no hand at it; no giver is asked and the thing goes alone", () => {
    let asks = 0;
    takeAway.push(registerHandSteps("Sal", (m) => (asks++, { touch: m.first + 6, letGo: m.first + 12, holdAt: () => [0, 0.8, 0] })));
    const card = aThing("card.7", "card");
    stampMove(card, { seat: "Sal", kind: "gather", nth: 0, of: 5 }, 1000);
    // He began to puff on the tick after: before, the gather was written as "puff his cigar".
    for (let tick = 1000; tick < 1000 + WAIT; tick++) {
      stampMen([card], man("puff his cigar", 2, 1001), tick, clock.tickHz, WAIT);
      expect(card.data.mvSince, `tick ${tick}: it waits for him to begin the gather`).toBeUndefined();
    }
    stampMen([card], man("puff his cigar", 2, 1001), 1000 + WAIT, clock.tickHz, WAIT);
    expect([card.data.mvAction, card.data.mvVariant, card.data.mvSince, card.data.mvKnown, card.data.mvAlone]).toEqual(["gather the cards", 0, 1000, 1000 + WAIT, true]);
    // He begins another action later: a move with no hand at it is not cut by it.
    stampMen([card], man("call the ante", 0, 1010), 1010, clock.tickHz, WAIT);
    expect(card.data.mvCut).toBeNull();
    const on = stepsOnMove([card], card);
    expect(asks, "no giver was asked").toBe(0);
    expect(on?.alone, "it goes alone").toBe(true);
    expect(noSteps.get("Sal gather"), "and is counted as a move with no steps").toBe(1);
    // Alone: from the tick the stamp was written, no step over 60 mm.
    let was = placeOnMove(on!.move, on!.steps, 1000 + WAIT, clock.tickHz).p;
    for (let tick = 1001 + WAIT; tick < 1100; tick++) {
      const at = placeOnMove(on!.move, on!.steps, tick, clock.tickHz).p;
      expect(far(was, at), `tick ${tick}`).toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
      was = at;
    }
  });
  it("he is doing the move's own action, begun before or after the move's first tick: its variant and start are written at once", () => {
    const stack = aThing("stack.You.3", "stack");
    stampMove(stack, { seat: "Sal", kind: "pot", nth: 0, of: 4 }, 2000);
    // Begun 30 ticks before the stacks go (a line of his ran long): before, the stamp waited and took it only after the wait.
    stampMen([stack], man("pull in the pot", 2, 1970), 2000, clock.tickHz, WAIT);
    expect([stack.data.mvAction, stack.data.mvVariant, stack.data.mvSince, stack.data.mvKnown, stack.data.mvAlone]).toEqual(["pull in the pot", 2, 1970, 2000, undefined]);
    // The dealer plays "gather the cards" as the pot goes (the same clip): it is the pot's action, written by the pot's name.
    const other = aThing("stack.You.4", "stack");
    stampMove(other, { seat: "Sal", kind: "pot", nth: 1, of: 4 }, 3000);
    stampMen([other], man("idle", 0, 2900), 3000, clock.tickHz, WAIT);
    expect(other.data.mvSince).toBeUndefined();
    stampMen([other], man("gather the cards", 0, 3002), 3002, clock.tickHz, WAIT);
    expect([other.data.mvAction, other.data.mvVariant, other.data.mvSince, other.data.mvKnown, other.data.mvAlone]).toEqual(["pull in the pot", 0, 3002, 3002, undefined]);
    stampMen([other], man("idle", 0, 3110), 3110, clock.tickHz, WAIT);
    expect(other.data.mvCut, "his next action cuts it as before").toBe(3110);
  });
  it("every other kind is written as before: the action he began on the move's first tick or after, or what he is doing when the wait is over", () => {
    const stack = aThing("stack.Sal.3", "stack");
    stampMove(stack, { seat: "Sal", kind: "raise", nth: 0, of: 1 }, 4000);
    stampMen([stack], man("idle", 0, 3900), 4001, clock.tickHz, WAIT);
    expect(stack.data.mvSince).toBeUndefined();
    stampMen([stack], man("raise", 1, 4002), 4002, clock.tickHz, WAIT);
    expect([stack.data.mvAction, stack.data.mvVariant, stack.data.mvSince, stack.data.mvKnown]).toEqual(["raise", 1, 4002, 4002]);
  });
});
