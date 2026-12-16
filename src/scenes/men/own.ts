// WHERE A MAN'S OWN THINGS ARE, EACH PUPPET STEP, IN ROOM METRES (the lead's B8064, Dec 15, 2026: "write the actual
// drawn room-space contact points (new optional ManState.own?: { toothpick?, chain?, jacket? }) from Vince and
// Donnie each step as appropriate, absent where not present"; the shop's builder asked for them Dec 7).
//
// What his built body has: Vince a toothpick (a shape of his head) and a leather jacket, no chain. Donnie a gold
// chain and a bomber jacket, no toothpick. A thing a man has not is absent from `own`.
//
// How: a point is fixed to one bone of his built body (the toothpick to his head, the chain and the jacket's
// front to his chest; own.tool.ts reads the offsets off the film tier's shapes) and the table beside his body's
// file (`built/own.json`, own.tool.ts) holds where that puts it, in millimetres of the room, on every step of
// every performance of his file. The puppet's step reads what is drawn on that step (drawn.ts, the same reading
// his drawer makes) and writes the point: the performance's own step, and over the first steps after a change
// what is left of the gap, as his body is drawn. Not in it: his breath, the look's turn of his head and what his
// face lays on (tests/men.own.test.ts measures how far the drawn body's point stands from the written one).
import type { ManState, Vec3 } from "../../core/world";
import type { Drawn } from "./drawn";
import { bendAt, bentPoint } from "./dip";
import { add, rot } from "../../hands/math";
import type { TrunkTurn } from "./headsum";
import { counterLean, leaned } from "./counter";

export type OwnName = "toothpick" | "chain" | "jacket";
export type Own = Partial<Record<OwnName, Vec3>>;
export interface OwnTable {
  /** The points the man has, in the order of each step's numbers. */
  points: OwnName[];
  /** Each point's bone and its place in that bone's own frame, metres. */
  fixed: Partial<Record<OwnName, { bone: string; at: [number, number, number]; from: string }>>;
  /** By performance: for every step, x y z of each point in millimetres of the room. */
  clips: Record<string, number[][]>;
  /** His home pose (nothing plays). */
  home: number[];
}

const rowOf = (table: OwnTable, name: string, step: number, as: string): readonly number[] => {
  if (as !== "PLAYS") return table.home;
  const rows = table.clips[name];
  if (!rows || rows.length === 0) return table.home;
  return rows[step < 0 ? 0 : step >= rows.length ? rows.length - 1 : step]!;
};

const lay = (table: OwnTable, d: Readonly<Drawn>, out: number[]): void => {
  const row = rowOf(table, d.name, d.step, d.as);
  for (let i = 0; i < out.length; i += 1) out[i] = row[i]!;
  const left = d.from && d.mix !== undefined ? 1 - d.mix : 0;
  if (!d.from || !(left > 0)) return;
  // What is left of the gap there was at the change: from this performance's pose on the step the going-over
  // began (`over`) to the pose he was in (`from`), as drawn.ts lays it on his bones.
  const was = new Array<number>(out.length).fill(0);
  lay(table, d.from, was);
  const over = d.over ? rowOf(table, d.over.name, d.over.step, d.over.as) : row;
  for (let i = 0; i < out.length; i += 1) out[i] = out[i]! + left * (was[i]! - over[i]!);
};

/** His own things' places for what is drawn of him on this step, room metres to the millimetre's tenth. */
export const ownAt = (table: OwnTable, drawn: Readonly<Drawn>): Own => {
  const mm = new Array<number>(table.points.length * 3).fill(0);
  lay(table, drawn, mm);
  const out: Own = {};
  table.points.forEach((name, i) => {
    out[name] = [Math.round(mm[i * 3]! * 10) / 10000, Math.round(mm[i * 3 + 1]! * 10) / 10000, Math.round(mm[i * 3 + 2]! * 10) / 10000];
  });
  return out;
};

/** During the bend read the fixed points in the live chest frame. The
 * ordinary table lists the clip alone, before any breath, turn or bend. */
export function lossOwn(own: Own, table: OwnTable, { lossChest }: TrunkTurn) {
  if (!lossChest) return;
  for (const key of ["chain", "jacket"] as const) {
    const fixed = table.fixed[key];
    if (fixed?.bone === "chest") own[key] = add(lossChest.p, rot(lossChest.q, fixed.at));
  }
}

/** What the puppet is given (src/scenes/sal/puppet/system.ts, the option `own`). */
export const ownGiver =
  (table: OwnTable, drawnAt: (s: Readonly<ManState>, tick: number, k: number) => Drawn) =>
  (s: Readonly<ManState>, tick: number, k: number): Own => {
    const own = ownAt(table, drawnAt(s, tick, k));
    const angle = bendAt(s, tick, k);
    if (angle && own.chain) own.chain = bentPoint(own.chain, angle);
    if (angle && own.jacket) own.jacket = bentPoint(own.jacket, angle);
    const lean = counterLean(s, tick, k);
    if (lean && own.chain) own.chain = leaned(own.chain, lean);
    if (lean && own.jacket) own.jacket = leaned(own.jacket, lean);
    return own;
  };
