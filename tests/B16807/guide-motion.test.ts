// HANDS -> TABLE only. One submitted desktop sample per tick, except for the
// explicit held-frame control. Observe both sides of the real floor sweep.
import assert from "node:assert/strict";
import { it, vi } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Inputs, type Pose, type Vec3, type World } from "../../src/core/world";
import { handsSystem } from "../../src/hands/system";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { system as table } from "../../src/scenes/table";
import { sight } from "../../src/scenes/table/acts";
import { unseenSphere } from "../../src/scenes/table/hidden-cash";
import { kindOf, qAxis, qMul } from "../../src/scenes/table/kinds";
import { footprintOf, gapBetween, shapeAt } from "../../src/scenes/table/landing";
import { insideReach, REST_CLEAR_M, SEATS, TABLE } from "../../src/scenes/table/layout";
import * as queries from "../../src/scenes/table/queries";
import { halfOf, isFree, letFly, makeThing, thingById } from "../../src/scenes/table/things";

const id = "house_card", clock = clockNumbers();
const radius = Math.hypot(...kindOf(id).size)/2;
const limit = Math.round(config.shop.returnSeconds * clock.tickHz);
const pose = (pitch: number, yaw = 0): Pose => ({
  p: stillInputs(0,config).head.p,
  q: qMul(qAxis([0,1,0],yaw), qAxis([1,0,0],pitch)),
});
const homeLook = pose(-.65), away = pose(.45);
const project = (a: Inputs, head: Pose, previous: Pose) => {
  a.head = head;
  a.desktopFovXDegrees = 90;
  a.desktopFovYDegrees = 70;
  a.desktopView = {tick:a.tick, previous:{head:previous,fovXDegrees:90,fovYDegrees:70}};
};
const emit = (row: object) => console.log("TRACE " + JSON.stringify(row));
const guide = (w: World) => thingById(w.things,id)!;
const sweep = queries.bringBackStrays;

function reach(w: World) {
  const t = guide(w), [x,,z] = t.p;
  const men = (["Sal","Vince","Donnie"] as const).map(m => {
    const [a,b] = SEATS[m].at;
    return [m,Math.hypot(x-a,z-b) - config.seat.vinceStandingM*config.seat.heightsRelativeToVince[m] - radius] as const;
  });
  const player = insideReach([x,z]) || footprintOf(t).some(insideReach);
  return {player, margins:Object.fromEntries(men), far:!player && men.every(([,d])=>d>0)};
}

