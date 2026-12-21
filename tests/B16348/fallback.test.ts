import * as THREE from "three";
import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { add, rot, qAxis, qMul } from "../../src/hands/math";
import { kindOf } from "../../src/scenes/table/kinds";
import { makeThing } from "../../src/scenes/table/things";
import head from "../../src/scenes/sal/built/headsteps.json";
import { buildShopKindMesh } from "../../src/shop/props3d";
import { CLIPPERS_BLADE_M, CLIPPERS_FACE_M, CLIPPERS_HALF_EDGE_M, CLIPPERS_HALF_THICKNESS_M } from "../../src/shop/hears";
import { hairAt } from "../../src/shop/clipzone";
import { shopSystem } from "../../src/shop/system";

// Independent of the contact test's sampled grid: transform the extreme
// metal vertices, then compare all six extrema to the reader's constants.
for (const rough of [false,true]) it("metal bounds, "+(rough?"rough":"film"),()=>{
  const k=kindOf("clippers"), model=buildShopKindMesh("clippers","clippers",k,rough)!;
  model.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(model), s=k.size[2]/(b.max.z-b.min.z);
  const offset=b.getCenter(new THREE.Vector3()).multiplyScalar(-s);
  offset.y=-b.min.y*s-k.size[1]/2;
  const points: THREE.Vector3[]=[];
  model.traverse(o=>{
    if(!(o instanceof THREE.Mesh)) return;
    const pos=o.geometry.getAttribute("position");
    for(let i=0;i<pos.count;i++) {
      const v=new THREE.Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
      if(Math.abs(v.z-b.max.z)<1e-6) points.push(v.multiplyScalar(s).add(offset));
    }
  });
  const face=new THREE.Box3().setFromPoints(points);
  const extent=[CLIPPERS_HALF_EDGE_M,CLIPPERS_HALF_THICKNESS_M,0];
  for(let i=0;i<3;i++) {
    expect(face.min.getComponent(i)).toBeCloseTo(CLIPPERS_FACE_M[i]!-extent[i]!,7);
    expect(face.max.getComponent(i)).toBeCloseTo(CLIPPERS_FACE_M[i]!+extent[i]!,7);
  }
});

// All centres are skin inside the broad gate; all nominal midpoints
// point at grey. These are isolated classification fixtures, not reach.
for (const reason of ["not reaching","mixed","embedded","missing","nonfinite","nonunit"])
it("stay on skin: "+reason,()=>{
  const shop=shopSystem({config}), w=emptyWorld(config,1987);
  const ctx={config,clock:clockNumbers(),random:createRandom(1987)};
  shop.init(w,ctx);
  const e=shop.engine();
  e.buyDirect("clippers"); e.advanceTicks(10*config.clock.tickHz);
  w.tick=e.tick; e.syncWorld(w);
  const id=w.shop.bought[0]!.uid;
  const p: Vec3=[0,1.34,-.62], half=head.halfM as Vec3;
  w.men.Sal.head=p;
  w.men.Sal.headDrawn={p,q:[0,0,0,1],halfM:half,radiusM:Math.min(...half)};
  const own: Vec3=[reason==="embedded"?.14:.19,.098,.025];
  const angle=reason==="not reaching"?-160:reason==="mixed"?-112:-127;
  const q=qMul(qAxis([0,1,0],angle*Math.PI/180),qAxis([0,0,1],reason==="mixed"?0:Math.PI/2));
  const shell=(v:Vec3,pad=0)=>Math.hypot(...v.map((x,i)=>x/(half[i]!+pad)));
  const grey=(v:Vec3)=>hairAt("Sal","grey",v,half);
  const tip=add(own,rot(q,CLIPPERS_FACE_M));
  expect(shell(own,CLIPPERS_BLADE_M)).toBeLessThan(1);
  expect(shell(own)<1).toBe(reason==="embedded");
  expect(shell(tip)>1).toBe(reason==="not reaching");
  expect(grey(own)).toBe(false);
  expect(grey(tip)).toBe(true);
  if(reason==="mixed") {
    const paints=[-1,1].map(i=>grey(add(tip,rot(q,[i*CLIPPERS_HALF_EDGE_M,0,0]))));
    expect(new Set(paints).size).toBe(2);
  }
  const t=makeThing(w.things,"clippers",add(p,own),{id,owner:"You",data:{bought:id}});
  t.heldBy="right"; t.where="hand"; t.q=q;
  Object.assign(w.hands.right,{holds:id,tracked:true,gripBlend:1});
  w.hands.more.right.thing=reason==="missing"?null:{p:t.p,q:reason==="nonfinite"?[NaN,0,0,1]:
    reason==="nonunit"?q.map(x=>x*1.01) as typeof q:q};
  for(const pinch of [0,1,0,0]){
    const input=stillInputs(w.tick,config);
    input.hands.right.tracked=true; input.hands.right.pinch=pinch;
    shop.step(w,input,w.tick,ctx); w.tick++;
  }
  expect(shop.dispatchedEvents().map(r=>r.event).filter(v=>v.startsWith("use.clippers."))).toEqual(["use.clippers.skin.sal"]);
  expect(w.shop.hair.salSidesCut).toBe(false);
  expect(w.sound.events.filter(v=>v.id==="clip.cut")).toEqual([]);
  shop.dispose();
});
