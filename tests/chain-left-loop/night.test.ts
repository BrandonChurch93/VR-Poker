// B14808. Native input only. Keep room wrist, built pose and input distinct.
import { beforeAll, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, type HandSide, type Vec3, type Pose } from "../../src/core/world";
import { clearances, underFelt, HEAD_RADIUS } from "../../src/hands/bench";
import { builtHandPose } from "../../src/hands/built";
import { chainGripFor, fingerDepthInPadded, LAMP_CHAIN_HANDLE, outsideLathe, PAD_GRIPS } from "../../src/hands/grips";
import { add, dist, qConj, rot, sub, toLocal } from "../../src/hands/math";
import { fingerChain, HAND, handPoints, thumbChain } from "../../src/hands/skeleton";
import { headLean, shoulderFor, shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, PULL } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { handsTuning } from "../../src/hands/tuning";
import { lampPlaces } from "../../src/scenes/room/room";
import { timing } from "../../src/scenes/room/layout";
import { cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async()=>{await readTheList();});
const hz=config.clock.tickHz, blend=Math.round(config.hands.checks.blendInSeconds*hz);
const chain=timing.lamp, arm=SLEEVE.upperArmM+SLEEVE.forearmM;
const outline=PAD_GRIPS.lamp_chain!.lathe!;
const bout=()=>({taken:-1,changed:-1,released:-1,ticks:0,peak:0,closed:-1,after:0,
  deepest:-Infinity,thumbMin:Infinity,indexMin:Infinity,grip:0,shownSteps:0,shownJump:0});