// Isolate one variable at a time on the actual settled throw. These forks
// call the floor sweep, not a second physics tick or the scripted player.
function forks(world: World, home: Vec3) {
  const [x,y,z] = guide(world).p, [a,b,c] = away.p;
  const source = pose(Math.atan2(y-b,Math.hypot(x-a,z-c)),Math.atan2(a-x,c-z));
  const outline = shapeAt(kindOf(id),home[0],home[2],0);
  assert.equal(REST_CLEAR_M,.003);
  const nearest = world.things.list.filter(g=>g && g.id!==id && g.where!=="away" &&
    g.p[1]+halfOf(g)>=TABLE.feltY && g.p[1]-halfOf(g)<=home[1]+halfOf(guide(world)))
    .map(g=>({id:g.id,gap:gapBetween(outline,footprintOf(g))})).sort((a,b)=>a.gap-b.gap)[0];
  emit({nearest,guard:REST_CLEAR_M});
  assert(nearest.gap>=REST_CLEAR_M);
  for (const trial of ["source-now","source-prev","home-now","home-prev","held","claim","below","above","clear",
    "legacy-still","legacy-up"]) {
    const w = structuredClone(world), t = guide(w);
    const input = stillInputs(w.tick,config);
    const legacy = trial.startsWith("legacy-");
    const head = trial==="legacy-still"?input.head:trial==="legacy-up"?pose(1.32):
      trial==="source-now"?source:trial==="home-now"?homeLook:away;
    if (legacy) input.head=head;
    else project(input,head,trial==="source-prev"?source:trial==="home-prev"?homeLook:away);
    w.hands.head = head;
    if (trial==="held") t.heldBy = "left";
    if (trial==="claim") t.data.takeSince = w.tick;
    let gap: number | undefined;
    if (trial==="below" || trial==="above") {
      const dx = (kindOf(id).size[0]+kindOf("stack").size[0])/2 + REST_CLEAR_M + (trial==="below"?-1:1)*.000001;
      const g = makeThing(w.things,"stack",[home[0]+dx,TABLE.feltY+kindOf("stack").size[1]/2,home[2]]);
      gap = gapBetween(outline,footprintOf(g));
    }
    const outside = legacy ? (point:Vec3)=>sight(head)!.outside(...point,radius) : unseenSphere(w,input,radius)!;
    const before = {trial,tick:w.tick,free:isFree(t),sourceOut:outside(t.p),homeOut:outside(home),gap};
    const back = sweep(w.things,w.tick,clock,"floor",w.men.Vince,{world:w,inputs:input});
    emit({...before,returned:back.includes(id),where:t.where,p:t.p});
    const yes = trial==="above" || trial==="clear" || trial==="legacy-up";
    assert.equal(back.includes(id),yes,trial);
    assert.deepEqual(t.p,yes?home:guide(world).p);
    assert.equal(before.free,trial!=="held");
    if (!legacy) {
      assert.equal(before.sourceOut,!trial.startsWith("source"));
      assert.equal(before.homeOut,!trial.startsWith("home"));
    }
    if (gap!==undefined) assert(Math.abs(gap-(trial==="below"?.002999:.003001))<1e-12);
  }
}

