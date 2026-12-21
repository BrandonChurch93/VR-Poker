// One deterministic authoring job. stdout is reserved for a complete law.
// All controls, partial witnesses and any rejection go to stderr only.
import assert from "node:assert/strict";
import {
  WHISKEY_KNOT_CAP, WHISKEY_LAW, compileWhiskeyLaw, type WhiskeyKnot, type WhiskeyLaw,
} from "../../../../../src/hands/whiskey-contact";
import { readWall, rad } from "./wall";
import { bottle, loadHand, stock, type Hand } from "./skin";
import { fit, measure, guard, type Sample } from "./fit";
import { certified } from "./interval";
import { transform, witnesses } from "./witness";

const prior = 90-2*Math.atan2(.0637673,.7042256)/rad;
// Nominal sideTurn from the original left shoulder to the original home.
// This is a required control, not a runtime position or pose adjustment.
const nominalLeft = Math.atan2(328+200,900-199)/rad;
const anchors = [...Array.from({length:17},(_,i) => i*5.625),nominalLeft,prior].sort((a,b) => a-b);
const log = (x: unknown) => console.error(JSON.stringify(x));
const midpoint = (a: WhiskeyKnot, b: WhiskeyKnot) =>
  a.map((v,j) => (v+b[j])/2) as unknown as WhiskeyKnot;

function verifyReader(hands: Hand[], law: WhiskeyLaw) {
  const read = compileWhiskeyLaw(law);
  assert(read);
  const {knots} = law;
  const bad = (row: number[]) =>
    assert.equal(compileWhiskeyLaw({...law,knots:[row,...knots.slice(1)]}),null);
  const sparse = Array<number>(8);
  sparse.splice(0,4,...knots[0].slice(0,4));
  bad(sparse);
  bad([0,NaN,...knots[0].slice(2)]);
  bad([0,0,9,...knots[0].slice(3)]);
  bad([...knots[1]]);
  assert.equal(compileWhiskeyLaw({...law,seat:[0,0,0]}),null);
  assert.equal(compileWhiskeyLaw({...law,knots:knots.slice(0,-1)}),null);
  for (const h of hands) {
    const readAt = (from: ReturnType<typeof transform>) => read(h.side,bottle,h.base,from);
    assert(readAt(h.base.thingInHand));
    assert.equal(readAt(transform(h,0,.074)),null);
    assert.equal(readAt(transform(h,0,-.003)),null);
    assert.equal(readAt({...transform(h,0,.003),q:[0,0,0,1]}),null);
    assert.equal(readAt({...transform(h,0,.003),p:[h.sign*.003,0,0]}),null);
    for (const [i,k] of knots.entries()) {
      const samples = i ? [midpoint(knots[i-1],k),k] : [k];
      for (const row of samples) for (let turn=0; turn<4; turn++) for (const a of [.003,.073]) {
        const from = transform(h,row[0]+90*turn,a);
        const got = readAt(from);
        assert(got);
        assert.deepEqual(got.thumbSeat,h.base.thumbSeat);
        assert.deepEqual(got.thingInHand.q,from.q);
        const [x,y,z] = got.thingInHand.p;
        assert.equal(x,h.sign*a);
        assert(Math.abs(y*1000+64-row[1]) < 1e-7 && Math.abs(z*1000+82-row[2]) < 1e-7);
        assert(got.curl.every((v,i) => Math.abs(v-row[3+i]) < 1e-8));
      }
    }
  }
}

async function bake() {
  const hands: Hand[] = [];
  for (const tier of ["rough","film"] as const) {
    const wall = readWall(tier);
    for (const side of ["left","right"] as const) hands.push(await loadHand(side,tier,wall));
  }
  log({rigs:hands.map(h => ({side:h.side,tier:h.tier,vertices:h.count,
    spheres:h.groups.length-h.count,faces:h.wall.faces.length,seat:h.seat.toArray()})),
    anchors,prior,nominalLeft,guard});
  const controls = new Map<number,Sample>();
  const inspect = (deg: number) => {
    const s = measure(hands,stock(deg));
    const before = witnesses(hands,s,false);
    log({before});
    // A conservative wall bound alone cannot authorize a correction.
    if (s.min < 0) {
      const {limiting} = before.cells.find(c => c.limiting.margin === s.min)!;
      if (limiting.key.includes("-wall")) assert(limiting.minSigned < -4,
        "Stock witness not reproduced on original triangles at "+deg);
    }
    return s;
  };
  // Freeze every independent original measurement before the first fit.
  for (const deg of anchors) controls.set(deg,inspect(deg));
  assert(controls.get(78.75)!.min >= guard,"raised reference no longer reproduced");
  const knots: WhiskeyKnot[] = [];
  const accept = (deg: number, between?: WhiskeyKnot) => {
    const before = controls.get(deg) ?? inspect(deg);
    const after = deg === 90
      ? measure(hands,[90,...knots[0].slice(1)] as unknown as WhiskeyKnot)
      : fit(hands,before,between);
    if (before.min >= 0) assert.deepEqual(after.k,before.k);
    log({after:witnesses(hands,after,true)});
    if (after.min < guard) {
      log({unresolved:[deg,deg],residual:after.min,required:guard,
        active:after.all.map(rows => rows.slice(0,6))});
      throw Error("Bounded trajectory rejected; not a proof of global infeasibility.");
    }
    return after;
  };
  function span(left: Sample, right: Sample, depth: number) {
    const reason = hands.map((h,i) => certified(h,left.frames[i],right.frames[i]));
    if (reason.every(r => r === null) && knots.length < WHISKEY_KNOT_CAP) {
      knots.push(right.k);
      return;
    }
    if (depth >= 12 || knots.length >= WHISKEY_KNOT_CAP-1) {
      log({unresolved:[left.k[0],right.k[0]],depth,knots:knots.length,reason});
      throw Error("Uncertified interpolation. No coefficients emitted.");
    }
    const k = midpoint(left.k,right.k);
    const middle = accept(k[0],k);
    span(left,middle,depth+1);
    span(middle,right,depth+1);
  }
  let a = accept(0);
  knots.push(a.k);
  for (const deg of anchors.slice(1)) {
    const b = accept(deg);
    span(a,b,0);
    a = b;
  }
  const serialized = JSON.stringify({format:WHISKEY_LAW,seat:hands[0].base.thumbSeat,knots});
  verifyReader(hands,JSON.parse(serialized));
  log({certified:knots.length-1,anchors:anchors.length,period:90});
  process.stdout.write(serialized+"\n");
}

void bake().catch(e => { console.error(e); process.exitCode=1; });
