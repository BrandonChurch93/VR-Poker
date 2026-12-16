// A STACK THAT COMES BACK IS WRITTEN TO THE DEALER'S GESTURE TO ITS OWN SEAT (the lead's B8483, Dec 16, 2026: "each
// take_back stamped to its real destination in table/handsteps.ts stampMen; the two distinct full 52-tick gestures
// must not attach all stacks to the first").
// The game can give stacks back to two seats on one tick (the player all in for less: every man who put in more
// gets his extra back). The dealer answers each with a gesture of its own, one after the other: "slide stacks back"
// to another seat (that seat first in its args), "take stacks back" to himself (src/scenes/sal/puppet/respond.ts).
// BEFORE (MEASURED on cdfa544d27 with the men's 00212607b1 joined, night.first seed 5 with hand 4's first deal made,
// tests/table.awardride GIVE=Sal=top,You=pair TIE_HAND=4): tick 26670, three stacks to Donnie and one to Sal; all
// four were written +2 with "slide stacks back" (to Donnie), the one that is Sal's own with it.
// AFTER: the one that is Sal's is written +26 with "take stacks back" (the same run); seed 26 as played, tick 21381,
// one to Donnie +3 "slide stacks back", one to Sal +27 "take stacks back".
// Made things and made men: the stamp alone. Asserted by ticks. Nothing here is read in a headset (Headset: UNKNOWN).
import { describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { BACK_CARRY_MOST, BACK_WAIT_MOST_SECONDS, moveOf, stampGroup, stampMen, stampMove, stampTop, unstampMove } from "../src/scenes/table/handsteps";

const clock = clockNumbers();
const WAIT = 4;
const aStack = (id: string): Thing => ({ id, kind: "stack", p: [0.02, 0.773, 0.05], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], where: "table", heldBy: null, owner: null, asleep: false, data: {} }) as unknown as Thing;
type Order = { action: string; args: (string | number)[]; ticks: number };
const sal = (action: string, args: (string | number)[], actionSince: number, queue: Order[] = [], ticks = 52) =>
  ({ Sal: { action, variant: 0, actionSince, actionUntil: actionSince + ticks, args, queue } }) as never;
const back = (id: string, to: string, tick: number, nth = 0): Thing => {
  const t = aStack(id);
  stampMove(t, { seat: "Sal", kind: "take_back", nth, of: 0, to }, tick);
  return t;
};
const written = (t: Thing) => [t.data.mvAction, t.data.mvArgs, t.data.mvSince, t.data.mvUntil, t.data.mvKnown];

