// A ROLL BROKEN WHILE THE DEALER IS IN ANOTHER ACTION WAITS FOR HIS "break a roll" (the lead's B8788, Dec 16, 2026:
// "coordinate queue-aware deferral with shop & men as required; prefer letting it finish later over delivering
// before payment. Explicitly test cancellation, repeated orders, no double charge or loss, no forever wait. Keep the
// ordinary home and pushed rolls distinct"; B8804: "Ensure integration doesn't make a visible second roll at home or
// a second change if a new ante or service supersedes it").
// CONSTRUCTED, the table alone: the dealer's state and his giver are made here (as tests/table.rollbreak); the break is
// the table's own `breakRoll` on a made tick. What the men's scene does with its queue is the men's builder's.
// The table's own rule: src/scenes/table/handsteps.ts (stampMen, ROLL_WAIT_MOST_SECONDS), rollways.ts.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { grabbable } from "../src/scenes/table/queries";
import { system } from "../src/scenes/table";
import { breakRoll, moneyOf, moneySpotOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";
import { ROLL_ACTION, ROLL_WAIT_MOST_SECONDS, forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";

const clock = clockNumbers(config);
const DEALER = config.game.dealer as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const MOST = Math.round(ROLL_WAIT_MOST_SECONDS * clock.tickHz);
const WAIT = Math.ceil(clock.tickHz / clock.puppetStepHz);
const HOME: Vec3 = [-0.165, 0, 0.292];
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});
const LEN = 52;
const GRAB = Math.round(0.3 * LEN);
const SWAP = Math.round(0.55 * LEN);
const RELEASE = Math.round(0.82 * LEN);
const HAND: Vec3 = [0.1, 0.9, -0.45];
/** The made-up giver of tests/table.rollbreak: the roll from the grab to the swap, each stack from the swap to the release. */
const inTheBreak: StepsGiver = (move) => {
  if (move.action !== ROLL_ACTION) return null;
  if (move.kind === "roll_in") {
    const touch = move.actionSince + GRAB;
    const letGo = move.actionSince + SWAP;
    return { touch, letGo, holdAt: (t) => { const u = Math.min(1, Math.max(0, (t - touch) / (letGo - touch))); return [move.from[0] + (HAND[0] - move.from[0]) * u, move.from[1] + (HAND[1] - move.from[1]) * u, move.from[2] + (HAND[2] - move.from[2]) * u]; } };
  }
  if (move.kind !== "change_out" || move.fromHand !== true) return null;
  const touch = move.actionSince + SWAP;
  const letGo = move.actionSince + RELEASE;
  return { touch, letGo, holdAt: (t) => { const u = Math.min(1, Math.max(0, (t - touch) / (letGo - touch))); return [HAND[0], HAND[1] + 0.006 * move.nth, HAND[2] + 0.06 * u]; } };
};

