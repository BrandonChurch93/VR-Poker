// THE WITNESS OF TWO REAL TOUCHES ON THE FELT (the lead's B9853 and B9870, Dec 17, 2026: "choose a witness where one
// stack on the felt and three in change really are taken, separately from a full roll split"; "keep both cases A
// and B as different assertions, including the last-dollar exit"; "verify real roll sound events rather than ear
// and no false felt cue; preserve both real touch witnesses").
// THE NIGHT: night.first, seed 1987, the list read, no built hand; pressed from tick 3940 one a tick: camera (4),
// boombox (5), boombox (5), hairspray (2), then the last thing. The hairspray's debit finds one loose stack and the
// roll, so the game breaks the roll THERE; the last price finds only stacks that lie and breaks nothing:
//   A  the last is the extinguisher (4): the loose stack and three stacks of the change are lifted, the player's
//      last dollar is spent and the night ends after the thing lies (the last-dollar exit);
//   B  the last is the clippers (3): three stacks of the change are lifted, the loose one stays his, the night goes on.
// WHAT IS READ, every tick: each debit of the house's; each roll broken; each take off the felt (`owedTakes`: its
// tick, the thing, the stacks' ids, what it leaves owed); each price settled hand to hand out of a roll (a trial's
// own list, `owedHanded`; none without the trial); each row "money.price" of `happened` (the cue of a take off the
// felt); the dealer's "break a roll" and "take the money"; his reach under for each thing and the tick it lies;
// the tick the night is over. At the end: every play of money.handle the sound system made (`world.sound.events`).
// THE CHECKS MADE HERE, on any line (the pins are the test's):
//   - the felt's money is the game's on every tick but a debit's own (the player's stacks that lie, less what is
//     still owed, more what is owed back = his book; each man's and the pot's the same);
//   - no stack is lifted or settled twice; what is lifted for a price and what is settled for it are its stacks;
//   - a cue "money.price" is said on the tick of a take off the felt and on no other tick;
//   - a stack settled hand to hand was never on the table, from the tick it was made; its settle is in no "take
//     the money" of the dealer's;
//   - every play of money.handle is on the tick of a take off the felt, or inside a "break a roll" of the dealer's
//     (his grab of the roll: one for a break), and nowhere else.
import { expect } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { owedStacksOf } from "../src/scenes/table/owed";
import { owedBackOf } from "../src/scenes/table/owedback";
import { readTheList } from "../src/sound/testing/listread";

export const SEED = 1987;
export const FIRST_FOUR = ["camera", "boombox", "boombox", "hairspray"] as const;
const SEATS = ["You", "Donnie", "Vince", "Sal"] as const;
const short = (id: string): string => id.replace("stack.You.", ".");

export interface Price {
  what: string;
  stacks: number;
  debit: number;
  /** takes off the felt for it: [tick, the stacks, what is left owed] */
  felt: [number, string[], number][];
  /** settled hand to hand out of a roll for it (a trial's): [tick, the stacks, what is left owed] */
  handed: [number, string[], number][];
  reach: number;
  lies: number;
}
export interface Witness {
  prices: Price[];
  rollBroken: number[];
  /** the dealer's "break a roll": [from, to] */
  breaks: [number, number][];
  /** ticks of the cue "money.price" */
  cues: number[];
  /** plays of money.handle: on a take's tick, inside a break, and any other (none) */
  sound: { onTake: number[]; inBreak: number[]; other: number[] };
  /**
   * Of the stacks settled hand to hand (none without a trial): every `where` any of them was seen at from the tick
   * it was made, in the order first seen, and the dealer's action on each settle's tick. The lead's B9878: "prove no
   * felt contact appears at hand-to-hand payout": never "table", and no "take the money".
   */
  handedWhere: string[];
  handedIn: string[];
  /** ticks, after the first debit, on which the felt's money is not the game's */
  off: number[];
  over: number;
  end: { book: number; lying: string[]; owed: number; back: number; out: number; got: number };
}

