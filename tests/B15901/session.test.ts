// B15901: no hardware, GPU, injected press or world mutation. Real session listener,
// live engine and controller paths. Geometry adapted from B15275/B15282 and
// B15715. Session visibility is independent of viewer and device identity.
import assert from "node:assert/strict";
import { dist, norm } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { tablePort } from "../../src/hands/table-port";
import type { Vec3 } from "../../src/core/world";
import type { WebGLRenderer } from "three";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { desktopEyesInput } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { HAND_SIDES, stillInputs, type HandSide, type Pose } from "../../src/core/world";
import { add, lerp3, qAxis, qMul, qSlerp, rot, scale, sub, toRoom } from "../../src/hands/math";
import { watchPose } from "../../src/hands/poses";
import { handPoints } from "../../src/hands/skeleton";
import { controllerHand, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { moreOf } from "../../src/hands/system";
import { handsTuning } from "../../src/hands/tuning";
import { watchSpots } from "../../src/hands/watch";
import { watchButton } from "../../src/hands/watch-seat";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => {
  await readTheList();
  expect([config.clock.tickHz, handsTuning.watchHoldSeconds, handsTuning.watchTouchM]).toEqual([60, 1, 0.022]);
});
afterEach(() => { vi.unstubAllGlobals(); });

const pose = ({ p: [x, y, z], q }: Pose) => ({
  transform: { position: { x, y, z }, orientation: { x: q[0], y: q[1], z: q[2], w: q[3] } },
});
const grip = ({ p, q }: Pose): Pose => ({ p: sub(p, rot(q, GRIP_TO_WRIST)), q });


