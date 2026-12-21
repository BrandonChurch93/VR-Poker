import { expect, vi } from "vitest";
import { Triangle, Vector3 } from "three";
import type { HandSide, Quat, Vec3 } from "../../src/core/world";
import { add, dist, dot, qConj, rot, scale, sub } from "../../src/hands/math";
import { hairCellOf, salsPartAt } from "../../src/shop/clipzone";
import * as reader from "../../src/shop/hears";
import paint from "../../src/shop/hairmap.json";

const read = reader.worksHeard;
const { CLIPPERS_FACE_M: face, CLIPPERS_HALF_EDGE_M: halfEdge, CLIPPERS_HALF_THICKNESS_M: halfUp } = reader;
const zero = new Vector3();

// props3d.ts:648: 36 x 6 x 18 mm, scale 170/103. Transform the box
// into the coordinate system where the bare drawn ellipsoid is a unit
// sphere. The nearest point can be in a triangle, not at a tooth sample.
// The first four corners are on the cutting face; the other four are
// on the back of the metal. Ratios are not Euclidean distances in mm.
function surfaces(at: (v: Vec3) => Vec3, normal: (v: Vec3) => Vec3) {
  const corners: Vec3[] = [];
  for (const z of [face[2], face[2] - .170 * 18 / 103])
    for (const dy of [-halfUp, halfUp]) for (const dx of [-halfEdge, halfEdge])
      corners.push(at([face[0] + dx, face[1] + dy, z]));
  const n = corners.map(p => new Vector3(...normal(p)));
  const triangle = (a: number, b: number, c: number) =>
    new Triangle(n[a]!, n[b]!, n[c]!).closestPointToPoint(zero, new Vector3()).length();
  const rect = (a: number, b: number, c: number, d: number) => Math.min(triangle(a,b,c), triangle(c,b,d));
  const edge = rect(0,1,2,3);
  const metal = Math.min(edge, rect(4,5,6,7), rect(0,1,4,5), rect(2,3,6,7), rect(0,2,4,6), rect(1,3,5,7));
  return { edge, metal, minMetalZ: Math.min(...corners.map(p => p[2])) };
}

function sample(world: Parameters<typeof read>[0], side: HandSide, memory: reader.WorkMemory,
  uses: ReturnType<typeof read>, id: string) {
  const m = world.hands.more[side], t = m.thing!, h = world.men.Sal.headDrawn!;
  const head: Vec3 = [...h.p], q: Quat = [...h.q], half: Vec3 = [...h.halfM];
  const own = (p: Vec3) => rot(qConj(q), sub(p, head));
  const at = (v: Vec3) => own(add(t.p, rot(t.q, v)));
  const normal = (p: Vec3, r = 0): Vec3 => [p[0]/(half[0]+r), p[1]/(half[1]+r), p[2]/(half[2]+r)];
  const readCell = (p: Vec3) => {
    const [u,r] = hairCellOf(normal(p));
    return u + ":" + r + paint.men.Sal.grey[u]![r]!;
  };
  const centre = own(t.p), tip = at(face);
  const shell = Math.hypot(...normal(centre, reader.CLIPPERS_BLADE_M));
  const bare = Math.hypot(...normal(centre)), mid = Math.hypot(...normal(tip));
  const gate = reader.manAt(world,t.p) === "Sal" && shell <= 1;
  const points: Vec3[] = [];
  const here = add(t.p, rot(t.q, face));
  const across = rot(t.q, [halfEdge,0,0]), up = rot(t.q, [0,halfUp,0]);
  for (const y of [-1,0,1]) for (let x = -6; x <= 6; x++)
    points.push(own(add(add(here,scale(up,y)),scale(across,x/6))));
  const cells = points.map(readCell);
  const freq: Record<string, number> = {};
  for (const s of cells) freq[s] = (freq[s] ?? 0) + 1;
  const grey = cells.filter(c => c.endsWith("#")).length;
  const centreCell = readCell(centre);
  const centreZone = centreCell.endsWith("#") ? "sides" : salsPartAt(centre,half) === "bald" ? "bald" : "skin";
  const cause = !gate ? "outside" : !world.shop.hair.salBald || centreZone === "bald" ? "other" :
    Math.abs(Math.hypot(...t.q) - 1) > 1e-5 ? "pose" : bare <= 1 ? "embedded" : mid > 1 ? "short" :
    points.some(p => p[0] * tip[0] <= 0) ? "straddle" :
    points.some(p => salsPartAt(p,half) === "bald") ? "crown" :
    grey !== 0 && grey !== 39 ? "mixed" : grey ? "teeth-grey" : "teeth-skin";
  const grip = memory.clipKept.get(id);
  return {
    tick:world.tick, action:world.men.Sal.action, head, q, half, p:[...t.p] as Vec3, turn:[...t.q] as Quat,
    wrist:[...m.real.p] as Vec3, wristQ:[...m.real.q] as Quat, speed:Math.hypot(...m.v),
    centre, tip, shell, bare, gate, mid, ...surfaces(at,normal),
    sampleMin:Math.min(...points.map(p => Math.hypot(...normal(p)))),
    minZ:Math.min(...points.map(p=>p[2])), maxZ:Math.max(...points.map(p=>p[2])),
    centreCell, centreZone, tipCell:readCell(tip), freq, grey, cause,
    zone:memory.zoneAt.get(id) ?? null, pass:grip ? [...grip.pass] : [],
    acts:uses.filter(a => a.item === "clippers")
  };
}
type Frame = ReturnType<typeof sample>;
const least = (a:Frame[], f:(r:Frame)=>number) => a.reduce((b,r) => f(r)<f(b)?r:b);
const span = (a:Frame[]) => [a[0]?.tick ?? null,a.at(-1)?.tick ?? null,a.length];
const range = (a:Frame[], f:(r:Frame)=>number) => [Math.min(...a.map(f)),Math.max(...a.map(f))];
const shift = (a:Frame[], f:(r:Frame)=>Vec3) => Math.max(...a.map(r=>dist(f(r),f(a[0]!))));

