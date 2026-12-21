import assert from "node:assert/strict";
import { hand, rad, surface, units, zero, type Hand, type Pose } from "./geometry";
import { compare, measure, type Reading } from "./evaluate";
import { Rows } from "./solve";

const emit = (v:object) => console.log(JSON.stringify(v));
const spacing = 90/8;
const quart = [0,1,2,3];
const knots = Array.from({length:8},(_,i)=>i*spacing);
const original = -2*Math.atan2(.0637673,.7042256)/rad;
const midpoint = knots.map(v=>v+spacing/2);
const record = ({proxyBySphere,...row}:Reading)=>row;
function panel(hands:Hand[], poses:Pose[], angle:number, rows?:Rows) {
  return hands.flatMap((h,i)=>quart.map(j=>measure(h,poses[i]!,angle,j,rows)));
}
async function main() {
  assert(process.env.VRPOKER_REFERENCE_COPY && process.env.GIT_NO_LAZY_FETCH==="1");
  const hands:Hand[]=[];
  for (const tier of ["rough","film"] as const) {
    const wall = surface(tier);
    for (const side of ["left","right"] as const) hands.push(await hand(side,tier,wall));
  }
  emit({ phase:"setup", hands:hands.map(h=>({side:h.side,tier:h.tier,n:h.stockPose.points.length,
    outer:h.wall.outer, seat:h.seat.toArray(), boneError:h.stockPose.boneError})) });
  const base = hands.map(h=>h.stockPose);
  const controls = [original,...knots,...midpoint].map(angle=>{
    const rows = knots.includes(angle) ? new Rows() : undefined;
    const stock = panel(hands,base,angle,rows);
    const safe = stock.every(r=>r.errors.length===0);
    emit({phase:"stock",angle,safe,readings:stock.map(record)});
    return { angle, stock, safe, rows };
  });
  // No optimization for the successful retained turn. Reject a mismatch
  // rather than fitting around it. Prior right +10.348 is quarter zero.
  const kept = controls[0]!;
  if (!kept.safe) return { stop:"retained stock control", labels:kept.stock.filter(r=>r.errors.length).map(r=>r.label) };
  const profile:number[][]=[];
  for (const station of controls.filter(v=>v.rows)) {
    if (station.safe) { profile.push(zero()); continue; }
    const result = station.rows!.solve();
    emit({phase:"linear",angle:station.angle,result});
    if (!("x" in result) || !result.x)
      return {stop:"linear",angle:station.angle,limits:station.stock.map(r=>({label:r.label,mesh:r.mesh}))};
    profile.push(result.x);
  }
  assert(profile.length===8);
  for (const station of controls) {
    // The stock gate is joint across all 16 samples. No per-side or tier
    // exceptions and no moving a legal grip toward an adjacent bad one.
    if (station.safe) { emit({phase:"unchanged",angle:station.angle}); continue; }
    const k = Math.floor(station.angle/spacing);
    const x = station.rows ? profile[k]! : profile[k]!.map((v,i)=>(v+profile[(k+1)%8]![i]!)/2);
    const trial = panel(hands,hands.map(h=>h.pose(x,false)),station.angle);
    const errors = trial.map((v,i)=>compare(station.stock[i]!,v));
    emit({phase:station.rows ? "knot" : "holdout",angle:station.angle,
      delta:x.map((v,j)=>v*units[j]!),errors,readings:trial.map(record)});
    const failed = trial.flatMap((v,i)=>errors[i]!.length ? [{ label:v.label, errors:errors[i],
        stock:record(station.stock[i]!), candidate:record(v) }] : []);
    if (failed.length) return {stop:"exact",angle:station.angle,failed};
  }
  return {stop:"sampled seated constraints only",n:controls.length};
}
const final = await main();
emit({phase:"end",...final});
if (final.stop!=="sampled seated constraints only") process.exitCode=1;
