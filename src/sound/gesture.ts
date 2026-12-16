// A MAN'S CLOTH AS HIS HAND ANSWERS A TOUCH (the lead's B8537 and B8544, Dec 16, 2026: "overdue coverage of visible
// actions with available recordings"; B8489: "existing recorded effects that can cover missing reactions faithfully").
//
// The men answer a thing done to them with a stroke of the right hand (src/scenes/men: physicals.ts keeps the touch,
// gesture.ts starts the stroke when the hand is free, lineplay.ts places the drawn hand): Donnie's hand to his heart
// after a pat, to his cheek after a slap, over his cards, his glass, his money, his chain; Vince's to his hair, his
// lapel, his toothpick. MEASURED Dec 16, 2026 (night.later, seed 1987, each event by itself): where the stroke begins
// with his lean, the lean's own cloth sounds 5 to 9 ticks after it (MARK_SOUNDS); where the hand had to wait (his ante
// came first) the stroke begins while he sits still, the drawn hand is away 56 to 180 ticks, its place 132 to 735 mm
// from his resting hand, and his seat sounded nothing: 16 of the 45 events that have a stroke.
//
// The list (sound/sounds.json): cloth.leather, "Vince's jacket", "Vince moves"; cloth.satin, "Donnie's jacket",
// "Donnie moves". One play at his seat on the first puppet step his hand is drawn off its place, unless his body's
// own move already sounds his cloth within the hand's way up. The sound LISTENS ONLY: it reads the men's state and
// asks the men's own function where the hand is drawn; it starts no stroke and writes nothing but the log.
// Sal has no such stroke (his answers are whole performances of his body): no row.
import type { Ctx, World } from "../core/world";
import { gestureAt } from "../scenes/men/gesture";
import { linePoseAt } from "../scenes/men/lineplay";
import { sounding } from "./log";
import { TUNING } from "./tuning";

/** The man's own cloth, by the list's own words. */
export const GESTURE_CLOTH = { Vince: "cloth.leather", Donnie: "cloth.satin" } as const;
type Wearer = keyof typeof GESTURE_CLOTH;
/** A row that sounds a man's cloth at a point of his action (a row of MARK_SOUNDS of src/sound/system.ts). */
export interface ClothRow { action: string; at?: number; id: string; man?: string }

/**
 * The cloth of the strokes that begin to be drawn on this very tick: which row, at whose seat, how hard. Pure.
 * `k`: ticks of one puppet step. `rows`: the rows that already sound a man's cloth at a point of his action.
 */
export const soundsOfGestures = (world: Readonly<World>, rows: readonly ClothRow[], k: number): { id: string; source: string; force: number }[] => {
  const out: { id: string; source: string; force: number }[] = [];
  for (const man of Object.keys(GESTURE_CLOTH) as Wearer[]) {
    const now = world.men[man];
    const g = now?.gesture;
    // Only a stroke that answers a thing done to him (the shop's or the hands' event), on its first drawn step.
    if (!g || !g.event || g.done || g.since == null || world.tick !== g.since + k) continue;
    const act = gestureAt(now, world.tick, k);
    if (!act || act.id !== g.id) continue;
    // Where the men's own placing draws no hand for it (a look of the eyes alone, a hand that is busy): silent.
    const pose = linePoseAt(world, man, world.tick, k);
    if (!pose || pose.id !== g.id || !(pose.R.share > 0)) continue;
    const id = GESTURE_CLOTH[man];
    // His body's own move (his lean) sounds this cloth within the hand's way up: that one play is the move's.
    const way = act.rise * k;
    const moving = now.action !== "idle" && rows.some((row) => {
      if (row.id !== id || row.at === undefined || row.action !== now.action || (row.man && row.man !== man)) return false;
      const due = now.actionSince + Math.round(row.at * (now.actionUntil - now.actionSince));
      return due >= g.since! - way && due <= g.since! + way;
    });
    if (!moving) out.push({ id, source: `seat:${man}`, force: TUNING.plainForce });
  }
  return out;
};

export const stepGestures = (world: World, ctx: Ctx, rows: readonly ClothRow[], k: number): void => {
  for (const s of soundsOfGestures(world, rows, k)) sounding(world, ctx, s);
};
