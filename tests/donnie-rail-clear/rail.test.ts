// B14787: follow the rail payment, not a particular tick or stack name.
// The ordinary Sal giver matters: the fine-only setup changes the night.
import { it, expect } from "vitest";
import { Vector3, Quaternion } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { hasGiver } from "../../src/scenes/table/handsteps";
import { stepsOnMove, drawnOnMove } from "../../src/scenes/table/onmove";
import { carriedGlassOf } from "../../src/scenes/table/glasshold";
import { REACH } from "../../src/scenes/men/reach";
import { reachDonnie, type BuiltDonnie } from "../../src/scenes/donnie/built/man";
import { kindOf } from "../../src/scenes/table/kinds";
import { readTheList } from "../../src/sound/testing/listread";
import type { Thing, World } from "../../src/core/world";
import { type Box, skinOf, glassGap, glassSweep, height, width, depth, clearThrough, overlap } from "./geometry";

for (const tier of ["rough","film"] as const) it("Donnie carries both rail stacks clear of the tumbler: "+tier, async () => {
  const seat = await seatThree(tier);
  const off = registerSalHandSteps(seat.men.Sal as Parameters<typeof registerSalHandSteps>[0], config);
  try {
    expect([hasGiver("Sal"),hasGiver("Vince"),hasGiver("Donnie")]).toEqual([true,true,true]);
    await readTheList();
    const { engine } = startNight({ preset:"night.first", mode:"capture", seed:3, autoplay:true });
    const w = engine.world as World, man = seat.men.Donnie;
    const skin = skinOf(man.root), all = skinOf(man.root,true), hand = man.root.getObjectByName("hand_R")!;
    const [diameter,tall] = kindOf("glass").size;
    let skinGap = Infinity, freshError = Infinity;
    const k = config.clock.tickHz / config.clock.puppetStepHz;
    const source = new Set<string>(), wrists = new Map<number, Vector3>();
    const issues: unknown[] = [], sample: unknown[] = [], track: unknown[] = [];
    const prior = new Map<string,Box>(), stride = new Map<string,number>(), landed = new Set<string>();
    let group: Thing[] = [], release = 0, touch = 0, end = 0, first = 0, since = 0;
    let endpoints = 0, intervals = 0, held = 0;
    const max = {wrist:0,stack:0,pad:0,hold:0,gap:0};
    const pose = (o: Thing): Box => {
      const d = drawnOnMove(w,o,w.tick);
      return {id:o.id, center:new Vector3(...(d?.p ?? o.p)), turn:new Quaternion(...(d?.q ?? o.q))};
    };
    while (!w.game.over && (!end || w.tick < end + k)) {
      if (!group.length) {
        source.clear();
        for (const o of w.things.list) if (o.kind==="stack" && o.owner==="Donnie" && o.data.spot==="pile" && o.data.pile===2)
          source.add(o.id);
      }
      engine.step(1);
      if (!source.size) continue;
      const t = w.tick;
      man.drawAt(w,t);
      man.root.updateMatrixWorld(true);
      const wrist = hand.getWorldPosition(new Vector3());
      wrists.set(t,wrist); wrists.delete(t-k-1);
      if (!group.length) {
        if (!w.game.happenings.some(e=>e.kind==="move" && e.seat==="Donnie" && e.hand===11 &&
            e.round==="after_draw" && e.move==="call" && e.stacks===2)) continue;
        group = w.things.list.filter(o=>source.has(o.id) && o.data.spot==="pot");
        expect(group).toHaveLength(2);
        first=t;
      }
      if (!touch) {
        if (typeof group[0]!.data.mvSince!=="number") continue;
        since=group[0]!.data.mvSince;
        end=Number(group[0]!.data.mvUntil);
        const on=stepsOnMove(w.things.list,group[0]!)!;
        touch=on.steps.touch; release=on.steps.letGo;
        expect(t).toBeLessThanOrEqual(touch);
      }
      for (const past of [t-1,t-k]) max.wrist=Math.max(max.wrist,wrist.distanceTo(wrists.get(past)!));
      if ((t-since)%k===0) track.push([t,...wrist.toArray()]);
      if ((t-since)%k && t<end) expect(wrist.distanceTo(wrists.get(t-1)!)).toBeLessThan(1e-6);
      const glass=w.things.list.find(o=>o.id==="glass.Donnie")!, g=pose(glass);
      if ((t-since)%k===0) {
        const vertices=all();
        for (const v of vertices) {
          const margin=Math.max(Math.abs(v.y-g.center.y)-tall/2,
            Math.hypot(v.x-g.center.x,v.z-g.center.z)-diameter/2);
          skinGap=Math.min(skinGap,margin);
          if (margin<0) issues.push({handAt:t,margin});
        }
        if (t===release) {
          const fresh = await seatThree(tier,false);
          try {
            const actor=fresh.men.Donnie;
            expect(reachDonnie(actor as BuiltDonnie,config)).toBeTruthy();
            const read=skinOf(actor.root,true);
            actor.drawAt(w,t); actor.root.updateMatrixWorld(true);
            const points=read();
            expect(points.length).toBe(vertices.length);
            freshError=points.reduce((worst,v,i)=>Math.max(worst,v.distanceTo(vertices[i]!)),0);
          } finally { fresh.leave(); }
        }
      }
      if (landed.size===group.length) continue;
      expect(carriedGlassOf(w,glass,t)).toBeFalsy();
      expect(Math.abs(g.turn.x)+Math.abs(g.turn.z)).toBeLessThan(1e-7);
      const rides=t>=touch && t<=release, pads=rides?skin():[];
      const boxes=group.map(pose);
      for (const [i,o] of group.entries()) {
        const b=boxes[i]!, p=b.center, a=prior.get(o.id);
        const draw=drawnOnMove(w,o,t), on=stepsOnMove(w.things.list,o)!;
        expect([o.owner,o.data.mvFirst,o.data.mvSeat,o.data.mvKind,o.data.mvOf]).toEqual([null,first,"Donnie","call",2]);
        expect(Math.abs(b.turn.x)+Math.abs(b.turn.z)).toBeLessThan(1e-7);
        const step=a?p.distanceTo(a.center):0;
        max.stack=Math.max(max.stack,step);
        if (rides) {
          held++;
          expect([Boolean(on.alone),draw?.part,draw?.hidden,on.steps.touch,on.steps.letGo]).toEqual([false,"rides",false,touch,release]);
          max.pad=Math.max(max.pad,Math.min(...pads.map(v=>v.distanceTo(p))));
          max.hold=Math.max(max.hold,p.distanceTo(new Vector3(...on.steps.holdAt(t))));
          if (t===release) {
            expect(p.clone().sub(a!.center).dot(new Vector3(...on.move.to).sub(p))).toBeGreaterThan(0);
            stride.set(o.id,step);
          }
        }
        if (t===release+1) expect(step).toBeLessThanOrEqual(stride.get(o.id)!);
        if (t>release && (!draw || draw.part==="landed")) {
          expect(p.distanceTo(new Vector3(...on.move.to))).toBeLessThan(1e-6);
          landed.add(o.id);
        }
        const gap=glassGap(b,g); endpoints++;
        const sweep=a?glassSweep(a,prior.get(g.id)!,b,g):"clear";
        if (a) intervals++;
        if (gap.hit || sweep!=="clear") issues.push({id:o.id,t,gap,sweep});
        if (t>=touch && t<=release+2 && (step || t===touch || t>=release-1))
          sample.push({t,id:o.id,wrist:wrist.toArray(),stack:p.toArray(),q:b.turn.toArray(),glass:g.center.toArray(),step,gap,sweep});
      }
      const [top,bottom]=boxes.sort((a,b)=>b.center.y-a.center.y) as [Box,Box];
      expect(overlap(top,bottom)).toBe(false);
      if (rides) {
        expect(Math.abs(top.center.y-bottom.center.y-height)).toBeLessThan(5e-8);
        const inv=top.turn.clone().invert();
        const over=pads.map(v=>v.sub(top.center).applyQuaternion(inv)).filter(v=>Math.abs(v.x)<=width/2 && Math.abs(v.z)<=depth/2);
        max.gap=Math.max(max.gap,Math.abs(Math.min(...over.map(v=>v.y))-height/2-REACH.clearM));
      }
      if (t>release) expect(clearThrough(prior.get(top.id)!,prior.get(bottom.id)!,top,bottom)).toBe(true);
      for (const b of [...boxes,g]) prior.set(b.id,b);
    }
    console.log("RAIL",JSON.stringify({tier,first,since,touch,release,end,held,endpoints,intervals,max,skinGap,freshError,track,sample,issues:issues.slice(0,40)}));
    expect(landed.size).toBe(2);
    expect(held).toBe(2*(release-touch+1));
    expect(intervals).toBeGreaterThan(held);
    expect(Math.max(max.wrist,max.stack)).toBeLessThanOrEqual(REACH.stepMostM);
    expect(Math.max(max.pad,max.hold)).toBeLessThanOrEqual(.03);
    expect(max.gap).toBeLessThan(5e-6);
    expect(freshError).toBeLessThan(1e-6);
    expect(issues).toEqual([]);
  } finally { off(); seat.leave(); }
},600_000);
