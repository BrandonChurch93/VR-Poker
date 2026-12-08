import sys
stub = len(sys.argv) > 1 and sys.argv[1] == "stub"
p='/tmp/wt/src/scenes/table/queries.ts'; s=open(p).read()
old='import { kindOf, qAxis, qLying, qMul, qTurn, qUnit, yawOf } from "./kinds";'
assert old in s
s=s.replace(old,'import { kindOf, qAxis, qLying, qMul, qTurn, qUnit, yawOf, type Kind } from "./kinds";')
anchor='// ---- a push ----\n'
assert s.count(anchor)==1
body_real='''  if (id === FAN_ID) return null;
  const t = thingById(things, id);
  if (!t || t.heldBy === null || isCard(t)) return null;
  const now = lowPointOf(kindOf(t.kind), grip.p, qUnit(grip.q));
  const was = lowPointOf(kindOf(t.kind), t.p, qUnit(t.q));
  if (!now.every(Number.isFinite) || !was.every(Number.isFinite)) return null;
  const top = TABLE.feltY + TABLE.railRise;
  const d1 = hyp2(now[0], now[2]);
  const at = d1 > TABLE.feltRadius && d1 <= TABLE.radius && now[1] <= top + STRUCK.nearM && now[1] >= top - SIM.dipM;
  const wasAt = t.data.atRail === true;
  t.data.atRail = at;
  if (taken || !at || wasAt) return null;
  const d0 = hyp2(was[0], was[2]);
  // Down onto its top; or, lower than its top, out of the felt into its inner face or in from outside into its outer one.
  const speed = was[1] > top + STRUCK.nearM ? (was[1] - now[1]) * tickHz : now[1] < top ? (d0 <= TABLE.feltRadius ? (d1 - d0) * tickHz : d0 > TABLE.radius ? (d0 - d1) * tickHz : 0) : 0;
  if (!(speed >= STRUCK.minSpeed) || speed > HAND.jumpSpeed) return null;
  const last = Number(t.data.struckAt);
  if (Number.isFinite(last) && tick >= last && tick - last < againTicks) return null;
  t.data.struckAt = tick;
  const row: ThingHappening = { what: "struck", id: t.id, at: clampInRoom([now[0], top, now[2]]), speed: sanitizeEventSpeed(speed), on: "rail" };
  things.happened.push(row);
  return row;
'''
body_stub='''  void things; void id; void grip; void tick; void tickHz; void againTicks; void taken;
  return null;
'''
new='''// ---- a held thing struck on the rail ----
/**
 * A HELD THING STRUCK ON THE RAIL (the lead's B2817 (6), Dec 7, 2026: "A struck row when a held thing meets
 * the rail (thing, speed, place)"; the word is core's, B2860 (3)).
 *
 * The thing's lowest point (`lowPointOf`: the lowest corner of its box as the hand turns it) meets the rail
 * when it comes to be over the leather (farther from the table's middle than the felt's edge, no farther than
 * the table's) and no higher over the rail's top than STRUCK.nearM, nor deeper under it than a held thing
 * may dip (SIM.dipM: deeper, it is put outside the table's side). One row on the tick it comes to be so:
 *   { what: "struck", id: the thing, at: its lowest point's place on the rail's top, speed, on: "rail" }.
 * The speed is the speed it closes with, metres a second: downward when it came from higher than nearM over
 * the top; outward when it was low over the felt and meets the rail's inner face; inward when it was low
 * outside the table and meets the outer one. Slower than STRUCK.minSpeed it is laid there, not struck: no row.
 * Faster than a tracked hand can move (HAND.jumpSpeed) it is a jump of the tracking: no row.
 * None on the tick the thing is taken, none while it stays at the rail, none again from the same thing
 * sooner than a knock may come again from the same hand (`againTicks`), none for a card or the fan.
 * Where it was a tick ago is read off the thing itself (it is where the hand had it, kept out of the solids).
 */
export const STRUCK = {
  /** The lowest point of a held thing this near over the rail's top has met it, metres (the knock's own: KNOCK.nearM). */
  nearM: KNOCK.nearM,
  /** Slower than this it is laid on the rail, not struck on it, metres a second (the knock's own: KNOCK.minSpeed). */
  minSpeed: KNOCK.minSpeed,
} as const;
/** The lowest point of a thing of this kind at this place and turn: the lowest corner of its box (for a round thing, of the box around it). */
export const lowPointOf = (kind: Kind, p: Vec3, q: Quat): Vec3 => {
  const out: Vec3 = [p[0], p[1], p[2]];
  for (let a = 0; a < 3; a++) {
    const unit: Vec3 = [a === 0 ? 1 : 0, a === 1 ? 1 : 0, a === 2 ? 1 : 0];
    const axis = qTurn(q, unit);
    const way = axis[1] > 1e-9 ? -1 : axis[1] < -1e-9 ? 1 : 0;
    const half = kind.size[a] / 2;
    out[0] += way * half * axis[0];
    out[1] += way * half * axis[1];
    out[2] += way * half * axis[2];
  }
  return out;
};
/** Reads it for the thing `id` in a hand whose grip is now at `grip`, BEFORE the thing is carried there; `taken`: the hand took it on this tick. */
export const readStruck = (things: ThingsSlice, id: string, grip: Pose, tick: number, tickHz: number, againTicks: number, taken: boolean): ThingHappening | null => {
''' + (body_stub if stub else body_real) + '''};

'''
s=s.replace(anchor,new+anchor); open(p,'w').write(s)
p='/tmp/wt/src/scenes/table/index.ts'; s=open(p).read()
old='      if (hand.holds !== null) carry(things, hand.holds, side, grip);\n'
assert s.count(old)==1
new='''      // A held thing that meets the rail on this tick: one "struck" row (queries.ts, readStruck; B2817 (6)). Read before it is carried there.
      if (hand.holds !== null) readStruck(things, hand.holds, grip, safeTick, clock.tickHz, Math.round(handsTuning.knockAgainSeconds * clock.tickHz), was.holds !== hand.holds);
'''
s=s.replace(old,new+old)
old='pushWith, readKnock, release,'
assert old in s; s=s.replace(old,'pushWith, readKnock, readStruck, release,')
open(p,'w').write(s)
