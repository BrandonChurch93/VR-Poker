// Shop boundary only. Real head vertices, settled tool poses, no scene,
// purchases, player reach, renderer, tracking, or injected shop events.
import { it, expect } from "vitest";
import { Matrix4, Mesh, Quaternion, Vector3 } from "three";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Vec3, type Quat, type Pose } from "../../src/core/world";
import { headOf } from "../../src/faces/head";
import masks from "../../src/faces/hair.regions.json";
import { applyHair, hairShown, HAIR } from "../../src/faces/hair";
import { add, sub, rot, qMul, qAxis, qConj, scale, cross, norm, dist } from "../../src/hands/math";
import { fistOn } from "../../src/hands/grips";
import { bodied } from "../../src/hands/reach";
import { jointsOf } from "../../src/hands/skeleton";
import { tablePort } from "../../src/hands/table-port";
import { eyesOf } from "../../src/scenes/table/layout";
import { makeThing } from "../../src/scenes/table/things";
import { joinFromDisk, parseGlb, repoPath } from "../../src/scenes/sal/built/testing";
import { placesOf } from "../../src/scenes/sal/built/places.tool";
import sal from "../../src/scenes/sal/built/headsteps.json";
import don from "../../src/scenes/donnie/built/head.json";
import { hairAt, salsPartAt } from "../../src/shop/clipzone";
import { createRecoveryState } from "../../src/shop/comeback";
import { applyItemUseAction } from "../../src/shop/items";
import { worksHeard, newWorkMemory, CLIPPERS_BLADE_M as gate, CLIPPERS_FACE_M as face,
  CLIPPERS_HALF_EDGE_M as width, CLIPPERS_HALF_THICKNESS_M as thick } from "../../src/shop/hears";

type Man="Sal"|"Donnie";
type Point={a:Vec3;paint:boolean;i:number};
const xyz=(v:Vector3)=>v.toArray() as Vec3;
const halfOf=(m:Man)=>(m==="Sal"?sal:don).halfM as Vec3;
const ratio=(p:Vec3,h:Vec3,b=0)=>Math.hypot(...p.map((n,i)=>n/(h[i]+b)));
const paint=(m:Man,p:Vec3)=>hairAt(m,m==="Sal"?"grey":"hair",p,halfOf(m));
const local=(pose:Pose,x=0,y=0)=>add(pose.p,rot(pose.q,add(face,[width*x/6,thick*y,0])));
function scan(m:Man,t:Pose){
  const h=halfOf(m), tip=local(t);
  let hair=0,skin=0,minR=10;
  const hits:Vec3[]=[];
  for(let x=-6;x<=6;x++)for(let y=-1;y<=1;y++){
    const p=local(t,x,y),r=ratio(p,h);
    minR=Math.min(minR,r);
    if(r>1)continue;
    if(paint(m,p)){hair++;hits.push(p);}else skin++;
  }
  return {hair,skin,hits,minR,tip,tipR:ratio(tip,h),tipHair:paint(m,tip),
    centerHair:paint(m,t.p),centerR:ratio(t.p,h),gateR:ratio(t.p,h,gate)};
}

// Anchor a corner of the actual 36x6 model-mm metal rectangle at a marked
// vertex. Search rigid tangent directions, not larger radii or more probes.
function find(m:Man,pts:Point[]){
  const h=halfOf(m);
  const bare=pts.filter(v=>!v.paint && !paint(m,v.a));
  const lanes=new Map<number,Point[]>();
  for(const v of bare){
    const bin=Math.floor(v.a[1]*100);
    for(const k of [bin-1,bin,bin+1]){
      if(!lanes.has(k))lanes.set(k,[]);
      lanes.get(k)!.push(v);
    }
  }
  const found=new Map<string,{t:Pose;v:Point;near:number;other:number}>();
  for(const v of pts){
    const r=ratio(v.a,h);
    if(!v.paint || !paint(m,v.a) || r>.99999 || r<.80 || (m==="Donnie" && v.a[1]<.045))continue;
    const normal=norm(v.a), tangent=norm(cross(normal,[0,1,0]));
    for(let i=0;i<24;i++){
      const dir=rot(qAxis(normal,i*Math.PI/12),tangent);
      if(paint(m,sub(v.a,scale(dir,.034))))continue;
      for(const up of [.67,.52,.38,.78]){
        const s=Math.sqrt(1-up*up);
        const z=add(scale(normal,-up),scale(dir,s)),x=add(scale(normal,s),scale(dir,up)),y=cross(z,x);
        const q=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(...x),new Vector3(...y),new Vector3(...z))).toArray() as Quat;
        for(const side of [-1,1]){
          const t={p:sub(v.a,rot(q,add(face,[width,side*thick,0]))),q};
          if(ratio(t.p,h)<1.08 || ratio(t.p,h,gate)>.996 || paint(m,t.p) ||
            (m==="Sal" && salsPartAt(t.p,h)==="bald"))continue;
          const tip=local(t);
          if(ratio(tip,h)>.999 || paint(m,tip) || (m==="Sal" && salsPartAt(tip,h)==="bald"))continue;
          const a=scan(m,t);
          if(!a.skin || !a.hair)continue;
          const key=a.hair===1?"one":"mixed";
          const prior=found.get(key);
          if(prior && prior.near<.004)continue;
          let near=Infinity,other=-1;
          for(const b of lanes.get(Math.floor(tip[1]*100))??[]){
            if(Math.abs(b.a[0]-tip[0])>near)continue;
            const d=dist(b.a,tip);if(d<near){near=d;other=b.i;}
          }
          if(!prior || near<prior.near)found.set(key,{v,t,near,other});
          if(found.size===2 && [...found.values()].every(f=>f.near<.004))return found;
        }
      }
    }
  }
  return found;
}

