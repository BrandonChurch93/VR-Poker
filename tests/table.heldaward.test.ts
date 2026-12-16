// A PIECE OF THE POT IN THE PLAYER'S HAND WHEN THE POT IS PAID (the lead's B9092, Dec 16, 2026: "Check whether a held
// pot award and stepPotWaits go through the same rescue, with an actual player grip and physical evidence at and after
// payout ... No new table patch before showing the failure"; B9073: "any place an involuntarily committed stack should
// be handed off with origin preserved").
//
// A MADE WORLD, SIMULATED TRACKED HANDS: the hand comes through the table's own input (index.ts reads `world.hands`:
// the wrist, and what the hands unit says it holds), as tests/table.rollbreak does. No hands unit, no mouse, no night:
// what the hands unit does with a piece the table took out of its grip is NOT measured here.
// Cases B and C were red before the change of money.ts that comes with this file (the lead's B9112): the numbers of
// before are in money.ts at `potTo` and `stepPotWaits`. E to J are of the same change. What a real hand does (the
// hands unit, the mouse, a headset) is in none of them.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND as PLAYER_HAND } from "../src/scenes/table/queries";
import { system } from "../src/scenes/table";
import { bringStacks, moneyOf, moneySpotOf, potOf, potTo, pushToPot, toPot, toppingUp, worthOf } from "../src/scenes/table/money";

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

  it("B. his left hand holds the top stack of the pot, 250 mm up, when the pot is pushed to Vince: the stack is not taken out of his hand while he holds it (a handoff or his own let go first)", () => {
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
    // It stays in the hand that holds it.
    expect.soft(r.notHeld, "ticks the stack he holds is not in his hand after the pot is pushed").toBe(0);
    expect.soft(r.most * 1000, "most the stack he holds is from his grip, mm").toBeLessThanOrEqual(1);
  });

  it("C. a payment still in the air to the heap when the pot is pushed (potLand) and caught by his hand in the air: after his let go it comes to its owner's pile", () => {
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
    // A stack that is Vince's by count lies with Vince's.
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
  /** The state of B: the pot of 3 lies, his left hand has its top stack 250 mm up, the pot is pushed to Vince. */
  const heldAtAward = () => {
    const n = night();
    const took = pushToPot(n.world.things, "You", POT, n.now(), clock);
    for (let k = 0; k < 200; k++) n.step();
    const held = [...took].sort((a, b) => b.p[1] - a.p[1])[0]!;
    const s0: Vec3 = [held.p[0], held.p[1], held.p[2]];
    n.hand(s0, held.id);
    n.step();
    n.step();
    for (let k = 1; k <= 25; k++) { n.hand([s0[0], s0[1] + 0.01 * k, s0[2]], held.id); n.step(); }
    const before = n.counts();
    const sent = potTo(n.world.things, WINNER, POT, n.now(), clock);
    const on = n.counts();
    expect([sent, on.pot, on.win]).toEqual([POT, before.pot - POT, before.win + POT]);
    expect([held.heldBy, held.where, held.owner, moneySpotOf(held)]).toEqual(["left", "hand", WINNER, "pile"]);
    return { n, held, on, took };
  };
  /** His hand carries what it holds to `to` in `ticks` ticks and is still 6 more. */
  const carryTo = (n: ReturnType<typeof night>, id: string, to: Vec3, ticks: number) => {
    const from = n.gripNow();
    for (let k = 1; k <= ticks; k++) { n.hand([from[0] + (to[0] - from[0]) * k / ticks, from[1] + (to[1] - from[1]) * k / ticks, from[2] + (to[2] - from[2]) * k / ticks], id); n.step(); }
    for (let k = 0; k < 6; k++) n.step();
  };
  const nearestOf = (n: ReturnType<typeof night>, t: Thing, seat: "You" | typeof WINNER) => Math.min(...moneyOf(n.world.things, seat).filter((g) => g !== t && g.kind === "stack" && lying(g)).map((g) => Math.hypot(t.p[0] - g.p[0], t.p[2] - g.p[2])));
  /** Runs to the end after his let go: ticks the counts are off, ticks it is the player's or the pot's by count, the tick it first lies, the tick it is sent on. */
  const after = (n: ReturnType<typeof night>, t: Thing, ticks: number, want: ReturnType<ReturnType<typeof night>["counts"]>) => {
    let off = 0, notHis = 0, lies = -1, goes = -1;
    const F = n.now();
    for (let k = 0; k < ticks; k++) {
      n.step();
      const c = n.counts();
      if (c.you !== want.you || c.win !== want.win || c.pot !== want.pot) off++;
      if (t.owner !== WINNER || moneySpotOf(t) !== "pile") notHis++;
      if (lies < 0 && lying(t)) lies = n.now() - 1 - F;
      if (lies >= 0 && goes < 0 && t.data.path === true) goes = n.now() - 1 - F;
    }
    return { off, notHis, lies, goes };
  };

  it("E. he lets the held stack go over the line, over the heap: it is Vince's by count on every tick (no bet of the player's, no piece of the pot), it comes to rest and goes on from there to Vince's pile; nothing waits after", () => {
    const { n, held, on } = heldAtAward();
    const r0 = run(n, held, 60, on);
    const at = n.gripNow();
    n.hand(null, null);
    const r = after(n, held, 500, on);
    const fromHome = nearestOf(n, held, WINNER);
    console.log(`HELDAWARD E: ${held.id} let go at ${mm(at)} after 60 ticks in the hand (not in his hand ${r0.notHeld}); lies +${r.lies}, sent on +${r.goes}; ticks counts off ${r.off}, ticks not Vince's by count ${r.notHis}; at the end lying ${lying(held)} at ${mm(held.p)}, ${(fromHome * 1000).toFixed(0)} mm in the flat from the nearest of Vince's; waits ${typeof held.data.potWait === "string"}, potLand ${held.data.potLand === true}, potHeld ${held.data.potHeld === true}, potGoes ${typeof held.data.potGoes}`);
    expect(r0.notHeld).toBe(0);
    expect([r0.off, r.off, r.notHis]).toEqual([0, 0, 0]);
    expect(r.lies).toBeGreaterThanOrEqual(0);
    expect(r.goes).toBeGreaterThan(r.lies - 1);
    expect(lying(held)).toBe(true);
    expect(fromHome * 1000).toBeLessThanOrEqual(120);
    expect([held.data.potWait, held.data.potLand, held.data.potHeld, held.data.potGoes, held.data.potThen]).toEqual([undefined, undefined, undefined, undefined, undefined]);
    expect(n.counts()).toEqual(on);
  });

  it("F. a payment of the pot on its way to Vince, taken out of the air by his hand: Vince's by count in the hand; after his let go over his own side it comes to rest and goes on to Vince's pile", () => {
    const n = night();
    const took = pushToPot(n.world.things, "You", POT, n.now(), clock);
    for (let k = 0; k < 200; k++) n.step();
    const before = n.counts();
    const sent = potTo(n.world.things, WINNER, POT, n.now(), clock);
    const on = n.counts();
    let fly: Thing | undefined;
    let waited = 0;
    for (; waited < 200 && !fly; waited++) { n.step(); fly = took.find((t) => t.data.path === true && t.where === "air"); }
    expect(fly, "one of the payment in the air").toBeTruthy();
    const t = fly!;
    n.hand([t.p[0], t.p[1], t.p[2]], t.id);
    n.step();
    n.step();
    const caught = { heldBy: t.heldBy, where: t.where, owner: t.owner, potLand: t.data.potLand === true, potHeld: t.data.potHeld === true };
    const r0 = run(n, t, 60, on);
    carryTo(n, t.id, [0.1, 0.85, 0.3], 20);
    n.hand(null, null);
    const r = after(n, t, 500, on);
    const fromHome = nearestOf(n, t, WINNER);
    console.log(`HELDAWARD F: potTo sent ${sent}; ${t.id} in the air +${waited}, caught: held by ${String(caught.heldBy)}, where ${caught.where}, owner ${String(caught.owner)}, potLand ${caught.potLand}, potHeld ${caught.potHeld}; 60 ticks in the hand: not in his hand ${r0.notHeld}, counts off ${r0.off}; let go at ${mm(n.gripNow())}: lies +${r.lies}, sent on +${r.goes}; counts off ${r.off}, not Vince's ${r.notHis}; at the end lying ${lying(t)} at ${mm(t.p)}, ${(fromHome * 1000).toFixed(0)} mm from the nearest of Vince's, ${(nearestOf(n, t, "You") * 1000).toFixed(0)} mm from the nearest of the player's; the other two: ${took.filter((g) => g !== t).map((g) => `${g.id} ${String(g.owner)} lying ${lying(g)} potGoes ${typeof g.data.potGoes} potThen ${typeof g.data.potThen}`).join("; ")}`);
    expect([sent, on.pot, on.win]).toEqual([POT, before.pot - POT, before.win + POT]);
    expect([caught.heldBy, caught.where, caught.owner, caught.potLand, caught.potHeld]).toEqual(["left", "hand", WINNER, true, true]);
    expect([r0.notHeld, r0.off, r.off, r.notHis]).toEqual([0, 0, 0, 0]);
    expect(lying(t)).toBe(true);
    expect(fromHome * 1000).toBeLessThanOrEqual(120);
    // The marks of the way end with the way, on all three.
    expect(took.every((g) => g.data.potGoes === undefined && g.data.potThen === undefined && g.data.potWait === undefined && g.data.potLand === undefined)).toBe(true);
    expect(n.counts()).toEqual(on);
  });

  it("G. he lets the held stack go off the table: it is Vince's by count on every tick, waits for nothing on the floor, and is brought home to Vince's as a stray is", () => {
    const { n, held, on } = heldAtAward();
    carryTo(n, held.id, [0.2, 0.95, 1.3], 60);
    const at = n.gripNow();
    n.hand(null, null);
    let floorAt = -1;
    let off = 0, notHis = 0;
    const F = n.now();
    for (let k = 0; k < 1500; k++) {
      n.step();
      const c = n.counts();
      if (c.you !== on.you || c.win !== on.win || c.pot !== on.pot) off++;
      if (held.owner !== WINNER || moneySpotOf(held) !== "pile") notHis++;
      if (floorAt < 0 && held.where === "floor") floorAt = n.now() - 1 - F;
    }
    const fromHome = nearestOf(n, held, WINNER);
    console.log(`HELDAWARD G: ${held.id} let go at ${mm(at)}; on the floor +${floorAt}; counts off ${off}, not Vince's ${notHis}; 1500 ticks on: where ${held.where}, lying ${lying(held)} at ${mm(held.p)}, ${(fromHome * 1000).toFixed(0)} mm from the nearest of Vince's; waits ${typeof held.data.potWait === "string"}, potLand ${held.data.potLand === true}`);
    expect(floorAt).toBeGreaterThanOrEqual(0);
    expect([off, notHis]).toEqual([0, 0]);
    expect([held.data.potWait, held.data.potLand, held.data.potHeld]).toEqual([undefined, undefined, undefined]);
    expect(lying(held)).toBe(true);
    expect(fromHome * 1000).toBeLessThanOrEqual(120);
  });

  it("H. a new debt of Vince's while the player still holds it: Vince pays all he has, the held one last, and it is the pot's again in the hand with no wait left on it; the next pot, pushed to Vince, leaves it in the hand; after the let go it comes to Vince's pile once; a pot pushed after that moves nothing of it", () => {
    const { n, held, on } = heldAtAward();
    for (let k = 0; k < 300; k++) n.step();
    const all = n.counts().win;
    const paid = pushToPot(n.world.things, WINNER, all, n.now(), clock, { seat: WINNER, kind: "bet" });
    const debt = n.counts();
    const inDebt = { heldBy: held.heldBy, where: held.where, owner: held.owner, spot: moneySpotOf(held), wait: held.data.potWait, land: held.data.potLand, heldMark: held.data.potHeld, then: held.data.potThen };
    const r1 = run(n, held, 300, debt);
    // The next pot: all of it to Vince.
    const sent = potTo(n.world.things, WINNER, debt.pot, n.now(), clock);
    const won = n.counts();
    const r2 = run(n, held, 300, won);
    n.hand(null, null);
    const r3 = after(n, held, 600, won);
    const fromHome = nearestOf(n, held, WINNER);
    const rest: Vec3 = [held.p[0], held.p[1], held.p[2]];
    // A pot pushed after that: there is none; nothing of it moves.
    const again = potTo(n.world.things, WINNER, 0, n.now(), clock);
    let moved = 0;
    for (let k = 0; k < 200; k++) { n.step(); moved = Math.max(moved, far(held.p, rest)); }
    console.log(`HELDAWARD H: Vince pays ${all}: sent ${paid.length}, the held one among those sent ${paid.includes(held)}; counts Vince ${on.win} to ${debt.win}, pot ${on.pot} to ${debt.pot}; in the hand: held by ${String(inDebt.heldBy)}, where ${inDebt.where}, owner ${String(inDebt.owner)}, spot ${inDebt.spot}, potWait ${String(inDebt.wait)}, potLand ${String(inDebt.land)}, potHeld ${String(inDebt.heldMark)}, potThen ${String(inDebt.then)}; 300 ticks: not in his hand ${r1.notHeld}, counts off ${r1.off}; the pot of ${debt.pot} to Vince sent ${sent}: counts Vince ${won.win}, pot ${won.pot}; 300 ticks: not in his hand ${r2.notHeld}, counts off ${r2.off}; let go: lies +${r3.lies}, sent on +${r3.goes}, counts off ${r3.off}, not Vince's ${r3.notHis}; at the end lying ${lying(held)}, ${(fromHome * 1000).toFixed(0)} mm from the nearest of Vince's; a pot of 0 after: sent ${again}, most it moved ${(moved * 1000).toFixed(1)} mm`);
    // The push sends what lies (all but one); the one in the hand is the pot's again where it is (`sendBackToItsPush`) and is not sent.
    expect(paid.length).toBe(all - 1);
    expect(paid.includes(held)).toBe(false);
    expect([debt.win, debt.pot]).toEqual([0, on.pot + all]);
    expect(inDebt).toEqual({ heldBy: "left", where: "hand", owner: null, spot: "pot", wait: undefined, land: undefined, heldMark: undefined, then: undefined });
    expect([r1.notHeld, r1.off]).toEqual([0, 0]);
    expect([sent, won.win, won.pot]).toEqual([debt.pot, all, 0]);
    expect([r2.notHeld, r2.off, r3.off, r3.notHis]).toEqual([0, 0, 0, 0]);
    expect(lying(held)).toBe(true);
    expect(fromHome * 1000).toBeLessThanOrEqual(120);
    expect(moved * 1000).toBeLessThanOrEqual(1);
    expect(n.counts()).toEqual(won);
  });

  it("I. CONSTRUCTED: a roll of the pot's in his hand when the pot is pushed to Vince: it stays in the hand, Vince's by count; after the let go it comes to rest and goes on to Vince's rolls", () => {
    const n = night();
    const roll = moneyOf(n.world.things, "You").find((t) => t.kind === "roll")!;
    // Made: the player's roll is sent to the pot whole (the game's own way a roll comes there is not asked here).
    toPot(n.world.things, roll, n.now(), clock, 0);
    for (let k = 0; k < 200; k++) n.step();
    expect([lying(roll), roll.owner, moneySpotOf(roll)]).toEqual([true, null, "pot"]);
    const s0: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
    n.hand(s0, roll.id);
    n.step();
    n.step();
    for (let k = 1; k <= 25; k++) { n.hand([s0[0], s0[1] + 0.01 * k, s0[2]], roll.id); n.step(); }
    const before = n.counts();
    const sent = potTo(n.world.things, WINNER, before.pot, n.now(), clock);
    const on = n.counts();
    const r0 = run(n, roll, 200, on);
    n.hand(null, null);
    const r = after(n, roll, 600, on);
    const vinceRolls = moneyOf(n.world.things, WINNER).filter((t) => t.kind === "roll" && t !== roll && lying(t));
    const fromRolls = Math.min(...vinceRolls.map((g) => Math.hypot(roll.p[0] - g.p[0], roll.p[2] - g.p[2])));
    console.log(`HELDAWARD I: ${roll.id} in his hand; the pot of ${before.pot} to Vince sent ${sent}: counts Vince ${before.win} to ${on.win}, pot ${on.pot}; 200 ticks: not in his hand ${r0.notHeld}, most from the grip ${(r0.most * 1000).toFixed(0)} mm, counts off ${r0.off}; let go: lies +${r.lies}, sent on +${r.goes}, counts off ${r.off}, not Vince's ${r.notHis}; at the end lying ${lying(roll)} at ${mm(roll.p)}, ${(fromRolls * 1000).toFixed(0)} mm from the nearest of Vince's ${vinceRolls.length} rolls`);
    expect([sent, on.pot, on.win]).toEqual([before.pot, 0, before.win + before.pot]);
    expect([r0.notHeld, r0.off, r.off, r.notHis]).toEqual([0, 0, 0, 0]);
    expect(r0.most * 1000).toBeLessThanOrEqual(1);
    expect(lying(roll)).toBe(true);
    expect(fromRolls * 1000).toBeLessThanOrEqual(120);
    expect(n.counts()).toEqual(on);
  });

  it("J. the pot comes to the player while he holds a piece of it: it is his in his hand on the tick, with no wait on it, and lies where he lays it", () => {
    const n = night();
    const took = pushToPot(n.world.things, "You", POT, n.now(), clock);
    for (let k = 0; k < 200; k++) n.step();
    const held = [...took].sort((a, b) => b.p[1] - a.p[1])[0]!;
    const s0: Vec3 = [held.p[0], held.p[1], held.p[2]];
    n.hand(s0, held.id);
    n.step();
    n.step();
    for (let k = 1; k <= 25; k++) { n.hand([s0[0], s0[1] + 0.01 * k, s0[2]], held.id); n.step(); }
    const before = n.counts();
    const sent = potTo(n.world.things, "You", POT, n.now(), clock);
    const on = n.counts();
    const onTick = [held.heldBy, held.where, held.owner, moneySpotOf(held), held.data.potWait, held.data.potLand];
    const r0 = run(n, held, 100, on);
    carryTo(n, held.id, [0.1, 0.78, 0.3], 20);
    n.hand(null, null);
    let off = 0;
    for (let k = 0; k < 400; k++) { n.step(); const c = n.counts(); if (c.you !== on.you || c.pot !== on.pot) off++; }
    console.log(`HELDAWARD J: the pot of ${POT} to the player sent ${sent}: counts the player ${before.you} to ${on.you}, pot ${on.pot}; on the tick ${onTick.map(String).join(", ")}; 100 ticks: not in his hand ${r0.notHeld}, counts off ${r0.off}; after his let go at (100, 780, 300): counts off ${off}; at the end owner ${String(held.owner)}, lying ${lying(held)} at ${mm(held.p)}, on a way ever after: ${held.data.path === true}`);
    expect([sent, on.pot, on.you]).toEqual([POT, 0, before.you + POT]);
    expect(onTick).toEqual(["left", "hand", "You", "pile", undefined, undefined]);
    expect([r0.notHeld, r0.off, off]).toEqual([0, 0, 0]);
    expect([held.owner, lying(held)]).toEqual(["You", true]);
    expect(Math.hypot(held.p[0] - 0.1, held.p[2] - 0.3) * 1000).toBeLessThanOrEqual(120);
  });
  /** Vince's top up of 5 is under way and his call of 2 waits on it (potWait); one of the two is found in the air. */
  const callThatWaits = () => {
    const n = night();
    bringStacks(n.world.things, WINNER, WINNER, 5, n.now(), clock, { seat: WINNER, kind: "top_up" });
    n.step();
    const took = pushToPot(n.world.things, WINNER, 2, n.now(), clock, { seat: WINNER, kind: "call" });
    const waits = took.filter((t) => typeof t.data.potWait === "string");
    expect(waits.length).toBe(2);
    let fly: Thing | undefined;
    for (let k = 0; k < 400 && !fly; k++) { n.step(); fly = waits.find((t) => t.data.path === true && t.where === "air"); }
    expect(fly, "one that waits, in the air").toBeTruthy();
    return { n, t: fly!, waits };
  };
  const OTHER = "Donnie" as const;
  const all = (n: ReturnType<typeof night>) => ({ you: worthOf(moneyOf(n.world.things, "You")), vince: worthOf(moneyOf(n.world.things, WINNER)), donnie: worthOf(moneyOf(n.world.things, OTHER)), pot: worthOf(potOf(n.world.things)) });
  const same = (a: ReturnType<typeof all>, b: ReturnType<typeof all>) => a.you === b.you && a.vince === b.vince && a.donnie === b.donnie && a.pot === b.pot;
  const nearDonnie = (n: ReturnType<typeof night>, t: Thing) => Math.min(...moneyOf(n.world.things, OTHER).filter((g) => g !== t && g.kind === "stack" && lying(g)).map((g) => Math.hypot(t.p[0] - g.p[0], t.p[2] - g.p[2])));

  it("K. a stack of Vince's call that waits for his top up, Donnie's by count since the pot was pushed (potThen), caught by the player's hand in the air: Donnie's in the hand; Donnie's ante crosses while it waits and takes another; after a later let go it comes to rest and goes on to Donnie's pile", () => {
    const { n, t, waits } = callThatWaits();
    const before = all(n);
    const sent = potTo(n.world.things, OTHER, before.pot, n.now(), clock);
    const on = all(n);
    const owed = { then: t.data.potThen, from: t.data.potFrom, owner: t.owner, spot: moneySpotOf(t) };
    n.hand([t.p[0], t.p[1], t.p[2]], t.id);
    n.step();
    n.step();
    const caught = { heldBy: t.heldBy, where: t.where, owner: t.owner, wait: typeof t.data.potWait === "string", potLand: t.data.potLand === true };
    let off = 0, notHeld = 0;
    for (let k = 0; k < 60; k++) { n.step(); if (!same(all(n), on)) off++; if (t.heldBy !== "left") notHeld++; }
    // Donnie's ante of 1 crosses.
    const ante = pushToPot(n.world.things, OTHER, 1, n.now(), clock, { seat: OTHER, kind: "ante" });
    const anted = all(n);
    for (let k = 0; k < 120; k++) { n.step(); if (!same(all(n), anted)) off++; if (t.heldBy !== "left") notHeld++; }
    const inHand = { owner: t.owner, spot: moneySpotOf(t), wait: typeof t.data.potWait === "string" };
    carryTo(n, t.id, [0.1, 0.85, 0.3], 20);
    n.hand(null, null);
    let lies = -1, goes = -1;
    const F = n.now();
    for (let k = 0; k < 700; k++) { n.step(); if (!same(all(n), anted)) off++; if (lies < 0 && lying(t)) lies = n.now() - 1 - F; if (lies >= 0 && goes < 0 && t.data.path === true) goes = n.now() - 1 - F; }
    const fromHome = nearDonnie(n, t);
    console.log(`HELDAWARD K: the pot of ${before.pot} to Donnie sent ${sent}: Donnie ${before.donnie} to ${on.donnie}, pot ${on.pot}; ${t.id} owed: potThen ${String(owed.then)}, potFrom ${String(owed.from)}, owner ${String(owed.owner)}; caught: held by ${String(caught.heldBy)}, where ${caught.where}, owner ${String(caught.owner)}, waits ${caught.wait}, potLand ${caught.potLand}; Donnie's ante took ${ante.map((g) => g.id).join(", ")} (the held one ${ante.includes(t)}): Donnie ${anted.donnie}, pot ${anted.pot}; in the hand 180 ticks: not in his hand ${notHeld}; then owner ${String(inHand.owner)}, waits ${inHand.wait}; let go at (100, 850, 300): lies +${lies}, sent on +${goes}; counts off ${off}; at the end owner ${String(t.owner)}, lying ${lying(t)} at ${mm(t.p)}, ${(fromHome * 1000).toFixed(0)} mm from the nearest of Donnie's; the other of the call: ${waits.filter((g) => g !== t).map((g) => `${g.id} ${String(g.owner)} lying ${lying(g)} ${(nearDonnie(n, g) * 1000).toFixed(0)} mm from Donnie's`).join("; ")}`);
    expect([sent, on.donnie, on.pot]).toEqual([before.pot, before.donnie + before.pot, 0]);
    expect([owed.then, owed.from, owed.owner, owed.spot]).toEqual([OTHER, WINNER, OTHER, "pile"]);
    expect([caught.heldBy, caught.where, caught.owner]).toEqual(["left", "hand", OTHER]);
    expect(ante.length).toBe(1);
    expect(ante.includes(t)).toBe(false);
    expect([anted.donnie, anted.pot]).toEqual([on.donnie - 1, 1]);
    expect([off, notHeld]).toEqual([0, 0]);
    expect([t.owner, moneySpotOf(t), lying(t)]).toEqual([OTHER, "pile", true]);
    expect.soft(fromHome * 1000, "mm in the flat from the nearest lying stack of Donnie's").toBeLessThanOrEqual(120);
    expect.soft([t.data.potWait, t.data.potLand, t.data.potHeld, t.data.potThen], "no mark left").toEqual([undefined, undefined, undefined, undefined]);
  });

  it("L. a stack of Vince's call that still waits for his top up, in the player's hand since the tick before the pot is pushed to Donnie: Donnie's by count on the tick, it stays in the hand; after a later let go it goes on to Donnie's pile", () => {
    const { n, t } = callThatWaits();
    n.hand([t.p[0], t.p[1], t.p[2]], t.id);
    n.step();
    const grabbed = { heldBy: t.heldBy, wait: typeof t.data.potWait === "string", spot: moneySpotOf(t) };
    const before = all(n);
    const sent = potTo(n.world.things, OTHER, before.pot, n.now(), clock);
    const on = all(n);
    let off = 0, notHeld = 0;
    for (let k = 0; k < 180; k++) { n.step(); if (!same(all(n), on)) off++; if (t.heldBy !== "left") notHeld++; }
    const inHand = { owner: t.owner, spot: moneySpotOf(t), wait: typeof t.data.potWait === "string", potLand: t.data.potLand === true };
    carryTo(n, t.id, [0.1, 0.85, 0.3], 20);
    n.hand(null, null);
    let lies = -1, goes = -1;
    const F = n.now();
    for (let k = 0; k < 700; k++) { n.step(); if (!same(all(n), on)) off++; if (lies < 0 && lying(t)) lies = n.now() - 1 - F; if (lies >= 0 && goes < 0 && t.data.path === true) goes = n.now() - 1 - F; }
    const fromHome = nearDonnie(n, t);
    console.log(`HELDAWARD L: ${t.id} grabbed: held by ${String(grabbed.heldBy)}, waits ${grabbed.wait}, spot ${grabbed.spot}; the pot of ${before.pot} to Donnie sent ${sent}: Donnie ${before.donnie} to ${on.donnie}, pot ${on.pot}; 180 ticks in the hand: not in his hand ${notHeld}; owner ${String(inHand.owner)}, spot ${inHand.spot}, waits ${inHand.wait}, potLand ${inHand.potLand}; let go: lies +${lies}, sent on +${goes}; counts off ${off}; at the end owner ${String(t.owner)}, lying ${lying(t)} at ${mm(t.p)}, ${(fromHome * 1000).toFixed(0)} mm from the nearest of Donnie's`);
    expect([grabbed.heldBy, grabbed.wait, grabbed.spot]).toEqual(["left", true, "pot"]);
    expect([sent, on.donnie, on.pot]).toEqual([before.pot, before.donnie + before.pot, 0]);
    expect([off, notHeld]).toEqual([0, 0]);
    expect([t.owner, moneySpotOf(t), lying(t)]).toEqual([OTHER, "pile", true]);
    expect.soft(fromHome * 1000, "mm in the flat from the nearest lying stack of Donnie's").toBeLessThanOrEqual(120);
    expect.soft([t.data.potWait, t.data.potLand, t.data.potHeld, t.data.potThen], "no mark left").toEqual([undefined, undefined, undefined, undefined]);
  });
  it("M. the same grab, the pot pushed back to Vince himself (the payer): his own by count on the tick, it stays in the hand; after a later let go it goes on to Vince's pile", () => {
    const { n, t } = callThatWaits();
    n.hand([t.p[0], t.p[1], t.p[2]], t.id);
    n.step();
    const before = all(n);
    const sent = potTo(n.world.things, WINNER, before.pot, n.now(), clock);
    const on = all(n);
    let off = 0, notHeld = 0;
    for (let k = 0; k < 180; k++) { n.step(); if (!same(all(n), on)) off++; if (t.heldBy !== "left") notHeld++; }
    carryTo(n, t.id, [0.1, 0.85, 0.3], 20);
    n.hand(null, null);
    let lies = -1, goes = -1;
    const F = n.now();
    for (let k = 0; k < 700; k++) { n.step(); if (!same(all(n), on)) off++; if (lies < 0 && lying(t)) lies = n.now() - 1 - F; if (lies >= 0 && goes < 0 && t.data.path === true) goes = n.now() - 1 - F; }
    const fromHome = nearestOf(n, t, WINNER);
    console.log(`HELDAWARD M: the pot of ${before.pot} back to Vince sent ${sent}: Vince ${before.vince} to ${on.vince}, pot ${on.pot}; 180 ticks in the hand: not in his hand ${notHeld}; let go: lies +${lies}, sent on +${goes}; counts off ${off}; at the end owner ${String(t.owner)}, lying ${lying(t)} at ${mm(t.p)}, ${(fromHome * 1000).toFixed(0)} mm from the nearest of Vince's`);
    expect([sent, on.vince, on.pot]).toEqual([before.pot, before.vince + before.pot, 0]);
    expect([off, notHeld]).toEqual([0, 0]);
    expect([t.owner, moneySpotOf(t), lying(t)]).toEqual([WINNER, "pile", true]);
    expect(fromHome * 1000).toBeLessThanOrEqual(120);
    expect([t.data.potWait, t.data.potLand, t.data.potHeld, t.data.potThen]).toEqual([undefined, undefined, undefined, undefined]);
  });
  /** A pot of `pot` of the player's lies; his left hand has its top stack 250 mm up. */
  const heldOfPot = (pot: number) => {
    const n = night();
    const took = pushToPot(n.world.things, "You", pot, n.now(), clock);
    for (let k = 0; k < 200; k++) n.step();
    const held = [...took].sort((a, b) => b.p[1] - a.p[1])[0]!;
    const s0: Vec3 = [held.p[0], held.p[1], held.p[2]];
    n.hand(s0, held.id);
    n.step();
    n.step();
    for (let k = 1; k <= 25; k++) { n.hand([s0[0], s0[1] + 0.01 * k, s0[2]], held.id); n.step(); }
    expect([held.heldBy, held.where, held.owner, moneySpotOf(held)]).toEqual(["left", "hand", null, "pot"]);
    return { n, held, took };
  };

  it("N. a pot of 4 shared by Vince and Donnie on one tick (index.ts, pot_pushed: each his even share) while the player holds its top stack: 2 and 2 by count on the tick; the held one is the second winner's and stays in the hand; after the let go it goes on to Donnie's pile", () => {
    const { n, held, took } = heldOfPot(4);
    const before = all(n);
    const share = Math.floor(before.pot / 2);
    const sentV = potTo(n.world.things, WINNER, share, n.now(), clock);
    const sentD = potTo(n.world.things, OTHER, share, n.now(), clock);
    const on = all(n);
    let off = 0, notHeld = 0;
    for (let k = 0; k < 300; k++) { n.step(); if (!same(all(n), on)) off++; if (held.heldBy !== "left" || held.where !== "hand") notHeld++; }
    const inHand = { owner: held.owner, spot: moneySpotOf(held) };
    n.hand(null, null);
    let lies = -1, goes = -1;
    const F = n.now();
    for (let k = 0; k < 600; k++) { n.step(); if (!same(all(n), on)) off++; if (lies < 0 && lying(held)) lies = n.now() - 1 - F; if (lies >= 0 && goes < 0 && held.data.path === true) goes = n.now() - 1 - F; }
    console.log(`HELDAWARD N: shares of ${share}: sent Vince ${sentV}, Donnie ${sentD}; counts Vince ${before.vince} to ${on.vince}, Donnie ${before.donnie} to ${on.donnie}, pot ${before.pot} to ${on.pot}; 300 ticks: not in his hand ${notHeld}; in the hand owner ${String(inHand.owner)}, spot ${inHand.spot}; let go: lies +${lies}, sent on +${goes}; counts off ${off}; at the end: ${took.map((t) => `${t.id} ${String(t.owner)} lying ${lying(t)} ${(Math.min(nearestOf(n, t, WINNER), nearDonnie(n, t)) * 1000).toFixed(0)} mm from its owner's or the other winner's`).join("; ")}`);
    expect([sentV, sentD]).toEqual([share, share]);
    expect([on.vince, on.donnie, on.pot]).toEqual([before.vince + share, before.donnie + share, 0]);
    expect([off, notHeld]).toEqual([0, 0]);
    expect([inHand.owner, inHand.spot]).toEqual([OTHER, "pile"]);
    expect([held.owner, lying(held)]).toEqual([OTHER, true]);
    expect(nearDonnie(n, held) * 1000).toBeLessThanOrEqual(120);
    expect(took.every((t) => lying(t) && t.data.potWait === undefined && t.data.potLand === undefined && t.data.potGoes === undefined)).toBe(true);
  });

  it("O. a pot of 3 shared by two: one stack cannot be shared and stays in the middle: it is the one in his hand, the pot's by count with no wait on it; where he lays it it lies, the pot's; the next pot's push takes it", () => {
    const { n, held } = heldOfPot(3);
    const before = all(n);
    const share = Math.floor(before.pot / 2);
    const sentV = potTo(n.world.things, WINNER, share, n.now(), clock);
    const sentD = potTo(n.world.things, OTHER, share, n.now(), clock);
    const on = all(n);
    const onTick = [held.heldBy, held.where, held.owner, moneySpotOf(held), held.data.potWait, held.data.potLand, held.data.potHeld];
    let off = 0, notHeld = 0;
    for (let k = 0; k < 300; k++) { n.step(); if (!same(all(n), on)) off++; if (held.heldBy !== "left" || held.where !== "hand") notHeld++; }
    n.hand(null, null);
    for (let k = 0; k < 300; k++) { n.step(); if (!same(all(n), on)) off++; }
    const laid = { owner: held.owner, spot: moneySpotOf(held), lying: lying(held), way: held.data.path === true };
    const next = potTo(n.world.things, WINNER, 1, n.now(), clock);
    const paid = all(n);
    for (let k = 0; k < 300; k++) n.step();
    console.log(`HELDAWARD O: shares of ${share}: sent ${sentV}, ${sentD}; counts Vince ${on.vince}, Donnie ${on.donnie}, pot ${on.pot}; on the tick ${onTick.map(String).join(", ")}; 300 ticks: not in his hand ${notHeld}, counts off ${off}; laid: owner ${String(laid.owner)}, spot ${laid.spot}, lying ${laid.lying}; the next pot of 1 to Vince sent ${next}: Vince ${paid.vince}, pot ${paid.pot}; at the end owner ${String(held.owner)}, lying ${lying(held)}, ${(nearestOf(n, held, WINNER) * 1000).toFixed(0)} mm from the nearest of Vince's`);
    expect([sentV, sentD, share]).toEqual([1, 1, 1]);
    expect([on.vince, on.donnie, on.pot]).toEqual([before.vince + 1, before.donnie + 1, 1]);
    expect(onTick).toEqual(["left", "hand", null, "pot", undefined, undefined, undefined]);
    expect([off, notHeld]).toEqual([0, 0]);
    expect(laid).toEqual({ owner: null, spot: "pot", lying: true, way: false });
    expect([next, paid.vince, paid.pot]).toEqual([1, on.vince + 1, 0]);
    expect([held.owner, lying(held)]).toEqual([WINNER, true]);
    expect(nearestOf(n, held, WINNER) * 1000).toBeLessThanOrEqual(120);
  });

  it("P. he throws the held stack (the hand lets go while it moves, 2.4 m/s toward his own side): it flies as any thrown thing; Vince's by count on every tick; wherever it comes to rest it ends on Vince's pile, and no mark is left", () => {
    const { n, held, on } = heldAtAward();
    const from = n.gripNow();
    for (let k = 1; k <= 6; k++) { n.hand([from[0], from[1], from[2] + 0.04 * k], held.id); n.step(); }
    const at = n.gripNow();
    n.hand(null, null);
    let off = 0, notHis = 0, floorAt = -1, airMost = 0;
    const F = n.now();
    for (let k = 0; k < 1500; k++) {
      n.step();
      const c = n.counts();
      if (c.you !== on.you || c.win !== on.win || c.pot !== on.pot) off++;
      if (held.owner !== WINNER || moneySpotOf(held) !== "pile") notHis++;
      if (floorAt < 0 && held.where === "floor") floorAt = n.now() - 1 - F;
      if (held.where === "air" && held.data.path !== true) airMost = Math.max(airMost, far(held.p, at));
    }
    const fromHome = nearestOf(n, held, WINNER);
    console.log(`HELDAWARD P: ${held.id} let go at ${mm(at)} with the hand moving; farthest in free flight ${(airMost * 1000).toFixed(0)} mm from there; on the floor ${floorAt < 0 ? "never" : `+${floorAt}`}; counts off ${off}, not Vince's ${notHis}; at the end where ${held.where}, lying ${lying(held)} at ${mm(held.p)}, ${(fromHome * 1000).toFixed(0)} mm from the nearest of Vince's`);
    expect(airMost * 1000).toBeGreaterThan(100);
    expect([off, notHis]).toEqual([0, 0]);
    expect(lying(held)).toBe(true);
    expect(fromHome * 1000).toBeLessThanOrEqual(120);
    expect([held.data.potWait, held.data.potLand, held.data.potHeld, held.data.potGoes, held.data.potThen]).toEqual([undefined, undefined, undefined, undefined, undefined]);
  });

  // THE SOURCE LOSES THE HAND (the lead's B9139, Dec 16, 2026: "test the held award on lost tracking in addition to the
  // split/throw cases"; B9135: "Preserve the held cash and the user's ability to stop holding in normal and interrupted
  // use"). index.ts: a hand the source has lost (`tracked` false on the tick it holds nothing any more) lets go with no
  // speed (B8064). Here the table's own input says so, as tests/table.glassthrow does; what the hands unit itself does
  // on a lost hand (src/hands/system.ts, stepHand) is NOT read here.
  /** The hand is lost on this tick: it holds nothing any more and the source says it is not tracked. */
  const lose = (n: ReturnType<typeof night>) => { n.world.hands.left.tracked = false; n.hand(null, null); };
  /** Runs `ticks` ticks after a let go at `at`: counts off, ticks not `seat`'s by count, farthest in the flat from `at` while it is free in the air, the tick it lies, the tick it is sent on, the tick on the floor. */
  const afterLost = (n: ReturnType<typeof night>, t: Thing, at: Vec3, ticks: number, seat: string, sameAs: () => boolean, backAt = -1) => {
    let off = 0, notHis = 0, flat = 0, lies = -1, goes = -1, floorAt = -1, regrip = 0, flat6 = 0, hit = "nothing", hitAt = -1, fell = 0;
    const F = n.now();
    for (let k = 0; k < ticks; k++) {
      if (k === backAt) n.world.hands.left.tracked = true;
      n.step();
      if (!sameAs()) off++;
      if (t.owner !== seat || moneySpotOf(t) !== "pile") notHis++;
      if (t.heldBy !== null) regrip++;
      if (t.where === "air" && t.data.path !== true) flat = Math.max(flat, Math.hypot(t.p[0] - at[0], t.p[2] - at[2]));
      // Its first 6 ticks (it falls 49 mm in them and meets nothing): with no speed it has not moved in the flat.
      if (k < 6) flat6 = Math.max(flat6, Math.hypot(t.p[0] - at[0], t.p[2] - at[2]));
      // What it comes down on: the first tick it no longer falls faster, the nearest other thing in the flat.
      if (hitAt < 0 && k > 0 && t.v[1] > fell) { hitAt = k; const o = n.world.things.list.filter((g) => g !== t && g.where === "table").map((g) => ({ g, d: Math.hypot(g.p[0] - t.p[0], g.p[2] - t.p[2]) })).sort((x, y) => x.d - y.d)[0]; if (o) hit = `${o.g.id} (${o.g.kind}, ${(o.d * 1000).toFixed(0)} mm off in the flat, its centre ${((t.p[1] - o.g.p[1]) * 1000).toFixed(0)} mm under this one's)`; }
      fell = t.v[1];
      if (floorAt < 0 && t.where === "floor") floorAt = n.now() - 1 - F;
      if (lies < 0 && lying(t)) lies = n.now() - 1 - F;
      if (lies >= 0 && goes < 0 && t.data.path === true) goes = n.now() - 1 - F;
    }
    return { off, notHis, flat, lies, goes, floorAt, regrip, flat6, hit, hitAt };
  };

  it("Q. the source loses the hand while it moves with the held stack at 2.4 m/s (P's swing): it is let go with no speed and does not fly; Vince's by count on every tick; it comes to rest and goes on to Vince's pile; the hand comes back 30 ticks later and has nothing; no mark is left", () => {
    const { n, held, on } = heldAtAward();
    const from = n.gripNow();
    for (let k = 1; k <= 6; k++) { n.hand([from[0], from[1], from[2] + 0.04 * k], held.id); n.step(); }
    const at = n.gripNow();
    lose(n);
    const r = afterLost(n, held, at, 1500, WINNER, () => { const c = n.counts(); return c.you === on.you && c.win === on.win && c.pot === on.pot; }, 30);
    const fromHome = nearestOf(n, held, WINNER);
    console.log(`HELDAWARD Q: ${held.id}, the hand lost at ${mm(at)} while moving 2.4 m/s; in the flat over its first 6 ticks ${(r.flat6 * 1000).toFixed(1)} mm, over all its free ticks ${(r.flat * 1000).toFixed(0)} mm (P, thrown: over 100), it stops falling +${r.hitAt} over ${r.hit}; lies +${r.lies}, sent on +${r.goes}, on the floor ${r.floorAt < 0 ? "never" : `+${r.floorAt}`}; ticks in a hand again ${r.regrip}; counts off ${r.off}, not Vince's ${r.notHis}; at the end lying ${lying(held)} at ${mm(held.p)}, ${(fromHome * 1000).toFixed(0)} mm from the nearest of Vince's; tracked again ${n.world.hands.left.tracked}`);
    expect(r.flat6 * 1000, "no speed at the let go: mm in the flat over its first 6 ticks").toBeLessThanOrEqual(1);
    expect(r.flat * 1000, "not thrown: mm in the flat over all its free ticks (P, thrown, goes over 100)").toBeLessThan(100);
    expect([r.off, r.notHis, r.regrip]).toEqual([0, 0, 0]);
    expect(r.lies).toBeGreaterThanOrEqual(0);
    expect(r.goes).toBeGreaterThan(r.lies);
    expect(lying(held)).toBe(true);
    expect(fromHome * 1000).toBeLessThanOrEqual(120);
    expect([held.data.potWait, held.data.potLand, held.data.potHeld, held.data.potGoes, held.data.potThen]).toEqual([undefined, undefined, undefined, undefined, undefined]);
  });

  it("R. the source loses the hand while it is still with the held stack over the line, and never finds it again: the same, from where it was", () => {
    const { n, held, on } = heldAtAward();
    const r0 = run(n, held, 60, on);
    const at = n.gripNow();
    lose(n);
    const r = afterLost(n, held, at, 900, WINNER, () => { const c = n.counts(); return c.you === on.you && c.win === on.win && c.pot === on.pot; });
    const fromHome = nearestOf(n, held, WINNER);
    console.log(`HELDAWARD R: ${held.id}, the hand lost at ${mm(at)}, still, after 60 ticks held (not in his hand ${r0.notHeld}); in the flat over its first 6 ticks ${(r.flat6 * 1000).toFixed(1)} mm, over all its free ticks ${(r.flat * 1000).toFixed(0)} mm, it stops falling +${r.hitAt} over ${r.hit}; lies +${r.lies}, sent on +${r.goes}, on the floor ${r.floorAt < 0 ? "never" : `+${r.floorAt}`}; in a hand again ${r.regrip}; counts off ${r.off}, not Vince's ${r.notHis}; at the end lying ${lying(held)} at ${mm(held.p)}, ${(fromHome * 1000).toFixed(0)} mm from the nearest of Vince's`);
    expect([r0.notHeld, r0.off]).toEqual([0, 0]);
    expect(r.flat6 * 1000, "no speed at the let go: mm in the flat over its first 6 ticks").toBeLessThanOrEqual(1);
    expect(r.flat * 1000, "not thrown: mm in the flat over all its free ticks (P, thrown, goes over 100)").toBeLessThan(100);
    expect([r.off, r.notHis, r.regrip]).toEqual([0, 0, 0]);
    expect(r.goes).toBeGreaterThan(r.lies);
    expect(lying(held)).toBe(true);
    expect(fromHome * 1000).toBeLessThanOrEqual(120);
    expect([held.data.potWait, held.data.potLand, held.data.potHeld, held.data.potGoes, held.data.potThen]).toEqual([undefined, undefined, undefined, undefined, undefined]);
  });

  it("S. K's stack (of Vince's call that waits, Donnie's since the pot was pushed, caught in the air), and the source loses the hand while it carries it at 2.4 m/s: let go with no speed, Donnie's by count on every tick, it comes to rest and goes on to Donnie's pile; no mark is left", () => {
    const { n, t } = callThatWaits();
    const before = all(n);
    const sent = potTo(n.world.things, OTHER, before.pot, n.now(), clock);
    const on = all(n);
    n.hand([t.p[0], t.p[1], t.p[2]], t.id);
    n.step();
    n.step();
    const caught = [t.heldBy, t.where, t.owner];
    let off = 0, notHeld = 0;
    for (let k = 0; k < 60; k++) { n.step(); if (!same(all(n), on)) off++; if (t.heldBy !== "left") notHeld++; }
    const from = n.gripNow();
    for (let k = 1; k <= 6; k++) { n.hand([from[0], from[1], from[2] + 0.04 * k], t.id); n.step(); if (!same(all(n), on)) off++; if (t.heldBy !== "left") notHeld++; }
    const at = n.gripNow();
    lose(n);
    const r = afterLost(n, t, at, 1500, OTHER, () => same(all(n), on), 30);
    const fromHome = nearDonnie(n, t);
    console.log(`HELDAWARD S: the pot of ${before.pot} to Donnie sent ${sent}; ${t.id} caught ${caught.join(", ")}; held 66 ticks (not in his hand ${notHeld}, counts off ${off}); the hand lost at ${mm(at)} while moving 2.4 m/s; in the flat over its first 6 ticks ${(r.flat6 * 1000).toFixed(1)} mm, over all its free ticks ${(r.flat * 1000).toFixed(0)} mm, it stops falling +${r.hitAt} over ${r.hit}; lies +${r.lies}, sent on +${r.goes}, on the floor ${r.floorAt < 0 ? "never" : `+${r.floorAt}`}; in a hand again ${r.regrip}; counts off ${r.off}, not Donnie's ${r.notHis}; at the end lying ${lying(t)} at ${mm(t.p)}, ${(fromHome * 1000).toFixed(0)} mm from the nearest of Donnie's`);
    expect(sent).toBe(before.pot);
    expect(caught).toEqual(["left", "hand", OTHER]);
    expect([off, notHeld]).toEqual([0, 0]);
    expect(r.flat6 * 1000, "no speed at the let go: mm in the flat over its first 6 ticks").toBeLessThanOrEqual(1);
    expect(r.flat * 1000, "not thrown: mm in the flat over all its free ticks (P, thrown, goes over 100)").toBeLessThan(100);
    expect([r.off, r.notHis, r.regrip]).toEqual([0, 0, 0]);
    expect(r.goes).toBeGreaterThan(r.lies);
    expect(lying(t)).toBe(true);
    expect(fromHome * 1000).toBeLessThanOrEqual(120);
    expect([t.data.potWait, t.data.potLand, t.data.potHeld, t.data.potGoes, t.data.potThen]).toEqual([undefined, undefined, undefined, undefined, undefined]);
  });
});
