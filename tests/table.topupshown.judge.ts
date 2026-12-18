// THE JUDGE OF A MAN'S TOP-UP AND HIS PAYMENT SAID ON ONE TICK (the lead's B10921, B10937, B10970 and B10979, Dec 17,
// 2026). No test of its own: tests/table.topupshown.test.ts asks it of the nights as they are played and
// tests/table.topupshown.controls.test.ts asks it of the same ticks with one thing put wrong.
//
// What it asks, of the game's own list and counts and of no tick's number:
//   ORDER: a man's payment (his ante or his move) stands after his top-up in the same tick's list; one top-up of his.
//   AMOUNTS: the top-up a whole number of stacks over zero; what he pays a whole number over zero and the stacks his
//     payment says: the game's count is the count before, the top-up's and less the payment.
//   SHOWN: on the top-up's own tick the table counts both: his money and the pot are the game's.
//   NOTHING ELSE: on every tick every seat's count and the pot's is the game's; the table's whole sum is the game's;
//     on a top-up's tick the game's whole sum grows by the top-up's stacks.
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";

export type Ev = { kind: string; seat?: string; man?: string; move?: string; stacks?: number; dollars?: number };
/** A thing said that moves nothing on the table (src/scenes/table/index.ts, NOTICES). */
const NOTICE = new Set(["nudge_due", "line_said", "thing_done", "tell_shows", "tell_stops"]);
export interface Row { seed: number; man: string; between: "nothing" | "a notice" | "other"; line: string; n: number; paid: number }
export interface Tick { at: string; list: Ev[]; game: Record<string, number>; table: Record<string, number> }
const sum = (x: Record<string, number>): number => Object.values(x).reduce((p, q) => p + q, 0);

/** The judge of one night's ticks, in order: what it is fed is all it knows. */
export class Judge {
  rows: Row[] = [];
  faults: string[] = [];
  private before: Record<string, number> | null = null;
  constructor(private seed: number) {}
  feed(t: Tick): void {
    const { at, list, game, table } = t;
    if (!this.before) { this.before = game; return; }
    const before = this.before, faults = this.faults;
    let brought = 0;
    for (let i = 0; i < list.length; i++) {
      const up = list[i]!;
      if (up.kind !== "man_tops_up") continue;
      const man = String(up.man), n = Number(up.dollars) / config.game.stackValue;
      const say = `${at}: ${man} tops up ${n}; the list ${list.map((x) => x.kind).join(", ")}`;
      if (!Number.isInteger(n) || !(n > 0)) { faults.push(`${say}: not whole stacks`); continue; }
      brought += n;
      const p = list.findIndex((x, j) => j > i && (x.kind === "move" || x.kind === "ante_paid") && x.seat === man);
      if (p < 0) { faults.push(`${say}: no payment of his after it`); continue; }
      if (list.some((x, j) => j !== i && x.kind === "man_tops_up" && x.man === man)) { faults.push(`${say}: two top-ups of his`); continue; }
      const paid = before[man]! + n - game[man]!;
      const pay = list[p]!;
      if (!Number.isInteger(paid) || !(paid > 0) || paid !== Number(pay.stacks)) faults.push(`${say}: the game's count ${before[man]} to ${game[man]}, the payment said ${String(pay.stacks)}`);
      const mid = list.slice(i + 1, p);
      const between = !mid.length ? "nothing" : mid.every((x) => NOTICE.has(x.kind)) ? "a notice" : "other";
      this.rows.push({ seed: this.seed, man, between, n, paid, line: `${say}; he pays ${paid} (${pay.kind}${pay.move ? " " + pay.move : ""}); between them ${between}; the tick before: his ${before[man]}, the pot ${before["the pot"]}; this tick: the game's his ${game[man]}, the pot ${game["the pot"]}; the table's his ${table[man]}, the pot ${table["the pot"]}` });
      if (table[man] !== game[man] || table["the pot"] !== game["the pot"]) faults.push(`${say}: TOP-UP AND PAYMENT asked on one tick: his count ${table[man]} (the game's ${game[man]}), the pot ${table["the pot"]} (the game's ${game["the pot"]})`);
    }
    for (const s of Object.keys(game)) if (table[s] !== game[s]) faults.push(`${at}: ${s} ${table[s]}, the game's ${game[s]} (the tick before ${before[s]}); the list ${list.map((x) => x.kind).join(", ") || "-"}`);
    if (sum(table) !== sum(game)) faults.push(`${at}: the table's sum ${sum(table)}, the game's ${sum(game)}`);
    if (brought > 0 && sum(game) !== sum(before) + brought) faults.push(`${at}: the game's sum ${sum(before)} to ${sum(game)} with ${brought} topped up`);
    this.before = game;
  }
}

/** The four ticks round one top-up: the tick before, its own, the two after. */
export interface Window { row: Row; ticks: Tick[] }
export interface Played { rows: Row[]; faults: string[]; ticks: number; over: boolean; windows: Window[] }
const played = new Map<number, Played>();

/** The engine's own night of `seed` (night.first), played to its end and judged tick by tick. */
export const play = (seed: number): Played => {
  const had = played.get(seed);
  if (had) return had;
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true } as never);
  const e = night.engine, w = e.world as any;
  const judge = new Judge(seed);
  const windows: Window[] = [], open: Window[] = [];
  let last: Tick | null = null;
  let ticks = 0;
  while (ticks < 200_000 && w.game.over !== true) {
    e.step(1);
    ticks++;
    const v = w.game.view;
    if (!v) continue;
    const list = ((w.game.happenings ?? []) as Ev[]).map((x) => ({ kind: x.kind, seat: x.seat, man: x.man, move: x.move, stacks: x.stacks, dollars: x.dollars }));
    const game: Record<string, number> = { "the pot": Number(v.potStacks) };
    const table: Record<string, number> = { "the pot": worthOf(potOf(w.things)) };
    for (const s of Object.keys(v.seats)) { game[s] = Number(v.seats[s].stacks); table[s] = worthOf(moneyOf(w.things, s as never)); }
    const tick: Tick = { at: `seed ${seed}, hand ${String(v.handNumber)}, the ${ticks}th step`, list, game, table };
    const rowsBefore = judge.rows.length;
    judge.feed(tick);
    for (const o of open.splice(0)) { o.ticks.push(tick); if (o.ticks.length < 4) open.push(o); else windows.push(o); }
    if (last) for (const row of judge.rows.slice(rowsBefore)) open.push({ row, ticks: [last, tick] });
    last = tick;
  }
  const r: Played = { rows: judge.rows, faults: judge.faults, ticks, over: w.game.over === true, windows };
  played.set(seed, r);
  return r;
};

/** The faults of `ticks` read by a new judge. */
export const judged = (seed: number, ticks: Tick[]): string[] => { const j = new Judge(seed); for (const t of ticks) j.feed(t); return j.faults; };
