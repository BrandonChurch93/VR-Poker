// THE FIXTURE of tests/table.turn-in-transit.test.ts (and, on the scratch trial, its -keep file); not a test.
// THE PLAYER'S OWN TURN, AND A LEAVE, WHILE THE MONEY OF A PRICE OUT OF HIS ROLL IS IN TRANSIT (the lead's B9931,
// Dec 17, 2026: "try the split after the player actually plays; a leave and a real turn with the money in transit").
// THE NIGHT is tests/table.rollpay.fixture.ts's on seed 2 (t0 = 4309; boombox 5, camera 4, extinguisher 4 pressed
// in the first hand, the player then has two loose stacks and his roll going into the second hand's draw), the
// clippers (3) pressed 8390 ticks after t0, so that the debit and the break fall 102 ticks before the game's own
// autoplay has the player call two with his last two. Nothing is pressed for that call and nothing is added to
// that fixture. 10500 ticks from t0.
// `Turn` is read before every step from the debit to the end (or to the Leave's press):
//   moves  the player's own moves: [tick, move, stacks, all in]
//   book   the game's count of his stacks and of the pot, on every change: [tick, his, the pot's]
//   rows   every change of where / owner / spot of a stack or roll of his: [id, tick, where, owner, spot]
// `toPotOf` reads, for each stack made of the roll that became the pot's: [id, the tick it is the pot's (owner null,
// spot pot), where it was on that tick, whether it had lain on the felt before, the tick it first lies in the pot].
// `holdsTurn` and `holdsLeft` are the reconciliations, the same on any line that keeps the rules; no tick of
// either line is in them but the call's, which is the game's.
// CONSTRUCTED: scripted presses, the still hands, the Leave pressed at a tick. The call is the game's autoplay.
import { expect } from "vitest";
import type { World } from "../src/core/world";
import { night, type Night } from "./table.rollpay.fixture";
import { holdsStaying, intakeOf, split, type Intake } from "./table.intake.fixture";

export type Turn = { moves: [number, string, number, boolean][]; book: [number, number, number][]; rows: [string, number, string, string, string][] };
export type Played = { n: Night; t: Turn };
export type ToPot = [id: string, tick: number, where: string, layBefore: boolean, lies: number];

/** One night; `leaveAt` is the tick the Leave is pressed on (the game says `player_left` on it), or -1. */
export const played = async (takeAway: (() => void)[], leaveAt = -1): Promise<Played> => {
  const t: Turn = { moves: [], book: [], rows: [] };
  const was = new Map<string, string>();
  const see = (w: World): void => {
    const T = w.tick - 1;
    for (const e of w.game.happenings) {
      const x = e as unknown as { kind: string; seat?: string; move?: string; stacks?: number; allIn?: boolean };
      if (x.kind === "move" && x.seat === "You") t.moves.push([T, String(x.move), Number(x.stacks), x.allIn === true]);
    }
    for (const g of w.things.list) {
      if (!g || (g.kind !== "stack" && g.kind !== "roll") || !/\.You\./.test(g.id)) continue;
      const s = `${g.where} ${String(g.owner)} ${String(g.data.spot)}`;
      if (was.get(g.id) !== s) t.rows.push([g.id, T, g.where, String(g.owner), String(g.data.spot)]);
      was.set(g.id, s);
    }
    const v = w.game.view!;
    const b = `${v.seats.You.stacks} ${v.potStacks}`;
    if (was.get("#") !== b) t.book.push([T, v.seats.You.stacks, v.potStacks]);
    was.set("#", b);
  };
  const n = await night({ item: "clippers", seed: 2, last: 8390, ticks: 10500, leave: (s) => (see(s.w), leaveAt >= 0 && s.w.tick >= leaveAt) }, takeAway);
  return { n, t };
};

export const toPotOf = (p: Played): ToPot[] =>
  p.n.made.flatMap(([id]): ToPot[] => {
    const rows = p.t.rows.filter((r) => r[0] === id);
    const i = rows.findIndex((r) => r[3] === "null" && r[4] === "pot");
    if (i < 0) return [];
    return [[id, rows[i]![1], rows[i]![2], rows.slice(0, i).some((r) => r[2] === "table"), rows.slice(i).find((r) => r[2] === "table")?.[1] ?? -1]];
  });
