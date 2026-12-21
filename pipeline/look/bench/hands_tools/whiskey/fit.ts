import assert from "node:assert/strict";
import { inWhiskeyDomain, type WhiskeyKnot } from "../../../../../src/hands/whiskey-contact";
import { separator, plane, rad } from "./wall";
import { stock, type Frame, type Hand } from "./skin";

// Every constraint is a signed remaining allowance in mm. The local row
// uses a wrist-space gradient, with the seat fixed unless explicitly
// testing the *additional* registration-translated seat.
type Limit = {
  key: string; i: number; gap: number; ny: number; nz: number; relative: boolean;
};
export const guard = .002; // millimetres: stricter than the public limits
const reserve = (key: string) => key.startsWith("link-round") ? .02 : .065;

export function limits(h: Hand, {k,xyz}: Frame) {
  const {groups,radius,seat,tip,wall} = h;
  const co = Math.cos(k[0]*rad), si = Math.sin(k[0]*rad);
  const rows = new Map<string,Limit>();
  const add = (key: string, i: number, gap: number, ny: number, nz: number, relative = true) => {
    const prev = rows.get(key);
    if (!prev || gap < prev.gap) rows.set(key,{key,i,gap,ny,nz,relative});
  };
  const pad: (Limit|undefined)[] = [];
  for (let i=0; i<groups.length; i++) {
    const j = 3*i, g = groups[i], r = radius[i];
    const y = xyz[j+1]+64-k[1], z = xyz[j+2]+82-k[2];
    if ((!r && !g) || i === tip) {
      for (const move of [false,true]) {
        const x0 = xyz[j]-seat.x, y0 = xyz[j+1]-seat.y-(move?k[1]:0), z0 = xyz[j+2]-seat.z-(move?k[2]:0);
        const d = Math.hypot(x0,y0,z0);
        // Keep the nearest pad sample for each seat. Negative score is
        // flipped below: this one is existential, not a worst skin limit.
        const key = (i === tip ? "tip" : "seat") + Number(move);
        add(key,i,d-8-r,y0/(d||1),z0/(d||1),move);
      }
    }
    const a = h.sign*xyz[j];
    const contact = !r && g < 5 && (g === 0 ? z > 0 : z < 0) && a >= -58.99 && a <= 40.99;
    const d = Math.sqrt(y*y + z*z);
    // A remote point cannot be controlling, except as a missing contact.
    if (d > 60 && !r && !contact) continue;
    assert(d > 1e-6);
    const label = r ? "link-" : "skin-";
    add(label+"round"+g,i,d-46-r+(r?0:4),y/d,z/d);
    const xw = y*co + z*si, zw = -y*si + z*co;
    const l = r ? separator(wall.edges,xw,zw) : plane(wall.edges,xw,zw);
    const ny = co*l.nx - si*l.nz, nz = si*l.nx + co*l.nz;
    add(label+"wall"+g,i,l.gap+4-r,ny,nz);
    if (contact && (!pad[g] || -l.gap > pad[g]!.gap))
      pad[g] = {key:"opposition"+g,i,gap:-l.gap,ny:-ny,nz:-nz,relative:true};
  }
  for (const key of ["seat0","seat1","tip0","tip1"]) {
    const q = rows.get(key)!;
    q.gap *= -1; q.ny *= -1; q.nz *= -1;
  }
  const opp = pad.slice(1).filter((p): p is Limit => !!p).sort((a,b) => b.gap-a.gap);
  assert(pad[0] && opp.length >= 3, "no broad wall witnesses");
  for (const p of [pad[0],...opp.slice(0,3)]) rows.set(p.key,p);
  const list = [...rows.values()];
  assert(list.every(r => Number.isFinite(r.gap+r.ny+r.nz)));
  return list.sort((a,b) => a.gap-b.gap);
}

export function measure(hands: Hand[], k: WhiskeyKnot) {
  assert(inWhiskeyDomain(k));
  const frames = hands.map(h => k.slice(1).every((x,i) => h.rest.k[i+1] === x)
    ? { k, xyz:h.rest.xyz } : h.pose(k));
  const all = hands.map((h,i) => limits(h,frames[i]));
  const min = Math.min(...all.map(rows => rows[0].gap));
  return { k, frames, all, min };
}
export type Sample = ReturnType<typeof measure>;

