// Saved coordinates and direct clip pose only. No simulation or dummy world.
import { readFileSync } from "node:fs";
import { Mesh, Triangle, Vector3 } from "three";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { headOf } from "../../src/faces/head";
import { joinDonnie, seatDonnie } from "../../src/scenes/donnie/built/man";
import { parseGlb, repoPath } from "../../src/scenes/sal/built/testing";

const logged = readFileSync("tests/B16342/16342-measure.log","utf8").split("\n")
  .filter(line=>line.includes("POCKET {")).map(line=>JSON.parse(line.split("POCKET ")[1]));
const d = (a:number[], b:number[]) => Math.hypot(...a.map((x,i)=>x-b[i])) * 1000;

it("compares saved palm, raw origin and first riding stack without resimulating", () => {
  const marks = logged.filter(x=>x.grabHidden!==undefined);
  expect(marks).toHaveLength(6);
  for (const mark of marks) {
    const window = logged.filter(x=>x.who===mark.who && x.tier===mark.tier);
    const cue = window.find(x=>x.events).events.find((e:{id:string})=>e.id==="money.jacket");
    const hit = window.find(x=>x.t===mark.grab), first = window.find(x=>x.t===mark.first);
    expect(cue.tick).toBe(hit.t);
    expect(hit.drawn).toBe(0);
    expect(first.rides).toBe(hit.fresh);
    expect(d(hit.palm,cue.at)).toBeCloseTo(hit.seatMm,2);
    expect(d(hit.palm,first.closest.p)).toBeCloseTo(first.closest.fromGrabMm,2);
    expect(hit.palm).toEqual(logged.find(x=>x.t===hit.t && x.tier==="film").palm);
    console.info("saved",mark.who,mark.tier,"raw first listed stack to palm mm",d(hit.raw,hit.palm),
      "palm to closest riding stack at first draw mm",d(hit.palm,first.closest.p));
  }
});

// Rough's cloth is painted into donnie_body (tests/men.collargap.test.ts).
// Main triangles only, all three vertices satin. The identical check on film's
// named cloth measures how far the raw-step proxy differs from the live pose.
for (const tier of ["rough","film"] as const) it(tier+" jacket on the recorded file step, not the live pose",async()=>{
  const rows=logged.filter(x=>x.who==="Donnie" && x.tier===tier);
  const mark=rows.find(x=>x.grabHidden!==undefined), frame=rows.find(x=>x.t===mark.grab);
  const part=(s:string)=>parseGlb(repoPath("public","assets","men","donnie-"+s+"."+tier+".glb"));
  const body=await part("body"), head=await part("head");
  const man=joinDonnie({ config,body:body.scene,animations:body.animations,head:headOf("Donnie",tier,head.scene),tier } as never);
  seatDonnie(man,config);
  man.pose(frame.clip,frame.step);
  man.root.updateMatrixWorld(true);
  const bone=(name:string)=>man.bones.find(b=>b.name===name)!.getWorldPosition(new Vector3());
  const file=bone("hand_R").add(bone("middle_1_R")).multiplyScalar(.5);
  expect(d(file.toArray(),mark.file)).toBeLessThan(.001);
  const at=new Vector3().fromArray(frame.palm), v=new Vector3(), near=new Vector3();
  let gap=Infinity, count=0;
  man.root.traverse(o=>{
    const mesh=o as Mesh;
    if(!mesh.isMesh || mesh.name!==(tier==="rough" ? "donnie_body":"donnie_jacket_body")) return;
    const g=mesh.geometry, paint=g.getAttribute("color");
    const p=Array.from({length:g.getAttribute("position").count},(_,i)=>{
      if(tier==="rough" && [paint.getX(i)-.006,paint.getY(i)-.006,paint.getZ(i)-.008].some(x=>Math.abs(x)>.0005)) return null;
      return mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld);
    });
    const end=mesh.userData.shadowDraw?.start ?? g.index?.count ?? p.length;
    const point=(i:number)=>p[g.index ? g.index.getX(i):i];
    for(let i=0;i+2<end;i+=3) {
      const a=point(i), b=point(i+1), c=point(i+2);
      if(!a||!b||!c) continue;
      count++;
      new Triangle(a,b,c).closestPointToPoint(at,v);
      if(at.distanceTo(v)<gap) { near.copy(v); gap=at.distanceTo(v); }
    }
  });
  console.info("file-only proxy",JSON.stringify({tier,count,step:frame.step,palm:frame.palm,
    near:near.toArray(),gapMm:1000*gap,liveGapMm:frame.nearestMm}));
  expect(count).toBeGreaterThan(0);
  expect(Number.isFinite(gap)).toBe(true);
},30000);
