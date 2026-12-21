// Adapted from B15245 payout.test.ts (ffe3e1a), not its shot or route after the draw.
// One live, simulated two-controller night. Only poses, triggers and squeezes
// reach the game. No keyboard, named target/hold, injected move or renderer.
import { Vector3 } from "three";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { gestureAt, handFree } from "../../src/scenes/men/gesture";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import assert from "node:assert/strict";
import { it, expect } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, dist, dot, lerp3, norm, qAxis, qConj, qMul, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { scriptFor } from "../../src/hands/player-script";
import { shoulderOf } from "../../src/hands/sleeve";
import { HAND } from "../../src/hands/skeleton";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { alreadyAnswered } from "../../src/scenes/men/physicals";
import { cardsOf } from "../../src/scenes/table/cards";
import { eyesOf } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { getHouseCardLayout } from "../../src/shop/card";
import { PRINT_OUT, printsOutOf } from "../../src/shop/printout";
import { developShare, manInLens, pictureLensOf, thingOfPrint } from "../../src/shop/printpicture";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";
import { usePieces, USES_LOOK } from "../../src/shop/uses";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

it("a paid shutter on Donnie while You owe the post-draw call: both wrists, answer and settlement", async () => {
  console.log((await readTheList()).said);
  const rig = await seatThree("rough");
  const n = startNight({ preset:"night.later", seed:1060, mode:"live", byHands:true, autoplay:false });
  const w = n.engine.world, shop = n.set.shop, first = stillInputs(0, config);
  const motion = scriptedHands(config, tablePort, n.engine.ctx.random, [], {fingersOnly:true});
  const men = ["Sal","Vince","Donnie"] as const, seats = [...men,"You"] as const;
  const hz = config.clock.tickHz, event = "use.camera.shot.donnie";
  const view = () => w.game.view!;
  const heads = () => men.map(man => ({ man, p: w.men[man].headDrawn?.p ?? eyesOf(man) }));
  const log = (what:string, row:unknown) => console.log(what, w.tick, JSON.stringify(row));
  const wrist:Record<HandSide,Pose> = {left:restPose("left",config),right:restPose("right",config)};
  let lean:Vec3 = [0,0,0], shopMode = true, framing = false, trigger = 0, squeeze = 0;
  const controller = (side:HandSide) => {
    const {p,q} = wrist[side];
    return {grip:{p:sub(p,rot(q,GRIP_TO_WRIST)),q},trigger:side==="left"?trigger:0,squeeze:side==="left"?squeeze:0};
  };
  n.setSource(controllerHands((tick,world) => {
    const a = motion.at(tick,world);
    return {
      head: shopMode || framing ? {p:add(first.head.p,lean),q:a.head.q} : a.head,
      left: shopMode || framing ? controller("left") : emulatedController(a.hands.left),
      right: shopMode ? controller("right") : emulatedController(a.hands.right),
    };
  },first));
  const game:GameEvent[] = [], contacts:string[] = [], flashes:number[] = [], replies:number[] = [];
  const strokes = new Set<number>(), paper:string[] = [], actual:string[] = [];
  let fired = -1, receipt = -1, full = -1, slide = 0, firstDark = -1, handEndShare = -1;
  const faults = new Set<string>();
  const ledger = () => ({hand:view().handNumber,step:w.game.stepNumber,stage:view().stage,
    pending:w.game.pending?.what, pot:view().potDollars, cash:seats.map(s=>view().seats[s].dollars),
    buys:w.shop.bought.length, queue:shop.engine().buying.queue.length, card:w.shop.card.dollars});
  function pieces(){
    for(const s of seats) expect(worthOf(moneyOf(w.things,s)),s).toBe(view().seats[s].stacks);
    expect(worthOf(potOf(w.things))).toBe(view().potStacks);
  }
  const k = hz / config.clock.puppetStepHz;
  let observing=false, locked=-1, last="", previous="", peak=0, paired=0, samples=0;
  const v = new Vector3();
  function observe(){
    const d=w.men.Donnie, tick=w.tick;
    if(locked>=0) assert(w.game.stepNumber===locked && view().stage==="after_draw" &&
      w.game.pending?.actor==="You" && w.game.pending.what==="turn", "player decision displaced at "+tick);
    const pose=linePoseAt(w,"Donnie",tick,k), g=gestureAt(d,tick,k);
    const occupancy=JSON.stringify({player:[w.hands.left.holds,w.hands.right.holds],
      freeLR:[handFree(d,"L"),handFree(d,"R")],cards:d.cards,carried:d.carried,action:d.action,
      busy:d.busyUntil,queue:d.queue?.length,awaits:d.awaits?.length,gesture:d.gesture?.id,
      cue:d.gesture?.cue,since:d.gesture?.since,done:d.gesture?.done,pose:pose?.id,locked});
    if(occupancy!==last){console.log("occupancy",tick,occupancy);last=occupancy;}
    rig.men.Donnie.drawAt(w,tick);
    const mm=(p:readonly number[])=>p.map(x=>Math.round(x*1000));
    const wristAt=(side:"L"|"R")=>mm(rig.bones.Donnie[side].getWorldPosition(v).toArray());
    const L=wristAt("L"),R=wristAt("R");
    const target=pose?.id==="G3.16" && d.gesture?.cue===fired ? pose : null;
    if(target?.L && target.R.share>0 && target.L.share>0) paired++;
    if(target?.L && target.R.share===1 && target.L.share===1) peak++;
    const row=JSON.stringify({L,R,id:g?.id,step:g?.step,share:g?.share,
      target:target && [target.L && mm(target.L.at),mm(target.R.at)]});
    if(row!==previous){console.log("wrists-mm",tick,row);previous=row;}
    samples++;
  }
  function step(count=1){
    for(let i=0;i<count;i++){
      const t=w.tick;
      n.engine.step(1);
      if(observing)observe();
      const raw=n.engine.lastInputs!;
      assert(!w.hands.autoplay && !raw.presses.length && !w.hands.presses.length);
      for(const h of [raw.hands.left,raw.hands.right]) assert(h.holds==null && h.sentTo==null);
      for(const p of shop.cardTouch().presses) if(!p.startsWith("shop.hover:")){
        contacts.push(p);log("contact",{t,p});
      }
      for(const e of w.game.happenings){
        game.push(e);
        if(e.kind==="move_refused") throw Error(JSON.stringify(e));
        if(["money_spent","ante_paid","move","deal_done","showdown_started","pot_ended","pot_pushed","hand_ended","thing_done"].includes(e.kind))log("game",e);
        if(e.kind==="hand_ended"){
          if(w.shop.prints.length)handEndShare=developShare(w.tick,w.shop.prints[0]);
          pieces();
        }
      }
      const deck=cardsOf(w.things);
      if(deck.length!==52 || new Set(deck.map(c=>c.id)).size!==52 ||
         new Set(deck.map(c=>c.data.rank+":"+c.data.suit)).size!==52) faults.add("deck identity");
      if(view() && seats.reduce((sum,s)=>sum+view().seats[s].dollars,view().potDollars)!==
        800-game.reduce((sum,e)=>e.kind==="money_spent"?sum+e.dollars:sum,0))faults.add("ledger at "+t);
      if(w.shop.flashTick===t)flashes.push(t);
      for(const m of w.shop.made??[])if(m.kind==="print"){paper.push(m.id);log("made",m);}
      if(fired<0)continue;
      const Donnie=w.men.Donnie, g=Donnie.gesture;
      if(receipt<0 && alreadyAnswered(Donnie,"G3.16",fired)){receipt=t;log("receipt",receipt);}
      if(g?.id==="G3.16" && g.since!=null && g.cue===fired && g.event===event && !strokes.has(g.since)){
        strokes.add(g.since);log("stroke",g);
      }
      for(const line of w.talk.started)if(line.momentId==="G3.m15"){
        log("voice",line);
        if(line.lineId==="G3.16" && line.speaker==="Donnie" && line.setOffTick===fired)replies.push(line.startTick);
      }
      const row=w.shop.prints[0];
      if(w.tick<=fired+PRINT_OUT.ticks+1){
        // Logical flash pieces only; never instantiate a scene or draw pixels.
        const level=usePieces(w,w.tick,()=>{}).flash;
        const age=(w.tick-fired)/hz;
        const ideal=age<USES_LOOK.flashSeconds?1:age<USES_LOOK.flashSeconds+USES_LOOK.flashAfterSeconds?
          .35*(1-(age-USES_LOOK.flashSeconds)/USES_LOOK.flashAfterSeconds)**2:0;
        if(Math.abs(level-ideal)>1e-8)faults.add("flash envelope");
        if(!level && firstDark<0)firstDark=w.tick;
        const out=printsOutOf(w);
        if(out.length)slide++;
        if(row && w.tick<=fired+2){
          const aim=pictureLensOf(w,row);
          if(aim){
            actual.push(manInLens(aim.lens,heads())??"none");
            const axis=rot(aim.lens.q,[0,0,-1]);
            const angles=heads().map(h=>[h.man,Math.acos(Math.min(1,dot(axis,norm(sub(h.p,aim.lens.p)))))*180/Math.PI]);
            log("picture",{intended:"Donnie",angles,actual:actual.at(-1),row,out,aim});
          }
        }
      }
      if(row && w.tick>=fired+2){
        const page=thingOfPrint(w,row);
        if(!page || page.id!==paper[0])faults.add("print identity");
        if(developShare(w.tick,row)===1 && full<0){full=w.tick;log("developed",{id:page?.id,where:page?.where});}
      }
    }
  }
  function until(fn:()=>boolean,limit=3600){
    const end=w.tick+limit;
    while(!fn() && w.tick<end && !w.game.over)step();
    assert(fn(),String(fn));
  }
  function move(side:HandSide,to:Pose,ticks:number,body=lean){
    const from=wrist[side], start=lean;
    for(let i=1;i<=ticks;i++){
      lean=lerp3(start,body,i/ticks);
      wrist[side]={p:lerp3(from.p,to.p,i/ticks),q:qSlerp(from.q,to.q,i/ticks)};
      step();
    }
  }
  const laid:string[]=[];
  function poker(){
    const p=w.game.pending!, prev=w.game.stepNumber;
    assert.equal(p.actor,"You");
    // scriptFor only supplies hand paths; emulatedController drops all intent metadata.
    const paths=scriptFor(config,tablePort,w,p.what==="draw"?{do:"knock"}:p.what==="show"?{do:"show"}:
      {do:"push_stacks",stacks:p.what==="ante"?1:view().toCallStacks},w.hands.right.holds==="fan.You",laid);
    assert(paths);
    log("poker",{p,paths});
    motion.add(paths);
    until(()=>motion.idle() && w.game.stepNumber!==prev,1500);
    assert.deepEqual(motion.skipped,[]);
  }
  try{
    until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="ante");
    move("right",wrist.right,30,[0,0,-.26]);
    // Physical menu approach from print-rotation/controllers, before any wager.
    for(const key of ["open","Fun and games","camera","buy","back"]){
      const face=cardPoseOfWorld(w)!,state=cardStateOfWorld(w);
      const uv=key==="open"?[.5,.5,.5,.5]:getHouseCardLayout(state).regions.find(r=>r.id===key||r.kind===key)!.uv;
      const point=cardPointOfUv(face,(uv[0]+uv[2])/2,(uv[1]+uv[3])/2);
      const q=qMul(qAxis([0,0,1],.63),qAxis([1,0,0],-.70));
      const tip=indexTipOf("right",{q,p:[0,0,0]},0,[.3,.25,.3,.3,.3]);
      const at=(y:number)=>({p:sub(add(point,rot(face.q,[0,HAND.tipRadius+y,0])),tip),q});
      move("right",at(.055),Math.max(10,Math.ceil(dist(wrist.right.p,at(.055).p)/.02)));
      move("right",at(.0002),8);
      assert(fingerOnCard(w,"right",face,state).touching,key);
      move("right",at(.055),8);
    }
    move("right",restPose("right",config),40,[0,0,0]);
    const camera=()=>w.things.list.find(t=>t.kind==="camera" && t.id===w.shop.bought[0]?.uid);
    until(()=>!!camera()?.asleep);
    assert.deepEqual(contacts,["shop.card.pick","shop.category:Fun and games","shop.tile:camera","shop.buy","shop.back"]);
    log("served",{camera:camera()!.id,at:camera()!.p,ledger:ledger()});
    assert.equal(view().seats.You.dollars,160);
    shopMode=false;
    poker();
    until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="turn");
    assert.equal(view().stage,"before_draw"); step(35); poker();
    until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="draw");
    step(35); poker();
    until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="turn");
    assert.equal(view().stage,"after_draw");
    assert(view().toCallStacks>0);
    locked=w.game.stepNumber;
    log("decision", {ledger:ledger(),pending:w.game.pending,toCall:view().toCallStacks});
    observing=true;
    step(35);
    framing=true;
    const uid=camera()!.id;
    const grab=graspPose("left",config,tablePort.shape(w,uid)!);
    const reach=sub(grab.p,shoulderOf("left"));
    const body=scale(norm(reach),Math.max(0,Math.hypot(...reach)-.48));
    move("left",{p:add(grab.p,[0,.10,0]),q:grab.q},40,body);
    move("left",grab,20);
    squeeze=1;step(30);
    log("grip",{uid,actual:w.hands.left.holds,location:camera()?.p});
    assert.equal(w.hands.left.holds,uid);
    move("left",{p:add(grab.p,[0,.16,0]),q:grab.q},20);
    const offset=w.hands.more.left.thingInHand!;
    function aim():Pose{
      const place:Vec3=[-.16,1.10,.47];
      const d=norm(sub(heads()[2].p,place));
      const q=qMul(qMul(qAxis([0,1,0],Math.atan2(d[0],d[2])),qAxis([1,0,0],-Math.asin(d[1]))),qConj(offset.q));
      return {p:sub(place,rot(q,offset.p)),q};
    }
    move("left",aim(),60,[0,0,-.1]);
    move("left",aim(),12);
    const before=ledger();
    assert.equal(before.pending,"turn");
    fired=w.tick;
    trigger=1;step();trigger=0;
    log("shot",{fired,before,after:ledger(),row:w.shop.prints,heard:shop.heardByHands().filter(e=>e.what==="camera.snap")});
    expect.soft(ledger()).toEqual(before);
    expect.soft(printsOutOf(w)).toMatchObject([{from:uid,id:paper[0],since:fired,outTick:fired+PRINT_OUT.ticks,lens:{hand:"left"}}]);
    step(PRINT_OUT.ticks+1);
    // Open clear of the cards at the left edge, then bring the empty hand home.
    move("left",{p:[-.39,.92,.36],q:wrist.left.q},36);
    squeeze=0;step(10);
    move("left",restPose("left",config),35,[0,0,0]);
    framing=false;
    // Leave a real-time window for the two-hand response before calling.
    step(5*hz);
    log("still pending",{ledger:ledger(),decision:w.game.pending,peak,paired,receipt});
    assert.deepEqual(ledger(),before);
    locked=-1;
    poker();
    until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="show",6500);
    step(35); poker();
    until(()=>game.some(e=>e.kind==="hand_ended"),6500);
    pieces();
    const path=game.filter(e=>["deal_done","pot_ended","pot_pushed","hand_ended"].includes(e.kind));
    expect(path.map(e=>e.kind)).toEqual(["deal_done","pot_ended","pot_pushed","hand_ended"]);
    const pot=game.find(e=>e.kind==="pot_ended")!, end=game.find(e=>e.kind==="hand_ended")!;
    expect(pot.endedBy).toBe("showdown");
    expect(game.find(e=>e.kind==="pot_pushed")!.to).toEqual(pot.winners);
    assert(fired<path[1].tick && path[2].tick<end.tick);
    for(const s of seats){
      expect(end.dollarsAfter[s]).toBe(200-(s==="You"?40:0)+((pot.shares[s]??0)-pot.putInStacks[s])*config.game.stackValue);

    }
    expect(game.filter(e=>e.kind==="money_spent")).toMatchObject([{what:"camera",dollars:40,to:"house"}]);
    expect(shop.dispatchedEvents().filter(e=>e.event.startsWith("use.camera.shot."))).toMatchObject([
      {event,man:"Donnie",moment:"G3.m15",raisedTick:fired,dispatchedTick:fired,givenTick:fired+1}]);
    expect(game.filter(e=>e.kind==="thing_done" && e.name===event)).toMatchObject([{happenedTick:fired,tick:fired+1}]);
    expect(flashes).toEqual([fired]);
    expect(actual).toEqual(["Donnie","Donnie"]);
    expect(firstDark).toBe(fired+Math.ceil(hz*(USES_LOOK.flashSeconds+USES_LOOK.flashAfterSeconds)));
    expect(paper).toHaveLength(1);
    expect(slide).toBe(PRINT_OUT.ticks);
    expect(w.shop.prints).toMatchObject([{tick:fired,subject:"Donnie",developedAt:fired+config.shop.printDevelopSeconds*hz}]);
    expect(full).toBe(w.shop.prints[0].developedAt);
    expect(receipt).toBeGreaterThan(fired);
    expect(replies).toHaveLength(1);
    // A receipt does not guarantee a free pair of hands. Report a preemption separately.
    expect(strokes.size).toBeLessThanOrEqual(1);
    expect([...faults]).toEqual([]);
  }finally{
    rig.leave();
    log("stop",{samples,paired,peak,ledger:view()&&ledger(),skipped:motion.skipped,holds:[w.hands.left.holds,w.hands.right.holds],
      contacts,flashes,firstDark,paper,slide,full,handEndShare,actual,receipt,strokes:[...strokes],replies,
      shots:shop.dispatchedEvents().filter(e=>e.event.startsWith("use.camera.")),faults:[...faults].slice(0,8)});
  }
},75_000);