/** The player's call with the money in transit: its tick. */
export const callOf = (p: Played): number => p.t.moves.find((m) => m[0] > p.n.debit[2] && m[1] === "call")![0];

const ids = (list: Intake[] | [number, string[]][]): string[] => (list as unknown[][]).flatMap((x) => x[x.length - 1] as string[]);
const sorted = (a: string[]): string[] => [...a].sort();

/** The reconciliation of the night the player stays in and plays his turn. */
export const holdsTurn = (p: Played): void => {
  const { n, t } = p;
  holdsStaying(n);
  const first = split(n);
  const made = n.made.map((m) => m[0]);
  const held = ids(intakeOf(n));
  const pot = toPotOf(p);
  expect(t.moves.filter((m) => m[0] > n.debit[2] && m[0] < first).map((m) => m.slice(1)), "between the debit and the house's first stack the player makes one move, his own: he calls two, all in").toEqual([["call", 2, true]]);
  const C = callOf(p);
  expect(t.rows.filter((r) => made.includes(r[0]) && r[1] <= C && r[2] === "table"), "the money is in transit: no stack of the roll has lain on the felt by the call").toEqual([]);
  expect(pot.map((x) => [x[1], x[3]]), "two stacks of the roll are the pot's on the call's own tick, neither having lain on the felt").toEqual([[C, false], [C, false]]);
  for (const x of pot) {
    expect(["man", "air"], `${x[0]} goes to the pot out of the dealer's hand`).toContain(x[2]);
    expect(x[4], `${x[0]} then lies in the pot`).toBeGreaterThan(C);
  }
  expect(sorted([...held, ...pot.map((x) => x[0])]), "the roll's five are the price's three and the call's two, each once").toEqual(sorted(made));
  const at = t.book.findIndex((b) => b[0] === C);
  expect([t.book[at - 1]![1], t.book[at]![1], t.book[at]![2] - t.book[at - 1]![2]], "the book: he has two before the call and none after, the pot two more").toEqual([2, 0, 2]);
};

/** The reconciliation of a night left on `at`; `stayed` is the same night stayed in. */
export const holdsLeft = (stayed: Played, p: Played, at: number): void => {
  const { n } = p;
  const C = callOf(stayed);
  const made = n.made.map((m) => m[0]);
  const held = ids(intakeOf(n));
  const back = ids(n.backs);
  expect(n.left, "left on the tick asked, the price given back in the book").toEqual([at, 30]);
  expect([n.debit, n.rollBroken, n.made], "the same debit, break and five stacks as the night stayed in").toEqual([stayed.n.debit, stayed.n.rollBroken, stayed.n.made]);
  expect([n.handed, n.afterLeave, n.keptBad], "nothing handed over, nothing spent after, no kept stack astray").toEqual([null, [], []]);
  expect(intakeOf(n), "the house held what it had come to hold by the Leave with the player staying, and nothing after").toEqual(intakeOf(stayed.n).filter((x) => x[0] <= at));
  expect(new Set(back).size, "no stack comes back twice").toBe(back.length);
  expect(back.every((id) => made.includes(id)), "what comes back is out of the roll").toBe(true);
  expect(held.filter((id) => !back.includes(id)), "every stack the house held comes back").toEqual([]);
  expect(back.length, "no more comes back than the price").toBeLessThanOrEqual(n.debit[1]);
  expect(back.filter((id) => toPotOf(stayed).some((x) => x[0] === id)), "no stack of the call comes back").toEqual([]);
  for (const [tick] of n.backs) expect(tick, "said back after the Leave").toBeGreaterThan(at);
  expect(n.off.filter((T) => T !== n.debit[2] && T !== at), "the felt is the game's on every tick but the debit's and the Leave's own").toEqual([]);
  expect([n.end.whole, n.end.rows, n.end.over], "at the end the felt is the game's, no row is left, the night is over").toEqual([true, 0, true]);
  if (at !== C) expect(n.end.you, "he leaves with his five less what he called before leaving").toBe(at > C ? 3 : 5);
};