function stroke(m:Man,poses:Pose[],on=true,turn=.72,mode="held"){
  const w=emptyWorld(config,16871),mem=newWorkMemory(),rec=createRecoveryState();
  const h=halfOf(m),p=eyesOf(m),q=qAxis([0,1,0],turn);
  w.men[m].head=p;w.men[m].headDrawn={p,q,halfM:h,radiusM:h[0]};
  const tool=makeThing(w.things,"clippers",[0,.9,.4],{owner:"You",where:"hand"});
  tool.heldBy="left";
  const grip=fistOn("left",tablePort.shape(w,tool.id)!,qAxis([1,0,0],-.15));
  Object.assign(w.hands.left,{holds:tool.id,gripBlend:1,tracked:true,curl:grip.curl});
  if(mode!=="legacy")w.hands.more.left.thingInHand=grip.thingInHand;
  const events:string[]=[],zones:string[]=[];
  const step=(a?:Pose,pinch=0)=>{
    if(a){tool.p=add(p,rot(q,a.p));tool.q=qMul(q,a.q);}
    const hand=w.hands.more.left;
    const wristQ=qMul(tool.q,qConj(grip.thingInHand.q));
    const wrist={p:sub(tool.p,rot(wristQ,grip.thingInHand.p)),q:wristQ};
    w.hands.left.wrist=wrist;
    hand.thing={p:tool.p,q:tool.q};hand.real=wrist;
    if(a && mode==="translated")tool.p=add(tool.p,[0,1,0]);
    if(a && mode==="closing")w.hands.left.gripBlend=.5;
    const inputs=stillInputs(w.tick,config);
    Object.assign(inputs.hands.left,{tracked:true,pinch,holds:tool.id,wrist,joints:jointsOf("left",wrist,pinch,grip.curl)});
    if(mode==="xr")bodied(inputs.hands.left);
    for(const act of worksHeard(w,inputs,mem,config)){
      if(act.item==="clippers" && act.kind==="cut")zones.push(act.zone);
      const result=applyItemUseAction(rec,act,w.tick);
      events.push(...result.events.map(e=>e.event));
    }
    w.tick++;
  };
  step();if(on){step(undefined,1);step();}
  for(const a of poses)step(a);
  const hair={...rec.hair};
  const tonic=applyItemUseAction(rec,{item:"tonic",kind:"shake_on_man",man:m},w.tick);
  return {events,zones,hair,restored:{...rec.hair},tonic:tonic.events.map(e=>e.event)};
}

it("Donnie: hanging hair outside the scalp uses the unexpanded mullet box",()=>{
  const t:Pose={p:[0,-.133,-.209],q:[0,0,0,1]};
  const away:Pose={...t,q:qAxis([0,1,0],Math.PI)};
  const touch=stroke("Donnie",[t,t]),miss=stroke("Donnie",[away]);
  const bounds=scan("Donnie",t);
  console.log("BOX "+JSON.stringify({bounds,touch,miss}));
  expect(bounds.minR).toBeGreaterThan(1);
  expect(touch.events).toEqual(["use.clippers.mullet.donnie"]);
  expect(miss.events).toEqual([]);
});

