// A live-mode controller night. Record near loss and a real intentional
// continuation. Fork only hands/table/reader from its physical snapshots to
// inspect counterfactual input proposals without giving them to poker.
import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, noHeadsetHand } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type Vec3, type World } from "../../src/core/world";
import { add, sub, dist, lerp3, toRoom } from "../../src/hands/math";
import { pinchPointLocal } from "../../src/hands/skeleton";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { handsSystem } from "../../src/hands/system";
import { movesSystem } from "../../src/hands/moves";
import { system as table, FAN_ID } from "../../src/scenes/table";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import type { HeadsetFrame } from "../../src/core/headset";
import { sessionInputs } from "../../src/capture/headset";
import { mouseHands } from "../../src/hands/sources/mouse";
import { pokerKeys } from "../../src/hands/shortcuts";
import { gripPoseOf, hold, rowPlace } from "../../src/scenes/table";

it("an empty lost controller cannot complete a trade; reconnect open away then settle", async () => {
  console.log((await readTheList()).said);
  const n = startNight({mode:"live", preset:"night.later", seed:1987, byHands:true, autoplay:false});
  const w = n.engine.world, count = Math.round(config.game.commitSeconds * config.clock.tickHz);
  assert.equal(count,72);
  const poses = scriptedHands(config,tablePort,createRandom(w.seed),[],{fingersOnly:true});
  const origin:Vec3 = [0,0,0];
  let lost = false, offset:Vec3 = origin, opened = false;
  const frames = new Map<number,HeadsetFrame>();
  const xr = headsetSource((tick,world)=>{
    const a = poses.at(tick,world);
    const left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
    right.grip.p = add(right.grip.p,offset);
    if (opened) right.trigger = right.squeeze = 0;
    frames.set(tick,{head:a.head,left:{...left,joints:null},right:lost?noHeadsetHand():{...right,joints:null}});
    return {head:a.head,left:{...left,joints:null},right:lost?noHeadsetHand():{...right,joints:null}};
  },stillInputs(0,config));
  n.setSource(xr);
  const prompt = (what:string) => w.game.pending?.actor==="You" && w.game.pending.what===what;
  const cards = (v:World) => tablePort.playerCards(v);
  const pinch = (v:World) => toRoom(v.hands.right.wrist,pinchPointLocal("right"));
  const gap = (v:World) => Math.min(...cards(v).filter(c=>c.heldBy==="left").map(c=>dist(pinch(v),tablePort.shape(v,c.id)!.p)));
  const rd = (v:World) => v.hands.reading.find(r=>r.input.do==="cards_past_line");
  const moves:number[] = [], swaps:number[] = [], marks:Record<string,unknown> = {};
  const step = (steps=1) => {
    for(let j=0;j<steps;j++){
      const t = w.tick;
      n.engine.step(1);
      const frame = n.engine.lastInputs!;
      assert(!frame.presses.length && frame.hands.right.holds===undefined && !frame.hands.right.sentTo);
      for(const m of w.hands.moves) if(m.do==="cards_past_line"){
        assert.deepEqual(m.cards,[1]); moves.push(t);
      }
      for(const e of w.game.happenings){
        if(e.kind==="cards_swapped" && e.seat==="You"){ assert.equal(e.count,1); swaps.push(t); }
        assert(e.kind!=="move_refused");
      }
    }
  };
  function wait(ok:()=>boolean, limit=5400){
    while(!ok() && limit-->0) step();
    assert(ok(),JSON.stringify({tick:w.tick,marks,pending:w.game.pending,moves,swaps,cards:cards(w)}));
  }
  function play(...actions:ScriptStep[]){
    poses.add(actions); step(); wait(()=>poses.idle()); assert.deepEqual(poses.skipped,[]);
  }
  const snap = () => ({state:structuredClone(w),input:structuredClone(n.engine.lastInputs!)});
  wait(()=>prompt("ante"));
  play(...scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
  wait(()=>prompt("turn"));
  play({do:"take",hand:"left",thing:FAN_ID},{do:"look",hand:"left"});
  play({do:"knock",hand:"right"},{do:"rest",hand:"right"});
  wait(()=>prompt("draw"));
  const id = cards(w).find(c=>c.place===1)!.id;
  play({do:"pull",hand:"right",card:1});
  assert(w.hands.right.holds===id && w.hands.left.holds===FAN_ID);
  const held = snap();
  poses.add([{do:"put",hand:"right",at:[-.07,.085]}]);
  wait(()=>w.hands.right.holds===null);
  const right = w.hands.more.right, frame = n.engine.lastInputs!.hands.right;
  marks.release = {id,t:w.tick-1,tracked:w.hands.right.tracked,pinch:frame.pinch,curl:frame.curl,
    prior:right.lastHeld,at:right.letGoAt,past:cards(w).find(c=>c.id===id)?.pastLine};
  assert(w.hands.right.tracked && right.lastHeld===id && right.letGoAt===w.tick-1);
  assert(frame.pinch<=.4 && frame.curl.slice(2).every(x=>x<=.45));
  wait(()=>!!rd(w) && poses.idle());
  assert(tablePort.pastTheLine(w).cards.some(c=>c.id===id && c.atRest));
  assert(w.hands.left.tracked && w.hands.left.holds===FAN_ID && w.hands.right.tracked && !w.hands.right.holds);
  marks.settled = [w.tick-1,gap(w),rd(w)!.commitTick];
  assert(gap(w)>.2);
  const settled = snap();
  const edge = cards(w).filter(c=>c.heldBy==="left").sort((a,b)=>b.place-a.place)[0];
  const near = sub(add(tablePort.shape(w,edge.id)!.p,[.115,.015,0]),pinch(w));
  opened = true;
  for(let j=1;j<=28;j++){ offset=lerp3(origin,near,j/28); step(); }
  step(18);
  marks.near = [w.tick-1,gap(w),rd(w)?.commitTick];
  assert(gap(w)<.2 && w.hands.right.holds===null);
  lost=true;
  for(let j=0;j<2*count+4;j++){
    step();
    assert(w.hands.left.tracked && w.hands.left.holds===FAN_ID && !w.hands.right.tracked && !w.hands.right.holds);
    assert(gap(w)<.2 && rd(w));
  }
  marks.nearLost = [w.tick-1,gap(w),rd(w)?.commitTick];
  lost=false; step(count+8);
  marks.openNear = [w.tick-1,gap(w),rd(w)?.commitTick];
  assert(w.hands.right.tracked && gap(w)<.2 && !moves.length && prompt("draw"));
  const away = w.tick;
  for(let j=1;j<=28;j++){ offset=lerp3(near,origin,j/28); step(); }
  const since = rd(w)!.sinceTick;
  wait(()=>!!swaps.length,2*count);
  step(15);
  marks.away = {away,since,moves,swaps,slides:w.sound.events.filter(e=>e.source==="seat:You" && e.id==="cards.slide" && e.action==="play").map(e=>e.tick)};
  console.log("LIVE",JSON.stringify(marks));
  assert.deepEqual(moves,[since+count]); assert.deepEqual(swaps,moves);
  assert(since>=away-1);

  // Real controller reads into the three production slots only. No poker,
  // sound or scripted commands after a snapshot; record every proposed move.
  function probe(label:string, from:ReturnType<typeof snap>, both:boolean, recover:boolean, lossTicks=2*count+8){
    const v=structuredClone(from.state), left=emulatedController(from.input.hands.left), base=emulatedController(from.input.hands.right);
    const systems=[handsSystem(tablePort),table,movesSystem(tablePort)];
    let phase="lost";
    const source=headsetSource(()=>({head:from.input.head,
      left:both?noHeadsetHand():{...left,joints:null},
      right:phase==="lost"?noHeadsetHand():{...base,joints:null,trigger:phase==="closed"?1:0,squeeze:phase==="closed"?1:0},
    }),from.input);
    const issued:[string,number,unknown][]=[], stages:unknown[]=[];
    const run=(name:string,ticks:number)=>{
      phase=name;
      const start=v.tick;
      for(let j=0;j<ticks;j++){
        const f=source.at(v.tick,v);
        for(const sys of systems) sys.step(v,f,v.tick,n.engine.ctx);
        for(const m of v.hands.moves) if(m.do==="cards_past_line") issued.push([phase,v.tick-start,m.cards]);
        v.game.happenings=[]; v.tick++;
      }
      const c=cards(v).find(x=>x.id===id);
      stages.push({name,start,ticks,tracked:[v.hands.left.tracked,v.hands.right.tracked],
        holds:[v.hands.left.holds,v.hands.right.holds],past:c?.pastLine,rest:c?.atRest,inFan:c?.inFan,gap:gap(v)});
    };
    run("lost",lossTicks);
    if(recover){ run("closed",count+16); run("open",count+24); }
    console.log(label,JSON.stringify({stages,issued}));
    return {issued,card:cards(v).find(c=>c.id===id)};
  }
  const dropped=probe("held-loss",held,false,false);
  const both=probe("both-loss",settled,true,false);
  const far=probe("far-loss",settled,false,true);
  const brief=probe("brief-loss",settled,false,true,12);
  // Reader-only controls, not an end-to-end mouse or one-controller run.
  // From the same geometry, start a NEW reader with no preceding XR release.
  // A missing idle side from the first sample is not a disconnect.
  for(const mode of ["single","desktop"]){
    const v=structuredClone(settled.state), reader=movesSystem(tablePort);
    reader.init(v,n.engine.ctx);
    const f=structuredClone(settled.input);
    const issued:number[]=[];
    const one=headsetSource(()=>({head:f.head,left:{...emulatedController(f.hands.left),joints:null},
      right:noHeadsetHand()}),f);
    v.hands.right.tracked=mode==="desktop";
    v.hands.more.right.v=[0,0,0];
    for(let j=0;j<=count+6;j++){
      const input=mode==="single"?one.at(v.tick,v):{...f,tick:v.tick};
      reader.step(v,input,v.tick,n.engine.ctx);
      if(v.hands.moves.some(m=>m.do==="cards_past_line")) issued.push(j);
      v.tick++;
    }
    console.log(mode,JSON.stringify(issued));
    assert.deepEqual(issued,[count]);
  }
  assert(dropped.card?.inFan && dropped.card.atRest && !dropped.card.pastLine);
  assert.deepEqual(dropped.issued,[]);
  assert.deepEqual({both:both.issued,far:far.issued.filter(([p])=>p!=="open"),brief:brief.issued.filter(([p])=>p!=="open")},{both:[],far:[],brief:[]});
  for(const result of [far,brief]){
    assert(result.issued.length===1 && result.issued[0][0]==="open" && result.issued[0][1]>=count);
    assert.deepEqual(result.issued[0][2],[1]);
  }

  // Same controller prefix through the actual poker engine, not a cloned
  // game view. The second decision is desktop-only, via the page's keys.
  const original = cards(settled.state).map(c=>[c.id,c.place]);
  const home = (v:World) => {
    assert.deepEqual(cards(v).map(c=>[c.id,c.place]),original);
    assert(cards(v).length===5 && cards(v).every(c=>c.inFan && !c.heldBy && !c.pastLine && !c.faceUp && c.atRest));
    assert(!rd(v) && !v.hands.more.reader.drawRelease);
  };
  const returning = (v:World) => {
    const t=v.things.list.find(t=>t.id===id)!;
    assert(t.data.spot==="row" && t.data.path && t.data.homeK===1 && !t.data.faceUp && !t.heldBy);
    assert.deepEqual([t.data.toX,t.data.toZ],rowPlace("You",1));
  };
  const second=startNight({mode:"live",preset:"night.later",seed:1987,byHands:true,autoplay:false});
  const v=second.engine.world;
  second.setSource(headsetSource(t=>frames.get(t)!,stillInputs(0,config)));
  second.engine.step(settled.state.tick-v.tick);
  assert.deepEqual(v.hands.more.reader.drawRelease?.ids,[id]);
  assert(rd(v) && v.hands.left.holds===FAN_ID && v.game.pending?.what==="draw");
  const desktop=sessionInputs(mouseHands(config,tablePort),()=>null);
  desktop.endSession(second.engine.lastInputs);
  const presses:string[]=[];
  second.setSource({name:desktop.name,at:(tick,world)=>({...desktop.at(tick,world),presses:presses.splice(0)})});
  const decision=v.game.stepNumber;
  for(let j=0;j<2*count+8;j++){
    second.engine.step();
    if(!j){
      assert.equal(v.hands.more.xrHandoverAt,v.tick-1);
      returning(v);
    } else assert(v.hands.left.tracked && v.hands.right.tracked);
    assert(!v.hands.moves.some(m=>m.do==="cards_past_line" || m.do==="knock"));
    assert(!v.game.happenings.some(e=>e.kind==="move_refused" || (e.kind==="cards_swapped" && e.seat==="You")));
    assert.equal(v.game.stepNumber,decision);
  }
  home(v);
  const keys=pokerKeys();
  assert.equal(keys.press(v,"2"),null);
  assert.deepEqual(keys.marks(v),[1]);
  const confirm=keys.press(v,"d");
  assert(confirm);
  presses.push(confirm);
  const sent=v.tick, accepted:number[]=[];
  for(let j=0;j<count+8;j++){
    second.engine.step();
    if(!j) assert.deepEqual(v.hands.moves.filter(m=>m.do==="cards_past_line"),[{do:"cards_past_line",cards:[1]}]);
    else assert(!v.hands.moves.some(m=>m.do==="cards_past_line"));
    for(const e of v.game.happenings){
      assert(e.kind!=="move_refused");
      if(e.kind==="cards_swapped" && e.seat==="You"){ assert.equal(e.count,1); accepted.push(v.tick-1); }
    }
  }
  console.log("desktop-live",JSON.stringify({break:settled.state.tick,sent,accepted,decision,next:v.game.stepNumber}));
  assert.deepEqual(accepted,[sent]);
  assert(v.game.stepNumber>decision && !cards(v).some(c=>c.id===id));

  // Isolated production slots as above. A lost fan must not take the
  // chooser's held card. A stand-pat event here is a table boundary fixture,
  // not a second game or a synthesized keyboard press.
  assert(both.card?.inFan && !both.card.pastLine && both.card.atRest);
  for(const mode of ["fan","fan-held","stood"]){
    const from=mode==="fan-held"?held:settled;
    const u=structuredClone(from.state);
    const systems=[handsSystem(tablePort),table,movesSystem(tablePort)];
    const source=headsetSource(()=>({head:from.input.head,
      left:mode==="stood"?{...emulatedController(from.input.hands.left),joints:null}:noHeadsetHand(),
      right:{...emulatedController(from.input.hands.right),joints:null}}),from.input);
    if(mode==="stood"){
      u.game.happenings=[{kind:"cards_swapped",seat:"You",count:0,why:null,tick:u.tick-1,hand:u.game.view!.handNumber}];
      u.game.stepNumber++;
      u.game.pending=null;
    }
    for(let j=0;j<2*count+8;j++){
      const f=source.at(u.tick,u);
      for(const sys of systems) sys.step(u,f,u.tick,n.engine.ctx);
      if(!j && mode!=="fan-held") returning(u);
      assert(!u.hands.moves.some(m=>m.do==="cards_past_line" || m.do==="knock"));
      if(mode==="fan-held") assert(u.hands.right.holds===id && cards(u).some(c=>c.id===id && c.heldBy==="right"));
      if(mode==="stood") assert(u.hands.left.holds===FAN_ID);
      u.game.happenings=[]; u.tick++;
    }
    if(mode==="fan") home(u);
    if(mode==="stood") assert(!rd(u) && !u.hands.more.reader.drawRelease && cards(u).some(c=>c.id===id && !c.pastLine && c.atRest));
    console.log(mode,JSON.stringify({holds:[u.hands.left.holds,u.hands.right.holds],past:tablePort.pastTheLine(u).cards.length}));
  }
  // Table-grip boundary, not a controller aim test. Reclaim the real loose
  // card before the deadline; it must cease to be an offer.
  const undo=structuredClone(settled.state);
  assert(hold(undo.things,id,"right",gripPoseOf(undo.hands.right.wrist)));
  undo.hands.right.holds=id;
  movesSystem(tablePort).step(undo,{...settled.input,tick:undo.tick},undo.tick,n.engine.ctx);
  assert(!rd(undo) && !undo.hands.more.reader.drawRelease && !undo.hands.moves.some(m=>m.do==="cards_past_line"));
  console.log("reclaimed",id);
});
