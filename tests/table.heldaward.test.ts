// A PIECE OF THE POT IN THE PLAYER'S HAND WHEN THE POT IS PAID (the lead's B9092, Dec 16, 2026: "Check whether a held
// pot award and stepPotWaits go through the same rescue, with an actual player grip and physical evidence at and after
// payout ... No new table patch before showing the failure"; B9073: "any place an involuntarily committed stack should
// be handed off with origin preserved").
//
// A MADE WORLD, SIMULATED TRACKED HANDS: the hand comes through the table's own input (index.ts reads `world.hands`:
// the wrist, and what the hands unit says it holds), as tests/table.rollbreak does. No hands unit, no mouse, no night:
// what the hands unit does with a piece the table took out of its grip is NOT measured here.
// The cases that say OPEN ask for what is right and are RED on this tip by intent. Nothing in src is changed.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND as PLAYER_HAND } from "../src/scenes/table/queries";
import { system } from "../src/scenes/table";
import { bringStacks, moneyOf, moneySpotOf, potOf, potTo, pushToPot, toppingUp, worthOf } from "../src/scenes/table/money";

const clock = clockNumbers(config);
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (p: readonly number[]) => `(${p.map((x) => (x * 1000).toFixed(0)).join(", ")})`;
const POT = 3;
const WINNER = "Vince" as const;

const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  let grip: Vec3 = [0, 0, 0];
  let holds: string | null = null;
  const step = () => {
    const o = PLAYER_HAND.gripOffset;
    const side: HandSide = "left";
    if (holds) world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: [0, 0, 0, 1] };
    world.hands[side].holds = holds;
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    tick++;
  };
  for (let i = 0; i < 30; i++) step();
  const counts = () => ({ you: worthOf(moneyOf(world.things, "You")), win: worthOf(moneyOf(world.things, WINNER)), pot: worthOf(potOf(world.things)) });
  return { world, step, counts, now: () => tick, hand: (g: Vec3 | null, id: string | null) => { if (g) grip = g; holds = id; }, gripNow: () => grip };
};
const lying = (t: Thing) => t.where === "table" && t.heldBy === null && t.data.path !== true;
/** Runs `ticks` ticks; of `t`: ticks not in his left hand, most from the grip, ticks the counts are not `want`. */
const run = (n: ReturnType<typeof night>, t: Thing, ticks: number, want: ReturnType<ReturnType<typeof night>["counts"]>) => {
  let notHeld = 0, most = 0, off = 0, firstOut = -1;
  const F = n.now();
  for (let k = 0; k < ticks; k++) {
    n.step();
    const c = n.counts();
    if (c.you !== want.you || c.win !== want.win || c.pot !== want.pot) off++;
    if (t.heldBy !== "left" || t.where !== "hand") { notHeld++; if (firstOut < 0) firstOut = n.now() - 1 - F; }
    most = Math.max(most, far(t.p, n.gripNow()));
  }
  return { notHeld, most, off, firstOut };
};
const homeOfWinner = (world: World): Vec3 => { const own = moneyOf(world.things, WINNER).filter((t) => t.kind === "stack" && lying(t)); return [own[0]!.p[0], own[0]!.p[1], own[0]!.p[2]]; };

