// B15516 final visit. Offline XR simulation, NOT browser IWER or physical Quest.
// AK visit 2, 326a5e353: same seed, initial deal, controller reaches and
// uncommitted call. Here the return is another XR session, NOT desktop A.
// End on the next stable price; never assume that the first call closes action.
import assert from "node:assert/strict";
import type { WebGLRenderer } from "three";
import { afterEach, beforeAll, it, vi } from "vitest";
import { sessionInputs, startHeadsetSession, type HeadsetSession } from "../../src/capture/headset";
import { startsAgain } from "../../src/capture/remember";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose } from "../../src/core/world";
import { add, lerp3, qAxis, qSlerp } from "../../src/hands/math";
import { carryPose, CURLS, graspPose, restPose, type HandPose } from "../../src/hands/poses";
import { isClosed } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { cardOfThing, cardsOf, handOf } from "../../src/scenes/table/cards";
import { isPastLineOf, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { console.log((await readTheList()).said); });
afterEach(() => { vi.unstubAllGlobals(); });

const pose = ({p:[x,y,z],q}:Pose) => ({
  transform:{position:{x,y,z},orientation:{x:q[0],y:q[1],z:q[2],w:q[3]}},
});
const pad = (handedness:HandSide) => ({
  handedness, gripSpace:{handedness}, gamepad:{buttons:[{value:0},{value:0}]},
});
const sides = ["left","right"] as const;
const seats = ["Donnie","You","Vince","Sal"] as const;
const upright:Pose = {p:[0,1.2,.9],q:qAxis([1,0,0],-.47)};
const lean:Pose = {p:[-.07,1.17,.76],q:qAxis([1,0,0],-.68)};
const up = (h:HandPose,y:number):HandPose => ({...h,p:add(h.p,[0,y,0])});
const open = (h:HandPose):HandPose => ({...h,pinch:0,curl:CURLS.open});
const commit = Math.round(config.game.commitSeconds * config.clock.tickHz);

