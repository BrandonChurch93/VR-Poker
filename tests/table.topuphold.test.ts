// SCRATCH TRIAL (the lead's B7436 (4), Dec 12, 2026). THE NUMBERS HERE ARE MADE UP. This row shows the table's
// lines and NOT a man's hand: no man is built, no clip is read, no night is played, and the man's state is set
// by hand. Nothing is named by it and no bar reads it.
//
// What it holds, on the table's own money.ts (TOPUP_TRIAL, stepHeldStacks) in the order the table's step has
// them (the tick's ways, then the held stacks, then the paths):
//   1. with numbers for Vince, the stacks of his top up are made each at its own place by number, none at the
//      table's point (`holdPointOf`);
//   2. a payment on the top up's tick is paid from the top up's own stacks, the lowest number first (the lead's
//      word for the trial alone, B7436 (3)), though his piles stand higher;
//   3. no stack's way starts before the tick named from the man's state: the top up's from its let go, the
//      payment's from the push's let go; until then it is with the man, where it was made;
//   4. with numbers and no puppet at the seat every way starts on today's tick;
//   5. with numbers and a man who begins nothing, every held stack goes on today's clock at the bound;
//   6. Sal, who has no numbers, tops up as before: at the table's point, on today's ticks, nothing held;
//   7. a new way (a stack taken back out of the pot) takes the hold off.
//   8. (the lead's B7447 (5)) the payment's stamp, which the table writes on the payment's tick with the action he
//      does then (the top up), is written anew as the push's on the tick his push is seen begun; the top up's
//      own stacks keep the top up's stamp; a man who begins nothing leaves the payment's stamp as it was.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Thing, type Vec3, type World } from "../src/core/world";
import { holdPointOf, stepPaths } from "../src/scenes/table/cards";
import { moveOf, stampMen } from "../src/scenes/table/handsteps";
import { TOPUP_TRIAL, bringStacks, makeMoney, potTo, pushToPot, stepHeldStacks } from "../src/scenes/table/money";

const clock = clockNumbers(config);
/** MADE UP, not a man's hand: where stack 0 is made, and the step from one stack to the next, in metres. */
const AT: Vec3 = [-0.39, 0.76, 0.02];
const STEP: Vec3 = [0.01, 0.0, 0.02];
/** MADE UP, not a clip's: the ticks from an action's start to its let go; and the bound. */
const TOP_UP_LET_GO = 16;
const PUSH_LET_GO = 36;
const WAIT_MOST = 90;
/** The tick of the top up and of the payment; when the made-up man begins his top up, and his push. */
const T0 = 100;
const TOP_UP_BEGINS = T0 + 2;
const PUSH_BEGINS = T0 + 24;
const COUNT = 3;

const numbersFor = (seat: "Vince") => {
  TOPUP_TRIAL[seat] = { at: AT, step: STEP, letGo: { "top up.0": TOP_UP_LET_GO, "push a bet.3": PUSH_LET_GO }, waitMost: WAIT_MOST };
};
const madeAt = (n: number): Vec3 => [AT[0] + STEP[0] * n, AT[1] + STEP[1] * n, AT[2] + STEP[2] * n];
const farFrom = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

interface Made {
  world: World;
  topUp: Thing[];
  paid: Thing[];
}
/** A table with four stacks at the seat; on T0 the seat tops up with COUNT stacks and pays one, as the game asks both on one tick. */
const make = (seat: "Vince" | "Sal", puppet: boolean): Made => {
  const world = emptyWorld(config, 2);
  makeMoney(world.things, seat, 4, 0);
  const man = world.men[seat];
  man.from = puppet ? [0, 0, 0] : [];
  man.action = "rest";
  man.variant = 0;
  man.actionSince = 0;
  const topUp = bringStacks(world.things, seat, seat, COUNT, T0, clock, { seat, kind: "top_up" });
  const paid = pushToPot(world.things, seat, 1, T0, clock, { seat, kind: "ante" });
  return { world, topUp, paid };
};
/** One tick as the table's step orders it: the held stacks, then the paths. */
const stepOne = (world: World, tick: number) => {
  stepHeldStacks(world.things, world.men, tick);
  stepPaths(world.things, tick);
};
const begins = (world: World, seat: "Vince" | "Sal", action: string, variant: number, tick: number) => {
  const man = world.men[seat];
  man.action = action;
  man.variant = variant;
  man.actionSince = tick;
};

afterEach(() => {
  delete TOPUP_TRIAL.Vince;
});