describe("a piece of the pot in the player's hand when the pot is paid (B9092)", () => {
  it("A. CONTROL, no hand: a pot of 3 pushed to Vince: all 3 are his on the tick and lie in his piles", () => {
    const n = night();
    const before0 = n.counts();
    const took = pushToPot(n.world.things, "You", POT, n.now(), clock);
    for (let k = 0; k < 200; k++) n.step();
    expect(took.every(lying)).toBe(true);
    const before = n.counts();
    expect([before.you, before.pot]).toEqual([before0.you - POT, before0.pot + POT]);
    const sent = potTo(n.world.things, WINNER, POT, n.now(), clock);
    const on = n.counts();
    for (let k = 0; k < 300; k++) n.step();
    console.log(`HELDAWARD A: sent ${sent}; counts pot ${before.pot} to ${on.pot}, Vince ${before.win} to ${on.win}; at the end the three: ${took.map((t) => `${t.id} owner ${String(t.owner)} ${moneySpotOf(t)} lying ${lying(t)} at ${mm(t.p)}`).join("; ")}`);
    expect([sent, on.pot, on.win]).toEqual([POT, before.pot - POT, before.win + POT]);
    expect(took.every((t) => t.owner === WINNER && moneySpotOf(t) === "pile" && lying(t))).toBe(true);
    expect(n.counts()).toEqual(on);
  });

  it("B. OPEN, RED BY INTENT: his left hand holds the top stack of the pot, 250 mm up, when the pot is pushed to Vince: the stack is not taken out of his hand while he holds it (a handoff or his own let go first)", () => {
    const n = night();
    const took = pushToPot(n.world.things, "You", POT, n.now(), clock);
    for (let k = 0; k < 200; k++) n.step();
    const held = [...took].sort((a, b) => b.p[1] - a.p[1])[0]!;
    const s0: Vec3 = [held.p[0], held.p[1], held.p[2]];
    n.hand(s0, held.id);
    n.step();
    n.step();
    expect([held.heldBy, held.where, moneySpotOf(held), held.owner]).toEqual(["left", "hand", "pot", null]);
    for (let k = 1; k <= 25; k++) { n.hand([s0[0], s0[1] + 0.01 * k, s0[2]], held.id); n.step(); }
    const before = n.counts();
    const gripAt = n.gripNow();
    const sent = potTo(n.world.things, WINNER, POT, n.now(), clock);
    const on = n.counts();
    const onTick = { heldBy: held.heldBy, where: held.where, path: held.data.path === true, owner: held.owner, spot: moneySpotOf(held), kind: String(held.data.mvKind ?? "-") };
    const r = run(n, held, 300, on);
    const end = { heldBy: held.heldBy, where: held.where, owner: held.owner, spot: moneySpotOf(held), lying: lying(held), p: [...held.p] };
    console.log(`HELDAWARD B: the held stack ${held.id} at the grip ${mm(gripAt)}; potTo sent ${sent}; counts pot ${before.pot} to ${on.pot}, Vince ${before.win} to ${on.win}; ON THE TICK: held by ${String(onTick.heldBy)}, where ${onTick.where}, on a way ${onTick.path}, owner ${String(onTick.owner)}, spot ${onTick.spot}; in the 300 ticks after, the hand's input still naming it: ticks it is not in his hand ${r.notHeld} (first +${r.firstOut}), most from his grip ${(r.most * 1000).toFixed(0)} mm, ticks the counts are off ${r.off}; at the end held by ${String(end.heldBy)}, where ${end.where}, owner ${String(end.owner)}, spot ${end.spot}, lying ${end.lying} at ${mm(end.p)}; the hand's input says it holds ${String(n.world.hands.left.holds)}`);
    // The counts are the game's whatever the hand does.
    expect([sent, on.pot, on.win]).toEqual([POT, before.pot - POT, before.win + POT]);
    expect(r.off).toBe(0);
    // OPEN: what is right. It stays in the hand that holds it.
    expect.soft(r.notHeld, "ticks the stack he holds is not in his hand after the pot is pushed").toBe(0);
    expect.soft(r.most * 1000, "most the stack he holds is from his grip, mm").toBeLessThanOrEqual(1);
  });

  it("C. OPEN, RED BY INTENT: a payment still in the air to the heap when the pot is pushed (potLand) and caught by his hand in the air: after his let go it comes to its owner's pile", () => {
    const n = night();
    const home = homeOfWinner(n.world);
    const took = pushToPot(n.world.things, "You", POT, n.now(), clock);
    let fly: Thing | undefined;
    let waited = 0;
    for (; waited < 120 && !fly; waited++) { n.step(); fly = took.find((t) => t.data.path === true && t.where === "air"); }
    expect(fly, "one of the push in the air").toBeTruthy();
    const before = n.counts();
    const sent = potTo(n.world.things, WINNER, POT, n.now(), clock);
    const on = n.counts();
    const t = fly!;
    const marked = { potLand: t.data.potLand === true, owner: t.owner, spot: moneySpotOf(t) };
    // He catches it where it is on the next tick and holds it there 120 ticks.
    const at: Vec3 = [t.p[0], t.p[1], t.p[2]];
    n.hand(at, t.id);
    n.step();
    n.step();
    const caught = { heldBy: t.heldBy, where: t.where, potLand: t.data.potLand === true, wait: typeof t.data.potWait === "string" };
    const r = run(n, t, 120, on);
    // He lets it go: 300 ticks on.
    n.hand(null, null);
    for (let k = 0; k < 300; k++) n.step();
    const end = { owner: t.owner, spot: moneySpotOf(t), lying: lying(t), p: [...t.p], potLand: t.data.potLand === true, wait: typeof t.data.potWait === "string" };
    const nearest = (seat: "You" | typeof WINNER) => Math.min(...moneyOf(n.world.things, seat).filter((g) => g !== t && g.kind === "stack" && lying(g)).map((g) => Math.hypot(end.p[0]! - g.p[0], end.p[2]! - g.p[2])));
    const fromHome = nearest(WINNER);
    const fromYours = nearest("You");
    void home;
    console.log(`HELDAWARD C: in the air +${waited}: ${t.id}; potTo sent ${sent}; counts pot ${before.pot} to ${on.pot}, Vince ${before.win} to ${on.win}; marked potLand ${marked.potLand}, owner ${String(marked.owner)}, spot ${marked.spot}; caught: held by ${String(caught.heldBy)}, where ${caught.where}, potLand ${caught.potLand}, waits ${caught.wait}; held 120 ticks: not in his hand ${r.notHeld}, most from the grip ${(r.most * 1000).toFixed(0)} mm, counts off ${r.off}; 300 ticks after his let go: owner ${String(end.owner)}, spot ${end.spot}, lying ${end.lying} at ${mm(end.p)}, ${(fromHome * 1000).toFixed(0)} mm in the flat from the nearest lying stack of Vince's and ${(fromYours * 1000).toFixed(0)} mm from the nearest of the player's own; potLand ${end.potLand}, waits ${end.wait}; counts ${JSON.stringify(n.counts())}`);
    expect([sent, on.pot, on.win]).toEqual([POT, before.pot - POT, before.win + POT]);
    expect(r.off).toBe(0);
    expect(n.counts()).toEqual(on);
    expect(r.notHeld).toBe(0);
    // OPEN: what is right. A stack that is Vince's by count lies with Vince's.
    expect.soft(end.lying, "it lies at the end").toBe(true);
    expect.soft(fromHome * 1000, "mm in the flat from the nearest lying stack of its owner's (a pile's pitch is under 120)").toBeLessThanOrEqual(120);
  });

  it("D. MEASURED: a stack of Vince's call that waits for his top up (potWait), caught by the player's hand in the air: it is the pot's by count in his hand and after; the next push of the pot takes it from where he let it go", () => {
    const n = night();
    const brought = bringStacks(n.world.things, WINNER, WINNER, 5, n.now(), clock, { seat: WINNER, kind: "top_up" });
    n.step();
    const before = n.counts();
    const up = toppingUp(n.world.things, WINNER, n.now());
    const took = pushToPot(n.world.things, WINNER, 2, n.now(), clock, { seat: WINNER, kind: "call" });
    const on = n.counts();
    const waits = took.filter((t) => typeof t.data.potWait === "string");
    let fly: Thing | undefined;
    let waited = 0;
    for (; waited < 400 && !fly; waited++) { n.step(); fly = waits.find((t) => t.data.path === true && t.where === "air"); }
    expect(fly, "one that waits, in the air").toBeTruthy();
    const t = fly!;
    const at: Vec3 = [t.p[0], t.p[1], t.p[2]];
    n.hand(at, t.id);
    n.step();
    n.step();
    const caught = { heldBy: t.heldBy, where: t.where, wait: typeof t.data.potWait === "string", owner: t.owner, spot: moneySpotOf(t) };
    const r = run(n, t, 120, on);
    const inHand = { wait: typeof t.data.potWait === "string", owner: t.owner, spot: moneySpotOf(t) };
    // He carries it over the felt before his own seat and lets it go.
    n.hand([0, at[1], 0.3], t.id);
    n.step();
    n.hand(null, null);
    for (let k = 0; k < 400; k++) n.step();
    const let1 = { owner: t.owner, spot: moneySpotOf(t), lying: lying(t), p: [...t.p], wait: typeof t.data.potWait === "string" };
    const mid = n.counts();
    const others = waits.filter((g) => g !== t).map((g) => `${g.id} ${moneySpotOf(g)} lying ${lying(g)} at ${mm(g.p)}`);
    // The pot is pushed to Vince.
    const sent = potTo(n.world.things, WINNER, mid.pot, n.now(), clock);
    const paid = n.counts();
    for (let k = 0; k < 400; k++) n.step();
    const end = { owner: t.owner, spot: moneySpotOf(t), lying: lying(t), p: [...t.p] };
    console.log(`HELDAWARD D: top up of 5 brought (${brought.length}), topping up ${up}; a call of 2 took ${took.map((g) => g.id).join(", ")}, waiting ${waits.length}; counts Vince ${before.win} to ${on.win}, pot ${before.pot} to ${on.pot}; in the air +${waited}: ${t.id}; caught: held by ${String(caught.heldBy)}, where ${caught.where}, waits ${caught.wait}, owner ${String(caught.owner)}, spot ${caught.spot}; held 120 ticks: not in his hand ${r.notHeld}, counts off ${r.off}, then waits ${inHand.wait}, owner ${String(inHand.owner)}, spot ${inHand.spot}; 400 ticks after his let go: owner ${String(let1.owner)}, spot ${let1.spot}, lying ${let1.lying} at ${mm(let1.p)}, waits ${let1.wait}; counts ${JSON.stringify(mid)}; the other of the call: ${others.join("; ")}; the pot pushed to Vince sent ${sent}: counts ${JSON.stringify(paid)}; at the end owner ${String(end.owner)}, spot ${end.spot}, lying ${end.lying} at ${mm(end.p)}`);
    expect([on.win, on.pot]).toEqual([before.win - 2, before.pot + 2]);
    expect(r.off).toBe(0);
    expect(mid).toEqual(on);
    expect(r.notHeld).toBe(0);
    expect([paid.pot, paid.win]).toEqual([0, on.win + on.pot]);
    expect(n.counts()).toEqual(paid);
    expect([end.owner, end.spot, end.lying]).toEqual([WINNER, "pile", true]);
  });
});
