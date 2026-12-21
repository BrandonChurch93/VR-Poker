import { createHash } from "node:crypto";
import { Quaternion, SkinnedMesh, Vector3 } from "three";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import type { World } from "../../src/core/world";
import { seatSal, type BuiltSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk, boneNumbers } from "../../src/scenes/sal/built/testing";
import { TABLE, placeOf } from "../../src/scenes/table/layout";
import { kindOf } from "../../src/scenes/table/kinds";
import { readTheList } from "../../src/sound/testing/listread";
import { SAL_ANTE_RAP } from "../../src/sound/system";

const hash = (x: unknown) => createHash("sha256").update(JSON.stringify(x)).digest("hex");
const mm = (x: number) => Math.round(1e6 * x) / 1000;
const coords = (p: Vector3) => p.toArray().map(mm);
const log = (x: unknown) => console.log("CONTACT", JSON.stringify(x));
const clip = SAL_ANTE_RAP.clip;

// B16367's isolated game event, not a pose override. A second inbox case
// interrupts AFTER the played tap, rather than entering from a lean.
function run(hand: number, since: number, lean = 0) {
  const { systems } = makeSystems({ config, playerByHands: false });
  const engine = createEngine({ seed: 47 + hand, mode: "capture", config, systems: systems.map(s => s.name !== "game" ? s : {
    ...s, step(w: World, _: unknown, tick: number) {
      const stacks = config.game.anteStacks;
      w.game.happenings = tick === since - 2 ? [{kind:"ante_called", tick, hand, stacks, dollars:stacks * config.game.stackValue}] : [];
    },
  }) });
  const w = engine.world, frames: World[] = [];
  w.men.Sal.nextBusinessAt = 1000;
  while (w.tick <= since + 92) {
    if (lean && w.tick === lean) w.men.Sal.inbox.push({action:"lean back", args:["pleased"], must:true});
    if (w.tick >= since - 1 && w.tick <= since + 84) frames.push(JSON.parse(JSON.stringify(w)));
    engine.step();
  }
  const rows = w.sound.events.filter(e => e.id === "table.knock" && e.source === "seat:Sal" && e.action === "play");
  log({hand, since, lean, rows, state:hash(w)});
  expect.soft(rows.map(r => r.tick)).toEqual(hand % 3 === 2 ? [since + 28] : []);
  return {hand, since, lean, frames, rows};
}

