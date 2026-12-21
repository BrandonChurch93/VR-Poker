// Reproduce the canceled-at-2781, released-at-5824 case in ordinary engine steps.
// Input source adapted from tests/shop.vincekeeps.test.ts. No browser or pixels.
import * as THREE from "three";
import { expect, it } from "vitest";
import { markStandIn } from "../../src/core/parts";
import { clockNumbers } from "../../src/core/config";
import { emptyWorld, type Stage } from "../../src/core/world";
import { createRandom } from "../../src/core/random";
import { makeThing } from "../../src/scenes/table/things";
import { serveOrder, stepBought } from "../../src/scenes/table/bought";
import { buildShopScene } from "../../src/shop/draw3d";
import { createShopEngine } from "../../src/shop/engine";
import { middleOfModel } from "../shop.things-helper";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Inputs, InputSource, Thing, Vec3, World } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { TABLE } from "../../src/scenes/table/layout";
import type { BallBack } from "../../src/shop/ballback";
import { keepStep, newKeepMemory, vinceKeptOf } from "../../src/shop/vincekeeps";
import { aimedTurn, standOff } from "../shop.spray-aim";

interface Lead { side: HandSide; from: number; ticks: number; hold: number; to: Vec3 }
const nightByHands = (press: string) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: Lead | null = null;
  const extra: string[] = [];
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push(press);
      if (extra.length > 0) inputs.presses.push(...extra.splice(0, extra.length));
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands[lead.side];
        const p = hand.wrist.p;
        if (k >= lead.ticks && k < lead.ticks + lead.hold) {
          const h = (k - lead.ticks) / lead.hold;
          hand.pinch = h >= 1 / 6 && h < 1 / 3 ? 1 : 0;
        }
        const q = u >= 0.5 ? aimedTurn(w, lead.side, lead.to, "Vince") ?? hand.wrist.q : hand.wrist.q;
        hand.wrist = { p: [p[0] + (lead.to[0] - p[0]) * u, p[1] + (lead.to[1] - p[1]) * u, p[2] + (lead.to[2] - p[2]) * u], q };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  return { night, world, hands, press: (p: string) => extra.push(p), leadAndWorkOnce: (side: HandSide, to: Vec3, ticks: number, hold: number) => (lead = { side, from: n, ticks, hold, to }) };
};


const clock = clockNumbers();
type Release = BallBack & { overflow?: {id:string}; returnedAt?: number };

function drawer() {
  const stage: Stage = { root: new THREE.Group(), scene: new THREE.Scene(), tier:"rough",
    camera:new THREE.PerspectiveCamera(), standIn: (id,o) => markStandIn(id,o) };
  const shop = buildShopScene(stage, { config,clock,random:createRandom(1987) }, { createCanvas:()=>null });
  return { shop, models(w: World) {
    shop.draw(w, { tick:w.tick-1, tier:"rough", frame:-1, next:null, seed:1987, diagnostic:"none", shutter:0, captions:false },
      {open:false,pickedUpTonight:false,category:"Buy it again",view:"grid",selectedItemId:null,hoveredItemId:null},500);
    const rows = stage.root.getObjectByName("shop.active.props")!.children.filter(m=>m.visible && m.userData.thingId);
    expect(new Set(rows.map(m=>m.userData.thingId)).size).toBe(48);
    expect(rows).toHaveLength(48);
    return rows;
  } };
}