/** A night with the player's stacks taken away and his roll(s) at home: `rolls` of them, 80 mm apart. */
const night = (rolls = 1) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    tick++;
  };
  for (let i = 0; i < 30; i++) step();
  const man = (action: string, since: number, until: number, queue: string[]) => {
    (world.men as Record<string, unknown>)[DEALER] = { action, variant: 0, actionSince: since, actionUntil: until, args: [], queue: queue.map((a) => ({ action: a, args: [], ticks: LEN })), inbox: [], awaits: [] };
  };
  for (const t of moneyOf(world.things, "You")) if (t.kind === "stack") { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const first = moneyOf(world.things, "You").find((t) => t.kind === "roll")!;
  first.p = [HOME[0], first.p[1], HOME[2]];
  const all: Thing[] = [first];
  for (let n = 1; n < rolls; n++) {
    const made = world.things.made["roll.You"] ?? 0;
    world.things.made["roll.You"] = made + 1;
    const more: Thing = { ...first, id: `roll.You.${made}`, p: [first.p[0] + 0.08 * n, first.p[1], first.p[2]], q: [...first.q] as Thing["q"], data: { ...first.data } };
    world.things.list.push(more);
    all.push(more);
  }
  const counts = () => ({ you: worthOf(moneyOf(world.things, "You")), pot: worthOf(potOf(world.things)) });
  /** What is in the world of the player's rolls and of stacks made after the night began: none twice, none lost. */
  const census = () => ({
    rollsHis: all.filter((t) => moneySpotOf(t) === "pile").length,
    rollsBroken: all.filter((t) => moneySpotOf(t) === "gone").length,
    rollThings: world.things.list.filter((t) => t && t.kind === "roll" && t.id.startsWith("roll.You.")).length,
  });
  return { world, step, man, rolls: all, counts, census, now: () => tick };
};
const drawnOf = (world: World, t: Thing, tick: number): { p: Vec3; part: string; hidden: boolean } => {
  const d = drawnOnMove(world, t, tick);
  return { p: d ? d.p : ([t.p[0], t.p[1], t.p[2]] as Vec3), part: d ? String(d.part) : "world", hidden: d ? d.hidden === true : t.where === "man" || t.where === "away" };
};
/** One drawn tick's faults (`tick` is the world's after the step) of a roll that waits and of its change: the roll lies where it lay, in the world, no hand's; no stack is out. */
const waitFaults = (world: World, roll: Thing, lay: Vec3, made: readonly Thing[], tick: number, F: number): string[] => {
  const bad: string[] = [];
  const d = drawnOf(world, roll, tick);
  if (roll.where !== "table" || far(roll.p, lay) > 1e-6) bad.push(`+${tick - F} the roll is ${roll.where}, ${(far(roll.p, lay) * 1000).toFixed(1)} mm from where it lay`);
  if (d.hidden || far(d.p, lay) > 1e-6) bad.push(`+${tick - F} the roll is drawn ${d.hidden ? "hidden" : `${(far(d.p, lay) * 1000).toFixed(1)} mm off`}`);
  if (grabbable(world.things, roll.p, 0.2).some((g) => g.id === roll.id)) bad.push(`+${tick - F} the roll can be taken by a hand`);
  if (typeof roll.data.mvSince === "number") bad.push(`+${tick - F} the roll's stamp is written`);
  for (const t of made) {
    const s = drawnOf(world, t, tick);
    // Never drawn. In his hand from the step the wait is known: in the WAIT steps from its stamp (as in the ordinary
    // case, the puppet step he may begin in) the first of them has left in the world, unseen, and is put back.
    const known = tick - 1 >= Number(t.data.mvFirst) + WAIT;
    if (!s.hidden || (known && t.where !== "man")) bad.push(`+${tick - F} ${t.id} is ${t.where}${s.hidden ? "" : ", drawn"}`);
  }
  return bad;
};

/**
 * One tick's faults of pieces that went alone after a wait, AS DRAWN against the world: a piece the world has taken
 * away is not drawn; a piece is not drawn standing where it lay more than the puppet step after the world sent it.
 */
const aloneFaults = (world: World, pieces: readonly Thing[], tick: number, F: number): string[] => {
  const bad: string[] = [];
  for (const t of pieces) {
    const d = drawnOf(world, t, tick);
    if (t.where === "away" && !d.hidden) bad.push(`+${tick - F} ${t.id} is away and drawn (${d.part})`);
    const sent = t.data.path === true ? Number(t.data.pathT0) : t.where === "away" || t.data.path === false ? Number(t.data.pathT0) : Infinity;
    if (!d.hidden && d.part === "stands" && tick - sent > WAIT + 1) bad.push(`+${tick - F} ${t.id} is drawn standing ${tick - sent} ticks after the world sent it`);
  }
  return bad;
};

