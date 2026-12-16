// A PUSH OF THE PLAYER'S DOES NOT TAKE THE STACK HE HOLDS WHILE ANOTHER OF HIS CAN PAY (the lead's B9045, Dec 16,
// 2026: "investigate push stealing the player's held cash ... minimal fix: prefer freely payable nonheld stack, keep
// pot total and game/physical equality for all variants"; B8259: "don't steal held cash").
//
// A MADE WORLD, SIMULATED TRACKED HANDS: the hand comes through the table's own input (index.ts reads `world.hands`:
// the wrist, and what the hands unit says it holds), as tests/table.rollbreak does. No mouse and no night here.
// The push is money.ts `pushToPot` alone, the part of a bet that is not taken where it lies past his line
// (`takeWhereItLies`, not read and not changed here).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND as PLAYER_HAND } from "../src/scenes/table/queries";
import { system } from "../src/scenes/table";
import { breakRoll, moneyOf, moneySpotOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";

const clock = clockNumbers(config);
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const setHand = (world: World, side: HandSide, grip: readonly number[], holds: string | null) => {
  const o = PLAYER_HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0]! - o[0], grip[1]! - o[1], grip[2]! - o[2]], q: [0, 0, 0, 1] };
  world.hands[side].holds = holds;
};

/** A night with `lying` stacks of his lying in his piles beside the one his left hand holds, `rolls` rolls; the hand carries its stack up `LIFT` ticks, 10 mm a tick. */
const LIFT = 25;
const night = (lying: number, rolls: number) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  let grip: Vec3 = [0, 0, 0];
  let holds: string | null = null;
  const step = () => {
    if (holds) setHand(world, "left", grip, holds);
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    tick++;
  };
  for (let i = 0; i < 30; i++) step();
  const mine = moneyOf(world.things, "You").filter((t) => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1]);
  const held = mine[0]!;
  const lie = mine.slice(1, 1 + lying);
  for (const t of mine.slice(1 + lying)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  for (const t of moneyOf(world.things, "You").filter((t) => t.kind === "roll").slice(rolls)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  // Through the table's input: his left hand takes the top stack where it lies and carries it up.
  const s0: Vec3 = [held.p[0], held.p[1], held.p[2]];
  grip = s0;
  holds = held.id;
  step();
  step();
  expect([held.heldBy, held.where]).toEqual(["left", "hand"]);
  for (let k = 1; k <= LIFT; k++) { grip = [s0[0], s0[1] + 0.01 * k, s0[2]]; step(); }
  const counts = () => ({ you: worthOf(moneyOf(world.things, "You")), pot: worthOf(potOf(world.things)) });
  return { world, step, held, lie, counts, now: () => tick, gripNow: () => grip };
};

/** After a push on tick `F` of `bet` stacks: `ticks` more ticks with the hand still holding; what became of the held stack and of the counts. */
const after = (n: ReturnType<typeof night>, bet: number, ticks = 150) => {
  const { world, step, held, counts, now, gripNow } = n;
  const before = counts();
  const heldAt: Vec3 = [held.p[0], held.p[1], held.p[2]];
  const F = now();
  const took = pushToPot(world.things, "You", bet, F, clock);
  const onPush = counts();
  let off = 0, notHeld = 0, notHis = 0, moved = 0, most = 0;
  for (let k = 0; k < ticks; k++) {
    step();
    const c = counts();
    if (c.you !== onPush.you || c.pot !== onPush.pot) off++;
    if (held.heldBy !== "left" || held.where !== "hand") notHeld++;
    if (held.owner !== "You" || moneySpotOf(held) !== "pile") notHis++;
    const d = far(held.p, gripNow());
    most = Math.max(most, d);
    if (d > 0.001) moved++;
  }
  const lies = world.things.list.filter((t) => t && t.kind === "stack" && moneySpotOf(t) === "pot" && t.where === "table" && t.data.path !== true).length;
  return { F, took, before, onPush, end: counts(), off, notHeld, notHis, moved, most, heldAt, heldTaken: took.includes(held), potLies: lies };
};
const say = (name: string, n: ReturnType<typeof night>, r: ReturnType<typeof after>, bet: number) =>
  console.log(`HELDPUSH ${name}: a push of ${bet}; took ${r.took.map((t: Thing) => t.id).join(", ")}; THE HELD STACK ${n.held.id} TAKEN ${r.heldTaken}; counts you ${r.before.you} to ${r.onPush.you}, pot ${r.before.pot} to ${r.onPush.pot}, at the end you ${r.end.you} pot ${r.end.pot}, ticks off ${r.off}; of 150 ticks after: not in his hand ${r.notHeld}, not his ${r.notHis}, over 1 mm from his grip ${r.moved} (the most ${(r.most * 1000).toFixed(1)} mm); pot stacks lying at the end ${r.potLies}; the held stack at the end: held by ${String(n.held.heldBy)}, where ${n.held.where}, owner ${String(n.held.owner)}, spot ${moneySpotOf(n.held)}`);

describe("a push of the player's and the stack in his hand (B9045)", () => {
  it("A. CONTROL, two of his lie beside the one he holds, a push of 1: a lying one goes; the held one stays his, in his hand", () => {
    const n = night(2, 0);
    const r = after(n, 1);
    say("A", n, r, 1);
    expect(r.heldTaken).toBe(false);
    expect(r.took.map((t) => t.id)).toEqual([n.lie[0]!.id]);
    expect([r.onPush.you, r.onPush.pot]).toEqual([r.before.you - 1, r.before.pot + 1]);
    expect([r.off, r.notHeld, r.notHis, r.moved]).toEqual([0, 0, 0, 0]);
    expect(r.potLies).toBe(r.end.pot);
  });

  for (const lying of [0, 1]) {
    it(`B${lying}. ${lying} of his lie, the change of a roll of his is on its way out of the dealer's hand, a push of ${lying + 1}: ${lying ? "the lying one and " : ""}one of the change goes; the held one stays his, in his hand`, () => {
      const n = night(lying, 1);
      const made = breakRoll(n.world.things, "You", n.now(), clock);
      n.step();
      n.step();
      const r = after(n, lying + 1);
      say(`B${lying}`, n, r, lying + 1);
      expect(made.length).toBeGreaterThan(1);
      expect(r.heldTaken).toBe(false);
      expect(r.took.filter((t) => made.includes(t)).length).toBe(1);
      expect(r.took.filter((t) => n.lie.includes(t)).length).toBe(lying);
      expect([r.onPush.you, r.onPush.pot]).toEqual([r.before.you - lying - 1, r.before.pot + lying + 1]);
      expect([r.off, r.notHeld, r.notHis, r.moved]).toEqual([0, 0, 0, 0]);
      expect(r.potLies).toBe(r.end.pot);
    });
  }

  it("D. With no other way to pay, an all-in takes his last held stack exactly once", () => {
    const n = night(0, 0);
    const r = after(n, 1);
    say("D", n, r, 1);
    expect(r.heldTaken).toBe(true);
    expect(r.took).toEqual([n.held]);
    expect([r.onPush.you, r.onPush.pot]).toEqual([r.before.you - 1, r.before.pot + 1]);
    expect(r.off).toBe(0);
    expect(n.held.heldBy).toBeNull();
    expect(moneySpotOf(n.held)).toBe("pot");
    expect(r.potLies).toBe(r.end.pot);
  });
});
