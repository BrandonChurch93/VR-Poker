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
import { createSoundSystem } from "../../src/sound/index";
import type { Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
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
    draw(w:ReturnType<typeof emptyWorld>, tick:number) {
      const f:FrameInfo = {tick,shutter:0,next:null,frame:0,seed,tier,diagnostic:"none",captions:false};
      sal.draw(w,f); vince.draw(w,f); donnie.draw(w,f); table.draw!(w,f);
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
      // B16435 controlled lift offsets, not an autoplay claim. Measure before incrementing tick.
      const w = emptyWorld(config,seed,"live");
      table.init(w,ctx);
      const sound = createSoundSystem();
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
      const audio = new FakeAudio();
      const buffers = pieces.map(p=>new FakeBuffer(1,Math.round(48000*p.seconds),48000));
      const player = createPlayer({config,clock:ctx.clock,audio,loader:{
        demand:async()=>{},want(){},release(){},pieces:k=>k===id?pieces:[],
        fileState:k=>k===id?"loaded":"absent",buffer:(k,i=0)=>k===id?buffers[i]:undefined
      }});
      await player.resume();
      const samples = [];
      let duration = Infinity;
      let frozen:Vec3|undefined;
      for (let tick=Math.min(lift,mark); tick-mark<duration*hz; ++tick) {
        w.tick=tick;
        if(tick===lift) takeRowUp(w.things,man);
        stepFanWays(w.things);
        sound.step(w,stillInputs(tick,config),tick,ctx);
        if(tick<mark) continue;
        stage.draw(w,tick);
        if(tick>mark) audio.advance(1/hz);
        player.sync(w);
        const events = w.sound.events.filter(e=>e.id===id);
        expect(events).toHaveLength(1);
        const row = events[0];
        expect(row).toMatchObject({source:"seat:"+man,tick:mark,rate:1,loop:false});
        expect(audio.starts).toHaveLength(1);
        const src=audio.starts[0];
        expect(src.buffer===buffers[row.take] && src.started?.offset===0 && src.stopped===null).toBe(true);
        duration=buffers[row.take].duration;
        const pan = audio.made.find((n):n is FakePanner=>n instanceof FakePanner && src.reaches(n));
        if(!pan || !pan.reaches(audio.destination)) throw Error("pickup disconnected");
        const world=centre(cards.map(c=>c.p));
        const mesh=centre(cards.map(c=>stage.position(c.id)));
        const at=pan.at;
        if(tick===mark) {
          const first=[pan.positionX,pan.positionY,pan.positionZ].map(x=>x.calls[0].value) as Vec3;
          expect(mm(first,world)).toBeLessThan(.001);
          console.info("JOIN",tier,man,variant,mark,lift,row.take,duration,cards.map(c=>c.id).join(","));
        }
        expect(cards.every(c=>c.owner===man && c.heldBy===null && !c.data.path)).toBe(true);
        const live=tick<s.actionUntil;
        if(live) frozen=world;
        expect(mm(at,frozen!)).toBeLessThan(.001);
        expect(mm(at,cardFanPlace(row)!)).toBeLessThan(.001);
        const phase=!live?"tail":tick<lift?"row":typeof cards[0].data.fanUp==="number"?"lift":"up";
        const gap=mm(at,mesh);
        expect(Number.isFinite(gap)).toBe(true);
        samples.push([tick,phase,gap,mm(at,world),mm(world,mesh),...at,...world,...mesh]);
      }
      expect(samples.length).toBe(Math.ceil(duration*hz));
      console.info("TRACE",tier,man,variant,JSON.stringify(samples,(_,n)=>typeof n==="number"?+n.toFixed(9):n));
    }
  } finally {stage.dispose();}
},120000);
