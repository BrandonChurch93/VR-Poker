// A PRICE THAT NEEDS THE CHANGE OF A ROLL IS NOT AIMED WHILE THAT CHANGE IS ON ITS WAY (owed.ts, CHANGE_HOLD).
// The lead's B8837, 9:57 AM MT Dec 16, 2026: "hold a new price's aim while the change that covers that price is
// physically on its way. Only if it would spend arriving change, only until the pieces land or a bounded
// cancellation, preserving other spends, stop/refund, ordinary queue, caps, all amounts and order."
// The shop's builder, 9:54 (MEASURED by him, seed 93): an extinguisher out of a broken roll taken in three touches
// (1, 2, 1 stacks at 3217, 3517, 3817).
//
// CONSTRUCTED, the table's part only: the table's own system on an empty night; the player is left `loose` stacks
// and one roll at his place; on one tick the roll is broken (the table's own breakRoll) and the game's
// `money_spent` to the house is said. The dealer is written by hand AS THE MEN'S BUILDER STATES HIS ORDER (9:47):
// "break a roll" (52 ticks) on the puppet step after the break, then "take the money" (300 ticks) whenever he is
// free and a row of his has an aim. MADE-UP givers. No shop, no man's arm, no game is run here.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { GameEvent, ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { ROLL_ACTION, forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { breakRoll, moneyOf, worthOf } from "../src/scenes/table/money";
import { CHANGE_HOLD, owedStacksOf } from "../src/scenes/table/owed";

const clock = clockNumbers(config);
const DEALER = config.game.dealer as ManName;
const VALUE = config.game.stackValue;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const HOLD0 = CHANGE_HOLD.mostSeconds;
const HAND: Vec3 = [0.1, 0.9, -0.45];
const BREAK_LEN = 52;
const TAKE_LEN = 300;
const giver: StepsGiver = (m) => {
  if (m.action === ROLL_ACTION && m.kind === "roll_in") {
    const touch = m.actionSince + 19;
    const letGo = m.actionSince + 32;
    return { touch, letGo, holdAt: (t) => { const u = Math.min(1, Math.max(0, (t - touch) / (letGo - touch))); return [m.from[0] + (HAND[0] - m.from[0]) * u, m.from[1] + (HAND[1] - m.from[1]) * u, m.from[2] + (HAND[2] - m.from[2]) * u] as Vec3; } };
  }
  if (m.action === ROLL_ACTION && m.kind === "change_out" && m.fromHand === true) {
    const touch = m.actionSince + 32;
    const letGo = m.actionSince + 46;
    return { touch, letGo, holdAt: (t) => { const u = Math.min(1, Math.max(0, (t - touch) / (letGo - touch))); return [HAND[0], HAND[1] + 0.006 * m.nth, HAND[2] + 0.06 * u] as Vec3; } };
  }
  if ((m.kind === "fine" || m.kind === "purchase") && m.action === "take the money") {
    const top = m.top ?? m.from;
    const touch = m.actionSince + 21;
    return { touch, letGo: m.actionSince + 42, holdAt: (t) => { const u = Math.min(1, Math.max(0, (t - touch) / 21)); return [top[0] + (m.to[0] - top[0]) * 0.5 * u, top[1] + 0.01 + 0.04 * u, top[2] + (m.to[2] - top[2]) * 0.5 * u] as Vec3; } };
  }
  return null;
};
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
  CHANGE_HOLD.mostSeconds = HOLD0;
});