it("ends XR with a ten across, returns closed, pays only on a fresh physical release", async () => {
  assert.deepEqual([commit,config.game.stackValue,config.game.anteStacks],[72,10,1]);
  const night = startNight({preset:"night.first",seed:5,mode:"live",byHands:true,autoplay:false});
  const {engine} = night, w = engine.world;
  assert.equal(w.tick,0);
  const view = () => w.game.view!;
  const cash = () => [...seats.map(s=>view().seats[s].dollars),view().potDollars];
  const ledger = () => JSON.stringify([w.game.stepNumber,w.game.pending,view().turnStartedTick,
    view().handNumber,view().round,view().toCallStacks,view().toCallDollars,view().player.stacksPastTheLine,
    view().seats.You.putInThisHandStacks,view().seats.You.putInThisRoundStacks,cash(),view().seats.You.cards]);
  const wrist = {left:restPose("left",config),right:restPose("right",config)};
  let head = upright, requests = 0, ended = 0, sampled = 0;
  let xr:HeadsetSession, reader:ReturnType<typeof headsetSource>;
  let frame:()=>boolean;
  const live = sessionInputs({
    get name(){return reader?.name ?? "controllers";},
    at(t,world){return reader.at(t,world);},
    observe(t,world){reader.at(t,world); sampled++;},
  },()=>xr?.latest() ?? null);
  night.setSource(live);
  vi.stubGlobal("XRRigidTransform",class {});
  async function seat() {
    const pads = {left:pad("left"),right:pad("right")};
    const device = Object.assign(new EventTarget(),{
      visibilityState:"visible",inputSources:[pads.left,pads.right],
      async end(){device.dispatchEvent(new Event("end"));},
    });
    let space:unknown = {getOffsetReferenceSpace:()=>new EventTarget()}, current:unknown;
    const renderer = {xr:{
      enabled:false,isPresenting:true,setSession:async()=>{},setReferenceSpaceType(){},
      getReferenceSpace:()=>space,setReferenceSpace:(s:unknown)=>{space=s;},getFrame:()=>current,
    }} as unknown as WebGLRenderer;
    const session = await startHeadsetSession({config,renderer,
      xr:{requestSession:async mode=>{assert.equal(mode,"immersive-vr");requests++;return device;}},
      onEnd(){
        ended++;
        live.endSession(engine.lastInputs);
      },
    });
    xr = session;
    reader = headsetSource(()=>session.latest(),engine.lastInputs ?? stillInputs(w.tick,config));
    frame = () => {
      current = {
        session:device,getViewerPose:()=>({...pose(head),views:[]}),
        getPose:(g:ReturnType<typeof pad>["gripSpace"])=>{
          const s = g.handedness, p = pads[s], h = wrist[s];
          assert.equal(g,p.gripSpace);
          const c = emulatedController({wrist:h,pinch:h.pinch,curl:h.curl});
          p.gamepad.buttons[0].value = c.trigger;
          p.gamepad.buttons[1].value = c.squeeze;
          return pose(c.grip);
        },
      };
      return session.frame(current);
    };
    assert.equal(frame(),false); // local floor placement, no game tick
    assert(session.seat());
    return session;
  }
  let split = -1, release = -1, read = -1, paid = -1, checked = 0, freeze = "";
  let verifyHand = false, waitingClosed = false, readTicks = 0, freed = -1;
  const pushes:number[] = [], antes:number[] = [], moves:string[] = [], lost:number[] = [];
  const marks:unknown[] = [], turns:unknown[] = [];
  const mark = (name:string) => marks.push([name,w.tick,w.game.pending,cash(),w.hands.right.holds]);
  const target = "stack.You.13";
  const ten = () => w.things.list.find(t=>t.id===target)!;
  const across = () => isPastLineOf("You",[ten().p[0],ten().p[2]]);
  const pulse = 1000/config.clock.tickHz;
  function tick() {
    const t = w.tick;
    assert(frame());
    assert.equal(engine.follow(pulse),1);
    xr.drawn();
    const input = engine.lastInputs!;
    assert(input.tick===t && w.tick===t+1 && !w.game.over && !w.hands.autoplay);
    assert(!input.presses.length && !w.hands.presses.length && !input.xrViewerGap && input.xrHandoverAt===undefined);
    for (const s of sides) {
      const h = input.hands[s];
      assert(h.holds===undefined && h.sentTo===undefined && !h.joints);
      assert.equal(reader.kinds()[s],"controller");
      assert.equal(h.tracked,t!==split);
      assert.equal(w.hands[s].tracked,t!==split);
    }
    if (!w.hands.right.tracked) lost.push(t);
    if (t===release) {
      const raw=xr.latest()!.right;
      assert(raw.trigger===0 && raw.squeeze<.1 && !isClosed(input.hands.right));
    }
    if (release>=0 && freed<0 && !w.hands.right.holds && !ten().heldBy) {
      assert(across() && !isClosed(input.hands.right));
      freed=t;
    }
    if (waitingClosed) {
      assert(isClosed(input.hands.right) && !w.hands.left.holds && !w.hands.right.holds && !ten().heldBy);
      assert(xr.latest()!.right.trigger>.9 && xr.latest()!.right.squeeze>.8);
    }
    const all = cardsOf(w.things), piles = seats.map(s=>moneyOf(w.things,s)), pot = potOf(w.things);
    const funds = [...piles.flat(),...pot];
    if (all.length!==52 || new Set(all.map(t=>t.id)).size!==52 ||
      all.some(c=>c.id!=="card."+c.data.index || !Number.isInteger(c.data.index) ||
        Number(c.data.index)<0 || Number(c.data.index)>=52 ||
        cardOfThing(c).rank!==c.data.rank || cardOfThing(c).suit!==c.data.suit)) throw Error("deck drift "+t);
    assert.equal(new Set(funds.map(x=>x.id)).size,funds.length);
    assert.equal(view().totalDollars,800);
    assert.equal(worthOf(funds),80);
    assert.deepEqual([...piles,pot].map(a=>worthOf(a)*10),cash());
    if (verifyHand) {
      assert.deepEqual([view().nightNumber,view().handNumber,view().round],[1,1,"before_draw"]);
      const cards = handOf(w.things,"You");
      assert.deepEqual(cards.map(cardOfThing),view().seats.You.cards);
      assert.deepEqual(cards.map(c=>c.id).sort(),["card.21","card.32","card.48","card.49","card.9"]);
    }
    for (const r of w.hands.reading) {
      assert.equal(r.input.do,"push_stacks");
      if (!verifyHand) continue;
      assert(release>=0 && freed>=release && t>=freed && paid<0 && ten().heldBy===null && across());
      if (read<0) read=t;
      assert.equal(t,read+readTicks++);
      assert.equal(r.sinceTick,read);
      assert.equal(r.commitTick,read+commit);
    }
    for (const m of w.hands.moves) if (m.do!=="thing") {
      assert.deepEqual(m,{do:"push_stacks",stacks:1});
      pushes.push(t);
      if (verifyHand) assert(read>=release && release>split && t===read+commit && paid<0);
    }
    for (const e of w.game.happenings) {
      assert(!["move_refused","money_spent","stacks_returned","cards_swapped"].includes(e.kind));
      if (e.kind==="ante_paid" && e.seat==="You") {
        assert.deepEqual([e.stacks,e.dollars],[1,10]);
        antes.push(t);
        assert.deepEqual(pushes,antes);
      }
      if (e.kind==="turn_started" && e.seat==="You")
        turns.push([e.tick,e.toCallStacks,e.raisesLeft,e.playersFirstTurnFacingABet]);
      if (e.kind!=="move") continue;
      if (e.move==="raise") assert.equal(e.raisedWhose,"Donnie");
      moves.push(e.seat+":"+e.move+":"+e.dollars);
      marks.push([t,e.seat,e.move,e.stacks,cash()]);
      if (e.seat==="You") {
        assert(release>split && read>=release && paid<0 && t===read+commit);
        assert.deepEqual([e.tick,e.move,e.stacks,e.dollars,e.stacksSlidBack],[t,"call",1,10,0]);
        assert(pot.some(x=>x.id===target));
        assert.deepEqual(cash(),[180,180,190,190,60]);
        assert.deepEqual(w.game.pending,{actor:"Vince",what:"turn"});
        assert.deepEqual([w.game.stepNumber,view().seats.You.putInThisRoundStacks,
          view().seats.You.putInThisHandStacks],[12,1,2]);
        paid=t;
      }
    }
    if (freeze) assert.equal(ledger(),freeze);
    checked++;
  }
  const steps = (n:number) => { for (let i=0;i<n;i++) tick(); };
  const until = (ok:()=>boolean,n:number) => {
    for (let i=0;i<n && !ok();i++) tick();
    assert(ok(),"deadline "+w.tick);
  };
  const prompt = (what:string) => w.game.pending?.actor==="You" && w.game.pending.what===what;
  // B15516 device.mjs:138–182. Hold each interpolated sample three ticks.
  function move(s:HandSide,to:HandPose,n:number,look=head) {
    const from = wrist[s], old = head;
    for(let i=1;i<=n;i++) {
      wrist[s]={...to,p:lerp3(from.p,to.p,i/n),q:qSlerp(from.q,to.q,i/n)};
      head={p:lerp3(old.p,look.p,i/n),q:qSlerp(old.q,look.q,i/n)};
      steps(3);
    }
  }
  function reach(s:HandSide, id:string) {
    const thing = w.things.list.find(t=>t.id===id)!;
    assert(thing.kind==="stack" && thing.owner==="You" && thing.data.spot==="pile" &&
      thing.where==="table" && !thing.heldBy && !thing.data.path && thing.asleep);
    const shape = tablePort.shape(w,id)!;
    const grasp = graspPose(s,config,shape);
    const carry = carryPose(s,config,shape,[0,config.seat.tableHeightM+.10,.095]);
    move(s,wrist[s],5,lean); move(s,up(grasp,.12),s==="left"?12:17);
    move(s,grasp,7); steps(6);
    assert(!w.hands[s].holds && !thing.heldBy && !isClosed(engine.lastInputs!.hands[s]));
    const close = {...grasp,pinch:carry.pinch,curl:carry.curl};
    move(s,close,1); steps(27);
    assert.equal(w.hands[s].holds,id);
    assert.equal(thing.heldBy,s);
    move(s,up(close,.14),7); move(s,carry,14); steps(15);
    assert.equal(thing.where,"hand");
    assert.equal(thing.heldBy,s);
    assert.equal(w.hands[s].holds,id);
    assert(isPastLineOf("You",[thing.p[0],thing.p[2]]));
    const raw = xr.latest()![s];
    assert(raw.trigger>.9 && raw.squeeze>.8 && isClosed(engine.lastInputs!.hands[s]));
    mark("held "+id);
  }
  function releaseAt(s:HandSide) {
    const opened = open(wrist[s]);
    move(s,opened,1); steps(20);
    assert(!w.hands[s].holds);
    move(s,up(opened,.08),5); move(s,restPose(s,config),13,upright);
  }
  try {
    const old = await seat();
    steps(3); until(()=>prompt("ante"),3600); steps(40);
    assert(prompt("ante") && view().seats.You.dollars===200);
    reach("left","stack.You.14"); releaseAt("left");
    until(()=>prompt("turn"),6000);
    assert.equal(antes.length,1);
    assert.deepEqual(moves,["Donnie:bet:10"]);
    assert.deepEqual([w.seed,view().nightNumber,view().handNumber,view().round,w.game.stepNumber,
      view().toCallStacks,view().toCallDollars,view().player.stacksPastTheLine,
      view().seats.You.putInThisRoundStacks,view().seats.You.putInThisHandStacks],
      [5,1,1,"before_draw",11,1,10,0,0,1]);
    assert.deepEqual(cash(),[180,190,190,190,50]);
    const firstTurn = view().turnStartedTick;
    assert.deepEqual(turns,[[firstTurn,1,2,true]]);
    assert.deepEqual(view().seats.You.cards.map(c=>String(c.rank)+c.suit),["10c","4d","7d","14c","14d"]);
    verifyHand=true;
    freeze=ledger();
    reach("right",target);
    split=w.tick;
    await old.end();
    assert(old.ended() && !old.latest() && ended===1 && w.tick===split && !startsAgain(w));
    assert.equal(ledger(),freeze);
    const fresh = await seat();
    assert(fresh!==old && requests===2 && w.tick===split);
    tick();
    assert.equal(sampled,1);
    assert(!w.hands.left.holds && !w.hands.right.holds && !ten().heldBy);
    assert(fresh.latest()!.right.trigger>.9 && fresh.latest()!.right.squeeze>.8);
    mark("session break");
    waitingClosed=true; steps(240); waitingClosed=false;
    assert.deepEqual(lost,[split]);
    assert.equal(w.tick,split+241);
    assert.deepEqual(pushes,antes);
    assert(read<0 && paid<0 && ten().where==="table" && ten().asleep && !across());
    assert(ten().owner==="You" && ten().data.spot==="pile");
    mark("still unpaid");
    move("right",open(wrist.right),1);
    move("right",restPose("right",config),13,upright);
    reach("right",target);
    assert.equal(ledger(),freeze);
    freeze="";
    release=w.tick;
    releaseAt("right");
    until(()=>paid>=0,480);
    assert.equal(readTicks,commit);
    assert.deepEqual(pushes,[antes[0],paid]);
    until(()=>prompt("turn"),paid+6001-w.tick);
    assert.equal(w.game.stepNumber,15);
    assert(w.tick-1>paid && w.tick+241<paid+6001);
    assert.equal(view().turnStartedTick,w.tick-1);
    assert.deepEqual(turns,[[firstTurn,1,2,true],[w.tick-1,1,1,false]]);
    assert.deepEqual(moves,["Donnie:bet:10","You:call:10","Vince:fold:0","Sal:raise:20","Donnie:call:10"]);
    assert.deepEqual(cash(),[170,180,190,170,90]);
    assert.deepEqual([view().toCallStacks,view().toCallDollars,view().seats.You.putInThisRoundStacks,
      view().seats.You.putInThisHandStacks,view().player.stacksPastTheLine],[1,10,1,2,0]);
    const next=w.tick;
    freeze=ledger(); steps(240);
    assert.equal(w.tick,next+240);
    assert.equal(turns.length,2);
    assert.equal(moves.length,5);
    assert.deepEqual(pushes,[antes[0],paid]);
    assert.deepEqual(lost,[split]);
    assert.equal(checked,w.tick);
    mark("new price still unpaid");
  } finally {
    console.log(JSON.stringify({requests,ended,checked,split,release,freed,read,readTicks,paid,pushes,antes,moves,turns,lost,marks,
      tick:w.tick,pending:w.game.pending,holds:sides.map(s=>w.hands[s].holds)}));
  }
},38000);