/** `seed`: the night's seed (1987 unless asked; the same presses on the same ticks). */
export const witness = async (last: string, ticks: number, seed: number = SEED): Promise<Witness> => {
  await readTheList();
  const names = [...FIRST_FOUR, last];
  const take = makeWorldTake({ preset: "night.first", seed, ticks, script: names.map((id, i) => ({ tick: 3940 + i, presses: [`shop.buy:${id}`] })) } as Parameters<typeof makeWorldTake>[0]);
  const n: Witness = { prices: [], rollBroken: [], breaks: [], cues: [], sound: { onTake: [], inBreak: [], other: [] }, handedWhere: [], handedIn: [], off: [], over: -1, end: { book: -1, lying: [], owed: -1, back: -1, out: -1, got: -1 } };
  const uids: string[] = [];
  const seen = new Set<string>();
  let lastTake = -1, lastHanded = -1;
  const wheres = new Map<string, string[]>();
  let w = worldAt(take, 0) as World;
  for (let t = 0; t <= ticks; t++) {
    w = worldAt(take, t) as World;
    const v = w.game.view!;
    const sal = w.men.Sal;
    if (sal.action === "break a roll") {
      const b = n.breaks.find(([a]) => a === sal.actionSince);
      if (b) b[1] = sal.actionUntil;
      else n.breaks.push([sal.actionSince, sal.actionUntil]);
    }
    let debit = false;
    for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; stacks?: number }[]) {
      if (h.kind === "roll_broken") n.rollBroken.push(t);
      if (h.kind !== "money_spent" || h.to !== "house") continue;
      debit = true;
      const held = (w.shop.held ?? []).find((o) => o.item === h.what && !uids.includes(o.uid));
      uids.push(held?.uid ?? "");
      n.prices.push({ what: String(h.what), stacks: Number(h.stacks), debit: t, felt: [], handed: [], reach: -1, lies: -1 });
    }
    const pay = (r: { n: number; what: string; things: string[]; left: number; tick: number }, how: "felt" | "handed"): void => {
      const p = n.prices[r.n - 1];
      expect(p?.what, `the row ${r.n} of tick ${r.tick} is the ${r.what}'s`).toBe(r.what);
      for (const id of r.things) {
        expect(seen.has(id), `${id} goes once (tick ${r.tick})`).toBe(false);
        seen.add(id);
      }
      p![how].push([r.tick, r.things.map(short), r.left]);
    };
    for (const r of w.things.owedTakes ?? []) if (r.kind === "purchase" && r.tick > lastTake) pay(r, "felt");
    for (const r of w.things.owedTakes ?? []) lastTake = Math.max(lastTake, r.tick);
    const handed = (w.things as { owedHanded?: NonNullable<World["things"]["owedTakes"]> }).owedHanded ?? [];
    for (const x of w.things.list) {
      if (!x || x.kind !== "stack" || !x.id.startsWith("stack.You.")) continue;
      const was = wheres.get(x.id) ?? [];
      if (!was.includes(x.where)) wheres.set(x.id, [...was, x.where]);
    }
    for (const r of handed) if (r.tick > lastHanded) n.handedIn.push(sal.action);
    for (const r of handed) if (r.tick > lastHanded) pay(r, "handed");
    for (const r of handed) lastHanded = Math.max(lastHanded, r.tick);
    for (const h of w.things.happened as readonly { what?: string; cue?: string }[]) if (h.what === "activity" && h.cue === "money.price") n.cues.push(t - 1);
    n.prices.forEach((p, i) => {
      if (p.reach < 0 && w.shop.serve?.uid === uids[i] && w.shop.serve.phase === "reaching_under") p.reach = t;
      if (p.lies < 0 && (w.shop.bought ?? []).some((o) => o.uid === uids[i])) p.lies = t;
    });
    if (n.over < 0 && v.nightOver === true) n.over = t;
    if (n.prices.length > 0 && !debit) {
      const felt = [...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
      const game = [...SEATS.map((s) => v.seats[s].stacks), v.potStacks];
      if ([felt[0]! - owedStacksOf(w.things) + owedBackOf(w).length, ...felt.slice(1)].join() !== game.join()) n.off.push(t);
    }
  }
  const takeTicks = n.prices.flatMap((p) => p.felt.map((f) => f[0]));
  for (const e of w.sound.events) {
    if (e.id !== "money.handle" || e.action !== "play") continue;
    if (takeTicks.includes(e.tick)) n.sound.onTake.push(e.tick);
    else if (n.breaks.some(([a, b]) => e.tick >= a && e.tick <= b)) n.sound.inBreak.push(e.tick);
    else if (e.tick >= (n.prices[0]?.debit ?? 0)) n.sound.other.push(e.tick);
  }
  const mine = moneyOf(w.things, "You");
  n.end = {
    book: w.game.view!.seats.You.stacks,
    lying: mine.filter((x) => x.where === "table" && x.data.path !== true).map((x) => short(x.id)).sort(),
    owed: owedStacksOf(w.things),
    back: owedBackOf(w).length,
    out: w.things.list.filter((x) => x.kind === "stack" && x.data.owedKind === "purchase").length,
    got: (w.shop.bought ?? []).length,
  };
  for (const id of n.prices.flatMap((p) => p.handed.flatMap((h) => h[1]))) for (const at of wheres.get("stack.You" + id) ?? ["unseen"]) if (!n.handedWhere.includes(at)) n.handedWhere.push(at);
  // THE CHECKS OF ANY LINE.
  expect(n.handedWhere.includes("table"), "a stack settled hand to hand never lay on the table").toBe(false);
  expect(n.handedIn.includes("take the money"), "no settle hand to hand in a take of the dealer's").toBe(false);
  expect(n.cues, "a cue money.price on the tick of a take off the felt and on no other").toEqual(takeTicks);
  expect(n.sound.onTake, "one play of money.handle for a take off the felt, on its tick").toEqual(takeTicks);
  expect(n.sound.other, "no play of money.handle outside a take off the felt and a break of a roll").toEqual([]);
  for (const p of n.prices) {
    expect(p.felt.reduce((a, f) => a + f[1].length, 0) + p.handed.reduce((a, f) => a + f[1].length, 0), `${p.what}: its stacks, lifted or settled, are its price`).toBe(p.stacks);
    const lastOf = [...p.felt, ...p.handed].sort((a, b) => a[0] - b[0]).pop()!;
    expect(lastOf[2], `${p.what}: nothing left owed after the last of them`).toBe(0);
    expect(lastOf[0], `${p.what}: the house has it before the reach`).toBeLessThan(p.reach);
    expect(p.lies, `${p.what}: it lies`).toBeGreaterThan(p.reach);
  }
  return n;
};
