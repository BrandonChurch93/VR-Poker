// THE CONTROLS OF THE TWO ROUTES OF A BROKEN ROLL (the lead's B9212, Dec 16, 2026: "Include a red negative control on
// missing giver"; "no missing/duplicate/unclassified"). Every row here is CONSTRUCTED: written by this test, read from
// no night and no hand. They show what the reading in tests/table.rollroutes.ts answers, and nothing about the game.
// The dealer's own reading (`lacks`, `rollLacks`) is inside tests/table.awardride.test.ts and is not read here.
import { describe, expect, it } from "vitest";
import { ownLacks, routeOf, routesOf, type RouteRow } from "./table.rollroutes";

const MEN = ["Sal", "Vince", "Donnie"] as const;
const LAY = [-0.2655, 0.767, 0.008] as const;
const grip = (at: (k: number) => readonly number[], boneMm = 40, ticks = 4) => Array.from({ length: ticks }, (_, k) => ({ tick: 120 + k, part: "rides", boneMm, at: at(k) }));
/** CONSTRUCTED: a whole own roll: Vince's giver registered, his steps, four ticks in his grip where the roll lay. */
const ownRoll = (over: Partial<RouteRow> = {}): RouteRow => ({ id: "roll.Vince.0", man: "Vince", kind: "roll_in", sent: 100, letGo: 124, steps: "hand", giver: true, grip: grip(() => LAY), own: { tick: 100, owner: "Vince", fromHand: false, lay: LAY }, restOwner: "Vince", restSpot: "gone", ...over });
/** CONSTRUCTED: a whole stack of its change: out of his hand, carried 40 mm in his grip, at rest his, in his piles. */
const ownChange = (over: Partial<RouteRow> = {}): RouteRow => ({ id: "stack.Vince.18", man: "Vince", kind: "change_out", sent: 100, letGo: 128, steps: "hand", giver: true, grip: grip((k) => [LAY[0] - 0.01 * k - 0.01, 0.75, LAY[2]]), own: { tick: 100, owner: "Vince", fromHand: true, lay: LAY }, restOwner: "Vince", restSpot: "pile", ...over });
/** CONSTRUCTED: a roll the dealer breaks for someone else: his stamp, no mark of an own break. */
const dealerRoll = (over: Partial<RouteRow> = {}): RouteRow => ({ id: "roll.You.0", man: "Sal", kind: "roll_in", sent: 300, letGo: 340, steps: "hand", giver: true, grip: grip((k) => [0.01 * k, 0.8, -0.3]), ...over });