describe("SCRATCH, made-up numbers, the table's lines and not a man's hand: a top up made at a place by seat and held to a named tick", () => {
  it("1, 2: each stack is made at its own place by number, none at the table's point; the payment is the top up's stack 0", () => {
    numbersFor("Vince");
    const { topUp, paid } = make("Vince", true);
    expect(topUp.length).toBe(COUNT);
    topUp.forEach((t, n) => {
      expect(farFrom(t.p, madeAt(n)), `stack ${n}: at its own place`).toBe(0);
      expect(farFrom(t.p, holdPointOf("Vince")), `stack ${n}: not at the table's point`).toBeGreaterThan(0.05);
      expect(t.where, `stack ${n}: with the man`).toBe("man");
    });
    expect(paid.length).toBe(1);
    expect(paid[0]!.id, "the payment is the top up's lowest number").toBe(topUp[0]!.id);
    expect(paid[0]!.data.spot, "it is the pot's at the choice").toBe("pot");
    expect(paid[0]!.data.heldFor).toBe("push");
    expect(topUp[1]!.data.heldFor).toBe("top_up");
  });

  it("3: no way starts before its named tick; the top up's stacks leave from his top up's let go, the payment from his push's let go", () => {
    numbersFor("Vince");
    const { world, topUp, paid } = make("Vince", true);
    const pay = paid[0]!;
    const others = topUp.slice(1);
    const topUpStart = (n: number) => TOP_UP_BEGINS + TOP_UP_LET_GO + 1 + n * 4;
    const payStart = PUSH_BEGINS + PUSH_LET_GO;
    let early = 0;
    for (let tick = T0; tick <= payStart + 400; tick++) {
      if (tick === TOP_UP_BEGINS) begins(world, "Vince", "top up", 0, tick);
      if (tick === PUSH_BEGINS) begins(world, "Vince", "push a bet", 3, tick);
      stepOne(world, tick);
      others.forEach((t, k) => {
        if (tick <= topUpStart(k + 1) && (t.where !== "man" || farFrom(t.p, madeAt(k + 1)) > 0)) early++;
      });
      if (tick <= payStart && (pay.where !== "man" || farFrom(pay.p, madeAt(0)) > 0)) early++;
      if (tick === TOP_UP_BEGINS) others.forEach((t, k) => expect(t.data.pathT0, `stack ${k + 1}: its start is written when his top up is seen begun`).toBe(topUpStart(k + 1)));
      if (tick === PUSH_BEGINS) expect(pay.data.pathT0, "the payment's start is written when his push is seen begun").toBe(payStart);
      if (tick === payStart + 1) expect(pay.where, "the payment is on its way the tick after").toBe("air");
    }
    expect(early, "ticks on which a stack had left the man, or its place, before its named tick").toBe(0);
    expect(pay.data.path === true, "the payment's way has ended").toBe(false);
    expect(pay.data.spot).toBe("pot");
    for (const t of others) expect(t.data.path === true, `${t.id}: its way has ended`).toBe(false);
    for (const t of topUp) expect("heldSince" in t.data, `${t.id}: nothing is held at the end`).toBe(false);
  });

  it("4: with numbers and no puppet at the seat every way starts on today's tick", () => {
    numbersFor("Vince");
    const { world, topUp, paid } = make("Vince", false);
    stepHeldStacks(world.things, world.men, T0);
    expect(paid[0]!.data.pathT0, "the payment: at once").toBe(T0);
    expect(paid[0]!.where).toBe("air");
    topUp.slice(1).forEach((t, k) => expect(t.data.pathT0, `stack ${k + 1}`).toBe(T0 + 1 + (k + 1) * 4));
    for (const t of topUp) expect("heldSince" in t.data, `${t.id}: not held`).toBe(false);
  });

  it("5: with numbers and a man who begins nothing, every held stack goes on today's clock at the bound", () => {
    numbersFor("Vince");
    const { world, topUp, paid } = make("Vince", true);
    for (let tick = T0; tick <= T0 + WAIT_MOST; tick++) {
      if (tick < T0 + WAIT_MOST) for (const t of topUp) expect(t.where, `${t.id} on tick ${tick}: with the man`).toBe("man");
      stepOne(world, tick);
    }
    expect(paid[0]!.data.pathT0, "the payment").toBe(T0 + WAIT_MOST);
    topUp.slice(1).forEach((t, k) => expect(t.data.pathT0, `stack ${k + 1}`).toBe(T0 + WAIT_MOST + 1 + (k + 1) * 4));
    for (const t of topUp) expect("heldSince" in t.data, `${t.id}: not held`).toBe(false);
  });

  it("6: Sal has no numbers: his top up is made at the table's point on today's ticks, and nothing is held", () => {
    numbersFor("Vince");
    const { world, topUp, paid } = make("Sal", true);
    stepHeldStacks(world.things, world.men, T0);
    const point = holdPointOf("Sal");
    topUp.forEach((t, n) => {
      expect("heldSince" in t.data, `stack ${n}: not held`).toBe(false);
      expect("topUpN" in t.data, `stack ${n}: no number of the trial`).toBe(false);
      if (t !== paid[0]) {
        expect(farFrom(t.p, point), `stack ${n}: at the table's point`).toBe(0);
        expect(t.data.pathT0, `stack ${n}: today's tick`).toBe(T0 + 1 + n * 4);
      }
    });
    expect(paid[0]!.data.pathT0, "his payment: at once").toBe(T0);
  });

  it("7: a stack held for a push that is taken back out of the pot is held no more", () => {
    numbersFor("Vince");
    const { world, paid } = make("Vince", true);
    stepOne(world, T0);
    expect(paid[0]!.data.heldFor).toBe("push");
    const went = potTo(world.things, "Vince", 1, T0 + 1, clock, { seat: "Vince", kind: "take_back" });
    expect(went).toBe(1);
    expect("heldSince" in paid[0]!.data, "the hold is off").toBe(false);
    expect(paid[0]!.data.spot).toBe("pile");
  });

  it("8: the payment's stamp is written anew as the push's when his push is seen begun; the top up's stacks keep the top up's", () => {
    numbersFor("Vince");
    const { world, topUp, paid } = make("Vince", true);
    const pay = paid[0]!;
    const others = topUp.slice(1);
    const waitTicks = clock.tickHz / clock.puppetStepHz;
    /** One tick as the table's step orders it: the held stacks, the stamps, the paths (index.ts). */
    const stepStamped = (w: World, tick: number) => {
      stepHeldStacks(w.things, w.men, tick);
      stampMen(w.things.list, w.men, tick, clock.tickHz, waitTicks);
      stepPaths(w.things, tick);
    };
    expect(pay.data.mvKind, "the payment carries the payment's stamp from the game's tick").toBe("ante");
    expect(pay.data.mvFirst).toBe(T0);
    for (let tick = T0; tick <= PUSH_BEGINS + PUSH_LET_GO; tick++) {
      if (tick === TOP_UP_BEGINS) begins(world, "Vince", "top up", 0, tick);
      if (tick === PUSH_BEGINS) begins(world, "Vince", "push a bet", 3, tick);
      stepStamped(world, tick);
      if (tick === PUSH_BEGINS - 1) {
        expect(pay.data.mvAction, "before his push is seen begun the payment's stamp has his top up, as the table writes it today").toBe("top up");
        expect(pay.data.mvSince).toBe(TOP_UP_BEGINS);
        expect(pay.data.mvFirst).toBe(T0);
      }
      if (tick >= PUSH_BEGINS) {
        expect(pay.data.mvAction, `tick ${tick}: the payment's stamp has his push`).toBe("push a bet");
        expect(pay.data.mvVariant, `tick ${tick}`).toBe(3);
        expect(pay.data.mvSince, `tick ${tick}`).toBe(PUSH_BEGINS);
        expect(pay.data.mvFirst, `tick ${tick}: its first tick is the tick the push was seen begun`).toBe(PUSH_BEGINS);
        expect(pay.data.mvKnown, `tick ${tick}`).toBe(PUSH_BEGINS);
        expect(pay.data.mvCut, `tick ${tick}: not cut`).toBe(null);
      }
    }
    const move = moveOf(pay, [0, 0, 0]);
    expect(move?.action, "what a reader of the stamp is given").toBe("push a bet");
    expect(move?.actionSince).toBe(PUSH_BEGINS);
    expect(move?.kind).toBe("ante");
    expect(farFrom(move?.from ?? [0, 0, 0], madeAt(0)), "from where the top up made it").toBe(0);
    others.forEach((t, k) => {
      expect(t.data.mvKind, `stack ${k + 1}: the top up's stamp`).toBe("top_up");
      expect(t.data.mvAction, `stack ${k + 1}`).toBe("top up");
      expect(t.data.mvSince, `stack ${k + 1}`).toBe(TOP_UP_BEGINS);
      expect(t.data.mvFirst, `stack ${k + 1}: not written anew`).toBe(T0);
      expect(t.data.mvCut, `stack ${k + 1}: cut when he began the push, as today`).toBe(PUSH_BEGINS);
    });
    // A man who begins nothing: the payment goes on today's clock at the bound and its stamp is as it was written.
    const idle = make("Vince", true);
    for (let tick = T0; tick <= T0 + WAIT_MOST; tick++) stepStamped(idle.world, tick);
    expect(idle.paid[0]!.data.mvFirst, "a man who begins nothing: the stamp's first tick is the payment's").toBe(T0);
    expect(idle.paid[0]!.data.mvAction).toBe("rest");
    expect(idle.paid[0]!.data.mvKnown).toBe(T0 + waitTicks);
  });
});
