import assert from "node:assert/strict";
import { Vector3 as V } from "three";
import { thumbBase, units, zero, type Point } from "./geometry";

// A single frozen convex subproblem per angular station. No geometry calls
// or candidate pose evaluations during minimization. Scaled displacement x.
type Row = { a:number[]; b:number; tag:string; lambda:number };
function slack(r:Row, x:number[]) {
  let v = -r.b;
  for (let j=0; j<7; j++) v += r.a[j]! * x[j]!;
  return v;
}
export class Rows {
  private many:Row[] = [];
  private one = new Map<number,Row>();
  private fixed:string[] = [];
  submitted = 0;
  private add(a:number[], b:number, tag:string) {
    this.submitted++;
    const len = Math.hypot(...a);
    assert(Number.isFinite(len) && Number.isFinite(b));
    if (len === 0) {
      if (b > 0 && this.fixed.length < 8) this.fixed.push(tag + " deficit " + b);
      return;
    }
    // Omit only inequalities satisfied throughout the unit box.
    if (b <= -a.reduce((s,v) => s + Math.abs(v),0)) return;
    const r = { a:a.map(v => v/len), b:b/len, tag, lambda:0 };
    const i = a.findIndex(v => v !== 0);
    if (a.some((v,j) => j !== i && v !== 0)) this.many.push(r);
    else {
      const key = (i+1)*Math.sign(a[i]!);
      if (!this.one.has(key) || r.b > this.one.get(key)!.b) this.one.set(key,r);
    }
  }
  constructor() {
    for (let j=0; j<7; j++) {
      const a = zero(); a[j]=1;
      const lo = j === 5 ? (-.2-thumbBase.mcpX)/units[j]! : j === 6 ? (-1.5-thumbBase.ipX)/units[j]! : -1;
      const hi = j === 5 ? (.3-thumbBase.mcpX)/units[j]! : j === 6 ? -thumbBase.ipX/units[j]! : 1;
      // Include the box sides explicitly: they are not redundant in the solver.
      const l = { a, b:Math.max(-1,lo), tag:"lower " + j, lambda:0 };
      const h = { a:a.map(v=>-v), b:-Math.min(1,hi), tag:"upper " + j, lambda:0 };
      this.one.set(j+1,l); this.one.set(-j-1,h);
    }
  }
  // Keep linearized signed clearance s + n.J.x >= target.
  restrict(v:Point, n:V, s:number, target:number, label:string) {
    const a = units.map((_,i) => v.jac[i]?.dot(n) ?? 0);
    this.add(a, target-s, label + "/" + v.group + "#" + v.i);
  }
  solve() {
    const frozen = [...this.one.values(), ...this.many];
    const base = { submitted:this.submitted, retained:frozen.length };
    if (this.fixed.length) return { ...base, reason:"immobile row", fixed:this.fixed };
    const x = zero();
    // Cyclic dual coordinate ascent for minimum squared displacement.
    // Each retained row has unit norm. A convergence stop is NOT a proof
    // that no solution exists outside this bounded linear problem.
    let worst = frozen[0]!, gap = Infinity;
    for (let sweep=1; sweep<=512; sweep++) {
      for (const r of frozen) {
        const d = Math.max(-r.lambda,-slack(r,x));
        if (d === 0) continue;
        r.lambda += d;
        for (let j=0; j<7; j++) x[j] = x[j]! + d*r.a[j]!;
      }
      gap = 0;
      for (const r of frozen) {
        const v = -slack(r,x);
        if (v>gap) { gap=v; worst=r; }
      }
      if (gap <= 1e-9) {
        assert(x.every(Number.isFinite));
        return { ...base, sweep, gap, x };
      }
    }
    // A nonnegative dual combination gives a certificate only when
    // b.lambda > max_{|x|<=1} (A^T.lambda).x; report the actual margin.
    const direction = zero();
    let bound = 0;
    for (const r of frozen) {
      bound += r.b*r.lambda;
      for (let j=0;j<7;j++) direction[j] = direction[j]! + r.lambda*r.a[j]!;
    }
    const margin = bound-direction.reduce((s,v)=>s+Math.abs(v),0);
    const active = frozen.filter(r=>r.lambda>0).sort((a,b)=>b.lambda-a.lambda).slice(0,10);
    return { ...base, reason:"bounded linear stop", gap, worst:worst.tag, margin, active };
  }
}