it("makes a new claim only on the actual hand-end step after the original single wakes and settles", () => {
  const n = nightByHands("shop.buy:hairspray");
  const { night, world, hands } = n;
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  if (id === null) throw new Error("the hairspray was not served in 2,400 ticks");
  night.engine.step(120);
  hands.add([{ do: "take", hand: "left", thing: id }]);
  night.engine.step(150);
  const short = standOff(world, "Vince");
  const thing = (): Thing => world.things.list.find((x) => x.id === id)!;

  const {shop,models}=drawer();
  const view = () => models(world).filter(m=>m.userData.thingId===id);
  const snap = (p:Vec3) => {
    const rows=view();
    expect(rows).toHaveLength(1);
    p.forEach((x,i)=>expect(middleOfModel(rows[0]!)[i]).toBeCloseTo(x,8));
  };
  const empty = () => expect(view()).toHaveLength(0);
  const singles:Thing[]=[];
  const kept = () => vinceKeptOf(world)[0]!;
  const back = () => (world.shop as {back?: Release[]}).back?.find(b=>b.id===id);
  let cancellation=-1, returned=-1;
  try {
    for(let round=0;round<3;round++){
      n.leadAndWorkOnce("left",short,40,90);
      for(let i=0;i<400;i++){
        if(round===2 && i===44){
          expect(world.tick).toBe(1942);
          for(let row=0;row<9 && singles.length<48;row++) for(let col=0;col<21 && singles.length<48;col++){
            const p: Vec3 = [-.31+.031*col,TABLE.feltY+.008,-.19+.082*row];
            if(Math.hypot(p[0],p[2])>.44 || world.things.list.some(t=>t.where!=="away" && !t.data?.made && Math.hypot(t.p[0]-p[0],t.p[2]-p[2])<.10))continue;
            const k="made."+(singles.length+1);
            singles.push(makeThing(world.things,"firecracker",p,{id:k,where:"table",owner:"You",data:{made:k,path:false}}));
          }
        }
        night.engine.step(1);
        if(world.tick===1955){
          expect(world.shop.taken).toEqual([id]);
          expect(kept().overflow?.id).toBe("made.48");
          snap(thing().p);
        }
      }
    }
    expect(singles).toHaveLength(48);
    for(let i=0;i<6000;i++){
    const pend = world.game.pending as unknown as { actor: string; what: string } | null;
    if (i % 60 === 0 && pend && pend.actor === "You") n.press(pend.what === "draw" ? 'move:{"do":"knock"}' : pend.what === "ante" ? 'move:{"do":"push_stacks","stacks":1}' : 'move:{"do":"cards_past_line","cards":[0,1,2,3,4]}');
      night.engine.step(1);
      const tick=world.tick-1;
      if(tick===2780)expect(singles[47]!.asleep).toBe(true);
      if(!back() && !kept()?.overflow && cancellation<0){
        cancellation=tick;
        expect(singles[47]!.asleep).toBe(false);
        empty();
      }
      if(cancellation>=0 && !back())expect(kept()).not.toHaveProperty("overflow");
      if(tick===5823)empty();
      const sent=back();
      if(!sent)continue;
      returned=tick;
      console.log({id,cancellation,returned,back:sent,asleep:singles.filter(t=>t.asleep).length,visible:view().length});
      expect(cancellation).toBe(2781);
      expect(returned).toBe(5824);
      expect(singles.every(t=>t.asleep)).toBe(true);
      expect(thing().where).toBe("away");
      expect(vinceKeptOf(world)).toHaveLength(0);
      snap(sent.p);
      snap(sent.p);
      expect(sent.returnedAt).toBe(tick);
      expect(sent.overflow?.id).toBe("made.48");
      night.engine.step(1);
      expect(back()).toBeUndefined();
      expect(thing().where).toBe("air");
      snap(thing().p);
      break;
    }
    expect(returned).toBe(5824);
  }finally{shop.dispose()}
},60000);

// Controlled ownership edges for the same release path; no stale claim
// after a one-step wake and no priority grant to a different made ID.
function fixture() {
  const w=emptyWorld(config,1987), e=createShopEngine();
  e.buyDirect("hairspray");
  e.advanceTicks(10*clock.tickHz);
  w.tick=e.tick;
  e.syncWorld(w);
  const uid=e.buying.purchaseHistory.at(-1)!.uid;
  const can=serveOrder(w.things,uid,"hairspray",w.tick,w.tick,clock)[0]!;
  can.where="hand";can.data.path=false;can.heldBy="left";w.hands.left.holds=uid;
  const others=Array.from({length:48},(_,i)=>{
    const id="made."+(i+1);
    return makeThing(w.things,"firecracker",[.01*i,.744,.05],{id,owner:"You",where:"table",data:{made:id,path:false}});
  });
  const last=others[47]!, mem=newKeepMemory(), start=w.tick;
  function step(over=false){
    const tick=w.tick;
    if(tick>start)e.advanceTicks(1);
    stepBought(w,tick,clock);
    if(tick>start)w.hands.left.holds=null;
    e.readWorld(w);
    const k=keepStep(w,tick,mem,tick===start?[uid]:[],over,TABLE.feltY,TABLE.feltRadius);
    e.keptOfTick(k.orders,k.taken,k.back,k.changed?mem.kept:null);
    e.syncWorld(w);
    w.tick++;
    return k.back[0] as Release|undefined;
  }
  step();step();
  expect(mem.kept[0]!.overflow?.id).toBe(last.id);
  last.asleep=false;step();
  expect(mem.kept[0]).not.toHaveProperty("overflow");
  last.asleep=true;
  return {w,mem,can,last,step};
}

it("requires a preceding clear observation and consumes the new right once",()=>{
  expect(fixture().step(true)).not.toHaveProperty("overflow");
  const {step,mem,last}=fixture();
  step();
  expect(mem.kept[0]).not.toHaveProperty("overflow");
  const row=step(true)!;
  expect(row.overflow?.id).toBe(last.id);
  expect(mem).toEqual(newKeepMemory());
  expect(step(true)).toBeUndefined();
});