/** A night with `loose` stacks left to the player and his roll at his place; the dealer as the men's builder states his order. */
const night = (loose: number, opts: { breaks?: boolean } = {}) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  let free = 0;
  let toBreak = 0;
  const takes: { tick: number; stacks: number; what: string }[] = [];
  const aims: number[] = [];
  const idle = () => { (world.men as Record<string, unknown>)[DEALER] = { action: "idle", variant: 0, actionSince: tick, actionUntil: tick + 100000, args: [], queue: [], inbox: [], awaits: [] }; };
  const act = (action: string, len: number) => {
    (world.men as Record<string, unknown>)[DEALER] = { action, variant: 0, actionSince: tick, actionUntil: tick + len, args: [], queue: [], inbox: [], awaits: [] };
    free = tick + len;
  };
  const step = () => {
    // The dealer: his "break a roll" first, then a take whenever he is free and a row of his has an aim.
    if (tick >= free) {
      if (toBreak > 0 && opts.breaks !== false) { toBreak--; act(ROLL_ACTION, BREAK_LEN); }
      else if ((world.things.owed ?? []).some((r) => r.hand === DEALER && r.stacks > 0 && r.aim)) act("take the money", TAKE_LEN);
      else if ((world.men as Record<string, { action: string }>)[DEALER]?.action !== "idle") idle();
    }
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    world.game.happenings.length = 0;
    tick++;
    for (const k of world.things.owedTakes ?? []) if (k.tick === tick - 1 || k.tick === tick) { if (!takes.some((x) => x.tick === k.tick && x.what === `${k.n}`)) takes.push({ tick: k.tick, stacks: k.things.length, what: `${k.n}` }); }
    const aimed = (world.things.owed ?? []).find((r) => r.kind === "purchase" && r.aim);
    if (aimed && aims.length === 0) aims.push(tick - 1);
  };
  idle();
  for (let i = 0; i < 30; i++) step();
  takeAway.push(registerHandSteps(DEALER, giver));
  const stacks = moneyOf(world.things, "You").filter((t) => t.kind === "stack");
  for (const t of stacks.slice(loose)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const say = (e: Record<string, unknown>) => world.game.happenings.push({ tick, ...e } as unknown as GameEvent);
  /** The game's tick of a spend that breaks his roll: the roll is broken and the spend is said. */
  const buy = (price: number, what: string, to: string = "house") => {
    const made = breakRoll(world.things, "You", tick, clock);
    toBreak++;
    say({ kind: "money_spent", to, stacks: price, dollars: price * VALUE, what });
    return made;
  };
  const felt = () => world.things.list.filter((t: Thing) => t && t.kind === "stack" && t.owner === "You" && t.data.spot === "pile").length;
  const run = (ticks: number) => { for (let k = 0; k < ticks; k++) step(); };
  return { world, step, say, buy, felt, run, takes, aims, now: () => tick, worth: () => worthOf(moneyOf(world.things, "You")) };
};

