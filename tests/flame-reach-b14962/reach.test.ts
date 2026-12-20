// B14962: one live simulation, not hardware, audio playback, a picture or a judged clip.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { expect, it, onTestFinished } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { ScriptRow } from "../../src/core/inputs";
import type { HandSide, Pose, SpokenLine, Vec3, World } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, cross, dist, dot, lerp3, norm, qMul, qNorm, qSlerp, scale, smooth, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { leanFor, REACH, shoulderPull } from "../../src/hands/reach";
import { jointsOf, qFacing } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { FLAME_REACH_M } from "../../src/shop/hears";
import { nozzleOf, streamRead } from "../../src/shop/stream";
import { flameAtOf, usePieces } from "../../src/shop/uses";
import { readTheList } from "../../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "../shop.collection-helper";

it("560 mm limit: right-hand finger-paid spray through a held lighter into free air, replies, two releases and a physical ante", async () => {
  await readTheList(); // local manifest only
  const prior = REACH.on;
  onTestFinished(() => { REACH.on=prior; });
  REACH.on=true; // same opt-in as handsReach=1, no change to reach numbers or the grip reader
  const armM=SLEEVE.upperArmM+SLEEVE.forearmM;
  expect(armM).toBe(.56);
  const options = { preset:"night.later", seed:1987, mode:"live", byHands:true, autoplay:false } as const;
  const n = startNight(options);
  const { engine } = n, w = engine.world, shop = n.set.shop;
  const planner = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly:true });
  const sides = ["left","right"] as const;
  const poses: Partial<Record<HandSide,Pose>> = {};
  const home: Vec3 = [0,config.seat.eyeHeightM,config.seat.tableDiameterM/2+.3];
  const far=(v:Vec3)=>Math.hypot(...v);
  const limitLean=(v:Vec3)=>far(v)>REACH.leanMostM ? scale(v,REACH.leanMostM/far(v)) : v;
  const longest=(v:Vec3[])=>v.reduce((a,b)=>far(a)>=far(b)?a:b);
  let lean:Vec3=[0,0,0];
  n.setSource({name:planner.name, at(t,world) {
    const input = planner.at(t,world);
    for (const side of sides) {
      const pose = poses[side];
      if (!pose) continue;
      const h = input.hands[side];
      h.wrist = pose;
      h.joints = jointsOf(side,pose,h.pinch,h.curl);
    }
    // The planner knows the pickup and put-down poses, not our carried wrists.
    // Follow its own reach rule on the final two inputs, keeping the previous
    // physical wrists in reach during lag. Never clip a wrist or move a prop.
    const want=longest(sides.map(s=>leanFor(shoulderOf(s),input.hands[s].wrist.p)));
    lean=lerp3(lean,limitLean(want),REACH.headFollow);
    for(let pass=0;pass<4;pass++){
      const pulls=sides.flatMap(s=>{
        const at=add(shoulderOf(s),lean);
        return [shoulderPull(at,input.hands[s].wrist.p),
          t>0 ? shoulderPull(at,world.hands[s].wrist.p) : [0,0,0] as Vec3];
      });
      lean=limitLean(add(lean,longest(pulls)));
    }
    const p=add(home,lean);
    // Look at the hand work on the approach, returning to ordinary gaze on withdrawal.
    const focus=poses.left && poses.right ? qFacing(norm(sub([0,1.105,.49],p)),[0,-1,.0001]) : input.head.q;
    input.head={p,q:t>0?qSlerp(world.hands.head.q,focus,.25):focus};
    return input;
  }});
  const rows: ScriptRow[] = [], events: GameEvent[] = [], trace: unknown[] = [];
  const taps: string[] = [], times: Record<string,number> = {};
  const lines = new Map<string,SpokenLine & {first:number; last:number; gone?:number}>();
  const held: Record<HandSide,string|null> = {left:null,right:null};
  const metric=()=>({maxM:0,at:-1,over:0,count:0});
  const arms = { armM, maxLeanM:REACH.leanMostM, lean:0, requestedLean:0,
    left:{requested:metric(),actual:metric()},right:{requested:metric(),actual:metric()} };
  const reach:number[][]=[];
  let receipt: World["things"]["owedTaken"], uid = "", shots = 0, maxFire = 0;
  let guard = false, paid = 0, done = false;
  const slide: [number,string,Vec3][] = [];
  const tool = () => ({kind:"hairspray",...w.hands.more.right.thing!});
  const byId = (id:string) => w.things.list.find(t=>t.id===id)!;
  const due = () => w.game.pending?.actor==="You" && w.game.pending.what==="ante";
  const cash = () => w.game.view!.seats.You.dollars;
  const agree = () => {
    expect(worthOf(potOf(w.things))).toBe(w.game.view!.potStacks);
    for (const s of ["Sal","Vince","Donnie","You"] as const)
      expect(worthOf(moneyOf(w.things,s))).toBe(w.game.view!.seats[s].stacks);
  };
  const aim = () => {
    const nozzle = nozzleOf(tool())!, wick = flameAtOf(w)!;
    const core: Vec3[] = [];
    usePieces(w,w.tick,(name,x,y,z)=>{if(name==="shop.lighter.flame.inner") core.push([x,y,z]);});
    const offset = sub(core[0],nozzle.from), along = dot(nozzle.along,offset);
    return {tick:w.tick,nozzle,wick,core:core[0],along,off:dist(offset,scale(nozzle.along,along)),
      gap:dist(tool().p,w.hands.more.left.thing!.p),wrists:dist(w.hands.left.wrist.p,w.hands.right.wrist.p),
      heads:streamRead(w,tool()),hands:sides.map(s=>[s,w.hands[s].holds,w.hands[s].gripBlend,w.hands[s].wrist])};
  };
  let trigger: ReturnType<typeof aim> | undefined;
  const step = () => {
    const tick=w.tick;
    engine.step(1);
    const input=engine.lastInputs!;
    if (input.presses.length || input.tick!==rows.length || w.hands.autoplay || w.tick!==tick+1) throw Error("non-pose input");
    rows.push(structuredClone({tick,head:input.head,left:input.hands.left,right:input.hands.right}));
    const sample=[tick,dist(input.head.p,home),dist(w.hands.head.p,home)];
    for (const side of sides) {
      const i=input.hands[side], h=w.hands[side];
      if (!i.tracked || !h.tracked || i.holds!==undefined || i.sentTo!==undefined || !i.joints) throw Error("not fingers only "+side+" "+tick);
      if (held[side]!==h.holds) {
        held[side]=h.holds;
        trace.push([tick,"hold",side,h.holds,h.wrist.p]);
      }
      const d=dist(h.wrist.p,add(shoulderOf(side),sub(w.hands.head.p,home)));
      const requested=dist(i.wrist.p,add(shoulderOf(side),sub(input.head.p,home)));
      sample.push(requested,d);
      for(const [m,value] of [[arms[side].requested,requested],[arms[side].actual,d]] as const){
        m.count++;
        if(value>m.maxM){m.maxM=value;m.at=tick;}
        if(!Number.isFinite(value)||value>armM)m.over++;
      }
      arms.lean=Math.max(arms.lean,dist(w.hands.head.p,home));
      arms.requestedLean=Math.max(arms.requestedLean,dist(input.head.p,home));
    }
    reach.push(sample);
    const touch=shop.cardTouch();
    for(const press of touch.presses.filter(p=>!p.startsWith("shop.hover:"))) {
      const tip=touch.fingers.find(f=>f.touching);
      trace.push([tick,"touch",press,tip?.side,tip?.hit.press,tip?.gapM]);
      taps.push(press);
      expect(tip?.side).toBe("right");
      if (press!=="shop.card.pick") expect(tip?.hit.press).toBe(press);
    }
    for (const e of w.game.happenings) {
      events.push(e);
      if (e.kind==="move_refused") throw Error(JSON.stringify(e));
      if (e.kind==="money_spent") times.debit=tick;
      if (e.kind==="ante_paid" && e.seat==="You") { paid+=e.stacks; times.ante=tick; }
    }
    if (w.things.owedTaken?.what==="hairspray") receipt ??= structuredClone(w.things.owedTaken);
    for(const o of shop.engine().buying.queue) if(o.phase==="sliding"){
      const t=byId(o.uid);
      if(t?.data.path && t.data.bought===t.id) slide.push([w.tick,t.id,[...t.p]]);
    }
    if (w.shop.lighterLit) times.lit ??= tick;
    if (guard && !due()) throw Error("ante changed before release "+tick);
    for(const l of w.talk.started) if(l.lineId.startsWith("G4.")){
      if(lines.has(l.lineId)) throw Error("duplicate line "+l.lineId);
      lines.set(l.lineId,{...l,first:tick,last:-1});
    }
    for(const l of lines.values()) {
      const speaking=w.talk.speaking.find(s=>s.lineId===l.lineId);
      if(speaking) { l.last=tick; l.cutTick=speaking.cutTick; }
      else if(l.last>=0) l.gone ??= tick;
    }
    if(guard && uid && held.right===uid && held.left==="lighter" && w.shop.lighterLit) {
      const visibleData=usePieces(w,w.tick,()=>{});
      if (visibleData.fire>0) {
        if(!shots++) { trigger=aim(); trace.push([tick,"first fire data",trigger]); }
        times.lastFire=w.tick;
        maxFire=Math.max(maxFire,visibleData.fire);
      }
    }
  };
  const wait=(ok:()=>boolean,cap:number)=>{
    for(let i=0;i<cap&&!ok();i++) step();
    expect(ok(),"tick "+w.tick).toBe(true);
  };
  const play=(...steps:ScriptStep[])=>{
    planner.add(steps);
    wait(()=>planner.idle(),1600);
    expect(planner.skipped).toEqual([]);
  };
  const move=(side:HandSide,to:Pose,count:number)=>{
    const from=structuredClone(engine.lastInputs!.hands[side].wrist);
    for(let i=1;i<=count;i++){
      const f=smooth(i/count);
      poses[side]={p:lerp3(from.p,to.p,f),q:qSlerp(from.q,to.q,f)};
      step();
      if (held[side]!== (side==="right"?uid:"lighter")) throw Error("lost grip "+side);
    }
  };
  const tap=(target:Extract<ScriptStep,{do:"tap_card"}>["target"]):ScriptStep=>({do:"tap_card",hand:"right",target});
  const standing=()=>({tick:w.tick,held:{...held},pending:w.game.pending,cash:cash(),temper:w.shop.temper});
  try {
    expect(n.startTick).toBe(0);
    wait(due,1800);
    const bank=cash(), temper={...w.shop.temper};
    guard=true;
    trace.push(["opening",standing()]);
    play(tap("open"),tap({category:"Bad ideas"}),tap({item:"hairspray"}),tap("buy"),tap("back"));
    expect(taps).toEqual(["shop.card.pick","shop.category:Bad ideas","shop.tile:hairspray","shop.buy","shop.back"]);
    wait(()=>w.shop.bought.length===1,SERVED_BY_TICKS);
    uid=w.shop.bought[0].uid;
    times.served=w.shop.bought[0].tick;
    wait(()=>byId(uid)?.where==="table" && byId(uid).asleep,240);
    const can=byId(uid), lighter=byId("lighter");
    const at=(id:string):[number,number]=>[byId(id).p[0],byId(id).p[2]];
    const canAt=at(uid), lightAt=at("lighter");
    trace.push(["served",standing(),canAt,lightAt]);
    expect(can).toMatchObject({kind:"hairspray",data:{bought:uid}});
    expect(events.filter(e=>e.kind==="money_spent")).toMatchObject([{what:"hairspray",to:"house",dollars:20}]);
    expect(cash()).toBe(bank-20);
    expect(receipt).toMatchObject({hand:"Sal",kind:"purchase",left:0,spent:times.debit});
    expect(new Set(receipt!.things).size).toBe(20/config.game.stackValue);
    expect(receipt!.things.every(id=>byId(id).where==="away")).toBe(true);
    expect(slide[0][0]).toBeGreaterThan(receipt!.tick);
    expect(slide[0][0]).toBeLessThan(times.served);
    expect(slide.at(-1)![2]).not.toEqual(slide[0][2]);
    expect(new Set(slide.map(r=>r[1]))).toEqual(new Set([uid]));
    agree();
    play({do:"take",hand:"left",thing:"lighter"});
    expect(held.left).toBe("lighter");
    const lightHome=structuredClone(engine.lastInputs!.hands.left.wrist);
    const litPose:Pose={p:[-.205,1.065,.59],q:lightHome.q};
    move("left",litPose,54);
    play({do:"take",hand:"right",thing:uid});
    expect(held.right).toBe(uid);
    const canHome=structuredClone(engine.lastInputs!.hands.right.wrist);
    const from=nozzleOf(tool())!.along, toward=norm([-.49,.12,-.86]);
    const turn=qNorm([...cross(from,toward),1+dot(from,toward)]);
    move("right",{p:[.082,1.11,.645],q:qMul(turn,canHome.q)},60);
    play({do:"squeeze",hand:"left"});
    expect(w.shop.lighterThing).toBe("lighter");
    const jet=nozzleOf(tool())!;
    const goal=sub(add(jet.from,scale(jet.along,.070)),[0,.0126,0]);
    move("left",{p:add(litPose.p,sub(goal,flameAtOf(w)!)),q:litPose.q},54);
    trace.push(["aligned",aim()]);
    play({do:"squeeze",hand:"right"});
    for(let i=0;i<config.clock.tickHz;i++) step();
    expect(trigger).toBeDefined();
    expect(trigger!.along).toBeGreaterThan(0);
    expect(trigger!.off).toBeLessThan(.01);
    expect(trigger!.gap).toBeLessThanOrEqual(FLAME_REACH_M);
    expect(trigger!.heads.every(h=>!h.inside)).toBe(true);
    expect(trigger!.hands.map(h=>h[2])).toEqual([1,1]);
    expect(usePieces(w,w.tick,()=>{}).fire).toBe(0);
    expect(w.shop.sprayStream).toBeFalsy();
    expect(w.sound.events.filter(e=>e.id==="fire.ball" && e.action==="play")).toHaveLength(1);
    move("left",litPose,54);
    move("left",lightHome,54);
    delete poses.left;
    play({do:"put",hand:"left",at:lightAt},{do:"rest",hand:"left"});
    expect(lighter.heldBy).toBeNull();
    expect(w.shop.lighterLit).toBe(false);
    move("right",canHome,60);
    delete poses.right;
    play({do:"put",hand:"right",at:canAt},{do:"rest",hand:"right"});
    expect(can.heldBy).toBeNull();
    expect(held).toEqual({left:null,right:null});
    times.free=w.tick;
    wait(()=>!!lines.get("G4.07")?.gone,30*config.clock.tickHz);
    const fire=shop.dispatchedEvents().filter(e=>e.event.startsWith("use.hairspray."));
    expect(fire.map(e=>e.event)).toEqual(["use.hairspray.fire"]);
    const replies=[...lines.values()].filter(l=>l.momentId==="G4.m04");
    expect(replies.map(l=>[l.lineId,l.speaker])).toEqual([["G4.05","Donnie"],["G4.06","Sal"],["G4.07","Vince"]]);
    for(const l of replies){
      expect(l.cutTick).toBeNull();
      expect(l.last).toBeGreaterThan(l.first);
      expect(l.gone!).toBeGreaterThanOrEqual(l.endTick-1);
    }
    expect(w.shop.temper).toEqual(temper);
    expect(cash()).toBe(bank-20);
    agree();
    trace.push(["handback",standing()]);
    guard=false;
    times.play=w.tick;
    play(...scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
    wait(()=>w.game.pending?.actor==="You" && w.game.pending.what==="turn",5000);
    expect(paid).toBe(config.game.anteStacks);
    expect(times.ante).toBeGreaterThan(times.play);
    expect(events.filter(e=>e.kind==="money_spent")).toHaveLength(1);
    expect(shop.refusedPresses()).toEqual([]);
    expect(shop.gag()).toBeNull();
    agree();
    trace.push(["turn",standing()]);
    expect(arms.lean).toBeLessThanOrEqual(REACH.leanMostM);
    expect(arms.requestedLean).toBeLessThanOrEqual(REACH.leanMostM);
    for(const side of sides)for(const m of Object.values(arms[side])){
      expect(m.count).toBe(w.tick);
      expect(m.over).toBe(0);
      expect(m.maxM).toBeLessThanOrEqual(.56);
    }
    done=true;
  } finally {
    const json=JSON.stringify(rows);
    const summary={options,done,uid,ticks:rows.length,times,arms,trace,receipt,slide:[slide[0],slide.at(-1)],
      lines:[...lines.values()],actions:shop.heardByHands().filter(a=>a.by==="work"),dispatch:shop.dispatchedEvents(),
      events:events.filter(e=>["money_spent","ante_paid","deal_started","deal_done","move_refused"].includes(e.kind)),
      shots,maxFire,final:standing(),skipped:planner.skipped,sha256:createHash("sha256").update(json).digest("hex")};
    console.log("B14962",JSON.stringify(summary));
    if(process.env.REACH_OUT){
      writeFileSync(process.env.REACH_OUT+".reach.json.gz",gzipSync(JSON.stringify(reach)),{flag:"wx"});
      writeFileSync(process.env.REACH_OUT+".json",JSON.stringify(summary,null,2)+"\n",{flag:"wx"});
      writeFileSync(process.env.REACH_OUT+".inputs.json.gz",gzipSync(json),{flag:"wx"});
    }
  }
},120000);
