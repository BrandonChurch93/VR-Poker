// B15917. Browser-shaped session as in B15909, physical grip/aim as in hands.camera-lens.
// Only setup is scripted: one paid camera order. No direct world writes or scripted use.
import assert from "node:assert/strict";
import type { WebGLRenderer } from "three";
import { afterEach, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { desktopEyesInput } from "../../src/capture/views";
import { headsetSource } from "../../src/core/headset";

import { beforeAll, expect, it } from "vitest";

import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, cross, dist, dot, norm, qAxis, qMul, qSlerp, rot, scale, sub } from "../../src/hands/math";

import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST, type ControllerState } from "../../src/hands/sources/controllers";

import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { lensOf, manInLens } from "../../src/shop/printpicture";
import { readTheList } from "../../src/sound/testing/listread";

const men = ["Donnie", "Sal", "Vince"] as const;
const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
beforeAll(async () => { await readTheList(); });


afterEach(()=>vi.unstubAllGlobals());
const pose=({p:[x,y,z],q}:Pose)=>({
  transform:{position:{x,y,z},orientation:{x:q[0],y:q[1],z:q[2],w:q[3]}},
});

for(const [scenario,side] of [
  ["normal","left"],["prior","right"],["hidden","left"],["visible-blurred","right"],
  ["between","left"],["viewer","right"],
] as const) it(side+" "+scenario,async()=>{
  const other=side==="left"?"right":"left";
  const n=startNight({preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false});
  const {engine}=n, world=engine.world;
  const head: Pose = { p: seat, q: [0, 0, 0, 1] };
  const grip = ({ p, q }: Pose): Pose => ({ p: sub(p, rot(q, GRIP_TO_WRIST)), q });
  const initial = (s: HandSide): ControllerState => ({ grip: grip(restPose(s, config)), squeeze: 0, trigger: 0 });
  const controllers = { left: initial("left"), right: initial("right") };

  const state=(s:HandSide)=>controllers[s];
  let samples=0;
  const first = stillInputs(0, config);

  const device=Object.assign(new EventTarget(),{
    visibilityState:"visible",inputSources:HAND_SIDES.map(handedness=>({
      handedness,gripSpace:{handedness},gamepad:{buttons:[{value:0},{value:0}]},
    })),
  });
  let space:unknown={getOffsetReferenceSpace:()=>new EventTarget()}, current:unknown;
  const renderer={xr:{
    enabled:false,isPresenting:true,setSession:async()=>{},setReferenceSpaceType(){},
    getReferenceSpace:()=>space,setReferenceSpace:(s:unknown)=>{space=s;},getFrame:()=>current,
  }} as unknown as WebGLRenderer;
  vi.stubGlobal("XRRigidTransform",class {});
  const xr=await startHeadsetSession({xr:{requestSession:async()=>device},renderer,config,
    onEnd(){throw Error("unexpected end");}});
  const source=headsetSource(()=>xr.latest(),first);
  n.setSource(sessionInputs({get name(){return source.name;},at(tick,world){
    const s=desktopEyesInput(source.at(tick,world),tick,1280,720,false);
    s.stereoView=xr.stereoAt(s,tick);
    return samples++===30 ? {...s,presses:["shop.buy:camera"]} : s;
  }},()=>xr.latest()));
  const frame=(missing=false)=>{
    for(const s of device.inputSources) {
      s.gamepad.buttons[0].value=state(s.handedness).trigger;
      s.gamepad.buttons[1].value=state(s.handedness).squeeze;
    }
    current={session:device,getViewerPose:()=>missing?null:pose(head),
      getPose:({handedness:s}:{handedness:HandSide})=>pose(state(s).grip!)};
    return xr.frame(current);
  };
  assert.equal(frame(),false);
  const visibility=(s:string)=>{
    device.visibilityState=s;
    device.dispatchEvent(Object.assign(new Event("visibilitychange"),{session:device}));
  };

  let held:string|null=null;
  const spent:number[]=[];
  const step=(count=1)=>{
    for(let i=0;i<count;i++){
      assert(frame());
      assert.equal(engine.follow(1000/config.clock.tickHz),1);
      xr.discardView();current=null;
      const sample=engine.lastInputs!;
      assert(sample.hands.left.tracked && sample.hands.right.tracked && sample.xrHandoverAt===undefined);
      assert.deepEqual(sample.presses,samples===31?["shop.buy:camera"]:[]);
      for(const e of world.game.happenings) if(e.kind==="money_spent") spent.push(e.dollars);
      if(held){
        assert.equal(world.hands[side].holds,held);
        assert.equal(world.hands[side].gripBlend,1);
        assert(world.hands[side].tracked && !world.hands.more[side].recoveryStep);
        assert.equal(sample.hands[other].pinch,0);
        assert(Math.abs(sample.hands[side].pinch-controllers[side].trigger)<1e-5);
      }
    }
  };
  const camera = () => world.things.list.find(t => t.kind === "camera" && t.id.startsWith("bought."));
  for (let i = 0; i < 2400 && !camera()?.asleep; i++) step(1);
  expect(camera()?.asleep).toBe(true);
  const id = camera()!.id;
  const shape = tablePort.shape(world, id)!;
  const aimed = () => {
    expect(world.hands[side].holds).toBe(id);
    expect(dist(world.hands[side].wrist.p, shoulderOf(side, config))).toBeLessThanOrEqual(arm + 0.002);
    const lens = lensOf(moreOf(world)[side].thing!)!;
    const heads = men.map(man => ({ man, p: world.men[man]!.headDrawn!.p }));
    const forward = rot(lens.q, [0, 0, -1]);
    return { subject: manInLens(lens, heads), forward, lens };
  };

  assert.equal(spent.length,1); assert(spent[0]>0);
  assert.deepEqual(world.shop.bought.map(row=>row.uid),[id]);
  const controller = controllers[side];
  let wrist: Pose = restPose(side, config);
  const move = (to: Pose, ticks: number, eyes: Vec3 = head.p) => {
    const start = head.p;
    for (let i = 1; i <= ticks; i++) {
      const f = i / ticks;
      head.p = add(start, scale(sub(eyes, start), f));
      controller.grip = grip({ p: add(wrist.p, scale(sub(to.p, wrist.p), f)), q: qSlerp(wrist.q, to.q, f) });
      step(1);
    }
    wrist = to;
  };
  const take = graspPose(side, config, shape);
  const shoulder = shoulderOf(side, config);
  const d = sub(take.p, shoulder);
  const lean = scale(norm([d[0], 0, d[2]]), Math.max(0, Math.hypot(...d) - arm + 0.06));
  move({ p: [wrist.p[0], take.p[1] + 0.16, wrist.p[2]], q: take.q }, 30, add(seat, scale(lean, 0.5)));
  move({ p: add(take.p, [0, 0.16, 0]), q: take.q }, 30, add(seat, lean));
  move(take, 24);
  controller.squeeze = 1; step(60);
  move({ p: add(shoulder, [0, 0, -0.33]), q: [0, 0, 0, 1] }, 70, seat); step(16);
  const level = aimed();
  expect(dot(level.forward, [0, 0, -1])).toBeGreaterThan(0.95);
  // Tilt the controller up from level to frame Sal. No head position is sent to the hands.
  const target = norm(sub(world.men.Sal!.headDrawn!.p, level.lens.p));
  const turn = qAxis(norm(cross(level.forward, target)), Math.acos(dot(level.forward, target)));
  move({ p: wrist.p, q: qMul(turn, wrist.q) }, 36); step(12);

  assert.equal(aimed().subject,"Sal");
  held=id;
  const money=world.game.view!.seats.You.dollars;
  const shots=()=>world.sound.events.filter(e=>e.action==="play" && e.id==="camera.shot")
    .map(({tick,source,at})=>({tick,source,at}));
  const trace=(label:string)=>console.log(JSON.stringify({
    side,scenario,label,visibility:device.visibilityState,tick:world.tick,input:engine.lastInputs!.tick,
    blocked:!!engine.lastInputs!.xrWatchBlocked,gap:!!engine.lastInputs!.xrViewerGap,
    held:world.hands[side].holds,tracked:world.hands[side].tracked,blend:world.hands[side].gripBlend,
    trigger:engine.lastInputs!.hands[side].pinch,other:engine.lastInputs!.hands[other].pinch,
    flash:world.shop.flashTick,prints:world.shop.prints,shots:shots(),spent,
    money:world.game.view!.seats.You.dollars,pending:world.game.pending,
  }));
  const none=()=>{
    assert.equal(world.shop.flashTick,null);
    assert.equal(n.set.shop.engine().recovery.room.lastCameraFlashTick,null);
    assert.equal(world.shop.prints.length,0);assert.equal(shots().length,0);
  };
  const single=(tick:number)=>{
    assert.equal(world.shop.flashTick,tick);
    assert.equal(n.set.shop.engine().recovery.room.lastCameraFlashTick,tick);
    assert.equal(world.shop.prints.length,1);
    assert.equal(world.shop.prints[0].tick,tick);
    assert.equal(shots().length,1);
    assert.equal(shots()[0].tick,tick);
    assert.equal(shots()[0].source,"camera");
    assert(shots()[0].at?.every(Number.isFinite));
    assert.equal(world.game.view!.seats.You.dollars,money);
    assert.equal(spent.length,1);
  };
  const flags=(blocked:boolean,gap:boolean)=>{
    assert.equal(!!engine.lastInputs!.xrWatchBlocked,blocked);
    assert.equal(!!engine.lastInputs!.xrViewerGap,gap);
  };
  const snap=()=>{
    const tick=world.tick, subject=aimed().subject;
    controller.trigger=1;step();trace("genuine close");
    flags(false,false);
    assert.equal(engine.lastInputs!.tick,tick);
    single(tick);
    assert.equal(world.shop.prints[0].subject,subject);
    return tick;
  };
  step();flags(false,false);none();trace("settled");
  const recharge=config.shop.cameraRechargeSeconds*config.clock.tickHz;
  assert.equal(recharge,180);
  if(scenario==="normal" || scenario==="prior"){
    const tick=snap();
    if(scenario==="prior"){
      visibility("hidden");step(8);flags(true,false);trace("already held");
      visibility("visible");step();flags(true,false);trace("held restore");
    }
    step(recharge+1);flags(false,false);trace("held past charge");single(tick);
    return;
  }
  if(scenario==="viewer"){
    const before=world.tick;
    assert(frame(true));xr.discardView();current=null;
    assert.equal(world.tick,before);
  } else if(scenario==="between"){
    visibility("hidden");visibility("visible");
  } else visibility(scenario);
  controller.trigger=1;step();trace("interrupted close");
  flags(scenario!=="viewer",scenario==="viewer");
  if(scenario==="hidden" || scenario==="visible-blurred"){
    step(8);flags(true,false);
    visibility("visible");step();flags(true,false);trace("first visible");
  }
  step();flags(false,false);
  step(recharge+1);trace("held past charge");none();
  controller.trigger=.55;step();
  controller.trigger=1;step();trace("partial release and close");none();
  controller.trigger=0;step();flags(false,false);trace("genuine low");none();
  const tick=snap();
  step(recharge+1);trace("held after genuine close");single(tick);
},85_000);
