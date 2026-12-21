import { readFileSync } from "node:fs";
import * as THREE from "three";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { markStandIn } from "../../src/core/parts";
import { emptyWorld, stillInputs, type FrameInfo, type Stage, type Vec3 } from "../../src/core/world";
import { builtDonnie, builtDonnieState } from "../../src/scenes/donnie/built";
import { DONNIE } from "../../src/scenes/donnie/character";
import { joinHeld, type FileSet } from "../../src/scenes/men/holds.tool";
import { builtSal, builtState as builtSalState } from "../../src/scenes/sal/built";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { SAL } from "../../src/scenes/sal/character";
import { actionMarks } from "../../src/scenes/sal/puppet/api";
import { system as table } from "../../src/scenes/table";
import { cardOfThing, dealCard, deckCards, handOf, stepFanWays, stepPaths, takeRowUp } from "../../src/scenes/table/cards";
import { builtVince, builtState as builtVinceState } from "../../src/scenes/vince/built";
import { VINCE } from "../../src/scenes/vince/character";
import { cardFanPlace } from "../../src/sound/card-fan";
import { createSound } from "../../src/sound/index";
import type { Manifest } from "../../src/sound/manifest";
import { madeUpSite, SET_FILES } from "../../src/sound/testing/night";
import { FakeAudio, fakeFile, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { ctxOf } from "../../src/sound/testing/night";

const seed = 16435, id = "cards.pickup";
const manifest: Manifest = JSON.parse(readFileSync("public/audio/manifest.json","utf8"));
const pieces = manifest.items[id].pieces;
const mm = (a: Vec3, b: Vec3) => 1000 * Math.hypot(...a.map((x,i) => x-b[i]));
const centre = (xs: Vec3[]) => [0,1,2].map(i => xs.reduce((s,x) => s+x[i],0)/5) as Vec3;
const ctx = ctxOf(seed);
const hz = ctx.clock.tickHz;

async function scene(tier: FileSet) {
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50,1,.05,30), tier,
    standIn: (name:string, o:THREE.Object3D) => markStandIn(name,o) } as Stage;
  stage.scene.add(root);
  const standIn = (): never => { throw Error("no substitute body"); };
  const sal = await builtSal({standIn,load:()=>joinFromDisk(tier)})(SAL,stage,ctx);
  const vince = await builtVince({site:"/",standIn,load:async()=>await joinHeld("Vince",tier) as never})(VINCE,stage,ctx);
  const donnie = await builtDonnie({site:"/",standIn,load:async()=>await joinHeld("Donnie",tier) as never})(DONNIE,stage,ctx);
  expect([builtSalState().drawn,builtVinceState().drawn,builtDonnieState().drawn]).toEqual(["built","built","built"]);
  await table.build!(stage,ctx);
  const meshes = root.getObjectsByProperty("name","every card") as THREE.InstancedMesh[];
  expect(meshes).toHaveLength(1);
  const mesh = meshes[0];
  return {
    draw(w:ReturnType<typeof emptyWorld>, f:FrameInfo) {
      table.draw!(w,f); sal.draw(w,f); vince.draw(w,f); donnie.draw(w,f);
      mesh.updateWorldMatrix(true,false);
    },
    position(key:string):Vec3 {
      const rows = mesh.userData.rows as string[];
      const i = rows.indexOf(key);
      if (i<0 || i>=mesh.count || rows.lastIndexOf(key)!==i || !mesh.visible) throw Error(key+" not drawn once");
      // Exact scene placement from core/instances, before eye-relative rounding.
      const m = new THREE.Matrix4().fromArray(mesh.userData.place(i)).premultiply(mesh.matrixWorld);
      return [m.elements[12],m.elements[13],m.elements[14]];
    },
    dispose(){sal.dispose?.(); vince.dispose?.(); donnie.dispose?.();}
  };
}

