// Fixed local strokes; no trajectory search. Test the reader, not controller reach.
import * as THREE from "three";
import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { fistOn, isFistOutlined } from "../../src/hands/grips";
import { add, sub, rot, scale, qAxis, qMul, qConj } from "../../src/hands/math";
import { tablePort } from "../../src/hands/table-port";
import { kindOf } from "../../src/scenes/table/kinds";
import { makeThing } from "../../src/scenes/table/things";
import head from "../../src/scenes/sal/built/headsteps.json";
import { buildShopKindMesh } from "../../src/shop/props3d";
import { CLIPPERS_BLADE_M, CLIPPERS_HALF_EDGE_M } from "../../src/shop/hears";
import { hairCellOf } from "../../src/shop/clipzone";
import map from "../../src/shop/hairmap.json";
import { shopSystem } from "../../src/shop/system";

// draw3d.buildThingModel: longest axis fits the kind, vertical anchor at
// half the kind height above the base. Read the vertices on the +Z end.
function teeth(rough: boolean) {
  const kind = kindOf("clippers");
  const model = buildShopKindMesh("clippers","clippers",kind,rough)!;
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model), centre = box.getCenter(new THREE.Vector3());
  const k = kind.size[2] / (box.max.z - box.min.z);
  const origin = new THREE.Vector3(centre.x*k, box.min.y*k+kind.size[1]/2, centre.z*k);
  const edge = new THREE.Box3(), v = new THREE.Vector3();
  model.traverse(o => {
    if (!(o instanceof THREE.Mesh)) return;
    const pos = o.geometry.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
      if (Math.abs(v.z-box.max.z)<1e-6) edge.expandByPoint(v.multiplyScalar(k).sub(origin));
    }
  });
  expect(edge.max.x-edge.min.x).toBeCloseTo(2*CLIPPERS_HALF_EDGE_M,7);
  expect(edge.max.z).toBeCloseTo(.085,7);
  // Both borders, middle row, and all four corners. No chosen winning tooth.
  const grid: Vec3[] = [];
  for (const f of [0,.5,1]) for (let i=0; i<=12; i++)
    grid.push([edge.min.x+(edge.max.x-edge.min.x)*i/12,
      edge.min.y+(edge.max.y-edge.min.y)*f, edge.max.z]);
  return grid;
}

const half = head.halfM as Vec3;
const shell = (p: Vec3, pad=0) => Math.hypot(...p.map((v,i)=>v/(half[i]!+pad)));
const cell = (p: Vec3) => {
  const [u,r] = hairCellOf(p.map((v,i)=>v/half[i]!) as Vec3);
  return { u, r, paint: map.men.Sal.grey[u]![r] };
};
const strokes = [
  // Identical approach speed. Long axis points inwards, toward the back
  // or front. A quarter roll places the metal cutting edge vertically.
  ["sideways to grey", .025,-127,90,true,true,false,true],
  ["sideways to cheek",-.025,-53,90,true,true,true,false],
  ["straight to grey",-.034,-90,0,true,true,true,true],
  ["straight to cheek",.034,-90,0,true,true,false,false],
  ["power off",-.034,-90,0,false,true,true,true],
  ["outside contact",-.034,-90,0,true,false,true,true],
] as const;

