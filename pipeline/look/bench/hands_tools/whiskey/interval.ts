import { fingerChain, thumbChain } from "../../../../../src/hands/skeleton";
import { dist } from "../../../../../src/hands/math";
import { rad, separator } from "./wall";
import type { Frame, Hand } from "./skin";

// A single contact at either end doesn't prove the path between them.
// Keep a *common* supporting direction per safety witness, and a common
// vertex per contact, over this entire interpolation interval. If none can
// be certified the caller subdivides (or refuses to emit coefficients).
const margin = .0008;

export function certified(h: Hand, begin: Frame, end: Frame): string | null {
  const a = begin.k, b = end.k;
  const angle = (b[0]-a[0])*rad;
  const ca = Math.cos(a[0]*rad), sa = Math.sin(a[0]*rad);
  const cb = Math.cos(b[0]*rad), sb = Math.sin(b[0]*rad);
  const delta = Math.max(...a.slice(3).map((x,i) => Math.abs(x-b[3+i])));
  const shift = Math.hypot(b[1]-a[1],b[2]-a[2]);
  // No hidden gap-closing adjustment by shownCurls(0, ...). Its guard
  // compares the *free* chains. In this domain the free thumb is entirely
  // in opposition; sum of absolute angle rates <= 1.60/.45, length 79.5.
  const free = dist(thumbChain("right",a[3],0)[3],fingerChain("right",1,a[4])[3])*1000;
  if (!(free-300*Math.abs(a[3]-b[3])-200*Math.abs(a[4]-b[4]) > 19+margin)) return "free thumb";
  let fixed = false, shifted = false;
  const touch = [false,false,false,false,false];
  const p = begin.xyz, q = end.xyz;
  for (let i=0; i<h.groups.length; i++) {
    const j = i*3, g = h.groups[i], r = h.radius[i], L = h.length[i];
    // Unit interpolation time. Each weighted position is a sum of rigid
    // links. Their cumulative bend angles have |d/dcurl| <= 3.1 and
    // |d²/dcurl²| <= 10.46 (index: .32*(2*5 + .34*6/.30²)).
    // The bound on deviation from the chord is max |second derivative|/8.
    const linearError = L*21*delta*delta/8;
    const relativeRate = L*3.1*delta+shift;
    const y0 = p[j+1]+64-a[1], z0 = p[j+2]+82-a[2];
    const y1 = q[j+1]+64-b[1], z1 = q[j+2]+82-b[2];
    const maxRadius = Math.max(Math.sqrt(y0*y0+z0*z0),Math.sqrt(y1*y1+z1*z1))+linearError;
    const error = linearError+(2*angle*relativeRate+angle*angle*maxRadius)/8;
    if (!Number.isFinite(error+linearError+p[j]+q[j])) return "nonfinite";
    if (Math.abs(p[j]-q[j]) > .0001) return "axial motion";

    if (i === h.tip || (!r && g === 0 && !(fixed && shifted))) {
      const check = (dy: number, dz: number, ey: number, ez: number) =>
        Math.max(Math.hypot(p[j]-h.seat.x,p[j+1]-h.seat.y-dy,p[j+2]-h.seat.z-dz),
          Math.hypot(q[j]-h.seat.x,q[j+1]-h.seat.y-ey,q[j+2]-h.seat.z-ez)) +
            linearError+margin <= 8+r;
      const wrist = check(0,0,0,0), material = check(a[1],a[2],b[1],b[2]);
      if (i === h.tip) {
        if (!wrist || !material) return "skeletal seat";
      } else {
        fixed ||= wrist;
        shifted ||= material;
      }
    }
    // The round proxy is independent of twist. For skeleton spheres the
    // clearance must be nonnegative; the clay allowance is 4 mm.
    const my = y0+y1, mz = z0+z1, norm = Math.sqrt(my*my+mz*mz);
    if (!(Math.min(y0*my+z0*mz,y1*my+z1*mz) >= norm*((r ? 46+r : 42)+linearError+margin)) ||
        norm < 1e-6) return "round "+i;
    // Even the outermost exported ring lies inside 52 mm.
    if (Math.min(y0*my+z0*mz,y1*my+z1*mz) > norm*(52+r+linearError+margin)) continue;

    const x = ca*y0+sa*z0, z = -sa*y0+ca*z0;
    const u = cb*y1+sb*z1, v = -sb*y1+cb*z1;
    const need = error+margin;
    if (r) {
      const s = separator(h.wall.edges,(x+u)/2,(z+v)/2);
      const gap = Math.min(s.nx*x+s.nz*z,s.nx*u+s.nz*v)-s.b;
      if (!(gap >= r-4+need)) return "sphere "+i;
      continue;
    }
    let safe = false, inside = true;
    for (const e of h.wall.edges) {
      const left = e.nx*x+e.nz*z-e.b, right = e.nx*u+e.nz*v-e.b;
      if (Math.min(left,right) >= -4+need) safe = true;
      if (Math.max(left,right) > -need) inside = false;
    }
    if (!safe) return "skin "+h.index[i];
    // Opposition must be on the actual broad wall for every accepted
    // axial contact (3..73 mm), never on an extension past the shoulder.
    const across = g === 0 ? Math.min(z0,z1) : -Math.max(z0,z1);
    if (g < 5 && inside && across > linearError+margin &&
        h.sign*p[j] >= -58.99 && h.sign*p[j] <= 40.99) touch[g] = true;
  }
  if (!fixed || !shifted) return "pad seat";
  if (!touch[0] || touch.slice(1).filter(Boolean).length < 3) return "opposition";
  return null;
}