for(const side of ["left","right"] as const) it(side+" lamp, out and back, then ante",()=>{
  const seed=1987, n=startNight({preset:"night.later",mode:"live",seed,byHands:true,autoplay:false});
  const w=n.engine.world, aspect=16/9, {aim,from}=gameViews["room.v1"];
  // Optional recorder only: save exact live rows and their neighbours so a
  // 30 fps take window can include an odd 60 Hz contact tick as frame one.
  const dir=side==="left" ? process.env.CHAIN_SNAPSHOTS : undefined;
  const frames=[250,419,428,600,867,877,885,891,1100,1415,1521,1785];
  const mouse=mouseHands(config,tablePort,{aspect,fovDegrees:eyesFovDegrees(config,aspect),ahead:sub(aim,from)});
  n.setSource(mouse);
  const seat:Vec3=[...w.hands.head.p], money="stack.You.14", layout=tablePort.layout(w);
  const errors:Record<string,number>={}, marks:unknown[]=[], rows:unknown[]=[], moves:unknown[]=[], paid:number[]=[];
  const bounds:Record<string,number>={}, at:Record<string,number>={};
  let phase="wait", x=0,y=-.2, prior="", pending="", paying=false, paidAt=-1;
  const loops=[bout(),bout()]; let b=loops[0]!;
  const last=HAND_SIDES.map(s=>({room:w.hands[s].wrist.p,draw:builtHandPose(w,s).wrist.p,shown:false}));
  const fail=(key:string,detail?:unknown)=>{
    if(errors[key]!==undefined)return;
    errors[key]=w.tick; marks.push({tick:w.tick,phase,key,detail});
  };
  const bound=(key:string,value:number,min=false)=>{
    if(!Number.isFinite(value)) fail("invalid:"+key);
    if(bounds[key]===undefined||(min?value<bounds[key]!:value>bounds[key]!)){bounds[key]=value;at[key]=w.tick;}
  };
  const step=(count:number)=>{
    for(let i=0;i<count;i++){
      n.engine.step(1);
      if(dir && frames.some(t=>w.tick>=t-2&&w.tick<=t+1))
        writeFileSync(join(dir,w.tick+".json.gz"),gzipSync(JSON.stringify({world:w,standIns:[...n.set.standIns]})),{flag:"wx"});
      const h=w.hands,l=w.room.lamp,handle=lampPlaces(w.room).handle;
      const gaps=clearances(w), felt=underFelt(w,{port:tablePort}), lean=headLean(w);
      bound("hands",gaps.hands,true);bound("head",gaps.head,true);bound("under",Math.max(0,felt));
      bound("lean",dist(h.head.p,seat));
      if(!(gaps.head>0&&gaps.hands>0&&felt<=1e-6))fail("clearance");
      if(h.autoplay||h.presses.length||n.engine.lastInputs?.presses.length||w.shop.serve||
        cardStateOfWorld(w,config).open||w.shop.orders.length||w.shop.bought.length)fail("manual/shop");
      for(const m of h.moves){
        moves.push({tick:w.tick,m});
        if(!(m.do==="thing"&&["lamp.reach","lamp.out","lamp.on"].includes(m.name))&&
          !(paying&&m.do==="push_stacks"&&m.stacks===1))fail("other move",m);
      }
      for(const e of w.game.happenings){
        if(e.kind==="move_refused")fail("refused");
        if(e.kind==="ante_paid"&&e.seat==="You"){paid.push(e.dollars); paidAt=w.tick;}
      }
      if(pending&&!paying&&pending!==JSON.stringify(w.game.pending))fail("pending changed");
      if(l.pulls>2||l.on!==(l.pulls%2===0)||l.level<0||l.level>1)fail("lamp");
      if(l.chainHeldBy!==null){
        if(l.chainHeldBy!==side||b.released>=0||!phase.startsWith("pull"))fail("holder");
        if(b.taken<0)b.taken=w.tick;
        b.ticks++; b.peak=Math.max(b.peak,l.chainPull);
        if(l.pulls===loops.indexOf(b)+1&&b.changed<0){
          b.changed=w.tick;
          if(l.chainPull<chain.pullM||l.chainArmed||b.changed<=b.taken)fail("toggle");
        }
      }else{
        if(b.taken>=0&&b.released<0)b.released=w.tick;
        if(l.chainPull!==0||!l.chainArmed)fail("rearm");
      }
      const balls:{c:Vec3,r:number}[][]=[];
      const wrists=HAND_SIDES.map((s,j)=>{
        const a=h[s], d=builtHandPose(w,s), was=last[j]!, input=n.engine.lastInputs?.hands[s].wrist.p;
        if(!a.tracked||a.holds!==null&&!(phase==="ante"&&s==="left"&&a.holds===money))fail("tracking/hold:"+s);
        const base=add(shoulderOf(s,config),sub(h.head.p,seat));
        const shoulder=shoulderFor(s,lean?{...d.wrist,lean,withHead:true}:d.wrist);
        const roomArm=dist(a.wrist.p,base), drawArm=dist(d.wrist.p,shoulder);
        const jump=dist(was.room,a.wrist.p), drawn=dist(was.draw,d.wrist.p), shown=!!h.more?.[s]?.shown;
        const segment=phase==="ante"?"ante":"lamp";
        for(const [k,v] of Object.entries({roomArm,drawArm,jump,drawn}))bound(segment+":"+s+":"+k,v);
        if(roomArm>arm+1e-6||drawArm>arm+1e-6)fail(segment+":arm:"+s,{roomArm,drawArm,base,shoulder});
        if(drawn>handsTuning.catchUpMetresPerSecond/hz+1e-6)fail(segment+":drawn speed:"+s,drawn);
        if(s===side&&(shown||was.shown)){b.shownSteps++;b.shownJump=Math.max(b.shownJump,drawn);}
        last[j]={room:a.wrist.p,draw:d.wrist.p,shown};
        const pts=handPoints(s,d.wrist,d.pinch,d.curl,d.around);
        balls.push([{c:pts.wrist,r:HAND.wristRadius},...pts.tips.map(c=>({c,r:HAND.tipRadius})),
          ...pts.knuckles.map(c=>({c,r:HAND.knuckleRadius}))]);
        const read=(wrist:Pose)=>{
          const thing={p:toLocal(wrist,handle),q:qConj(wrist.q)};
          const pad=(p:Vec3)=>{
            const v=rot(wrist.q,sub(p,thing.p));
            return outsideLathe(outline,Math.hypot(v[0],v[2]),v[1])-HAND.tipRadius;
          };
          return {thumb:pad(thumbChain(s,a.curl[0])[3]!),index:pad(fingerChain(s,1,a.curl[1])[3]!),
            grip:dist(thing.p,chainGripFor(s).thingInHand.p),
            depth:Math.max(...a.curl.map((c,f)=>fingerDepthInPadded(s,f,c,thing,LAMP_CHAIN_HANDLE)))};
        };
        const room=read(a.wrist), built=read(d.wrist);
        if(l.chainHeldBy===s){
          const off=Math.max(room.thumb,room.index);
          b.deepest=Math.max(b.deepest,room.depth); b.grip=Math.max(b.grip,room.grip);
          b.thumbMin=Math.min(b.thumbMin,room.thumb); b.indexMin=Math.min(b.indexMin,room.index);
          if(b.closed<0&&off<.001)b.closed=b.ticks;
          if(b.closed>0)b.after=Math.max(b.after,off);
          if(!(room.depth<.0005&&room.grip<.0005&&room.thumb>-.0005&&room.index>-.0005&&b.after<.001))
            fail(phase+":room pads",{room,built});
          if(b.ticks>=blend&&b.closed<0)fail(phase+":not closed");
          if(dist(handle,a.wrist.p)>chain.grabM)fail("room grab");
          bound("builtDepthHeld",built.depth);bound("builtGripHeld",built.grip);
          if(built.depth>=.0005)fail(phase+":built depth",built);
        }
        return {s,input,room:a.wrist,draw:d.wrist,shown,curl:a.curl,holds:a.holds,base,shoulder,roomArm,drawArm,jump,drawn,roomContact:room,built};
      });
      let bh=Infinity,bb=Infinity,bu=0;
      for(const p of balls.flat()){
        bh=Math.min(bh,dist(p.c,h.head.p)-p.r-HEAD_RADIUS);
        if(Math.hypot(p.c[0],p.c[2])<=layout.tableRadius&&p.c[1]>layout.feltY-.04)bu=Math.max(bu,layout.feltY-p.c[1]+p.r);
      }
      for(const p of balls[0]!)for(const q of balls[1]!)bb=Math.min(bb,dist(p.c,q.c)-p.r-q.r);
      bound("builtHead",bh,true);bound("builtHands",bb,true);bound("builtUnder",bu);
      if(!(bh>0&&bb>0&&bu<=1e-6))fail("built clearance");
      const state=[phase,l.chainHeldBy,l.pulls,l.on,l.chainArmed,l.level===0,l.level===1,h.left.holds,h.right.holds,paidAt].join("/");
      if(state!==prior){marks.push({tick:w.tick,state});prior=state;}
      rows.push(JSON.stringify({tick:w.tick,phase,head:h.head,handle,holder:l.chainHeldBy,mm:l.chainPull*1000,armed:l.chainArmed,
        on:l.on,level:l.level,pulls:l.pulls,gaps,felt,bh,bb,bu,wrists}));
    }
  };
  const key=(code:string,down:boolean)=>{mouse.push(w.tick,{type:"key",code,down});step(1);};
  const tab=()=>{key("Tab",true);key("Tab",false);step(20);};
  const aimAt=(p:Vec3,count:number)=>{
    const q=mouse.screenOf(p),a=x,c=y; marks.push({tick:w.tick,phase,p,q});
    if(!q||q.some(v=>Math.abs(v)>1))throw Error("offscreen");
    for(let i=1;i<=count;i++){x=a+(q[0]-a)*i/count;y=c+(q[1]-c)*i/count;mouse.push(w.tick,{type:"move",x,y});step(1);}
  };
  const button=(type:"down"|"up")=>{marks.push({tick:w.tick,phase,type});mouse.push(w.tick,{type});};
  try{
    while(w.tick<4800&&w.game.pending?.actor!=="You")step(1);
    if(w.game.pending?.what!=="ante")throw Error("ante not ready");
    pending=JSON.stringify(w.game.pending);
    if(side==="left")tab();
    if(!w.room.lamp.on||w.room.lamp.level!==1||w.room.lamp.pulls!==0)fail("start");
    for(const [i,loop] of loops.entries()){
      b=loop;phase="aim"+i;
      aimAt(lampPlaces(w.room).handle,20);key("KeyE",true);step(60);
      aimAt(lampPlaces(w.room).handle,10);step(10);
      phase="pull"+i;button("down");step(20);button("up");step(221);
      const l=w.room.lamp;
      if(!(b.ticks>10&&b.taken>=0&&b.changed>b.taken&&b.released>b.changed&&b.closed>0&&b.closed<=blend&&
        b.shownSteps>=2*blend&&Math.abs(b.peak-chain.pullM-PULL.pastM)<1e-6&&l.pulls===i+1&&l.level===i&&
        l.on===(i===1)&&l.chainHeldBy===null))fail(phase+":cycle",{...b});
      phase="seat"+i;key("KeyE",false);step(hz*2);
      if(dist(w.hands.head.p,seat)>=1e-6)fail(phase+":seat");
    }
    if(side==="right")tab();
    phase="ante";
    const point=(p:Vec3)=>{aimAt(p,28);step(18);};
    point([...tablePort.shape(w,money)!.p]);button("down");step(90);
    if(w.hands.left.holds!==money)fail("no stack");
    point([.115,layout.feltY,.19]);point([-.04,layout.feltY,.09]);
    paying=true;button("up");step(360);
    if(w.hands.left.holds||w.hands.right.holds||paidAt<0||!w.room.lamp.on||w.room.lamp.level!==1||
      Number(w.room.lamp.pulls)!==2||w.room.lamp.chainHeldBy!==null)fail("end");
  }catch(e){fail(String(e));}
  console.log("CHAIN",JSON.stringify({side,seed,hz,blend,arm,chain,loops,errors,bounds,at,paid,paidAt,moves,stop:w.tick,marks}));
  for(let i=0;i<rows.length;i+=8)console.log("ROWS",side,rows.slice(i,i+8).join("\n"));
  expect(errors).toEqual({});expect(paid).toEqual([10]);
});
