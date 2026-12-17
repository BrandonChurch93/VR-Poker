// SCRATCH, ON THE TABLE'S SCRATCH TRIAL (agent/scratch-roll-handed-on-7487d5beca, 66249f3d1a; not an offer, not to
// be joined): A PRICE KEPT OUT OF A ROLL IS HANDED, NOT TAKEN OFF THE FELT (the lead's B9853, B9854 and B9870,
// Dec 16-17, 2026: "a price out of a roll need not visibly lie and inventing a felt take is wrong"; "test the
// original four-stack kept price by actual handed count, zero felt takes/no money.price, plus BOTH genuine
// two-felt-touch controls, same five purchases with extinguisher (last dollar, extend observation through lay and
// exit), and clippers (book 1/night continues)").
//
// tests/shop.pricefirst-hand.test.ts stays as it is written: its four-thing night asks two touches of the last
// price (line 157) and "every stack of the price was taken by his touch"; on this trial the extinguisher's four
// stacks never lie, so that row is RED there and is left RED. This file says the same contract with the two ways
// a stack of a price becomes the house's kept apart:
//   a felt touch   world.things.owedTakes, said with the cue "money.price": a stack lifted off the player's pile
//   handed         the trial's world.things.owedHanded (owedHandedOf, src/scenes/table/owed.ts): a stack kept out
//                  of the roll in the dealer's hand, the house's when the roll is away; no cue, no pile, no felt
// and asks of every price: felt + handed is the price, all of it before its reach, one debit, the order held.
//   night A   camera, boombox, boombox, extinguisher (the first file's night): the extinguisher breaks the roll
//             and its four stacks are handed: no felt touch, no "money.price" between its debit and its reach
//   night B   camera, boombox, boombox, hairspray, extinguisher: the hairspray breaks the roll (two handed); the
//             extinguisher is the control of two genuine felt touches, the player's last dollar; read through the
//             thing lying and the night's exit
//   night C   the same with the clippers last: two genuine felt touches, a stack left, the night goes on
// THE MONEY, every tick of each night: the four seats, the pot and the house are the view's total, and the total
// changes by a man's top-up only.
// Ticks are asserted as order and counts; the ticks themselves are printed as MEASURED, not pinned (a scratch
// trial). Nothing here is a wall second. A headset: UNKNOWN; nothing is called MET.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { owedHandedOf } from "../src/scenes/table/owed";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
const TAKE = "take the money";
const BREAK = "break a roll";
const SEATS = ["Donnie", "You", "Vince", "Sal"] as const;

/** `tick` is the table's own tick of the receipt; `seen` is the tick this file read it on (the clock of debit, reach, slide and lies here). */
interface Receipt { tick: number; seen: number; n: number; left: number; things: string[] }
interface Bought {
  uid: string; what: string; stacks: number; dollars: number;
  debit: number;
  /** Stacks lifted off the felt for this price, and stacks handed out of the roll for it. */
  felt: Receipt[]; handed: Receipt[];
  reach: number | null; slide: number | null; lies: number | null;
  notHeld: number[]; handElsewhere: number[];
  /** The player's dollars on the tick before the debit and on the debit's tick. */
  youBefore: number; youAfter: number;
}
interface NightRead {
  bought: Bought[]; debits: number; rollBroken: number[]; breaks: [number, number][];
  /** Every "money.price" said by the table: its tick. */
  priceCues: number[];
  /** Where each handed stack was seen, tick by tick, from the tick it was made: the set of `where`. */
  handedWhere: Record<string, string[]>;
  /** Ticks on which the money did not add up, in words. */
  money: string[];
  house: [number, number][];
  over: number | null; overWhy: string;
  owedLeft: number; out: number; youEnd: number; youStacksEnd: number; ticks: number;
}

