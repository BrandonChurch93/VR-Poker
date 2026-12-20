import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Inputs, Pose, Vec3 } from "../../src/core/world";
import { readGlb } from "../../src/faces/glb";
import { jointsOf } from "../../src/hands/skeleton";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptFor } from "../../src/hands/player-script";
import { headLean, shoulderFor, SLEEVE } from "../../src/hands/sleeve";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { trackedHand } from "../../src/hands/sources/tracked";
import { tablePort } from "../../src/hands/table-port";
import { SEATS, TABLE } from "../../src/scenes/table/layout";
import { kindOf, plainRadius } from "../../src/scenes/table/kinds";
import { homeOf, alwaysComesBack } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";

const V = (p: Vec3) => new THREE.Vector3(...p);
const ease = (n: number) => { const t = Math.max(0,Math.min(1,n)); return t*t*(3-2*t); };
const size = kindOf("keys").size;
const radius = Math.hypot(...size)/2;
const aspect = 16/9, fy = eyesFovDegrees(config,aspect);
const fx = 360/Math.PI*Math.atan(aspect*Math.tan(fy*Math.PI/360));

function modelRadius(tier: string) {
  const file = readFileSync(`public/models/table/table_props.${tier}.glb`);
  const part = readGlb(new Uint8Array(file)).parts.get("table.thing.car-keys")!;
  expect(part.translation).toEqual([0,0,0]);
  expect(part.scale).toEqual([1,1,1]);
  let r = 0;
  for (const { positions: p } of part.primitives)
    for (let i=0; i<p.length; i+=3) r = Math.max(r,Math.hypot(p[i],p[i+1],p[i+2]));
  return r;
}

// Signed clearance outside each full camera, using all six planes. Negative
// by more than radius means wholly in frame, not proof of unoccluded pixels.
function clearance(head: Pose, p: Vec3) {
  const camera = new THREE.PerspectiveCamera(fy, aspect, .05, 60);
  camera.position.copy(V(head.p));
  camera.quaternion.set(...head.q);
  camera.updateMatrixWorld(true);
  const field = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4()
    .multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  return -Math.min(...field.planes.map(plane=>plane.distanceToPoint(V(p))));
}

// Same generous shoulder envelopes as hidden-cash.ts, but enumerate both
// shoulders explicitly and enclose the KEYS, never a stack, by half-diagonal.
function gaps(p: Vec3) {
  return ([["Sal",.335,1.018,.74],["Vince",.225,1,.69],["Donnie",.205,1.01,.66]] as const)
    .flatMap(([name,half,y,length]) => [-1,1].map(sign => {
      const {at,facing} = SEATS[name];
      return Math.hypot(p[0]-at[0]-sign*half*facing[1],p[1]-y,p[2]-at[1]+sign*half*facing[0])
        - length - .35 - .10 - radius;
    }));
}

