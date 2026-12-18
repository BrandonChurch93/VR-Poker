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
import { STEPS, aloneSteps, forgetNoSteps, handStepsOf, landingTickOf, moveOf, noSteps, placeOnMove, registerHandSteps, stampMen, stampMove, stampTop, type HandMove, type HandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { SAL_SWAP } from "../src/scenes/sal/swap";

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

  // The men's builder, Dec 7, 2026, 5:17 PM MT (tests/men.moneyhand on his road B, seed 3, Vince's "call" since
  // tick 45,632): his namer names the let go and the drawn clip's cut on ONE tick (45,772); the reader took
  // that for a cut before the let go and gave the slide the least of a thing that goes alone (12 ticks for a
  // slide of 9 of its own), so stack.Vince.31 came to rest 3 ticks later than the hand was late. The lead's
  // B2981 asked the reading. A cut on the let-go tick is no cut before it: the hand had the thing to its let go.
  it("an action cut on the let-go tick itself is no cut before the let go: its slide is its own, and after a late let go it goes by the late road; a tick sooner the least stands", () => {
    const least = Math.ceil(STEPS.aloneLeastSeconds * clock.tickHz);
    const uncut = aMove();
    const steps = madeUp(uncut)!;
    const own = landingTickOf(uncut, steps, clock.tickHz) - steps.letGo;
    expect(own).toBeLessThan(least);
    const move = aMove({ cutAt: steps.letGo });
    expect(landingTickOf(move, steps, clock.tickHz) - steps.letGo, "the slide after a cut on the let-go tick, in ticks").toBe(own);
    for (let tick = move.first; tick <= steps.letGo + least; tick++) expect(placeOnMove(move, steps, tick, clock.tickHz), `tick ${tick}`).toEqual(placeOnMove(uncut, steps, tick, clock.tickHz));
    const late: HandSteps = { ...steps, arriveBy: steps.letGo - 40 };
    expect(landingTickOf(uncut, late, clock.tickHz) - steps.letGo).toBe(Math.ceil(own * STEPS.lateLeastShare));
    expect(landingTickOf(move, late, clock.tickHz), "after a late let go").toBe(landingTickOf(uncut, late, clock.tickHz));
    const sooner = aMove({ cutAt: steps.letGo - 1 });
    expect(landingTickOf(sooner, steps, clock.tickHz) - (steps.letGo - 1)).toBeGreaterThanOrEqual(least);
    expect(landingTickOf(sooner, late, clock.tickHz) - (steps.letGo - 1)).toBeGreaterThanOrEqual(least);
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

// ---- the highest thing of a move (asked for by the men's builder, Dec 5, 2026) ----
describe("every thing of one move carries the place of the highest of them (HandMove.top)", () => {
  const aStack = (id: string, p: Vec3): Thing => ({ id, kind: "stack", p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], where: "table", heldBy: null, owner: null, asleep: false, data: {} }) as unknown as Thing;
  it("stampTop: the highest's place on each; of two as high the first to go; a thing stamped alone has its own place", () => {
    const a = aStack("stack.Sal.1", [-0.28, 0.749, -0.32]);
    const b = aStack("stack.Sal.2", [-0.23, 0.761, -0.26]);
    const c = aStack("stack.Sal.3", [-0.2, 0.761, -0.2]);
    [b, c, a].forEach((t, n) => stampMove(t, { seat: "Sal", kind: "call", nth: n, of: 3 }, 500 + n * 3));
    stampTop([a, b, c]);
    for (const t of [a, b, c]) {
      t.data.mvAction = "call";
      t.data.mvVariant = 0;
      t.data.mvSince = 500;
      expect(moveOf(t, [0, 0.743, 0])?.top, t.id).toEqual([-0.23, 0.761, -0.26]);
    }
    const alone = aStack("stack.Sal.4", [-0.28, 0.755, -0.32]);
    stampMove(alone, { seat: "Sal", kind: "ante", nth: 0, of: 1 }, 600);
    alone.data.mvAction = "ante";
    alone.data.mvVariant = 0;
    alone.data.mvSince = 600;
    expect(moveOf(alone, [0, 0.743, 0])?.top).toEqual([-0.28, 0.755, -0.32]);
    // Stamped again for another move: the old top is gone with the old stamp.
    stampMove(a, { seat: "Sal", kind: "ante", nth: 0, of: 1 }, 700);
    expect(a.data.mvTx).toBeUndefined();
  });
  it("hand.whole, seed 2: every stamped stack's move has a top that is the place some stack of that move left, none lower than its own", () => {
    for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
    const night = startNight({ preset: "hand.whole", seed: 2, mode: "capture" });
    const world = night.engine.world;
    const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
    const seen = new Map<string, { top: Vec3; from: Vec3; group: string }>();
    // THE WINDOW ENDS ON THE HAND'S OWN END, the pot's move read whole, not on the preset's last tick (the
    // joiner's and the lead's B1106, Dec 5, 2026). The preset's seconds end 6 ticks after Sal's pot is stamped
    // (MEASURED: stamped at tick 8698 of a window that ends at tick 8705); with the hands' d8774e92 the player's
    // draw takes 10 ticks more, the pot is stamped at tick 8708, and the window read 5 stacks where it had read
    // 12: no stamp lost, the same 12 with 3,000 ticks more. So after the preset's ticks the loop goes on until a
    // pot has gone by a hand and no stack is on a move, POT_MORE_SECONDS at the most.
    const POT_MORE_SECONDS = 5;
    const more = Math.round(POT_MORE_SECONDS * clock.tickHz);
    let potAt: number | null = null;
    let readOn = 0;
    for (let n = 0; n < ticks + more; n++) {
      night.engine.step(1);
      let onAMove = 0;
      for (const t of world.things.list as Thing[]) {
        if (t.kind !== "stack" || typeof t.data.mvSeat !== "string") continue;
        const on = stepsOnMove(world.things.list, t);
        if (!on) continue;
        onAMove += 1;
        if (on.move.kind === "pot") potAt ??= world.tick;
        expect(on.move.top, `${t.id} at tick ${world.tick}`).toBeDefined();
        seen.set(`${t.id}|${t.data.mvFirst}`, { top: on.move.top!, from: on.move.from, group: `${on.move.seat} ${on.move.kind} ${on.move.of} ${on.move.top!.join(",")}` });
      }
      if (n >= ticks) readOn += 1;
      if (n >= ticks - 1 && potAt !== null && onAMove === 0) break;
    }
    console.log(`The window, MEASURED (hand.whole, seed 2): the preset's ${ticks} ticks and ${readOn} more, to tick ${world.tick}; the pot first read on a hand's move at tick ${String(potAt)}.`);
    expect(potAt, `a pot went by a hand within ${POT_MORE_SECONDS} s of the preset's end`).not.toBeNull();
    expect(seen.size, "stacks went by a hand in this hand").toBeGreaterThan(8);
    let higher = 0;
    for (const [key, m] of seen) {
      expect(m.top[1], key).toBeGreaterThanOrEqual(m.from[1] - 1e-9);
      if (m.top[1] > m.from[1] + 1e-9) higher++;
      const owner = [...seen.values()].some((o) => o.group === m.group && far(o.from, m.top) < 1e-9);
      expect(owner, `${key}: no stack of its move left from its top`).toBe(true);
    }
    console.log(`Top of a move, MEASURED (hand.whole, seed 2, made-up giver): ${seen.size} stamped moves of stacks, each with the place of the highest of its move; ${higher} of them are not the highest themselves.`);
    expect(higher, "some move has stacks of unlike height").toBeGreaterThan(0);
  });
});

// ---- a card that leaves a man's fan and goes alone (MEASURED Dec 5, 2026 on the join with the men's 4f81dcf1) ----
// Vince's giver has no steps for his folds and discards, so such a card of his goes alone from his row's
// place (the go: 48 mm on its first tick) while what is left of its way from his hand comes off it (19.6 mm a
// tick): 175 cards on the nights of seeds 2, 5 and 9 stepped 60.2 to 62.1 mm as drawn. The go is now slower
// by what the card gives up of that way in a tick (`HandMove.ride`, stamped by cards.ts `rideOn`).
describe("a card that goes alone with a way from a man's hand still on it (HandMove.ride)", () => {
  it("the reader: the go's first step is 50 mm less the way's step, 10 mm at the least, and the landing tick says so; a move with no such way goes as before", () => {
    const plain = aMove({ first: 100, cutAt: null });
    const alone = aloneSteps(plain, 101)!;
    const firstStep = (move: HandMove): number => far(placeOnMove(move, alone.steps, 101, clock.tickHz).p, placeOnMove(move, alone.steps, 102, clock.tickHz).p);
    const before = firstStep(alone.move);
    expect(before).toBeGreaterThan(0.04);
    expect(before).toBeLessThanOrEqual(STEPS.goFirstStepM + 1e-9);
    for (const ride of [0.0196, 0.01, 0.045, 0.2]) {
      const move = { ...alone.move, ride };
      const most = Math.max(STEPS.goLeastFirstStepM, STEPS.goFirstStepM - ride);
      const lands = landingTickOf(move, alone.steps, clock.tickHz);
      let longest = 0;
      let was = placeOnMove(move, alone.steps, 101, clock.tickHz).p;
      for (let tick = 102; tick <= lands; tick++) {
        const at = placeOnMove(move, alone.steps, tick, clock.tickHz);
        longest = Math.max(longest, far(was, at.p));
        was = at.p;
        if (tick === lands) expect(at.part, `ride ${ride}`).toBe("landed");
        else expect(at.part, `ride ${ride}`).toBe("goes");
      }
      expect(longest, `ride ${ride}`).toBeLessThanOrEqual(most + 1e-9);
      expect(lands, `ride ${ride}`).toBeGreaterThan(landingTickOf(alone.move, alone.steps, clock.tickHz));
    }
    // A thing that goes on from a hand (it rode: the way was gone at the touch) keeps the go's own pace.
    const held = aMove({ first: 100, cutAt: null });
    const steps = madeUp(held)!;
    expect(landingTickOf({ ...held, ride: 0.0196 }, steps, clock.tickHz)).toBe(landingTickOf(held, steps, clock.tickHz));
  });

  // SAL'S OWN EXCHANGE (B8764, B11165). Keep both draws and the later fold in the 14,000-tick window.
  // Card 10 changes hands between draws; 37 is discarded, redealt and folded. A count of cards would
  // miss a swapped owner or a discard accidentally treated as a fold. Identify each move by card and
  // starting tick and check the owner and action independently of the stamp's lateness.
  const moves = (seat: ManName, kind: "discard" | "fold", first: number, ...cards: number[]) =>
    cards.map((id) => [`card.${id}|${first}`, `${seat} ${kind}`] as const);
  const lateMoves = [
    ...moves("Donnie", "discard", 5355, 8),
    ...moves("Vince", "discard", 5913, 35),
    ...moves("Donnie", "discard", 10895, 11, 15, 16),
    ...moves("Vince", "discard", 11473, 2, 5, 10),
    ...moves("Sal", "fold", 13147, 18, 21, 24, 37, 43),
  ];
  const oldDiscards = [...moves("Sal", "discard", 6051, 10, 37, 51), ...moves("Sal", "discard", 11617, 4)];
  interface Ways {
    over: number;
    longest: number;
    longestAt: string;
    /** `card|first` of each card that went alone, written late, with a way from a hand on it. */
    withWay: Map<string, string>;
    longestWithWay: number;
    /** `card|first` of each card Sal's hand let go from his fan, with what was measured of it. */
    released: Map<string, { card: string; first: number; seenAt: number; stoodInFan: boolean; fromFanM: number; wayOnIt: boolean; heldTicks: number; wentM: number; longestM: number; landed: boolean; asked: boolean }>;
  }
  const readWays = (): Ways => {
    for (const man of MEN) takeAway.push(registerHandSteps(man, () => null));
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const was = new Map<string, Vec3>();
    /** Per card, at the end of the tick before: whether it stood in Sal's fan in no hand's steps, and where. */
    const stood = new Map<string, { inSalFan: boolean; p: Vec3 }>();
    const going = new Map<string, string>();
    const r: Ways = { over: 0, longest: 0, longestAt: "", withWay: new Map(), longestWithWay: 0, released: new Map() };
    for (let n = 0; n < 14000 && !world.game.over; n++) {
      night.engine.step(1);
      for (const t of world.things.list as Thing[]) {
        if (t.kind !== "card") continue;
        const here: Vec3 = [t.p[0], t.p[1], t.p[2]];
        // One of Sal's let go from his fan: stamped under his name as a discard, alone, known on its first tick.
        if (t.data.mvSeat === "Sal" && t.data.mvKind === "discard" && t.data.mvAlone === true && t.data.mvKnown === t.data.mvFirst) {
          const key = `${t.id}|${t.data.mvFirst}`;
          let rel = r.released.get(key);
          if (!rel) {
            const before = stood.get(t.id);
            rel = {
              card: t.id,
              first: Number(t.data.mvFirst),
              seenAt: world.tick,
              stoodInFan: !!before?.inSalFan,
              fromFanM: before ? far(before.p, here) : Infinity,
              wayOnIt: t.data.fanSeat === "Sal" && Number(t.data.fanUp) > 0 && !!t.data.path,
              heldTicks: 0,
              wentM: 0,
              longestM: 0,
              landed: false,
              asked: false,
            };
            r.released.set(key, rel);
            going.set(t.id, key);
          }
        }
        const key = going.get(t.id);
        const rel = key ? r.released.get(key) : undefined;
        if (rel && !rel.landed && `${t.id}|${t.data.mvFirst}` === key) {
          const b = was.get(t.id);
          const step = b ? far(b, here) : 0;
          rel.wentM += step;
          rel.longestM = Math.max(rel.longestM, step);
          if (t.heldBy !== null) rel.heldTicks += 1;
          // No hand's steps are asked for it and none are counted as missing: it is drawn as the world has it.
          if (stepsOnMove(world.things.list, t) !== null || drawnOnMove(world, t, world.tick) !== null) rel.asked = true;
          if (!t.data.path && t.where === "table" && t.data.spot === "discards") {
            rel.landed = true;
            going.delete(t.id);
          }
        }
        stood.set(t.id, { inSalFan: t.data.spot === "fan" && t.data.seat === "Sal" && t.where === "man" && !t.data.path && t.heldBy === null && typeof t.data.mvSeat !== "string", p: here });
        if (t.heldBy !== null || t.data.mvKind === "deal") {
          was.delete(t.id);
          continue;
        }
        const drawn = drawnOnMove(world, t, world.tick);
        const at: Vec3 = drawn ? drawn.p : here;
        const b = was.get(t.id);
        const step = b ? far(b, at) : 0;
        const on = drawn ? stepsOnMove(world.things.list, t) : null;
        const rides = !!on?.alone && typeof on.move.ride === "number" && (drawn?.way ?? 0) > 0 && drawn?.part === "goes";
        if (rides && on) {
          const { seat, kind, first } = on.move;
          const moveKey = `${t.id}|${first}`;
          if (!r.withWay.has(moveKey)) {
            expect(Number(t.data.mvKnown), `${moveKey} is written late`).toBeGreaterThan(first);
            r.withWay.set(moveKey, `${seat} ${kind}`);
          }
          r.longestWithWay = Math.max(r.longestWithWay, step);
        }
        if (step > STEPS.stepMostM) r.over += 1;
        if (step > r.longest) {
          r.longest = step;
          r.longestAt = `${t.id} at tick ${world.tick}, ${String(t.data.mvSeat)} ${String(t.data.mvKind)}`;
        }
        was.set(t.id, at);
      }
    }
    return r;
  };

  it("night.first, seed 2, givers with no answer at the three seats: no card as drawn but a dealt one steps over 60 mm in a tick; some go alone with a way from the hand on them", () => {
    // A dealt card is left out: with no steps for the deal it is drawn where the world has it, and the world
    // has it in the deck until the tick it leaves the dealer's hand (the deal is held by Sal's own giver's tests).
    const r = readWays();
    const released = [...r.released.values()];
    console.log(`A card alone with a way from the hand, MEASURED (night.first, seed 2, 14,000 ticks, givers with no answer at the three seats, dealt cards left out): steps of a card as drawn over ${STEPS.stepMostM * 1000} mm ${r.over}; the longest ${(r.longest * 1000).toFixed(1)} mm, ${r.longestAt}; ${r.withWay.size} cards went alone with a way from a hand on them, their longest step ${(r.longestWithWay * 1000).toFixed(1)} mm`);
    console.log(`Sal's cards let go from his fan, MEASURED (the same night): ${released.length}: ${released.map((x) => `${x.card} first ${x.first}, stood in his fan the tick before ${x.stoodInFan}, starts ${(x.fromFanM * 1000).toFixed(1)} mm from there, a way from his hand on it ${x.wayOnIt}, in a hand on ${x.heldTicks} ticks, went ${(x.wentM * 1000).toFixed(0)} mm, longest step ${(x.longestM * 1000).toFixed(1)} mm, lies on the discards ${x.landed}`).join("; ")}`);
    expect(r.withWay, "both opponents' discards and Sal's later fold").toEqual(new Map(lateMoves));
    // Sal's four, each a card of its own, each told by what it did.
    expect(released.length, "cards Sal's hand let go from his fan").toBe(4);
    expect([...r.released.keys()]).toEqual(["card.51|6052", "card.10|6053", "card.37|6054", "card.4|11620"]);
    expect(new Set(released.map((x) => x.card)).size, "they are four different cards").toBe(4);
    for (const x of released) {
      expect(x.seenAt, `${x.card}: stamped on its first tick`).toBe(x.first + 1);
      expect(x.stoodInFan, `${x.card}: stood in his fan, with no stamp, the tick before`).toBe(true);
      expect(x.fromFanM, `${x.card}: starts where it stood in his fan`).toBeLessThanOrEqual(1e-9);
      expect(x.wayOnIt, `${x.card}: on a path with a way from his hand on it`).toBe(true);
      expect(x.heldTicks, `${x.card}: in no hand on its way`).toBe(0);
      expect(x.asked, `${x.card}: no hand's steps are asked for it`).toBe(false);
      expect(x.wentM, `${x.card}: goes a real way`).toBeGreaterThan(0.25);
      expect(x.longestM, `${x.card}: no step over 60 mm`).toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
      expect(x.landed, `${x.card}: lies on the discards`).toBe(true);
    }
    // None is counted twice; switching the exchange on changes just the four discards.
    for (const key of r.released.keys()) expect(r.withWay.has(key), `${key} is not also among the late ones`).toBe(false);
    const all = new Set([...r.withWay.keys(), ...r.released.keys()]);
    expect(all.size).toBe(lateMoves.length + oldDiscards.length);
    expect(noSteps.get("Sal discard") ?? 0, "none of Sal's four is a move with a hand's steps missing").toBe(0);
    expect(r.over, "steps over 60 mm").toBe(0);
  });

  it("the same night with Sal's exchange switched off: all moves including his four discards are written late; none is let go from his fan", () => {
    SAL_SWAP.on = false;
    try {
      const r = readWays();
      console.log(`The switch off, MEASURED (night.first, seed 2, 14,000 ticks): ${r.withWay.size} moves with a way from a hand (${[...r.withWay.keys()].join(", ")}), their longest step ${(r.longestWithWay * 1000).toFixed(1)} mm; let go from his fan ${r.released.size}; steps over ${STEPS.stepMostM * 1000} mm ${r.over}`);
      expect(r.withWay, "the same moves plus Sal's four discards").toEqual(new Map([...lateMoves, ...oldDiscards]));
      expect(r.released.size, "cards let go from his fan").toBe(0);
      expect(r.over, "steps over 60 mm").toBe(0);
    } finally {
      SAL_SWAP.on = true;
    }
  });
});

// A MAN'S PUSH IS STAMPED ON THE GAME'S OWN TICK (the lead's B3421 (2), B3483 (2), Dec 8, 2026; the men's
// builder's ask: the way's first share drawn on the action's first tick). The table steps before the game, so
// it showed what the game said a tick later, and a man's stacks carried no stamp on the tick he began to push.
// Read here in a night of the page's own systems: at the end of each tick, for each push by Vince or Donnie the
// game said on it (an ante paid or a move that is not a fold, with stacks of its own), is a stack stamped with
// his seat and with the tick after as its first (the first the table has always written for it).
describe("a man's push is stamped on the tick the game says it", () => {
  it("night.first, seed 2, 14,000 ticks: every push by Vince or Donnie with stacks of its own has its stacks stamped at the end of the game's own tick, and the stamp's first tick is the tick after, as before", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world = night.engine.world;
    let pushes = 0;
    let stamped = 0;
    let firstMissed = "";
    for (let n = 0; n < 14000 && !world.game.over; n++) {
      night.engine.step(1);
      for (const e of world.game.happenings) {
        const push = (e.kind === "ante_paid" || (e.kind === "move" && e.move !== "fold")) && (e.seat === "Vince" || e.seat === "Donnie") && e.stacks > 0;
        if (!push) continue;
        pushes += 1;
        const has = (world.things.list as Thing[]).some((t) => t.kind === "stack" && t.data.mvSeat === e.seat && t.data.mvFirst === world.tick);
        if (has) stamped += 1;
        else if (!firstMissed) firstMissed = `${e.seat} ${e.kind === "move" ? e.move : "ante"} said on tick ${world.tick - 1}`;
      }
    }
    console.log(`A man's push stamped on the game's own tick, MEASURED (night.first, seed 2, 14,000 ticks): pushes by Vince or Donnie with stacks of their own ${pushes}; stamped at the end of the tick the game said them ${stamped}${firstMissed ? `; the first not stamped: ${firstMissed}` : ""}`);
    expect(pushes, "pushes read").toBeGreaterThan(10);
    expect(stamped, "pushes stamped on the game's own tick").toBe(pushes);
  });
});
