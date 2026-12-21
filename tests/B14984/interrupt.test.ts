// Reuse B14977's independent skin measurement, fingers-only lead-in and
// the original floor-cash-visible instance reader. No ordinary control replay.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { system } from "../../src/scenes/table";
import { buildTable, disposeTable } from "../../src/scenes/table/draw";
import { LOADER_GLOBALS } from "../table.helpers";
import { wake } from "../../src/scenes/table/things";
import headTable from "../../src/scenes/vince/built/head.json";
import { expect, it, vi, afterEach } from "vitest";
import { Quaternion, SkinnedMesh, Vector3, type Object3D } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config, clockNumbers } from "../../src/core/config";
import type { Thing, Vec3, World, Ctx } from "../../src/core/world";
import { scriptFor } from "../../src/hands/player-script";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { trackedHand } from "../../src/hands/sources/tracked";
import { tablePort } from "../../src/hands/table-port";
import { BAR_MM, seatThree } from "../../src/scenes/men/nightwrists.tool";
import { kindOf } from "../../src/scenes/table/kinds";
import { TABLE } from "../../src/scenes/table/layout";
import { moneyOf, worthOf, potOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

const pos=(o:Object3D)=>o.getWorldPosition(new Vector3());
const half=new Vector3(...kindOf("stack").size).multiplyScalar(.5);
function pads(root:Object3D) {
  const points:{mesh:SkinnedMesh;i:number}[]=[];
  root.traverseVisible(o=>{
    if(!(o instanceof SkinnedMesh)) return;
    const {skinIndex,skinWeight}=o.geometry.attributes;
    for(let i=0;i<skinIndex.count;i++) {
      let strongest=0;
      for(let j=1;j<4;j++) if(skinWeight.getComponent(i,j)>skinWeight.getComponent(i,strongest)) strongest=j;
      if(/^(thumb|index|middle|ring|little|pinky)_3_R$/.test(o.skeleton.bones[skinIndex.getComponent(i,strongest)]?.name))
        points.push({mesh:o,i});
    }
  });
  expect(points.length).toBeGreaterThan(0);
  return (t:Thing,wrist:Vector3)=>{
    const v=new Vector3(), p=new Vector3(...t.p), q=new Quaternion(...t.q).invert();
    let inside=0,minY=Infinity,longest=0,gap=Infinity;
    for(const {mesh,i} of points){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      minY=Math.min(minY,v.y);
      longest=Math.max(longest,v.distanceTo(wrist));
      v.sub(p).applyQuaternion(q);
      const d=Math.hypot(Math.max(0,Math.abs(v.x)-half.x),Math.max(0,Math.abs(v.y)-half.y),Math.max(0,Math.abs(v.z)-half.z));
      if(!d) inside++;
      gap=Math.min(gap,d);
    }
    return {inside,minY,longest,gap};
  };
}


afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// Read the actual table's instance rows, not a second copy of its visibility rule.
async function drawer(tier: "rough" | "film") {
  vi.stubGlobal("window", {});
  for (const [key, value] of Object.entries(LOADER_GLOBALS)) vi.stubGlobal(key, value);
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async url => {
    const name = url.includes("table_props.") ? "table_props" : "table";
    const bytes = readFileSync(`public/models/table/${name}.${tier}.glb`);
    return new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, "");
  });
  const scene = new THREE.Scene(), root = new THREE.Group();
  scene.add(root);
  await buildTable({ scene, root, tier, camera: new THREE.PerspectiveCamera(), standIn: () => {} }, { config, clock: clockNumbers() } as Ctx);
  return (w: World, id: string) => {
    system.draw!(w, { tick: w.tick, frame: -1, seed: w.seed, tier, diagnostic: "none", shutter: 0, next: null, captions: false });
    const positions: number[][] = [];
    root.traverseVisible(obj => {
      if (obj.name !== "every stack") return;
      const mesh = obj as THREE.InstancedMesh;
      for (let i = 0; i < mesh.count; i++) if (mesh.userData.rows[i] === id)
        positions.push(Array.from<number>(mesh.userData.place(i)).slice(12, 15));
    });
    return positions;
  };
}