const readNight = (presses: readonly (readonly [number, string])[], ticks: number): NightRead => {
  const take = makeWorldTake({ preset: "night.first", seed: SEED, ticks, script: presses.map(([tick, id]) => ({ tick, presses: [`shop.buy:${id}`] })) } as Parameters<typeof makeWorldTake>[0]);
  const out: NightRead = { bought: [], debits: 0, rollBroken: [], breaks: [], priceCues: [], handedWhere: {}, money: [], house: [], over: null, overWhy: "", owedLeft: 0, out: 0, youEnd: 0, youStacksEnd: 0, ticks };
  let lastFelt = -1, lastHanded = -1, toppedUp = 0, first = -1, youWas = -1;
  const whereSeen = new Map<string, Set<string>>();
  let last: World | null = null;
  for (let t = 0; t <= ticks; t++) {
    const w = worldAt(take, t) as World;
    last = w;
    const sal = w.men.Sal;
    const inTake = (sal.action === TAKE || sal.action === BREAK) && t < sal.actionUntil;
    if (sal.action === BREAK && !out.breaks.some(([a]) => a === sal.actionSince)) out.breaks.push([sal.actionSince, sal.actionUntil]);
    else if (sal.action === BREAK) out.breaks.find(([a]) => a === sal.actionSince)![1] = sal.actionUntil;
    const v = w.game.view;
    for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; stacks?: number; dollars?: number }[]) {
      if (h.kind === "roll_broken") out.rollBroken.push(t);
      if (h.kind === "man_tops_up") toppedUp += Number(h.dollars);
      if (h.kind !== "money_spent" || h.to !== "house") continue;
      out.debits++;
      const held = (w.shop.held ?? []).find((o) => o.item === h.what && !out.bought.some((b) => b.uid === o.uid));
      out.bought.push({ uid: held?.uid ?? "", what: String(h.what), stacks: Number(h.stacks), dollars: Number(h.dollars), debit: t, felt: [], handed: [], reach: null, slide: null, lies: null, notHeld: [], handElsewhere: [], youBefore: youWas, youAfter: v ? v.seats.You.dollars : -1 });
    }
    if (v) {
      const seats = SEATS.reduce((n, s) => n + v.seats[s].dollars, 0);
      const house = v.totalDollars - seats - v.potDollars;
      if (first < 0) first = v.totalDollars;
      if (v.totalDollars !== first + toppedUp) out.money.push(`tick ${t}: the table's total ${v.totalDollars}, not ${first} and the ${toppedUp} topped up`);
      if (house < 0) out.money.push(`tick ${t}: the house holds ${house}`);
      if (out.house.length === 0 || out.house[out.house.length - 1]![1] !== house) out.house.push([t, house]);
      youWas = v.seats.You.dollars;
      if (out.over === null && (v.nightOver || w.game.over)) { out.over = t; out.overWhy = String((v as { nightEndReason?: unknown }).nightEndReason ?? ""); }
    }
    // A receipt is said on its own tick only; the oldest price of that thing not yet received whole is the one it pays.
    const got = (b: Bought): number => [...b.felt, ...b.handed].reduce((n, y) => n + y.n, 0);
    for (const taken of w.things.owedTakes ?? []) {
      if (taken.kind !== "purchase" || taken.tick <= lastFelt) continue;
      const b = out.bought.find((x) => x.what === taken.what && got(x) < x.stacks);
      if (b) b.felt.push({ tick: taken.tick, seen: t, n: taken.things.length, left: taken.left, things: [...taken.things] });
    }
    for (const taken of w.things.owedTakes ?? []) lastFelt = Math.max(lastFelt, taken.tick);
    for (const taken of owedHandedOf(w.things)) {
      if (taken.kind !== "purchase" || taken.tick <= lastHanded) continue;
      const b = out.bought.find((x) => x.what === taken.what && got(x) < x.stacks);
      if (b) b.handed.push({ tick: taken.tick, seen: t, n: taken.things.length, left: taken.left, things: [...taken.things] });
    }
    for (const taken of owedHandedOf(w.things)) lastHanded = Math.max(lastHanded, taken.tick);
    for (const h of w.things.happened as readonly { what: string; cue?: string }[]) if (h.what === "activity" && h.cue === "money.price") out.priceCues.push(t);
    // Every stack the dealer keeps of a roll (the trial's `kept`), from the tick it is made: where it is.
    for (const x of w.things.list) {
      if (!x || x.kind !== "stack" || typeof x.data.kept !== "number") continue;
      let seen = whereSeen.get(x.id);
      if (!seen) { seen = new Set(); whereSeen.set(x.id, seen); }
      seen.add(`${x.where}${x.heldBy ? `:${String(x.heldBy)}` : ""}`);
    }
    for (const b of out.bought) {
      const serve = w.shop.serve?.uid === b.uid ? w.shop.serve : null;
      if (b.reach === null && serve?.phase === "reaching_under") b.reach = t;
      if (b.slide === null && serve?.phase === "sliding") b.slide = t;
      if (b.lies === null && (w.shop.bought ?? []).some((o) => o.uid === b.uid)) b.lies = t;
      if (b.reach === null && t > b.debit) {
        const held = (w.shop.held ?? []).some((o) => o.uid === b.uid);
        const inLine = (w.shop.orders ?? []).some((o) => o.uid === b.uid);
        if (!held || !inLine || w.shop.serve?.uid === b.uid) b.notHeld.push(t);
      }
      if (b.reach !== null && b.lies === null && inTake) b.handElsewhere.push(t);
    }
  }
  const things = last!.things;
  for (const [id, seen] of whereSeen) out.handedWhere[id] = [...seen].sort();
  out.owedLeft = (things.owed ?? []).reduce((n, r) => n + r.stacks, 0);
  out.out = things.list.filter((x) => x.kind === "stack" && x.data.owedKind === "purchase").length;
  out.youEnd = last!.game.view!.seats.You.dollars;
  out.youStacksEnd = things.list.filter((x) => x.kind === "stack" && x.owner === "You" && x.where === "table" && x.data.spot === "pile").length;
  return out;
};

