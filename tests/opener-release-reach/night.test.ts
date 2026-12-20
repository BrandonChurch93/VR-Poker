// B14854: B14827 original native gestures through opener lay. The blocked
// pointer and slip are reported separately, not treated as a free target.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { HandSide, Thing, Vec3 } from "../../src/core/world";
import { add, sub, dist, rot } from "../../src/hands/math";
import { mouseHands, mouseKeys, type MouseDo } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { clearances, skinDepth, thumbFromSeat, underFelt, handsBench } from "../../src/hands/bench";
import { gripFor, isWrapped } from "../../src/hands/grips";
import { moreOf } from "../../src/hands/system";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { HAND, handPoints } from "../../src/hands/skeleton";
import { BEER, capPointOf } from "../../src/scenes/table/beer";
import { freePlaceNear, reachOf } from "../../src/scenes/table/queries";
import { cardStateOfWorld } from "../../src/shop/touch";

beforeAll(async () => { await readTheList(); });
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const SIDES = ["left", "right"] as const;


it.each(SIDES)("opener release, %s retake at rest, release and physical ante", (route) => {
  const night = startNight({ preset: "night.later", seed: 1987, mode:"live", byHands:true, autoplay:false });
  const w = night.engine.world, world = w;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  // the page's own picture (src/capture/api.ts, startGame)
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  night.setSource(mouse);

  while (w.tick < 7200 && w.game.pending?.actor !== "You") night.engine.step(1);
  expect(w.game.pending).toMatchObject({actor:"You",what:"ante"});
  const wager = () => JSON.stringify([w.game.pending,w.game.stepNumber,w.game.view!.seats.You.dollars,w.game.view!.potDollars]);
  const before = wager();
  const dollars=w.game.view!.seats.You.dollars, pot=w.game.view!.potDollars;
  const arms={left:0,right:0}, heldRight=new Set<string>();
  const { checks } = config.hands, hz = config.clock.tickHz;
  const table = handsBench({real:true, seed:1987}).table;
  const money = "stack.You.14";
  const stats = (core:string, goal:[number,number]) => ({
    core, goal, grab:-1, up:-1, release:-1, sleep:-1, held:0, full:0, blend:0,
    depth:0, thumb:0, error:0, drift:0, rest:null as Vec3|null,
  });
  const bottle = stats("beer bottle",[-.15,.38]), tool = stats("bottle opener",[-.025,.405]);
  let retaking=false;
  const second=stats("bottle opener",[-.025,.405]);
  const trace:unknown[]=[];
  const otherMotion:Record<string,number>={};
  const still=new Map<string,Vec3>();
  let phase = "case", hands=Infinity, head=Infinity, arm=0, speed=0, felt=0;
  let near=0, pop=-1, payment=-1, payUp=-1, closest=Infinity;
  const events:unknown[]=[], moves:unknown[]=[], paid:number[]=[], cues:unknown[]=[], told:unknown[]=[];
  const faults:Record<string,unknown>={}, proxy:Record<string,unknown>={};
  const bad=(why:string,info?:unknown)=>{ faults[why] ??= {tick:w.tick,phase,info}; };
  const previous=SIDES.map(s=>[...w.hands[s].wrist.p] as Vec3);
  function measure(t:Thing, a:ReturnType<typeof stats>) {
    const side=retaking && t===opener ? route : "left";
    const h=w.hands[side], m=moreOf(w)[side];
    if(t.heldBy || h.holds===t.id) {
      if(t.heldBy!==side || h.holds!==t.id || a.release>=0) bad(a.core+" ownership");
      if(a.grab<0) { a.grab=w.tick; events.push([a.grab,"take",t.id,t.p.slice()]); }
      a.held++;
      const shape=tablePort.shape(w,t.id);
      if(!shape || !m.thingInHand || gripFor(side,shape).core!==a.core ||
         (isWrapped(shape) && !m.wrapped)) bad(a.core+" missing or fallback");
      a.depth=Math.max(a.depth,1000*skinDepth(w,side,table));
      if(a.held<=9) events.push([w.tick,"closure",t.id,h.gripBlend,
        1000*skinDepth(w,side,table),m.wrapped,m.thingInHand?.p.slice(),h.curl.slice()]);
      const seat=thumbFromSeat(w,side,table);
      if(seat!==null) { a.full++; a.thumb=Math.max(a.thumb,1000*seat); }
      else a.blend=w.tick-a.grab+1;
      if(!(a.blend<=Math.round(checks.blendInSeconds*hz))) bad(a.core+" blend");
      if(!(a.depth<=checks.skinDeepMm)) bad(a.core+" depth",a.depth);
      if(!(a.thumb<=checks.thumbSeatMm)) bad(a.core+" thumb",a.thumb);
    } else if(a.grab>=0) {
      const err=1000*Math.hypot(t.p[0]-a.goal[0],t.p[2]-a.goal[1]);
      if(a.release<0) {
        if(a.up<0) bad(a.core+" early drop");
        a.release=w.tick;
        events.push([w.tick,"release",t.id,t.p.slice(),err]);
      }
      if(t.where==="table" && t.asleep && !a.rest) {
        a.sleep=w.tick; a.rest=[...t.p];
        events.push([w.tick,"sleep",t.id,a.rest,err]);
      }
      a.error=Math.max(a.error,err);
      if(a.rest) a.drift=Math.max(a.drift,1000*dist(a.rest,t.p));
      // Keep raw target error, including the table displacement and settling.
      if(!(a.drift<=checks.returnToleranceMm) || t.data.byX!==undefined) bad(a.core+" shove");
    }
  }
  function step(ticks:number) {
    for(let i=0;i<ticks;i++) {
      const tick=w.tick;
      night.engine.step(1);
      const h=w.hands, gaps=clearances(w), beer=kinds("beer_bottle")[0];
      if(h.right.holds) heldRight.add(h.right.holds);
      hands=Math.min(hands,gaps.hands); head=Math.min(head,gaps.head);
      felt=Math.max(felt,underFelt(w,table));
      if(!(hands>0 && head>0 && felt<=1e-6)) bad("clearance",{gaps,felt});
      if(h.autoplay || h.presses.length || w.shop.serve || cardStateOfWorld(w,config).open ||
         night.set.shop.cardTouch().presses.length) bad("manual/menu");
      if(payUp<0 && wager()!==before) bad("early poker change");
      const by=phase==="ante"?"left":retaking?route:"left";
      const id=phase==="ante"?money:phase==="case"?beer?.id:opener.id;
      if(h[by==="left"?"right":"left"].holds || (h[by].holds && h[by].holds!==id))
        bad("unexpected hold",[h.left.holds,h.right.holds]);
      if(phase==="lay"||phase==="relay") {
        for(const o of w.things.list) {
          const p=still.get(o.id);
          if(p && dist(o.p,p)>1e-6) {
            otherMotion[o.id]=Math.max(otherMotion[o.id]??0,dist(o.p,p));
            bad("moved "+o.id,otherMotion[o.id]);
          }
        }
        const wrist=h[by].wrist.p, shoulder=add(shoulderOf(by,config),sub(h.head.p,seatHead));
        trace.push([w.tick,phase,by,h[by].holds,dist(wrist,shoulder),dist(wrist,previous[by==="left"?0:1]!)*hz,
          wrist.slice(),h.head.p.slice(),opener.p.slice(),opener.asleep,opener.q.slice(),h[by].wrist.q.slice()]);
      }
      for(const [j,s] of SIDES.entries()) {
        const a=h[s], p=a.wrist.p;
        if(!a.tracked) bad("untracked "+s);
        const reach=dist(p,add(shoulderOf(s,config),sub(h.head.p,seatHead)));
        arm=Math.max(arm,reach); arms[s]=Math.max(arms[s],reach);
        speed=Math.max(speed,dist(p,previous[j]!)*hz); previous[j]=[...p];
        if(!(reach<=SLEEVE.upperArmM+SLEEVE.forearmM+1e-6)) bad("reach "+s+" "+phase,{reach,p:p.slice(),hold:a.holds});
        if(!(speed<=2.2+1e-5)) bad("speed",speed);
        const pts=handPoints(s,a.wrist,a.pinch,a.curl,moreOf(w)[s].around??0);
        // Conservative bounds, kept separate from direct hand/head/held measurements.
        for(const o of w.things.list) {
          if(o.where!=="table") continue;
          const check=(v:Vec3,r:number,name:string)=>{
            const gap=reachOf(o,v)-r;
            if(gap<0) proxy[s+":"+o.id] ??= {tick:w.tick,phase,name,gap};
          };
          check(pts.wrist,HAND.wristRadius,"wrist");
          pts.tips.forEach((v,k)=>check(v,HAND.tipRadius,"tip"+k));
          pts.knuckles.forEach((v,k)=>check(v,HAND.knuckleRadius,"knuckle"+k));
        }
      }
      if(beer) measure(beer,bottle);
      measure(opener,retaking?second:tool);
      if(beer && pop<0 && opener.heldBy==="left") {
        const d=dist(opener.p,capPointOf(beer));
        closest=Math.min(closest,d);
        near=d<=BEER.openerReachM && beer.asleep && beer.where==="table" ? near+1 : 0;
      }
      for(const e of w.things.happened) if(e.what==="activity" && e.cue?.startsWith("beer.")) {
        cues.push([e.cue,e.id,tick]);
        if(e.cue==="beer.pop") {
          pop=tick;
          events.push([tick,"pop",opener.p.slice(),beer?.p.slice(),near]);
          if(!beer || beer.data.sealed!==false || opener.heldBy!=="left" ||
             near<Math.max(1,Math.round(BEER.popSeconds*hz)) || h.left.gripBlend!==1 ||
             !kinds("cap").some(c=>c.data.from===beer.id && c.data.madeAt===tick)) bad("physical pop");
        }
      }
      moves.push(...h.moves);
      for(const e of w.game.happenings) {
        if(e.kind==="thing_done" && e.name.startsWith("beer.")) told.push([e.name,e.happenedTick,tick]);
        if(e.kind==="move_refused") bad("refused");
        if(e.kind==="ante_paid" && e.seat==="You") {
          payment=tick; paid.push(e.dollars);
          events.push([tick,"payment",wager()]);
          if(w.game.view!.seats.You.dollars!==dollars-10 || w.game.view!.potDollars!==pot+10) bad("accounting");
        }
      }
    }
  }
  let x = 0;
  let y = -0.2;
  const to = (sx: number, sy: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((sx - x0) * i) / ticks;
      y = y0 + ((sy - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const on = (p: Readonly<Vec3>): boolean => {
    const s = mouse.screenOf([p[0], p[1], p[2]]);
    return !!s && Math.abs(s[0]) < 0.85 && Math.abs(s[1]) < 0.85;
  };
  /** The pointer goes to where the place is in the picture, over `ticks`; false where the place is not in the picture. */
  const point = (p: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([p[0], p[1], p[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    to(s[0], s[1], ticks);
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const tap = (what: MouseDo, after: number) => {
    key(what, true);
    step(2);
    key(what, false);
    step(after);
  };
  const down = () => mouse.push(world.tick, { type: "down" });
  const up = () => mouse.push(world.tick, { type: "up" });
  const looking = (): boolean => (mouse.save() as { s?: { looking?: boolean } }).s?.looking === true;
  /** One look: a drag on empty space, by `by` across and `dy` up the picture. */
  const look = (by: number, dy: number): boolean => {
    const ys = dy < 0 ? [0.95, 0.9, 0.8] : dy > 0 ? [0.0, 0.1, -0.1] : [0.9, 0.95, 0.8];
    const xs = [-by / 2 - 0.1, -by / 2, -by / 2 + 0.1];
    for (let k = 0; k < 3; k++) {
      to(xs[k]!, ys[k]!, 20);
      step(5);
      down();
      step(2);
      if (!looking()) {
        up();
        step(20);
        continue;
      }
      to(xs[k]! + by, ys[k]! + dy, 40);
      step(5);
      up();
      step(20);
      return true;
    }
    return false;
  };
  /** He looks until the place is in the picture; the looks it took. */
  const see = (p: Readonly<Vec3>): number => {
    let n = 0;
    while (n < 6 && !on(p)) {
      const s = mouse.screenOf([p[0], p[1], p[2]]);
      if (!s) break;
      if (!look(s[0] > 0.85 ? 0.75 : s[0] < -0.85 ? -0.75 : 0, s[1] < -0.85 ? -0.5 : s[1] > 0.85 ? 0.5 : 0)) break;
      n++;
    }
    return n;
  };
  /** The thing in the hand is carried to a place: straight there where it is in the picture, else left where it is (Tab), looked to, and followed again. */
  const bring = (p: Vec3) => {
    if (!on(p)) {
      tap("switch", 10);
      up();
      step(20);
      see(p);
      tap("switch", 10);
      down();
      step(10);
    }
    expect(point(p, 60), "the place is in the picture").toBe(true);
    step(60);
  };
  /** A press on a thing with a lean to it (E), held: the hand that has it after `ticks`, or null. */
  const take = (t: Thing, ticks = 150): HandSide | null => {
    see(t.p);
    expect(point(t.p, 24), `${t.kind} is in the picture`).toBe(true);
    step(10);
    key("lean", true);
    step(60);
    point(t.p, 10);
    step(5);
    down();
    step(ticks);
    return world.hands.right.holds === t.id ? "right" : world.hands.left.holds === t.id ? "left" : null;
  };
  const kinds = (k: string): Thing[] => world.things.list.filter((t) => t.kind === k && t.where !== "away");

  const n = {tap,see,point,down,up,kinds,key,bring,take};
  const crate = kinds("beer_case")[0]!, opener=kinds("bottle_opener")[0]!;
  const feltY = tablePort.layout(w).feltY;
  console.log("prompt",w.tick,before);
  function lay(t:Thing,a:ReturnType<typeof stats>) {
    const [x,z]=a.goal;
    bring([x,feltY,z]);
    const free=freePlaceNear(w.things,t.id,a.goal);
    events.push([w.tick,"up",t.id,t.p.slice(),a.goal,free]);
    if(!free) bad(a.core+" no landing");
    if(t===opener) {
      still.clear();
      for(const o of w.things.list) if(o!==opener && o.where==="table" && o.asleep) still.set(o.id,[...o.p]);
    }
    a.up=w.tick;
  }
  try {
    // 1. the left hand (Tab); the pointer on the beers in the near half of the open top; a lean; the press, held
    n.tap("switch", 10);
    const half = tablePort.shape(w, crate.id)!.halfHeight;
    const toSeat = Math.hypot(seatHead[0] - crate.p[0], seatHead[2] - crate.p[2]);
    const top: Vec3 = [crate.p[0] + ((seatHead[0] - crate.p[0]) / toSeat) * 0.07, crate.p[1] + half, crate.p[2] + ((seatHead[2] - crate.p[2]) / toSeat) * 0.07];
    n.see(top);
    expect(n.point(top, 24), "the case's top is in the picture").toBe(true);
    step(10);
    // NOT LEANING: the case is past the arm of the seated shoulder; the press does nothing (no beer, no case in a hand)
    const crateAt: Vec3 = [crate.p[0], crate.p[1], crate.p[2]];
    n.down();
    step(120);
    n.up();
    step(30);
    expect(n.kinds("beer_bottle").length, "no beer without the lean").toBe(0);
    expect(w.hands.left.holds ?? w.hands.right.holds, "nothing in a hand without the lean").toBeNull();
    expect(dist(crate.p, crateAt), "the case has not moved").toBeLessThan(1e-6);
    expect(cues).toEqual([]);
    console.log("near miss",w.tick);
    /** Leaning (E) with the pointer on the beers, the press held: the hand a new beer is in, and the ticks from the press. */
    const outOfCase = (): { hand: HandSide | null; ticks: number; beer: Thing | undefined } => {
      const had = new Set(n.kinds("beer_bottle").map((t) => t.id));
      n.see(top);
      expect(n.point(top, 24), "the case's top is in the picture").toBe(true);
      step(10);
      n.key("lean", true);
      step(60);
      n.point(top, 10);
      step(5);
      const from = w.tick;
      n.down();
      let got: HandSide | null = null;
      for (let i = 0; i < 240 && got === null; i++) {
        step(1);
        for (const sd of SIDES) if (w.hands[sd].holds !== null && !had.has(w.hands[sd].holds!) && w.things.list.find((t) => t.id === w.hands[sd].holds)?.kind === "beer_bottle") got = sd;
      }
      return { hand: got, ticks: w.tick - from, beer: n.kinds("beer_bottle").find((t) => !had.has(t.id)) };
    };
    const first = outOfCase();
    const hand = first.hand;
    expect(hand, "a beer is in his hand within 240 ticks of the press").toBe("left");
    expect(first.ticks).toBeLessThanOrEqual(240);
    const beer = first.beer!;
    expect(beer.data.sealed, "its cap is on").toBe(true);

    step(40);
    // 2. sat back; carried over the felt and stood there
    n.key("lean", false);
    step(60);
    lay(beer,bottle);
    n.up();
    step(120);
    expect(beer.where, "the beer is on the table").toBe("table");
    expect(rot(beer.q, [0, 1, 0])[1], "it stands").toBeGreaterThan(0.99);
    expect(beer.data.sealed, "still sealed").toBe(true);

    // 3. the opener off the crate (a lean), sat back, the pointer on the beer: the cap is popped
    phase="opener";
    const opHand = n.take(opener);
    if(opHand!=="left") bad("opener hand",opHand);
    n.key("lean", false);
    step(60);
    if (!n.point(beer.p, 40)) {
      // (left where it is by Tab, looked to, followed again)
      n.tap("switch", 10);
      n.up();
      step(20);
      n.see(beer.p);
      n.tap("switch", 10);
      n.down();
      step(10);
      expect(n.point(beer.p, 40), "the beer is in the picture").toBe(true);
    }

    for(let i=0;i<180 && pop<0;i++) step(1);
    if(pop<0 || beer.data.sealed!==false || beer.data.from!==crate.id ||
       rot(beer.q,[0,1,0])[1]<=.99) bad("cap did not come off standing beer");
    step(30);
    phase="lay";
    lay(opener,tool);
    up(); step(120);
    if(!opener.asleep || !beer.asleep || w.hands.left.holds || w.hands.right.holds) bad("not ready for poker");
    events.push([w.tick,"rest check",opener.p.slice(),w.hands.head.p.slice()]);
    if(dist(w.hands.head.p,seatHead)>1e-6) bad("not seated");
    retaking=true; phase="retake";
    if(route==="right") n.tap("switch",10);
    if(n.take(opener)!==route) bad("retake missed",route);
    n.key("lean", false);
    step(60);
    still.clear(); phase="relay";
    lay(opener,second);
    up(); step(120);
    events.push([w.tick,"second rest",opener.p.slice(),w.hands.head.p.slice()]);
    if(!opener.asleep || !beer.asleep || w.hands.left.holds || w.hands.right.holds ||
       dist(w.hands.head.p,seatHead)>1e-6) bad("not ready after retake");
    if(route==="right") n.tap("switch",10);
    phase="ante";
    const stack=tablePort.shape(w,money)!;
    see(stack.p);
    expect(point(stack.p,28)).toBe(true); step(18); down(); step(90);
    events.push([w.tick,"ante grasp",w.hands.left.holds]);
    if(w.hands.left.holds!==money) bad("stack missed");
    expect(point([.115,feltY,.19],28)).toBe(true); step(18);
    expect(point([-.04,feltY,.09],28)).toBe(true); step(18);
    payUp=w.tick; up(); step(360);
    if(w.hands.left.holds || w.hands.right.holds || payment<payUp) bad("ante incomplete");
    for(const [a,t] of [[bottle,beer],[tool,opener],[second,opener]] as const) {
      if(a.held!==a.release-a.grab) bad(a.core+" interrupted");
      if(!a.full || a.grab<0 || a.up<a.grab || a.release<a.up || a.sleep<a.release ||
         !t.asleep || t.where!=="table") bad(a.core+" incomplete");
    }
    if(!(bottle.sleep<tool.grab && tool.grab<=pop && pop<tool.up && tool.sleep<second.grab && second.sleep<payUp)) bad("order");
    expect(cues).toEqual([["beer.take",beer.id,beer.data.takenTick],["beer.pop",beer.id,beer.data.poppedTick]]);
    expect(told).toEqual(["beer.take","beer.pop"].map((name,i)=>{
      const t=i?beer.data.poppedTick:beer.data.takenTick;
      return [name,t,t];
    }));
    expect(moves).toEqual([{do:"thing",name:"beer.take",happenedTick:beer.data.takenTick,man:null},
      {do:"thing",name:"beer.pop",happenedTick:beer.data.poppedTick,man:null},{do:"push_stacks",stacks:1}]);
    expect(paid).toEqual([10]);
    expect(faults).toEqual({});
    // Proxy contacts and blocked target errors remain in the original strict gate.
  } finally {
    console.log("RELEASE",JSON.stringify({route,second,otherMotion,trace,stop:w.tick,phase,bottle,tool,hands,head,felt,arm,speed,closest,near,
      arms,heldRight:[...heldRight],limit:SLEEVE.upperArmM+SLEEVE.forearmM,before,end:wager(),
      pop,payUp,payment,paid,moves,cues,told,events,faults,proxy}));
  }
},90000);
