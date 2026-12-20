import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Ctx, EyePlane, EyePlanes, Inputs, Pose, StereoSample, Vec3, World } from "../../src/core/world";
import { scriptFor } from "../../src/hands/player-script";
import { headLean, shoulderFor, shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { trackedHand } from "../../src/hands/sources/tracked";
import { tablePort } from "../../src/hands/table-port";
import { MEN, seatThree } from "../../src/scenes/men/nightwrists.tool";
import { system } from "../../src/scenes/table";
import { buildTable, disposeTable } from "../../src/scenes/table/draw";
import { possibleCollector } from "../../src/scenes/table/hidden-cash";
import { kindOf } from "../../src/scenes/table/kinds";
import { TABLE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { homeOf } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";
import { LOADER_GLOBALS } from "../table.helpers";

const V=(p:Vec3)=>new THREE.Vector3(...p);
const size=kindOf("stack").size;
const radius=Math.hypot(...size)/2;
const ease=(t:number)=>{ const x=Math.min(1,Math.max(t,0));return x*x*(3-2*x); };
const fields=(head:Pose)=>{
  // Explicit test cameras, not an XR session. No default projection or UI cone.
  const eye=(offset:number)=>{
    const c=new THREE.PerspectiveCamera(118,.94,.03,30);
    c.quaternion.set(...head.q);
    c.position.set(...head.p).add(new THREE.Vector3(offset,0,0).applyQuaternion(c.quaternion));
    c.updateMatrixWorld(true);
    const field=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
    const plane=(i:number):EyePlane=>[...field.planes[i].normal.toArray(),field.planes[i].constant];
    const sides:EyePlanes=[plane(1),plane(0),plane(2),plane(3)];
    return {field,sides};
  };
  const left=eye(-.0315),right=eye(.0315);
  const sample:StereoSample={head,left:left.sides,right:right.sides};
  return {sample,frusta:[left.field,right.field]};
};

// Read the actual shipped table instances, including their visibility flag, at each state.
async function instances(ctx:Ctx){
  vi.stubGlobal("window",{});
  for(const [k,v] of Object.entries(LOADER_GLOBALS))vi.stubGlobal(k,v);
  vi.spyOn(GLTFLoader.prototype,"loadAsync").mockImplementation(async url=>{
    const stem=String(url).includes("table_props.")?"table_props":"table";
    const data=readFileSync("public/models/table/"+stem+".rough.glb");
    return new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,"");
  });
  const scene=new THREE.Scene(),root=new THREE.Group();
  scene.add(root);
  await buildTable({scene,root,tier:"rough",camera:new THREE.PerspectiveCamera(),standIn:()=>{}},ctx);
  return (w:World,id:string)=>{
    system.draw!(w,{tick:w.tick,frame:-1,shutter:0,next:null,seed:w.seed,tier:"rough",diagnostic:"none",captions:false});
    const rows: number[][]=[];
    root.traverseVisible(o=>{
      if(o.name==="every stack")for(let i=0;i<o.userData.rows.length;i++)
        if(o.userData.rows[i]===id)rows.push(Array.from<number>(o.userData.place(i)).slice(12,15));
    });
    return rows;
  };
}

it("one pending turn, one ten: hidden stereo recovery, actual regrip, then a seated man's floor pickup",async()=>{
  await readTheList();
  const rig=await seatThree("rough");
  try{
    const {engine,setSource}=startNight({preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false});
    const w=engine.world;
    const source=scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
    const eyes=new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.39,.33,0,"YXZ"));
    const away=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.08,-1.5,0,"YXZ"));
    const startQ=new THREE.Quaternion();
    let last:ReturnType<typeof fields>|undefined, current:ReturnType<typeof fields>|undefined;
    let start=-1,peakLean=0,peakArm=0,peakAt=-1,peakBefore=0;
    setSource({name:"tracked",at(tick,world):Inputs{
      const raw=source.at(tick,world),{left,right}=raw.hands;
      if(raw.presses.length||left.holds!==undefined||right.holds!==undefined)throw Error("not fingers only");
      const dt=tick-start;
      const offset=V(left.wrist.p).sub(V(shoulderOf("left")));
      // Supply the seated lean along the reaching arm; neither wrist is moved.
      const lean=offset.clone().setLength(Math.min(.33,Math.max(0,offset.length()-.49)));
      const p=new THREE.Vector3(0,config.seat.eyeHeightM,.9).add(lean).toArray();
      const q=start<0?raw.head.q:startQ.clone().slerp(eyes,ease(dt/95))
        .slerp(away,ease((dt-320)/94)*(1-ease((dt-449)/94))).toArray();
      const head:Pose={p,q};
      current=fields(head);
      return {tick,head,presses:[],hands:{left:trackedHand("left",left.joints,left),right:trackedHand("right",right.joints,right)},
        stereoView:last?{...current.sample,tick,previous:last.sample}:null};
    }});
    const step=()=>{
      engine.step(1);
      const lean=headLean(w);
      peakLean=Math.max(peakLean,lean?V(lean).length():0);
      for(const side of ["left","right"] as const){
        const wrist=w.hands[side].wrist;
        const shoulder=shoulderFor(side,{...wrist,lean:lean??undefined,withHead:!!lean});
        const d=V(wrist.p).distanceTo(V(shoulder));
        if(start<0)peakBefore=Math.max(peakBefore,d);
        else if(d>peakArm){peakArm=d;peakAt=w.tick;}
      }
    };
    const until=(ok:()=>boolean)=>{while(w.tick<4000&&!ok())step();expect(ok()).toBe(true);};
    until(()=>w.game.pending?.actor==="You"&&w.game.pending.what==="ante");
    source.add(scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
    until(()=>source.idle()&&w.game.pending?.actor==="You"&&w.game.pending.what==="turn");
    const draw=await instances(engine.ctx);
    const t=moneyOf(w.things,"You").filter(t=>t.kind==="stack"&&t.where==="table"&&t.asleep).sort((a,b)=>b.p[1]-a.p[1])[0]!;
    const [x,z]=homeOf(w.things,t)!.at,home:Vec3=[x,t.p[1],z];
    const ledger=()=>JSON.stringify([w.game.stepNumber,w.game.pending,w.game.view!.potStacks,worthOf(potOf(w.things)),
      ...(["You","Sal","Vince","Donnie"] as const).map(s=>[w.game.view!.seats[s].stacks,worthOf(moneyOf(w.things,s))])]);
    const before=ledger();
    const errors=new Set<string>();
    const check=(ok:boolean,key:string)=>{if(!ok)errors.add(key);};
    const trace:unknown[]=[];
    const arms=(p:Vec3)=>MEN.flatMap(man=>{
      const actor=rig.men[man];
      actor.drawAt(w,w.tick);
      actor.root.updateMatrixWorld(true);
      const pos=(o:THREE.Object3D)=>o.getWorldPosition(new THREE.Vector3());
      return (["L","R"] as const).map(side=>{
        const shoulder=pos(actor.root.getObjectByName("upper_arm_"+side)!);
        const elbow=pos(actor.root.getObjectByName("forearm_"+side)!);
        const hand=rig.bones[man][side],wrist=pos(hand);
        let bone=Infinity,longest=0;
        function tree(node:THREE.Object3D,d:number){
          const q=pos(node);
          bone=Math.min(bone,q.distanceTo(V(p)));
          longest=Math.max(longest,d);
          for(const child of node.children)if((child as THREE.Bone).isBone)tree(child,d+q.distanceTo(pos(child)));
        }
        tree(hand,0);
        const reach=shoulder.distanceTo(elbow)+elbow.distanceTo(wrist)+longest;
        return {man,side,wrist:wrist.toArray(),wristM:wrist.distanceTo(V(p)),boneM:bone,
          gapM:bone-radius-.1,shortM:shoulder.distanceTo(V(p))-reach-.1-radius};
      });
    });
    const toss=(toward:[number,number])=>source.add([{do:"take",hand:"left",thing:t.id},{do:"toss",hand:"left",toward},{do:"rest",hand:"left"}]);
    const far:[number,number]=[-.33,1.29],near:[number,number]=[-.69,.44];
    start=w.tick;
    startQ.set(...w.hands.head.q);
    toss(far);
    let held=-1,drop=-1,settled=-1,eligible=-1,landed=-1,count=0,bothVisible=0,regrip=-1,secondDrop=-1;
    let secondFloor=-1,assigned=-1,launched=-1,rest=-1,contact=Infinity,sourcePoint:Vec3|undefined;
    let maxDrawError=0,nearStart=-1,nearEdge=-1;
    let priorMargin:number[]=[];
    for(let i=0;i<1000;i++){
      if(i===570&&landed>=0){nearStart=w.tick;toss(near);}
      step();
      const n=w.tick,rows=draw(w,t.id);
      const note=(tag:string,data:object={})=>trace.push({n,tag,p:[...t.p],where:t.where,...data});
      check(rows.length===1,"one drawn instance");
      if(rows.length===1)maxDrawError=Math.max(maxDrawError,V(t.p).distanceTo(new THREE.Vector3().fromArray(rows[0])));
      check(ledger()===before&&!w.hands.moves.length&&!w.hands.reading.length,"ledger or move");
      check(t.owner==="You"&&t.data.spot==="pile"&&w.things.list.filter(o=>o.id===t.id).length===1,"unique player ten");
      const grip=t.heldBy==="left"&&w.hands.left.holds===t.id;
      const events=w.things.happened.filter(e=>e.id===t.id);
      if(held<0&&grip){held=n;note("grip");}
      if(held>=0&&!t.heldBy&&drop<0){drop=n;note("release");}
      if(nearStart<0&&held>=0){
        check(!events.some(e=>e.what==="came_back")&&t.where!=="man"&&!MEN.some(m=>w.men[m].handback?.id===t.id),"spurious man");
        if(settled<0&&t.where==="floor"&&t.asleep){
          settled=n;sourcePoint=[...t.p];
          const all=arms(sourcePoint);
          note("far-floor",{all});
          check(possibleCollector(sourcePoint)===null&&all.every(a=>a.shortM>0),"far reach");
        }
        if(sourcePoint&&landed<0){
          const margins=[...current!.frusta,...last!.frusta].flatMap(f=>[sourcePoint!,home].map(p=>
            -Math.min(...f.planes.slice(0,4).map(plane=>plane.distanceToPoint(V(p))))-radius));
          if(margins.every(m=>m< -2*radius))bothVisible++;
          if(eligible<0&&margins.every(m=>m>1e-6)){eligible=n;note("first-out",{priorMargin,margins});}
          priorMargin=margins;
          if(eligible<0)check(t.where==="floor"&&t.asleep&&!t.data.path&&V(t.p).distanceTo(V(sourcePoint))<1e-7,"early motion");
        }
        const arrivals=events.filter(e=>e.what==="landed"&&e.on==="felt"&&e.speed===0);
        if(arrivals.length){
          count+=arrivals.length;
          landed=n;
          const support=w.things.list.filter(o=>o!==t&&o.kind==="stack"&&o.where==="table"&&o.asleep&&
            Math.abs(o.p[1]+size[1]-t.p[1])<1e-6&&Math.hypot(o.p[0]-x,o.p[2]-z)<.025);
          note("land",{events,support:support.map(o=>[o.id,o.p.slice()])});
          check(support.length>0&&V(home).distanceTo(V(t.p))<1e-6,"supported home");
        }
        if(landed>=0)check(t.where==="table"&&t.asleep&&!t.data.path&&V(home).distanceTo(V(t.p))<1e-6,"stable landing");
      } else if(nearStart>=0){
        if(grip&&regrip<0){regrip=n;note("regrip");}
        if(regrip>=0&&nearEdge<0&&Math.hypot(t.p[0],t.p[2])>TABLE.radius){nearEdge=n;note("near-edge");}
        if(regrip>=0&&!t.heldBy&&secondDrop<0){secondDrop=n;note("near-drop");}
        if(secondDrop>=0&&secondFloor<0&&t.where==="floor"){secondFloor=n;note("near-floor");}
        const pickup=events.find(e=>e.what==="came_back");
        if(secondFloor>=0&&launched<0){
          const all=arms(t.p);
          const nearest=all.reduce((a,b)=>a.boneM<b.boneM?a:b);
          if(pickup){
            assigned=n;contact=Math.min(...all.filter(a=>a.man===pickup.on).map(a=>a.gapM));
            note("assignment",{pickup,all,collector:possibleCollector(t.p),launch:t.data.pathT0});
          }
          if(t.where==="air"&&assigned>=0)launched=n;
          const vince=all.filter(a=>a.man==="Vince");
          note("contact",{closest:nearest.man+nearest.side,gapM:nearest.gapM,
            wrists: vince.map(a=>[a.side,a.wrist,a.wristM,a.boneM]),id:w.men.Vince.handback?.id??null});
        }
        if(secondFloor>=0&&rest<0&&t.where==="table"&&t.asleep){rest=n;note("rest");}
      }
      last=current;
      if(rest>=0&&n>rest+12)break;
    }
    check(held>=0&&drop>held&&settled>drop&&bothVisible>0&&eligible>settled&&landed===eligible&&count===1,"far recovery");
    check(regrip>landed&&secondDrop>regrip&&secondFloor>secondDrop,"fresh regrip and near toss");
    check(assigned>=secondFloor&&assigned>0&&launched>assigned&&rest>launched&&nearEdge>0&&rest-nearEdge<=180,"near return");
    check(peakArm<=SLEEVE.upperArmM+SLEEVE.forearmM&&peakBefore<=.56&&peakLean<=.35,"seat limits");
    check(maxDrawError<1e-6&&source.skipped.length===0,"draw or skipped input");
    // Even granting the full bounding sphere and an extra 100 mm of fingers,
    // a positive gap rules out contact. A nonpositive gap alone would not prove it.
    check(contact<=0,"named collector does not touch the floor ten at assignment");
    console.log("PAIR65",JSON.stringify({start,end:w.tick,far,near,id:t.id,home,radius,held,drop,settled,bothVisible,eligible,
      landed,count,regrip,nearEdge,secondDrop,secondFloor,assigned,launched,rest,contact,peakBefore,peakArm,peakLean,peakAt,
      maxDrawError,before,after:ledger(),errors:[...errors],skipped:source.skipped}));
    for(const row of trace)console.log("TRACE65",JSON.stringify(row));
    expect([...errors]).toEqual([]);
  }finally{
    disposeTable();vi.restoreAllMocks();vi.unstubAllGlobals();rig.leave();
  }
},120000);