// Small bounded convex subproblem. Coordinates in mm and 1/50 of a curl.
// Use the projection of the nearest-to-stock update on active halfspaces.
// The soft dual prevents an inconsistent local tangent from being treated
// as an impossibility proof. Only nonlinear geometry accepts a result.
type Row = { a: number[]; b: number; dual: number; norm: number };
const dot = (a: number[], b: number[]) => {
  let s = 0;
  for (let i=0; i<a.length; i++) s += a[i]*b[i];
  return s;
};
const unit = [1,1,.02,.02,.02,.02,.02];
const lower = [-8,-8,.01,.1001,.1001,.1001,.1001];
const upper = [.5,8,.33,.34,.34,.34,.34];
function update(hands: Hand[], s: Sample, trust: number) {
  const rows: Row[] = [];
  const add = (a: number[], b: number) => {
    rows.push({a,b,dual:0,norm:dot(a,a)+.00002});
  };
  const k = s.k, origin = stock(k[0]);
  const step = unit.map((u,j) => .16*(origin[j+1]-k[j+1])/u);
  for (let h=0; h<hands.length; h++) {
    const hand = hands[h], f = s.frames[h];
    const active = s.all[h].filter(r => r.gap < 2*trust+1);
    const picks = new Set(active.map(r => r.i));
    const dc = .00001;
    const perturb = Array.from({length:5},(_,j) => {
      const p = [...k] as number[];
      p[3+j] += dc;
      return hand.pose(p as unknown as WhiskeyKnot,picks).xyz;
    });
    for (const r of active) {
      const j = 3*r.i;
      const a = r.relative ? [-r.ny,-r.nz] : [0,0];
      for (const p of perturb)
        a.push(.02*(r.ny*(p[j+1]-f.xyz[j+1])+r.nz*(p[j+2]-f.xyz[j+2]))/dc);
      add(a,reserve(r.key)-r.gap);
    }
  }
  for (let i=0; i<7; i++) for (const sign of [1,-1]) {
    const a = unit.map(() => 0);
    a[i] = sign;
    const bound = sign === 1 ? lower[i] : upper[i];
    add(a,Math.max(-trust,sign*(bound-k[i+1])/unit[i]));
  }
  for (let n=0; n<320; n++) {
    let change = 0;
    for (const r of rows) {
      const delta = Math.max(-r.dual,(r.b-dot(r.a,step)-.00002*r.dual)/r.norm);
      if (!delta) continue;
      r.dual += delta;
      change = Math.max(change,Math.abs(delta)*Math.sqrt(r.norm));
      for (let j=0; j<7; j++) step[j] += delta*r.a[j];
    }
    if (change < 1e-7) break;
  }
  const next = unit.map((u,j) =>
    Math.min(upper[j],Math.max(lower[j],k[j+1]+u*Math.max(-trust,Math.min(trust,step[j])))));
  const length = Math.hypot(next[0],next[1]);
  if (length > 7.999) { next[0] *= 7.999/length; next[1] *= 7.999/length; }
  return [k[0],...next] as unknown as WhiskeyKnot;
}

/** One nonlinear authoring trajectory per knot; no alternative numerical
 * models or special-case hands. Keep stock where every hard check passes. */
export function fit(hands: Hand[], original: Sample, start?: WhiskeyKnot): Sample {
  if (original.min >= 0) return original;
  assert(!start || start[0] === original.k[0]);
  const loss = (s: Sample) => s.all.reduce((sum,list) =>
    sum+list.reduce((e,r) => e+Math.max(0,reserve(r.key)-r.gap)**2,0),0);
  let current = start ? measure(hands,start) : original;
  if (current.min < 0 && loss(current) > loss(original)) current = original;
  const norm = (s: Sample) => unit.reduce((sum,u,j) =>
    sum+((s.k[j+1]-original.k[j+1])/u)**2,0);
  let closest = current.min >= guard ? current : undefined;
  let trust = 3;
  for (let iter=0; iter<22 && trust > .002; iter++) {
    if (current.min >= .015 && loss(current) < .001) break;
    const trial = measure(hands,update(hands,current,trust));
    if (trial.min >= guard && (!closest || norm(trial) < norm(closest))) closest = trial;
    if (loss(trial) < loss(current)) {
      current = trial;
      trust = Math.min(3,trust*1.4);
    } else trust *= .45;
  }
  if (closest) current = closest;
  // Contract directly toward the original on this same trajectory. This
  // is a bounded norm reduction, not a claim of global optimality.
  if (current.min >= .015) {
    const base = original.k, target = current.k;
    let lo = 0, hi = 1;
    for (let i=0; i<6; i++) {
      const t = (lo+hi)*.5;
      const between = base.map((v,j) => v+(target[j]-v)*t) as unknown as WhiskeyKnot;
      const s = measure(hands,between);
      if (s.min >= .015) { hi=t; current=s; }
      else lo=t;
    }
  }
  return current;
}