const states = ["hidden", "visible-blurred"] as const;
const cases = ["visible", "hidden", "visible-blurred", "zero", "stale", "obscured"] as const;
for (const action of ["leave","seat"] as const)
it.each(cases)(action+" / %s", async scenario => {
  const night = startNight({ preset: "night.first", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, rest = stillInputs(0, config);
  const wrists = { left: rest.hands.left.wrist, right: rest.hands.right.wrist };
  const device = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    inputSources: HAND_SIDES.map(handedness => ({
      handedness, gripSpace: { handedness }, gamepad: { buttons: [{ value: 0 }, { value: 0 }] },
    })),
  });
  let space: unknown = { getOffsetReferenceSpace: () => new EventTarget() };
  let current: unknown;
  const renderer = { xr: {
    enabled: false, isPresenting: true, setSession: async () => {}, setReferenceSpaceType() {},
    getReferenceSpace: () => space, setReferenceSpace: (next: unknown) => { space = next; },
    getFrame: () => current,
  } } as unknown as WebGLRenderer;
  vi.stubGlobal("XRRigidTransform", class {
    constructor(public position: unknown, public orientation: unknown) {}
  });
  const session = await startHeadsetSession({
    xr: { requestSession: async () => device }, renderer, config,
    onEnd() { throw Error("unexpected session end"); },
  });
  const source = headsetSource(() => session.latest(), rest);

  let reads=0, seatOwed=false;
  const live = sessionInputs({
    get name() { return source.name; },
    at(tick, world) {
      const sample = desktopEyesInput(source.at(tick, world), tick, 1280, 720, false);
      sample.stereoView = session.stereoAt(sample, tick);
      return sample;
    },
  }, () => session.latest());
  night.setSource({ get name(){return live.name;}, at(tick,world){
    reads++;
    const s=live.at(tick,world);
    assert(!s.xrViewerGap && s.xrHandoverAt===undefined && !s.presses.length && !s.stereoView);
    for(const side of HAND_SIDES) assert(s.hands[side].tracked && source.kinds()[side]==="controller");
    return s;
  }});
  // Tiny non-default yaw distinguishes a carried head from a fresh stillInputs.
  const head: Pose = { p: rest.head.p, q: qAxis([0, 1, 0], 0.02) };
  const frame = (missing: boolean) => ({
    session: device,
    getViewerPose: () => missing ? null : pose(head),
    getPose: ({ handedness }: { handedness: HandSide }) => pose(grip(wrists[handedness])),
  });
  current = frame(false);
  expect(session.frame(current)).toBe(false);
  const presses: [number, string][] = [], exits: number[] = [], moves: number[] = [];
  const watch = () => moreOf(w).watch;
  const state = () => ({
    tick: w.tick, touching: watch().touching, since: watch().touchingSince, given: watch().given,
    waitForClear: !!watch().waitForClear, presses: [...presses], moves: [...moves], exits: [...exits],
    nightOver: w.game.view?.nightOver,
  });

  const ms=1000/config.clock.tickHz;
  const trace=(label:string)=>console.log(JSON.stringify({action,scenario,label,visible:device.visibilityState,
    reads,seatOwed,placements:session.counts().seated,...state()}));
  const change=(s:string)=>{
    device.visibilityState=s;
    device.dispatchEvent(Object.assign(new Event("visibilitychange"),{session:device}));
    assert(session.latest()?.head && session.latest()?.right.grip);
    trace("event");
  };
  const advance=(fraction=1,n=1,fresh=true)=>{
    const t=w.tick, r=reads;
    if(fresh) {
      current=frame(false);
      const recenter=seatOwed;
      seatOwed=false;
      const ok=session.frame(current,recenter);
      assert.equal(ok,!recenter);
      if(!ok){ trace("seat applied"); return; }
    }
    const raw=session.latest()!;
    assert(raw.head && !raw.viewerUnavailable && !raw.viewerGapSerial && raw.left.grip && raw.right.grip);
    assert.equal(night.engine.follow(ms*fraction),n);
    assert.equal(reads-r,n); assert.equal(w.tick-t,n);
    if(n) {
      assert(w.hands.left.tracked && w.hands.right.tracked);
      for(const p of w.hands.presses) presses.push([w.tick,p]);
      seatOwed=w.hands.presses.includes("watch.seat");
      for(const m of w.hands.moves) if(m.do==="leave") moves.push(w.tick);
      for(const e of w.game.happenings) if(e.kind==="player_left") exits.push(w.tick);
      if(w.hands.presses.length || exits.length || !fresh) trace(fresh?"action":"stale tick");
    }
    if(action==="leave") session.discardView(); else session.drawn();
    current=null;
  };
  const step=(n=1)=>{for(let i=0;i<n;i++) advance();};
  const go = (side: HandSide, to: Pose, count: number) => {
    const from = wrists[side];
    for (let i = 1; i <= count; i++) {
      wrists[side] = { p: lerp3(from.p, to.p, i/count), q: qSlerp(from.q, to.q, i/count) };
      step();
    }
  };
  const point = (item: "watch" | "leave" | "seat", height: number, count: number) => {
    const l = w.hands.left.wrist, dial = item === "watch", rad = Math.PI / 180;
    const q = qMul(qMul(qAxis([0, 1, 0], (dial ? -20 : -45)*rad),
      qAxis([1, 0, 0], (dial ? 40 : 55)*rad)), qAxis([0, 0, 1], (dial ? -120 : -30)*rad));
    const target = toRoom(l, add(watchSpots(config, l)[item].at, scale(dial ? watchButton(l, config).out : [0, 1, 0], height)));
    const origin: Pose = { q, p: [0, 0, 0] };
    const c = controllerHand("right", { grip: grip(origin), trigger: 0, squeeze: 0 }, rest.hands.right);
    go("right", { q, p: sub(target, handPoints("right", origin, c.pinch, c.curl).tips[1]) }, count);
  };

  step(445);
  go("left", watchPose(config, rest.head.p), 36);
  step();
  point("watch", 0.080, 18);
  point("watch", 0.018, 4);
  expect(w.ui.helpOpen).toBe(true);
  point("watch", 0.080, 4);

  if(action==="leave"){ step(634-w.tick); point("leave",.068,26); }
  else { point("leave",.068,16); point("seat",.068,10); }
  point(action,.018,16); step(58);
  const pending=()=>{
    assert.equal(watch().touching,action); assert(!watch().given);
    assert.equal(w.tick-1-watch().touchingSince,59);
    assert.deepEqual(presses,[[504,"watch.help"]]);
  };
  pending(); trace("age 59");
  const finish=()=>{
    pending(); step();
    const fired=w.tick;
    assert.deepEqual(presses,[[504,"watch.help"],[fired,"watch."+action]]);
    if(action==="leave"){
      assert.deepEqual(moves,[fired]); assert.deepEqual(exits,[fired]); assert(w.game.view?.nightOver);
    } else {
      assert(seatOwed); step(); assert.equal(w.tick,fired); assert.equal(session.counts().seated,2);
      step(5); assert.equal(presses.length,2); assert.equal(session.counts().seated,2);
    }
    trace("deliberate");
  };
  if(scenario==="visible") return finish();
  if(scenario==="zero"){
    change("visible-blurred"); advance(.25,0);
    change("hidden"); advance(.25,0);
    change("visible"); advance(.5,1);
  } else if(scenario==="stale"){
    change("hidden"); change("visible-blurred"); change("visible");
    // The source can be read again without a fresh session.frame. No visibility
    // event, latest() read or stereo reset may consume the pending interruption.
    advance(1,1,false);
  } else if(scenario==="obscured"){
    change("visible-blurred"); step();
  } else {
    change(scenario); change("visible"); step();
  }
  trace("deadline");
  if(seatOwed) step();
  const cancelled=()=>{
    assert.deepEqual(presses,[[504,"watch.help"]]);
    assert(!moves.length && !exits.length && !w.game.view?.nightOver);
    assert.equal(session.counts().seated,1); assert.equal(watch().touching,null);
  };
  cancelled();
  if(scenario==="obscured"){
    point(action,.068,16); change("hidden"); point(action,.018,16);
    for(let i=0;i<65;i++){step();cancelled();}
    change("visible");
  }
  if(scenario==="stale"){advance(1,1,false);cancelled();}
  advance(3,3); cancelled();
  for(let i=0;i<85;i++){step();cancelled();}
  trace("still touching");
  point(action,.068,16); cancelled();
  point(action,.018,16); step(58); finish();
}, 45_000);

