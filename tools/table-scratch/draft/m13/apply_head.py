import re,sys
p='/tmp/wt/src/scenes/table/things.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a, s.count(a))
    s=s.replace(a,b)
rep('''import type { Quat, Thing, ThingHappening, ThingsSlice, Vec3 } from "../../core/world";''','''import type { Quat, Thing, ThingHappening, ThingsSlice, Vec3 } from "../../core/world";''')
anchor='''export const MEN_SOLIDS = (["Sal", "Vince", "Donnie"] as const).map((name) => ({ name, x: SEATS[name].at[0], z: SEATS[name].at[1], r: SEATS[name].solidRadius }));
'''
new=anchor+'''
/**
 * A MAN'S HEAD, TO A THING IN FLIGHT, IS HIS DRAWN HEAD (the lead's B2921 (2), B2948 and B2950, Dec 7, 2026:
 * "world.men.<man>.headDrawn = { p, q, halfM } ... p the middle of the drawn skin on the tick, q the drawn
 * head's turn, halfM the half sizes in the head's own axes. Not a ball"; "The post below head height stays.";
 * "the step hands them a small read-only list of the three men's head places, so the solid stays a function
 * of what it is given").
 * `headSolidsOf` reads the three rows once a tick and writes the list the step hands to `stepFreeThings`;
 * nothing below reads the world. A row whose man carries no such slice, or one that is no number, is off:
 * his solid is then the post at every height, as it always was. With a row on, to a thing in flight
 * (`movePiece`) his solid is the post for a thing whose underside is under the head's underside, and the
 * head for a thing that reaches into the head's heights. To a thing held, laid or sent on a way it is still
 * the post at every height (`keepOut`, `insideASolid`, letgo.ts's ways round a man).
 *
 * The head is the ellipsoid of those half sizes, turned by q about p. A thing is, as everywhere in this
 * file, an upright round thing. Cut level at a height y over its middle the ellipsoid is one ellipse (`a`,
 * `b`, turned by `c`, `s`), made smaller by sqrt(1 - y²/up²) and moved by y times (`k1`, `k2`) in the
 * ellipse's own axes: the thing is held against the cut it is deepest in, of those its heights reach, and
 * is put out of that cut, made wider by the thing's own radius, along the line from the cut's middle.
 * The rows are three, written in place: nothing is made on a tick.
 */
export type HeadDrawn = { readonly p: Vec3; readonly q: Quat; readonly halfM: Vec3; readonly radiusM?: number };
export type HeadSolid = { name: string; on: boolean; x: number; y: number; z: number; up: number; a: number; b: number; c: number; s: number; k1: number; k2: number; ky: number };
const headRow = (name: string): HeadSolid => ({ name, on: false, x: 0, y: 0, z: 0, up: 0, a: 0, b: 0, c: 1, s: 0, k1: 0, k2: 0, ky: 0 });
/** The list while no head is said: every man is his post. */
export const NO_HEADS: readonly Readonly<HeadSolid>[] = [];
const HEAD_ROWS: HeadSolid[] = MEN_SOLIDS.map((m) => headRow(m.name));
/** Three rows of one's own (a test's, a copy's), in the order of MEN_SOLIDS. */
export const newHeadRows = (): HeadSolid[] => MEN_SOLIDS.map((m) => headRow(m.name));
/** Writes one row from a drawn head; off when a number of it is none or a half size is not over nothing. */
const sayHead = (row: HeadSolid, d: HeadDrawn | undefined): void => {
  row.on = false;
  if (!d || !d.p || !d.q || !d.halfM) return;
  const qx = d.q[0], qy = d.q[1], qz = d.q[2], qw = d.q[3];
  const n = qx * qx + qy * qy + qz * qz + qw * qw;
  const hx = d.halfM[0], hy = d.halfM[1], hz = d.halfM[2];
  if (!(n > 1e-12) || !(hx > 1e-6) || !(hy > 1e-6) || !(hz > 1e-6) || !Number.isFinite(n + hx + hy + hz + d.p[0] + d.p[1] + d.p[2])) return;
  const k = 2 / n;
  // The turn's rows, and the ellipsoid's shape in the room's axes: B = R diag(h²) Rᵀ.
  const r00 = 1 - k * (qy * qy + qz * qz), r01 = k * (qx * qy - qz * qw), r02 = k * (qx * qz + qy * qw);
  const r10 = k * (qx * qy + qz * qw), r11 = 1 - k * (qx * qx + qz * qz), r12 = k * (qy * qz - qx * qw);
  const r20 = k * (qx * qz - qy * qw), r21 = k * (qy * qz + qx * qw), r22 = 1 - k * (qx * qx + qy * qy);
  const x2 = hx * hx, y2 = hy * hy, z2 = hz * hz;
  const bxx = r00 * r00 * x2 + r01 * r01 * y2 + r02 * r02 * z2;
  const byy = r10 * r10 * x2 + r11 * r11 * y2 + r12 * r12 * z2;
  const bzz = r20 * r20 * x2 + r21 * r21 * y2 + r22 * r22 * z2;
  const bxy = r00 * r10 * x2 + r01 * r11 * y2 + r02 * r12 * z2;
  const byz = r10 * r20 * x2 + r11 * r21 * y2 + r12 * r22 * z2;
  const bxz = r00 * r20 * x2 + r01 * r21 * y2 + r02 * r22 * z2;
  if (!(byy > 1e-12)) return;
  // The level cut through its middle, and how the cuts' middles lean with height.
  const cxx = bxx - (bxy * bxy) / byy;
  const czz = bzz - (byz * byz) / byy;
  const cxz = bxz - (bxy * byz) / byy;
  const mid = (cxx + czz) / 2;
  const dif = (cxx - czz) / 2;
  const far = Math.sqrt(dif * dif + cxz * cxz);
  const l1 = mid + far;
  const l2 = mid - far;
  if (!(l2 > 1e-12)) return;
  const turn = far > 1e-15 ? 0.5 * Math.atan2(cxz, dif) : 0;
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  const kx = bxy / byy;
  const kz = byz / byy;
  row.x = d.p[0];
  row.y = d.p[1];
  row.z = d.p[2];
  row.up = Math.sqrt(byy);
  row.a = Math.sqrt(l1);
  row.b = Math.sqrt(l2);
  row.c = c;
  row.s = s;
  row.k1 = c * kx + s * kz;
  row.k2 = -s * kx + c * kz;
  row.ky = (row.k1 * row.k1) / l1 + (row.k2 * row.k2) / l2 + 1 / byy;
  row.on = true;
};
/**
 * The three men's heads of this tick as the list the step hands on: read from `men.<man>.headDrawn`, in the
 * order of MEN_SOLIDS. `rows` are written in place and given back (the table's own three when none is given).
 */
export const headSolidsOf = (men: object | null | undefined, rows: HeadSolid[] = HEAD_ROWS): readonly Readonly<HeadSolid>[] => {
  const by = men as { readonly [name: string]: { readonly headDrawn?: HeadDrawn } | undefined } | null | undefined;
  for (let i = 0; i < rows.length; i++) sayHead(rows[i], by ? by[rows[i].name]?.headDrawn : undefined);
  return rows;
};
/** Where `headMeets` puts the thing, seen from above, and which way is out: x, z, nx, nz. */
const HEAD_OUT: [number, number, number, number] = [0, 0, 0, 1];
/**
 * True when an upright round thing (`r` wide from its middle at (x, z), from `under` to `over` high) is in
 * the head by more than `slack` of the cut's own measure; then HEAD_OUT says where it is put, out of it.
 */
const headMeets = (hd: Readonly<HeadSolid>, x: number, z: number, under: number, over: number, r: number, slack: number): boolean => {
  let y0 = under - hd.y;
  let y1 = over - hd.y;
  if (y1 <= -hd.up || y0 >= hd.up) return false;
  if (y0 < -hd.up) y0 = -hd.up;
  if (y1 > hd.up) y1 = hd.up;
  const ex = x - hd.x;
  const ez = z - hd.z;
  const u1 = hd.c * ex + hd.s * ez;
  const u2 = -hd.s * ex + hd.c * ez;
  const a2 = hd.a * hd.a;
  const b2 = hd.b * hd.b;
  // The height at which its upright line is deepest in the head, of those it reaches.
  let y = ((u1 * hd.k1) / a2 + (u2 * hd.k2) / b2) / hd.ky;
  if (y < y0) y = y0;
  if (y > y1) y = y1;
  const f = Math.sqrt(Math.max(0, 1 - (y * y) / (hd.up * hd.up)));
  const af = hd.a * f + r;
  const bf = hd.b * f + r;
  if (!(af > 1e-9) || !(bf > 1e-9)) return false;
  const w1 = u1 - y * hd.k1;
  const w2 = u2 - y * hd.k2;
  const e = (w1 * w1) / (af * af) + (w2 * w2) / (bf * bf);
  if (!(e < 1 - slack)) return false;
  let o1 = 0;
  let o2 = bf;
  if (e > 1e-18) {
    const out = 1 / Math.sqrt(e);
    o1 = w1 * out;
    o2 = w2 * out;
  }
  let n1 = o1 / (af * af);
  let n2 = o2 / (bf * bf);
  const nn = hyp2(n1, n2);
  n1 /= nn;
  n2 /= nn;
  const g1 = y * hd.k1 + o1;
  const g2 = y * hd.k2 + o2;
  HEAD_OUT[0] = hd.x + hd.c * g1 - hd.s * g2;
  HEAD_OUT[1] = hd.z + hd.s * g1 + hd.c * g2;
  HEAD_OUT[2] = hd.c * n1 - hd.s * n2;
  HEAD_OUT[3] = hd.s * n1 + hd.c * n2;
  return true;
};
/** How often a thing is put out of a leaning head in one piece of its way: the cut it is deepest in moves as it is put out. */
const HEAD_TRIES = 4;
/** In the head by less than this much of the cut's own measure is not in it (a tenth of a millimetre and less). */
const HEAD_SLACK = 1e-3;
'''
rep(anchor,new)
rep('''const movePiece = (things: ThingsSlice, t: Thing, dx: number, dy: number, dz: number, kind: Kind, tick?: number) => {''',
'''const movePiece = (things: ThingsSlice, t: Thing, dx: number, dy: number, dz: number, kind: Kind, tick: number | undefined, heads: readonly Readonly<HeadSolid>[]) => {''')
old1='''  // The men: upright solids, floor to ceiling.
  for (const m of MEN_SOLIDS) {
    const ex = x - m.x;
    const ez = z - m.z;
    const d = hyp2(ex, ez);
    if (d < m.r + r) {
      const nx = d > 1e-9 ? ex / d : 0;
      const nz = d > 1e-9 ? ez / d : 1;
      x = m.x + nx * (m.r + r);
      z = m.z + nz * (m.r + r);
      bounceOff(t, nx, nz, SIM.wallBounce);
      touched = m.name;
      touchedMan = m.name;
    }
  }
'''
new1='''  // The men: upright solids, floor to ceiling; a man whose head is said for the tick (HeadSolid) is the post
  // to a thing whose underside is under his head's, and his head to a thing that reaches into its heights.
  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    const hd = i < heads.length && heads[i].on ? heads[i] : null;
    if (!hd || under < hd.y - hd.up) {
      const ex = x - m.x;
      const ez = z - m.z;
      const d = hyp2(ex, ez);
      if (d < m.r + r) {
        const nx = d > 1e-9 ? ex / d : 0;
        const nz = d > 1e-9 ? ez / d : 1;
        x = m.x + nx * (m.r + r);
        z = m.z + nz * (m.r + r);
        bounceOff(t, nx, nz, SIM.wallBounce);
        touched = m.name;
        touchedMan = m.name;
      }
    }
    if (hd) {
      for (let n = 0; n < HEAD_TRIES && headMeets(hd, x, z, under, under + 2 * half, r, 0); n++) {
        x = HEAD_OUT[0];
        z = HEAD_OUT[1];
        bounceOff(t, HEAD_OUT[2], HEAD_OUT[3], SIM.wallBounce);
        touched = m.name;
        touchedMan = m.name;
      }
    }
  }
'''
rep(old1,new1)
old2='''  for (const m of MEN_SOLIDS) {
    if (hyp2(x - m.x, z - m.z) < m.r + r - 1e-9) {
      x = px;
'''
new2='''  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    const hd = i < heads.length && heads[i].on ? heads[i] : null;
    const inPost = (!hd || under < hd.y - hd.up) && hyp2(x - m.x, z - m.z) < m.r + r - 1e-9;
    if (inPost || (hd && headMeets(hd, x, z, under, under + 2 * half, r, HEAD_SLACK))) {
      x = px;
'''
rep(old2,new2)
rep('''const stepOne = (things: ThingsSlice, t: Thing, h: number, tick?: number) => {''','''const stepOne = (things: ThingsSlice, t: Thing, h: number, tick: number | undefined, heads: readonly Readonly<HeadSolid>[]) => {''')
rep('''movePiece(things, t, t.v[0] * h / pieces, t.v[1] * h / pieces, t.v[2] * h / pieces, kind, tick);''','''movePiece(things, t, t.v[0] * h / pieces, t.v[1] * h / pieces, t.v[2] * h / pieces, kind, tick, heads);''')
rep('''const pushApart = (things: ThingsSlice, tick?: number) => {''','''const pushApart = (things: ThingsSlice, tick: number | undefined, heads: readonly Readonly<HeadSolid>[]) => {''')
rep('''movePiece(things, a, -nx * over * shareA, 0, -nz * over * shareA, kindOf(a.kind), tick);''','''movePiece(things, a, -nx * over * shareA, 0, -nz * over * shareA, kindOf(a.kind), tick, heads);''')
rep('''movePiece(things, b, nx * over * (1 - shareA), 0, nz * over * (1 - shareA), kindOf(b.kind), tick);''','''movePiece(things, b, nx * over * (1 - shareA), 0, nz * over * (1 - shareA), kindOf(b.kind), tick, heads);''')
rep('''export const stepFreeThings = (things: ThingsSlice, clock: ClockNumbers, tick?: number) => {''','''export const stepFreeThings = (things: ThingsSlice, clock: ClockNumbers, tick?: number, heads: readonly Readonly<HeadSolid>[] = NO_HEADS) => {''')
rep('''stepOne(things, t, h, tick);
      pushApart(things, tick);''','''stepOne(things, t, h, tick, heads);
      pushApart(things, tick, heads);''')
rep('''stepOne(scratch, copy, h);''','''stepOne(scratch, copy, h, undefined, NO_HEADS);''')
open(p,'w').write(s)
p='/tmp/wt/src/scenes/table/index.ts'
s=open(p).read()
rep('''import { SIM, clampVelocity, sanitizeSpin, stepFreeThings } from "./things";''','''import { SIM, clampVelocity, headSolidsOf, sanitizeSpin, stepFreeThings } from "./things";''')
rep('''    stepFreeThings(things, clock, safeTick);''','''    // The men's heads of this tick go to the flight as a list of three (things.ts, HeadSolid; B2950, 1).
    stepFreeThings(things, clock, safeTick, headSolidsOf(world.men));''')
open(p,'w').write(s)