function probe(man: BuiltSal) {
  const points: {m:SkinnedMesh; i:number; joint:string}[] = [];
  const bone = man.root.getObjectByName("hand_R")!;
  const right = /^(hand|thumb|index|middle|ring|little)(_\d)?_R$/;
  man.root.traverse(m => {
    if (!(m instanceof SkinnedMesh)) return;
    const wt = m.geometry.getAttribute("skinWeight"), ix = m.geometry.getAttribute("skinIndex");
    for (let i = 0; i < wt.count; i++) {
      let best = 0, arm = 0;
      for (let j=0; j<4; j++) {
        if (wt.getComponent(i,j) > wt.getComponent(i,best)) best = j;
        const b = m.skeleton.bones[ix.getComponent(i,j)]?.name;
        if (right.test(b) || b === "forearm_R") arm += wt.getComponent(i,j);
      }
      if (arm > .01) points.push({m, i, joint:m.skeleton.bones[ix.getComponent(i,best)].name});
    }
  });
  log({vertices:points.length});
  expect(points.length).toBeGreaterThan(100);
  return (w:World, cue:Vector3) => {
    const shown = man.drawAt(w,w.tick);
    man.root.updateMatrixWorld(true);
    const wrist = bone.getWorldPosition(new Vector3());
    const v = new Vector3(), q = new Vector3(), low = new Vector3(0,Infinity,0), near = new Vector3();
    let joint="", distance=Infinity, rail=Infinity, ground=Infinity, prop=Infinity, obstacle="";
    const [x,z] = placeOf("deck").at, [width,thick,depth] = kindOf("card").size;
    const boxes = w.things.list.filter(t => t.where === "table" && t.p[2] < -.12 && Math.abs(t.p[0]) < .46 &&
      !(t.kind === "card" && t.data.spot === "deck")).map(t => ({
        at:new Vector3(...t.p), inv:new Quaternion(...t.q).invert(), half:new Vector3(...kindOf(t.kind).size).multiplyScalar(.5), id:t.id,
      }));
    boxes.push({at:new Vector3(x,TABLE.feltY + 26*thick,z),inv:new Quaternion(),half:new Vector3(width/2,26*thick,depth/2),id:"deck"});
    for (const {m,i,joint:b} of points) {
      m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
      const r = Math.hypot(v.x,v.z);
      if (r <= TABLE.feltRadius) ground = Math.min(ground,v.y-TABLE.feltY);
      else if (r <= TABLE.radius) rail = Math.min(rail,v.y-TABLE.feltY-TABLE.railRise);
      if (right.test(b)) {
        if (v.y < low.y && r <= TABLE.feltRadius) { low.copy(v); joint=b; }
        if (v.distanceTo(cue) < distance) { distance=v.distanceTo(cue); near.copy(v); }
      }
      for (const {at,inv,half,id} of boxes) {
        if (v.y-at.y > half.length()+Math.max(0,prop)) continue;
        q.subVectors(v,at).applyQuaternion(inv);
        const gap = Math.max(Math.abs(q.x)-half.x,Math.abs(q.y)-half.y,Math.abs(q.z)-half.z);
        if (gap < prop) {prop=gap; obstacle=id;}
      }
    }
    return {tick:w.tick,name:shown.now.name,step:shown.now.step,base:shown.mix?.base.name,wrist,low:coords(low),joint,
      above:mm(low.y-TABLE.feltY),ground:mm(ground),rail:mm(rail),prop:mm(prop),obstacle,nearest:coords(near),
      gap:mm(distance),lowGap:mm(low.distanceTo(cue)),pose:hash(boneNumbers(man))};
  };
}

it("measures Sal's recorded ante downs, mix, cuts and seeks on both joined tiers", async () => {
  await readTheList();
  run(1,60); run(3,60);
  const runs = [run(2,60),run(5,80),run(8,100),run(2,60,8),run(2,60,91)];
  for (const tier of ["rough","film"] as const) {
    const man = await joinFromDisk(tier);
    seatSal(man,config);
    try {
      const read = probe(man);
      for (const {hand,since,lean,frames,rows} of runs) {
        const cue = new Vector3(...rows[0]!.at!);
        const direct = read(frames[29],cue);
        const later = read(frames[53],cue);
        const seek = read(frames[29],cue);
        expect.soft(direct.pose).toEqual(seek.pose);
        let max = 0, at = 0, previous:Vector3|undefined;
        let ground = Infinity, rail = Infinity, prop = Infinity;
        for (const w of frames) {
          const p = read(w,cue);
          const delta = previous ? p.wrist.distanceTo(previous) : 0;
          if (delta > max) {max=delta;at=w.tick;}
          previous = p.wrist;
          ground=Math.min(ground,p.ground); rail=Math.min(rail,p.rail); prop=Math.min(prop,p.prop);
          if ((w.tick-since)%4 === 0 || delta > .06) log({tier,hand,lean,...p,wrist:coords(p.wrist),delta:mm(delta)});
          if (w.tick===since+28) expect.soft(p.pose).toBe(direct.pose);
          if (w.tick===since+52) expect.soft(p.pose).toBe(later.pose);
        }
        log({summary:true,tier,hand,lean,max:mm(max),at,ground,rail,prop,seek:direct.pose===seek.pose});
        expect.soft(max).toBeLessThan(.060);
        expect.soft(Math.min(ground,rail,prop)).toBeGreaterThanOrEqual(0);
        expect.soft(direct.name).toBe(clip);
        expect.soft(direct.step).toBe(7);
        if (lean>since) expect.soft(later.name).not.toBe(clip);
        else expect.soft(later.step).toBe(13);
        for (const down of lean>since ? [direct] : [direct,later]) {
          expect.soft(down.above).toBeGreaterThanOrEqual(1);
          expect.soft(down.above).toBeLessThanOrEqual(2);
        }
      }
    } finally { man.dispose(); }
  }
},180000);
