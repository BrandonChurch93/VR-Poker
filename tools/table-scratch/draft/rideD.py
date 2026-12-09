import re
p='src/scenes/table/cards.ts'
s=open(p).read()
old='''const WAY_KEYS = ["fanUp", "fanOf", "fanDx", "fanDy", "fanDz", "fanI", "fanN", "fanSeat"] as const;
/** A card that rides on a path gives up this much of its way from the hand in a tick, at the most, metres. */
const RIDE_STEP_M = 0.02;
'''
new='''const WAY_KEYS = ["fanUp", "fanOf", "fanDx", "fanDy", "fanDz", "fanI", "fanN", "fanSeat", "fanPx", "fanPy", "fanPz"] as const;
/** A card that rides on a path gives up this much of its way from the hand in a tick while it has the ticks for it, metres. */
const RIDE_STEP_M = 0.02;
/**
 * The path's own step and what the card gives up of its way from the hand in the same tick are together no
 * longer than this, metres (B528's 60 mm, with room for what the built hand is away from the world's). Where
 * the path alone goes further in a tick the card gives up nothing on that tick.
 */
const RIDE_WITH_PATH_M = 0.054;
'''
assert old in s; s=s.replace(old,new)
old='''    if (t.data.path) {
      // On a path (a discard, a fold, a gather from the hand): the path is the same as ever, and what is left
      // of the card's way from the hand rides on the path's place of this tick (`stepPaths` wrote it).
      const left = free && typeof t.data.fanDx === "number" ? t.data.fanUp - 1 : 0;
      if (left <= 0) dropWay(t);
      else {
        t.data.fanUp = left;
        const ride = wayLeftOf(t)!;
        t.p = [t.p[0] + ride[0], t.p[1] + ride[1], t.p[2] + ride[2]];
      }
      continue;
    }
'''
new='''    if (t.data.path) {
      // On a path (a discard, a fold, a gather from the hand): the path is the same as ever, and what is left
      // of the card's way from the hand rides on the path's place of this tick (`stepPaths` wrote it).
      const left = free && typeof t.data.fanDx === "number" ? rideLeft(t, tick) : 0;
      if (left <= 0) dropWay(t);
      else {
        t.data.fanPx = t.p[0];
        t.data.fanPy = t.p[1];
        t.data.fanPz = t.p[2];
        t.data.fanUp = left;
        const ride = wayLeftOf(t)!;
        t.p = [t.p[0] + ride[0], t.p[1] + ride[1], t.p[2] + ride[2]];
      }
      continue;
    }
'''
assert old in s; s=s.replace(old,new)
old='''export const stepFanWays = (things: ThingsSlice): void => {'''
new='''export const stepFanWays = (things: ThingsSlice, tick = NaN): void => {'''
assert old in s; s=s.replace(old,new)
old='''/**
 * A man's card that is on its way down from his hand and is now put on a path: it lies in his row for the'''
new='''/**
 * One tick of a card that rides on a path: what is left of `data.fanUp` after it. `t.p` is the path's place of
 * this tick (`stepPaths` wrote it; the ride is not on it yet) and `fanPx, fanPy, fanPz` the path's place of the
 * tick before (the path's start on the first). The card gives up its even share of the way (`fanOf` ticks of
 * it, RIDE_STEP_M a tick at the most where the path is long enough), more where it must to be down before the
 * path ends, and never so much that the path's step and the ride's together are longer than RIDE_WITH_PATH_M:
 * where the path is at its fastest the card keeps its height over it and comes down as the path slows.
 * With no tick given (a caller that does not say it) it gives up one tick's even share, as before.
 */
const rideLeft = (t: Thing, tick: number): number => {
  const d = t.data;
  const up = Number(d.fanUp);
  const of = typeof d.fanOf === "number" && d.fanOf > 0 ? d.fanOf : FAN_WAY_TICKS;
  const f: Vec3 = [Number(d.fanDx), Number(d.fanDy), Number(d.fanDz)];
  const far = Math.hypot(f[0], f[1], f[2]);
  const was: Vec3 = [Number(d.fanPx ?? d.fromX), Number(d.fanPy ?? d.fromY), Number(d.fanPz ?? d.fromZ)];
  if (!Number.isFinite(tick) || !(far > 1e-9) || !was.every(Number.isFinite) || !t.p.every(Number.isFinite)) return up - 1;
  const ticksLeft = pathEnd(t) - tick;
  if (!(ticksLeft > 2)) return 0;
  const left = (up / of) * far;
  // The path's step of this tick, and how much of it lies along the way down (the ride goes against `f`).
  const v: Vec3 = [t.p[0] - was[0], t.p[1] - was[1], t.p[2] - was[2]];
  const along = -(v[0] * f[0] + v[1] * f[1] + v[2] * f[2]) / far;
  const room = RIDE_WITH_PATH_M * RIDE_WITH_PATH_M - (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) + along * along;
  // The most it may give up: the step of path and ride together is |v - r * f/far|, held at RIDE_WITH_PATH_M.
  const most = Math.max(0, room >= 0 ? -along + Math.sqrt(room) : -along);
  const want = Math.max(far / of, left / Math.max(1, ticksLeft - 2));
  const gives = Math.min(most, want, left);
  const after = left - gives;
  return after < 1e-4 ? 0 : (after / far) * of;
};
/**
 * A man's card that is on its way down from his hand and is now put on a path: it lies in his row for the'''
assert old in s; s=s.replace(old,new,1)
open(p,'w').write(s)
p='src/scenes/table/index.ts'
s=open(p).read()
old='    stepFanWays(things);'
assert s.count(old)==1; s=s.replace(old,'    stepFanWays(things, safeTick);')
open(p,'w').write(s)
