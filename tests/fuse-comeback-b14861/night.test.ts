// One live night. Only mouse events; no authored presses, moves, hand poses or state writes.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, dist, rot, sub } from "../../src/hands/math";
import { mouseHands, mouseKeys, type MouseDo, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { cardsAt, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { freePlaceNear, homeOf, standingLayTest } from "../../src/scenes/table/queries";
import { getHouseCardLayout } from "../../src/shop/card";
import { priceInStacks } from "../../src/shop/catalog";
import { KINDS } from "../../src/scenes/table/kinds";
import { workingEnd } from "../../src/shop/things";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";

const seats = ["You", "Donnie", "Vince", "Sal"] as const;
const limit = Math.round(config.shop.returnSeconds * config.clock.tickHz);
it("printed orders, a held lighter at a resting fuse, real returns, fold, payout and next ante", () => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, v = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect: 16/9, fovDegrees: eyesFovDegrees(config,16/9), ahead: sub(v.aim,v.from) });
  night.setSource(mouse);
  const view = () => w.game.view!;
  const byId = (id: string) => w.things.list.find(t => t.id === id)!;
  const bought = (kind: string) => w.things.list.find(t => t.kind === kind && t.data.bought === t.id)!;
  const holds = () => [w.hands.left.holds, w.hands.right.holds];
  const shop = () => night.set.shop.dispatchedEvents().map(e => e.event);
  const history: GameEvent[] = [], inputs: unknown[] = [], marks: unknown[] = [];
  const returns: {id:string;tick:number;man:unknown}[] = [];
  const jolts: {tick:number;p:Vec3;holds:ReturnType<typeof holds>;gap:number;at:Vec3;lit:unknown}[] = [];
  const row = () => cardsAt(w.things,"row","You");
  const mark = (label:string, info?:unknown) => marks.push([w.tick,label,holds(),info]);
  let monitor = () => {};
  const changes:unknown[] = [], burned:unknown[] = [], gone:unknown[] = [];
  const contacts:unknown[]=[], motion:unknown[]=[];
  let closest=Infinity;
  const seen=new Set<string>();
  let lastBurn="";
  function gap() {
    const t=bought("firecrackers");
    const [,height,length]=KINDS.firecrackers.size;
    const fuse=add(t.p,rot(t.q,[0,.0049*length/.088-height/2,length/2]));
    const wick=workingEnd(bought("lighter"))!.at;
    return {fuse,wick,screen:mouse.screenOf(wick),d:dist(wick,fuse)};
  }
  const step = (ticks:number, done = () => false) => {
    for (let i=0;i<ticks && !done();i++) {
      night.engine.step(1);
      if (w.hands.autoplay || w.hands.presses.some(p => p.includes("light_string") || p.startsWith("shop.buy:"))) throw Error("unexpected source");
      history.push(...w.game.happenings);
      for(const r of w.things.happened)
        if([r.id,r.on].some(id=>id && /^(card\.3$|card\.6$|house_card|bought\.|hand)/.test(id)))
          contacts.push([w.tick,{...r}]);
      if(w.tick>=1740&&w.tick<=1772)
        motion.push([w.tick,w.hands.right.holds,w.hands.right.wrist.p.slice(),...["house_card","card.3","card.6"].map(id=>byId(id).p.slice())]);
      if(w.shop.lighterLit && bought("firecrackers")?.where==="table" && bought("lighter")?.heldBy==="right") {
        const g=gap();
        if(g.d<closest) closest=g.d;
      }
      for (const r of w.things.happened) if (r.what==="came_back") returns.push({id:r.id,tick:w.tick,man:r.on});
      for (const j of w.shop.jolt ?? []) {
        const a = bought("firecrackers"), b = bought("lighter");
        jolts.push({tick:w.tick,p:[...j.p],holds:holds(),gap:gap().d,at:[...a.p],lit:w.shop.lighterThing});
      }
      const active=JSON.stringify(w.shop.burningStrings??[]);
      if(active!==lastBurn) {burned.push([w.tick,JSON.parse(active)]);lastBurn=active;}
      if(w.shop.gone.length) gone.push([w.tick,w.shop.gone.slice()]);
      for(const t of row()) if(t.asleep && t.where==="table" && !seen.has(t.id)) {
        const [a,b]=homeOf(w.things,t)!.at;
        if(Math.hypot(t.p[0]-a,t.p[2]-b)>.001) {
          seen.add(t.id);changes.push([w.tick,t.id,t.p.slice(),[a,b],holds(),byId("house_card").p.slice()]);
        }
      }
      monitor();
    }
  };
  let x=0,y=-.2;
  function send(e:MouseEvent) { mouse.push(w.tick,e); }
  function point(p:Vec3,n=24,rest=10,smooth=false) {
    const [a,b] = mouse.screenOf(p)!;
    inputs.push([w.tick,"point",a,b,n,rest,smooth]);
    expect(Math.max(Math.abs(a),Math.abs(b)), "in view "+p).toBeLessThanOrEqual(1);
    const x0=x,y0=y;
    for(let i=1;i<=n;i++) {
      const u=i/n, k=smooth?u*u*(3-2*u):u;
      x=x0+(a-x0)*k; y=y0+(b-y0)*k;
      send({type:"move",x,y}); step(1);
    }
    step(rest);
  }
  function button(down:boolean,n=2) { inputs.push([w.tick,"button",down]);send({type:down?"down":"up"});step(n); }
  function key(what:MouseDo,down:boolean) {
    const code=mouseKeys.keys.find(k=>k.do===what)!.codes[0]!;
    inputs.push([w.tick,code,down]);send({type:"key",code,down});
  }
  function tap(what:MouseDo,n=2,rest=10) { key(what,true);step(n);key(what,false);step(rest); }
  // Same smooth stack and fan carries as hands.qa5-fold-reply.
  function carry(id:string, p:Vec3, at:Vec3) {
    const side=id==="fan.You"?"right":"left";
    if(mouse.active()!==side) tap("switch",2,12);
    point(p,60,50,true);button(true,0);step(130,()=>w.hands[side].holds===id);
    expect(w.hands[side].holds).toBe(id);
    step(70);point(at,85,50,true);button(false,0);step(160,()=>!w.hands[side].holds);step(100);
    mark("carried "+id);
  }
  function wait(hand:number,what:string) {
    step(12000,()=>w.game.pending?.actor==="You" && w.game.pending.what===what);
    expect(w.game.pending).toMatchObject({actor:"You",what});
    expect(view().handNumber).toBe(hand);step(60);
  }
  function ante(hand:number) {
    wait(hand,"ante");
    const t=moneyOf(w.things,"You").filter(t=>t.kind==="stack" && t.where==="table" && !t.data.path)
      .sort((a,b)=>b.p[1]-a.p[1]||a.p[0]-b.p[0])[0]!;
    carry(t.id,t.p,[-.065,config.seat.tableHeightM,.074]);
    wait(hand,"turn");
    expect(history.filter(e=>e.kind==="ante_paid"&&e.seat==="You")).toHaveLength(hand);
  }
  function agree(label:string) {
    const deck=cardsOf(w.things);
    expect(new Set(deck.map(t=>t.id)).size).toBe(52);
    expect(new Set(deck.map(t=>String(t.data.rank)+t.data.suit)).size).toBe(52);
    for(const s of seats) {
      expect(worthOf(moneyOf(w.things,s)),label+s).toBe(view().seats[s].stacks);
      expect(deck.filter(t=>t.owner===s)).toHaveLength(5);
    }
    expect(worthOf(potOf(w.things))).toBe(view().potStacks);
    expect(row().map(t=>String(t.data.rank)+t.data.suit).sort()).toEqual(view().seats.You.cards.map(c=>c.rank+c.suit).sort());
    for(const t of row()) {
      expect([t.asleep,t.where,t.data.faceUp]).toEqual([true,"table",false]);
      const [a,b]=homeOf(w.things,t)!.at;
      expect.soft(Math.hypot(t.p[0]-a,t.p[2]-b),label+" "+t.id).toBeLessThanOrEqual(.001);
    }
    mark(label,{hand:view().handNumber,pot:view().potDollars,money:view().seats.You.dollars,row:row().map(t=>t.id)});
  }
  function click(press:string) {
    const r=getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.press===press)!;
    const [u,v,a,b]=r.uv;
    point(cardPointOfUv(cardPoseOfWorld(w)!, (u+a)/2,(v+b)/2));
    button(true);button(false);step(90);mark(press,w.shop.card.dollars);
  }
  function take(kind:string,side:"left"|"right") {
    const t=bought(kind);
    point(t.p);key("lean",true);step(60);point(t.p,18);point(t.p,6);
    button(true,1);step(150,()=>!!w.hands[side].holds);
    key("lean",false);step(90);mark("take "+kind,t.p.slice());
    expect(w.hands[side].holds).toBe(t.id);
  }
  try {
    ante(1);agree("before orders");
    const total=seats.reduce((sum,s)=>sum+view().seats[s].dollars,view().potDollars);
    if(mouse.active()!=="right") tap("switch");
    const home:Vec3=[...byId("house_card").p];
    point(home);button(true);step(100);tap("turn");step(60);tap("switch");button(false);step(40);
    for(const item of ["firecrackers","lighter"] as const) {
      expect(holds()).toEqual([null,"house_card"]);
      const cat=config.shop.items.find(x=>x.id===item)!.category;
      if(w.shop.card.category!==cat) click("shop.category:"+cat);
      click("shop.tile:"+item);click("shop.buy");click("shop.back");
    }
    tap("switch");button(true);tap("turn");tap("turn");tap("turn");point(home);button(false);step(120);
    step(5400,()=>!!bought("firecrackers")?.asleep&&!!bought("lighter")?.asleep);
    const a=bought("firecrackers"),b=bought("lighter");
    expect(holds()).toEqual([null,null]);
    expect(history.filter(e=>e.kind==="money_spent").map(e=>e.stacks)).toEqual([priceInStacks("firecrackers"),priceInStacks("lighter")]);
    for(const t of [a,b]) expect(t).toMatchObject({asleep:true,where:"table",heldBy:null});
    mark("served",[a.p.slice(),b.p.slice()]);agree("dealt");
    const saved=JSON.stringify(view().seats.You.cards),pot=view().potDollars;
    // Same physical placement as the first two felt observations. Only a resting fuse.
    take("firecrackers","right");
    point([-.12,config.seat.tableHeightM,.36]);
    const requested:[number,number]=[-.12,.36];
    mark("before release",{requested,clear:standingLayTest(w.things,a.id)?.(...requested),free:freePlaceNear(w.things,a.id,requested),held:a.p.slice()});
    let released=false;
    monitor=()=>{
      if(!a.heldBy&&!released) {
        released=true;
        mark("string release",{at:a.p.slice(),delta:Math.hypot(a.p[0]+.12,a.p[2]-.36)});
      }
    };
    button(false);step(420);monitor=()=>{};
    mark("laid",a.p.slice());
    expect(a).toMatchObject({asleep:true,where:"table",heldBy:null,data:{on:"felt"}});
    // With the long fuse pointing towards the seat the tip is below the
    // picture. Look down by dragging empty space, before taking the lighter.
    function moveTo(a:number,b:number,n:number) {
      const sx=x,sy=y;
      inputs.push([w.tick,"look",a,b,n]);
      for(let i=1;i<=n;i++) {
        x=sx+(a-sx)*i/n;y=sy+(b-sy)*i/n;
        send({type:"move",x,y});step(1);
      }
    }
    moveTo(.9,.95,5);button(true);moveTo(.9,.77,20);button(false,5);
    mark("look",mouse.screenOf(gap().fuse));
    expect(holds()).toEqual([null,null]);
    // Same handedness as hands.mouse-string: the right-hand wick points lower.
    take("lighter","right");
    expect(holds()).toEqual([null,b.id]);expect(jolts).toHaveLength(0);
    const far:Vec3=[...b.p], served:Vec3=[...a.p];
    point(gap().fuse);step(50);mark("unlit",gap());
    expect(w.shop.lighterLit).toBe(false);expect(jolts).toHaveLength(0);
    point(far);step(40);tap("tip");step(50);mark("flick",gap());
    expect(w.shop.lighterThing).toBe(b.id);
    expect(w.shop.lighterLit).toBe(true);
    expect(jolts).toHaveLength(0);
    const pieces=w.things.list.filter(t=>t.owner==="You" && (t.data.spot==="row"||t.data.spot==="pile"));
    const records=pieces.map(t=>({id:t.id,kind:t.kind,spot:t.data.spot,p:[...t.p] as Vec3,max:0,home:-1,jolt:-1}));
    monitor=()=>{
      for(const r of records) {
        const t=byId(r.id),d=dist(t.p,r.p);
        if(typeof t.data.jolt==="number") r.jolt=t.data.jolt;
        r.max=Math.max(r.max,d);
        if(r.max>.05&&r.home<0&&d<=.005&&t.asleep&&t.where==="table") r.home=w.tick;
      }
    };
    point(served);step(40);mark("middle",gap());
    expect.soft(jolts,"middle").toHaveLength(0);
    point(gap().fuse);step(60);mark("end",gap());
    expect(jolts).toHaveLength(1);
    const bang=jolts[0]!;
    expect(bang.holds).toEqual([null,b.id]);expect(bang.lit).toBe(b.id);
    expect(bang.gap).toBeLessThanOrEqual(.04);
    expect(dist(bang.p,bang.at)).toBeLessThanOrEqual(.001);
    step(limit+240);monitor=()=>{};
    const jumped=records.filter(r=>r.max>.05);
    mark("jolt and recovery",records);
    for(const r of jumped) {
      const t=byId(r.id), rows=returns.filter(h=>h.id===r.id&&h.tick>bang.tick);
      expect.soft(r.jolt,r.id).toBeGreaterThanOrEqual(bang.tick-1);
      expect.soft(rows,r.id).toHaveLength(1);expect.soft(seats.slice(1),r.id).toContain(rows[0]?.man);
      expect.soft(r.home,r.id).toBeGreaterThanOrEqual(rows[0]?.tick??Infinity);
      expect.soft(r.home-(rows[0]?.tick??-Infinity),r.id).toBeLessThanOrEqual(limit);
      expect.soft([t.owner,t.data.spot,t.asleep,t.where],r.id).toEqual(["You",r.spot,true,"table"]);
      expect.soft(dist(t.p,r.p),r.id).toBeLessThanOrEqual(r.kind==="card"?.001:.005);
    }
    expect(JSON.stringify(view().seats.You.cards)).toBe(saved);expect(view().potDollars).toBe(pot);
    agree("after recovery");
    expect(w.shop.burningStrings).toHaveLength(0);
    expect(night.set.shop.engine().buying.looseItems.map(i=>i.uid)).not.toContain(a.id);
    mark("retirement",{id:a.id,where:a.where,burn:w.shop.burningStrings});
    expect.soft(a.where).toBe("away");
    point([.24,config.seat.tableHeightM,.32]);button(false);step(120);
    mark("released");expect(holds()).toEqual([null,null]);
    carry("fan.You",tablePort.shape(w,"fan.You")!.p,[0,config.seat.tableHeightM,.06]);
    step(12000,()=>history.some(e=>e.kind==="hand_ended"));
    const end=history.find(e=>e.kind==="hand_ended")!;
    expect(seats.reduce((n,s)=>n+end.dollarsAfter[s],0)).toBe(total-(priceInStacks("firecrackers")+priceInStacks("lighter"))*config.game.stackValue);
    ante(2);agree("second deal");
    expect(history.some(e=>e.kind==="move"&&e.seat==="You"&&e.move==="fold")).toBe(true);
    const order=["pot_ended","pot_pushed","hand_ended","deal_started","deal_done"];
    expect(history.filter(e=>order.includes(e.kind)).map(e=>e.kind)).toEqual(["deal_started","deal_done",...order]);
    expect(shop().filter(e=>e==="use.firecrackers.string")).toHaveLength(1);
    expect(jolts).toHaveLength(1);
    expect(jumped.map(r=>r.kind)).toEqual(expect.arrayContaining(["card","stack","roll"]));
  } finally {
    console.log("CONTACT",JSON.stringify({motion,contacts}));
    console.log("FUSE",JSON.stringify({tick:w.tick,holds:holds(),pending:w.game.pending,shop:shop(),heard:night.set.shop.heardByHands(),marks,jolts,returns,changes,burned,gone,closest,
      game:history.filter(e=>["money_spent","ante_paid","move","pot_ended","pot_pushed","hand_ended","deal_started","deal_done"].includes(e.kind)),inputs}));
  }
},240000);