export function watch(side: HandSide) {
  const rows: Frame[] = [];
  // Forward unmodified arguments exactly once. Snapshot values after the
  // real reader returns but before the engine resolves that tick's uses.
  vi.spyOn(reader,"worksHeard").mockImplementation((...args:Parameters<typeof read>) => {
    const result = read(...args);
    const [world,,mem] = args;
    const id = world.hands[side].holds;
    if (id && mem.on.has(id) && world.hands.more[side].thing)
      rows.push(sample(world,side,mem,result,id));
    return result;
  });
  return () => {
    const gate = rows.filter(r=>r.gate), hit = rows.filter(r=>r.metal<=1);
    const edge = rows.filter(r=>r.edge<=1), mid = rows.filter(r=>r.mid<=1);
    const admitted = gate.filter(r=>r.cause.startsWith("teeth-"));
    const accepted = rows.filter(r=>r.acts.some(v=>v.kind==="cut"));
    expect(gate.length).toBeGreaterThan(0);
    const first = Math.min(gate[0]!.tick,hit[0]?.tick ?? Infinity);
    const last = Math.max(gate.at(-1)!.tick,hit.at(-1)?.tick ?? -Infinity);
    const pass = rows.filter(r=>r.tick>=first-1 && r.tick<=last+1);
    const start = pass[0]!;
    const causes: Record<string,number> = {};
    for (const r of gate) causes[r.cause]=(causes[r.cause]??0)+1;
    const key = (r:Frame) => [r.tick,r.shell,r.bare,r.metal,r.edge,r.mid,r.minZ,r.maxZ,r.centreCell,r.tipCell,r.cause];
    const summary = {
      side, powered:span(rows), gate:span(gate), metal:span(hit), edge:span(edge), mid:span(mid),
      admitted:span(admitted), accepted:accepted.map(key), firstGate:key(gate[0]!),
      deepestCentre:key(least(rows,r=>r.shell)), deepestMetal:key(least(rows,r=>r.metal)),
      deepestEdge:key(least(rows,r=>r.edge)), deepestTip:key(least(rows,r=>r.mid)),
      minSample:key(least(rows,r=>r.sampleMin)), minMetalZ:least(rows,r=>r.minMetalZ).minMetalZ,
      minCentreZ:least(rows,r=>r.centre[2]).centre[2], causes, logged:span(pass),
      cells:[...new Set(pass.flatMap(r=>Object.keys(r.freq)))],
      centres:[...new Set(pass.map(r=>r.centreCell))], greySamples:pass.reduce((n,r)=>n+r.grey,0),
      toothZ:[range(pass,r=>r.minZ)[0],range(pass,r=>r.maxZ)[1]],
      wristShift:shift(pass,r=>r.wrist), wristTurnMinDot:Math.min(...pass.map(r=>Math.abs(r.wristQ.reduce((s,x,i)=>s+x*start.wristQ[i]!,0)))),
      speed:range(pass,r=>r.speed), headShift:shift(pass,r=>r.head),
      roomToolShift:shift(pass,r=>r.p), ownShift:shift(pass,r=>r.centre), ownTipShift:shift(pass,r=>r.tip)
    };
    console.log("audit",JSON.stringify(summary));
    for (const r of pass) console.log("sample",side,JSON.stringify(r));
    expect(pass.length).toBe(last-first+3);
    expect(accepted.length).toBe(1);
    expect(accepted[0]!.tick).toBe(gate[0]!.tick);
    expect(gate.every(r=>Object.values(r.freq).reduce((n,k)=>n+k,0)===39)).toBe(true);
    expect(rows.every(r=>r.metal<=r.edge && r.edge<=r.sampleMin+1e-10)).toBe(true);
    expect(pass.every(r=>r.speed<=reader.REST_HAND_MPS)).toBe(true);
  };
}
