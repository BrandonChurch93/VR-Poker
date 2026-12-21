// Test-only pose planner, executed as a private Playwright evaluation closure.
// No patches to the application, page APIs or device. No direct game inputs.
import {config as c} from "../../src/core/config";
import {outOfRoom,seatEyes} from "../../src/core/headset";
import {createRandom} from "../../src/core/random";
import {scriptFor} from "../../src/hands/player-script";
import {scriptedHands} from "../../src/hands/sources/scripted";
import {tablePort as port} from "../../src/hands/table-port";
import {watchPose,pressPose,restPose,CURLS,carryPose} from "../../src/hands/poses";
import {handPoints} from "../../src/hands/skeleton";
import {watchWrist} from "../../src/hands/watch-seat";
import {add,sub,lerp3,qSlerp} from "../../src/hands/math";
import {emulatedController,setForGrip} from "../../tools/emulator/controllers-map";
import {leaningHead} from "../lean-input";

export function visit({mode,offsets}){
  const v=window.vrPoker, e=window.vrPokerEmulator;
  const kind=mode==="controller"?"controller":"tracked";
  const xr=()=>v.headset.state();
  let w=v.step(0), seat=xr().seat, steps=0, pumps=0, checked=0, maxPot=0;
  const start=w.tick, initialFrames=xr().frames;
  const seen=[],presses=[],holds=new Set(),sides=["left","right"];
  const motion=scriptedHands(c,port,createRandom(w.seed),[],{fingersOnly:true});
  const lean=leaningHead();
  let posed={},previous="";
  const snapshot=()=>{
    const g=w.game.view;
    return {tick:w.tick,start,steps,pumps,initialFrames,checked,maxPot,xr:xr(),seated:v.seated(),seed:w.seed,
      pending:w.game.pending,hand:g?.handNumber,stage:g?.stage,pot:g?.potDollars,
      balances:g&&Object.fromEntries(g.order.map(s=>[s,g.seats[s].dollars])),total:g?.totalDollars,
      credit:g?.player.stacksPastTheLine,grips:sides.map(s=>w.hands[s].holds),held:[...holds],
      watch:w.hands.more.watch,help:w.ui.helpOpen,progress:w.ui.hold,nightOver:g?.nightOver,
      reason:g?.nightEndReason,over:w.game.over,nights:w.talk.memory.nightsPlayed};
  };
  const check=(ok,why)=>{if(!ok)throw Error(why+" "+JSON.stringify(snapshot()));};
  const log=(label,more={})=>console.log("VISIT "+JSON.stringify({label,...snapshot(),...more}));
  const put=(head,hands)=>{
    e.setHead(outOfRoom(seat,head));
    for(const s of sides){
      const a=hands[s], hand={wrist:{p:a.p,q:a.q},pinch:a.pinch,curl:a.curl};
      if(mode==="hand")e.setHand(s,{...hand,wrist:outOfRoom(seat,hand.wrist)});
      else{
        const pad=emulatedController(hand);
        e.setController(s,setForGrip(outOfRoom(seat,pad.grip),offsets[s]),pad.trigger,pad.squeeze);
      }
    }
    e.pump(1); pumps++;
  };
  const tick=()=>{
    w=v.step(1); steps++;
    const h=xr(), g=w.game.view;
    check(w.tick===start+steps && !w.hands.autoplay && h.on && h.presenting && sides.every(s=>h.hands?.[s]===kind),"clock or XR");
    const deck=w.things.list.filter(t=>t.kind==="card");
    check(deck.length===52&&new Set(deck.map(t=>t.id)).size===52&&new Set(deck.map(t=>t.data.index)).size===52
      &&deck.every(t=>t.id==="card."+t.data.index),"deck");
    const amount=g.order.reduce((sum,s)=>sum+g.seats[s].dollars,g.potDollars);
    check(amount===800 && g.totalDollars===800,"ledger "+amount);
    maxPot=Math.max(maxPot,g.potDollars);
    checked++;
    for(const s of sides){
      const grip=w.hands[s].holds;
      if(grip&&!holds.has(grip)){holds.add(grip); log("grip",{s,grip});}
    }
    for(const p of w.hands.presses){
      presses.push(p);
      log("press",{p});
      check(!p.startsWith("shortcut:")&&!p.startsWith("move:"),"shortcut");
    }
    for(const a of w.game.happenings){
      seen.push(a);
      if(["ante_paid","move","move_refused","pot_pushed","hand_ended","night_ended"].includes(a.kind))
        log("event",{a,moves:w.hands.moves,past:port.pastTheLine(w).cards.map(k=>k.id)});
    }
  };
  const prompt=what=>w.game.pending?.actor==="You"&&w.game.pending.what===what;
  const got=(k,s)=>seen.some(a=>a.kind===k&&(!s||a.seat===s));
  const idle=(label,done,cap=15000)=>{
    for(let i=0;i<cap&&!done();i++)tick();
    log(label);check(done(),label);
  };
  const move=(override={})=>{
    const a=motion.at(w.tick,w);
    for(const s of sides){
      const x=a.hands[s];
      posed[s]=override[s]??{...x.wrist,pinch:x.pinch,curl:x.curl};
    }
    const head=lean({...a,hands:Object.fromEntries(sides.map(s=>[s,{...a.hands[s],wrist:posed[s]}]))});
    put(head,posed);tick();
  };
  const play=rows=>{
    // Synchronize idle planner time before adding new movements.
    motion.at(w.tick-1,w);
    motion.add(rows);
    for(let i=0;!motion.idle()&&i<900;i++)move();
    check(motion.idle()&&!motion.skipped.length,"missed pose "+JSON.stringify(motion.skipped));
  };
  const go=(target,n)=>{
    const from=posed.right;
    for(let i=1;i<=n;i++)
      move({right:{...target,p:lerp3(from.p,target.p,i/n),q:qSlerp(from.q,target.q,i/n)}});
  };
  const head={p:seatEyes(c),q:[-.08,0,0,Math.sqrt(1-.08**2)]};
  const watch=(item,off,n)=>{
    const left=watchPose(c,head.p);
    const aim=item==="watch"&&mode==="controller"&&off===0?watchWrist(w,c):left;
    const right=pressPose(c,aim,item,off);
    if(mode==="controller"){
      // Neutral trigger and squeeze: use the controller reader's actual index curl.
      const tip=curl=>handPoints("right",right,0,curl).tips[1];
      right.p=add(right.p,sub(tip(CURLS.point),tip([.3,.25,.3,.3,.3])));
      right.curl=CURLS.open;
    }
    put(head,{left,right});
    for(let i=0;i<n;i++)tick();
    log("watch",{item,off});
  };
  const tasks={
    seated(){
      const y=xr().head.p[1]-c.seat.tableHeightM;
      check(Math.abs(y-c.seat.eyeAboveTableM)<.001&&w.seed===1987,"seat");
      put(head,{left:restPose("left",c),right:restPose("right",c)});
      for(let i=0;i<4;i++)tick();
      log("placed",{y,target:c.seat.eyeAboveTableM});
    },
    ante(){
      idle("ante prompt",()=>prompt("ante"));
      play(scriptFor(c,port,w,{do:"push_stacks",stacks:1},false));
      idle("turn",()=>prompt("turn"));
      check(got("ante_paid","You")&&w.game.view.seats.You.dollars===190,"ante");
    },
    lift(){
      play([{do:"take",hand:"right",thing:"fan.You"},{do:"look",hand:"right"}]);
      check(w.hands.right.holds==="fan.You"&&port.playerCards(w).length===5,"fan");
      log("lift",{cards:port.playerCards(w).map(x=>x.id)});
    },
    fold(){
      const aim=[0,.855,-.007];
      go(carryPose("right",c,port.shape(w,"fan.You"),aim),70);
      for(let i=0;i<32;i++){
        const hand=posed.right,mid=port.rowOfFan(w).mid;
        move({right:{...hand,p:add(hand.p,[(aim[0]-mid[0])*.4,0,(aim[2]-mid[2])*.4])}});
      }
      for(let i=0;i<12;i++)tick();
      log("down",{mid:port.rowOfFan(w).mid,cards:port.playerCards(w).map(x=>[x.id,x.faceNormal[1]])});
      check(port.playerCards(w).every(x=>x.heldBy==="right"&&x.faceNormal[1]<0),"down");
      move({right:{...posed.right,pinch:0,curl:CURLS.open}});
      for(let i=0;i<11;i++)tick();
      go(restPose("right",c),46);
      idle("fold",()=>seen.some(x=>x.kind==="move"&&x.seat==="You"&&x.move==="fold"),500);
      check(!got("move_refused")&&w.game.view.player.stacksPastTheLine===0,"credit");
    },
    award(){
      idle("payout",()=>got("hand_ended"));
      check(got("pot_pushed")&&w.game.view.potDollars===0,"pot");
    },
    next(){
      idle("next ante",()=>prompt("ante"));
      check(w.game.view.handNumber===2&&w.game.view.player.stacksPastTheLine===0,"second hand");
      watch("watch",.075,8);
      watch("watch",0,4);
      watch("watch",.075,36);
      check(w.ui.helpOpen&&presses.filter(p=>p==="watch.help").length===1,"help");
    },
    hold(){
      watch("leave",.04,6);
      watch("leave",0,45);
      check(w.ui.hold?.item==="leave"&&!w.game.view.nightOver,"hold");
    },
    farewell(){
      idle("leave",()=>w.game.view.nightOver,40);
      check(presses.filter(p=>p==="watch.leave").length===1,"leave");
      idle("farewell",()=>w.game.over,3000);
    },
    fresh(){
      tasks.seated();
      check(!w.ui.helpOpen&&!w.ui.hold&&!w.game.over&&!w.game.view.nightOver&&w.game.view.seats.You.dollars===200
        &&w.talk.memory.nightsPlayed===1&&sides.every(s=>!w.hands[s].holds),"new night");
    },
  };
  return action=>{tasks[action]();return snapshot();};
}
