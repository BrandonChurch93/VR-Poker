// WHERE A MAN LOOKS WHILE HIS OWN ROW SOUNDS (the lead's B1512 (3), B1520 (2), (4), B1524 (2), (3), B1533,
// Dec 6, 2026).
//
// "While a man's own row sounds, his look's point is the one the row is said to (the man the row names, else
// the seat) from its first tick to its last; a look at a thing in that time belongs only to an action the row
// itself calls for." The puppet's look section (src/scenes/sal/puppet/system.ts) asks here on every puppet
// step of a row of his:
//
//   WHOM THE ROW IS SAID TO (`saidToOf`)
//     a row with a field `to`             "you": the seat; a man: that man; "the table": the table (below);
//                                         "himself": null, the puppet's old rule stands (his cards);
//     a row with no field `to` (the 47    the `to` of the nearest row of kind line before it in the same night
//     sounds and the 12 cues), B1520 (2)  by the same man; if that is the table, or himself, or there is none:
//                                         the man who spoke last before it, if he began to speak 180 ticks or
//                                         fewer before the row (B1524 (2)); else the seat;
//     D2.106 (B1533)                      Vince, the teller: Sal's short laugh inside Vince's story.
//
//   A ROW SAID TO THE TABLE (`tableLookOf`), B1524 (3)(c): he looks from one to another, 72 ticks each: first
//     at the man who spoke last before it (180 ticks or fewer), else at the seat; then the seat and the other
//     men in turn. No thing is in it. A change is not made with fewer than 36 ticks of the row left.
//
//   UNDER AN ACTION THAT TAKES THE HANDS AND NOT THE HEAD (shuffle, deal, push the pot), B1524 (3)(d): a
//     glance of 40 ticks at the one the row is said to, inside the row's first 120 ticks, then back to the
//     action's own look; again after 80 ticks while the row lasts (`glanceOf`). The first glance waits until
//     the look before it is 40 ticks old (a head is not thrown back inside its own turn), but not past tick 84
//     of the row, and not where the row is too short to wait.
//
// WHAT IS KEPT. Who began to speak when is not in the world (world.talk holds the rows of this tick). It is
// kept here per world, outside the world, as the faces' laugh memory is: read from world.talk on every tick
// by each man's system. A world made again from a saved one in the middle of a night starts with none of it:
// a row with no `to` then looks at the seat until the next rows are heard. Nothing here draws a random number.
import type { World } from "../../core/world";
import type { ManName } from "../../game/events";
import { LINE } from "../../talk/data";

export const MEN_NAMES: readonly ManName[] = ["Sal", "Vince", "Donnie"];
/** B1524 (2): the last other man counts only if he began to speak this many ticks or fewer before the row. */
export const LAST_SPOKE_TICKS = 180;
/** A row said to the table: ticks on each one he looks at. */
export const TABLE_PART_TICKS = 72;
/** A look is not changed with fewer ticks of the row left than this. */
export const LEAST_LEFT_TICKS = 36;
/** The glance under an action of the hands, and the least ticks between a glance's end and the next. */
export const GLANCE_TICKS = 40;
export const GLANCE_REST_TICKS = 80;
/** The glance begins by this tick of the row, so 30 ticks of it lie inside the row's first 120 (B1524 (3)(d)). */
export const GLANCE_BY_TICK = 84;
/** The actions that take the hands and not the head (the lead's three). */
export const HANDS_ACTIONS: readonly string[] = ["shuffle", "deal", "push the pot"];
/** Rows with no field `to` the lead has named a look for. */
export const NAMED: Readonly<Record<string, ManName>> = { "D2.106": "Vince" };

export type SaidTo = "You" | ManName | "table";

interface Began { lineId: string; startTick: number }
interface Memory {
  /** The newest row each man began, and the one before it. */
  rows: Record<ManName, Began[]>;
  /** The `to` of the newest row of kind line each man began, and the one before it. */
  lines: Record<ManName, (Began & { to: string | undefined })[]>;
}
const memories = new WeakMap<object, Memory>();
const memoryOf = (world: object): Memory => {
  let m = memories.get(world);
  if (!m) {
    m = { rows: { Sal: [], Vince: [], Donnie: [] }, lines: { Sal: [], Vince: [], Donnie: [] } };
    memories.set(world, m);
  }
  return m;
};
const isMan = (s: string | undefined): s is ManName => s !== undefined && (MEN_NAMES as readonly string[]).includes(s);
const toOf = (lineId: string): string | undefined => (LINE.get(lineId) as unknown as { to?: string } | undefined)?.to;
const kindOf = (lineId: string): string | undefined => (LINE.get(lineId) as unknown as { kind?: string } | undefined)?.kind;