describe("a stack that comes back is written to the dealer's gesture to its own seat", () => {
  it("two seats on one tick, one of them the dealer: each to its own gesture, the second when he begins it", () => {
    const d = back("stack.Donnie.7", "Donnie", 7000);
    const s = back("stack.You.7", "Sal", 7000, 1);
    expect([d.data.mvTo, s.data.mvTo]).toEqual(["Donnie", "Sal"]);
    // He is still at what he did before: both wait.
    stampMen([d, s], sal("sip", [], 6900, [], 300), 7001, clock.tickHz, WAIT);
    expect([d.data.mvSince, s.data.mvSince]).toEqual([undefined, undefined]);
    // His first gesture begins, the second waits in his queue.
    const first = sal("slide stacks back", ["Donnie"], 7002, [{ action: "take stacks back", args: [], ticks: 52 }]);
    for (let tick = 7002; tick < 7054; tick++) stampMen([d, s], first, tick, clock.tickHz, WAIT);
    expect(written(d)).toEqual(["slide stacks back", '["Donnie"]', 7002, 7054, 7002]);
    expect([s.data.mvSince, s.data.mvAction, s.data.mvAlone]).toEqual([undefined, undefined, undefined]);
    // His second begins: the stack that is his own is written to it, with its own start and end.
    stampMen([d, s], sal("take stacks back", [], 7054), 7054, clock.tickHz, WAIT);
    expect(written(s)).toEqual(["take stacks back", "[]", 7054, 7106, 7054]);
    // The first is cut by the second as any move is by his next action; the second is not.
    expect([d.data.mvCut, s.data.mvCut]).toEqual([7054, null]);
  });
  it("two other seats on one tick: the same gesture twice, told apart by the seat in its args", () => {
    const v = back("stack.Vince.3", "Vince", 9000);
    const d = back("stack.Donnie.4", "Donnie", 9000, 1);
    const first = sal("slide stacks back", ["Vince"], 9001, [{ action: "slide stacks back", args: ["Donnie"], ticks: 52 }]);
    for (let tick = 9001; tick < 9053; tick++) stampMen([v, d], first, tick, clock.tickHz, WAIT);
    expect(written(v)).toEqual(["slide stacks back", '["Vince"]', 9001, 9053, 9001]);
    expect(d.data.mvSince).toBe(undefined);
    stampMen([v, d], sal("slide stacks back", ["Donnie"], 9053), 9053, clock.tickHz, WAIT);
    expect(written(d)).toEqual(["slide stacks back", '["Donnie"]', 9053, 9105, 9053]);
  });
  it("no gesture of his for it, doing or waiting: written after the usual wait with what he does, as before", () => {
    const t = back("stack.Vince.9", "Vince", 3000);
    const other = sal("sip", [], 2900, [], 300);
    for (let tick = 3000; tick < 3000 + WAIT; tick++) stampMen([t], other, tick, clock.tickHz, WAIT);
    expect(t.data.mvSince).toBe(undefined);
    stampMen([t], other, 3000 + WAIT, clock.tickHz, WAIT);
    expect(written(t)).toEqual(["sip", "[]", 2900, 3200, 3000 + WAIT]);
  });
  // CHANGED (the lead's B8560, Dec 16, 2026: "variable queue wait based on actual queue length with an explicit
  // finite tick limit using the longest legal sequence, not swallowing a timeout"). It read: waits
  // BACK_WAIT_SECONDS (180 ticks) at most. Now: while its gesture is in his queue it waits, 516 ticks at the most
  // (the 180 and the gestures of the longest legal return, 116 + 52 + 68 + 100), and a wait that ends at that
  // limit is written on the stack (`mvWaitOut`).
  it("its gesture waits in his queue and never begins: the stack waits BACK_WAIT_MOST_SECONDS at most, then is written with what he does, and the limit is said on it", () => {
    const t = back("stack.You.2", "Sal", 5000);
    const stuck = sal("top up", [], 4990, [{ action: "take stacks back", args: [], ticks: 52 }], 600);
    const most = Math.round(BACK_WAIT_MOST_SECONDS * clock.tickHz);
    expect(most).toBe(180 + 116 + 52 + 68 + 100);
    for (let tick = 5000; tick < 5000 + most; tick++) stampMen([t], stuck, tick, clock.tickHz, WAIT);
    expect([t.data.mvSince, t.data.mvWaitOut]).toEqual([undefined, undefined]);
    stampMen([t], stuck, 5000 + most, clock.tickHz, WAIT);
    expect([t.data.mvAction, t.data.mvSince, t.data.mvKnown, t.data.mvWaitOut]).toEqual(["top up", 4990, 5000 + most, 5000 + most]);
    // A gesture that is in his queue no more ends the wait at once, with nothing said: as it was.
    const u = back("stack.You.3", "Sal", 5000);
    stampMen([u], sal("top up", [], 4990, [], 600), 5000 + WAIT, clock.tickHz, WAIT);
    expect([u.data.mvAction, u.data.mvWaitOut]).toEqual(["top up", undefined]);
  });
  it("a gesture of the same name to another seat is not its own: to Donnie does not ride a slide to the player", () => {
    const t = back("stack.Donnie.1", "Donnie", 6000);
    const toYou = sal("slide stacks back", ["You"], 6001, [{ action: "slide stacks back", args: ["Donnie"], ticks: 52 }]);
    for (let tick = 6001; tick < 6053; tick++) stampMen([t], toYou, tick, clock.tickHz, WAIT);
    expect(t.data.mvSince).toBe(undefined);
  });
  it("a stack taken back with no seat written (a man's own kept cash): written with his action at once, as before", () => {
    const t = aStack("stack.Vince.5");
    stampMove(t, { seat: "Sal", kind: "take_back", nth: 0, of: 1 }, 4000);
    expect("mvTo" in t.data).toBe(false);
    stampMen([t], sal("slide stacks back", ["Donnie"], 4000, [{ action: "take stacks back", args: [], ticks: 52 }]), 4000, clock.tickHz, WAIT);
    expect(written(t)).toEqual(["slide stacks back", '["Donnie"]', 4000, 4052, 4000]);
  });
  // THE GROUP OF A RETURN (the lead's B8528, B8534, Dec 16, 2026): the one hand that takes a return of more than one
  // has to be over every stack of it; its giver is asked one stack at a time, so each carries the places of all.
  it("a return of three to one seat: every stack's move gives the same frozen list, where all three lay, in the order they go; a return of one gives none", () => {
    const lay: [number, number, number][] = [[0.047, 0.773, -0.069], [-0.063, 0.779, -0.046], [0.017, 0.773, 0.063]];
    // Stamped in the order chosen, the highest second: the order they go is by nth, as money.ts gives it.
    const three = lay.map((p, i) => {
      const t = aStack(`stack.G.${i}`);
      t.p = [...p];
      stampMove(t, { seat: "Sal", kind: "take_back", nth: [1, 0, 2][i]!, of: 3, to: "Donnie" }, 8000);
      return t;
    });
    stampTop(three);
    stampGroup(three, [0.332, 0.073]);
    const one = back("stack.G.9", "Sal", 8000);
    stampTop([one]);
    stampGroup([one]);
    expect("mvGroup" in one.data, "a return of one").toBe(false);
    // No move before his gesture is written; then each gives the group.
    expect(moveOf(three[0]!, [0.3, 0.773, 0.07])).toBe(null);
    stampMen([...three, one], sal("slide stacks back", ["Donnie"], 8001, [{ action: "take stacks back", args: [], ticks: 52 }]), 8001, clock.tickHz, WAIT);
    const moves = three.map((t) => moveOf(t, [0.3, 0.773, 0.07])!);
    const want = [lay[1], lay[0], lay[2]];
    for (const m of moves) {
      expect(m.group, `${m.thing}: the froms of all three, nth 0 first`).toEqual(want);
      expect(m.group, `${m.thing}: the same list on each`).toBe(moves[0]!.group);
      expect(Object.isFrozen(m.group) && m.group!.every((p) => Object.isFrozen(p)), `${m.thing}: no giver writes in it`).toBe(true);
      expect(m.group![m.nth], `${m.thing}: its own place is the group's at its nth`).toEqual(m.from);
      expect(m.top, `${m.thing}: the top is the group's first`).toEqual(m.group![0]);
      expect(m.groupTo, `${m.thing}: where the first of the group lands, on each`).toEqual([0.332, 0.073]);
    }
    stampMen([one], sal("take stacks back", [], 8053), 8053, clock.tickHz, WAIT);
    expect(moveOf(one, [-0.31, 0.773, -0.34])!.group, "a return of one: no group on the move").toBe(undefined);
    expect(moveOf(one, [-0.31, 0.773, -0.34])!.groupTo, "a return of one: no group's landing").toBe(undefined);
    // Its next way is nobody's: the group goes with the stamp.
    unstampMove(three[0]!);
    expect(["mvGroup", "mvGroupX", "mvGroupZ"].filter((k) => k in three[0]!.data)).toEqual([]);
  });

  // CARRIES (the lead's B8553 and B8560, Dec 16, 2026: "cap based on reachable returns, include the 5 stack and
  // over-cap boundary tests"; "Verify the 6/2/4 distribution and show no starvation"). The men's builder's dealer
  // takes five stacks at the most in one gesture and orders a return of more as carries one after the other
  // (respond.ts, backCarries: 6 is [seat, 5] then [seat, 1]; a gesture of m stacks is 52 + 16 x (m - 1) ticks).
  const some = (n: number, to: string, first: number, idOf = (i: number) => `stack.${to}.${i}`): Thing[] => {
    const all = Array.from({ length: n }, (_, i) => {
      const t = aStack(idOf(i));
      t.p = [0.01 * i, 0.773 + 0.006 * (n - 1 - i), -0.05];
      stampMove(t, { seat: "Sal", kind: "take_back", nth: i, of: n, to }, first);
      return t;
    });
    stampTop(all);
    return all;
  };
  const landOf = (t: Thing): [number, number] => [0.3 + Number(t.data.mvNth) * 0.001, 0.07];
  it("five to one seat: one carry, one list of five; six: the first five one list, the sixth the second carry with no list, each landing its own carry's first", () => {
    expect(BACK_CARRY_MOST).toBe(5);
    const five = some(5, "Donnie", 9000);
    stampGroup(five, landOf);
    expect(five.map((t) => [t.data.mvCarry, JSON.parse(String(t.data.mvGroup)).length, t.data.mvGroupX])).toEqual([0, 1, 2, 3, 4].map(() => [undefined, 5, 0.3]));
    const six = some(6, "Donnie", 9000);
    stampGroup(six, landOf);
    expect(six.map((t) => [t.data.mvCarry, typeof t.data.mvGroup === "string" ? JSON.parse(t.data.mvGroup).length : 0, t.data.mvGroupX])).toEqual([[0, 5, 0.3], [0, 5, 0.3], [0, 5, 0.3], [0, 5, 0.3], [0, 5, 0.3], [1, 0, undefined]]);
    // The top of the second carry is its own first stack, not one that went with the first.
    expect([six[5]!.data.mvTx, six[5]!.data.mvTy, six[5]!.data.mvTz]).toEqual([six[5]!.data.mvFx, six[5]!.data.mvFy, six[5]!.data.mvFz]);
    // A roll worth five and a stack, worth six: two gestures are ordered, and the second has the stack under it.
    const two = some(2, "Donnie", 9000);
    stampGroup(two, landOf, (t) => (t === two[0] ? 5 : 1));
    expect(two.map((t) => [t.data.mvCarry, "mvGroup" in t.data])).toEqual([[0, false], [1, false]]);
    // Seven stacks: five and two, the second carry its own list of two and its own landing.
    const seven = some(7, "Donnie", 9000);
    stampGroup(seven, landOf);
    expect(seven.slice(5).map((t) => [t.data.mvCarry, JSON.parse(String(t.data.mvGroup)), t.data.mvGroupX])).toEqual([5, 6].map(() => [1, [[0.05, 0.779, -0.05], [0.06, 0.773, -0.05]], 0.305]));
  });
  // WHERE EACH LANDS (the lead's B8594; agreed with the men's builder, Dec 16, 2026, 6:31 AM MT): a hand that still
  // has a stack of the return keeps it clear of the places the others land, so each stack carries them all.
  it("the landings of a group: told each stack's landing, every stack's move gives the same frozen list of them in the group's order, a carry its own; told one place only, or one stack, none; it goes with the stamp", () => {
    const seven = some(7, "Donnie", 9000);
    stampGroup(seven, landOf);
    expect(moveOf(seven[0]!, [0.3, 0.773, 0.07]), "no move before his gesture is written").toBe(null);
    stampMen(seven, sal("slide stacks back", ["Donnie", 5], 9001, [{ action: "slide stacks back", args: ["Donnie", 2], ticks: 68 }], 116), 9001, clock.tickHz, WAIT);
    const first = seven.slice(0, 5).map((t) => moveOf(t, [0.3, 0.773, 0.07])!);
    for (const m of first) {
      expect(m.groupLands, `${m.thing}: where each of its carry lands, in the order they go`).toEqual([0, 1, 2, 3, 4].map((n) => [0.3 + n * 0.001, 0.07]));
      expect(m.groupLands, `${m.thing}: the same list on each`).toBe(first[0]!.groupLands);
      expect(m.groupLands!.length, `${m.thing}: one for each place of the group`).toBe(m.group!.length);
      expect(Object.isFrozen(m.groupLands) && m.groupLands!.every((p) => Object.isFrozen(p)), `${m.thing}: no giver writes in it`).toBe(true);
      expect(m.groupLands![0], `${m.thing}: the first's is the group's landing`).toEqual(m.groupTo);
    }
    // The second carry's two are stamped to the second gesture: their own two landings.
    expect(seven.slice(5).map((t) => JSON.parse(String(t.data.mvGroupLands))), "the second carry: its own two").toEqual([5, 6].map(() => [[0.305, 0.07], [0.306, 0.07]]));
    // Told one place for the group only: no list (the hand has the first's landing alone, `groupTo`).
    const three = some(3, "Vince", 9000);
    stampGroup(three, [0.332, 0.073]);
    expect(three.map((t) => "mvGroupLands" in t.data), "one place told").toEqual([false, false, false]);
    // One stack: none.
    const one = some(1, "Vince", 9000);
    stampGroup(one, landOf);
    expect("mvGroupLands" in one[0]!.data, "a return of one").toBe(false);
    // Its next way is nobody's: the list goes with the stamp.
    unstampMove(seven[0]!);
    expect("mvGroupLands" in seven[0]!.data, "after the stamp is taken off").toBe(false);
  });
  it("six to Donnie, two to Vince, four to himself on one tick (the longest legal return): each stack is written on the first tick of its own gesture, none before, none at the limit; his own four wait 236 ticks", () => {
    const first = 9000;
    const donnie = some(6, "Donnie", first);
    const vince = some(2, "Vince", first);
    const own = some(4, "Sal", first);
    for (const g of [donnie, vince, own]) stampGroup(g, landOf);
    const all = [...donnie, ...vince, ...own];
    // His gestures as the men's builder orders them, one after the other from the tick after the return.
    const orders: Order[] = [
      { action: "slide stacks back", args: ["Donnie", 5], ticks: 116 },
      { action: "slide stacks back", args: ["Donnie", 1], ticks: 52 },
      { action: "slide stacks back", args: ["Vince", 2], ticks: 68 },
      { action: "take stacks back", args: [4], ticks: 100 },
    ];
    const starts = orders.map((_, i) => first + 1 + orders.slice(0, i).reduce((sum, o) => sum + o.ticks, 0));
    const end = starts[3]! + orders[3]!.ticks;
    const knownOn = new Map<string, number>();
    for (let tick = first; tick <= end + 10; tick++) {
      const i = starts.findIndex((s, k) => tick >= s && tick < s + orders[k]!.ticks);
      const man = tick < starts[0]! ? sal("sip", [], first - 100, orders, 101) : i >= 0 ? sal(orders[i]!.action, orders[i]!.args, starts[i]!, orders.slice(i + 1), orders[i]!.ticks) : sal("idle", [], end, [], 16);
      stampMen(all, man, tick, clock.tickHz, WAIT);
      for (const t of all) if (typeof t.data.mvSince === "number" && !knownOn.has(t.id)) knownOn.set(t.id, tick);
    }
    const want = [...donnie.slice(0, 5).map((t) => [t.id, 0]), [donnie[5]!.id, 1], ...vince.map((t) => [t.id, 2]), ...own.map((t) => [t.id, 3])] as [string, number][];
    for (const [id, g] of want) {
      const t = all.find((x) => x.id === id)!;
      expect([t.data.mvAction, t.data.mvArgs, t.data.mvSince, t.data.mvUntil, knownOn.get(id), t.data.mvWaitOut, t.data.mvAlone], id).toEqual([orders[g]!.action, JSON.stringify(orders[g]!.args), starts[g], starts[g]! + orders[g]!.ticks, starts[g], undefined, undefined]);
    }
    expect([starts[1]! - first, starts[2]! - first, starts[3]! - first, end - first]).toEqual([117, 169, 237, 337]);
    expect(Math.round(BACK_WAIT_MOST_SECONDS * clock.tickHz)).toBeGreaterThan(end - first);
  });
});
