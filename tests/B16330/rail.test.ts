import { createHash } from "node:crypto";
import { it, expect } from "vitest";
import { SkinnedMesh, Vector3 } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3, World } from "../../src/core/world";
import { headOf } from "../../src/faces/head";
import { joinDonnie, seatDonnie, reachDonnie, type BuiltDonnie } from "../../src/scenes/donnie/built/man";
import { HEAD_SUM } from "../../src/scenes/donnie/built/headdrawn";
import { parseGlb, lineOnDisk } from "../../src/scenes/sal/built/testing";
import { actionMarks } from "../../src/scenes/sal/puppet/api";
import { TABLE } from "../../src/scenes/table/layout";
import { readTheList } from "../../src/sound/testing/listread";
import { placeOf } from "../../src/sound/places";
import { soundsOfMarks } from "../../src/sound/system";
import { railTapAt } from "../../src/sound/rail-tap";

const tap="table.fingertap", seat="seat:Donnie", rail=TABLE.feltY+TABLE.railRise;
const points=[new Vector3(-.007,.073,.025),new Vector3(-.007,.077,.030)];
const up=new Vector3(0,1,0);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const gap=(a:Vec3,b:Vector3)=>1000*b.distanceTo(new Vector3(...a));

async function rig(tier:"rough"|"film"){
  const db=await parseGlb("public/assets/men/donnie-body."+tier+".glb");
  const dh=await parseGlb("public/assets/men/donnie-head."+tier+".glb");
  const man=joinDonnie({config,body:db.scene,animations:db.animations,head:headOf("Donnie",tier,dh.scene),
    lines:{get:(id)=>id?lineOnDisk(id):null}});
  seatDonnie(man,config);
  reachDonnie(man,config);
  return man;
}

// Lowest actual skin vertex of each distal pad over the leather, independently
// of the knuckle-space contact marker in the drawing code.
function skin(man:BuiltDonnie) {
  const vertices:{mesh:SkinnedMesh;i:number;finger:number}[]=[];
  man.root.traverse(o=>{
    const mesh=o as SkinnedMesh;
    if(!mesh.isSkinnedMesh)return;
    const {skinIndex:id,skinWeight:weight}=mesh.geometry.attributes;
    for(let i=0;i<id.count;i++){
      let j=0;
      for(let n=1;n<4;n++)if(weight.getComponent(i,n)>weight.getComponent(i,j))j=n;
      const name=mesh.skeleton.bones[id.getComponent(i,j)].name;
      const finger=["index_3_R","middle_3_R"].indexOf(name);
      if(finger>=0)vertices.push({mesh,i,finger});
    }
  });
  return ()=>{
    const low=[new Vector3(0,Infinity,0),new Vector3(0,Infinity,0)],v=new Vector3();
    for(const {mesh,i,finger} of vertices){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      const radius=Math.hypot(v.x,v.z);
      if(radius>TABLE.feltRadius&&radius<=TABLE.radius&&v.y<low[finger].y)low[finger].copy(v);
    }
    return low;
  };
}