/** One row that began: kept (for the tests too; the puppet calls `noteTalk`). */
export const noteBegan = (world: object, speaker: ManName, lineId: string, startTick: number): void => {
  const m = memoryOf(world);
  const rows = m.rows[speaker];
  if (rows.some((r) => r.startTick === startTick && r.lineId === lineId)) return;
  if (rows.length > 0 && rows[0]!.startTick > startTick) return;
  m.rows[speaker] = [{ lineId, startTick }, ...rows].slice(0, 3);
  if (kindOf(lineId) === "line") m.lines[speaker] = [{ lineId, startTick, to: toOf(lineId) }, ...m.lines[speaker]].slice(0, 3);
};

/** Reads the rows that sound on this tick into the memory. Called by each man's system on every tick. */
export const noteTalk = (world: Readonly<World>): void => {
  for (const l of world.talk.speaking) noteBegan(world, l.speaker, l.lineId, l.startTick);
};

/** The man other than `me` who began to speak last before `startTick`, 180 ticks or fewer before it; null: none. */
export const lastSpokeOf = (world: object, me: ManName, startTick: number): ManName | null => {
  const m = memoryOf(world);
  let best: { man: ManName; at: number } | null = null;
  for (const man of MEN_NAMES) {
    if (man === me) continue;
    const r = m.rows[man].find((x) => x.startTick < startTick);
    if (r && (best === null || r.startTick > best.at)) best = { man, at: r.startTick };
  }
  return best !== null && startTick - best.at <= LAST_SPOKE_TICKS ? best.man : null;
};

/** Whom the row `lineId`, begun by `me` on `startTick`, is said to; null: the puppet's old rule stands (a row said to himself, a row not in the script). */
export const saidToOf = (world: object, me: ManName, lineId: string, startTick: number): SaidTo | null => {
  if (!LINE.has(lineId)) return null;
  const to = toOf(lineId);
  if (to === "you") return "You";
  if (isMan(to)) return to === me ? null : to;
  if (to === "the table") return "table";
  if (to !== undefined) return null;
  const named = NAMED[lineId];
  if (named && named !== me) return named;
  const before = memoryOf(world).lines[me].find((x) => x.startTick < startTick);
  if (before?.to === "you") return "You";
  if (isMan(before?.to) && before!.to !== me) return before!.to as ManName;
  return lastSpokeOf(world, me, startTick) ?? "You";
};

/** A row said to the table: the one he looks at `t` ticks after its first tick, of a row `ticks` long. */
export const tableLookOf = (world: object, me: ManName, startTick: number, t: number, ticks: number): "You" | ManName => {
  const others = MEN_NAMES.filter((m) => m !== me);
  const first = lastSpokeOf(world, me, startTick);
  // By the row's first tick, so that the same row on the same tick turns the same way.
  const a = Math.floor(startTick / 4) % 2;
  const round: ("You" | ManName)[] = first !== null ? [first, "You", others.find((m) => m !== first)!, "You"] : ["You", others[a]!, "You", others[1 - a]!];
  let part = Math.max(0, Math.floor(t / TABLE_PART_TICKS));
  // The last part is not begun with fewer than 36 ticks left.
  if (part > 0 && ticks - part * TABLE_PART_TICKS < LEAST_LEFT_TICKS) part--;
  return round[part % round.length]!;
};

/**
 * Under an action of the hands: "glance" (look at the one the row is said to, for GLANCE_TICKS), "back" (the
 * action's own look again), or null. `left`: ticks of the row left; `onOne`: his look is on that one now;
 * `lookFor`: ticks since his look began; `after`: a glance of this row is behind him (his look began after
 * the action and after the row did).
 */
export const glanceOf = (t: number, left: number, onOne: boolean, lookFor: number, after: boolean): "glance" | "back" | null => {
  if (onOne) return lookFor >= GLANCE_TICKS ? "back" : null;
  if (after) return lookFor >= GLANCE_REST_TICKS ? "glance" : null;
  // The first: once the look before is 40 ticks old; by tick 84 of the row at the latest; and at once where
  // the row is too short to wait.
  return lookFor >= GLANCE_TICKS || (t >= GLANCE_BY_TICK - 4 && t <= GLANCE_BY_TICK) || left <= LEAST_LEFT_TICKS + 2 ? "glance" : null;
};
