// B15974: the browser presents two different controllers on consecutive ticks.
// The complete joint frames in between never become a live game input.
// Preserve B14997's financial checks, but observe owner identity via B15715's XR session.
import assert from "node:assert/strict";
import { afterEach, beforeAll, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetHand, headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type Pose } from "../../src/core/world";
import type { MoveMade } from "../../src/game/events";
import { scriptFor } from "../../src/hands/player-script";
import { CURLS } from "../../src/hands/poses";
import { JOINT_NAMES, jointPlace, jointTurn, jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, isPastLineOf } from "../../src/scenes/table";
import { isMoney, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

import type { WebGLRenderer } from "three";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
beforeAll(async () => { await readTheList(); });

afterEach(() => { vi.unstubAllGlobals(); });

const pose = ({p:[x,y,z],q}: Pose) => ({
  transform:{position:{x,y,z},orientation:{x:q[0],y:q[1],z:q[2],w:q[3]}},
});
const pad = (id:string, handedness = "right", value = 0) => ({
  id, handedness, gripSpace:{id}, gamepad:{buttons:[{value},{value}]},
});
const palm = (id:string, pinch:number) => ({
  id, handedness:"left", pinch, partial:false,
  hand:new Map(JOINT_NAMES.map((name,i)=>[name,{id,i}] as const)),
});
type Source = ReturnType<typeof pad> | ReturnType<typeof palm>;

it("a closed successor cannot pay with a predecessor's grip; fresh rearm pays once", async () => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const motion = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const lean = leaningHead();

  const firstInput=stillInputs(0,config);
  const R=pad("R"), A=pad("A","left"), B=pad("B","left",1), J=palm("J",1);
  const device = Object.assign(new EventTarget(),{
    visibilityState:"visible", inputSources:[R,A] as Source[],
  });
  const change = (removed:Source[], added:Source[]) => {
    device.inputSources = device.inputSources.filter(s=>!removed.includes(s)).concat(added);
    device.dispatchEvent(Object.assign(new Event("inputsourceschange"),{session:device,removed,added}));
  };
  let space:unknown = {getOffsetReferenceSpace:()=>new EventTarget()}, current:unknown;
  const renderer = {xr:{
    enabled:false, isPresenting:true, setSession:async()=>{}, setReferenceSpaceType(){},
    getReferenceSpace:()=>space, setReferenceSpace:(s:unknown)=>{space=s;}, getFrame:()=>current,
  }} as unknown as WebGLRenderer;
  vi.stubGlobal("XRRigidTransform",class {});
  const xr = await startHeadsetSession({xr:{requestSession:async()=>device},renderer,config,
    onEnd(){ throw Error("unexpected end"); }});
  const reader = headsetSource(()=>xr.latest(),firstInput);
  const live = sessionInputs(reader,()=>xr.latest());

  let force:"closed"|"open"|null=null;
  let reads=0, split=-1, losses=0;
  night.setSource({ get name(){return live.name;}, at(t,world) {
    reads++;
    const sample=live.at(t,world);
    assert(!sample.presses.length && !sample.xrViewerGap && sample.xrHandoverAt===undefined);
    assert(sample.hands.right.tracked && sample.hands.right.holds===undefined && sample.hands.left.holds===undefined);
    if (!sample.hands.left.tracked) losses++;
    return sample;
  }});
  const ms=1000/config.clock.tickHz;
  let packet=firstInput, head=firstInput.head;
  const frame=()=>{
    const h=packet.hands.left;
    const left=emulatedController({wrist:h.wrist,pinch:force==="closed"?1:force==="open"?0:h.pinch,
      curl:force==="closed"?CURLS.pinchRest:force==="open"?CURLS.open:h.curl});
    const right=emulatedController(packet.hands.right);
    for (const pad of [A,B,R]) {
      const c=pad===R?right:left;
      pad.gamepad.buttons[0].value=c.trigger;
      pad.gamepad.buttons[1].value=c.squeeze;
    }
    const js=device.inputSources.includes(J)?jointsOf("left",h.wrist,1,CURLS.pinchRest):null;
    current={session:device,getViewerPose:()=>({...pose(head),views:[]}),
      getPose:(s:typeof R.gripSpace)=>pose(s===R.gripSpace?right.grip:left.grip),
      getJointPose:({i}:{i:number})=>pose({p:jointPlace(js!,i),q:jointTurn(js!,i)})};
    return xr.frame(current);
  };
  assert.equal(frame(),false);
  const callback=(duration:number,count:number)=>{
    const t=w.tick, before=reads;
    assert(frame());
    const f=xr.latest()!, raw=headsetHand("left",f.left,firstInput.hands.left);
    assert(f.left.grip && raw.tracked && !f.handGapSerial?.left && !f.handGapSerial?.right);
    assert.equal(engine.follow(ms*duration),count);
    xr.drawn(); current=null;
    assert.deepEqual([w.tick-t,reads-before],[count,count]);
    if(split>=0 && t<=split+2) console.log("boundary",JSON.stringify({t,count,sources:device.inputSources.map(s=>s.id),
      jointData:f.left.joints?.length,rawTracked:raw.tracked,rawPinch:raw.pinch,gap:f.handGapSerial??null,
      tracked:w.hands.left.tracked,left:w.hands.left.holds,right:w.hands.right.holds,latch:!!w.hands.more.left.awaitingOpen}));
    if(!count) assert(f.left.joints && f.left.joints.length===175);
    else assert(!f.left.joints && reader.kinds().left==="controller");
    if(t===split && count) assert(raw.pinch>.8);
  };
  const source=reader, from="controller A to controller B";
  const view = () => w.game.view!;
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const calls: MoveMade[] = [], pushes: number[] = [], marks: Record<string, number> = {};
  const stats = () => ({ from, marks, tick: w.tick, pushes, calls: calls.map(e => [e.move, e.dollars]),
    due: view()?.toCallDollars, past: view()?.player.stacksPastTheLine, cash: view()?.seats.You.dollars,
    pot: view()?.potDollars, grip: w.hands.left.holds, reader: source.kinds().left });
  let betting = false, short = 0;
  let guard: (() => void) | undefined;
  const step = () => {
    const t=w.tick;
    packet=motion.at(t,w);
    head=lean(packet);
    callback(t===split ? .5 : 1,1);
    assert(!w.hands.autoplay && !engine.lastInputs!.presses.length && !w.hands.presses.length);
    const money = w.things.list.filter(t => isMoney(t) && t.data.spot !== "gone");
    assert.equal(new Set(money.map(t => t.id)).size, money.length);
    assert.equal(worthOf(money) * config.game.stackValue, 800);
    if(w.game.view) assert.equal(w.game.view.totalDollars,800);
    if (!betting) return;
    assert.equal(worthOf(money) * config.game.stackValue, view().totalDollars);
    assert.equal(view().totalDollars, 800);
    assert.equal(w.hands.right.holds, FAN_ID);
    assert(w.hands.right.tracked && engine.lastInputs!.hands.right.tracked);
    assert.equal(engine.lastInputs!.hands.left.tracked,t!==split);
    assert.equal(w.hands.left.tracked,t!==split);
    for (const m of w.hands.moves) if (m.do === "push_stacks") pushes.push(m.stacks);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") {
        assert.equal(e.reason, "too_few");
        short++;
      }
      if (e.kind === "move" && e.seat === "You") calls.push(e);
      assert.notEqual(e.kind, "money_spent");
    }
    guard?.();
  };
  const until = (done: () => boolean) => {
    for (let i = 0; i < 90 * config.clock.tickHz && !done(); i++) step();
    assert(done(), JSON.stringify(stats()));
  };
  const play = (...steps: ScriptStep[]) => {
    motion.add(steps);
    step();
    until(() => motion.idle());
    assert.deepEqual(motion.skipped, []);
  };
  until(() => prompt("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  until(() => prompt("turn"));
  play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
  const knock = () => play({ do: "knock", hand: "left" }, { do: "rest", hand: "left" });
  knock();
  until(() => prompt("draw"));
  knock();
  until(() => prompt("turn"));
  assert.equal(view().toCallDollars, 20, JSON.stringify(stats()));
  const cash = view().seats.You.dollars, pot = view().potDollars;
  betting = true;
  marks.turn = w.tick;
  const plan = scriptFor(config, tablePort, w, { do: "push_stacks", stacks: 2 }, true, [])!;
  const [takeA, placeA, takeB, placeB] = plan;
  assert(takeA.do === "take" && takeB.do === "take" && placeA.do === "put" && placeB.do === "put");
  const first = w.things.list.find(t => t.id === takeA.thing)!;
  const second = w.things.list.find(t => t.id === takeB.thing)!;
  assert(first !== second && first.kind === "stack" && second.kind === "stack");
  const past = (t: typeof first) => isPastLineOf("You", [t.p[0], t.p[2]]);
  const pair = [first.id, second.id];
  play(takeA, placeA, { do: "rest", hand: "left" });
  until(() => view().player.stacksPastTheLine === 1);
  marks.short = w.tick;
  assert.equal(short, 1);
  guard = () => {
    assert(!calls.length && pushes.length === 1 && prompt("turn"), JSON.stringify(stats()));
    assert.equal(view().seats.You.dollars, cash);
    assert.equal(view().potDollars, pot);
    assert.equal(view().player.stacksPastTheLine, 1);
    assert.equal(worthOf(moneyOf(w.things, "You")) * config.game.stackValue, cash);
    assert(first.heldBy === null && past(first) && pair.every(id => moneyOf(w.things, "You").some(t => t.id === id)));
  };

  play(takeB);
  assert.equal(second.heldBy, "left", JSON.stringify(stats()));
  force = "closed";
  play(placeB);
  assert(second.heldBy === "left" && past(second), JSON.stringify(stats()));
  marks.over = w.tick;
  console.log("before switch", pair, stats());

  split=w.tick;
  assert.equal(losses,0);
  change([],[J]); callback(.25,0);
  change([A],[B]); callback(.25,0);
  change([J],[]);
  const holds:(string|null)[]=[];
  for(let n=0;n<2;n++){
    step();
    if(n===1) assert(engine.lastInputs!.hands.left.pinch>.8 && w.hands.more.left.awaitingOpen);
    holds.push(w.hands.left.holds);
  }
  console.log("closed handoffs", holds, stats());
  force = "open";
  play({ do: "rest", hand: "left" });
  until(() => second.asleep && !second.data.path && !second.heldBy);
  // Observe the move reader through its actual deadline, not only the drop tick.
  marks.settled=w.tick;
  const deadline = w.tick + Math.ceil(config.game.commitSeconds * config.clock.tickHz) + 1;
  until(() => w.tick >= deadline);
  assert.deepEqual(holds, [null, null]);
  assert(!past(second) && !w.hands.left.holds && !w.hands.more.left.awaitingOpen);
  marks.safe = w.tick;
  assert.equal(losses,1);
  assert.equal(second.owner,"You");
  assert.equal(second.where,"table");
  console.log("safe",JSON.stringify({deadline,second:second.id,p:second.p,...stats()}));
  force = null;
  play(takeB);
  assert.equal(w.hands.left.holds, second.id);
  marks.regripped=w.tick;
  guard = undefined;
  play(placeB, { do: "rest", hand: "left" });
  until(() => calls.length > 0);
  assert.deepEqual(pushes, [1, 1]);
  assert.deepEqual(calls.map(c => [c.move, c.stacks, c.dollars, c.stacksSlidBack]), [["call", 2, 20, 0]]);
  assert.equal(short, 1);
  assert.equal(view().seats.You.dollars, cash - 20);
  assert.equal(view().potDollars, pot + 20);
  assert.equal(view().player.stacksPastTheLine, 0);
  assert(pair.every(id => potOf(w.things).some(t => t.id === id)));
  assert.equal(worthOf(moneyOf(w.things, "You")) * config.game.stackValue, cash - 20);
  console.log("deliberate call", pair, stats());

  assert.equal(losses,1);
  assert.equal(reads,w.tick);
  console.log("final",JSON.stringify({pair,losses,reads,short,...stats()}));
}, 70_000);
