// A PRICE THE DEALER HAS COLLECTED AND THE GAME HAS GIVEN BACK COMES BACK AS THE SAME STACKS (src/scenes/table/
// owedback.ts; the lead's B9266, B9271, B9280, Dec 16, 2026: "returning the collected cash in the correct form if
// player leaves during an already-paid but undelivered order; include the keys/night-end case ... check ledger and
// felt"). CONSTRUCTED cases on the table's own steps (stepOwed, stepOwedBack, stepPaths), one for each end of the
// night. THE PLAYED NIGHT (a real buy, the dealer's real take, a leave pressed after his touch) is
// tests/table.owedback-played.test.ts: it needs the shop's order in which the price is collected first.
//
// What is read: the ledger (at the end the house keeps as many stacks as are out of the game for prices), the
// felt on every tick after the night is over (the player's lying money, the stacks on their way back and those
// still due in the dealer's hold are the game's count of his seat; at the end all of it lies), the form (the
// same things, stacks, none made, none lost), and that it is said once.
// NOT read here: whether a hand of the dealer's is on them (the men's scene's, to come).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { stepPaths } from "../src/scenes/table/cards";
import { moneyOf } from "../src/scenes/table/money";
import { stepOwed } from "../src/scenes/table/owed";
import { owedBackOf, stepOwedBack } from "../src/scenes/table/owedback";
import { makeThing } from "../src/scenes/table/things";
import { SV, feltOf, houseOf, isGonePrice } from "./table.owedback";

const FELT = config.seat.tableHeightM;

// ---------------------------------------------------------------------------------------------------------------
// CONSTRUCTED. The player has `lying` stacks on the felt; the dealer has taken `collected` price stacks (the spend's
// tick on each); the game's view says the night is over with the seat's count after its giving back.
const made = (o: { lying: number; collected: number[]; seat: number; house: number; reason: string; inFlight?: number }) => {
  const w = emptyWorld(config, 5);
  const clock = clockNumbers();
  const lying = Array.from({ length: o.lying }, (_, i) => makeThing(w.things, "stack", [-0.26, FELT + 0.003 + i * 0.006, 0.34], { owner: "You", data: { spot: "pile", pile: 0 } }));
  const gone = o.collected.map((spent, i) => makeThing(w.things, "stack", [0, FELT + 0.12, -0.5], {
    owner: "You", where: i < (o.inFlight ?? 0) ? "air" : "away",
    data: { spot: "gone", pile: -1, owedKind: "purchase", owedRow: 1 + i, owedSpent: spent, owedTick: spent + 122, ...(i < (o.inFlight ?? 0) ? { path: true } : {}) },
  }));
  const total = 800;
  const others = total - (o.seat + o.house) * SV;
  const view = (nightOver: boolean) => ({ nightOver, nightEndReason: nightOver ? o.reason : null, totalDollars: total, potDollars: 0,
    seats: { You: { dollars: o.seat * SV }, Sal: { dollars: others - 400 }, Vince: { dollars: 200 }, Donnie: { dollars: 200 } } });
  (w.game as unknown as { view: unknown }).view = view(true);
  const stacksBefore = w.things.list.filter((t) => t.kind === "stack").map((t) => t.id).sort();
  const said: number[] = [];
  const apart: string[] = [];
  const run = (from: number, to: number, withBack = true) => {
    for (let tick = from; tick <= to; tick++) {
      w.tick = tick;
      stepPaths(w.things, tick);
      stepOwed(w, tick, clock);
      if (withBack) stepOwedBack(w, tick, clock);
      if (w.things.owedBack?.tick === tick) said.push(tick);
      const f = feltOf(w);
      if (f.lying + f.onWay + f.due !== o.seat) apart.push(`tick ${tick}: lying ${f.lying} + on the way ${f.onWay} + due ${f.due} is not the seat's ${o.seat}`);
    }
  };
  return { w, clock, lying, gone, view, run, said, apart, stacksBefore };
};