for(const m of ["Sal","Donnie"] as const)for(const tier of ["rough","film"] as const)
it(m+" "+tier+" actual adjacent points",async()=>{
  const points:Point[]=[];
  const man=m==="Sal"?await joinFromDisk(tier):null;
  if(man)placesOf(man,{body:"",head:""});
  const head=man?.head??headOf("Donnie",tier,(await parseGlb(repoPath("public","assets","men","donnie-head."+tier+".glb"))).scene);
  try{
    (man?.root??head.root).updateMatrixWorld(true);
    if(man){
      const mesh=head.skins[0].mesh,back=man.body.head.matrixWorld.clone().invert();
      const bits=Buffer.from(masks.men.sal[tier].sides,"base64");
      const count=mesh.geometry.getAttribute("position").count;
      expect(count).toBe(masks.men.sal[tier].points);
      for(let i=0;i<count;i++){
        const p=mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld).applyMatrix4(back);
        points.push({i,a:sub(xyz(p),sal.middleOwn as Vec3),paint:!!(bits[i>>3]&(1<<(i&7)))});
      }
    }else head.root.traverse(mesh=>{
      if(!(mesh instanceof Mesh) || !["head","hair"].includes(mesh.name))return;
      const pos=mesh.geometry.getAttribute("position");
      for(let i=0;i<pos.count;i++){
        const p=new Vector3().fromBufferAttribute(pos,i);
        if(p.y<(mesh.userData.skirtBelowY??-Infinity))continue;
        head.root.worldToLocal(mesh.localToWorld(p));
        const part=mesh.geometry.getAttribute("_part");
        const marked=mesh.name==="hair" || (tier==="rough" && !!part && Math.round(part.getX(i))===HAIR.part.hair);
        points.push({i,a:sub(xyz(p),don.middleOwn as Vec3),paint:marked});
      }
    });
    const found=find(m,points);
    console.log({m,tier,points:points.length,fixtures:[...found.keys()]});
    expect([...found.keys()].sort()).toEqual(["mixed","one"]);
    const mesh=man?man.head.skins[0].mesh:head.root.getObjectByName(tier==="film"?"hair":"head") as Mesh;
    const position=mesh.geometry.getAttribute("position");
    const rest=Array.from(position.array);
    for(const [key,{v,t,near,other}] of found){
      const s=scan(m,t);
      const flipped={...t,q:qMul(t.q,qAxis([0,1,0],Math.PI))};
      const far={...t,p:scale(t.p,2)};
      const under={...t,p:sub(t.p,[0,.075,0])};
      const cut=stroke(m,[t,t,t]),air=stroke(m,[flipped]),off=stroke(m,[t],false),below=stroke(m,[under]);
      const otherTurn=stroke(m,[t],true,-1.17);
      const outward=new Quaternion().setFromUnitVectors(new Vector3(0,0,1),new Vector3(...norm(v.a))).toArray() as Quat;
      const center={p:scale(v.a,1.15/ratio(v.a,halfOf(m))),q:outward};
      const centerOnly=stroke(m,[center]),centerFace=scan(m,center);
      const buried=stroke(m,[{...t,p:scale(t.p,.62)}]);
      const controls=Object.fromEntries(["legacy","xr","closing","translated"].map(k=>[k,stroke(m,[t],true,.72,k).events]));
      const report={m,tier,key,v,near,other,t,s,cut,air,airFace:scan(m,flipped),off,below,underFace:scan(m,under),otherTurn,
        controls,centerOnly,centerFace,buried};
      console.log("CROWN "+JSON.stringify(report));
      expect(centerFace.centerHair && centerFace.gateR<1 && centerFace.minR>1).toBe(true);
      expect(centerOnly.events).toEqual([]);
      expect(buried.events).toEqual([]);
      expect(controls.translated).toEqual([]);
      for(const k of ["legacy","xr","closing"])expect(controls[k]).toEqual(["use.clippers.skin."+m.toLowerCase()]);
      expect(Math.min(...s.hits.map(x=>dist(x,v.a)))).toBeLessThan(1e-9);
      expect(s.tipHair || s.centerHair).toBe(false);
      expect(s.skin).toBeGreaterThan(0);
      expect(off.events).toEqual([]);
      expect(stroke(m,[far]).events).toEqual([]);
      expect(otherTurn.events).toEqual(cut.events);
      expect(cut.events).toEqual([m==="Sal"?"use.clippers.sides.sal":"use.clippers.mullet.donnie"]);
      expect(cut.tonic).toEqual(["use.tonic.grow."+m.toLowerCase()]);
      expect(cut.restored.salSidesCut || cut.restored.donnieMulletCut || cut.restored.salBald && m==="Sal").toBe(false);
      expect(air.events).toEqual([]);
      expect(scan(m,flipped).minR).toBeGreaterThan(1);
      expect(scan(m,under).hair).toBe(0);
      expect(below.events.every(e=>e.includes("skin"))).toBe(true);
      applyHair(head,cut.hair);
      const changed=()=>Array.from(position.array).filter((a,i)=>a!==rest[i]).length;
      const affected=changed();
      const vertexMoved=[0,1,2].some(j=>position.array[3*v.i+j]!==rest[3*v.i+j]);
      expect(hairShown(head).unlaid).toEqual([]);
      expect(affected).toBeGreaterThan(0);
      if(m==="Sal")expect(vertexMoved).toBe(true);
      applyHair(head,cut.restored);
      const restored=changed();
      console.log("MESH "+JSON.stringify({m,tier,key,affected,vertexMoved,restored,draw:hairShown(head).key}));
      expect(restored).toBe(0);
      expect(hairShown(head).unlaid).toEqual([]);
      expect(hairShown(head).key).toBe(m==="Sal"?"sal.grown":"");
      applyHair(head,createRecoveryState().hair);
    }
  }finally{man?.dispose();}
},45000);
