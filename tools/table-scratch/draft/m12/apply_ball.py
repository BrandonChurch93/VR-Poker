import sys
root=sys.argv[1]
p=root+'/src/scenes/table/things.ts'; s=open(p).read()
old='''export const MEN_SOLIDS = (["Sal", "Vince", "Donnie"] as const).map((name) => ({ name, x: SEATS[name].at[0], z: SEATS[name].at[1], r: SEATS[name].solidRadius }));
'''
new=old+'''
/**
 * A MAN'S HEAD IS A BALL (the lead's B2921 (2): "at head height each man's solid is a ball at
 * world.men.<man>.head ... The post below head height stays."). Said for the tick by the table's step before
 * anything moves (`sayHeadBalls`), from the place the world has for his head. While none is said (no men's
 * unit stepped, a place that is no number) his solid is the post at every height, as it always was.
 * With a head said, to a thing in flight (`movePiece`) his solid is the post up to the ball's underside and
 * the ball over it. To a thing held, laid or sent on a way it is still the post at every height (`keepOut`,
 * `insideASolid`, letgo.ts's ways round a man).
 * Three fixed rows written in place: nothing is made on a tick.
 */
export const HEAD_BALLS = MEN_SOLIDS.map((m) => ({ name: m.name, on: false, x: m.x, y: 0, z: m.z, r: 0 }));
/** The balls' radii, in metres: the hands' stand-ins (STATED), until the hands' own export lies on the side branch. */
export const HEAD_BALL_R = { Sal: 0.1643, Vince: 0.2142, Donnie: 0.2001 } as const;
/** Says the men's heads for this tick; with nothing given, none is said. */
export const sayHeadBalls = (men?: { readonly [name: string]: { readonly head?: Vec3 } | undefined }): void => {
  for (let i = 0; i < HEAD_BALLS.length; i++) {
    const b = HEAD_BALLS[i];
    const h = men ? men[b.name]?.head : undefined;
    if (h && Number.isFinite(h[0]) && Number.isFinite(h[1]) && Number.isFinite(h[2])) {
      b.on = true;
      b.x = h[0];
      b.y = h[1];
      b.z = h[2];
      b.r = HEAD_BALL_R[b.name];
    } else b.on = false;
  }
};
/**
 * How near the ball's middle, seen from above, the middle of an upright round thing (`r` wide from its middle,
 * from `under` to `over` high) may come: the ball's own breadth at the nearest height of the thing, and `r`.
 * 0 when the thing is wholly over or under the ball.
 */
const ballReach = (b: { y: number; r: number }, under: number, over: number, r: number): number => {
  const gap = under > b.y ? under - b.y : over < b.y ? b.y - over : 0;
  return gap < b.r ? Math.sqrt(b.r * b.r - gap * gap) + r : 0;
};
'''
assert s.count(old)==1; s=s.replace(old,new)
old='''  // The men: upright solids, floor to ceiling.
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
new='''  // The men: upright solids, floor to ceiling; with a head said for the tick (HEAD_BALLS), the post up to the
  // ball's underside and the ball over it.
  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    const b = HEAD_BALLS[i];
    if (!b.on || under < b.y - b.r) {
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
    if (b.on) {
      const reach = ballReach(b, under, under + 2 * half, r);
      const ex = x - b.x;
      const ez = z - b.z;
      const d = hyp2(ex, ez);
      if (d < reach) {
        const nx = d > 1e-9 ? ex / d : 0;
        const nz = d > 1e-9 ? ez / d : 1;
        x = b.x + nx * reach;
        z = b.z + nz * reach;
        bounceOff(t, nx, nz, SIM.wallBounce);
        touched = m.name;
        touchedMan = m.name;
      }
    }
  }
'''
assert s.count(old)==1; s=s.replace(old,new)
old='''  for (const m of MEN_SOLIDS) {
    if (hyp2(x - m.x, z - m.z) < m.r + r - 1e-9) {
      x = px;
      z = pz;
      t.v[0] = 0;
      t.v[2] = 0;
      break;
    }
  }
'''
new='''  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    const b = HEAD_BALLS[i];
    const inPost = (!b.on || under < b.y - b.r) && hyp2(x - m.x, z - m.z) < m.r + r - 1e-9;
    if (inPost || (b.on && hyp2(x - b.x, z - b.z) < ballReach(b, under, under + 2 * half, r) - 1e-9)) {
      x = px;
      z = pz;
      t.v[0] = 0;
      t.v[2] = 0;
      break;
    }
  }
'''
assert s.count(old)==1; s=s.replace(old,new)
open(p,'w').write(s)
p=root+'/src/scenes/table/index.ts'; s=open(p).read()
old='''import { SIM, clampVelocity, sanitizeSpin, stepFreeThings } from "./things";'''
new='''import { SIM, clampVelocity, sanitizeSpin, sayHeadBalls, stepFreeThings } from "./things";'''
assert s.count(old)==1; s=s.replace(old,new)
old='''    // A new night: no hand's steps of the night before are kept (handsteps.ts; the lead's B844, 1).
    forgetSteps();'''
new='''    // A new night: no hand's steps of the night before are kept (handsteps.ts; the lead's B844, 1).
    forgetSteps();
    // Nor a man's head of the night before (things.ts, HEAD_BALLS).
    sayHeadBalls();'''
assert s.count(old)==1; s=s.replace(old,new)
old='''    const safeTick = Number.isFinite(tick) ? tick : 0;
    things.happened = [];
'''
new='''    const safeTick = Number.isFinite(tick) ? tick : 0;
    things.happened = [];
    // Where the men's heads are on this tick, to a thing in flight (things.ts, HEAD_BALLS; B2921, 2).
    sayHeadBalls(world.men);
'''
assert s.count(old)==1; s=s.replace(old,new)
open(p,'w').write(s)
print("applied")