it("same held lighter survives obscured and stale reads, with a working trigger on return", async()=>{
  const night = startNight({preset:"night.later", seed:1987, mode:"live", byHands:true, autoplay:false});
  const {engine} = night, w = engine.world, first = stillInputs(0,config);

  const L={handedness:"left",gripSpace:{id:"L"},gamepad:{buttons:[{value:0},{value:0}]}};
  const A={handedness:"right",gripSpace:{id:"A"},gamepad:{buttons:[{value:0},{value:0}]}};
  const device=Object.assign(new EventTarget(),{visibilityState:"visible",inputSources:[L,A]});
  let space:unknown = {getOffsetReferenceSpace:()=>new EventTarget()}, current:unknown;
  const renderer = {xr:{
    enabled:false, isPresenting:true, setSession:async()=>{}, setReferenceSpaceType(){},
    getReferenceSpace:()=>space, setReferenceSpace:(s:unknown)=>{space=s;}, getFrame:()=>current,
  }} as unknown as WebGLRenderer;
  vi.stubGlobal("XRRigidTransform",class {});
  const xr = await startHeadsetSession({xr:{requestSession:async()=>device},renderer,config,
    onEnd(){ throw Error("unexpected end"); }});
  const reader = headsetSource(()=>xr.latest(),first);
  const live = sessionInputs(reader,()=>xr.latest());
  const item = w.things.list.find(t=>t.id==="lighter")!;
  const held = () => w.hands.right.holds===item.id && item.heldBy==="right" && item.where==="hand";
  const opens = () => w.sound.events.filter(e=>e.id==="lighter.open").map(e=>e.tick);

  let check=false;
  night.setSource({get name(){return live.name;},at(tick,world){
    if(check) assert(held() && !w.shop.lighterLit && !opens().length);
    const s=live.at(tick,world);
    assert(!s.xrViewerGap && !s.presses.length && s.hands.left.tracked && s.hands.right.tracked);
    return s;
  }});
  let wrist:Pose=restPose("right",config), lean:Vec3=[0,0,0];
  const left=restPose("left",config);

  const frame=()=>{
    current={session:device,getViewerPose:()=>({...pose({...first.head,p:add(first.head.p,lean)}),views:[]}),
      getPose:(s:typeof L.gripSpace)=>pose(grip(s===L.gripSpace?left:wrist))};
    return xr.frame(current);
  };
  assert.equal(frame(),false);
  const callback=()=>{
    assert(frame());assert.equal(engine.follow(1000/config.clock.tickHz),1);xr.drawn();current=null;
    if(check) assert(held() && !w.shop.lighterLit && !opens().length);
  };
  const step=(n:number)=>{for(let i=0;i<n;i++) callback();};
  const move=(to:Pose,n:number,body=lean)=>{
    const from=wrist, base=lean;
    for(let i=1;i<=n;i++){
      lean=lerp3(base,body,i/n);
      wrist={p:lerp3(from.p,to.p,i/n),q:qSlerp(from.q,to.q,i/n)};
      callback();
    }
  };

    // Stock table lighter. Squeeze supports the hold; index has not worked it.
    step(60);
    const g=graspPose("right",config,tablePort.shape(w,item.id)!), shoulder=shoulderOf("right",config);
    move({...g,p:add(g.p,[0,.1,0])},45,scale(norm(sub(g.p,shoulder)),Math.max(0,dist(g.p,shoulder)-.5)));
    move(g,12); step(5);
    A.gamepad.buttons[1].value=1;
    step(24); assert(held());
    move({...g,p:add(g.p,[0,.12,0])},18);

  check=true;
  for(const visibilityState of [...states,"visible"]){
    device.visibilityState=visibilityState;
    device.dispatchEvent(Object.assign(new Event("visibilitychange"),{session:device}));
    assert.equal(engine.follow(1000/config.clock.tickHz),1);
    step(5);
    console.log(JSON.stringify({visibilityState,tick:w.tick,held:held(),opens:opens()}));
  }
  check=false; A.gamepad.buttons[0].value=1;step(4);
  assert(held() && w.shop.lighterLit && opens().length===1);
},45_000);
