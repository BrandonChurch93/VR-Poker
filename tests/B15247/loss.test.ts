// Isolated production controller → hands → table → shop → table.
// Supplied starting objects and stationary seated head; not a purchase,
// animated opponent, or a measured hardware reach. No writes after setup.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { stillInputs, type Vec3 } from "../../src/core/world";
import { add, sub, scale } from "../../src/hands/math";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { pinchPointLocal } from "../../src/hands/skeleton";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { tableSystem, TABLE, SEATS } from "../../src/scenes/table";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { COINS } from "../../src/shop/coins";

const bench = () => {
  const shop = shopSystem();
  const e = createEngine({ config, seed: 15247, mode: "live", preset: "night.later",
    systems: [handsSystem(tablePort), tableSystem(), shop] });
  const w = e.world;
  const [x, z] = SEATS.Donnie.at;
  w.men.Donnie.headDrawn = { p: [x, 1.2, z], q: [0,0,0,1], halfM: [.10,.13,.11], radiusM: .10 };
  const loose = (n: number, p: Vec3) => makeThing(w.things, "quarter", p, {
    id: "made.1." + n, owner: "You", data: { made: "made.1", from: "bought.1" },
  });
  const input = stillInputs(0, config);
  let at: Vec3 = [.215, .91, .06], closed = false, fist = false, lost = false;
  const off = add(pinchPointLocal("right"), GRIP_TO_WRIST);
  e.setSource(controllerHands(() => ({
    head: input.head, left: {grip:null,trigger:0,squeeze:0},
    right: {grip: lost ? null : { p: sub(at, off), q: [0,0,0,1] },
      trigger: Number(closed), squeeze: Number(fist && closed)},
  }),input));
  const reach = new Map<string,number>(), ask = new Map<string,number>(), took = new Map<string,number>();
  const hits = new Map<string,number>(), rest = new Map<string,number>();
  const step = () => {
    const t = w.tick;
    e.step(1);
    for (const h of w.things.happened) if (h.what === "hit" && h.on === "Donnie" && h.id.startsWith("made.")) hits.set(h.id,t);
    for (const c of w.things.list) if (hits.has(c.id) && c.asleep && c.where === "table" && !rest.has(c.id)) rest.set(c.id,t);
    for (const id of w.shop.coinReach?.ids ?? []) if (!reach.has(id)) reach.set(id,t);
    for (const id of w.shop.usedUp ?? []) {
      if (ask.has(id)) throw Error("duplicate request " + id);
      ask.set(id,t);
    }
    for (const row of w.shop.coinsTaken ?? []) for (const id of row.ids) took.set(id,row.tick);
  };
  const move = (p:Vec3,n:number) => {
    const start = at;
    for(let i=1;i<=n;i++){ at=add(start,scale(sub(p,start),i/n)); step(); }
  };
  return {w,shop,loose,move,step,hits,rest,reach,ask,took,
    close:(many=false)=>{closed=true;fist=many}, release:(missing:boolean)=>{lost=missing;closed=missing},
    report:()=>({hits:[...hits],rest:[...rest],reach:[...reach],ask:[...ask],took:[...took],
      count:w.shop.coinCount,throws:shop.heardByHands().filter(h=>h.by==="throw")})};
};

for (const mode of ["tracked","loss","pair","pair loss","regrip"] as const) it(mode+" over Donnie's shoulder",()=>{
  const b=bench(), {w,step,move}=b, many=mode.startsWith("pair"), loss=mode.includes("loss");
  const start: Vec3=[.215,TABLE.feltY+.000875,.06];
  const coins=[b.loose(1,[...start])];
  if(many) coins.push(b.loose(2,add(start,[.026,0,0])));
  const ids=coins.map(c=>c.id);
  move(start,35); move(start,8); b.close(many); move(start,14);
  expect(coins.map(c=>c.heldBy)).toEqual(ids.map(()=>"right"));
  const primary=coins.find(c=>c.id===w.hands.right.holds)!;
  // Vertical drop onto the top of the shoulder post, outside the head.
  // Both controls use the same stationary release position. The trigger
  // opening versus loss of tracking is the only change in the source.
  const above:Vec3=[.657,1.275,.045];
  move([.215,1.275,.06],45); move(above,55);
  let target=above;
  for(let i=0;i<3;i++){target=add(target,sub(above,primary.p));move(target,10)}
  move(target,10);
  const from=coins.map(c=>[...c.p]);
  const released=w.tick;
  b.release(loss);step();
  const stamps=coins.map(c=>c.data.quarterAt);
  console.log(mode,"release",JSON.stringify({from,released,stamps,tracked:w.hands.right.tracked}));
  expect(w.hands.right.tracked).toBe(!loss);
  expect(coins.map(c=>c.heldBy)).toEqual(ids.map(()=>null));
  expect(stamps).toEqual(ids.map(()=>loss?-1:released));
  while(w.tick<released+60)step();
  if(mode==="regrip"){
    const p:Vec3=[...primary.p];
    move(p,22);b.close();move(p,10);
    expect(w.hands.right.holds).toBe(primary.id);
    b.release(false);step();
  }
  while(w.tick<released+260)step();
  console.log(mode,JSON.stringify({...b.report(),final:coins.map(c=>[c.id,c.where,c.p])}));
  expect([...b.hits.keys()].sort()).toEqual(ids);
  expect([...b.rest.keys()].sort()).toEqual(ids);
  expect(b.report().throws.length).toBe(loss?0:1);
  const collect=!loss && mode!=="regrip";
  for(const c of coins){
    const id=c.id;
    expect(c.data.quarterAt).toBe(-1);
    if(collect){
      expect(b.reach.has(id)).toBe(true);
      expect(b.ask.get(id)!).toBeGreaterThanOrEqual(b.hits.get(id)!+COINS.gatherTicks);
      expect(b.rest.get(id)!).toBeLessThan(b.ask.get(id)!);
      expect(b.took.get(id)).toBe(b.ask.get(id)!+1);
      expect(c.where).toBe("away");
    }else{
      if(loss)expect(b.reach.has(id),"no reach on tracking loss").toBe(false);
      expect(b.ask.has(id)).toBe(false);
      expect(b.took.has(id)).toBe(false);
      expect(c.where).toBe("table");
    }
  }
  expect(w.shop.coinCount).toEqual({made:ids.length,gathered:collect?ids.length:0,inGlass:0});
});

it("a free fall into a standing glass retires the coin without a gather",()=>{
  const b=bench();
  const g=b.w.things.list.find(t=>t.kind==="glass" && t.owner==="You")!;
  const c=b.loose(1,add(g.p,[0,.15,0]));
  c.where="air";c.asleep=false;
  for(let i=0;i<200;i++)b.step();
  console.log("glass",JSON.stringify(b.report()));
  expect([c.where,c.data.inGlass,g.data.quarters]).toEqual(["away",g.id,1]);
  expect(b.w.shop.coinCount).toEqual({made:1,gathered:0,inGlass:1});
  expect(b.ask.size+b.reach.size+b.took.size).toBe(0);
});
