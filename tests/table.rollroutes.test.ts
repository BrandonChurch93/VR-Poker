// THE CONTROLS OF THE TWO ROUTES OF A BROKEN ROLL (the lead's B9212, Dec 16, 2026: "Include a red negative control on
// missing giver"; "no missing/duplicate/unclassified"). Every row here is CONSTRUCTED: written by this test, read from
// no night and no hand. They show what the reading in tests/table.rollroutes.ts answers, and nothing about the game.
// The dealer's own reading (`lacks`, `rollLacks`) is inside tests/table.awardride.test.ts and is not read here.
import { describe, expect, it } from "vitest";
import { heldBackLacks, ownLacks, ownMoneyLacks, ownOwnerFaults, routeOf, routesOf, type OwnPiece, type RouteRow } from "./table.rollroutes";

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

// A SENDING THE TABLE WITHDREW (the lead's B9243 and B9257: "requiring all six conserved through the retry and red
// controls"). CONSTRUCTED rows: the break 500 in the player's hand, the dealer's hand misses on 620, the six pieces
// are held back, the roll lies and all six are stamped anew on 900, and that sending is whole.
const IDS = ["stack.You.15", "stack.You.16", "stack.You.17", "stack.You.18", "stack.You.19"] as const;
const wRoll = (over: Partial<RouteRow> = {}): RouteRow => ({ id: "roll.You.0", man: "Sal", kind: "roll_in", sent: 500, letGo: -1, steps: "none", giver: true, grip: [], held: { broke: 500, ticks: 120, missed: 620, missedMm: 172.6, owner: "You", unheld: 0, onWay: 0 }, ...over });
const wChange = (id: string, over: Partial<RouteRow> = {}): RouteRow => ({ id, man: "Sal", kind: "change_out", sent: 500, letGo: -1, steps: "hand", giver: true, grip: [], held: { broke: 500, ticks: 280, from: 620, to: 899, bound: 1100, out: 0, seen: 0 }, ...over });
const aRoll = (over: Partial<RouteRow> = {}): RouteRow => dealerRoll({ sent: 900, letGo: 1100, again: { broke: 500, unheld: true }, restSpot: "gone", ...over });
const aChange = (id: string, over: Partial<RouteRow> = {}): RouteRow => ({ id, man: "Sal", kind: "change_out", sent: 900, letGo: 1140, steps: "hand", giver: true, grip: grip((k) => [0.02 * k, 0.8, -0.3]), again: { broke: 500, unheld: true }, restOwner: "You", restSpot: "pile", ...over });
const night = (change: Partial<Record<string, RouteRow | null>> = {}, extra: RouteRow[] = []): RouteRow[] =>
  [wRoll(), ...IDS.map((id) => wChange(id)), aRoll(), ...IDS.map((id) => aChange(id)), ...extra].map((r) => { const key = `${r.id}@${r.sent}`; return key in change ? change[key]! : r; }).filter((r): r is RouteRow => r !== null);
/** CONSTRUCTED: the dealer's own reading stands in as "a grip of two ticks or more with his steps" (the real one is in tests/table.awardride.test.ts). */
const dealerLacks = (r: RouteRow): string[] => (r.steps !== "hand" ? ["no hand's steps"] : (r.grip ?? []).filter((x) => x.part === "rides").length < 2 ? ["in the grip 0 ticks"] : []);
const lacksIn = (rows: RouteRow[]) => rows.filter((r) => routeOf(r, "Sal", MEN) === "heldback").map((r) => `${r.id}: ${heldBackLacks(r, rows, "Sal", MEN, 5, 600, dealerLacks).join("; ") || "whole"}`);