const said = (r: readonly Receipt[]): string => r.map((x) => `${x.tick} (${x.n}, ${x.left} left)`).join(", ") || "none";
const sayOf = (b: Bought): string =>
  `${b.what} (${b.uid}): ${b.stacks} stacks, debit ${b.debit} (the player ${b.youBefore} to ${b.youAfter}), felt ${said(b.felt)}, handed ${said(b.handed)}, reach ${b.reach}, slide ${b.slide}, lies ${b.lies}` +
  (b.lies !== null ? ` (${((b.lies - b.debit) / config.clock.tickHz).toFixed(2)} s after the debit, a measure)` : "");
const sayNight = (name: string, n: NightRead): void => {
  for (const b of n.bought) console.log(`[handed ${name}] MEASURED: ${sayOf(b)}`);
  console.log(`[handed ${name}] MEASURED: roll broken on ${n.rollBroken.join(", ") || "no tick"}; his breaks ${n.breaks.map(([a, b]) => `${a} to ${b}`).join(", ") || "none"}; "money.price" said on ${n.priceCues.join(", ") || "no tick"}; the house ${n.house.map(([t, d]) => `${t}: ${d}`).join(", ")}; the night over ${n.over === null ? `not by tick ${n.ticks}` : `on ${n.over} (${n.overWhy})`}; the player ends with ${n.youEnd} dollars, ${n.youStacksEnd} stacks lying in his pile; kept stacks seen ${JSON.stringify(n.handedWhere)}`);
};

/** The contract of tests/shop.pricefirst-hand.test.ts, paidBeforeReach, with the price's stacks counted the two ways they are received. */
const paidBeforeReach = (b: Bought): void => {
  const all = [...b.felt, ...b.handed].sort((x, y) => x.tick - y.tick);
  const lastOne = all[all.length - 1];
  expect(b.uid, `${b.what}: the debit's order is in world.shop.held on the debit's tick`).not.toBe("");
  expect(all.reduce((n, x) => n + x.n, 0), `${b.what}: every stack of the price is the house's, off the felt or out of the roll: ${sayOf(b)}`).toBe(b.stacks);
  expect(new Set(all.flatMap((x) => x.things)).size, `${b.what}: no stack is received twice`).toBe(b.stacks);
  expect(lastOne?.left, `${b.what}: nothing of the price is left after the last of them`).toBe(0);
  expect(b.reach, `${b.what}: he reached for it`).not.toBeNull();
  expect(lastOne!.seen, `${b.what}: the price was the house's before the reach began: ${sayOf(b)}`).toBeLessThan(b.reach!);
  expect(all[0]!.seen, `${b.what}: none of it before the debit`).toBeGreaterThan(b.debit);
  expect(b.slide, `${b.what}: it slid`).not.toBeNull();
  expect(b.lies, `${b.what}: it is the player's`).not.toBeNull();
  expect(b.notHeld, `${b.what}: from the debit to the reach it is held and an order still, in no serve`).toEqual([]);
  expect(b.handElsewhere, `${b.what}: no tick of the reach or the slide has his body in a take or a break`).toEqual([]);
  expect(b.youBefore - b.youAfter, `${b.what}: the player is down the price on the debit's tick, once`).toBe(b.dollars);
  expect(b.dollars, `${b.what}: the dollars are the stacks`).toBe(b.stacks * config.game.stackValue);
};