const cases = ["nudge-middle","nudge-last","ask-approach","ask-carry"] as const;
const ask = "ask for cards";
for (const tier of ["rough","film"] as const) it.each(cases)(tier+" %s: interrupted departure still needs a hand",async scenario=>{
  await readTheList();
  const rig=await seatThree(tier);
  try{
    const {engine,setSource}=startNight({preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false});
    const w=engine.world, hands=scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
    const actor=rig.men.Vince, fingers=pads(actor.root), bones=rig.bones.Vince;
    setSource({name:"tracked",at(tick,world){
      const raw=hands.at(tick,world), {left,right}=raw.hands;
      if(raw.presses.length || left.holds!==undefined || right.holds!==undefined) throw Error("unexpected grip or press");
      const delta=new Vector3(...left.wrist.p).sub(new Vector3(...shoulderOf("left")));
      delta.setLength(Math.min(.33,Math.max(0,delta.length()-.49)));
      const p:Vec3=[delta.x,config.seat.eyeHeightM+delta.y,.9+delta.z];
      return {tick,presses:[],head:{...raw.head,p},hands:{
        left:trackedHand("left",left.joints,left),right:trackedHand("right",right.joints,right)}};
    }});
    const wait=(ready:()=>boolean)=>{while(w.tick<4000&&!ready()) engine.step(1); expect(ready()).toBe(true);};
    wait(()=>w.game.pending?.actor==="You"&&w.game.pending.what==="ante");
    hands.add(scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
    wait(()=>hands.idle()&&w.game.pending?.actor==="You"&&w.game.pending.what==="turn");
    const t=moneyOf(w.things,"You").filter(o=>o.kind==="stack"&&o.where==="table"&&o.asleep).sort((a,b)=>b.p[1]-a.p[1])[0]!;

    const bank=()=>JSON.stringify([w.game.stepNumber,w.game.pending,w.game.view?.potStacks,w.game.view?.potDollars,
      w.game.view?.seats.You.stacks,worthOf(moneyOf(w.things,"You")),worthOf(potOf(w.things))]);
    const before=bank();
    engine.step(570);
    hands.add([{do:"take",hand:"left",thing:t.id},{do:"toss",hand:"left",toward:[-.69,.44]},{do:"rest",hand:"left"}]);

    const draw=await drawer(tier);
    const head=(actor as unknown as {head:{root:Object3D}}).head.root;
    const s=w.men.Vince;
    let reserve=-1,interrupt=-1,exit=-1,held=-1,floor=-1,pick=-1,first=-1,firstRise=-1,air=-1,rest=-1;
    let prior:Vector3[]|undefined, priorHead:Vector3|undefined, priorLengths:number[]|undefined;
    let peakR=0,peakL=0,headJump=0,headGap=0,armDrift=0,peakCash=0,simGap=0,minY=Infinity;
    let missed=0,contacts=0,claims=0,ledger=0,duplicate=0,placement=0,applied=-1,atClaim=0,atRelease=0;
    let wristAt=-1,headAt=-1,firstMiss=-1,firstGrip=-1,release:Vec3|undefined;
    const raw:string[]=[];
    for(let n=0;n<445;n++) {
      // Perturb the live state only here. Do not script a new path or
      // change any deadlines. The final free pose is sideSince+42+1.
      const since=Number(t.data.sideSince);
      if(interrupt<0 && Number.isFinite(since)){
        const elapsed=w.tick-since-1;
        const trigger=scenario==="ask-carry" ? pick>=0 && w.tick-pick===12 :
          t.where==="floor" && elapsed===(scenario==="nudge-last"?42:24);
        if(trigger){
          interrupt=w.tick;
          if(scenario.startsWith("nudge")){
            wake(t);
            t.v=[.18,0,0];
          }else{
            // Forced puppet inbox, NOT a game order. Zero asks for a
            // right-hand tap on the fan; it does not change the bet.
            s.inbox.push({action:ask,args:[0],must:true});
          }
        }
      }
      const last=new Vector3(...t.p);
      engine.step(1);
      const tick=w.tick;
      if(bank()!==before) ledger++;
      if(t.heldBy==="left" && held<0) held=tick;
      if(held>=0 && exit<0 && Math.hypot(t.p[0],t.p[2])>TABLE.radius) exit=tick;
      if(exit<0) continue;
      if(t.where==="floor" && floor<0) floor=tick;
      if(floor<0) continue;
      if(reserve<0 && typeof t.data.sideSince==="number") reserve=tick;
      if(interrupt>=0 && applied<0 && s.action===ask) applied=tick;
      const claim=w.things.happened.filter(e=>e.what==="came_back" && e.id===t.id);
      if(claim.length){claims+=claim.length;pick=tick;}
      if(pick>=0 && air<0 && t.where==="air") air=tick;
      if(air>=0 && rest<0 && t.where==="table" && t.asleep) rest=tick;
      const shown=actor.drawAt(w,tick);
      const right=pos(bones.R),left=pos(bones.L);
      const elbow=pos(bones.R.parent!),shoulder=pos(bones.R.parent!.parent!);
      const lengths=[elbow.distanceTo(shoulder),right.distanceTo(elbow)];
      priorLengths??=lengths;
      armDrift=Math.max(armDrift,...lengths.map((x,i)=>Math.abs(x-priorLengths![i])));
      const middle=head.localToWorld(new Vector3().fromArray(headTable.middleOwn));
      const box=s.headDrawn;
      const gap=box?middle.distanceTo(new Vector3(...box.p)):Infinity;
      const handGap=s.handR?right.distanceTo(new Vector3(...s.handR)):null;
      const dh=priorHead?middle.distanceTo(priorHead):0;
      const dr=prior?right.distanceTo(prior[0]):0,dl=prior?left.distanceTo(prior[1]):0;
      if(dr>peakR) wristAt=tick;
      if(dh>headJump) headAt=tick;
      headJump=Math.max(headJump,dh);headGap=Math.max(headGap,gap);
      peakR=Math.max(peakR,dr);peakL=Math.max(peakL,dl);simGap=Math.max(simGap,handGap??0);
      prior=[right,left];priorHead=middle;
      const touch=fingers(t,right);
      const rows=draw(w,t.id);
      const count=w.things.list.filter(o=>o.id===t.id).length;
      const offset=rows.length===1?new Vector3().fromArray(rows[0]).distanceTo(new Vector3(...t.p)):Infinity;
      if(count!==1 || t.owner!=="You") duplicate++;
      if(offset>=1e-6) placement++;
      const dc=last.distanceTo(new Vector3(...t.p));
      if(tick>floor && (air<0 || tick===air)) peakCash=Math.max(peakCash,dc);
      if(first<0 && touch.inside && air<0) first=tick;
      minY=Math.min(minY,touch.minY);
      if(claim.length) atClaim=touch.inside;
      if(pick>=0 && air<0){
        if(firstRise<0 && t.p[1]>last.y+1e-8) firstRise=tick;
        if(!touch.inside){missed++;if(firstMiss<0) firstMiss=tick;}
        else{contacts++;if(firstGrip<0) firstGrip=tick;}
        atRelease=touch.inside;release=[...t.p];
      }
      raw.push(JSON.stringify({tier,scenario,tick,id:t.id,where:t.where,p:t.p,q:t.q,dc,rows,offset,count,
        heldBy:t.heldBy,since:t.data.sideSince,cancel:t.data.sideCancel,leave:t.data.sideLeave,
        launch:t.data.pathT0,exitStamp:t.data.stackExit,claimed:claim.map(c=>c.on),
        action:s.action,clip:shown.now?.name,handback:s.handback?.id,line:s.lineId,bank:bank(),
        right:right.toArray(),left:left.toArray(),dr,dl,elbow:elbow.toArray(),shoulder:shoulder.toArray(),lengths,
        handR:s.handR,handGap,middle:middle.toArray(),box:box?.p,dh,headGap:gap,...touch}));
      if(rest>=0 && tick>=rest+22) break;
    }
    const report={tier,scenario,held,exit,floor,reserve,interrupt,applied,pick,first,firstRise,firstGrip,
      firstMiss,contacts,missed,atClaim,atRelease,release,air,rest,budget:rest-exit,claims,ledger,duplicate,placement,
      peakR,wristAt,peakL,headJump,headAt,headGap,armDrift,simGap,peakCash,minY,rows:raw.length,before,skipped:hands.skipped};
    console.log("SUMMARY84 "+JSON.stringify(report));
    // Do not discard failures or skip logging after the first miss.
    for(let i=0;i<raw.length;i+=12) console.log("RAW84 "+raw.slice(i,i+12).join("\nRAW84 "));
    expect.soft(hands.skipped).toEqual([]);
    expect.soft(held>0 && exit>held && floor>exit && reserve>=floor && interrupt>reserve).toBe(true);
    if(scenario.startsWith("ask")) expect.soft(applied).toBeGreaterThan(interrupt);
    expect.soft([claims,ledger,duplicate,placement]).toEqual([1,0,0,0]);
    expect.soft(pick>=floor && air>pick && rest>air && rest-exit<=config.shop.returnSeconds*config.clock.tickHz).toBe(true);
    expect.soft(armDrift).toBeLessThan(.001);
    expect.soft(headGap).toBeLessThan(.03);
    expect.soft(Math.max(peakR,peakL)*1000).toBeLessThanOrEqual(BAR_MM);
    expect.soft(peakCash).toBeLessThanOrEqual(.05);
    expect.soft(first>=floor && first<=pick && pick<firstRise).toBe(true);
    expect.soft(atClaim).toBeGreaterThan(0);
    expect.soft(missed).toBe(0);
    expect.soft(atRelease).toBeGreaterThan(0);
    expect.soft(minY).toBeGreaterThanOrEqual(-.0001);
  }finally{rig.leave();}
},120000);
