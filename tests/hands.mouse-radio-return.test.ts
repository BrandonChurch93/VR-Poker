// Real orders, two deliberate floor grabs and a stationary release over the felt.
// Include the open hand and the detach tick, not just the ticks the radio is held.
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { add, dist, rot } from "../src/hands/math";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { mouseHands, mouseKeys } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { KINDS, hasKind, yawOf } from "../src/scenes/table/kinds";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";

const degrees = (a:number,b:number) => Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))) * 180 / Math.PI;

for (const side of ["right", "left"] as const) {
  it(`${side} returns its turned radio, regrips and sets it down on the table`, { timeout: 120_000 }, () => {
    const compact = KINDS.boombox.size[0] === .14;
    const idx = (side === "right" ? 0 : 1) + (compact ? 1 : 0);
    const count = Math.max(2, idx + 1);
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    const v = gameViews["room.v1"];
    const ahead: Vec3 = [v.aim[0]-v.from[0], v.aim[1]-v.from[1], v.aim[2]-v.from[2]];
    const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16/9), aspect: 16/9, ahead });
    let calls = 0;
    night.setSource({ name: mouse.name, at(tick,w) {
      const input = mouse.at(tick,w);
      if (calls >= 30 && calls < 30+10*count && calls%10===0) input.presses.push("shop.buy:boombox");
      calls++;
      return input;
    }});
    const bought = (i:number) => world.things.list.find(t => world.shop.bought[i] && t.data?.bought === world.shop.bought[i].uid);
    while (world.tick < 9000 && !(bought(count-1)?.where === "floor" && bought(count-1)?.asleep)) night.engine.step(1);
    expect(world.shop.bought).toHaveLength(count);
    expect(bought(0)?.where).toBe(compact ? "table" : "floor");
    expect(bought(idx)?.where).toBe("floor");
    const id = bought(idx)!.id;
    const origin = [...bought(idx)!.p] as Vec3, yaw = yawOf(bought(idx)!.q);
    const S = shoulderOf(side, config);
    const key = mouseKeys.keys.find(k => k.do === "lean")!.codes[0]!;
    const E = (down:boolean) => mouse.push(world.tick, {type:"key", code:key, down});
    let grips = 0, held = false, far = 0, peak = 0, at = 0, tracking = false;
    let last: Vec3 | undefined, release: Vec3 | undefined;
    const approaches = [0,0], took:number[] = [];
    let reaching = false, returning = false, turn = 0, change = 0, previous:number|undefined;
    const step = (count:number) => {
      for (let i=0; i<count; i++) {
        const before = returning && held ? yawOf(bought(idx)!.q) : null;
        night.engine.step(1);
        const right=world.hands[side], left=world.hands[side==="left"?"right":"left"],head=world.hands.head;
        if (tracking && (left.holds || (right.holds && right.holds !== id))) {
          throw new Error(`unexpected hold at tick ${world.tick}: ${left.holds}, ${right.holds}`);
        }
        const delta = last ? dist(right.wrist.p,last) : 0;
        if (reaching) approaches[grips] = Math.max(approaches[grips]!,delta);
        if (before!==null && right.holds===id) {
          const d = degrees(before,yawOf(bought(idx)!.q));
          turn=Math.max(turn,d);
          if (previous!==undefined) change=Math.max(change,Math.abs(d-previous));
          previous=d;
        }
        if (!held && right.holds === id) {
          expect(reaching,"no unasked grab").toBe(true);
          reaching=false; grips++; took.push(world.tick);
        }
        held = right.holds === id;
        if (held && moreOf(world)[side].thing) release = [...moreOf(world)[side].thing!.p];
        if (!tracking) continue;
        const w = right.wrist.p;
        if (last && dist(w,last)>peak) { peak=dist(w,last); at=world.tick; }
        last = [...w];
        far = Math.max(far,dist(w,[S[0]+head.p[0], S[1]+head.p[1]-config.seat.eyeHeightM,
          S[2]+head.p[2]-config.seat.tableDiameterM/2-0.3]));
      }
    };
    let x = -0.9, y = 0.95;
    const go = (to:readonly number[], ticks:number) => {
      const x0=x, y0=y;
      for (let i=1; i<=ticks; i++) {
        x=x0+(to[0]!-x0)*i/ticks; y=y0+(to[1]!-y0)*i/ticks;
        mouse.push(world.tick,{type:"move",x,y}); step(1);
      }
    };
    const button = (down:boolean) => mouse.push(world.tick,down ? {type:"down"} : {type:"up"});
    const take = (u:number) => {
      const top = () => {
        const t=bought(idx)!;
        const p=mouse.screenOf(add(t.p,rot(t.q,[u,KINDS.boombox.size[1]/2,-.0065])))!;
        expect(Math.max(Math.abs(p[0]),Math.abs(p[1]))).toBeLessThanOrEqual(1);
        return p;
      };
      go(top(),20); step(10); E(true); step(60);
      go(top(),6); step(20);
      expect(world.hands[side].holds).toBeNull();
      expect(world.game.over).toBe(false);
      tracking=true; reaching=true; last=[...world.hands[side].wrist.p]; button(true); step(120);
      expect(world.hands[side].holds).toBe(id);
    };
    step(60);
    if(side==="left"){
      const code=mouseKeys.keys.find(k=>k.do==="switch")!.codes[0]!;
      mouse.push(world.tick,{type:"key",code,down:true});step(1);mouse.push(world.tick,{type:"key",code,down:false});step(60);
    }
    const sign=Math.sign(bought(idx)!.p[0]);
    go([-.9*sign,.95],5); button(true); step(2); go([.9*sign,-.95],20); button(false); step(5);
    take(0); E(false); step(30);
    expect(degrees(yaw,yawOf(bought(idx)!.q))).toBeGreaterThan(1);
    returning=true; button(false); step(481); returning=false;
    expect(held).toBe(false);
    expect(bought(idx)!.where).toBe("floor");
    expect(bought(idx)!.asleep).toBe(true);
    const off=degrees(yaw,yawOf(bought(idx)!.q));
    console.log("RETURN",JSON.stringify({side,off,turn,change}));
    expect.soft(dist(origin,bought(idx)!.p),"floor position").toBeLessThan(.001);
    expect.soft(off,"floor orientation, degrees").toBeLessThan(.05);
    expect.soft(turn,"turned back while held").toBeGreaterThan(0);
    expect.soft(turn,"turn per tick, degrees").toBeLessThan(3.05);
    expect.soft(change,"turn change, degrees").toBeLessThanOrEqual(.5);
    take(-.025);
    E(false); step(120);
    const felt = () => mouse.screenOf([0,config.seat.tableHeightM+.005,.32])!;
    go(felt(),30); step(30);
    E(true); step(60); go(felt(),20); step(30);
    expect(world.hands[side].holds).toBe(id);
    expect(world.game.over).toBe(false);
    button(false); step(150);
    E(false);
    step(150);

    expect(grips).toBe(2);
    expect(held).toBe(false);
    console.log("TAKES",JSON.stringify({side,took,approaches,peak,at,far,rest:bought(idx)!.p}));
    expect(far).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM+1e-6);
    approaches.forEach((d,i)=>expect.soft(d,"approach "+(i+1)).toBeLessThanOrEqual(.03667));
    expect.soft(peak,"peak wrist step on tick "+at).toBeLessThanOrEqual(.03667);
    expect(bought(idx)!.asleep).toBe(true);
    expect(bought(idx)!.where).toBe("table");
    const rest=bought(idx)!.p;
    expect(Math.hypot(rest[0]-release![0],rest[2]-release![2]),"no sideways slide into a new place").toBeLessThan(.005);
    const L=tablePort.layout(world), r=Math.hypot(rest[0],rest[2]);
    if (compact) expect(r).toBeLessThan(L.feltRadius!);
    expect(r).toBeLessThanOrEqual(L.tableRadius);
    const support=L.feltY+(r>L.feltRadius! ? L.railRise! : 0);
    expect(Math.abs(rest[1]-KINDS.boombox.size[1]/2-support)).toBeLessThan(1e-6);
    const foot=footprintOf(bought(idx)!);
    for(const o of world.things.list) if(o.id!==id && hasKind(o.kind) && o.where==="table")
      expect(gapBetween(foot,footprintOf(o)),o.id).toBeGreaterThanOrEqual(.005-1e-9);
  });
}