function visit(hidden: boolean) {
  const {engine,setSource} = startNight({ preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false });
  const w = engine.world, planner = scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
  const keyboard = pokerKeys();
  const ring = w.things.list.find(t=>t.kind==="keys")!;
  let begin=-1, carry=-1, next=false, pressed=-1, lastPrompt=-1, paid=-1;
  const keys: unknown[]=[];
  let startPose: Pose, goal: Vec3, rawHead: Pose;
  const watch = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.46,.4,0,"YXZ"));
  const away = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.05,-1.57,0,"YXZ"));
  setSource({name:planner.name,at(t,world) {
    const raw = planner.at(t,world);
    if (raw.presses.length || raw.hands.left.holds !== undefined || raw.hands.right.holds !== undefined)
      throw Error("expected fingers only");
    if (begin < 0) return raw;
    const dt = t-begin, u = carry < 0 ? -1 : t-carry;
    const lean = .24*ease(dt/30)-.34*ease(u/90);
    const q = new THREE.Quaternion(...raw.head.q).slerp(watch,ease(dt/35))
      .slerp(away,ease((u-(hidden ? 65 : 390))/75));
    rawHead = {p:[0,config.seat.eyeHeightM,.9-lean],q:q.toArray()};
    const {left,right} = raw.hands;
    if (carry >= 0) {
      const p = V(startPose.p).lerp(V(goal),ease(u/90));
      p.y += .085*Math.sin(Math.PI*ease(u/90));
      const a = 1-ease((u-155)/6);
      left.joints = jointsOf("left",{p:p.toArray(),q:startPose.q},a,[a,a,a,a,a]);
    }
    const input: Inputs & { desktopFovXDegrees: number } = {
      tick:t,head:rawHead,desktopFovYDegrees:fy,desktopFovXDegrees:fx,presses:[],
      hands:{left:trackedHand("left",left.joints,left),right:trackedHand("right",right.joints,right)},
    };
    const p=world.game.pending;
    if (next && paid<0 && p?.actor==="You" && world.game.stepNumber!==lastPrompt) {
      const key = p.what==="turn"?"b":p.what==="ante"?"a":p.what==="draw"?"d":"s";
      const b = keyboard.press(world,key);
      if (b) {
        input.presses.push(b);
        if(pressed<0) pressed=t;
        lastPrompt=world.game.stepNumber;
        keys.push([t,key,lastPrompt]);
      }
    }
    return input;
  }});
  const wait = (ready:()=>boolean) => {
    while (!ready() && w.tick < 4500) engine.step(1);
    expect(ready()).toBe(true);
  };
  wait(()=>w.game.pending?.actor==="You" && w.game.pending.what==="ante");
  planner.add(scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
  wait(()=>planner.idle() && w.game.pending?.actor==="You" && w.game.pending.what==="turn");
  expect(w.game.view!.keysHand).toBe(false);
  expect(alwaysComesBack(ring)).toBe(true);
  const layout = homeOf(w.things,ring)!.at;
  const home: Vec3 = [layout[0],ring.p[1],layout[1]];
  const state = ()=>[w.game.stepNumber,w.game.view!.stage,w.game.view!.handNumber,w.game.view!.potDollars,
    w.game.view!.seats.You.dollars,w.game.view!.player.hasKeys,w.game.pending?.what];
  const before = state();
  begin = w.tick;
  planner.add([{do:"take",hand:"left",thing:ring.id}]);
  let held=-1,edge=-1,release=-1,floor=-1,back=-1,homeAt=-1,unseen=-1;
  let peak=0,arm=0,source:Vec3|undefined,previous=V(ring.p),path=0;
  const rows:unknown[]=[],events:unknown[]=[],moves:unknown[]=[];
  const wrist = { left: V(w.hands.left.wrist.p),right: V(w.hands.right.wrist.p) };
  let maxStep=0;
  for (let i=0; i<710; i++) {
    const tick = w.tick;
    engine.step(1);
    expect(w.things.list.filter(o=>o.kind==="keys")).toHaveLength(1);
    expect(Object.values(w.men).some(m=>m.handback?.id===ring.id)).toBe(false);
    expect(w.game.happenings.some(e=>e.kind==="keys_offered"||e.kind==="keys_staked")).toBe(false);
    expect(w.things.list.find(o=>o.id===ring.id)).toBe(ring);
    expect(ring.owner).toBe("You");
    expect(state()).toEqual(before);
    expect(w.hands.moves).toEqual([]);
    for (const side of ["left","right"] as const) {
      const pose=w.hands[side].wrist,lean=headLean(w);
      const s=shoulderFor(side,{...pose,lean:lean??undefined,withHead:!!lean},config);
      arm=Math.max(arm,V(s).distanceTo(V(pose.p)));
      maxStep=Math.max(maxStep,wrist[side].distanceTo(V(pose.p)));
      wrist[side]=V(pose.p);
    }
    for (const e of w.things.happened.filter(e=>e.id===ring.id)) {
      events.push({tick,...e});
      if(e.what==="came_back") back=tick;
    }
    if(held<0 && ring.heldBy==="left" && w.hands.left.holds===ring.id) held=tick;
    if(held>=0 && carry<0 && planner.idle()) {
      carry=tick+1;
      const pose=w.hands.left.wrist;
      startPose={p:[...pose.p],q:[...pose.q]};
      goal=V(pose.p).sub(V(ring.p)).add(new THREE.Vector3(-.13,.92,1.32)).toArray();
    }
    if(held<0) continue;
    if(edge<0 && Math.hypot(ring.p[0],ring.p[2])>TABLE.radius) edge=tick;
    if(release<0 && !ring.heldBy) {release=tick;source=previous.toArray();}
    if(floor<0 && ring.where==="floor") floor=tick;
    const step=previous.distanceTo(V(ring.p));
    if(source) {
      if(homeAt<0) peak=Math.max(peak,step);
      if(ring.data.path) path++;
      const views=[rawHead!,w.hands.head].map(h=>[clearance(h,source!),clearance(h,home),clearance(h,ring.p)]);
      if(homeAt<0) expect(views.every(v=>hidden ? v[0]>radius && v[1]>radius : v[1]<-radius)).toBe(true);
      if(unseen<0 && views.every(a=>a[0]>radius && a[1]>radius)) unseen=tick;
      if(homeAt<0 && ring.where==="table" && ring.asleep && !ring.data.path) homeAt=tick;
      if(tick<=release+3 || tick===homeAt || tick===unseen || tick===floor || tick===back || ring.data.path)
        rows.push({tick,where:ring.where,p:[...ring.p],step,views,rule:ring.data.letGoRule,goN:ring.data.goN,
          path:ring.data.path,men:Object.values(w.men).filter(m=>m.handback?.id===ring.id).length});
    }
    previous=V(ring.p);
  }
  const after=state();
  console.log("DROP",JSON.stringify({hidden,id:ring.id,begin,held,carry,edge,release,source,shortfalls:source&&gaps(source),
    floor,back,homeAt,home,final:ring.p,unseen,path,peak,arm,maxStep,before,after,events,rows,skipped:planner.skipped}));
  expect(held>=0 && held<edge && edge<release).toBe(true);
  expect(arm).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM);
  expect(Math.min(...gaps(source!))).toBeGreaterThan(0);
  expect(unseen).toBeGreaterThanOrEqual(release);
  expect(hidden ? unseen===release : unseen>release).toBe(true);
  expect(homeAt).toBeGreaterThan(release);
  expect([floor,back]).toEqual([-1,-1]);
  expect(path).toBe(homeAt-release);
  expect(peak).toBeLessThan(radius);
  expect(planner.skipped).toEqual([]);
  expect(V(ring.p).distanceTo(V(home))).toBeLessThan(.001);
  next=true;
  const nextTurn=()=>paid>=0 && w.game.pending?.actor==="You" && w.game.pending.what==="turn";
  for(let i=0;i<12000 && !nextTurn();i++){
    engine.step(1);
    if(w.things.list.filter(t=>t.kind==="keys").length!==1 || !w.things.list.includes(ring) ||
        !w.game.view!.player.hasKeys || ring.owner!=="You") throw Error("lost or replaced the keys");
    for(const event of w.game.happenings){
      if(event.kind==="keys_offered"||event.kind==="keys_staked") throw Error(event.kind);
      if(event.kind==="ante_paid"&&event.seat==="You") {
        paid=w.tick-1;
        expect(event.stacks).toBe(config.game.anteStacks);
        moves.push(event);
      }
    }
    for(const m of w.hands.moves) moves.push([w.tick-1,m]);
  }
  console.log("NEXT",JSON.stringify({hidden,pressed,keys,moves,paid,next:state(),same:w.things.list.find(t=>t.id===ring.id)===ring}));
  expect(nextTurn()).toBe(true);
  expect(pressed).toBeGreaterThan(homeAt);
  expect(w.game.stepNumber).toBeGreaterThan(Number(before[0]));
  expect(w.game.view!.player.hasKeys).toBe(true);
  expect(w.things.list.find(t=>t.id===ring.id)).toBe(ring);
  return {floor,back,release,homeAt,path,peak,arm,source};
}

it("ordinary first betting turn: hold beyond all six arms, open the left fingers, observe both views and bet",async()=>{
  await readTheList();
  const film=modelRadius("film"),rough=modelRadius("rough");
  console.log("RADII",JSON.stringify({film,rough,size,radius,disc:plainRadius(kindOf("keys")),fx,fy}));
  expect(Math.max(film,rough)).toBeLessThanOrEqual(radius);
  const watched=visit(false),hidden=visit(true);
  console.log("PAIR",JSON.stringify({watched,hidden}));
  expect(watched).toEqual(hidden);
},90000);