describe("a roll broken while the dealer is in another action waits for his 'break a roll', and no longer than the limit (B8788)", () => {
  it("1. his 'break a roll' is to come behind a serve: the roll lies where it lay and no stack is out until he begins it; then his hand has every piece; the counts are the game's on every tick", () => {
    const { world, step, man, rolls, counts, census, now } = night();
    takeAway.push(registerHandSteps(DEALER, inTheBreak));
    const roll = rolls[0]!;
    const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
    const F = now();
    const W = F + 150;
    man("serve", F - 10, F + 230, [ROLL_ACTION]);
    const made = breakRoll(world.things, "You", F, clock);
    const after = counts();
    let off = 0;
    const bad: string[] = [];
    let known = -1;
    let awayFrom = -1;
    for (let k = 0; k < 320; k++) {
      const stepped = now();
      if (stepped === W) man(ROLL_ACTION, W, W + LEN, []);
      if (stepped === W + LEN) man("serve", W + LEN, W + LEN + 240, []);
      step();
      const tick = stepped + 1;
      const c = counts();
      if (c.you !== after.you || c.pot !== after.pot) off++;
      if (stepped < W) bad.push(...waitFaults(world, roll, lay, made, tick, F));
      if (known < 0 && typeof roll.data.mvKnown === "number") known = Number(roll.data.mvKnown);
      if (awayFrom < 0 && roll.where === "away") awayFrom = tick;
      if (stepped >= W && roll.where !== "away" && tick < W + GRAB && far(drawnOf(world, roll, tick).p, lay) > 1e-6) bad.push(`+${tick - F} the roll is drawn off where it lay before his touch`);
    }
    const pieces = [roll, ...made];
    console.log(`ROLLQUEUE 1 (CONSTRUCTED): break ${F}, he begins +${W - F}; stamps written +${known - F}, alone ${pieces.filter((t) => t.data.mvAlone === true).length} of ${pieces.length}, with his action since +${Number(roll.data.mvSince) - F}; the roll away from +${awayFrom - F} (his let go +${W + SWAP - F}); stacks lying ${made.filter((t) => t.where === "table" && t.data.path !== true).length} of ${WORTH}; ticks with counts off ${off}; faults while it waits ${bad.length}; ${JSON.stringify(census())}`);
    expect(bad).toEqual([]);
    expect(off).toBe(0);
    expect(known).toBe(W);
    expect(pieces.every((t) => t.data.mvAlone !== true && t.data.mvSince === W && t.data.mvAction === ROLL_ACTION)).toBe(true);
    expect(pieces.every((t) => t.data.mvWaitOut === undefined)).toBe(true);
    expect(awayFrom).toBe(W + SWAP + 1);
    expect(made.filter((t) => t.where === "table" && t.data.path !== true && t.owner === "You" && moneySpotOf(t) === "pile").length).toBe(WORTH);
    expect(census()).toEqual({ rollsHis: 0, rollsBroken: 1, rollThings: 1 });
  });

  it("2. CANCELLED: the action leaves his queue and he does not begin it: every piece goes alone on that tick, the roll is away, the stacks lie, nothing is lost and nothing twice", () => {
    const { world, step, man, rolls, counts, census, now } = night();
    let asked = 0;
    takeAway.push(registerHandSteps(DEALER, (move) => { asked++; return inTheBreak(move); }));
    const roll = rolls[0]!;
    const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
    const F = now();
    const X = F + 100;
    man("serve", F - 10, F + 230, [ROLL_ACTION]);
    const made = breakRoll(world.things, "You", F, clock);
    const after = counts();
    let off = 0;
    const bad: string[] = [];
    let known = -1;
    let awayFrom = -1;
    for (let k = 0; k < 260; k++) {
      const stepped = now();
      if (stepped === X) man("serve", F - 10, F + 230, []);
      step();
      const tick = stepped + 1;
      const c = counts();
      if (c.you !== after.you || c.pot !== after.pot) off++;
      if (stepped < X) bad.push(...waitFaults(world, roll, lay, made, tick, F));
      else bad.push(...aloneFaults(world, [roll, ...made], tick, F));
      if (known < 0 && typeof roll.data.mvKnown === "number") known = Number(roll.data.mvKnown);
      if (awayFrom < 0 && roll.where === "away") awayFrom = tick;
    }
    const pieces = [roll, ...made];
    console.log(`ROLLQUEUE 2 (CONSTRUCTED): break ${F}, the action leaves his queue +${X - F}; stamps written +${known - F}, alone ${pieces.filter((t) => t.data.mvAlone === true).length} of ${pieces.length}; giver asked ${asked}; the roll away from +${awayFrom - F}; stacks lying ${made.filter((t) => t.where === "table" && t.data.path !== true).length} of ${WORTH}; ticks with counts off ${off}; ${JSON.stringify(census())}`);
    expect(bad).toEqual([]);
    expect(off).toBe(0);
    expect(known).toBe(X);
    expect(pieces.every((t) => t.data.mvAlone === true && t.data.mvWaitOut === undefined)).toBe(true);
    expect(asked).toBe(0);
    expect(awayFrom).toBeGreaterThan(X);
    expect(awayFrom - X).toBeLessThanOrEqual(120);
    expect(made.filter((t) => t.where === "table" && t.data.path !== true && t.owner === "You" && moneySpotOf(t) === "pile").length).toBe(WORTH);
    expect(census()).toEqual({ rollsHis: 0, rollsBroken: 1, rollThings: 1 });
  });

  it("3. NO FOREVER WAIT: with the action in his queue for ever the pieces go alone at the limit, marked; the roll is away and the stacks lie", () => {
    const { world, step, man, rolls, counts, census, now } = night();
    takeAway.push(registerHandSteps(DEALER, inTheBreak));
    const roll = rolls[0]!;
    const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
    const F = now();
    man("serve", F - 10, F + 100000, [ROLL_ACTION]);
    const made = breakRoll(world.things, "You", F, clock);
    const after = counts();
    let off = 0;
    const bad: string[] = [];
    let known = -1;
    let awayFrom = -1;
    for (let k = 0; k < MOST + 200; k++) {
      const stepped = now();
      step();
      const tick = stepped + 1;
      const c = counts();
      if (c.you !== after.you || c.pot !== after.pot) off++;
      if (known < 0 && typeof roll.data.mvKnown === "number") known = Number(roll.data.mvKnown);
      if (known < 0) bad.push(...waitFaults(world, roll, lay, made, tick, F));
      else bad.push(...aloneFaults(world, [roll, ...made], tick, F));
      if (awayFrom < 0 && roll.where === "away") awayFrom = tick;
    }
    const pieces = [roll, ...made];
    console.log(`ROLLQUEUE 3 (CONSTRUCTED): break ${F}, the limit ${MOST} ticks; stamps written +${known - F}, alone ${pieces.filter((t) => t.data.mvAlone === true).length} of ${pieces.length}, marked as waited out ${pieces.filter((t) => typeof t.data.mvWaitOut === "number").length}; the roll away from +${awayFrom - F}; stacks lying ${made.filter((t) => t.where === "table" && t.data.path !== true).length} of ${WORTH}; ticks with counts off ${off}; ${JSON.stringify(census())}`);
    expect(bad).toEqual([]);
    expect(off).toBe(0);
    expect(known - Number(roll.data.mvFirst)).toBe(MOST);
    expect(pieces.every((t) => t.data.mvAlone === true && typeof t.data.mvWaitOut === "number")).toBe(true);
    expect(awayFrom - known).toBeLessThanOrEqual(120);
    expect(made.filter((t) => t.where === "table" && t.data.path !== true && t.owner === "You" && moneySpotOf(t) === "pile").length).toBe(WORTH);
    expect(census()).toEqual({ rollsHis: 0, rollsBroken: 1, rollThings: 1 });
  });

  it("4. REPEATED: two rolls broken one after the other behind a serve: his first 'break a roll' is the first roll's, his second the second's; neither set goes with the other's action; two rolls away, two changes, none twice", () => {
    const { world, step, man, rolls, counts, census, now } = night(2);
    takeAway.push(registerHandSteps(DEALER, inTheBreak));
    const F = now();
    const F2 = F + 30;
    const W1 = F + 100;
    const W2 = W1 + LEN;
    man("serve", F - 10, F + 230, [ROLL_ACTION]);
    const madeA = breakRoll(world.things, "You", F, clock);
    const rollA = rolls.find((t) => moneySpotOf(t) === "gone")!;
    const rollB = rolls.find((t) => t !== rollA)!;
    let madeB: Thing[] = [];
    let after = counts();
    let off = 0;
    for (let k = 0; k < 360; k++) {
      const stepped = now();
      if (stepped === F2) {
        man("serve", F - 10, F + 230, [ROLL_ACTION, ROLL_ACTION]);
        madeB = breakRoll(world.things, "You", F2, clock);
        after = counts();
      }
      if (stepped === W1) man(ROLL_ACTION, W1, W1 + LEN, [ROLL_ACTION]);
      if (stepped === W2) man(ROLL_ACTION, W2, W2 + LEN, []);
      if (stepped === W2 + LEN) man("idle", W2 + LEN, W2 + LEN + 600, []);
      step();
      const c = counts();
      if (stepped >= F2 && (c.you !== after.you || c.pot !== after.pot)) off++;
    }
    const a = [rollA, ...madeA];
    const b = [rollB, ...madeB];
    console.log(`ROLLQUEUE 4 (CONSTRUCTED): breaks ${F} and +${F2 - F}; he begins +${W1 - F} and +${W2 - F}; the first roll's ${a.length} pieces written with his action since ${[...new Set(a.map((t) => `+${Number(t.data.mvSince) - F}`))].join(", ")}, alone ${a.filter((t) => t.data.mvAlone === true).length}; the second's ${b.length} since ${[...new Set(b.map((t) => `+${Number(t.data.mvSince) - F}`))].join(", ")}, alone ${b.filter((t) => t.data.mvAlone === true).length}; rolls away ${[rollA, rollB].filter((t) => t.where === "away").length} of 2; stacks lying ${[...madeA, ...madeB].filter((t) => t.where === "table" && t.data.path !== true).length} of ${2 * WORTH}; ticks with counts off ${off}; ${JSON.stringify(census())}`);
    expect(moneySpotOf(rollB)).toBe("gone");
    expect(a.every((t) => t.data.mvSince === W1 && t.data.mvAlone !== true)).toBe(true);
    expect(b.every((t) => t.data.mvSince === W2 && t.data.mvAlone !== true)).toBe(true);
    expect([rollA.where, rollB.where]).toEqual(["away", "away"]);
    expect(madeA.length + madeB.length).toBe(2 * WORTH);
    expect(new Set([...madeA, ...madeB].map((t) => t.id)).size).toBe(2 * WORTH);
    expect([...madeA, ...madeB].filter((t) => t.where === "table" && t.data.path !== true && t.owner === "You" && moneySpotOf(t) === "pile").length).toBe(2 * WORTH);
    expect(off).toBe(0);
    expect(census()).toEqual({ rollsHis: 0, rollsBroken: 2, rollThings: 2 });
  });

  it("5. AN ANTE WHILE IT WAITS (B8804): the push takes one stack of the change that is still in his hand; no second roll is broken, no second change is made, the waiting roll stays the one roll there; when he begins, every piece is his hand's and the bet lies the pot's", () => {
    const { world, step, man, rolls, counts, census, now } = night(2);
    takeAway.push(registerHandSteps(DEALER, inTheBreak));
    const F = now();
    const A = F + 60;
    const W = F + 150;
    man("serve", F - 10, F + 230, [ROLL_ACTION]);
    const made = breakRoll(world.things, "You", F, clock);
    const roll = rolls.find((t) => moneySpotOf(t) === "gone")!;
    const other = rolls.find((t) => t !== roll)!;
    const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
    const stacksMade = world.things.made["stack.You"];
    let after = counts();
    let off = 0;
    const bad: string[] = [];
    let bet: Thing[] = [];
    for (let k = 0; k < 320; k++) {
      const stepped = now();
      if (stepped === A) {
        const before = counts();
        bet = pushToPot(world.things, "You", 1, A, clock);
        after = counts();
        expect(after).toEqual({ you: before.you - 1, pot: before.pot + 1 });
      }
      if (stepped === W) man(ROLL_ACTION, W, W + LEN, []);
      if (stepped === W + LEN) man("serve", W + LEN, W + LEN + 240, []);
      step();
      const tick = stepped + 1;
      const c = counts();
      if (c.you !== after.you || c.pot !== after.pot) off++;
      if (stepped < W) bad.push(...waitFaults(world, roll, lay, made, tick, F));
    }
    const pieces = [roll, ...made];
    console.log(`ROLLQUEUE 5 (CONSTRUCTED): break ${F}, an ante of 1 at +${A - F}, he begins +${W - F}; the bet took ${bet.map((t) => t.id).join(", ")} (of the change: ${bet.every((t) => made.includes(t))}); stacks made after the break ${Number(world.things.made["stack.You"]) - Number(stacksMade)}; the other roll's spot ${moneySpotOf(other)}; pieces alone ${pieces.filter((t) => t.data.mvAlone === true).length} of ${pieces.length}, with his action since ${[...new Set(pieces.map((t) => `+${Number(t.data.mvSince) - F}`))].join(", ")}; the bet's spot ${bet.map((t) => moneySpotOf(t)).join(", ")}, lying ${bet.every((t) => t.where === "table" && t.data.path !== true)}; ticks with counts off ${off}; faults while it waits ${bad.length}${bad.length ? `: ${bad.slice(0, 4).join("; ")}` : ""}; ${JSON.stringify(census())}`);
    expect(bet.length).toBe(1);
    expect(made.includes(bet[0]!)).toBe(true);
    expect(Number(world.things.made["stack.You"]) - Number(stacksMade)).toBe(0);
    expect(moneySpotOf(other)).toBe("pile");
    expect(bad).toEqual([]);
    expect(off).toBe(0);
    expect(pieces.every((t) => t.data.mvSince === W && t.data.mvAlone !== true)).toBe(true);
    expect([moneySpotOf(bet[0]!), bet[0]!.owner, bet[0]!.where, bet[0]!.data.path === true]).toEqual(["pot", null, "table", false]);
    expect(made.filter((t) => t.where === "table" && t.data.path !== true && t.owner === "You" && moneySpotOf(t) === "pile").length).toBe(WORTH - 1);
    expect(roll.where).toBe("away");
    expect(census()).toEqual({ rollsHis: 1, rollsBroken: 1, rollThings: 2 });
  });

  it("7. A LONG ACTION (the men's stood break, 400 ticks): no stack of the change is out in the world while it is not drawn; each lies in the world on the tick the drawing lands it", () => {
    for (const len of [LEN, 400]) {
      const { world, step, man, rolls, counts, now } = night();
      const grab = Math.round(0.3 * len);
      const swap = Math.round(0.55 * len);
      const release = Math.round(0.82 * len);
      const slow: StepsGiver = (move) => {
        if (move.action !== ROLL_ACTION) return null;
        const [touch, letGo] = move.kind === "roll_in" ? [move.actionSince + grab, move.actionSince + swap] : [move.actionSince + swap, move.actionSince + release];
        if (move.kind === "roll_in") return { touch, letGo, holdAt: (t) => { const u = Math.min(1, Math.max(0, (t - touch) / (letGo - touch))); return [move.from[0] + (HAND[0] - move.from[0]) * u, move.from[1] + (HAND[1] - move.from[1]) * u, move.from[2] + (HAND[2] - move.from[2]) * u]; } };
        return { touch, letGo, holdAt: (t) => { const u = Math.min(1, Math.max(0, (t - touch) / (letGo - touch))); return [HAND[0], HAND[1] + 0.006 * move.nth, HAND[2] + 0.06 * u]; } };
      };
      takeAway.push(registerHandSteps(DEALER, slow));
      const roll = rolls[0]!;
      const F = now();
      const since = F + 3;
      const made = breakRoll(world.things, "You", F, clock);
      const after = counts();
      let off = 0;
      let unseenOut = 0;
      let firstOut = -1;
      const lies = new Map<string, number>();
      const drawnLies = new Map<string, number>();
      for (let k = 0; k < len + 200; k++) {
        const stepped = now();
        if (stepped === since) man(ROLL_ACTION, since, since + len, []);
        if (stepped === since + len) man("idle", since + len, since + len + 600, []);
        step();
        const tick = stepped + 1;
        const c = counts();
        if (c.you !== after.you || c.pot !== after.pot) off++;
        for (const t of made) {
          const d = drawnOf(world, t, tick);
          // Out in the world (not in his hand) and not drawn, after the stamp is written.
          if (stepped > since && t.where !== "man" && d.hidden) unseenOut++;
          if (firstOut < 0 && t.where !== "man") firstOut = tick;
          if (!lies.has(t.id) && t.where === "table" && t.data.path !== true) lies.set(t.id, tick);
          if (!drawnLies.has(t.id) && (d.part === "world" || d.part === "landed") && !d.hidden) drawnLies.set(t.id, tick);
        }
      }
      const gaps = made.map((t) => Number(lies.get(t.id)) - Number(drawnLies.get(t.id)));
      console.log(`ROLLQUEUE 7 (CONSTRUCTED), his action ${len} ticks: the change's touch +${since + swap - F}, let go +${since + release - F}; stack-ticks out in the world and not drawn ${unseenOut}; lying in the world +${made.map((t) => Number(lies.get(t.id)) - F).join(", +")}; drawn lying +${made.map((t) => Number(drawnLies.get(t.id)) - F).join(", +")}; the roll ${roll.where}; ticks with counts off ${off}`);
      expect(unseenOut).toBe(0);
      expect(gaps.every((g) => Math.abs(g) <= 1)).toBe(true);
      expect(off).toBe(0);
      expect(roll.where).toBe("away");
      expect(made.filter((t) => t.where === "table" && t.data.path !== true && t.owner === "You" && moneySpotOf(t) === "pile").length).toBe(WORTH);
      void firstOut;
    }
  });

  it("8. SUPERSEDED, THEN HE DOES IT ANYWAY (B8804): the action left his queue and the pieces went alone; a 'break a roll' he begins later, in their flight or after they lie, takes none of them again: no second roll at the player's place, no second change, no piece drawn in his hand", () => {
    for (const late of [10, 200]) {
      const { world, step, man, rolls, counts, census, now } = night();
      let asked = 0;
      takeAway.push(registerHandSteps(DEALER, (move) => { asked++; return inTheBreak(move); }));
      const roll = rolls[0]!;
      const F = now();
      const X = F + 100;
      const B = X + late;
      man("serve", F - 10, X, [ROLL_ACTION]);
      const made = breakRoll(world.things, "You", F, clock);
      const pieces = [roll, ...made];
      const after = counts();
      const things = world.things.list.length;
      let off = 0;
      let rewritten = 0;
      let inHand = 0;
      let rollSeenAfterAway = 0;
      let longest = 0;
      let moreThings = 0;
      const was = new Map<string, Vec3>();
      const stamp = new Map<string, string>();
      const rest = new Map<string, Vec3>();
      let movedAfterRest = 0;
      for (let k = 0; k < 420; k++) {
        const stepped = now();
        // A new ante supersedes it: the action is no longer to come, he idles; then he begins one all the same.
        if (stepped === X) man("idle", X, B, []);
        if (stepped === B) man(ROLL_ACTION, B, B + LEN, []);
        if (stepped === B + LEN) man("idle", B + LEN, B + LEN + 600, []);
        step();
        const tick = stepped + 1;
        const c = counts();
        if (c.you !== after.you || c.pot !== after.pot) off++;
        if (world.things.list.length !== things) moreThings++;
        for (const t of pieces) {
          const d = drawnOf(world, t, tick);
          const key = `${t.data.mvSince}|${t.data.mvAlone}|${t.data.mvKnown}`;
          if (stepped > X && stamp.has(t.id) && stamp.get(t.id) !== key) rewritten++;
          if (stepped >= X) stamp.set(t.id, key);
          if (stepped > B && (d.part === "held" || d.part === "reach" || d.part === "hand")) inHand++;
          if (t === roll && stepped > B && roll.where === "away" && !d.hidden) rollSeenAfterAway++;
          const before = was.get(t.id);
          if (before && !d.hidden && stepped > X) longest = Math.max(longest, far(before, d.p));
          if (!d.hidden) was.set(t.id, d.p); else was.delete(t.id);
          if (t !== roll && t.where === "table" && t.data.path !== true) {
            const r = rest.get(t.id);
            if (!r) rest.set(t.id, [t.p[0], t.p[1], t.p[2]]);
            else if (far(r, t.p) > 0.003) movedAfterRest++;
          }
        }
      }
      console.log(`ROLLQUEUE 8 (CONSTRUCTED), he begins a 'break a roll' +${B - F} after the pieces went alone at +${X - F}: stamps rewritten ${rewritten}; giver asked ${asked}; piece-ticks drawn in his hand after it ${inHand}; ticks the gone roll is drawn ${rollSeenAfterAway}; longest step drawn ${(longest * 1000).toFixed(1)} mm; stacks moved after they lay ${movedAfterRest}; ticks with more things ${moreThings}; counts off ${off}; ${JSON.stringify(census())}`);
      expect(off).toBe(0);
      expect(rewritten).toBe(0);
      expect(asked).toBe(0);
      expect(inHand).toBe(0);
      expect(rollSeenAfterAway).toBe(0);
      expect(longest).toBeLessThanOrEqual(0.06);
      expect(movedAfterRest).toBe(0);
      expect(moreThings).toBe(0);
      expect(pieces.every((t) => t.data.mvAlone === true)).toBe(true);
      expect(made.filter((t) => t.where === "table" && t.data.path !== true && t.owner === "You" && moneySpotOf(t) === "pile").length).toBe(WORTH);
      expect(census()).toEqual({ rollsHis: 0, rollsBroken: 1, rollThings: 1 });
    }
  });

  it("6. THE ORDINARY CASES ARE AS THEY WERE: he begins within a puppet step (no wait is marked); he begins nothing and nothing is to come (alone within a puppet step)", () => {
    for (const begins of [true, false]) {
      const { world, step, man, rolls, now } = night();
      takeAway.push(registerHandSteps(DEALER, inTheBreak));
      const roll = rolls[0]!;
      const F = now();
      if (!begins) man("deal", F - 40, F + 400, []);
      const made = breakRoll(world.things, "You", F, clock);
      let queuedTicks = 0;
      let known = -1;
      for (let k = 0; k < 200; k++) {
        const stepped = now();
        if (begins && stepped === F + 3) man(ROLL_ACTION, F + 3, F + 3 + LEN, []);
        step();
        if ([roll, ...made].some((t) => t.data.mvQueued !== undefined)) queuedTicks++;
        if (known < 0 && typeof roll.data.mvKnown === "number") known = Number(roll.data.mvKnown);
      }
      console.log(`ROLLQUEUE 6 (CONSTRUCTED), he ${begins ? "begins +3" : "does not begin"}: stamps written +${known - F}, alone ${[roll, ...made].filter((t) => t.data.mvAlone === true).length} of ${1 + made.length}; ticks a piece is marked as waiting ${queuedTicks}; the roll ${roll.where}`);
      expect(queuedTicks).toBe(0);
      expect(known - F).toBeLessThanOrEqual(WAIT);
      expect([roll, ...made].every((t) => (t.data.mvAlone === true) === !begins)).toBe(true);
      expect(roll.where).toBe("away");
      expect(made.filter((t) => t.where === "table" && t.data.path !== true && t.owner === "You").length).toBe(WORTH);
    }
  });
});