describe("a sending the table withdrew is no break the dealer carried, by the table's mark only, and all six are conserved through the one later sending (B9243, B9257); CONSTRUCTED rows", () => {
  it("POSITIVE: the six withdrawn pieces are on their own route and lack nothing; the six stamped anew are the dealer's; none is lost, none is twice", () => {
    const rows = night();
    const got = routesOf(rows, "Sal", MEN);
    expect([got.heldback.length, got.dealer.length, got.own.length, got.unclassified.length, got.missing, got.twice]).toEqual([6, 6, 0, 0, [], []]);
    expect(lacksIn(rows)).toEqual(["roll.You.0: whole", ...IDS.map((id) => `${id}: whole`)]);
  });

  it("RED CONTROL, NO MARK: the same rows with the table's mark not read are the dealer's, all twelve, and the withdrawn six are NOT whole by the dealer's reading (as before B9257): nothing is excused by what it lacks", () => {
    const rows = night().map((r) => ({ ...r, held: undefined }));
    const got = routesOf(rows, "Sal", MEN);
    expect([got.heldback.length, got.dealer.length]).toEqual([0, 12]);
    expect(got.dealer.filter((r) => dealerLacks(r).length > 0).map((r) => `${r.id}@${r.sent}`)).toEqual(["roll.You.0@500", ...IDS.map((id) => `${id}@500`)]);
    // And a dealer's row that lacks a grip but has no mark is never read as withdrawn.
    expect(routeOf(dealerRoll({ steps: "none", grip: [] }), "Sal", MEN)).toBe("dealer");
  });

  it("RED CONTROL, NO LATER SENDING: withdrawn and never stamped anew (the holder outwaits the limit, or the read ends): every one of the six is NOT whole", () => {
    const rows = night().filter((r) => !r.again);
    const got = lacksIn(rows);
    console.log(`ROLLROUTES withdrawn, no later sending: ${got.join(" | ")}`);
    expect(got.length).toBe(6);
    for (const line of got) expect(line).toContain("no later sending of it");
  });

  it("RED CONTROLS, ONE FAULT EACH: carried or sent; the roll out of his hand or on a way; a stack out of the dealer's hand, drawn, the wrong limit, held to its limit", () => {
    const one = (key: string, over: Partial<RouteRow>) => { const rows = night(); const i = rows.findIndex((r) => `${r.id}@${r.sent}` === key); rows[i] = { ...rows[i]!, ...over }; return heldBackLacks(rows[i]!, rows, "Sal", MEN, 5, 600, dealerLacks); };
    const held = wChange("stack.You.15").held!;
    const rheld = wRoll().held!;
    const got = {
      carried: one("stack.You.15@500", { grip: grip((k) => [0.02 * k, 0.8, -0.3], 40, 3) }),
      going: one("roll.You.0@500", { grip: [{ tick: 600, part: "goes", boneMm: 300, at: [0, 0.8, 0] }] }),
      unheld: one("roll.You.0@500", { held: { ...rheld, unheld: 7 } }),
      onWay: one("roll.You.0@500", { held: { ...rheld, onWay: 2 } }),
      noMiss: one("roll.You.0@500", { held: { ...rheld, missed: undefined } }),
      out: one("stack.You.15@500", { held: { ...held, out: 4 } }),
      seen: one("stack.You.15@500", { held: { ...held, seen: 1 } }),
      limit: one("stack.You.15@500", { held: { ...held, bound: 1200 } }),
      noLimit: one("stack.You.15@500", { held: { ...held, bound: undefined } }),
      toLimit: one("stack.You.15@500", { held: { ...held, to: 1100 } }),
    };
    console.log(`ROLLROUTES withdrawn, one fault each: ${Object.entries(got).map(([k, v]) => `${k}: ${v.join("; ")}`).join(" | ")}`);
    expect(got.carried).toEqual(["drawn in a hand's grip or going on 3 ticks of a sending the table withdrew"]);
    expect(got.going).toEqual(["drawn in a hand's grip or going on 1 ticks of a sending the table withdrew"]);
    expect(got.unheld).toEqual(["in no hand of the player's on 7 of 120 ticks before the miss"]);
    expect(got.onWay).toEqual(["on a way on 2 of 120 ticks before the miss"]);
    expect(got.noMiss).toEqual(["no tick of a miss written on the roll"]);
    expect(got.out).toEqual(["out of the dealer's hand on 4 of 280 ticks it was held back"]);
    expect(got.seen).toEqual(["drawn on 1 of 280 ticks it was held back"]);
    expect(got.limit).toEqual(["its limit 1200 is not 600 ticks from the break 500"]);
    expect(got.noLimit).toEqual(["its limit undefined is not 600 ticks from the break 500"]);
    // Two faults follow from the one change of this row: it is held to its limit, and so its sending of 900 is no later one.
    expect(got.toLimit).toEqual(["held back to tick 1100, at or past its limit 1100", "its later sending 900 is not after the withdrawn one ended (1100)"]);
  });

  it("RED CONTROLS, THE SIX ARE NOT CONSERVED: one stack not withdrawn with the others; one not stamped anew; one more stamped anew; another break's stamp; a later sending that is not whole, not on one tick, still held, or at rest another's", () => {
    const first = (rows: RouteRow[], id = "stack.You.15") => heldBackLacks(rows.find((r) => r.id === id && r.sent === 500)!, rows, "Sal", MEN, 5, 600, dealerLacks);
    const got = {
      four: first(night({ "stack.You.19@500": null })),
      lost: first(night({ "stack.You.19@900": null })),
      more: first(night({}, [aChange("stack.You.14")])),
      other: first(night({ "stack.You.15@900": aChange("stack.You.15", { again: { broke: 700, unheld: true } }) })),
      noMark: first(night({ "stack.You.15@900": aChange("stack.You.15", { again: undefined }) })),
      notWhole: first(night({ "stack.You.15@900": aChange("stack.You.15", { grip: [] }) })),
      apart: first(night({ "stack.You.15@900": aChange("stack.You.15", { sent: 905 }) })),
      held: first(night({ "roll.You.0@900": aRoll({ again: { broke: 500, unheld: false } }) }), "roll.You.0"),
      anothers: first(night({ "stack.You.15@900": aChange("stack.You.15", { restOwner: "Sal" }) })),
      unread: first(night({ "stack.You.15@900": aChange("stack.You.15", { restOwner: undefined, restSpot: undefined }) })),
      own: first(night({ "stack.You.15@900": aChange("stack.You.15", { man: "Vince" }) })),
    };
    console.log(`ROLLROUTES withdrawn, not conserved: ${Object.entries(got).map(([k, v]) => `${k}: ${v.join("; ")}`).join(" | ")}`);
    expect(got.four).toEqual(["the sending withdrawn for the break 500 is 1 roll and 4 stacks: not 1 and 5 (or 1 and 0)", "withdrawn for the break 500: roll.You.0,stack.You.15,stack.You.16,stack.You.17,stack.You.18; stamped anew for it: roll.You.0,stack.You.15,stack.You.16,stack.You.17,stack.You.18,stack.You.19"]);
    expect(got.lost).toEqual(["withdrawn for the break 500: roll.You.0,stack.You.15,stack.You.16,stack.You.17,stack.You.18,stack.You.19; stamped anew for it: roll.You.0,stack.You.15,stack.You.16,stack.You.17,stack.You.18"]);
    expect(got.more).toEqual(["withdrawn for the break 500: roll.You.0,stack.You.15,stack.You.16,stack.You.17,stack.You.18,stack.You.19; stamped anew for it: roll.You.0,stack.You.14,stack.You.15,stack.You.16,stack.You.17,stack.You.18,stack.You.19"]);
    expect(got.other[0]).toBe("its later sending 900 is not stamped anew for the break 500 (for 700)");
    expect(got.noMark[0]).toBe("its later sending 900 is not stamped anew for the break 500 (no mark)");
    expect(got.notWhole).toEqual(["its later sending 900 is not whole: in the grip 0 ticks"]);
    expect(got.apart).toEqual(["stamped anew on 900, 905: not on one tick"]);
    expect(got.held).toEqual(["stamped anew on 900 while a hand still held it"]);
    expect(got.anothers).toEqual(["its later sending rests owner Sal, spot pile: the change of You's roll is his, in his piles"]);
    expect(got.unread).toEqual(["its later sending is not read to its rest"]);
    expect(got.own[0]).toBe("its later sending 900 is not the dealer's (unclassified)");
  });

  it("RED CONTROL, THE HOLDER OUTWAITS THE LIMIT (B8982, the lead's mail of 3:43 PM): the hold ends on the limit, the stack goes with no hand, the roll alone is stamped anew later: all six are NOT whole and what the stack did is named", () => {
    const after = { tick: 1100, alone: true, air: 42, mm: 905, rest: 1145 };
    const rows = [wRoll(), ...IDS.map((id) => wChange(id, { held: { ...wChange(id).held!, to: 1099, after } })), aRoll({ sent: 1235, letGo: 1700 })];
    const got = lacksIn(rows);
    console.log(`ROLLROUTES withdrawn, the limit outwaited: ${got.join(" | ")}`);
    expect(got[0]).toBe("roll.You.0: withdrawn for the break 500: roll.You.0,stack.You.15,stack.You.16,stack.You.17,stack.You.18,stack.You.19; stamped anew for it: roll.You.0");
    for (const line of got.slice(1)) {
      expect(line).toContain("its hold ended on tick 1100 (+600 from the break) with the roll not handed over: written with NO hand at it, out of the dealer's hand and not lying on 42 ticks, 905 mm, lying +645");
      expect(line).toContain("no later sending of it");
    }
    expect(got.length).toBe(6);
  });

  // HELD PAST THE LIMIT WHILE THE PLAYER STILL HAS THE ROLL (the lead's B9302, Dec 16, 2026: "Take B ... No change
  // should travel on its own"). CONSTRUCTED: the break 500, the limit 1100, the player lets the roll go late, all
  // six are stamped anew on 1235 and that sending is whole.
  it("PAST THE LIMIT, CONSTRUCTED: held to 1234 with its roll in the player's hand or falling on every tick past 1100 lacks nothing; RED: its roll not read, read on too few ticks, or in no hand and not falling on 3 of them", () => {
    const late = (past: Partial<NonNullable<RouteRow["held"]>>): RouteRow[] =>
      [wRoll({ held: { ...wRoll().held!, missed: 620 } }), ...IDS.map((id) => wChange(id, { held: { ...wChange(id).held!, ticks: 615, to: 1234, ...past } })), aRoll({ sent: 1235, letGo: 1400 }), ...IDS.map((id) => aChange(id, { sent: 1235, letGo: 1440 }))];
    const of = (rows: RouteRow[]) => heldBackLacks(rows.find((r) => r.id === "stack.You.15" && r.sent === 500)!, rows, "Sal", MEN, 5, 600, dealerLacks);
    const whole = late({ past: 135, pastHeld: 129, pastFall: 6, pastFree: 0 });
    expect(lacksIn(whole)).toEqual(["roll.You.0: whole", ...IDS.map((id) => `${id}: whole`)]);
    expect(of(late({}))).toEqual(["held back to tick 1234, at or past its limit 1100"]);
    expect(of(late({ past: 100, pastHeld: 100, pastFall: 0, pastFree: 0 }))).toEqual(["held back to tick 1234, at or past its limit 1100: its roll was read on 100 of those 135 ticks (counted 100)"]);
    expect(of(late({ past: 135, pastHeld: 120, pastFall: 6, pastFree: 0 }))).toEqual(["held back to tick 1234, at or past its limit 1100: its roll was read on 126 of those 135 ticks (counted 135)"]);
    expect(of(late({ past: 135, pastHeld: 126, pastFall: 6, pastFree: 3 }))).toEqual(["held back to tick 1234, past its limit 1100, on 3 of 135 ticks with its roll in no hand of the player's and not falling"]);
    // One tick with the roll at rest is the rule's own only as the hold's last tick, stamped anew on the next one.
    expect(lacksIn(late({ past: 135, pastHeld: 128, pastFall: 6, pastFree: 1, pastFreeAt: 1234 }))).toEqual(["roll.You.0: whole", ...IDS.map((id) => `${id}: whole`)]);
    expect(of(late({ past: 135, pastHeld: 128, pastFall: 6, pastFree: 1, pastFreeAt: 1200 }))).toEqual(["held back to tick 1234, past its limit 1100, on 1 of 135 ticks with its roll in no hand of the player's and not falling"]);
    expect(of(late({ past: 135, pastHeld: 127, pastFall: 6, pastFree: 2, pastFreeAt: 1234 }))).toEqual(["held back to tick 1234, past its limit 1100, on 2 of 135 ticks with its roll in no hand of the player's and not falling"]);
    expect(of(late({ past: 135, pastHeld: 128, pastFall: 6, pastFree: 1, pastFreeAt: 1234 }).map((r) => (r.sent === 1235 ? { ...r, sent: 1240 } : r)))).toEqual(["held back to tick 1234, past its limit 1100, on 1 of 135 ticks with its roll in no hand of the player's and not falling"]);
    // And with no later sending it is never whole, however long the roll is held (OPEN, not a pass).
    expect(of(late({ past: 135, pastHeld: 135, pastFall: 0, pastFree: 0 }).filter((r) => !r.again))).toEqual(["no later sending of it (it is still withdrawn at the end of the read: OPEN, not a pass)"]);
  });

  // LET GO OUT OF THE DEALER'S REACH, BOUNDED (the lead's B9380, B9504: "bounded proof with positive and negative
  // controls"). CONSTRUCTED on the numbers MEASURED in the played run (seed 1987, LAY_AT 400,200; ticks moved so the
  // break is 500): the roll let go 1172, lying 1189 (one tick unmarked), marked 1190, leaves 1196, lies again 1233,
  // all six stamped anew 1234: 54 falling, 8 free (7 marked, 1 not, the tick before the mark), 62 from the let go.
  it("OUT OF THE DEALER'S REACH, CONSTRUCTED: marked free ticks and the one before the mark lack nothing within the cap; RED: no mark, two unmarked, an unmarked tick elsewhere, no sending on the next tick, no let go written, one tick over the cap (before the limit too)", () => {
    const out = (past: Partial<NonNullable<RouteRow["held"]>>, anew = 1234): RouteRow[] =>
      [wRoll({ held: { ...wRoll().held!, missed: 620 } }), ...IDS.map((id) => wChange(id, { held: { ...wChange(id).held!, ticks: 614, to: 1233, past: 134, pastHeld: 72, pastFall: 54, pastFree: 8, pastFreeAt: 1233, pastOut: 7, pastBareAt: 1189, outAt: 1190, outLetGo: 1172, ...past } })), aRoll({ sent: anew, letGo: anew + 165 }), ...IDS.map((id) => aChange(id, { sent: anew, letGo: anew + 205 }))];
    const of = (rows: RouteRow[]) => heldBackLacks(rows.find((r) => r.id === "stack.You.15" && r.sent === 500)!, rows, "Sal", MEN, 5, 600, dealerLacks);
    // POSITIVE
    expect(lacksIn(out({}))).toEqual(["roll.You.0: whole", ...IDS.map((id) => `${id}: whole`)]);
    expect(of(out({ pastOut: 8, pastBareAt: undefined }))).toEqual([]);
    // at the cap exactly: let go 1144, 90 ticks to the sending
    expect(of(out({ outLetGo: 1144, past: 134, pastHeld: 44, pastFall: 82 }))).toEqual([]);
    // NEGATIVE
    // no mark of the table's on the roll (no reading of his reach, REACH_OFF): as it always was
    expect(of(out({ outAt: undefined, outLetGo: undefined, pastOut: undefined, pastBareAt: undefined }))).toEqual(["held back to tick 1233, past its limit 1100, on 8 of 134 ticks with its roll in no hand of the player's and not falling"]);
    expect(of(out({ pastOut: 6 }))[0]).toContain("on 2 of 134 ticks with its roll in no hand of the player's, not falling and with no mark of lying out of the dealer's reach");
    expect(of(out({ pastBareAt: 1180 }))[0]).toContain("on 1 of 134 ticks with its roll in no hand of the player's, not falling and with no mark of lying out of the dealer's reach (the mark 1190, the last such tick 1180)");
    expect(of(out({}, 1240))[0]).toContain("no sending is stamped anew on the tick after the roll last lay in no hand (1233)");
    expect(of(out({ pastFreeAt: 1230 }))[0]).toContain("no sending is stamped anew on the tick after the roll last lay in no hand (1230)");
    expect(of(out({ outLetGo: undefined }))).toEqual(["its roll is marked out of the dealer's reach (1190) with no tick of its let go written"]);
    expect(of(out({ outLetGo: 1143, pastHeld: 43, pastFall: 83 }))).toEqual(["its roll was let go out of the dealer's reach on tick 1143 (the mark 1190) and the change was still held back 91 ticks after: over the hard cap 90"]);
    // locked out of his reach (sent once, still not reached): free and marked for 300 ticks, never whole
    expect(of(out({ outLetGo: 934, pastHeld: 0, pastFall: 54, pastFree: 80, pastOut: 79 }))).toEqual(["its roll was let go out of the dealer's reach on tick 934 (the mark 1190) and the change was still held back 300 ticks after: over the hard cap 90"]);
    // BEFORE THE LIMIT the cap holds too: held to 899, nothing past 1100, let go 700
    const early = [wRoll({ held: { ...wRoll().held!, missed: 620 } }), ...IDS.map((id) => wChange(id, { held: { ...wChange(id).held!, ticks: 280, to: 899, outAt: 720, outLetGo: 700 } })), aRoll({ sent: 900, letGo: 1065 }), ...IDS.map((id) => aChange(id, { sent: 900, letGo: 1105 }))];
    expect(of(early)).toEqual(["its roll was let go out of the dealer's reach on tick 700 (the mark 720) and the change was still held back 200 ticks after: over the hard cap 90"]);
    expect(of(early.map((r) => (r.held && r.kind !== "roll_in" ? { ...r, held: { ...r.held, outLetGo: 810 } } : r)))).toEqual([]);
  });

  it("the roll withdrawn with none of its change (some of it was out already, rollways.ts `missed`) is asked for the roll alone; a mark on a man's own piece, or on the dealer's piece with an own mark, is UNCLASSIFIED", () => {
    const rows = [wRoll(), aRoll(), ...IDS.map((id) => aChange(id, { sent: 500, again: undefined }))];
    expect(routesOf(rows, "Sal", MEN).heldback.map((r) => r.id)).toEqual(["roll.You.0"]);
    expect(heldBackLacks(rows[0]!, rows, "Sal", MEN, 5, 600, dealerLacks)).toEqual([]);
    expect(routeOf(ownRoll({ held: wRoll().held }), "Sal", MEN)).toBe("unclassified");
    expect(routeOf(wRoll({ own: ownRoll().own }), "Sal", MEN)).toBe("unclassified");
  });
});

