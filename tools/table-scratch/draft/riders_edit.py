p='src/scenes/table/cards.ts'; s=open(p).read()
def rep(old,new):
    global s
    assert s.count(old)==1, (s.count(old), old[:90])
    s=s.replace(old,new)
rep('''const faceTurnOf = (a: Quat, b: Quat, open = false): { na: Vec3; about: Vec3; swing: number; twist: number } | null => {''',
'''const faceTurnOf = (a: Quat, b: Quat, open = false, near?: number): { na: Vec3; about: Vec3; swing: number; twist: number } | null => {''')
rep('''  const cut = open ? TWIST_CUT_OPEN : TWIST_CUT;
  while (twist > cut) twist -= 2 * Math.PI;
  while (twist <= cut - 2 * Math.PI) twist += 2 * Math.PI;
  return { na, about, swing, twist };''','''  // `near`: the way round that is nearest to this turn (a card on a path, whose lying turn is the path's and
  // not the row's: it goes round the way a card of the row would, `rideWayPose`).
  const cut = near !== undefined && Number.isFinite(near) ? near + Math.PI : open ? TWIST_CUT_OPEN : TWIST_CUT;
  while (twist > cut) twist -= 2 * Math.PI;
  while (twist <= cut - 2 * Math.PI) twist += 2 * Math.PI;
  return { na, about, swing, twist };''')
rep('''export const qWayTurn = (a: Quat, b: Quat, s: number, steps: number, open = false): Quat => {
  const t = faceTurnOf(a, b, open);
  if (!t) return qBetween(a, b, s);
  const most = (WAY_TURN_DEGREES * Math.PI) / 180;''','''export const qWayTurn = (a: Quat, b: Quat, s: number, steps: number, open = false, mostDegrees = WAY_TURN_DEGREES, near?: number): Quat => {
  const t = faceTurnOf(a, b, open, near);
  if (!t) return qBetween(a, b, s);
  const most = (mostDegrees * Math.PI) / 180;''')
rep('''export const wayFromOf = (t: Readonly<Thing>): { seat: SeatName; i: number; n: number; hand: Vec3; at: number | null } | null => {''',
'''export const wayFromOf = (t: Readonly<Thing>): { seat: SeatName; i: number; n: number; hand: Vec3; at: number | null; of: number } | null => {''')
rep('''  return hand.every(Number.isFinite) ? { seat: d.fanSeat as SeatName, i: d.fanI, n: d.fanN, hand, at: typeof d.fanAt === "number" && Number.isFinite(d.fanAt) ? d.fanAt : null } : null;''',
'''  const of = typeof d.fanOf === "number" && d.fanOf > 0 ? d.fanOf : FAN_WAY_TICKS;
  return hand.every(Number.isFinite) ? { seat: d.fanSeat as SeatName, i: d.fanI, n: d.fanN, hand, at: typeof d.fanAt === "number" && Number.isFinite(d.fanAt) ? d.fanAt : null, of } : null;''')
i=s.index('/**\n * Where such a card is drawn: at `base`'); j=s.index('/**\n * A card with a way left has just been put on a path')
s=s[:i]+'''/** A card that rides on a path turns this much in a tick at the most by the way's rule, degrees: under WAY_TURN_DEGREES by the room the path's own turn of the card takes. */
export const RIDE_TURN_DEGREES = 20;
/**
 * Where such a card is drawn: at `base` (its path's place with the world's ride on it: `drawnOnMove`, or `t.p`)
 * moved by what the built man's hand is away from the world's hand, as much as is left of the way; turned by
 * the way's own rule (`qWayTurn`, RIDE_TURN_DEGREES a tick at the most over the `steps` ticks of its way), from
 * the fan as his hand held it (`inHand`) to the path's turn, going round as a card of his row would (`lying`:
 * the turn of a card lying in his row). Until this rule (the lead's B1037 (2), Dec 5, 2026) it kept the path's
 * turn while its middle was farther than 0.13 m from his left hold and took the whole turn inside that:
 * MEASURED on the list-read night of seed 2, of the steps of such cards as drawn, over 30 degrees in a tick
 * Sal 161 of 873, Donnie 47 of 738, Vince 0 of 818, the most 95.5 (card.18 at tick 20962, Sal's fold).
 */
export const rideWayPose = (base: Pose, inHand: Pose, worldHand: Readonly<Vec3>, share: number, lying: Quat, steps: number, open = false): Pose => {
  const s = Math.min(1, Math.max(0, share));
  if (s <= 0) return base;
  const p: Vec3 = [base.p[0] + (inHand.p[0] - worldHand[0]) * s, base.p[1] + (inHand.p[1] - worldHand[1]) * s, base.p[2] + (inHand.p[2] - worldHand[2]) * s];
  const round = faceTurnOf(lying, inHand.q, open)?.twist;
  return { p, q: qWayTurn(base.q, inHand.q, s, Math.max(1, steps), open, RIDE_TURN_DEGREES, round) };
};
'''+s[j:]
rep('''/** A fan card's middle is this near the man's left hold when it turns from lying to standing, metres. */''','''/** A fan card's middle is this near the man's left hold when it turns from lying to standing, metres. */''') if False else None
open(p,'w').write(s)
p='src/scenes/table/draw.ts'; s=open(p).read()
old='''          salPropPoses.set(t.id, rideWayPose(onMove ?? { p: t.p, q: t.q }, fanCardPose(fanAt(then), from.i, from.n), from.hand, onMove ? (onMove.way ?? 0) : wayShareOf(t), then.p));'''
new='''          const open = t.data.toFaceUp === true;
          salPropPoses.set(t.id, rideWayPose(onMove ?? { p: t.p, q: t.q }, fanCardPose(fanAt(then), from.i, from.n), from.hand, onMove ? (onMove.way ?? 0) : wayShareOf(t), rowCardPose(name, Number(t.data.slot), open).q, from.of, open));'''
assert s.count(old)==1; s=s.replace(old,new); open(p,'w').write(s)
