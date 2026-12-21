import assert from "node:assert/strict";
import { it } from "vitest";
import { desktopEyesInput, desktopSubmissions, eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { layAt } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

// The player's existing tens are placed on the rear boards, not bought
// or created. Only the mouse, key reader and submitted views run after that.
it("no loose ten available: A fails in view, through skipped submissions and on landing; one fresh A pays", async()=>{
  await readTheList();
  const n=startNight({preset:"night.later",seed:862,mode:"live",byHands:true,autoplay:false});
  const w=n.engine.world, submissions=desktopSubmissions(), keys=pokerKeys(), presses:string[]=[];
  const {aim,from}=gameViews["room.v1"], aspect=4/3;
  const mouse=mouseHands(config,tablePort,{aspect,fovDegrees:eyesFovDegrees(config,aspect),
    ahead:[aim[0]-from[0],aim[1]-from[1],aim[2]-from[2]]});
  n.setSource({name:"mouse",at(tick,world){
    const sample=desktopEyesInput(mouse.at(tick,world),tick,1200,900,true);
    return {...sample,desktopView:submissions.at(sample,tick),presses:presses.splice(0)};
  }});
  const submit=()=>{
    const input=n.engine.lastInputs!;
    submissions.submitted({head:structuredClone(w.hands.head),fovXDegrees:input.desktopFovXDegrees!,fovYDegrees:input.desktopFovYDegrees!});
  };
  while(w.tick<4000&&w.game.pending?.actor!=="You"){n.engine.step(1);submit();}
  assert.equal(w.game.pending?.what,"ante");
  for(let i=0;i<80;i++){n.engine.step(1);submit();}
  const mine=()=>moneyOf(w.things,"You");
  const tens=mine().filter(t=>t.kind==="stack");
  assert(tens.length>0 && tens.length<=20);
  const state=()=>[w.game.stepNumber,w.game.view!.seats.You.stacks,worthOf(mine()),w.game.view!.potStacks,worthOf(potOf(w.things))];
  const before=state();
  for(const [k,t] of tens.entries()) {
    assert(t.asleep && t.where==="table" && !t.heldBy && !t.data.path);
    layAt(w.things,t,-.38+(k%5)*.19,1.405+Math.floor(k/5)*.165,t.q);
    assert.equal(t.where,"floor");
  }
  const start=w.tick;
  const act=()=>{
    const stamp=keys.press(w,"a");
    assert(stamp);
    presses.push(stamp);
  };
  const unchanged=(landing=false)=>{
    n.engine.step(1);
    assert.deepEqual(state(),before);
    assert.equal(w.game.pending?.what,"ante");
    assert(!w.hands.moves.length&&!w.hands.reading.length&&!w.hands.more.reader.afterChange);
    assert(!w.hands.left.holds&&!w.hands.right.holds);
    assert(!w.game.happenings.some(h=>h.kind==="roll_broken"||h.kind==="money_spent"||h.kind==="move_refused"));
    const ids=w.things.happened.filter(e=>e.what==="landed"&&e.speed===0&&tens.some(t=>t.id===e.id)).map(e=>e.id);
    assert.deepEqual(ids.sort(),landing?tens.map(t=>t.id).sort():[]);
    for(const t of tens){
      assert(t.asleep&&!t.data.path&&!t.heldBy&&t.owner==="You"&&t.data.spot==="pile");
      assert.equal(t.where,landing?"table":"floor");
      assert.equal(w.things.list.filter(g=>g.id===t.id).length,1);
      assert(!w.things.happened.some(e=>e.id===t.id&&e.what==="came_back"));
    }
  };
  act();unchanged();submit();
  assert(tablePort.keyPaymentAway!(w,1));
  for(let i=0;i<185;i++){unchanged();submit();}
  // The pointer starts on empty space. Several ticks can share the same
  // submitted picture. A turn alone cannot invalidate that previous picture.
  mouse.push(w.tick,{type:"move",x:-.95,y:.8});unchanged();submit();
  mouse.push(w.tick,{type:"down"});unchanged();submit();
  for(let i=1;i<=4;i++){
    mouse.push(w.tick,{type:"move",x:-.95+.28*i,y:.8+.045*i});
    if(i===4)act();
    unchanged();
  }
  console.log({start,tens:tens.length,lastVisible:w.tick-1,before,head:w.hands.head,previous:n.engine.lastInputs!.desktopView?.previous.head});
  submit();
  const landing=w.tick;
  mouse.push(w.tick,{type:"up"});
  act();unchanged(true);submit();
  assert(tablePort.keyPaymentAway!(w,1));
  act();
  let paid=0;
  for(let i=0;i<25;i++){
    n.engine.step(1);submit();
    paid+=w.hands.moves.filter(m=>m.do==="push_stacks").length;
    assert.equal(paid,1);
    assert(!w.game.happenings.some(h=>h.kind==="roll_broken"||h.kind==="move_refused"));
  }
  console.log({landing,fresh:landing+1,paid,after:state()});
  assert.equal(state()[1],before[1]-1);
  assert.equal(state()[2],before[2]-1);
  assert.equal(state()[3],before[3]+1);
  assert.equal(state()[4],before[4]+1);
});