// THE DEALER'S OWN ROLL (the lead's B9601, B9616 and B9617, Dec 16, 2026: "Only unspent residual change goes back to
// its owner/spot pile. Paid stacks rest owner null/spot pot; in the call of six that's all five opened plus the
// separate loose one. Check every one. Preserve own-break, touch, exclusion of others and change verification").
// CONSTRUCTED rows with the numbers MEASURED on the joiner's 89ca93237e (tests/table.awardride.test.ts, seed 1987:
// roll.Sal.0 sent 61363, touch +21, let go +24, bone 59.2 mm, four ticks where it lay; Sal.15 to Sal.19 out of the
// roll and Sal.1 that lay, all six "call", at rest no one's in the pot). They show what the reading answers, and
// nothing about the game.
const SAL_LAY = [-0.155, 0.767, -0.34] as const;
const salRoll = (over: Partial<RouteRow> = {}): RouteRow => ({ id: "roll.Sal.0", man: "Sal", kind: "roll_in", sent: 61363, letGo: 61387, steps: "hand", giver: true, grip: Array.from({ length: 4 }, (_, k) => ({ tick: 61384 + k, part: "rides", boneMm: 59.2, at: SAL_LAY })), own: { tick: 61364, owner: "Sal", fromHand: false, lay: SAL_LAY }, restOwner: "Sal", restSpot: "gone", ...over });
const paidOut = (n: number, boneMm: number, rideBoneMm: number, over: Partial<OwnPiece> = {}): OwnPiece => ({ id: `stack.Sal.${n}`, man: "Sal", kind: "call", sent: 61363, letGo: 61400, steps: "hand", giver: true, own: { tick: 61364, owner: null, fromHand: true, lay: SAL_LAY }, restOwner: "null", restSpot: "pot", boneMm, rideBoneMm, ...over });
const FIVE = (): OwnPiece[] => [paidOut(15, 52.8, 53.4), paidOut(16, 47.2, 47.8), paidOut(17, 41.7, 42.4), paidOut(18, 36.4, 37.2), paidOut(19, 31.3, 32.2)];
const loose = (over: Partial<OwnPiece> = {}): OwnPiece => paidOut(1, 57.4, 57.4, { own: { tick: 61364, owner: null, fromHand: false, lay: SAL_LAY }, ...over });
const unspent = (n: number, man = "Sal", over: Partial<OwnPiece> = {}): OwnPiece => ({ id: `stack.${man}.${n}`, man, kind: "change_out", sent: 61363, letGo: 61400, steps: "hand", giver: true, own: { tick: 61364, owner: man, fromHand: true, lay: SAL_LAY }, restOwner: man, restSpot: "pile", boneMm: 40, rideBoneMm: 41, ...over });

