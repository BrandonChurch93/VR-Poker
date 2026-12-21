import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type HandSide } from "../../src/core/world";
import { add, dot, len, scale, sub } from "../../src/hands/math";
import { kindOf } from "../../src/scenes/table/kinds";
import { makeThing } from "../../src/scenes/table/things";
import { FLAME_REACH_M, newWorkMemory, worksHeard } from "../../src/shop/hears";
import { buildShopKindMesh } from "../../src/shop/props3d";
import { pointOfThing, workingEnd } from "../../src/shop/things";
import { flameAtOf, usePieces, USES_LOOK } from "../../src/shop/uses";

// Seated guide tick 2408 from before.log, at rest after pointing at the left wrist.
function pair(side: HandSide = "right") {
  const w = emptyWorld(config, config.seed);
  const input = stillInputs(0, config), mem = newWorkMemory();
  const string = makeThing(w.things, "firecrackers", [.2714801,.7770632,.3119753], {id:"bought.1"});
  const light = makeThing(w.things, "lighter", [.1727232,.88299,.3670621], {id:"bought.2"});
  string.q = [2e-7,.0238631984087,2e-7,.9997152333348];
  light.q = [.613143974118,.434850481644,.658222072216,.041270198258];
  for (const s of ["left","right"] as const) {
    const t = s===side ? string : light;
    t.heldBy=s;
    t.where="hand";
    Object.assign(w.hands[s], {holds:t.id,tracked:true,gripBlend:1});
    w.hands.more[s].thing={p:t.p,q:t.q};
  }
  w.shop.lighterLit=true;
  w.shop.lighterThing=light.id;
  const tip = pointOfThing(string,[0,.17,1]), axis = workingEnd(string)!.toward;
  const wick = flameAtOf(w)!;
  const past = dot(sub(wick,tip),axis);
  const hear = () => worksHeard(w,input,mem).map(a=>a.item+"."+a.kind);
  return {w,input,string,light,tip,axis,wick,past,hear};
}

describe("B17032 presented fuse",()=>{
  it.each([false,true])("measures the actual +Z mesh cap and drawn flame (rough %s)",rough=>{
    const {string,light,tip,wick,w,past} = pair();
    const kind = kindOf("firecrackers");
    const model = buildShopKindMesh("firecrackers","firecrackers",kind,rough);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model), centre = box.getCenter(new THREE.Vector3());
    const k = kind.size[2]/(box.max.z-box.min.z);
    const anchor = new THREE.Vector3(centre.x*k,box.min.y*k+kind.size[1]/2,centre.z*k);
    const edge = new THREE.Box3(), v = new THREE.Vector3();
    model.traverse(o=>{
      if (!(o instanceof THREE.Mesh)) return;
      const pos=o.geometry.getAttribute("position");
      for(let i=0;i<pos.count;i++) {
        v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
        if(Math.abs(v.z-box.max.z)<1e-6) edge.expandByPoint(v.multiplyScalar(k).sub(anchor));
      }
    });
    const end=edge.getCenter(v).applyQuaternion(new THREE.Quaternion(...string.q)).add(new THREE.Vector3(...string.p));
    const gap=end.distanceTo(new THREE.Vector3(...tip));
    console.log({rough,mesh:end.toArray(),tip,gap,wick,past});
    expect(gap).toBeLessThan(.0005);
    const pieces:string[]=[];
    usePieces(w,w.tick,(name,x,_y,z,size)=>{
      if(name==="shop.lighter.flame.root") expect([x,z]).toEqual([wick[0],wick[2]]);
      if(name==="shop.lighter.flame.outer") expect(size).toBe(USES_LOOK.flameWideM);
      pieces.push(name);
    },config);
    expect(pieces).toEqual(expect.arrayContaining(["shop.lighter.flame.root","shop.lighter.flame.outer"]));
    expect(FLAME_REACH_M).toBe(.15);
    expect(len(sub(string.p,light.p))).toBeGreaterThan(.15);
    expect(len(sub(tip,light.p))).toBeLessThan(.15);
    expect(len(sub(tip,wick))).toBeLessThan(.15);
    expect(past).toBeCloseTo(.007375,5);
  });
  it.each(["left","right"] as const)("lights once with string in %s",side=>{
    const {hear}=pair(side);
    expect(hear()).toEqual(["firecrackers.light_string"]);
    expect(hear()).toEqual([]);
  });
  it.each([-.0001,.0101])("rejects the wrong side of the end plane or overshoot (%s m)",z=>{
    const {light,axis,past,string,tip,hear,w}=pair();
    light.p=add(light.p,scale(axis,z-past));
    w.hands.more.left.thing!.p=light.p;
    expect(len(sub(light.p,string.p))).toBeGreaterThan(.15);
    expect(len(sub(light.p,tip))).toBeLessThan(.15);
    expect(len(sub(flameAtOf(w)!,tip))).toBeLessThan(.15);
    expect(hear()).toEqual([]);
  });
  it("does not light at the earlier 'Point at the fuse' step or outside reach",()=>{
    const {string,light,w,hear}=pair();
    string.p=[.2781662,.7770632,.3123044];
    string.q=[2e-7,-.059260802,-1e-7,.998242534];
    w.hands.more.right.thing={p:string.p,q:string.q};
    expect(len(sub(light.p,pointOfThing(string,[0,.17,1])))).toBeLessThan(.15);
    expect(hear()).toEqual([]);
    const far=pair();
    far.light.p[1]+=.05;
    expect(far.hear()).toEqual([]);
  });
  it("rejects invalid light and custody",()=>{
    for(const change of [
      ({w}:ReturnType<typeof pair>)=>{w.shop.lighterLit=false;},
      ({w}:ReturnType<typeof pair>)=>{w.shop.lighterThing="spare";},
      ({light}:ReturnType<typeof pair>)=>{light.heldBy="right";},
      ({string}:ReturnType<typeof pair>)=>{string.heldBy="left";},
      ({w}:ReturnType<typeof pair>)=>{w.hands.left.holds=null;},
    ]) {
      const p=pair(); change(p); expect(p.hear()).toEqual([]);
    }
  });
  it.each(["left","right"] as const)("requires steady, tracked, open and fully seated %s",s=>{
    for(const change of [
      ({w}:ReturnType<typeof pair>)=>{w.hands[s].tracked=false;},
      ({input}:ReturnType<typeof pair>)=>{input.hands[s].tracked=false;},
      ({input}:ReturnType<typeof pair>)=>{input.hands[s].pinch=1;},
      ({w}:ReturnType<typeof pair>)=>{w.hands[s].gripBlend=.999;},
      ({w}:ReturnType<typeof pair>)=>{w.hands.more[s].v=[.5,0,0];},
      ({w}:ReturnType<typeof pair>)=>{w.hands.more[s].awaitingOpen=true;},
      ({w}:ReturnType<typeof pair>)=>{w.hands.more[s].thing=null;},
    ]) {
      const p=pair(); change(p); expect(p.hear()).toEqual([]);
    }
  });
});