describe("a broken roll is the dealer's or a man's own by whose giver was asked, and each route is asked its own (B9212); CONSTRUCTED rows", () => {
  it("POSITIVE: a whole own roll and a whole stack of its change lack nothing; each is on the own route, the dealer's on the dealer's", () => {
    expect(ownLacks(ownRoll(), 60)).toEqual([]);
    expect(ownLacks(ownChange(), 60)).toEqual([]);
    expect([routeOf(ownRoll(), "Sal", MEN), routeOf(ownChange(), "Sal", MEN), routeOf(dealerRoll(), "Sal", MEN)]).toEqual(["own", "own", "dealer"]);
  });

  it("NEGATIVE CONTROL, THE GIVER MISSING: an own roll with no giver registered for its man, or with a giver that gave no steps, is NOT whole (the own route is red, never green by absence)", () => {
    const none = ownLacks(ownRoll({ giver: false, steps: "none", grip: [] }), 60);
    const unset = ownLacks(ownRoll({ giver: undefined, steps: "none", grip: [] }), 60);
    const noSteps = ownLacks(ownRoll({ steps: "none", grip: [] }), 60);
    const alone = ownLacks(ownRoll({ steps: "alone", grip: [] }), 60);
    const lied = ownLacks(ownRoll({ giver: false }), 60);
    console.log(`ROLLROUTES missing giver: none registered: ${none.join("; ")} | never read: ${unset.join("; ")} | registered, no steps: ${noSteps.join("; ")} | the way alone: ${alone.join("; ")} | steps with no giver registered: ${lied.join("; ")}`);
    expect(none).toEqual(["no giver registered for Vince", "no hand's steps"]);
    expect(unset).toEqual(["no giver registered for Vince", "no hand's steps"]);
    expect(noSteps).toEqual(["no hand's steps"]);
    expect(alone).toEqual(["no hand's steps"]);
    expect(lied).toEqual(["no giver registered for Vince"]);
    // It is still on the own route: a missing giver does not send it to the dealer's, nor out of the list.
    expect(routeOf(ownRoll({ giver: false, steps: "none", grip: [] }), "Sal", MEN)).toBe("own");
  });

  it("NEGATIVE CONTROLS, THE PERFORMER'S MOTION, TOUCH, GRIP AND MONEY: each one fault is named", () => {
    const one = (r: RouteRow) => ownLacks(r, 60);
    // Motion: the roll carried off its place; a stack of the change not carried.
    expect(one(ownRoll({ grip: grip((k) => [LAY[0] + 0.01 * k, LAY[1], LAY[2]]) }))).toEqual(["drawn off where it lay on 3 of 4 ticks of the grip (most 30.0 mm): an own break is exchanged in place"]);
    expect(one(ownChange({ grip: grip(() => [LAY[0], 0.75, LAY[2]]) }))).toEqual(["not carried in the grip"]);
    // Touch and grip: one tick in the grip; no bone of his within 60 mm; drawn going on after the let go; cut early.
    expect(one(ownRoll({ grip: grip(() => LAY, 40, 1) }))).toEqual(["in the grip 1 tick"]);
    expect(one(ownRoll({ grip: grip(() => LAY, 60.4) }))).toEqual(["no bone of Vince's within 60 mm on 4 of 4 ticks of the grip (most 60.4 mm)"]);
    expect(one(ownRoll({ grip: [...grip(() => LAY), { tick: 124, part: "goes", boneMm: 40, at: LAY }] }))).toEqual(["drawn going on 1 ticks after the let go"]);
    expect(one(ownRoll({ cut: 110 }))).toEqual(["his action cut +10 before the let go +24"]);
    expect(one(ownChange({ appr: [{ movedMm: 3.5 }] }))).toEqual(["drawn 3.5 mm off its place before the touch"]);
    // Money: another's roll; the spent roll still his money; change not out of his hand; change another's or not in his piles.
    expect(one(ownRoll({ own: { tick: 100, owner: "Donnie", fromHand: false, lay: LAY } }))).toEqual(["the roll's owner Donnie, the stamp's man Vince"]);
    expect(one(ownRoll({ restSpot: "pile" }))).toEqual(["the spent roll rests spot pile"]);
    expect(one(ownChange({ own: { tick: 100, owner: "Vince", fromHand: false, lay: LAY } }))).toEqual(["a stack of the change not out of his hand"]);
    expect(one(ownChange({ restOwner: "null", restSpot: "pot" }))).toEqual(["rests owner null, spot pot: the change of his own roll is his, in his piles"]);
    expect(one(ownRoll({ own: undefined }))).toEqual(["no mark of an own break"]);
  });

  it("THE SPLIT IS BY THE STAMP'S MAN AND THE TABLE'S MARK, NOT BY THE OWNER OR BY WHAT FAILS: the unclassified are named, none is lost, none is twice", () => {
    // The dealer serving Vince: Vince's roll, the dealer's stamp, no mark: the dealer's route, though the owner is a man.
    expect(routeOf(dealerRoll({ id: "roll.Vince.0" }), "Sal", MEN)).toBe("dealer");
    // A failing own roll stays the own route's; a failing dealer's roll stays the dealer's.
    expect(routeOf(ownRoll({ steps: "none", grip: [] }), "Sal", MEN)).toBe("own");
    expect(routeOf(dealerRoll({ steps: "none", grip: [] }), "Sal", MEN)).toBe("dealer");
    // Neither: the dealer's stamp with an own mark; a man's stamp with no mark; a stamp's man who is no seated man.
    const odd = [dealerRoll({ id: "roll.Vince.1", own: { tick: 300, owner: "Vince", fromHand: false, lay: LAY } }), ownRoll({ id: "roll.Vince.2", own: undefined }), ownRoll({ id: "roll.You.1", man: "You" })];
    expect(odd.map((r) => routeOf(r, "Sal", MEN))).toEqual(["unclassified", "unclassified", "unclassified"]);
    const rows = [ownRoll(), ownChange(), dealerRoll(), ...odd];
    const s = routesOf(rows, "Sal", MEN);
    expect([s.dealer.map((r) => r.id), s.own.map((r) => r.id), s.unclassified.map((r) => r.id)]).toEqual([["roll.You.0"], ["roll.Vince.0", "stack.Vince.18"], ["roll.Vince.1", "roll.Vince.2", "roll.You.1"]]);
    expect([s.missing, s.twice, s.dealer.length + s.own.length + s.unclassified.length]).toEqual([[], [], rows.length]);
    // A row stamped twice in the list it is given is said.
    expect(routesOf([ownRoll(), ownRoll()], "Sal", MEN).twice).toEqual(["roll.Vince.0@100"]);
  });
});
