// Test closure only: physical controller poses through the shipped emulator.
import {config as c} from "../../src/core/config";
import {outOfRoom,seatEyes} from "../../src/core/headset";
import {watchPose,pressPose,restPose,CURLS} from "../../src/hands/poses";
import {handPoints} from "../../src/hands/skeleton";
import {watchWrist} from "../../src/hands/watch-seat";
import {add,sub} from "../../src/hands/math";
import {emulatedController,setForGrip} from "../../tools/emulator/controllers-map";

export function visitor(offsets){
  const v=window.vrPoker,e=window.vrPokerEmulator,seat=v.headset.state().seat;
  let w=v.step(0),i=0;
  const head={p:seatEyes(c),q:[-.08,0,0,Math.sqrt(1-.08**2)]};
  const report=(label,extra={})=>{
    const h=v.headset.state(),g=w.game.view;
    return {label,ms:performance.now(),tick:w.tick,frame:h.frames,on:h.on,presenting:h.presenting,
      hands:h.hands,seat:h.seat,help:w.ui.helpOpen,hold:w.ui.hold,watch:w.hands.more.watch,
      pending:w.game.pending,hand:g.handNumber,pot:g.potDollars,player:g.seats.You.dollars,
      over:w.game.over,nightOver:g.nightOver,reason:g.nightEndReason,nights:w.talk.memory.nightsPlayed,
      fan:w.room.fan.on,neon:w.room.neon.on,...extra};
  };
  function put(left,right){
    e.setHead(outOfRoom(seat,head));
    for(const [side,a] of Object.entries({left,right})){
      const pad=emulatedController({wrist:{p:a.p,q:a.q},pinch:a.pinch,curl:a.curl});
      e.setController(side,setForGrip(outOfRoom(seat,pad.grip),offsets[side]),pad.trigger,pad.squeeze);
    }
    e.pump(1);
  }
  const tick=()=>{
    const prev=w.tick;
    w=v.step(1);
    if(w.tick!==prev+1||w.hands.autoplay||w.game.view.totalDollars!==800)throw Error("invalid tick");
    if(w.hands.presses.length)console.log("BOUNDARY "+JSON.stringify(report("press",{presses:w.hands.presses})));
  };
  const many=n=>{for(let k=0;k<n;k++)tick()};
  const watch=(item,off,n)=>{
    const left=watchPose(c,head.p);
    const right=pressPose(c,item==="watch"&&off===0?watchWrist(w,c):left,item,off);
    const tip=curl=>handPoints("right",right,0,curl).tips[1];
    right.p=add(right.p,sub(tip(CURLS.point),tip([.3,.25,.3,.3,.3])));
    right.curl=CURLS.open;
    put(left,right);many(n);
  };
  return label=>{
    const first=w.tick;
    if(label==="placed"||label==="fresh"){
      put(restPose("left",c),restPose("right",c));many(4);
      e.pump(1);
    }else if(label==="ante"){
      for(let k=0;k<9000&&!(w.game.pending?.actor==="You"&&w.game.pending.what==="ante");k++)tick();
      if(w.game.pending?.actor!=="You"||w.game.pending.what!=="ante"||w.game.view.handNumber!==1)throw Error("first ante");
    }else if(label==="hold"){
      watch("watch",.075,8);watch("watch",0,4);watch("watch",.075,36);
      watch("leave",.04,6);watch("leave",0,45);
      if(w.ui.hold?.item!=="leave"||w.game.view.nightOver)throw Error("missing wrist hold");
    }else if(label==="leave"){
      for(let k=0;k<40&&!w.game.view.nightOver;k++)tick();
      if(!w.game.view.nightOver)throw Error("did not leave");
      e.pump(1);
    }else if(label==="farewell"){
      // Draw each new spoken row at its game boundary; keep tick and audio time separate.
      for(let k=0;k<3000&&!w.game.over;k++){
        const n=w.sound.events.length;tick();
        if(w.sound.events.slice(n).some(r=>r.kind==="line"))break;
      }
      if(!w.game.over)e.pump(1);
    }
    const rows=w.sound.events.slice(i).filter(r=>r.loop||r.kind==="line"||r.kind==="music"||r.id.includes("watch"))
      .map(({tick,id,action,key,loop,at,offsetTicks,rate})=>({tick,id,action,key,loop,at,offsetTicks,rate}));
    i=w.sound.events.length;
    return report(label,{first,rows});
  };
}
