// Independent continuation control derived from tests/shop.darts-live-gap.test.ts.
// Not a substitute for the strict, two-release controller experiment.
import assert from "node:assert/strict";
import { eyesFovDegrees, gameViews } from "../../../src/capture/views";
import { startNight } from "../../../src/capture/worldtake";
import { config } from "../../../src/core/config";
import type { Vec3 } from "../../../src/core/world";
import { sub } from "../../../src/hands/math";
import { mouseHands } from "../../../src/hands/sources/mouse";
import { tablePort } from "../../../src/hands/table-port";
import { getHouseCardLayout } from "../../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../../src/shop/touch";
import { readTheList } from "../../../src/sound/testing/listread";


async function run(man:"Sal"|"Donnie"){
  const log:any={man,events:[],moves:[],shots:[],hits:[]};
  const night=startNight({preset:"night.later",seed:2,mode:"live",byHands:true,autoplay:false});
  const {engine}=night,w=engine.world;
  const v=gameViews["room.v1"],aspect=16/9;
  const mouse=mouseHands(config,tablePort,{aspect,fovDegrees:eyesFovDegrees(config,aspect),ahead:sub(v.aim,v.from)});
  night.setSource(mouse);
  const get=(id:string)=>w.things.list.find(t=>t.id===id)!;
  const money=()=>w.game.view!.seats.You.dollars;
  const cards=()=>w.game.view!.seats.You.cards.map(c=>c.rank+":"+c.suit).join(",");
  let x=0,y=-.2,watch="",pot=0,paid=0;
  function step(n=1){
    for(let i=0;i<n;i++){
      const hand=w.hands.right.holds;
      engine.step(1);
      if(hand?.startsWith("bought.") && get(hand).where==="air" && w.hands.right.holds!==hand)log.shots.push([w.tick,hand]);
      for(const e of w.things.happened)if(e.what==="hit" && e.id.startsWith("bought."))log.hits.push([w.tick,e.id,e.on]);
      for(const e of w.game.happenings)if(["move","move_refused","money_spent","ante_paid","cards_swapped"].includes(e.kind))log.events.push(structuredClone(e));
      for(const m of w.hands.moves)log.moves.push([w.tick,structuredClone(m)]);
      for(const s of w.shop.spends){assert.deepEqual([s.what,s.stacks,s.to],["darts",2,"house"]);paid++;}
      if(watch)assert(cards()===watch && w.game.view?.potDollars===pot && w.game.pending?.actor==="You" && w.game.pending.what==="turn");
    }
  }
  const wait=(done:()=>boolean)=>{for(let i=0;i<5000&&!done();i++)step();assert(done(),"stalled "+w.tick)};
  const move = (a: number, b: number, n = 20) => {
    if (Math.max(Math.abs(a), Math.abs(b)) > 1) throw Error("off screen at " + w.tick);
    for (let i = 1; i <= n; i++) {
      mouse.push(w.tick, { type: "move", x: x + (a - x) * i / n, y: y + (b - y) * i / n });
      step();
    }
    x = a; y = b;
  };
  const point = (p: Vec3, n = 20) => move(...mouse.screenOf(p)!, n);
  const press = (down: boolean, n = 1) => { mouse.push(w.tick, { type: down ? "down" : "up" }); step(n); };
  const key = (code: string, down: boolean, n = 1) => { mouse.push(w.tick, { type: "key", code, down }); step(n); };
  const tap = (code: string, n: number) => { key(code, true); key(code, false, n); };
  const right = () => { if (mouse.active() !== "right") tap("Tab", 20); };
  const ante = () => {
    wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
    const stack = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
      .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0];
    point(stack.p); step(32); press(true, 110);
    assert.equal(w.hands[mouse.active()].holds,stack.id);
    point([0, config.seat.tableHeightM, .1]); step(135); press(false);
    wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn");
    assert.equal(w.game.view!.seats.You.cards.length,5);
    watch = cards(); pot = w.game.view!.potDollars;
    right();
  };
  const click = (name: string) => {
    const [l, t, r, b] = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(a => a.press === name)!.uv;
    point(cardPointOfUv(cardPoseOfWorld(w)!, (l + r) / 2, (t + b) / 2));
    step(10); press(true, 8); press(false, 90);
  };
  const buy = (order: number) => {
    const priceFrom = money(), lay: Vec3 = [...get("house_card").p];
    point(lay); step(20); press(true, 60); tap("KeyF", 60); tap("Tab", 10); press(false, 30);
    if (w.shop.card.category !== "Fun and games") click("shop.category:Fun and games");
    click("shop.tile:darts"); click("shop.buy"); click("shop.back");
    tap("Tab", 10); press(true, 30); point([lay[0], .745, lay[2]], 40); step(20); press(false, 90);
    assert.equal(get("house_card").where,"table");
    const uid = "bought." + order;
    const fresh = () => w.things.list.filter(t => t.data.bought === uid && t.kind === "dart");
    wait(() => fresh().length === 3 && fresh().every(t => t.asleep));
    step(12);
    assert.deepEqual([paid, money(), fresh().every(d => d.owner === "You")],[order, priceFrom - 20, true]);
    return fresh().map(d => d.id);
  };
  const pick = (id: string, settle = 0) => {
    point(get(id).p, 24); step(10); key("KeyE", true, 60);
    point(get(id).p, 18); step(10); point(get(id).p, 6); step(10);
    press(true);
    for (let i = 1; i < 120 && get(id).where !== "hand"; i++) step();
    assert.equal(w.hands.right.holds,id);
    step(settle); key("KeyE", false, 90);
  };
  const uses = () => night.set.shop.dispatchedEvents().map(e => e.event).filter(e => e.startsWith("use.darts."));
  const sound = (id: string, source: string) => w.sound.events.some(e => e.id === id && e.source === source);
  const release = (id: string) => {
    press(false);
    wait(() => get(id).where === "away" || (get(id).asleep && get(id).where === "floor"));
    wait(() => !w.shop.dartHeld?.some(d => d.id === id));
    step(16);
  };
  try{
    ante(); const id=buy(1)[0]!;
    pick(id); point(w.men[man].headDrawn!.p,24);step(30);point(w.men[man].headDrawn!.p,2);step(4);release(id);
    log.uses=uses(); log.sound=man==="Sal"?"catch.palm":"darts.bounce";
    log.audible=sound(log.sound,man); log.atKnock={tick:w.tick,cards:watch,pot,money:money(),call:w.game.view!.toCallStacks};
    assert.equal(log.atKnock.call,0);
    watch="";tap("Space",50);
    wait(()=>w.game.pending?.actor==="You" && w.game.pending.what==="draw");
    log.draw={tick:w.tick,cards:cards(),pot:w.game.view!.potDollars,money:money()};
    assert.deepEqual(log.uses,["use.darts.hit."+man.toLowerCase()]);assert(log.audible);
    assert(log.shots.length===1 && log.hits.some(([t,d,m]:any[])=>d===id && m===man && t>log.shots[0][0]));
    assert.deepEqual(log.events.filter((e:any)=>e.kind==="move" && e.seat==="You").map((e:any)=>e.move),["check"]);
    assert(!log.events.some((e:any)=>e.kind==="move_refused"));
    assert.equal(log.moves.filter(([,m]:any[])=>m.do==="knock").length,1);
    assert.equal(money(),170);assert.equal(cards(),log.atKnock.cards);
    log.pass=true;
  }finally{console.log(JSON.stringify(log));}
}
console.log((await readTheList()).said);
for(const man of ["Sal","Donnie"] as const)try{await run(man)}catch(e){console.error(e);process.exitCode=1}