for (const rough of [false,true]) for (const [name,z,yaw,roll,on,inside,greyCentre,greyEdge] of strokes)
it((rough?"rough ":"film ")+name, () => {
  const edge = teeth(rough), shop = shopSystem({config}), w = emptyWorld(config,1987);
  const ctx = {config,clock:clockNumbers(),random:createRandom(1987)};
  shop.init(w,ctx);
  const e = shop.engine();
  e.buyDirect("clippers"); e.advanceTicks(10*config.clock.tickHz);
  w.tick=e.tick; e.syncWorld(w);
  const id=w.shop.bought[0]!.uid;
  expect(w.shop.bought.map(b=>b.item)).toEqual(["clippers"]);
  const t=makeThing(w.things,"clippers",[0,1,0],{id,owner:"You",data:{bought:id}});
  const shape=tablePort.shape(w,id)!;
  expect(isFistOutlined(shape)).toBe(true);
  const side=rough?"left":"right";
  // Generic fist keeps its pickup turn. Compose the inverse at the wrist
  // and then reconstruct each held pose from that fixed grip.
  const grip=fistOn(side,shape,qAxis([0,1,0],Math.PI)).thingInHand;
  t.heldBy=side; t.where="hand";
  Object.assign(w.hands[side],{holds:id,tracked:true,gripBlend:1});
  const p: Vec3=[0,1.34,-.62], q=qAxis([0,1,0],-.65);
  w.men.Sal.head=p;
  w.men.Sal.headDrawn={p,q,halfM:half,radiusM:Math.min(...half)};
  const wanted=qMul(q,qMul(qAxis([0,1,0],yaw*Math.PI/180),qAxis([0,0,1],roll*Math.PI/180)));
  const turn=qMul(wanted,qConj(grip.q));
  const local=(point: Vec3)=>rot(qConj(q),sub(point,p));
  let last: Vec3|undefined;
  const frames: {tick:number; centre:ReturnType<typeof cell>; cells:string[]; max:number; gate:number}[]=[];
  const step=(x:number,click=false)=>{
    const aim=add(p,rot(q,[x,.098,z]));
    const wrist={p:sub(aim,rot(turn,grip.p)),q:turn};
    const m=w.hands.more[side];
    m.real=wrist; m.v=last?scale(sub(wrist.p,last),config.clock.tickHz):[0,0,0];
    last=wrist.p;
    w.hands[side].wrist=wrist;
    m.thingInHand=grip;
    t.p=add(wrist.p,rot(turn,grip.p)); t.q=qMul(turn,grip.q);
    m.thing={p:t.p,q:t.q};
    const at=local(t.p), gate=shell(at,CLIPPERS_BLADE_M);
    if(gate<=1){
      const points=edge.map(d=>local(add(t.p,rot(t.q,d))));
      const cells=points.map(cell);
      expect(cell(at).paint).toBe(greyCentre?"#":".");
      expect([...new Set(cells.map(c=>c.paint))]).toEqual([greyEdge?"#":"."]);
      frames.push({tick:w.tick,centre:cell(at),cells:[...new Set(cells.map(c=>c.u+":"+c.r))],
        max:Math.max(...points.map(v=>shell(v))),gate});
    }
    const input=stillInputs(w.tick,config);
    input.hands[side].tracked=true; input.hands[side].pinch=click?1:0;
    shop.step(w,input,w.tick,ctx); w.tick++;
  };
  step(.29); step(.29,on); step(.29);
  const end=inside ? .19 : .22;
  for(let i=1;i<=25;i++) step(.29+(end-.29)*i/25);
  for(let i=0;i<12;i++) step(end);
  for(let i=1;i<=25;i++) step(end+(.29-end)*i/25);
  step(.29); step(.29,on); step(.29);
  expect(frames.length>0).toBe(inside);
  // At the settled endpoint even the farthest tooth meets the unpadded
  // head; thus no appeal to extending the shop's range.
  if(inside) expect(Math.min(...frames.map(f=>f.max))).toBeLessThan(1);
  const uses=shop.dispatchedEvents().filter(r=>r.event.startsWith("use.clippers."));
  const actions=(id:string)=>w.sound.events.filter(s=>s.id===id).map(s=>s.action);
  console.log(JSON.stringify({name,rough,side,grip,turn,edge:[edge[0],edge.at(-1)],
    first:frames[0],middle:frames[Math.floor(frames.length/2)],count:frames.length,
    uses,hair:w.shop.hair,cut:actions("clip.cut"),buzz:actions("clip.buzz")}));
  const touches=on&&inside, cuts=touches&&greyEdge;
  expect.soft(uses.map(r=>r.event)).toEqual(touches?[cuts?"use.clippers.sides.sal":"use.clippers.skin.sal"]:[]);
  expect.soft(w.shop.hair.salSidesCut).toBe(cuts);
  expect.soft(w.shop.hair.salSidesMask??0).toBe(cuts?4:0);
  expect.soft(actions("clip.cut")).toEqual(cuts?["play","stop"]:[]);
  expect.soft(actions("clip.buzz")).toEqual(on?["play","stop"]:[]);
  shop.dispose();
});