/** The whole night's money and order. */
const wholeNight = (n: NightRead, what: readonly string[]): void => {
  expect(n.bought.map((b) => b.what), "the debits, in the order pressed").toEqual(what);
  expect(n.debits).toBe(what.length);
  for (const b of n.bought) paidBeforeReach(b);
  for (let i = 1; i < n.bought.length; i++) expect(n.bought[i]!.debit, `${n.bought[i]!.what}: asked after ${n.bought[i - 1]!.what} lay`).toBeGreaterThanOrEqual(n.bought[i - 1]!.lies!);
  expect(n.money, "every dollar on every tick").toEqual([]);
  // The house holds each price from its debit on and nothing else: it rises by the price on each debit's tick only.
  let held = 0;
  const want: [number, number][] = [[n.house[0]![0], 0]];
  for (const b of n.bought) { held += b.dollars; want.push([b.debit, held]); }
  expect(n.house, "the house's dollars: each price on its debit's tick, kept, nothing given back").toEqual(want);
  expect(n.owedLeft, "no money is owed to his hand at the end").toBe(0);
  expect(n.out, "the stacks received for a price: the prices, no more").toBe(n.bought.reduce((s, b) => s + b.stacks, 0));
  // A "money.price" is a stack lifted off the felt: one a felt touch, on its tick, and none for a handed price.
  expect(n.priceCues, "\"money.price\" is said on the ticks of the felt touches and no other").toEqual(n.bought.flatMap((b) => b.felt.map((x) => x.seen)).sort((a, b) => a - b));
  // A stack kept out of a roll never lies: it is in his keeping and then away.
  for (const [id, seen] of Object.entries(n.handedWhere)) expect(seen.filter((s) => s !== "man" && s !== "away"), `${id}: a kept stack is seen in his keeping and away only, never on the felt or in a hand`).toEqual([]);
  // His break of a roll has no tick of any reach or slide in it.
  for (const [a, b] of n.breaks) for (const x of n.bought) expect(x.reach! >= b || x.lies! <= a, `${x.what}: reach ${x.reach} to ${x.lies} against his break ${a} to ${b}`).toBe(true);
};

