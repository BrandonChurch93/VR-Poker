import sys
root=sys.argv[1]
p=root+'/src/scenes/table/things.ts'
s=open(p).read()
a='''/** Throws or drops a thing: free, awake, with this speed and spin. */
export const letFly ='''
assert s.count(a)==1
b='''/**
 * THE HIGHEST TOP a falling thing can meet on `list`: the rail's, the two side spots', and the top of every thing
 * that stands or lies on the table or the floor as it stands now (upright or on its side, whichever is the
 * taller). For `stepAloneInAir`: read once a fall, while nothing but the copy moves.
 */
export const highestTop = (list: readonly Thing[], copy: Thing): number => {
  let top = Math.max(TABLE.feltY + TABLE.railRise, SIDE_TABLE.top, CRATE.top);
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (!g || g === copy || (g.where !== "table" && g.where !== "floor") || !Array.isArray(g.p) || !hasKind(g.kind)) continue;
    const size = KINDS[g.kind]!.size;
    const up = g.p[1] + (size[0] > size[1] ? size[0] : size[1]) / 2;
    if (up > top) top = up;
  }
  return top;
};
/** How far over the highest top a thing's underside is at the least for a tick of it to be stepped in the air alone. */
const IN_AIR_OVER_M = 0.001;
/**
 * ONE TICK OF A THING ALONE THAT CAN MEET NOTHING IN IT (the lead's B3331 (2), Dec 8, 2026: "the in-air stretch
 * of a fall played ahead is worked out ... (no engine tick until the first touch)"). The very sums of
 * `stepAlone` for a thing in the air, in the same order, without the reads that find what it meets: the top
 * under it, the men, the table's side, the side spots, the pile's rule and the edges. So where it comes to is
 * the same to the last bit. False, and nothing done, when the tick may meet something; `stepAlone` steps it then:
 *   - its underside, less all it can fall in the tick, is not IN_AIR_OVER_M over `over` (highestTop), or its
 *     top, with all it can rise, would reach the ceiling;
 *   - seen from above it could reach a wall or a man's post in the tick;
 *   - it carries what a step takes off or reads first: the card's lift (`up`), a way off the card (`offX`), an
 *     edge it stood on (`edge`); or a number of it is not finite.
 */
export const stepAloneInAir = (copy: Thing, clock: ClockNumbers, over: number): boolean => {
  const d = copy.data;
  if (!d || "up" in d || typeof d.offX === "number" || (typeof d.edge === "string" && d.edge !== "")) return false;
  if (isBadPos(copy.p) || isBadQuat(copy.q) || isBadVec3(copy.v) || isBadVec3(copy.w)) return false;
  const kind = kindOf(copy.kind);
  const half = halfOf(copy);
  const r = radiusOf(copy);
  const dt = 1 / clock.tickHz;
  const vy = copy.v[1];
  // All it can fall in the tick: its speed down now and what the fall adds in the tick, each over the whole tick.
  const fall = (vy < 0 ? -vy : 0) * dt + SIM.gravity * dt * dt;
  if (!(copy.p[1] - half - fall > over + IN_AIR_OVER_M)) return false;
  if (!(copy.p[1] + half + (vy > 0 ? vy : 0) * dt < ROOM.ceiling - IN_AIR_OVER_M)) return false;
  // All it can go sideways in the tick (the air only slows it).
  const side = hyp2(copy.v[0], copy.v[2]) * dt + IN_AIR_OVER_M;
  const x0 = copy.p[0];
  const z0 = copy.p[2];
  if (!(x0 - side > ROOM.x0 + r && x0 + side < ROOM.x1 - r && z0 - side > ROOM.z0 + r && z0 + side < ROOM.z1 - r)) return false;
  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    if (!(hyp2(x0 - m.x, z0 - m.z) - side > m.r + r)) return false;
  }
  const t = copy;
  const h = 1 / (clock.tickHz * clock.physicsSubsteps);
  for (let s = 0; s < clock.physicsSubsteps; s++) {
    // stepOne, in the air.
    t.v[1] -= SIM.gravity * h;
    const keep = Math.max(0, 1 - kind.air * h);
    t.v[0] *= keep;
    t.v[2] *= keep;
    if (kind.flat && t.v[1] < 0) t.v[1] *= Math.max(0, 1 - kind.air * 2 * h);
    const wn = hyp3(t.w[0], t.w[1], t.w[2]);
    if (wn > 0) t.q = qUnit(qMul(qAxis([t.w[0] / wn, t.w[1] / wn, t.w[2] / wn], wn * h), t.q));
    t.v = clampVelocity(t.v, t.data.letGo === true ? SIM.letGoSpeed : SIM.maxSpeed);
    const dx = t.v[0] * h;
    const dy = t.v[1] * h;
    const dz = t.v[2] * h;
    const far = hyp3(dx, dy, dz);
    if (!Number.isFinite(far) || far === 0) continue;
    const pieces = Math.max(1, Math.ceil(far / SIM.pieceM));
    // movePiece, meeting nothing.
    for (let i = 0; i < pieces; i++) {
      t.p[0] = t.p[0] + t.v[0] * h / pieces;
      t.p[2] = t.p[2] + t.v[2] * h / pieces;
      t.p[1] = t.p[1] + t.v[1] * h / pieces;
    }
  }
  // stepAlone's end: in the air, not slow.
  copy.where = "air";
  copy.data.rest = 0;
  return true;
};

'''
if 'stepAloneInAir' not in s:
    s=s.replace(a,b+a)
open(p,'w').write(s)
p=root+'/src/scenes/table/letgo.ts'
s=open(p).read()
a='''      const lies = stepAlone(list, copy, clock);
'''
assert s.count(a)==1
b='''      if (AHEAD_IN_AIR.on && stepAloneInAir(copy, clock, (over ??= highestTop(list, copy)))) {
        AHEAD_TALLY.ticks++;
        continue;
      }
      AHEAD_TALLY.engine++;
      const lies = stepAlone(list, copy, clock);
'''
s=s.replace(a,b)
a='''  aheadBegins(list, copy);
  try {
    for (let n = 0; n < LET_GO.mostTicks; n++) {'''
assert s.count(a)==1
s=s.replace(a,'''  aheadBegins(list, copy);
  let over: number | undefined;
  try {
    for (let n = 0; n < LET_GO.mostTicks; n++) {''')
a='export const LET_GO_TRIAL = { spread: false };'
assert s.count(a)==1
s=s.replace(a,a+'''
/**
 * A tick played ahead in which the thing can meet nothing is stepped by its own sums alone (things.ts,
 * stepAloneInAir). ON in the game; a row turns it off to read the same fall by the engine's tick.
 */
export const AHEAD_IN_AIR = { on: true };''')
s=s.replace('aheadBegins, aheadEnds,','aheadBegins, aheadEnds, highestTop, stepAloneInAir,',1)
assert 'highestTop, stepAloneInAir' in s
import re
m=re.search(r'export const AHEAD_TALLY = \{ falls: 0, rests: 0, ticks: 0,',s)
assert m
s=s.replace('export const AHEAD_TALLY = { falls: 0, rests: 0, ticks: 0,','export const AHEAD_TALLY = { falls: 0, rests: 0, ticks: 0, engine: 0,',1)
open(p,'w').write(s)