describe("a price that needs a roll's change is not aimed while the change is on its way (owed.ts, CHANGE_HOLD; B8837)", () => {
  it("1. WITH AND WITHOUT THE HOLD: 1 loose stack, a price of 4 breaks the roll: the touches, the tick the price is whole, the same stacks left", () => {
    const out: string[] = [];
    const got: { touches: number; done: number; felt: number }[] = [];
    for (const hold of [0, HOLD0]) {
      CHANGE_HOLD.mostSeconds = hold;
      const { world, buy, felt, run, takes, aims, now } = night(1);
      const F = now();
      buy(4, "extinguisher");
      let done = -1;
      for (let k = 0; k < 1500; k++) {
        run(1);
        if (done < 0 && now() > F + 2 && owedStacksOf(world.things) === 0) done = now() - 1;
      }
      const line = `the hold ${hold > 0 ? `${hold} s` : "OFF (as it was)"}: first aim +${(aims[0] ?? NaN) - F}; touches ${takes.length} [${takes.map((t) => `${t.stacks} at +${t.tick - F}`).join(", ")}]; the price whole +${done - F}; his stacks on the felt ${felt()} of ${1 + WORTH - 4}; still owed ${owedStacksOf(world.things)}`;
      out.push(line);
      got.push({ touches: takes.length, done: done - F, felt: felt() });
      expect(owedStacksOf(world.things)).toBe(0);
      expect(felt()).toBe(1 + WORTH - 4);
      expect(takes.reduce((sum, t) => sum + t.stacks, 0)).toBe(4);
    }
    for (const line of out) console.log(`PRICEHOLD 1 (CONSTRUCTED), ${line}`);
    expect(got[1]!.touches).toBeLessThanOrEqual(got[0]!.touches);
    expect(got[1]!.done).toBeLessThanOrEqual(got[0]!.done);
  });

  it("2. A PRICE THE LYING STACKS COVER IS AIMED AT ONCE, change on its way or not (other spends are as they were)", () => {
    const { world, buy, felt, run, takes, aims, now } = night(5);
    const F = now();
    buy(2, "camera");
    run(700);
    console.log(`PRICEHOLD 2 (CONSTRUCTED): 5 loose, a price of 2 while a roll's change is on its way: first aim +${(aims[0] ?? NaN) - F}; touches [${takes.map((t) => `${t.stacks} at +${t.tick - F}`).join(", ")}]; his stacks on the felt ${felt()} of ${5 + WORTH - 2}`);
    expect((aims[0] ?? NaN) - F).toBeLessThanOrEqual(1);
    expect(owedStacksOf(world.things)).toBe(0);
    expect(felt()).toBe(5 + WORTH - 2);
  });

  it("3. BOUNDED: change that never lies (his 'break a roll' never comes and its way is kept from beginning) holds the aim no longer than the bound; then the price is aimed at what lies", () => {
    const { world, buy, run, aims, now } = night(1, { breaks: false });
    const F = now();
    const made = buy(4, "extinguisher");
    let lying = 0;
    for (let k = 0; k < HOLD0 * clock.tickHz + 120; k++) {
      // Made up: the change is kept on its way (in his hand) for ever.
      for (const t of made) if (t.data.path === true) t.data.pathT0 = now() + 50;
      run(1);
      lying = made.filter((t) => t.where === "table" && t.data.path !== true).length;
    }
    console.log(`PRICEHOLD 3 (CONSTRUCTED): the change kept from lying (${lying} of ${made.length} lie); the bound ${HOLD0} s = ${HOLD0 * clock.tickHz} ticks; first aim +${(aims[0] ?? NaN) - F}; still owed ${owedStacksOf(world.things)}`);
    expect(lying).toBe(0);
    expect((aims[0] ?? NaN) - F).toBeGreaterThanOrEqual(HOLD0 * clock.tickHz);
    expect((aims[0] ?? NaN) - F).toBeLessThanOrEqual(HOLD0 * clock.tickHz + 2);
  });

  it("4. A FINE IS NOT HELD; A PRICE GIVEN BACK WHILE IT IS HELD LEAVES NO DEBT AND NO TAKE", () => {
    {
      const { world, buy, run, now } = night(1);
      const F = now();
      buy(1, "fine", DEALER);
      run(2);
      const aim = (world.things.owed ?? [])[0]?.aim ?? null;
      console.log(`PRICEHOLD 4a (CONSTRUCTED): a fine of 1 with change on its way: aimed +${now() - F - 1}: ${aim ? aim.thing : "no"}`);
      expect(aim).not.toBeNull();
    }
    {
      const { world, buy, say, felt, run, takes, aims, now } = night(1);
      const F = now();
      buy(4, "extinguisher");
      run(20);
      expect(aims.length).toBe(0);
      say({ kind: "player_left", dollars: (1 + WORTH) * VALUE, midHand: false, givenBack: 4 * VALUE });
      run(900);
      console.log(`PRICEHOLD 4b (CONSTRUCTED): given back +20 while held: aims ${aims.length}; touches ${takes.length}; still owed ${owedStacksOf(world.things)}; his stacks on the felt ${felt()} of ${1 + WORTH}; left at +${now() - F}`);
      expect(takes.length).toBe(0);
      expect(owedStacksOf(world.things)).toBe(0);
      expect(felt()).toBe(1 + WORTH);
    }
  });
});
