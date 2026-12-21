// B15703: the pad that took a stack never opens during the overlap.
// Synthetic WebXR callbacks, actual session selection, live clock and table.
// No assigned holds, moves, controller identity tags in Inputs or world edits.
import assert from "node:assert/strict";
import type { WebGLRenderer } from "three";
import { afterEach, beforeAll, it, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose } from "../../src/core/world";
import { lerp3, qSlerp } from "../../src/hands/math";
import { carryPose, CURLS, graspPose, restPose, type HandPose } from "../../src/hands/poses";
import { JOINT, jointPlace, jointsOf, jointTurn } from "../../src/hands/skeleton";
import { isClosed } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf } from "../../src/scenes/table/cards";
import { isPastLineOf, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });
afterEach(() => { vi.unstubAllGlobals(); });

const pose = ({ p: [x,y,z], q }: Pose) => ({
  transform: { position: { x,y,z }, orientation: { x:q[0], y:q[1], z:q[2], w:q[3] } },
});
const open = (h: HandPose): HandPose => ({ ...h, pinch: 0, curl: CURLS.open });
const pad = (handedness: HandSide, id: string) => ({
  handedness, gripSpace: { id }, gamepad: { buttons: [{value:0}, {value:0}] },
});
type Pad = ReturnType<typeof pad>;
const rightPalm = { handedness:"right", hand:{ get:(name:string) => name } };
type Source = Pad | typeof rightPalm;
const put = (p: Pad, h: HandPose) => {
  const c = emulatedController({wrist:h, pinch:h.pinch, curl:h.curl});
  p.gamepad.buttons[0].value = c.trigger;
  p.gamepad.buttons[1].value = c.squeeze;
  return c.grip;
};

