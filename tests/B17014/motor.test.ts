// Paid two-hand motor interruption, independent of any hair or head path.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Vec3 } from "../../src/core/world";
import { add } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";

for (const mode of ["drop","lost","switch","other","stay"] as const)
it("motor and second hand: "+mode, () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine } = night, w = engine.world;
  const source = scriptedHands(config, tablePort, engine.ctx.random, []);


  let card = "", path: Vec3[] = [], k = 0, edge = -1;
  const lost = mode==="lost"?"right":mode==="other"?"left":null;
  const cards: string[] = [];
  const input: InputSource & {gripBlend:number} = {
    name:"scripted",gripBlend:1,
    at(tick,world) {
      const frame = source.at(tick,world);
      if (card) { frame.presses.push("shop.buy:"+card); card = ""; }
      cards.push(...frame.presses.filter(p=>p.startsWith("shop.")));
      const {right,left} = frame.hands;
      if (k<path.length) {
        right.wrist = {p:path[k]!,q:right.wrist.q};
        if (k>=35 && k<45) right.pinch = 1;
        k++;
      }
      if (edge>=0) {
        const dt = tick-edge;
        if (dt<10) {
          if (mode==="switch") right.pinch = 1;
          if (mode!=="other") left.pinch = 1;
        }
        if (lost) {
          const hand = frame.hands[lost];
          hand.tracked = dt>=12;
          // No stale scripted take on the returning hand. Closed on
          // reconnect, then fully open. It never asks for a fresh take.
          delete hand.holds;
          hand.pinch = dt<40?1:0;
          hand.curl = dt<40?[1,1,1,1,1]:[0,0,0,0,0];
        }
      }
      if (path.length) for (const side of ["left","right"] as const) {
        const hand = frame.hands[side];
        hand.joints = jointsOf(side,hand.wrist,hand.pinch,hand.curl);
      }
      return frame;
    },
  };
  night.setSource(input);
  const lead = (places: Vec3[]) => {
    k = 0; path = [];
    let a = w.hands.more.right.real!.p;
    for (const b of places) {
      for (let i = 1; i <= 30; i++)
        path.push(a.map((v, j) => v + (b[j]! - v) * i / 30) as Vec3);
      a = b;
    }
  };
  engine.step(30);

  function take(item: string, side: "left"|"right", id: string) {
    card = item;
    for (let i=0;i<2400 && !w.things.list.find(t => t.id===id && t.asleep);i++) engine.step(1);
    expect(w.things.list.find(t => t.id===id)).toMatchObject({asleep:true,kind:item});
    engine.step(120);
    source.add([{do:"take",hand:side,thing:id}]);
    engine.step(150);
    expect(w.hands[side].holds).toBe(id);
  }
  take("clippers","right","bought.1");
  take("tonic","left","bought.2");
  const holds = () => [w.hands.right.holds,w.hands.left.holds];
  expect(holds()).toEqual(["bought.1","bought.2"]);
  const me = w.hands.head.p, home = w.hands.right.wrist.p;
  const low = add(me, [.15, -.3, -.3]);

  const bought = w.shop.bought.map(t=>({...t}));
  expect(bought.map(t=>[t.uid,t.item])).toEqual([["bought.1","clippers"],["bought.2","tonic"]]);
  const on = w.tick+35;
  lead([low,low,home]);
  const running = {thing:"bought.1",since:on};
  const issues: unknown[] = [], trace: unknown[] = [];
  const check = (active:boolean) => {
    const motor = w.shop.clipperMotor;
    if ((active ? motor?.thing!==running.thing || motor?.since!==on : !!motor) || w.shop.clipperCut)
      issues.push([w.tick-1,"motor",motor,w.shop.clipperCut]);
    if (w.shop.orders.length || w.shop.serve || JSON.stringify(w.shop.bought)!==JSON.stringify(bought))
      issues.push([w.tick-1,"ledger",w.shop.bought,w.shop.orders,w.shop.serve]);
  };
  for (let i=0;i<100;i++) { engine.step(1); check(i>=35); }
  expect(w.shop.clipperMotor).toEqual(running);
  edge = w.tick;
  if (mode==="drop") source.add([{do:"drop",hand:"right"}]);
  const stopped = mode==="drop" || mode==="lost" || mode==="switch";
  const expected = [mode==="drop"||mode==="lost"?null:"bought.1",mode==="other"?null:"bought.2"];
  for (let dt=0;dt<200;dt++) {
    engine.step(1);
    check(!stopped);
    if (holds().some((id,i)=>id!==expected[i])) issues.push([dt,"hold",holds()]);
    if (lost && w.hands[lost].tracked !== (dt>=12)) issues.push([dt,"tracking",lost]);
    if ([0,11,12,39,40,199].includes(dt))
      trace.push([w.tick-1,holds(),w.shop.clipperMotor,lost && w.hands[lost].tracked,lost && !!w.hands.more[lost].awaitingOpen]);
  }
  const sound = w.sound.events.filter(e=>e.id.startsWith("clip.")||e.id.startsWith("tonic."));
  const times = (id:string,action="play") => sound.filter(e=>e.id===id && e.action===action).map(e=>e.tick);
  console.log("MOTOR "+JSON.stringify({mode,on,edge,bought,cards,trace,sound:sound.map(e=>[e.tick,e.id,e.action,e.key]),
    issues:issues.slice(0,4),count:issues.length}));
  expect(issues).toEqual([]);
  expect(cards).toEqual(["shop.buy:clippers","shop.buy:tonic"]);
  expect(w.things.list.filter(t=>t.id.startsWith("bought.")).map(t=>t.id).sort()).toEqual(["bought.1","bought.2"]);
  expect(times("clip.on")).toEqual([on]);
  expect(times("clip.off")).toEqual(mode==="switch"?[edge]:[]);
  expect(sound.filter(e=>e.id==="clip.buzz").map(e=>[e.tick,e.action,e.key])).toEqual([
    [on,"play","clip.buzz"],...(stopped?[[edge,"stop","clip.buzz"]]:[])
  ]);
  expect(sound.filter(e=>e.id==="clip.cut")).toEqual([]);
  expect(sound.filter(e=>e.id.startsWith("tonic.")).map(e=>[e.tick,e.id])).toEqual(mode==="other"?[]:[[edge,"tonic.open"]]);
  expect(w.shop.hair.salSidesCut).toBe(false);
},45000);
