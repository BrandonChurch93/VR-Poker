// B15378 observer on unchanged B15370 — one right FAN_ID, no pinch, no throw registration or tracking loss.
// Controller adapter from B15096; the low five-card release and trace are new.
import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type Quat, type Vec3 } from "../../src/core/world";
import { add, cross, dist, dot, len, lerp3, norm, rot, sub } from "../../src/hands/math";
import { REACH } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardIdOf, cardsOf, handOf, rowCardPose } from "../../src/scenes/table/cards";
import { kindOf } from "../../src/scenes/table/kinds";
import { SEATS, TABLE, insideReach } from "../../src/scenes/table/layout";
import { FAN_ID, pastTheLine } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

it("drops the whole original five behind the right hip, retakes all five and checks", async () => {
  await readTheList();
  const night = startNight({preset:"night.later",mode:"live",seed:1987,byHands:true,autoplay:false});
  const {engine} = night, w = engine.world;
  const plan = scriptedHands(config,tablePort,createRandom(w.seed),[],{fingersOnly:true});
  const lean = leaningHead(), base = stillInputs(0,config);
  let offset: Vec3 = [0,0,0], opened = false, measuring = false;
  let arm = 0, reach = 0, speed = 0, prior: Vec3 | undefined;
  const source = headsetSource((tick,world) => {
    const a = plan.at(tick,world), right = a.hands.right;
    right.wrist.p = add(right.wrist.p,offset);
    const head = lean(a);
    if (measuring) {
      const shift = sub(head.p,base.head.p);
      reach = Math.max(reach,dist(head.p,base.head.p));
      for (const side of ["left","right"] as const)
        arm = Math.max(arm,dist(a.hands[side].wrist.p,add(shoulderOf(side),shift)));
      if (prior) speed = Math.max(speed,dist(prior,right.wrist.p)*config.clock.tickHz);
      prior = [...right.wrist.p];
    }
    const l = emulatedController(a.hands.left), r = emulatedController(right);
    if (opened) r.trigger = r.squeeze = 0;
    return {head,left:{...l,joints:null},right:{...r,joints:null}};
  },base);
  night.setSource(source);
  let observe: (()=>void) | undefined;
  const step = () => {
    engine.step(1);
    assert(!w.hands.autoplay && !w.hands.presses.length && !engine.lastInputs!.presses.length);
    assert.deepEqual(source.kinds(),{left:"controller",right:"controller"});
    observe?.();
  };
  const wait = (done:()=>boolean,n=4800) => {
    while (!done() && n-- > 0) step();
    assert(done(),JSON.stringify([w.tick,w.game.pending,plan.skipped,w.hands.left.holds,w.hands.right.holds]));
  };
  const play = (...steps: ScriptStep[]) => {
    plan.add(steps); step(); wait(()=>plan.idle()); assert.deepEqual(plan.skipped,[]);
  };
  const prompt = (what:string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  wait(()=>prompt("ante"));
  play(...scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
  wait(()=>prompt("turn"));
  const original = handOf(w.things,"You");
  const view = () => w.game.view!;
  const ids = original.map(c=>c.id);
  assert.equal(ids.length,5);
  assert.deepEqual(ids,view().seats.You.cards.map(cardIdOf));
  const ledger = () => JSON.stringify([w.game.stepNumber,w.game.pending,view().stage,
    view().totalDollars,view().potDollars,Object.values(view().seats).map(s=>s.dollars),
    view().seats.You.cards,handOf(w.things,"You").map(t=>t.id)]);
  const initial = ledger(), hz=config.clock.tickHz, limit=hz*config.shop.returnSeconds;
  const rows = original.map((c,slot)=>({
    id:c.id,slot,face:c.data.rank+":"+c.data.suit,row:rowCardPose("You",slot,false).p,
    exit:-1,release:-1,floor:-1,start:-1,home:-1,elapsed:-1,way:"",maxStep:0,
    phase:"",events:[] as unknown[], path:[] as unknown[], rear:false, margin:0,
  }));
  const previous = original.map(c=>[...c.p] as Vec3);
  const radius=Math.hypot(...kindOf("card").size)/2;
  const issues=new Map<string,unknown>(), samples:unknown[]=[];
  const note=(issue:string,detail:unknown)=>{
    if (!issues.has(issue)) issues.set(issue,[w.tick-1,detail]);
  };
  let free=false, retake=-1, checked=-1, concurrent=0, closest=Infinity;
  let pair:unknown=null;
  const report=()=>JSON.stringify({tick:w.tick,initial,current:ledger(),limit,arm,reach,speed,
    rows,concurrent,closest,pair,retake,checked,issues:[...issues],hands:[w.hands.left.holds,w.hands.right.holds]});
  const held=()=>w.hands.right.holds===FAN_ID && w.hands.right.gripBlend===1 &&
    original.every(c=>c.heldBy==="right" && c.where==="hand");
  const home=(i:number)=>{
    const c=original[i];
    return c.where==="table" && !c.heldBy && c.asleep && !c.data.path && c.data.spot==="row" &&
      c.data.faceUp===false && dist(c.p,rows[i].row)*1000<=config.hands.checks.returnToleranceMm;
  };
  const identity=()=>{
    const all=cardsOf(w.things);
    if (all.length!==52 || new Set(all.map(c=>c.id)).size!==52 ||
        new Set(all.map(c=>c.data.rank+":"+c.data.suit)).size!==52 ||
        original.some((c,i)=>!all.includes(c) || c.id!==rows[i].id || c.owner!=="You" ||
          c.data.seat!=="You" || c.data.slot!==i || c.data.rank+":"+c.data.suit!==rows[i].face ||
          cardIdOf(view().seats.You.cards[i])!==c.id)) note("identity",ledger());
  };
  // B15378 passive observer. Between samples, use the swept center-line
  // minimum and the enclosing balls (all rotations). Where those balls meet,
  // require a separating axis for the entire step, not just the endpoints.
  const basis:Vec3[]=[[1,0,0],[0,1,0],[0,0,1]];
  const size=kindOf("card").size;
  const pose=()=>original.map(c=>({p:[...c.p] as Vec3,q:[...c.q] as Quat}));
  let was=pose(), watching=false;
  const swept={ticks:0,pairs:0,balls:0,axes:0,peakStep:0,peakDegrees:0,turnSamples:0,
    minTurningClearance:Infinity, trace:[] as unknown[]};
  const angle=(a:Quat,b:Quat)=>{
    const sign=a.reduce((s,x,i)=>s+x*b[i],0)<0?-1:1;
    const chord=Math.hypot(...a.map((x,i)=>x/Math.hypot(...a)-sign*b[i]/Math.hypot(...b)));
    return 4*Math.asin(Math.min(1,chord/2));
  };
  const inspect=(t:number)=>{
    const now=pose();
    if(watching) {
      swept.ticks++;
      const axes=was.map(c=>basis.map(v=>rot(c.q,v)));
      const turns=now.map((c,i)=>angle(was[i].q,c.q));
      swept.trace.push([t,...now.map(c=>c.q)]);
      for(let i=0;i<5;i++){
        swept.peakStep=Math.max(swept.peakStep,dist(now[i].p,was[i].p));
        swept.peakDegrees=Math.max(swept.peakDegrees,turns[i]*180/Math.PI);
        for(let j=i+1;j<5;j++){
          swept.pairs++;
          const a=sub(was[i].p,was[j].p), b=sub(now[i].p,now[j].p), dv=sub(b,a);
          const f=Math.min(1,Math.max(0,-dot(a,dv)/(dot(dv,dv)||1)));
          const gap=len(lerp3(a,b,f))-2*radius;
          if(turns[i]+turns[j]>1e-6) {
            swept.turnSamples++;
            swept.minTurningClearance=Math.min(swept.minTurningClearance,gap);
          }
          if(gap>0){swept.balls++;continue;}
          const directions=[...axes[i], ...axes[j], ...axes[i].flatMap(x=>axes[j].map(y=>cross(x,y)))];
          const clear=directions.some(d=>{
            if(len(d)<1e-9)return false;
            const n=norm(d);
            const support=(k:number)=>axes[k].reduce((s,u,h)=>s+Math.abs(dot(n,u))*size[h]/2,0);
            const lo=dot(n,a),hi=dot(n,b);
            // A point on either box moves at most radius times the turn angle
            // relative to its moving center. Exact face contact is permitted.
            return Math.max(Math.min(lo,hi),Math.min(-lo,-hi)) >=
              support(i)+support(j)+radius*(turns[i]+turns[j])-1e-10;
          });
          if(clear) swept.axes++;
          else note("no swept separator",[t,i,j,was[i],was[j],now[i],now[j]]);
        }
      }
    }
    was=now;
    watching=rows.some(r=>r.start>=0) && rows.some(r=>r.home<0);
  };
  observe=()=>{
    const t=w.tick-1;
    identity();
    if(ledger()!==initial || w.hands.moves.some(m=>m.do!=="thing") || pastTheLine(w.things).cards.length ||
        w.game.happenings.some(e=>["move","move_refused","money_spent","cards_swapped"].includes(e.kind)))
      note("uncommanded play", [ledger(),w.hands.moves,w.game.happenings]);
    if(!w.hands.left.tracked || !w.hands.right.tracked || w.hands.left.holds ||
        (w.hands.right.holds && w.hands.right.holds!==FAN_ID)) note("grip",w.hands.right.holds);
    const active:number[]=[];
    for(const r of rows) {
      const i=r.slot,c=original[i],p=c.p,last=previous[i];
      const outside=Math.hypot(p[0],p[2])>TABLE.radius || !insideReach([p[0],p[2]]);
      if(r.exit<0 && outside) r.exit=t;
      if(free && r.release<0 && !c.heldBy) {
        r.release=t;
        if(p[0]<=0 || p[2]<=SEATS.You.at[1] || p[1]>=TABLE.feltY+.16) note("not low rear",[i,p]);
      }
      if(c.where==="floor" && r.floor<0) r.floor=t;
      if(r.floor>=0 && r.home<0) r.maxStep=Math.max(r.maxStep,dist(p,last));
      if(r.start<0 && r.floor>=0 && c.data.path) {
        r.start=t; r.way=String(c.data.goPts??"");
        r.margin=Math.min(...(["Vince","Sal","Donnie"] as const).map(m=>{
          const [x,z]=SEATS[m].at;
          return Math.hypot(last[0]-x,last[2]-z)-radius-config.seat.vinceStandingM*config.seat.heightsRelativeToVince[m];
        }));
        r.rear=last[0]>0 && last[2]>SEATS.You.at[1] && r.margin>0 && !!r.way;
      }
      if(r.rear && c.data.path) active.push(i);
      if(r.release>=0 && r.home<0 && home(i)){r.home=t;r.elapsed=t-r.exit;}
      if(r.home<0 && (c.where==="man" || w.things.cardThrows?.some(a=>a.id===c.id) ||
          Object.values(w.men).some(m=>m.handback?.id===c.id) ||
          w.things.happened.some(h=>h.id===c.id && h.what==="came_back"))) note("attributed return or high throw",[i,p]);
      const phase=[c.where,c.heldBy,c.data.spot,c.data.path,c.asleep].join(":");
      if(phase!==r.phase) { r.phase=phase; r.path.push([t,phase,[...p],[...c.v]]); }
      for(const h of w.things.happened) if(h.id===c.id) r.events.push([t,h.what,h.on]);
      previous[i]=[...p];
    }
    inspect(t);
    if(rows.some(r=>r.exit>=0) && retake<0) samples.push([t,...original.map(c=>[...c.p])]);
    concurrent=Math.max(concurrent,active.length);
    for(const i of active) for(const j of active) if(j>i) {
      const d=dist(original[i].p,original[j].p);
      if(d<closest){closest=d;pair=[t,i,j,[...original[i].p],[...original[j].p]];}
    }
  };
  const move=(to:Vec3,n:number)=>{
    const from=offset;
    for(let j=1;j<=n;j++){offset=lerp3(from,to,j/n);step();}
  };
  const center=(p:Vec3,n:number)=>move(add(offset,sub(p,original[2].p)),n);
  try {
    play({do:"take",hand:"right",thing:FAN_ID});
    assert(held(),"initial five");
    measuring=true;
    // Lift the flat fan clear, move across before passing the chair, then
    // lower all five and open the grip on the last rearward stroke.
    center([0,.945,.42],12);
    center([.341,.945,.507],16);
    center([.341,.912,.755],12);
    center([.341,.826,.901],9);
    center([.341,.826,1.189],8);
    assert(held(),"lost fan before opening");
    free=opened=true;
    move(add(offset,[0,0,.036]),1);
    move(add(offset,[0,.16,-.17]),16);
    move([0,0,0],35);
    measuring=false;
    for(let j=0;j<limit && !rows.every(r=>r.home>=0);j++) step();
    assert(rows.every(r=>home(r.slot)),"five home before retake");
    play({do:"drop",hand:"right"},{do:"rest",hand:"right"});
    opened=false;
    play({do:"take",hand:"right",thing:FAN_ID},{do:"look",hand:"right"});
    assert(held(),"all five retaken");
    retake=w.tick;
    observe=()=>{
      identity();
      for(const e of w.game.happenings) {
        if(e.kind==="money_spent" || e.kind==="move_refused" || e.kind==="cards_swapped") note("check side effect",e);
        if(e.kind==="move" && e.seat==="You") {
          if(e.move!=="check" || checked>=0) note("not one check",e);
          checked=w.tick-1;
        }
      }
    };
    play({do:"knock",hand:"left"},{do:"rest",hand:"left"});
    wait(()=>!prompt("turn"),900);
    assert(held());
    assert(checked>=retake && w.game.pending?.actor==="Vince");
    assert.equal(view().potDollars,40);
    assert.equal(view().seats.You.dollars,190);
    assert(rows.every(r=>r.exit>=0 && r.exit<=r.release && r.floor>=r.release &&
      r.start>=r.floor && r.home>r.start && r.elapsed<=limit),"first exits and all five returns");
    assert(concurrent>=2,"no simultaneous same-side rear routes");
    assert(arm<=REACH.stretchM+1e-6 && reach<=REACH.leanMostM+1e-6);
    assert(rows.every(r=>r.rear));
    assert(swept.pairs===10*swept.ticks && swept.pairs===swept.balls+swept.axes && swept.turnSamples>0);
    assert(swept.peakStep<=.050001 && swept.peakDegrees<=25.001);
    assert.equal(issues.size,0,"unintended change");
  } finally {
    console.log("SWEPT",JSON.stringify(swept));
    console.log("FIVE",report());
    for(let i=0;i<samples.length;i+=16) console.log("TRACK",JSON.stringify(samples.slice(i,i+16)));
  }
},75000);