const cases: {name:string; p:Vec3; v:Vec3}[] = [
  {name:"parameter",p:[.3,TABLE.feltY+.3,.5],v:[2.5,1,3]},
  {name:"near",p:[.45,TABLE.feltY+.3,.56],v:[0,.05,.35]},
  {name:"far",p:[.18,TABLE.feltY+.3,.5],v:[0,1,4]},
];
for (const {name,p,v} of cases) it("guide motion: "+name,()=>{
  const w = emptyWorld(config,config.seed,"live");
  const ctx = {config,clock,random:createRandom(config.seed)};
  const hands = handsSystem(tablePort), src = scriptedHands(config,tablePort,ctx.random,[],{fingersOnly:true});
  hands.init(w,ctx);
  table.init(w,ctx);
  const t = guide(w), home: Vec3 = [...t.p];
  const spin: Vec3 = [0,3,0];
  emit({name,hz:clock.tickHz,limit,p,v,spin,home,radius,head:homeLook.p});
  t.p = [...p];
  letFly(t,[...v],[...spin]);
  let prev = homeLook, exit = -1, floor = -1, sleep = -1, returned = -1, atHome = -1, pickup = -1;
  let flight = -1, cues = 0, last = "", far = false, paths = 0, firstClear = -1;
  const observer = vi.spyOn(queries,"bringBackStrays").mockImplementation((...args)=>{
    if (args[3]!=="floor") return sweep(...args);
    const k = w.tick, input = args[5]!.inputs;
    const events = w.things.happened.filter(e=>e.id===id);
    if (exit<0 && Math.hypot(t.p[0],t.p[2])>TABLE.radius) exit=k;
    if (floor<0 && t.where==="floor") floor=k;
    if (sleep<0 && t.where==="floor" && t.asleep) {
      sleep=k;
      const r=reach(w);
      far=r.far;
      emit({name,k,...r});
    }
    const out = unseenSphere(w,input,radius);
    const state = {where:t.where,asleep:t.asleep,free:isFree(t),path:!!t.data.path,
      sourceOut:out?.(t.p),homeOut:out?.(home),held:t.heldBy};
    const key=JSON.stringify(state);
    const pitch = 2*Math.atan2(input.head.q[0],input.head.q[3]);
    // Signed distance past the lower frustum plane minus the sphere radius.
    const edge = (w.hands.head.p[1]-home[1])*Math.cos(pitch-35*Math.PI/180) +
      (w.hands.head.p[2]-home[2])*Math.sin(pitch-35*Math.PI/180) - radius;
    if (sleep>=0 && far && edge>0 && firstClear<0 && k>sleep+limit+2) firstClear=k;
    const before={name,k,...state,p:[...t.p],speed:Math.hypot(...t.v),events,head:input.head.q,prev:prev.q,edge};
    const back=sweep(...args);
    if (key!==last || events.length || back.includes(id) || k===exit ||
        (sleep>=0 && k>=sleep+limit && k<=sleep+limit+2) || (far && Math.abs(edge)<.025)) {
      emit({...before,after:t.where,back:back.includes(id),pathAfter:!!t.data.path,pathT0:t.data.pathT0});
    }
    last=key;
    if (t.data.path) paths++;
    if (back.includes(id)) {
      assert.equal(returned,-1);
      assert(state.asleep && state.free && state.where==="floor");
      if (far) {
        assert(state.sourceOut && state.homeOut && !t.data.path && t.asleep);
        assert.deepEqual(t.p,home);
      } else assert(t.data.path && t.where==="man");
      returned=k;
    }
    return back;
  });
  function step(head: Pose, submit=true) {
    const k=w.tick, input=src.at(k,w);
    assert(input.hands.left.holds==null && input.hands.right.holds==null);
    project(input,head,prev);
    hands.step(w,input,k,ctx);
    table.step(w,input,k,ctx);
    if (submit) prev=head;
    assert(guide(w)===t && t.owner==="You" && w.things.list.filter(g=>g?.id===id).length===1);
    for (const e of w.things.happened) if (e.id===id && e.what==="came_back") { cues++; emit({name,k,cue:e}); }
    if (returned>=0 && t.where==="air" && flight<0) flight=k;
    if (floor>=0 && t.where==="table" && t.asleep && !t.data.path && atHome<0) atHome=k;
    if (t.heldBy==="left" && w.hands.left.holds===id && pickup<0) pickup=k;
    w.tick++;
  }
  try {
    while (sleep<0 && w.tick<3*limit) step(homeLook);
    assert(exit>=0 && floor>exit && sleep>floor);
    assert.equal(far,name!=="near");
    if (far) {
      while (w.tick<=sleep+limit) step(homeLook);
      assert.equal(returned,-1);
      if (name==="parameter") forks(w,home);
      // One short glance with no submitted away image, then a continuous
      // head pitch change and a return to the original bearing.
      step(away,false);
      step(homeLook);
      assert.equal(returned,-1);
      for (let j=1;j<=44;j++) step(pose(-.65+1.1*j/44));
      for (let j=43;j>=0;j--) step(pose(-.65+1.1*j/44));
      assert(firstClear>sleep+limit && returned===firstClear+1);
      assert(atHome===returned && paths===0 && cues===0);
    }
    while (atHome<0 && w.tick<sleep+3*limit) step(homeLook);
    if (!far) assert(returned===sleep && flight>returned && atHome>flight && atHome-exit<=limit && paths>0 && cues===1);
    if (atHome>=0) {
      emit({name,ready:w.tick,p:t.p,grab:queries.grabNear(w.things,t.p)});
      assert.equal(queries.grabNear(w.things,t.p),id);
      src.add([{do:"take",hand:"left",thing:id}]);
      for (let i=0;i<limit && !src.idle();i++) step(homeLook);
    }
    emit({name,exit,floor,sleep,far,firstClear,returned,flight,atHome,cues,paths,pickup,lastTick:w.tick-1,
      skipped:src.skipped,hand:w.hands.left.holds,held:t.heldBy,p:t.p});
    assert(pickup>atHome && atHome>=0);
    assert(t.heldBy==="left" && w.hands.left.holds===id && t.where==="hand" && t.p[1]>home[1]);
    assert.deepEqual(src.skipped,[]);
  } finally { observer.mockRestore(); }
},60000);