for (const tier of ["rough","film"] as const) it(tier+" / connected pickup vs same five table instances", async()=>{
  const stage = await scene(tier);
  try {
    for (const man of ["Sal","Vince","Donnie"] as const) for (const variant of [0,1,2]) {
      // Controlled B16435 lift offsets, with the engine's increment before draw.
      const w = emptyWorld(config,seed,"live");
      table.init(w,ctx);
      const audio = new FakeAudio();
      const site = madeUpSite({ sounds:[id], music:[], lines:[] });
      // Keep the real pickup durations, but use only the fake decoder's text markers.
      site.manifest.items[id] = manifest.items[id];
      site.files["audio/manifest.json"] = JSON.stringify(site.manifest);
      for (const set of Object.values(SET_FILES)) for (const p of pieces)
        site.files["audio/"+set.dir+"/"+p.file+"."+set.ext] = fakeFile(set.format,p.seconds);
      const page = createSound({ makeAudio:()=>audio, fetchBytes:site.fetchBytes, log:()=>{} },{shipped:true});
      await page.prepare();
      const loader = page.parts().loader!;
      await loader.idle();
      expect(page.sitDown()).toBe(true);
      await settle();
      for(let i=0;i<pieces.length;i++) await loader.demand(id,i);
      const sound = page.system;
      sound.init(w,ctx);
      const s = w.men[man];
      Object.assign(s,{action:"look at his cards",actionSince:1000,actionUntil:1100,variant,cards:"held"});
      const mark = actionMarks(w,man).find(m=>m.mark==="grab")!.tick;
      const lift = mark+[-2,2,0][variant];
      for (let i=0;i<5;i++) dealCard(w.things,cardOfThing(deckCards(w.things).at(-1)!),man,i,40+i,ctx.clock);
      stepPaths(w.things,900);
      w.things.happened=[];
      const cards = handOf(w.things,man);
      expect(new Set(cards.map(c=>c.id)).size).toBe(5);
      expect(cards.every(c=>c.data.spot==="row" && !c.data.path && c.owner===man)).toBe(true);
      const frame = ():FrameInfo => ({tick:w.tick,shutter:0,next:null,frame:-1,seed,tier,diagnostic:"none",captions:false});
      const move = (tick:number) => {
        w.tick=tick;
        if(tick===lift) takeRowUp(w.things,man);
        stepFanWays(w.things);
        sound.step(w,stillInputs(tick,config),tick,ctx);
        w.tick++;
        if(tick>mark) audio.advance(1/hz);
      };
      const draws = (f:FrameInfo) => {
        const before = JSON.stringify(w.sound.events);
        const view = {...w,ui:{...w.ui}};
        stage.draw(view,f);
        sound.draw!(view,f);
        expect(JSON.stringify(w.sound.events)).toBe(before);
      };
      const row = () => w.sound.events.find(e=>e.id===id)!;
      const output = () => {
        const voices = audio.starts.filter(src=>src.buffer===loader.buffer(id,row().take));
        expect(voices).toHaveLength(1);
        const src = voices[0];
        expect(src.started?.offset===0 && src.stopped===null).toBe(true);
        const pan=audio.made.find((n):n is FakePanner=>n instanceof FakePanner && src.reaches(n));
        if(!pan || !pan.reaches(audio.destination)) throw Error("disconnected pickup");
        return pan;
      };
      const shown = () => centre(cards.map(c=>stage.position(c.id)));
      let last:Vec3|undefined, firstGap=0, active=0, tail=0, baseline=0, n=0;
      let duration=Infinity, fence=0, bypass=0, xr=0, broken=false;
      for(let tick=Math.min(lift,mark);tick-mark<duration*hz;tick++) {
        // A hidden one-step hand transfer breaks the cohort permanently.
        // A later identical-looking fan must not pick up its predecessor's tail.
        if(variant===2 && tick-mark===35) { cards[0].heldBy="left"; broken=true; }
        move(tick);
        if(variant===2 && tick-mark===35) { cards[0].heldBy=null; continue; }
        if(tick<mark) continue;
        const age=tick-mark;
        expect(row()).toMatchObject({source:"seat:"+man,tick:mark,rate:1,loop:false});
        const world=centre(cards.map(c=>c.p));
        if(!broken && tick<s.actionUntil) expect(mm(world,cardFanPlace(row())!)).toBeLessThan(.001);
        // Same frame number is insufficient: fence alone, another frame object, a
        // numbered sample, a stale tick and a foreign world must not supply a pose.
        if(variant===1 && age>=3 && age<=7) {
          const f=frame();
          if(age===4) stage.draw(w,{...f});
          if(age===5) { f.frame=0; stage.draw(w,f); f.frame=-1; }
          if(age===6) { f.tick--; stage.draw(w,f); f.tick++; }
          if(age===7) stage.draw({...w,things:structuredClone(w.things)},f);
          const previous=output().at;
          sound.draw!(w,f);
          fence=Math.max(fence,mm(previous,output().at));
          continue;
        }
        if(variant===2 && age===0) {
          const f=frame();
          stage.draw(w,{...f});
          sound.draw!(w,f);
          bypass=mm(output().at,world);
        }
        draws(frame());
        const mesh=shown(), pan=output();
        duration=loader.buffer(id,row().take)!.duration;
        if(age===0 && variant!==2) {
          const p=[pan.positionX,pan.positionY,pan.positionZ].map(x=>x.calls[0].value) as Vec3;
          firstGap=mm(p,mesh);
        }
        if(!broken && tick<s.actionUntil) {
          n++;
          last=mesh;
          active=Math.max(active,mm(mesh,pan.at));
          baseline=Math.max(baseline,mm(mesh,world));
        } else tail=Math.max(tail,mm(last!,pan.at));
        if(age===12) {
          const f=frame();
          f.xrListenerHead={p:[.19,1.35,.53],q:[0,0,0,1]};
          draws(f);
          expect(audio.listener.positionX.value).toBeCloseTo(.19);
          xr=Math.max(xr,mm(output().at,shown()));
          draws({...frame(),shutter:.75});
          xr=Math.max(xr,mm(output().at,shown()));
        }
      }
      expect(w.sound.events.filter(e=>e.id===id)).toHaveLength(1);
      const name=[tier,man,variant].join("/");
      console.log(name,JSON.stringify({n,mark,lift,duration,baseline,firstGap,active,tail,fence,bypass,xr}));
      expect(baseline).toBeGreaterThan(50);
      for(const [key,gap] of Object.entries({firstGap,active,tail,fence,bypass,xr}))
        expect.soft(gap,name+" "+key+" mm").toBeLessThan(.001);
    }
  } finally {stage.dispose();}
},120000);
