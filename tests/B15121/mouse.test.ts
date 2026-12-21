import assert from "node:assert/strict";
import { it } from "vitest";
import { PerspectiveCamera, Sphere, Vector3, Frustum, Matrix4 } from "three";
import { desktopEyesInput, eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { kindOf } from "../../src/scenes/table/kinds";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { homeOf } from "../../src/scenes/table/queries";
import { layAt } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

it("live ante: an empty-space mouse drag clears a lost ten and its occupied home, then a fresh A pays",async()=>{
  await readTheList();
  const n=startNight({preset:"night.later",seed:799,mode:"live",byHands:true,autoplay:false});
  const w=n.engine.world;
  const {aim,from}=gameViews["room.v1"];
  const aspect=16/9,fovDegrees=eyesFovDegrees(config,aspect);
  const mouse=mouseHands(config,tablePort,{ahead:[aim[0]-from[0],aim[1]-from[1],aim[2]-from[2]],aspect,fovDegrees});
  const presses:string[]=[];
  n.setSource({name:"mouse",at:(tick,world)=>({
    ...desktopEyesInput(mouse.at(tick,world),tick,1600,900,true),presses:presses.splice(0),
  })});
  while(w.tick<4800&&w.game.pending?.actor!=="You") n.engine.step(1);
  n.engine.step(95);
  assert.equal(w.game.pending?.what,"ante");
  const mine=()=>moneyOf(w.things,"You");
  const stack=mine().filter(t=>t.kind==="stack"&&t.where==="table"&&t.asleep)
    .sort((a,b)=>b.p[1]-a.p[1])[0]!;
  const ledger=()=>[w.game.stepNumber,w.game.view!.potStacks,worthOf(potOf(w.things)),
    w.game.view!.seats.You.stacks,worthOf(mine())];
  const before=ledger(), start=w.tick;
  // Placement fixture only. No movement, pose or target is scripted after this.
  layAt(w.things,stack,.425,1.72,stack.q);
  const home=homeOf(w.things,stack)!, preview={...stack,data:{...stack.data}};
  layAt(w.things,preview,...home.at,home.q);
  const source=[...stack.p], radius=Math.hypot(...kindOf("stack").size)/2;
  const camera=new PerspectiveCamera(fovDegrees,aspect,.01,12);
  let back=-1, inputX=0;
  for(let i=0;i<254;i++){
    if(i===194) mouse.push(w.tick,{type:"move",x:-.95,y:.92});
    if(i===195) mouse.push(w.tick,{type:"down"});
    if(i>195 && i<=241) mouse.push(w.tick,{type:"move",x:-.95+(i-195)*.039,y:.92});
    if(i===242) mouse.push(w.tick,{type:"up"});
    n.engine.step(1);
    const input=n.engine.lastInputs!;
    inputX=input.desktopFovXDegrees!;
    assert(inputX>fovDegrees && !w.hands.moves.length && !w.hands.reading.length && !w.hands.right.holds && !w.hands.left.holds);
    assert.deepEqual(ledger(),before);
    assert.equal(w.things.list.filter(t=>t.id===stack.id).length,1);
    assert(!stack.heldBy && !stack.data.path && stack.owner==="You" && stack.asleep);
    assert(!w.things.happened.some(e=>e.what==="came_back"&&e.id===stack.id));
    camera.position.fromArray(input.head.p);camera.quaternion.fromArray(input.head.q);camera.updateMatrixWorld();
    const f=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(back<0 && [source,preview.p].every(p=>!f.intersectsSphere(new Sphere(new Vector3().fromArray(p),radius)))) back=w.tick-1;
    assert.equal(stack.where,back<0?"floor":"table");
    assert.deepEqual(stack.p,back<0?source:preview.p);
    assert.equal(w.things.happened.filter(e=>e.what==="landed"&&e.id===stack.id&&e.speed===0).length,Number(back===w.tick-1));
  }
  console.log({id:stack.id,start,back,home:stack.p,inputX,before});
  assert(back>start+195);
  const fresh=pokerKeys().press(w,"a");
  assert(fresh);
  presses.push(fresh);
  let payments=0;
  for(let i=0;i<15;i++){
    n.engine.step(1);
    payments+=w.hands.moves.filter(m=>m.do==="push_stacks").length;
  }
  console.log({payments,after:ledger()});
  assert.equal(payments,1);
  assert.equal(w.game.view!.seats.You.stacks,before[3]-config.game.anteStacks);
  assert.equal(worthOf(mine()),before[4]-config.game.anteStacks);
});
