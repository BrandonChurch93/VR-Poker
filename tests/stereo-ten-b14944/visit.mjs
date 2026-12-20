// Controller pose generation follows tools/emulator/controllers-run.ts. The night receives
// only gripSpace/trigger/squeeze and viewer readings from IWER. No mapped moves or holds.
import * as T from "three";
import { installEmulator } from "../../tools/emulator/xr-emulator";
import { emulatedController, gripOffset, setForGrip } from "../../tools/emulator/controllers-map";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, readHeadsetFrame, seatEyes } from "../../src/core/headset";
import { stillInputs } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { scriptFor } from "../../src/hands/player-script";
import { headLean, shoulderFor, shoulderOf } from "../../src/hands/sleeve";
import { moneyOf,potOf,worthOf } from "../../src/scenes/table/money";
import { homeOf } from "../../src/scenes/table/queries";
import { kindOf } from "../../src/scenes/table/kinds";
import { sound } from "../../src/sound/index";

const check=(ok,label)=>{if(!ok)throw Error(label)};
const vec=p=>new T.Vector3(...p);
const ease=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u)};
const sides=["left","right"];
export async function visit(){
 const r={records:[],moves:[],events:[],lost:0,badLedger:0,duplicate:0,back:0,peak:0,gripError:0,buttonError:0,frames:0,eyes:0};
 let w, step, cash, mode="start", eyes, f, hands, last="";
 try {
  // The stock harness lives two folders below the game's relative audio URL.
  const base=document.createElement("base");
  base.href="/";document.head.prepend(base);
  check(await sound.prepareList(),"manifest");
  const {device,pump,profile,version}=installEmulator();
  Object.assign(r,{profile,version});
  const canvas=document.createElement("canvas");
  canvas.width=320;canvas.height=240;
  const gl=canvas.getContext("webgl2",{xrCompatible:true});
  const session=await navigator.xr.requestSession("immersive-vr",{requiredFeatures:["local-floor"]});
  await gl.makeXRCompatible?.();
  await session.updateRenderState({baseLayer:new XRWebGLLayer(session,gl)});
  const space=await session.requestReferenceSpace("local-floor");
  device.primaryInputMode="controller";
  const receive=(_,frame)=>{
    session.requestAnimationFrame(receive);
    f=readHeadsetFrame(frame,Array.from(session.inputSources),space);
    eyes=Array.from(frame.getViewerPose(space)?.views??[],v=>({eye:v.eye,projection:[...v.projectionMatrix],inverse:[...v.transform.inverse.matrix]}));
    r.frames++;
  };
  session.requestAnimationFrame(receive);
  const set=(side,p,t,s)=>{
    const c=device.controllers[side];
    c.position.set(...p.p); c.quaternion.set(...p.q);
    c.updateButtonValue("trigger",t);c.updateButtonValue("squeeze",s);
  };
  const zero={left:{p:[-.25,1,-.35],q:[0,0,0,1]},right:{p:[.25,1,-.35],q:[0,0,0,1]}};
  pump.step();pump.step();
  for(const side of sides)set(side,zero[side],0,0);
  pump.step();pump.step();
  const offset=Object.fromEntries(sides.map(s=>[s,gripOffset(zero[s],f[s].grip)]));
  const night=startNight({mode:"live",preset:"night.later",seed:1987,byHands:true,autoplay:false});
  w=night.engine.world;
  hands=scriptedHands(config,tablePort,night.engine.ctx.random,[],{fingersOnly:true});
  const seat=seatEyes(config), watch=new T.Quaternion().setFromEuler(new T.Euler(-.52,0,0,"YXZ"));
  const away=new T.Quaternion().setFromEuler(new T.Euler(.78,-1.36,0,"YXZ"));
  let turn=-1, lean=0;
  const source=headsetSource((tick,world)=>{
    const a=hands.at(tick,world);
    const dt=tick-turn;
    const q=watch.clone().slerp(away,turn<0?0:ease(dt/112)*(1-ease((dt-150)/112)));
    let request=0;
    for(const side of sides){
      const u=emulatedController(a.hands[side]);
      set(side,setForGrip(u.grip,offset[side]),u.trigger,u.squeeze);
      const [x,y,z]=a.hands[side].wrist.p, [sx,sy,sz]=shoulderOf(side,config);
      request=Math.max(request,sz-z-Math.sqrt(Math.max(0,.515**2-(x-sx)**2-(y-sy)**2)));
    }
    lean+=T.MathUtils.clamp(Math.min(.41,request)-lean,-.015,.015);
    device.position.set(seat[0],seat[1],seat[2]-lean);
    device.quaternion.set(...q.toArray());
    const before=r.frames; pump.step();
    check(r.frames===before+1 && f.head,"viewer dropped");
    check(eyes.length===2&&sides.every(s=>eyes.some(v=>v.eye===s)),"stereo dropped");
    r.eyes+=eyes.length;
    for(const side of sides){
      const h=f[side],u=emulatedController(a.hands[side]);
      if(!h.grip||h.joints)r.lost++;
      else {
        r.gripError=Math.max(r.gripError,vec(h.grip.p).distanceTo(vec(u.grip.p)));
        r.buttonError=Math.max(r.buttonError,Math.abs(h.trigger-u.trigger),Math.abs(h.squeeze-u.squeeze));
      }
    }
    return f;
  },stillInputs(0,config));
  night.setSource(source);
  const radius=Math.hypot(...kindOf("stack").size)/2;
  const views=p=>eyes.map(v=>{
    const m=new T.Matrix4().fromArray(v.projection).multiply(new T.Matrix4().fromArray(v.inverse));
    const field=new T.Frustum().setFromProjectionMatrix(m);
    return [v.eye,-Math.min(...field.planes.map(plane=>plane.distanceToPoint(vec(p))))-radius];
  });
  const ledger=()=>[w.game.view.seats.You.stacks,w.game.view.potStacks,worthOf(moneyOf(w.things,"You")),worthOf(potOf(w.things))];
  const snap=(tag,full=false)=>{
    const row={tag,t:w.tick,mode,ledger:ledger(),step:w.game.stepNumber,ask:w.game.pending,hand:w.game.view.handNumber,
      holds:sides.map(s=>w.hands[s].holds),buttons:sides.map(s=>[f[s].trigger,f[s].squeeze]),
      head:w.hands.head,where:cash?.where,p:cash?.p,owner:cash?.owner,spot:cash?.data.spot,
      receipts:w.things.happened.filter(e=>e.id===cash?.id),eyes:full?eyes:undefined,
      floor:r.floor?views(r.floor):undefined,home:r.home?views(r.home):undefined};
    r.records.push(structuredClone(row));
    if(full)console.log("TEN "+JSON.stringify([tag,w.tick,mode,ledger(),cash?.where,cash?.p]));
  };
  step=()=>{
    night.engine.step(1);
    const t=w.tick;
    check(!w.hands.autoplay&&!night.engine.lastInputs.presses.length&&source.name==="controllers","not controller-only");
    if(!r.initial)r.initial=ledger();
    const [bank,pot,b,p]=ledger();
    if(bank!==b||pot!==p)r.badLedger++;
    for(const side of sides){
      const wrist=w.hands[side].wrist,lean=headLean(w);
      const arm=vec(shoulderFor(side,{...wrist,lean:lean??undefined,withHead:!!lean},config)).distanceTo(vec(wrist.p));
      if(arm>r.peak)Object.assign(r,{peak:arm,peakAt:[t,side,mode]});
      if(mode==="throw"||mode==="turn"||mode==="regrip")r.visitPeak=Math.max(arm,r.visitPeak??0);
    }
    for(const m of w.hands.moves)r.moves.push([t,structuredClone(m),ledger()]);
    for(const e of w.game.happenings)if(e.seat==="You"||e.kind==="hand_ended")r.events.push([t,e.kind,e.move,e.reason]);
    if(cash){
      if(w.things.list.filter(x=>x.id===cash.id).length!==1)r.duplicate++;
      if(w.things.happened.some(e=>e.id===cash.id&&e.what==="came_back")||Object.values(w.men).some(m=>m.handback?.id===cash.id))r.back++;
      if(mode==="throw"||mode==="turn")check(!w.hands.moves.length && bank===r.before[0]&&pot===r.before[1]&&cash.owner==="You"&&cash.data.spot==="pile","unexpected play");
      if(mode==="throw"&&cash.heldBy==="left")r.firstGrip??=t;
      if(mode==="throw"&&r.firstGrip&&!cash.heldBy)r.released??=t;
      if(mode==="regrip"&&cash.heldBy==="left")r.regrip??=t;
      if(cash.where==="floor"&&cash.asleep&&!r.floor){r.floor=[...cash.p];snap("rest",true)}
      if(mode==="turn"&&r.floor){
        if([...views(r.floor),...views(r.home)].every(a=>a[1]>0)&&!r.both){r.both=t;snap("both-out",true)}
        if(cash.where==="table"&&!r.returned){r.returned=t;r.actual=[...cash.p];snap("home",true)}
        r.landings+=w.things.happened.filter(e=>e.id===cash.id&&e.what==="landed"&&e.speed===0&&e.on==="felt").length;
      }
      if(cash.data.spot==="pot")r.inPot??=t;
      const key=[cash.where,cash.asleep,cash.heldBy,cash.data.spot,cash.owner,...ledger()].join(":");
      if(key!==last||w.hands.moves.length||w.things.happened.some(e=>e.id===cash.id))snap("change");
      last=key;
    }
  };
  const wait=(predicate,n=4500)=>{
    const end=w.tick+n;
    while(!predicate()&&w.tick<end&&!w.game.over)step();
    check(predicate(),"stalled "+mode);
  };
  const you=what=>hands.idle()&&w.game.pending?.actor==="You"&&w.game.pending.what===what;
  const plan=input=>scriptFor(config,tablePort,w,input,w.hands.right.holds==="fan.You");
  wait(()=>you("ante"));snap("ante");
  mode="ante";hands.add(plan({do:"push_stacks",stacks:config.game.anteStacks}));
  wait(()=>you("turn"));
  const bet=plan({do:"push_stacks",stacks:1}).filter(a=>a.hand==="left");
  cash=w.things.list.find(t=>t.id===bet.find(s=>s.do==="take").thing);
  check(cash.kind==="stack"&&cash.asleep&&cash.owner==="You","not free ten");
  const [x,z]=homeOf(w.things,cash).at;
  Object.assign(r,{id:cash.id,before:ledger(),home:[x,cash.p[1],z],landings:0});
  mode="throw";snap("before",true);
  hands.add([{do:"take",hand:"left",thing:cash.id},{do:"toss",hand:"left",toward:[-.28,1.21]},{do:"rest",hand:"left"}]);
  wait(()=>hands.idle()&&!!r.floor,400);
  mode="turn";turn=w.tick+180;
  wait(()=>w.tick>=turn+280,480);snap("look-back",true);
  check(r.firstGrip&&r.released&&r.returned&&r.landings===1&&r.both<=r.returned,"no hidden recovery");
  check(vec(r.actual).distanceTo(vec(r.home))<1e-5,"wrong home");
  mode="regrip";hands.add(bet);
  wait(()=>hands.idle()&&r.inPot&&r.regrip,450);snap("bet",true);
  mode="finish";
  for(let i=0;i<10;i++){
    wait(()=>hands.idle()&&(w.game.pending?.actor==="You"||w.game.view.handNumber>1));
    if(w.game.view.handNumber>1)break;
    const what=w.game.pending.what;
    const action=what==="draw"?{do:"knock"}:what==="show"?{do:"show"}:what==="turn"?
      (w.game.view.toCallStacks?{do:"push_stacks",stacks:w.game.view.toCallStacks}:{do:"knock"}):null;
    check(action,"unexpected decision "+what);
    hands.add(plan(action));step();
  }
  snap("finished",true);
  check(w.game.view.handNumber>1&&r.events.some(e=>e[1]==="hand_ended"),"hand not finished");
  check(!r.back&&!r.duplicate&&!r.badLedger&&!r.lost&&!hands.skipped.length,"ledger, handback or controller issue");
 } catch(error){r.failure=String(error.stack??error);r.mode=mode}
 if(w){r.tick=w.tick;r.pending=w.game.pending;r.skipped=hands?.skipped}
 return r;
}
