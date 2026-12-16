// A TOP UP'S STACKS LIE BY THE END OF THE ACTION HE BRINGS THEM WITH (the men's ask, Dec 15, 2026: "end the
// world's ways at his action's end (mvUntil), so Donnie's wait is the 2 to 4 ticks of the stamp and not 24";
// the lead's B8286: "measure mvUntil on this combined branch and fix the delay if shown").
//
// MEASURED before this (d72d9e47cc11, night.first): `bringStacks` starts the 20 ways 4 ticks apart whoever the
// man is, so the last lies about 105 ticks after the game's word. Vince's top up plays 104 ticks: his last
// stack lay 0 to 1 tick after his action's end. Donnie's plays 84: his lay 20 to 22 ticks after it, and his
// next order began 24 ticks after it.
//
// THE RULE. On the tick the stamps of a top up get his action (handsteps.ts, `stampMen`: `mvKnown`, with the
// action's end `mvUntil`), the ways of it that have not begun yet (the stacks still wait in his hand) are set
// closer together in time, each by the same share, so that the last lies on `mvUntil`: never earlier than the
// tick after this one, never less than a tick after the one before it, never later than they were. A way's
// own length and shape are not touched; a way that has begun is not touched; with no action's end on the
// stamp (no man built) nothing is touched.
import type { Thing } from "../../core/world";
import { pathEnd } from "./cards";

export const endTopUpWaysWithAction = (list: readonly Thing[], tick: number): void => {
  let seats: Map<string, Thing[]> | null = null;
  for (const t of list) {
    const d = t?.data;
    if (!d || t.kind !== "stack" || d.mvKind !== "top_up" || d.mvKnown !== tick || d.path !== true) continue;
    if (typeof d.mvUntil !== "number" || d.mvCut !== null || d.mvAlone === true || typeof d.mvSeat !== "string") continue;
    if (!(Number(d.pathT0) > tick)) continue;
    const key = `${d.mvSeat} ${String(d.mvSince)}`;
    seats ??= new Map();
    const row = seats.get(key);
    if (row) row.push(t);
    else seats.set(key, [t]);
  }
  if (!seats) return;
  for (const ways of seats.values()) {
    ways.sort((a, b) => Number(a.data.pathT0) - Number(b.data.pathT0) || Number(a.data.mvNth) - Number(b.data.mvNth));
    const until = Number(ways[0]!.data.mvUntil);
    const first = Number(ways[0]!.data.pathT0);
    // The share of each start's distance from the first that is kept: the most with which every way ends by `until`.
    let share = 1;
    for (const t of ways) {
      const after = Number(t.data.pathT0) - first;
      if (after > 0) share = Math.min(share, (until - (pathEnd(t) - Number(t.data.pathT0)) - first) / after);
    }
    if (!(share < 1)) continue;
    share = Math.max(0, share);
    let before = first - 1;
    for (const t of ways) {
      const was = Number(t.data.pathT0);
      const start = Math.min(was, Math.max(before + 1, Math.floor(first + (was - first) * share)));
      t.data.pathT0 = start;
      before = start;
    }
  }
};