const changes:Record<string,(f:ReturnType<typeof fixture>)=>void>={
  allActive:({w})=>{for(const t of w.things.list)if(t.data.made)t.asleep=false},
  reused:({mem})=>{mem.kept[0]!.since++},
  missing:({w,last})=>{w.things.list.splice(w.things.list.indexOf(last),1)},
  waking:({last})=>{last.asleep=false},
  translation:({last})=>{last.v[1]=.1},
  spin:({last})=>{last.w[0]=.1},
  grip:({last})=>{last.heldBy="right";last.where="hand"},
  handOnly:({last,w})=>{w.hands.right.holds=last.id},
  path:({last})=>{last.data.path=true},
  print:({last})=>{last.kind="print"},
  newMember:({last})=>{last.id="made.900"},
  newOwner:({last})=>{last.data.bought="bought.70"},
  sourceCollision:({can,w})=>{w.things.list.push({...can})},
  memberCollision:({last,w})=>{w.things.list.push({...last})},
  sourceReassigned:({can})=>{can.data.bought="bought.99"},
  competing:({w})=>{w.shop.kept!.push({...w.shop.kept![0]!,id:"bought.200"})},
};
it.each(Object.keys(changes))("denies a fresh return claim on %s",name=>{
  const f=fixture();f.step();changes[name]!(f);
  expect(f.step(true)).not.toHaveProperty("overflow");
});

it("never recovers after a one-step ownership break even when the roster is restored",()=>{
  const f=fixture();
  const before=f.can.data.bought;
  f.can.data.bought="bought.50";f.step();f.can.data.bought=before;
  f.step();f.step();
  expect(f.step(true)).not.toHaveProperty("overflow");
});

it("a promoted single or stale return at draw time cannot consume the slot",()=>{
  const f=fixture();f.step();
  const row=f.step(true)!;
  const {shop,models}=drawer();
  try{
    const shown=()=>models(f.w).some(m=>m.userData.thingId===row.id);
    expect(shown()).toBe(true);
    f.last.v[0]=.2;
    expect(shown()).toBe(false);
    f.last.v[0]=0;
    f.w.tick++;
    expect(shown()).toBe(false);
  }finally{shop.dispose()}
});

it("can end on the release itself; the previous clear observation survives a plain data copy but not a new night",()=>{
  const {w,mem,step,last,can}=fixture();
  step();
  const end=w.tick;
  const copy=structuredClone(mem);
  const give=(m:typeof mem)=>keepStep(w,end,m,[],true,TABLE.feltY,TABLE.feltRadius);
  const reset=newKeepMemory();
  expect(reset).toEqual({kept:[]});
  expect(give(reset).back).toEqual([]);
  expect(give(copy).back).toMatchObject([{id:can.id,returnedAt:end,overflow:{id:last.id}}]);
  expect(copy).toEqual(reset);
  const sent=step(true)!;
  expect(sent.returnedAt).toBe(end);
  expect(mem).toEqual(reset);
  const {shop,models}=drawer();
  try {
    const ids=models(w).map(m=>m.userData.thingId).sort();
    expect(ids).toEqual(w.things.list.filter(t=>t===can || (t.data.made && t!==last)).map(t=>t.id).sort());
  } finally {shop.dispose()}
});

it("an order with no original omission cannot acquire one on any later wake",()=>{
  const {w,can,last}=fixture();
  const m=newKeepMemory();
  w.things.list.splice(w.things.list.indexOf(last),1);
  delete w.shop.kept;
  can.where="hand";can.heldBy="left";w.hands.left.holds=can.id;
  const take=keepStep(w,w.tick++,m,[can.id],false,TABLE.feltY,TABLE.feltRadius);
  expect(take.taken).toEqual([can.id]);
  expect(m.kept[0]).not.toHaveProperty("overflow");
  w.things.list.push(last);
  can.where="away";can.heldBy=null;w.hands.left.holds=null;
  for(let i=0;i<5;i++){
    w.shop.kept=structuredClone(m.kept);
    last.asleep=i!==1;
    const result=keepStep(w,w.tick++,m,[],i===4,TABLE.feltY,TABLE.feltRadius);
    if(i===4){
      expect(result.back).toHaveLength(1);
      expect(result.back[0]).not.toHaveProperty("overflow");
    }
  }
});

it.each(["new order", "owner", "missed tick", "foreign back", "other hand", "other man", "different made row"])(
  "discards the observation after %s even if pressure looks clear later",change=>{
    const {w,can,last,step}=fixture();
    step();
    const copy=structuredClone(w);
    switch(change){
      case "new order": w.shop.bought[0]!.tick++; break;
      case "owner": last.owner="Vince"; break;
      case "missed tick": w.tick++; break;
      case "foreign back": Object.assign(w.shop,{back:[{id:"bought.301",p:[0,1,0],v:[1,1,1]}]}); break;
      case "other hand": w.hands.right.holds=can.id; break;
      case "other man": w.shop.dartHeld=[{id:"bought.201",man:"Sal",from:[0,1,0],q:[0,0,0,1],since:w.tick-2}]; break;
      case "different made row": last.data.made="made.903"; break;
    }
    step();
    Object.assign(w,{shop:copy.shop,hands:copy.hands});
    last.owner="You";last.data.made=last.id;
    step();step();
    expect(step(true)).not.toHaveProperty("overflow");
  });