describe("constructed: a collected price the game gives back at the night's end (owedback.ts)", () => {
  it.each(["left", "kept_keys", "lost_keys_hand"])("the night ends \"%s\" with two stacks collected for a thing not handed over: the same two come back, the older price stays out", (reason) => {
    // 17 lying; three collected: one for a delivered thing (spent 100), two for the held one (spent 400). The game gave 2 back: seat 19, the house keeps 1.
    const m = made({ lying: 17, collected: [100, 400, 400], seat: 19, house: 1, reason });
    expect(owedBackOf(m.w).map((t) => t.id)).toEqual([m.gone[2]!.id, m.gone[1]!.id]);
    m.run(1000, 1400);
    const [kept, a, b] = m.gone;
    expect(m.said).toEqual([1000]);
    expect(m.w.things.owedBack).toEqual({ tick: 1000, hand: config.game.dealer, to: "You", things: [a!.id, b!.id], stacks: 2 });
    for (const t of [a!, b!]) {
      expect([t.kind, t.owner, t.where, t.data.spot, t.data.path === true, t.data.owedBack, t.data.owedKind, t.data.owedSpent]).toEqual(["stack", "You", "table", "pile", false, 1000, "purchase", 400]);
      expect(t.p[1]).toBeGreaterThan(FELT);
      expect(Math.hypot(t.p[0], t.p[2])).toBeLessThan(config.seat.tableDiameterM / 2);
    }
    expect([kept!.where, kept!.data.spot, kept!.data.owedBack]).toEqual(["away", "gone", undefined]);
    // the ledger: what is out of the game for prices is what the house keeps
    expect(m.w.things.list.filter(isGonePrice)).toHaveLength(houseOf(m.w));
    // the felt, every tick: lying + on the way back + still due is the seat's count; at the end all of it lies
    expect(m.apart).toEqual([]);
    expect(feltOf(m.w)).toEqual({ lying: 19, onWay: 0, due: 0 });
    // the form: the same things, none made, none lost
    expect(m.w.things.list.filter((t) => t.kind === "stack").map((t) => t.id).sort()).toEqual(m.stacksBefore);
    expect(moneyOf(m.w.things, "You").filter((t) => t.kind === "stack" && t.where === "table")).toHaveLength(19);
    console.log(`MEASURED constructed "${reason}": said ${m.said.join(",")}; back ${a!.id} ${b!.id}; landed y ${(a!.p[1] * 1000).toFixed(1)} and ${(b!.p[1] * 1000).toFixed(1)} mm; ticks apart ${m.apart.length}`);
  });

  it("stamped as the dealer's move \"refund\" to the player, out of his hand; and with the way back left out the felt stays two short (the control)", () => {
    const m = made({ lying: 17, collected: [100, 400, 400], seat: 19, house: 1, reason: "left" });
    m.run(1000, 1000);
    for (const [k, t] of [m.gone[1]!, m.gone[2]!].entries()) {
      expect([t.data.mvSeat, t.data.mvKind, t.data.mvTo, t.data.mvFirst, t.data.mvNth, t.data.mvOf, t.data.mvFromHand, t.where]).toEqual([config.game.dealer, "refund", "You", 1000, k, 2, true, "man"]);
    }
    const c = made({ lying: 17, collected: [100, 400, 400], seat: 19, house: 1, reason: "left" });
    c.run(1000, 1400, false);
    expect(c.said).toEqual([]);
    expect(feltOf(c.w)).toEqual({ lying: 17, onWay: 0, due: 2 });
    expect(c.w.things.list.filter(isGonePrice)).toHaveLength(3);
    expect(houseOf(c.w)).toBe(1);
  });

  it("moves nothing while the night is not over, nothing when no more is out than the house keeps, and nothing twice", () => {
    const m = made({ lying: 17, collected: [100, 400, 400], seat: 19, house: 1, reason: "left" });
    (m.w.game as unknown as { view: unknown }).view = m.view(false);
    stepOwedBack(m.w, 1000, m.clock);
    expect(m.w.things.owedBack).toBeUndefined();
    expect(m.gone.map((t) => t.where)).toEqual(["away", "away", "away"]);
    // every price delivered: three collected, the house keeps three
    const d = made({ lying: 17, collected: [100, 400, 400], seat: 17, house: 3, reason: "left" });
    d.run(1000, 1400);
    expect(d.said).toEqual([]);
    expect(d.apart).toEqual([]);
    expect(d.gone.map((t) => t.where)).toEqual(["away", "away", "away"]);
    // after the way back, 400 ticks more: said once, the two lie where they landed
    const again = made({ lying: 17, collected: [100, 400, 400], seat: 19, house: 1, reason: "left" });
    again.run(1000, 1400);
    const at = again.gone.slice(1).map((t) => [...t.p]);
    again.run(1401, 1800);
    expect(again.said).toEqual([1000]);
    expect(again.gone.slice(1).map((t) => [...t.p])).toEqual(at);
  });

  it("a stack still on its way to his hold when the night ends: none goes until it is away, then both, said once", () => {
    const m = made({ lying: 17, collected: [400, 400], seat: 19, house: 0, reason: "left", inFlight: 1 });
    m.run(1000, 1010, true);
    expect(m.said).toEqual([]);
    expect(m.gone.map((t) => t.data.spot)).toEqual(["gone", "gone"]);
    // his hold has it: the table's own end of that way
    m.gone[0]!.where = "away";
    delete m.gone[0]!.data.path;
    m.run(1011, 1400);
    expect(m.said).toEqual([1011]);
    expect(m.w.things.owedBack?.things).toEqual([m.gone[0]!.id, m.gone[1]!.id]);
    expect(m.gone.map((t) => [t.where, t.data.spot])).toEqual([["table", "pile"], ["table", "pile"]]);
    expect(m.apart).toEqual([]);
    expect(feltOf(m.w)).toEqual({ lying: 19, onWay: 0, due: 0 });
  });
});