for (const route of ["deliberate", "removed", "mixed", "overlap"] as const)
it(route + ": a second left pad cannot release the first pad's ante", async () => {
  const n = startNight({ preset:"night.later", seed:2, mode:"live", byHands:true, autoplay:false });
  const w = n.engine.world, rest = stillInputs(0, config);
  const A = pad("left","A"), B = pad("left","B"), R = pad("right","R");
  const sources: Source[] = [A,R];
  const session = Object.assign(new EventTarget(), { visibilityState:"visible", inputSources:sources });
  const changes: unknown[] = [], notes: unknown[] = [];
  const name = (s: Source) => "gripSpace" in s ? s.gripSpace.id : "right joints";
  const change = (removed: Source[], added: Source[]) => {
    session.inputSources = session.inputSources.filter(s => !removed.includes(s)).concat(added);
    changes.push({ tick:w.tick, removed:removed.map(name), added:added.map(name) });
    session.dispatchEvent(Object.assign(new Event("inputsourceschange"), { session, removed, added }));
  };
  let space: unknown = { getOffsetReferenceSpace: () => new EventTarget() }, current: unknown;
  const renderer = { xr: {
    enabled:false, isPresenting:true, setSession:async () => {}, setReferenceSpaceType() {},
    getReferenceSpace:() => space, setReferenceSpace:(s:unknown) => { space=s; }, getFrame:() => current,
  } } as unknown as WebGLRenderer;
  vi.stubGlobal("XRRigidTransform", class {});
  const xr = await startHeadsetSession({ xr:{ requestSession:async () => session }, renderer, config,
    onEnd() { throw Error("session ended"); } });
  const reader = headsetSource(() => xr.latest(), rest);
  n.setSource(sessionInputs(reader, () => xr.latest()));
  const idle = open(restPose("right",config));
  const joints = jointsOf("right",idle,0,idle.curl);
  const rightGrip = put(R,idle);
  let a = open(restPose("left",config)), b = a, visibleB = false;
  let reads: string[] = [];
  const frame = () => {
    const gripA = put(A,a), gripB = put(B,b);
    reads = [];
    current = {
      session, getViewerPose:() => ({...pose(rest.head), views:[]}),
      getJointPose:(key:keyof typeof JOINT) => pose({p:jointPlace(joints,JOINT[key]),q:jointTurn(joints,JOINT[key])}),
      getPose:(s:Pad["gripSpace"]) => {
        if (s === B.gripSpace && !visibleB) return null;
        reads.push(s.id);
        return pose(s === R.gripSpace ? rightGrip : s === A.gripSpace ? gripA : gripB);
      },
    };
    return xr.frame(current);
  };
  assert.equal(frame(),false); // establish local floor
  const ms = 1000/config.clock.tickHz, commit = Math.round(config.game.commitSeconds*config.clock.tickHz);
  assert.deepEqual([commit, config.game.stackValue, config.game.anteStacks], [72,10,1]);
  const lost:number[] = [], paid:number[][] = [], moves:[number,string][] = [], refused:number[] = [];
  let id = "", split = -1, released = -1, freed = -1, regrab = -1, firstRead = -1;
  const step = (count = 1) => {
    for (let i=0; i<count; i++) {
      const t=w.tick;
      assert(frame());
      assert.equal(n.engine.follow(ms),1);
      xr.drawn();
      current = null;
      const sample=n.engine.lastInputs!, h=sample.hands.left;
      assert.equal(sample.tick,t);
      assert(!sample.xrViewerGap && sample.xrHandoverAt===undefined && !sample.presses.length);
      assert(!w.hands.autoplay && !w.hands.presses.length && !w.game.over);
      assert(xr.latest()!.left.grip && xr.latest()!.right.grip && reader.kinds().left==="controller");
      assert(h.holds===undefined && h.sentTo===undefined && !h.joints);
      assert(sample.hands.right.tracked && w.hands.right.tracked && w.hands.right.holds===null);
      const mixed=session.inputSources.includes(rightPalm);
      assert.equal(reader.kinds().right,mixed ? "tracked":"controller");
      assert.equal(sample.hands.right.joints?.length ?? 0,mixed ? 175:0);
      if (!w.hands.left.tracked) lost.push(t);
      if (split>=0) {
        if (w.hands.left.holds!==id && freed<0) freed=t;
        if (w.hands.left.holds!==null && freed>=0 && regrab<0) regrab=t;
      }
      if (firstRead<0 && w.hands.reading.some(r=>r.input.do==="push_stacks")) firstRead=t;
      for(const m of w.hands.moves) if(m.do!=="thing") moves.push([t,m.do]);
      for(const e of w.game.happenings) {
        if(e.kind==="ante_paid" && e.seat==="You") paid.push([t,e.stacks,e.dollars]);
        if(e.kind==="move_refused") refused.push(t);
      }
      const v=w.game.view!;
      assert.equal(v.totalDollars,800);
      assert.equal(v.order.reduce((sum,s)=>sum+v.seats[s].dollars,v.potDollars),800);
      assert.equal(v.order.reduce((sum,s)=>sum+worthOf(moneyOf(w.things,s)),worthOf(potOf(w.things)))*10,800);
      const cards=cardsOf(w.things);
      assert.equal(cards.length,52);
      assert.equal(new Set(cards.map(c=>c.id)).size,52);
    }
  };
  const travel = (to:HandPose,count:number) => {
    const from=a;
    for(let i=1;i<=count;i++){
      a={...to,p:lerp3(from.p,to.p,i/count),q:qSlerp(from.q,to.q,i/count)};
      step();
    }
  };
  try {
    while (w.tick<2400 && w.game.pending?.actor!=="You") step();
    assert.deepEqual(w.game.pending,{actor:"You",what:"ante"});
    const cash=w.game.view!.seats.You.dollars;
    assert.equal(cash,200);
    id=tablePort.playerMoney(w).filter(t=>t.units===1).sort((x,y)=>y.p[1]-x.p[1])[0]!.id;
    const stack=w.things.list.find(t=>t.id===id)!;
    assert.equal(stack.owner,"You");
    assert.equal(stack.kind,"stack");
    const shape=tablePort.shape(w,id)!;
    const from=graspPose("left",config,shape), to=carryPose("left",config,shape,[0,.854,.04]);
    const across=()=>isPastLineOf("You",[stack.p[0],stack.p[2]]);
    const owned=()=>w.hands.left.holds===id && stack.heldBy==="left" && stack.where==="hand";
    const note=(label:string)=>{
      const raw=xr.latest()!.left;
      notes.push({label,tick:w.tick-1,sources:session.inputSources.map(name),reads,
        A:A.gamepad.buttons.map(p=>p.value), B:B.gamepad.buttons.map(p=>p.value),
        raw:[raw.trigger,raw.squeeze],gap:xr.latest()!.handGapSerial,kinds:reader.kinds(),
        sampled:n.engine.lastInputs!.hands.left.tracked,effective:w.hands.left.tracked,
        holds:w.hands.left.holds,heldBy:stack.heldBy,where:stack.where,p:[...stack.p],
        across:across(),cash:w.game.view!.seats.You.dollars,pending:w.game.pending});
    };
    const pickup=(label:string)=>{
      note(label);
      notes.push({target:id,held:w.hands.left.holds,pile:moneyOf(w.things,"You")
        .map(t=>[t.id,...t.p,t.asleep,t.where,t.heldBy])});
    };
    pickup("quiescent");
    a=from; step(16);
    pickup("before close");
    a={...from,pinch:to.pinch,curl:to.curl}; step(18);
    pickup("take");
    assert(owned());
    travel(to,36); step(16);
    assert(owned() && across() && isClosed(n.engine.lastInputs!.hands.left));
    assert.deepEqual([lost,paid,moves,firstRead],[[],[],[],-1]);
    note("armed");
    split=w.tick;
    b=open(to);
    if(route==="overlap"){
      // A remains squeezed. B has its own gripSpace and valid open pose
      // over the same spot. Do not remove A until both have been sampled.
      visibleB=true;
      change([], [B]); step();
      assert(reads.includes("A") && reads.includes("B"));
      assert(A.gamepad.buttons[0].value>.7 || A.gamepad.buttons[1].value>.7);
      assert.deepEqual(B.gamepad.buttons.map(p=>p.value),[0,0]);
      note("two usable left pads");
      change([A], []); step();
      assert.deepEqual([xr.latest()!.left.trigger,xr.latest()!.left.squeeze],[0,0]);
      note("B alone");
    } else if(route==="removed"){
      // The selected source is removed before a replacement is sampled.
      b=to; visibleB=true;
      change([A],[B]); step();
      note("closed replacement");
      step(15);
      b=open(to);
    } else {
      if(route==="mixed"){
        // A remains selected. Add an unposed left pad and real right-hand
        // joints over R, then go back to R. Neither hand should break.
        change([], [B,rightPalm]); step(8);
        note("mixed");
        assert(owned() && !reads.includes("B") && isClosed(n.engine.lastInputs!.hands.left));
        change([B,rightPalm], []); step(8);
        assert(owned() && isClosed(n.engine.lastInputs!.hands.left));
      }
      released=w.tick;
      a=open(to);
    }
    step(); note("open");
    step(210); note("settled");
    assert.deepEqual(refused,[]);
    assert.equal(regrab,-1);
    if(released>=0){
      assert.deepEqual([lost,freed],[[],released]);
      assert(firstRead>=released && paid.length===1);
      assert.deepEqual(paid,[[firstRead+commit,1,10]]);
      assert.deepEqual(moves,[[firstRead+commit,"push_stacks"]]);
      assert.equal(w.game.view!.seats.You.dollars,cash-10);
    } else {
      assert(isClosed({pinch:a.pinch,curl:a.curl}));
      assert.deepEqual([moves,paid,firstRead,w.game.view!.seats.You.dollars],[[],[],-1,cash]);
      assert.deepEqual(w.game.pending,{actor:"You",what:"ante"});
      assert.deepEqual([stack.where,stack.asleep,stack.heldBy,across()],["table",true,null,false]);
      assert(freed>=split && freed<=split+1);
      if(route==="removed") assert.deepEqual(lost,[split]);
    }
  } finally {
    console.log("B15703",JSON.stringify({route,id,split,released,freed,regrab,lost,firstRead,moves,paid,refused,changes,notes}));
  }
},60_000);