describe("shop.pricefirst-handed (scratch, on the table's trial): the price kept out of a roll is handed, not a felt take (night.first, seed 1987)", () => {
  vi.setConfig({ testTimeout: 900_000 });
  beforeAll(async () => { await readTheList(); });

  it("night A, four things, the extinguisher out of the broken roll: its four stacks are handed, by count, before its reach; no felt touch and no \"money.price\" for it", () => {
    const n = readNight([[3940, "camera"], [3941, "boombox"], [3942, "boombox"], [3943, "extinguisher"]], 7800);
    sayNight("A", n);
    wholeNight(n, ["camera", "boombox", "boombox", "extinguisher"]);
    const last = n.bought[3]!;
    expect(n.rollBroken, "the roll is broken for the last price, on its debit's tick").toEqual([last.debit]);
    expect(last.stacks).toBe(4);
    expect(last.handed.reduce((s, x) => s + x.n, 0), "the four stacks of it are handed, counted as they are said").toBe(4);
    expect(last.handed.length, "said once").toBe(1);
    expect(last.felt, "no stack of it is lifted off the felt").toEqual([]);
    expect(n.priceCues.filter((t) => t > last.debit), "no \"money.price\" after its debit").toEqual([]);
    expect(Object.keys(n.handedWhere).sort(), "the stacks kept of the roll are the four handed").toEqual([...last.handed[0]!.things].sort());
    // The three before it are felt takes as ever, none handed.
    for (const b of n.bought.slice(0, 3)) { expect(b.handed, `${b.what}: none handed`).toEqual([]); expect(b.felt.length, `${b.what}: felt touches`).toBeGreaterThan(0); }
    expect(n.breaks.length, "his body breaks the roll: one break of his, begun after the game's").toBe(1);
    expect(n.breaks[0]![0]).toBeGreaterThanOrEqual(last.debit);
  });

  it("night B, five things, the extinguisher last: the hairspray out of the roll is handed (two); the extinguisher is two genuine felt touches, the player's last dollar, read through the thing lying and the night's exit", () => {
    const n = readNight([[3940, "camera"], [3941, "boombox"], [3942, "boombox"], [3943, "hairspray"], [3944, "extinguisher"]], 8400);
    sayNight("B", n);
    wholeNight(n, ["camera", "boombox", "boombox", "hairspray", "extinguisher"]);
    const [, , , spray, last] = n.bought as [Bought, Bought, Bought, Bought, Bought];
    expect(n.rollBroken, "the roll is broken for the hairspray, on its debit's tick, and never again").toEqual([spray.debit]);
    expect(spray.handed.reduce((s, x) => s + x.n, 0), "the hairspray's two stacks are handed").toBe(2);
    expect(spray.felt, "the hairspray: no felt touch").toEqual([]);
    expect(last.handed, "the extinguisher: none handed, no roll is broken for it").toEqual([]);
    expect(last.felt.length, "the extinguisher: two touches off the felt").toBe(2);
    expect(last.felt.reduce((s, x) => s + x.n, 0)).toBe(4);
    expect(last.felt[0]!.tick, "the two touches are two ticks apart in time, both after the debit").toBeLessThan(last.felt[1]!.tick);
    expect(n.priceCues.filter((t) => t > last.debit), "a \"money.price\" on each of its two touches and no other after its debit").toEqual(last.felt.map((x) => x.seen));
    expect(last.youAfter, "the last dollar: the player holds nothing after its debit").toBe(0);
    // Through the thing lying and the exit: the night ends after the thing is his, and nothing is given back or taken after.
    expect(n.over, "the night ends inside the ticks read").not.toBeNull();
    expect(n.over!, "the night ends after the thing lies").toBeGreaterThan(last.lies!);
    expect(n.youEnd, "the player ends with nothing").toBe(0);
    expect(n.house[n.house.length - 1]![0], "the house's dollars do not change after the last debit, through the exit").toBe(last.debit);
  });

  it("night C, five things, the clippers last: two genuine felt touches, a stack left to the player, and the night goes on", () => {
    const n = readNight([[3940, "camera"], [3941, "boombox"], [3942, "boombox"], [3943, "hairspray"], [3944, "clippers"]], 8400);
    sayNight("C", n);
    wholeNight(n, ["camera", "boombox", "boombox", "hairspray", "clippers"]);
    const [, , , spray, last] = n.bought as [Bought, Bought, Bought, Bought, Bought];
    expect(n.rollBroken).toEqual([spray.debit]);
    expect(spray.handed.reduce((s, x) => s + x.n, 0), "the hairspray's two stacks are handed").toBe(2);
    expect(spray.felt).toEqual([]);
    expect(last.handed, "the clippers: none handed").toEqual([]);
    expect(last.felt.length, "the clippers: two touches off the felt").toBe(2);
    expect(last.felt.reduce((s, x) => s + x.n, 0)).toBe(3);
    expect(n.priceCues.filter((t) => t > last.debit)).toEqual(last.felt.map((x) => x.seen));
    expect(last.youAfter, "a stack's worth is left to the player after its debit").toBe(config.game.stackValue);
    expect(n.over, "the night is not over by the last tick read").toBeNull();
  });
});