it("F1.44: all six scheduled sounds land at the alternating drawn pad on the leather, both tiers",async()=>{
  await readTheList();
  const {engine}=startNight({preset:"night.first",seed:3,mode:"capture",autoplay:true});
  const w=engine.world;
  while(w.tick<12000&&w.men.Donnie.action!=="drum the rail")engine.step(1);
  const marks=actionMarks(w,"Donnie").filter(m=>m.mark==="knock").map(m=>m.tick);
  expect(marks).toHaveLength(6);
  const snapshots:World[]=[];
  for(const t of marks){
    while(w.tick<=t)engine.step(1);
    snapshots.push(JSON.parse(JSON.stringify(w)));
  }
  const rows=w.sound.events.filter(r=>r.id===tap && r.tick>=marks[0]);
  expect(rows.map(r=>r.tick)).toEqual(marks);
  expect(w.sound.events.some(r=>r.id==="F1.44")).toBe(false);
  const strip=w.sound.events.map(r=>r.id===tap?{...r,at:null}:r);
  console.info(JSON.stringify({marks,rows,otherFields:hash(strip),count:strip.length}));
  expect(strip).toHaveLength(96);
  expect(hash(strip)).toBe("f4dfbb74e90434a828b0abfd2326125fd25f4f286a5259e0ae814ee20ab52047");
  const k=config.clock.tickHz/config.clock.puppetStepHz;
  const at={...snapshots[1],tick:marks[1]}, state=at.men.Donnie, before=hash(at);
  const changed=(patch:Partial<typeof state>)=>({...at,men:{...at.men,Donnie:{...state,...patch}}});
  for(const negative of [
    {...at,tick:at.tick+1},
    changed({action:"idle"}),
    changed({actionUntil:at.tick}),
    changed({carried:[{what:"roll",hand:"R",from:[0,0,0]}]}),
    changed({faceLineId:"F1.31"}),
    {...at,talk:{...at.talk,speaking:[...at.talk.speaking,{speaker:"Donnie" as const,lineId:"F1.31",
      what:"sound" as const,startTick:marks[0]+1,endTick:at.tick,cutTick:null,momentId:null}]}},
    {...at,seed:NaN},
  ])expect(railTapAt(negative,config,k)).toBeNull();
  expect(railTapAt(at,config,0)).toBeNull();
  expect(railTapAt(at,config,k)).toEqual(rows[1].at);
  expect(hash(at)).toBe(before);
  for(let i=marks.length-1;i>=0;i--){
    const snap={...snapshots[i],tick:marks[i]};
    expect(railTapAt(snap,config,k)).toEqual(rows[i].at);
    const [x,y,z]=rows[i].at!;
    expect(y).toBe(rail);
    expect(Math.hypot(x,z)).toBeGreaterThan(TABLE.feltRadius);
    expect(Math.hypot(x,z)).toBeLessThanOrEqual(TABLE.radius);
  }
  for(const tier of ["rough","film"] as const){
    const man=await rig(tier);
    try{
      const low=skin(man),errors:number[]=[];
      for(const [i,t] of marks.entries()){
        const s=snapshots[i], row=rows[i], f=i%2;
        expect(row).toMatchObject({source:seat,kind:"sound",action:"play",loop:false,key:null});
        const request=soundsOfMarks({...s,tick:t}).filter(r=>r.id===tap);
        expect(request).toEqual([{id:tap,source:seat,force:[.4,.5,.45,.55,.45,.35][i]}]);
        const shown=man.drawAt(s,t);
        expect(shown.order).toContain("drum");
        const bone=man.root.getObjectByName(f?"middle_1_R":"index_1_R")!;
        const pad=bone.localToWorld(points[f].clone()),both=low();
        expect(Math.abs(pad.y-rail-.00135)).toBeLessThan(.00001);
        expect(both[f].y-rail).toBeGreaterThanOrEqual(-.00001);
        expect(both[f].y-rail).toBeLessThan(.002);
        expect(both[1-f].y-rail).toBeGreaterThan(.008);
        const target=pad.clone().setY(rail),error=gap(row.at!,target);
        expect.soft(gap(row.at!,both[f])).toBeLessThan(5);
        errors.push(error);
        // Read the bench pose of this very step without the drum overlay.
        // Undo chest motion for a repeatable rig calibration, not a world point.
        man.drawAt(s,t,{play:shown.drawn,face:shown.face});
        const base=bone.getWorldPosition(new Vector3());
        const arm=bone.localToWorld(points[f].clone()).sub(base);
        const trunk=HEAD_SUM.trunkAt(s,t,config);
        const local=base.clone().sub(new Vector3(...trunk.chest)).addScaledVector(up,-trunk.riseM)
          .applyAxisAngle(up,-trunk.yaw);
        const vector=arm.clone().applyAxisAngle(up,-trunk.yaw);
        console.info(JSON.stringify({tier,t,f,rail,target:target.toArray(),skin:both[f].toArray(),
          skinOffsetMM:1000*target.distanceTo(both[f]),seatMM:gap(placeOf(seat,s,config)!,target),
          error,local:local.toArray(),vector:vector.toArray(),trunk,drawn:shown.drawn,order:shown.order}));
      }
      expect.soft(Math.max(...errors),tier+" mm").toBeLessThan(.25);
    }finally{man.dispose();}
  }
},90000);
