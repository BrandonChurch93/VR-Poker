// THE START OF AN EXCHANGE, FOUND BY WHAT THE EXCHANGE IS (the lead's B10683 and B10721, Dec 17, 2026: "anchored on
// the unique qualifying exchange (same seed/seat/action/counts, not nearest tick), binding all frames to one actual
// exchange ... assert no duplicate or substitute and fail if absent"; "an economical replacement for the two stale
// time pins, reusing the original contract ... not maintaining a fork or changing the assertions").
//
// WHY. tests/men.own-break-contract.test.ts found its exchanges of night.first by the tick the man's action began.
// MEASURED Dec 17 on two private joins (RJ 045598d91b3d, RK 1f297e3e7858) with the men's own measureNight: in seed 1
// Donnie's bet of two out of his roll began on 28016 and Vince's ante out of his roll on 24200, where the file had
// 28076 and 24196 (those are the ticks on the Q39 clock, 4db67f3724dd: MEASURED there too). Nothing began on the two
// written ticks, so both cases read 0 frames for 25. The exchange itself was there, whole, on both.
//
// WHAT. `theOneExchange(night, man, kind, paid, lying)` gives [the tick his action began, the tick the roll is open
// on] of the one exchange in the night that is: this man's, one roll in, `paid` stacks of the push `kind` of which
// `lying` lay and the rest are out of the roll, the rest of the roll's worth its change, every piece stamped with
// that count. It names no tick. It throws when there is none and when there are two. Before it answers it binds
// the frames (one man, one break, one start, ticks in a row, one clip, the clip's steps in step with the ticks, the
// same pieces on every frame, each stamped with that break, that start and one place of the roll) and proves itself
// on copies: the exchange taken out (must throw: none), the night's other exchanges put under this one's man, break
// and start (must throw: none), the exchange written twice (must throw: two), the exchange moved (must be found
// where it is). What the exchange must then BE is the contract's and the helpers' own reading, unchanged
// (men.own-break.helpers.ts, validBreak): this file loosens none of it. Nothing here says a headset shows it.
import { expect } from "vitest";
import { config } from "../src/core/config";
import type { ExchangeFrame } from "./men.own-break.helpers";
import type { NightMeasure, StackRow } from "./men.reach.helpers";

const K = config.clock.tickHz / config.clock.puppetStepHz;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);

type Read = { rows: StackRow[]; exchanges: ExchangeFrame[] };
type Man = "Vince" | "Donnie";

const breaksOf = (night: Read): ExchangeFrame[][] => {
  const by = new Map<string, ExchangeFrame[]>();
  for (const f of night.exchanges) {
    const key = `${f.man}|${f.first}|${f.since}`;
    const list = by.get(key) ?? [];
    list.push(f);
    by.set(key, list);
  }
  return [...by.values()];
};

/** Is this break the one wanted, by its first frame and the rows of the push. No tick is compared with a number. */
const qualifies = (man: Man, kind: string, paid: number, lying: number, frames: readonly ExchangeFrame[], rows: readonly StackRow[]): boolean => {
  const f0 = frames[0]!;
  if (f0.man !== man) return false;
  const rolls = f0.pieces.filter(p => p.kind === "roll");
  const pot = f0.pieces.filter(p => p.kind === "stack" && p.move === kind);
  const change = f0.pieces.filter(p => p.kind === "stack" && p.move === "change_out");
  const pushed = rows.filter(r => r.man === man && r.since === f0.since && r.kind === kind);
  return rolls.length === 1 && rolls[0]!.move === "roll_in" && rolls[0]!.nth === 0 && rolls[0]!.of === 1 &&
    pot.length === paid && pot.every(p => p.of === paid) && pot.filter(p => p.fromHand).length === paid - lying &&
    change.length === WORTH - (paid - lying) && change.every(p => p.of === WORTH && p.fromHand) &&
    f0.pieces.length === 1 + pot.length + change.length && f0.pieces.every(p => p.lying === lying) &&
    pushed.length === paid && pushed.every(r => r.of === paid);
};

/** The one break of the night that qualifies. Throws with the count when there is none or more than one. */
const anchor = (night: Read, man: Man, kind: string, paid: number, lying: number): ExchangeFrame[] => {
  const found = breaksOf(night).filter(frames => qualifies(man, kind, paid, lying, frames, night.rows));
  if (found.length !== 1) throw new Error(`${man}, ${kind} of ${paid} out of his roll, ${lying} of his lying: qualifying exchanges ${found.length}, wanted exactly 1`);
  return found[0]!;
};

