// PRIVATE (the lead's B10922 and B10936, Dec 17, 2026): Vince's call of four stacks out of his own roll, none of
// his lying, is his hand's. The exchange is found by what it is (men.own-break.anchor.ts: his, one roll in, four
// of the push "call" out of the roll, none lying, the fifth his change), in night.first seed 22; no tick is written
// here. What it must BE is the contract's own reading (men.own-break.helpers.ts, validBreak): the bars are its
// bars (a pad 30 mm from a held stack, the stack 30 mm from its hold, a step 60 mm), none new or wider.
import { expect, it } from "vitest";
import { ownBreakIsByHand, type OwnBreakShape } from "../src/scenes/table/handsteps";
import { kindOf } from "../src/scenes/table/kinds";
import { moneySpots, TABLE } from "../src/scenes/table/layout";
import { theOneExchange } from "./men.own-break.anchor";
import { measureNight, seatMen, sumOf } from "./men.reach.helpers";

it("Vince pays with four of five only when the whole exchange is witnessed: a call of four, none of his lying", async () => {
  const seated = await seatMen("rough");
  try {
    const man = "Vince";
    const night = await measureNight(seated, "night.first", 22);
    const [since, open] = theOneExchange(night, man, "call", 4, 0);
    const sample = {
      ...night,
      rows: night.rows.filter(r => r.man === man && r.since === since),
      exchanges: night.exchanges!.filter(f => f.man === man && f.since === since),
    };
    const observed = () => sumOf(man, [sample]).sum;
    console.log(man, "four paid, since", since, "open", open, observed(), sample.rows.map(r => [r.id, r.nth, r.touch - since, r.letGo - since, r.padTouch, r.padMost, r.holdMost, r.stepMost, r.drawnAtTouch]));
    expect(sample.exchanges.length).toBe(25);
    expect(sample.rows.map(r => [r.nth, r.of, r.touch, r.letGo])).toEqual([0, 1, 2, 3].map(n => [n, 4, open, since + 68]));
    expect(observed()).toMatchObject({ seen: 4, notAtTouchStep: 0, touchNotSeen: 0, alone: 0, over60: 0, movedBefore: 0 });
    // (read before the misses below: they change the night's own rows and frames)
    expect(sumOf(man, [night]).sum.notAtTouchStep, "the whole night").toBe(0);
    const miss = (what: string, change: () => void) => {
      const saved = structuredClone({ rows: sample.rows, exchanges: sample.exchanges });
      change();
      expect(observed().notAtTouchStep, what).toBeGreaterThan(0);
      Object.assign(sample, saved);
    };
    const back = () => sample.exchanges.find(f => f.tick === open + 3)!.pieces.filter(p => p.move === "change_out");
    expect(back().map(p => [p.nth, p.of])).toEqual([[4, 5]]);
    miss("the stack of change owned by the player", () => { back()[0]!.owner = "You"; });
    miss("wrong count on stamp", () => { back()[0]!.lying = 2; });
    miss("return without hand", () => { back()[0]!.hand = false; });
    miss("lowest paid stack early", () => { sample.rows.find(r => r.nth === 0)!.touch -= 4; });
    miss("top paid stack let go with the change", () => { sample.rows.find(r => r.nth === 3)!.letGo = open + 20; });
    miss("top paid stack let go a step early", () => { sample.rows.find(r => r.nth === 3)!.letGo -= 4; });
    miss("three stacks paid", () => { sample.rows = sample.rows.filter(r => r.nth !== 3); });
    miss("one stack paid", () => { sample.rows = sample.rows.filter(r => r.nth === 0); });
    miss("two paid stacks changed places in the column", () => {
      const pieces = sample.exchanges.find(f => f.tick === open + 1)!.pieces.filter(p => p.move === "call");
      [pieces[0]!.pos, pieces[3]!.pos] = [pieces[3]!.pos, pieces[0]!.pos];
    });
    miss("a paid stack not out of the roll", () => { sample.exchanges[0]!.pieces.find(p => p.move === "call" && p.nth === 2)!.fromHand = false; });
    miss("a stack of his counted lying", () => { for (const f of sample.exchanges) for (const p of f.pieces) p.lying = 1; });
    miss("roll with no hand before the break", () => { sample.exchanges[0]!.pieces.find(p => p.kind === "roll")!.hand = false; });
    miss("roll still there after the break", () => { sample.exchanges[4]!.pieces.find(p => p.kind === "roll")!.away = false; });
    miss("a pad further than 30 mm from a held stack", () => { sample.exchanges[8]!.pieces.find(p => p.move === "change_out")!.pad = 0.031; });
    miss("a paid stack further than 30 mm from its hold", () => { sample.rows.find(r => r.nth === 0)!.holdMost = 0.031; });
    miss("a paid stack's step over 60 mm", () => { sample.rows.find(r => r.nth === 2)!.stepMost = 0.061; });
    miss("drawn as another call", () => { sample.rows[0]!.drawnAtTouch = "vince.action.call.1@6"; });
    miss("paid as a raise", () => { for (const r of sample.rows) r.kind = "raise"; });
    miss("no handoff", () => { sample.exchanges = []; });
    expect(observed().notAtTouchStep).toBe(0);
    // NEGATIVES of the taker itself, with the givers registered: the wrong kind, the wrong count, the wrong man, a
    // stack of his lying, the roll out of its place. Only the legal shape is taken.
    const [u, v] = moneySpots("Vince").roll.at;
    const shape: OwnBreakShape = { stacks: 4, worth: 5, lying: 0, loose: 0, lyingAt: [], rollAt: [u, TABLE.feltY + kindOf("roll").size[1] / 2, v] };
    expect(ownBreakIsByHand("Vince", "call", shape)).toBe(true);
    expect({
      ante: ownBreakIsByHand("Vince", "ante", shape), bet: ownBreakIsByHand("Vince", "bet", shape), donnie: ownBreakIsByHand("Donnie", "call", shape),
      two: ownBreakIsByHand("Vince", "call", { ...shape, stacks: 2 }), three: ownBreakIsByHand("Vince", "call", { ...shape, stacks: 3 }), five: ownBreakIsByHand("Vince", "call", { ...shape, stacks: 5 }),
      lying: ownBreakIsByHand("Vince", "call", { ...shape, lying: 1, loose: 1, lyingAt: [[u, TABLE.feltY, v]] }),
      moved: ownBreakIsByHand("Vince", "call", { ...shape, rollAt: [u + 0.001, shape.rollAt[1], v] }), worth: ownBreakIsByHand("Vince", "call", { ...shape, worth: 4 }),
    }).toEqual({ ante: false, bet: false, donnie: false, two: false, three: false, five: false, lying: false, moved: false, worth: false });
  } finally { seated.leave(); }
}, 300_000);