describe("the dealer's own roll is his own break, asked all the own route asks; his stamp with the mark on anything else is still no route (B9617); CONSTRUCTED rows", () => {
  it("POSITIVE: his own roll, with the mark, his by its id and its owner, is on the own route and lacks nothing; with no mark it is the dealer's route as it was", () => {
    expect(routeOf(salRoll(), "Sal", MEN)).toBe("own");
    expect(ownLacks(salRoll(), 60)).toEqual([]);
    expect(ownOwnerFaults("Sal", "Sal", "roll.Sal.0", "Sal")).toEqual([]);
    // NEGATIVE CONTROL, THE MARK TAKEN OFF: not on the own route. It is the dealer's, and that route asks a roll CARRIED
    // (tests/table.awardride.test.ts, `rollLacks`: his exchange in place is "not carried in the grip" there).
    expect(routeOf(salRoll({ own: undefined }), "Sal", MEN)).toBe("dealer");
    expect(ownLacks(salRoll({ own: undefined }), 60)).toEqual(["no mark of an own break"]);
  });

  it("NEGATIVE CONTROLS, EXCLUSION OF OTHERS: the dealer's stamp with an own mark on another man's roll, on a roll whose owner is not read as his, on a piece of another seat, or on a withdrawn sending is UNCLASSIFIED, and OWNER names it", () => {
    const others = [
      salRoll({ id: "roll.Vince.0", own: { tick: 61364, owner: "Vince", fromHand: false, lay: SAL_LAY } }),
      salRoll({ id: "roll.Vince.0" }),
      salRoll({ own: { tick: 61364, owner: "Vince", fromHand: false, lay: SAL_LAY } }),
      salRoll({ own: { tick: 61364, owner: null, fromHand: false, lay: SAL_LAY } }),
      salRoll({ id: "roll.You.0", own: { tick: 61364, owner: "You", fromHand: false, lay: SAL_LAY } }),
      salRoll({ held: { broke: 61364, ticks: 3 } }),
      unspent(18, "Vince", { man: "Sal" }),
    ];
    expect(others.map((r) => routeOf(r, "Sal", MEN))).toEqual(others.map(() => "unclassified"));
    // His own change (a stack of his, the mark, his stamp) is on the own route; a man's own stays the own route.
    expect([routeOf(unspent(18), "Sal", MEN), routeOf(ownRoll(), "Sal", MEN), routeOf(ownChange(), "Sal", MEN)]).toEqual(["own", "own", "own"]);
    const s = routesOf([salRoll(), ...others.map((r, k) => ({ ...r, sent: 70000 + k }))], "Sal", MEN);
    expect([s.own.length, s.unclassified.length, s.dealer.length, s.missing, s.twice.length]).toEqual([1, 7, 0, [], 0]);
    // OWNER (the stationary exchange's line): the dealer's stamp on another's roll, or on one with no owner read.
    expect(ownOwnerFaults("Sal", "Sal", "roll.Vince.0", "Vince")).toEqual(["OWNER the stamp's man Sal, the roll's owner Vince", "OWNER the stamp's man is the dealer and the roll's owner is Vince: the dealer's own break is of his own roll alone", "OWNER roll.Vince.0 is not a roll of Sal's"]);
    expect(ownOwnerFaults("Sal", "Sal", "roll.Sal.0", null)).toEqual(["OWNER the stamp's man is the dealer and the roll's owner is null: the dealer's own break is of his own roll alone"]);
    expect(ownOwnerFaults("Sal", "Sal", "roll.Vince.0", "Sal")).toEqual(["OWNER roll.Vince.0 is not a roll of Sal's"]);
    // A man who is not the dealer: word for word what was asked before.
    expect(ownOwnerFaults("Vince", "Sal", "roll.Vince.0", "Vince")).toEqual([]);
    expect(ownOwnerFaults("Vince", "Sal", "roll.Vince.0", null)).toEqual([]);
    expect(ownOwnerFaults("Vince", "Sal", "roll.Donnie.0", "Donnie")).toEqual(["OWNER the stamp's man Vince, the roll's owner Donnie", "OWNER roll.Donnie.0 is not a roll of Vince's"]);
  });

  it("THE MONEY, POSITIVE: the call of six (all five out of the roll and the loose one paid, no one's, in the pot), and a push of three with two unspent back in his piles, lack nothing", () => {
    expect(ownMoneyLacks(salRoll(), [...FIVE(), loose()], 5, 60)).toEqual([]);
    expect(ownMoneyLacks(salRoll(), [...FIVE().slice(0, 3), unspent(18), unspent(19)], 5, 60)).toEqual([]);
  });

  it("THE MONEY, NEGATIVE CONTROLS: every stack is checked; each one fault is named", () => {
    const five = (i: number, over: Partial<OwnPiece>) => FIVE().map((x, k) => (k === i ? { ...x, ...over } : x));
    // A paid stack out of the roll back in his pile; each of the five in turn.
    for (let i = 0; i < 5; i++) expect(ownMoneyLacks(salRoll(), [...five(i, { restOwner: "Sal", restSpot: "pile" }), loose()], 5, 60)).toEqual([`REST stack.Sal.${15 + i} (paid, out of the roll) rests owner Sal, spot pile: a paid stack is no one's, in the pot`]);
    // The loose one back in his pile; in the pot but still his; never read to its rest.
    expect(ownMoneyLacks(salRoll(), [...FIVE(), loose({ restOwner: "Sal", restSpot: "pile" })], 5, 60)).toEqual(["REST stack.Sal.1 (paid, it lay) rests owner Sal, spot pile: a paid stack is no one's, in the pot"]);
    expect(ownMoneyLacks(salRoll(), [...FIVE(), loose({ restOwner: "Sal", restSpot: "pot" })], 5, 60)).toEqual(["REST stack.Sal.1 (paid, it lay) rests owner Sal, spot pot: a paid stack is no one's, in the pot"]);
    expect(ownMoneyLacks(salRoll(), [...five(2, { restOwner: undefined, restSpot: undefined }), loose()], 5, 60)).toEqual(["REST stack.Sal.17 (paid, out of the roll) is not read to its rest"]);
    // Unspent change in the pot, another's, or not read.
    expect(ownMoneyLacks(salRoll(), [...FIVE().slice(0, 3), unspent(18, "Sal", { restOwner: "null", restSpot: "pot" }), unspent(19)], 5, 60)).toEqual(["REST stack.Sal.18 (unspent change) rests owner null, spot pot: unspent change is Sal's, in his piles"]);
    expect(ownMoneyLacks(salRoll(), [...FIVE().slice(0, 3), unspent(18, "Sal", { restOwner: "Vince" }), unspent(19)], 5, 60)).toEqual(["REST stack.Sal.18 (unspent change) rests owner Vince, spot pile: unspent change is Sal's, in his piles"]);
    expect(ownMoneyLacks(salRoll(), [...FIVE().slice(0, 3), unspent(18, "Sal", { restOwner: undefined }), unspent(19)], 5, 60)).toEqual(["REST stack.Sal.18 (unspent change) is not read to its rest"]);
    // The count: four out of a roll worth five; six.
    expect(ownMoneyLacks(salRoll(), [...FIVE().slice(0, 4), loose()], 5, 60)).toEqual(["COUNT 4 stacks out of the roll (paid 4, unspent 0) for a roll worth 5"]);
    expect(ownMoneyLacks(salRoll(), [...FIVE(), unspent(20), loose()], 5, 60)).toEqual(["COUNT 6 stacks out of the roll (paid 5, unspent 1) for a roll worth 5"]);
    // The touch: no steps of his hand; over the bar at the touch (the first cut's 61.3 / 62.6); over it on the ride alone; never touched; the loose one (65.8).
    expect(ownMoneyLacks(salRoll(), [...five(0, { steps: "alone" }), loose()], 5, 60)).toEqual(["TOUCH stack.Sal.15 has no hand's steps (alone)"]);
    expect(ownMoneyLacks(salRoll(), [...five(0, { boneMm: 61.3, rideBoneMm: 62.6 }), loose()], 5, 60)).toEqual(["TOUCH stack.Sal.15 no bone of Sal's within 60 mm: at its touch 61.3 mm, on its ride most 62.6 mm"]);
    expect(ownMoneyLacks(salRoll(), [...five(4, { rideBoneMm: 60.1 }), loose()], 5, 60)).toEqual(["TOUCH stack.Sal.19 no bone of Sal's within 60 mm: at its touch 31.3 mm, on its ride most 60.1 mm"]);
    expect(ownMoneyLacks(salRoll(), [...five(1, { boneMm: NaN, rideBoneMm: 0 }), loose()], 5, 60)).toEqual(["TOUCH stack.Sal.16 no bone of Sal's within 60 mm: at its touch NaN mm, on its ride most 0.0 mm"]);
    expect(ownMoneyLacks(salRoll(), [...FIVE(), loose({ boneMm: 65.8, rideBoneMm: 65.8 })], 5, 60)).toEqual(["TOUCH stack.Sal.1 no bone of Sal's within 60 mm: at its touch 65.8 mm, on its ride most 65.8 mm"]);
    // The bar itself is not widened: exactly 60 passes, as in the question asked of Vince and Donnie.
    expect(ownMoneyLacks(salRoll(), [...five(0, { boneMm: 60, rideBoneMm: 60 }), loose()], 5, 60)).toEqual([]);
  });
});