export const theOneExchange = (night: NightMeasure, man: Man, kind: string, paid: number, lying: number): readonly [since: number, open: number] => {
  expect(night.over, "the night is read to its end").toBe(true);
  const all: Read = { rows: night.rows, exchanges: night.exchanges ?? [] };
  // 1. EXACTLY ONE (none or two: the error says which).
  const frames = anchor(all, man, kind, paid, lying);
  const { since, first } = frames[0]!;
  // 2. EVERY FRAME IS THAT ONE BREAK'S.
  expect(frames.map(f => [f.man, f.first, f.since]), "one man, one break, one start").toEqual(frames.map(() => [man, first, since]));
  expect(frames.map(f => f.tick), "ticks in a row").toEqual(frames.map((_, n) => frames[0]!.tick + n));
  expect((frames[0]!.tick - since) % K, "the frames begin on a step of his action").toBe(0);
  expect([...new Set(frames.map(f => f.clip))].length, "one clip").toBe(1);
  expect(frames.map(f => f.step - frames[0]!.step), "the clip's steps in step with the ticks").toEqual(frames.map(f => Math.floor((f.tick - frames[0]!.tick) / K)));
  expect(all.exchanges.filter(f => f.man === man && f.since === since), "the frames of his with that start are these and no other").toEqual(frames);
  const ids = frames[0]!.pieces.map(p => p.id).sort();
  expect(new Set(ids).size, "one piece twice on the first frame").toBe(ids.length);
  const place = frames[0]!.pieces[0]!.source;
  for (const f of frames) {
    expect(f.pieces.map(p => p.id).sort(), `tick ${f.tick}: the pieces of the first frame, no other and none gone`).toEqual(ids);
    expect(f.pieces.filter(p => p.stamp !== first || p.since !== since || p.lying !== lying || Math.hypot(p.source[0]! - place[0]!, p.source[1]! - place[1]!, p.source[2]! - place[2]!) > 1e-9).map(p => p.id),
      `tick ${f.tick}: a piece of another break, start, count or roll`).toEqual([]);
  }
  // 3. THE CONTROLS, on copies. (The copy and the move go a whole number of 400 ticks on, to the first such tick where
  // no row and no frame of his begins: MEASURED, Donnie has a bet of his own 4000 ticks after this one in seed 1.)
  const taken = (d: number): boolean => all.rows.some(r => r.man === man && (r.since === since + d || r.first === first + d)) || all.exchanges.some(f => f.man === man && (f.since === since + d || f.first === first + d));
  const free = (from: number): number => { let d = from; while (taken(d)) d += 400; return d; };
  const dTwice = free(4000), dMoved = free(400);
  const copy = (): Read => structuredClone({ rows: all.rows, exchanges: all.exchanges });
  const mine = (f: ExchangeFrame): boolean => f.man === man && f.first === first;
  const tries = (read: Read) => () => anchor(read, man, kind, paid, lying);
  {
    const absent = copy();
    absent.exchanges = absent.exchanges.filter(f => !mine(f));
    expect(tries(absent), "the exchange taken out of the night").toThrow("qualifying exchanges 0");
  }
  {
    const swapped = copy();
    const others = swapped.exchanges.filter(f => !mine(f));
    for (const f of others) { f.man = man; f.first = first; f.since = since; }
    swapped.exchanges = others;
    expect(tries(swapped), "the night's other exchanges under this one's man, break and start").toThrow("qualifying exchanges 0");
  }
  {
    const twice = copy();
    const again = structuredClone({ frames: twice.exchanges.filter(mine), rows: twice.rows.filter(r => r.man === man && r.since === since) });
    for (const f of again.frames) { f.first += dTwice; f.since += dTwice; f.tick += dTwice; }
    for (const r of again.rows) { r.first += dTwice; r.since += dTwice; r.touch += dTwice; r.letGo += dTwice; }
    twice.exchanges.push(...again.frames);
    twice.rows.push(...again.rows);
    expect(tries(twice), "the exchange written twice").toThrow("qualifying exchanges 2");
  }
  {
    const moved = copy();
    for (const f of moved.exchanges.filter(mine)) { f.first += dMoved; f.since += dMoved; f.tick += dMoved; }
    for (const r of moved.rows.filter(q => q.man === man && q.since === since)) { r.first += dMoved; r.since += dMoved; r.touch += dMoved; r.letGo += dMoved; }
    const there = tries(moved)();
    expect([there[0]!.since, there.length], "moved, it is found where it is").toEqual([since + dMoved, frames.length]);
  }
  const open = frames[0]!.tick + K;
  console.log(`THE ONE EXCHANGE ${man} seed ${night.seed}, ${kind} of ${paid}, ${lying} lying: qualifying 1 of ${breaksOf(all).length} witnessed in the night; his action began on ${since}, the break on ${first}, the roll open on ${open}; ` +
    `frames ${frames.length}, ticks ${frames[0]!.tick} to ${frames[frames.length - 1]!.tick}, clip ${frames[0]!.clip}, steps ${frames[0]!.step} to ${frames[frames.length - 1]!.step}; controls: taken out 0, substitute 0, twice 2 (copy ${dTwice} on), moved ${dMoved} found.`);
  return [since, open];
};
