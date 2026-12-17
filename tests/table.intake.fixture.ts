// THE FIXTURE of tests/table.intake.test.ts (and, on the scratch trial, tests/table.intake-keep.test.ts); not a test.
// WHAT THE HOUSE COMES TO HOLD FOR A PRICE DEBITED ON THE TICK THE PLAYER'S ROLL IS BROKEN, COUNTED ONCE, WITH A
// LEAVE ON EITHER SIDE OF IT (the lead's B9890, Dec 17, 2026).
// THE NIGHT is tests/table.rollpay.fixture.ts's (three things pressed, then the clippers (3) with only the roll (5)
// left), on seed 1987 and on seed 2, 6200 ticks from the first quiet tick. Nothing is added to that fixture.
// INTAKE (`intakeOf`): every list that says a stack of the fourth price became the house's, as [tick, by, ids]:
//   by "felt"  a take off the felt (the night's `takes`: `owedTaken` / `owedTakes` on its own tick)
//   by "hand"  settled hand to hand out of the roll (the night's `settled`; a line with no such list has none)
// THE SPLIT (`split`) is the tick of the first intake with the player staying. A Leave is pressed so that the game
// says `player_left` on split - 1, on the split, or on split + 1.
// `holds` is the reconciliation, the same on any line that keeps the rules; no tick of either line is in it.
// CONSTRUCTED: scripted presses, the still hands, the Leave pressed at a tick.
import { expect } from "vitest";
import type { World } from "../src/core/world";
import { night, type Night } from "./table.rollpay.fixture";

export type Seed = 1987 | 2;
export type Intake = [tick: number, by: "felt" | "hand", ids: string[]];
const settledOf = (n: Night): [number, string[]][] => (n as Night & { settled?: [number, string[]][] }).settled ?? [];
export const intakeOf = (n: Night): Intake[] =>
  [...n.takes.map(([t, ids]): Intake => [t, "felt", ids]), ...settledOf(n).map(([t, ids]): Intake => [t, "hand", ids])].sort((a, b) => a[0] - b[0]);
export const split = (stayed: Night): number => intakeOf(stayed)[0]![0];

/** The player stays. `see` is shown the world before every step from the debit on. */
export const stay = (seed: Seed, takeAway: (() => void)[], see?: (w: World) => void): Promise<Night> =>
  night({ item: "clippers", seed, ticks: 6200, ...(see ? { leave: (s) => (see(s.w), false) } : {}) }, takeAway);
/** The Leave is pressed on `tick`. `see` is shown the world before every step from the debit to the press. */
export const leaveOn = (seed: Seed, tick: number, takeAway: (() => void)[], see?: (w: World) => void): Promise<Night> =>
  night({ item: "clippers", seed, ticks: 6200, leave: (s) => (see?.(s.w), s.w.tick >= tick) }, takeAway);

/** What is pinned of one night, line by line. */
export type Row = { left: Night["left"]; intake: Intake[]; backs: Night["backs"]; takeActions: number[]; changeLying: number; handed: Night["handed"]; off: number[]; you: number };
export const rowOf = (n: Night): Row => ({ left: n.left, intake: intakeOf(n), backs: n.backs, takeActions: n.takeActions, changeLying: n.changeLying, handed: n.handed, off: n.off, you: n.end.you });

const ids = (list: { 2: string[] }[] | [number, string[]][]): string[] => (list as unknown[][]).flatMap((x) => x[x.length - 1] as string[]);
const sorted = (a: string[]): string[] => [...a].sort();

/** The reconciliation of the night the player stays in. */
export const holdsStaying = (n: Night): void => {
  const made = n.made.map((m) => m[0]);
  const held = ids(intakeOf(n));
  expect(n.debit.slice(0, 2), "the price").toEqual(["clippers", 3]);
  expect(n.rollBroken, "the roll is broken on the debit's tick, once").toEqual([n.debit[2]]);
  expect(made.length, "the roll's five are made, once").toBe(5);
  expect(new Set(held).size, "no stack is the house's twice").toBe(held.length);
  expect(held.length, "the house holds the price, no more and no less").toBe(n.debit[1]);
  expect(held.every((id) => made.includes(id)), "every stack of it is out of the roll").toBe(true);
  for (const [tick] of intakeOf(n)) {
    expect(tick, "after the debit").toBeGreaterThan(n.debit[2]);
    expect(tick, "before the thing is handed over").toBeLessThan(n.handed![1]);
  }
  expect([n.left, n.backs, n.afterLeave, n.keptBad], "no Leave, nothing back, no kept stack astray").toEqual([null, [], [], []]);
  expect(n.off, "the felt, less what is owed, is the game's on every tick but the debit's").toEqual([n.debit[2]]);
  expect([n.end.whole, n.end.rows], "at the end the felt is the game's and no row is left").toEqual([true, 0]);
};

/** The reconciliation of a night left `d` ticks from the split (-1, 0 or 1); `stayed` is the same night stayed in. */
export const holdsLeaving = (stayed: Night, n: Night, d: number): void => {
  const at = split(stayed) + d;
  const made = n.made.map((m) => m[0]);
  const held = ids(intakeOf(n));
  const back = ids(n.backs);
  expect(n.left, "left on the tick asked, the price given back in the book").toEqual([at, 30]);
  expect([n.debit, n.rollBroken, n.made], "the same debit, break and five stacks as the night stayed in").toEqual([stayed.debit, stayed.rollBroken, stayed.made]);
  expect([n.handed, n.afterLeave, n.keptBad], "nothing handed over, nothing spent after, no kept stack astray").toEqual([null, [], []]);
  expect(new Set(held).size, "no stack is the house's twice").toBe(held.length);
  expect(new Set(back).size, "no stack comes back twice").toBe(back.length);
  expect(back.every((id) => made.includes(id)), "what comes back is out of the roll").toBe(true);
  for (const [tick] of n.backs) expect(tick, "said back after the Leave").toBeGreaterThan(at);
  if (d < 0) {
    expect(intakeOf(n), "left before the split: the house never holds a stack of it, then or after").toEqual([]);
    expect(n.off, "the felt is off on the debit's tick and the Leave's own, the row still open").toEqual([n.debit[2], at]);
  } else {
    expect(intakeOf(n), "left on or after the split: the house held what it holds with the player staying, and no more after").toEqual(intakeOf(stayed));
    expect(sorted(back), "every stack the house held comes back, and no other").toEqual(sorted(held));
    expect(n.off, "the felt is off on the debit's tick only").toEqual([n.debit[2]]);
  }
  expect([n.end.whole, n.end.rows, n.end.over], "at the end the felt is the game's, no row is left, the night is over").toEqual([true, 0, true]);
};
