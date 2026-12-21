import type { SoundEvent, Thing, Vec3 } from "../core/world";

// No scene loads, look-ahead, clocks or writes. Both readers supply the same
// absolute cue and the same visible poses, NOT the simulation's path positions.
// The reader must include the entire list, even detached or invisible pieces.
export interface RakeFrame {
  tick: number;
  list: readonly Thing[];
  // Missing pose = hidden or unverified. touch comes from the actual giver.
  drawn: ReadonlyMap<string, { p: Readonly<Vec3>; touch: number }>;
}
export interface RakeBinding {
  readonly cue: number;
  readonly first: number;
  readonly stamps: readonly string[];
}

function cohort(frame: RakeFrame, first: number, cue: number) {
  const group = frame.list.filter(t => t.data.mvKind === "pot" && t.data.mvFirst === first);
  if (!group.length) return;
  const winner = group[0].owner;
  const ids = new Set(group.map(t => t.id));
  if (!winner || ids.size !== group.length || frame.list.filter(t => ids.has(t.id)).length !== group.length) return;
  const stamps: string[] = [], poses: Readonly<Vec3>[] = [];
  for (const t of group) {
    const d = t.data, pose = frame.drawn.get(t.id), n = d.mvNth;
    if (!pose || pose.touch !== cue || pose.p.length !== 3 || !pose.p.every(Number.isFinite) ||
        t.heldBy !== null || (t.where !== "table" && t.where !== "air") ||
        t.owner !== winner || t.kind !== "stack" || d.spot !== "pile" ||
        d.mvOf !== group.length || typeof n !== "number" || !Number.isSafeInteger(n) ||
        n < 0 || n >= group.length || stamps[n] !== undefined ||
        d.mvSeat !== "Sal" || d.mvAlone === true || d.mvCut !== null ||
        (d.mvAction !== "push the pot" && d.mvAction !== "pull in the pot") ||
        typeof d.mvSince !== "number" || !Number.isSafeInteger(d.mvSince) || d.mvSince > cue ||
        typeof d.mvKnown !== "number" || !Number.isSafeInteger(d.mvKnown) || d.mvKnown > cue) return;
    stamps[n] = JSON.stringify([t.id, winner, Object.keys(d).filter(k => k.startsWith("mv")).sort().map(k => [k,d[k]])]);
    poses[n] = pose.p;
  }
  return { stamps, poses };
}

/** Bind only at the original cue (first state containing the logged row).
 * first = the table's send tick for this pot, never the nearest old stamp.
 * Keep this immutable value per voice across decode; without history abstain. */
export function bindRake(row: Readonly<SoundEvent>, first: number, state: RakeFrame): RakeBinding | undefined {
  if (row.id !== "money.rake" || row.kind !== "sound" || row.action !== "play" ||
      row.key !== null || row.loop || row.source !== "table" || !row.at ||
      !Number.isSafeInteger(first) || first > row.tick || !Number.isSafeInteger(row.tick) ||
      state.tick !== row.tick + 1) return;
  const group = cohort(state, first, row.tick);
  if (group) return Object.freeze({ cue: row.tick, first, stamps: Object.freeze(group.stamps) });
}

/** Sample only for the life of this play. Two adjacent drawn states are
 * needed, also on a late start. No movement or uncertain identity: no override. */
export function rakePlace(key: RakeBinding | undefined, previous: RakeFrame, now: RakeFrame): Vec3 | undefined {
  if (!key || now.tick <= key.cue || !Number.isSafeInteger(now.tick) || previous.tick !== now.tick - 1) return;
  const a = cohort(previous, key.first, key.cue), b = cohort(now, key.first, key.cue);
  if (!a || !b || a.stamps.length !== key.stamps.length || b.stamps.length !== key.stamps.length) return;
  let x = 0, y = 0, z = 0, count = 0;
  for (let i = 0; i < key.stamps.length; i++) {
    if (a.stamps[i] !== key.stamps[i] || b.stamps[i] !== key.stamps[i]) return;
    const p = a.poses[i], q = b.poses[i];
    if (Math.hypot(q[0]-p[0], q[1]-p[1], q[2]-p[2]) <= 1e-6) continue;
    x += q[0]; y += q[1]; z += q[2]; count++;
  }
  if (count && [x,y,z].every(Number.isFinite)) return [x/count, y/count, z/count];
}
