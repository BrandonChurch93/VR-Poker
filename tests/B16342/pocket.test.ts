import { expect, it } from "vitest";
import { Bone, Mesh, Raycaster, Triangle, Vector3 } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { seatThree, type Man, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import { marksOf } from "../../src/scenes/sal/puppet/api";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../../src/scenes/sal/built/man";
import { SEATS } from "../../src/scenes/table/layout";
import { drawnOnMove } from "../../src/scenes/table/onmove";
import { readTheList } from "../../src/sound/testing/listread";

type Window = { who: Man; event:number; since:number; grab:number; until:number; frames:World[] };
const eyes = new Vector3(0, config.seat.eyeHeightM, SEATS.You.at[1]);
const arr = (v:Vector3) => v.toArray().map(x => +x.toFixed(7));
const mm = (v:Vector3,w:Vector3) => +(v.distanceTo(w)*1000).toFixed(4);
const say = (data:unknown) => console.info("POCKET",JSON.stringify(data));

// Read the shipped game once. Draw only the saved top-up windows; no fabricated
// mark, altered balances, actor orders or direct writes to the running state.
function collect() {
  const { engine } = startNight({preset:"night.first",seed:1987,mode:"capture",autoplay:true});
  const w = engine.world;
  const windows = new Map<Man,Window>();
  while (!w.game.over && w.tick < 75000) {
    engine.step(1);
    for (const e of w.game.happenings) {
      if (e.kind === "keys_offered" || e.kind === "player_left") return windows;
      if (e.kind !== "man_tops_up" || windows.has(e.man)) continue;
      say({event:w.tick,e});
      windows.set(e.man,{who:e.man,event:w.tick,since:-1,grab:-1,until:-1,frames:[]});
    }
    for (const row of windows.values()) {
      const s = w.men[row.who];
      if (row.since < 0 && s.action === "top up") {
        row.since = s.actionSince;
        row.grab = marksOf(s,row.who).find(m => m.mark === "grab")!.tick;
        row.until = s.actionUntil;
        say({who:row.who,since:row.since,grab:row.grab,until:row.until});
      }
      if (row.since >= 0 && w.tick <= row.until) row.frames.push(structuredClone(w));
    }
    if (windows.has("Vince") && windows.has("Donnie") &&
        [...windows.values()].every(r => r.until > 0 && w.tick >= r.until)) break;
  }
  say({stop:w.tick,over:w.game.over});
  return windows;
}

// Find the nearest point on the actual skinned jacket triangles, not a
// bounding box, and independently cast from the player's eyes to the palm.
function cloth(meshes:Mesh[], palm:Vector3) {
  const hit = new Raycaster(eyes,palm.clone().sub(eyes).normalize()).intersectObjects(meshes,false)[0];
  const best = new Vector3(), trial = new Vector3();
  let d = Infinity, name = "";
  for (const mesh of meshes) {
    const g = mesh.geometry;
    const points = Array.from({length:g.attributes.position.count},(_,i) =>
      mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld));
    const p = (i:number) => points[g.index ? g.index.getX(i) : i];
    for (let i=0;i<(g.index?.count ?? points.length);i+=3) {
      new Triangle(p(i),p(i+1),p(i+2)).closestPointToPoint(palm,trial);
      if (trial.distanceTo(palm)<d) { best.copy(trial); name=mesh.name; d=trial.distanceTo(palm); }
    }
  }
  return {mesh:name,nearest:name ? arr(best):null,nearestMm:name ? mm(best,palm):null,
    ray:hit ? arr(hit.point):null,palmBehindMm:hit ? +((palm.distanceTo(eyes)-hit.distance)*1000).toFixed(4):null};
}

function measure(seated:SeatedMen, row:Window) {
  const {who,grab,since,frames} = row, tier=seated.tier;
  const man=seated.men[who], root=man.root;
  const jackets:Mesh[]=[];
  let finger:Bone|undefined;
  root.traverse(o=>{
    if ((o as Bone).isBone && o.name==="middle_1_R") finger=o as Bone;
    if ((o as Mesh).isMesh && /^(vince_jacket|donnie_jacket_body|sal_jacket)$/i.test(o.name)) jackets.push(o as Mesh);
  });
  const palmAt=()=>seated.bones[who].R.getWorldPosition(new Vector3())
    .add(finger!.getWorldPosition(new Vector3())).multiplyScalar(.5);
  const events=frames.at(-1)!.sound.events.filter(e=>e.source==="seat:"+who && e.tick>=since &&
    e.action==="play" && ["money.jacket","money.roll"].includes(e.id));
  say({who,tier,events,meshes:jackets.map(m=>m.name)});
  const sounds=events.filter(e=>e.id==="money.jacket");
  expect(sounds.map(e=>e.tick)).toEqual([grab]);
  const seat=new Vector3(...sounds[0].at!);
  let first=-1, grabPalm:Vector3|undefined, clip="", step=-1;
  let grabHidden=-1;
  for (const f of frames) {
    const s=f.men[who], t=f.tick;
    const shown=man.drawAt(f,t);
    root.updateMatrixWorld(true);
    const palm=palmAt();
    if (t===grab) { grabPalm=palm; clip=shown.now?.name ?? ""; step=shown.now?.step ?? -1; }
    const fresh=f.things.list.filter(a=>a.kind==="stack" && a.data.mvKind==="top_up" &&
      a.data.mvSeat===who && a.data.mvSince===since);
    const drawn=fresh.flatMap(a=>{
      const pos=drawnOnMove(f,a,t);
      return pos?.hidden ? [] : [{id:a.id,part:pos?.part ?? "world",p:new Vector3(...(pos?.p ?? a.p))}];
    });
    if (t===grab) grabHidden=fresh.length-drawn.length;
    if (drawn.length && first<0) first=t;
    if (![grab-1,grab,grab+1,first,events.find(e=>e.id==="money.roll")?.tick].includes(t)) continue;
    const own=s.own?.jacket ? new Vector3(...s.own.jacket) : null;
    const nearest=drawn.sort((a,b)=>a.p.distanceTo(palm)-b.p.distanceTo(palm))[0];
    const j=cloth(jackets,palm);
    say({who,tier,t,age:t-since,clip:shown.now?.name,step:shown.now?.step,
      wrist:arr(seated.bones[who].R.getWorldPosition(new Vector3())),palm:arr(palm),seatMm:mm(palm,seat),
      own:own&&arr(own),ownMm:own&&mm(palm,own),...j,
      fresh:fresh.length,drawn:drawn.length,rides:drawn.filter(d=>d.part==="rides").length,
      raw:fresh.length ? fresh[0].p:null,closest:nearest && {id:nearest.id,part:nearest.part,p:arr(nearest.p),
        palmMm:mm(nearest.p,palm),fromGrabMm:grabPalm&&mm(nearest.p,grabPalm),
        behind:!!new Raycaster(eyes,nearest.p.clone().sub(eyes).normalize(),0,eyes.distanceTo(nearest.p)).intersectObjects(jackets,false)[0]}});
  }
  if (clip && step>=0) {
    (man as unknown as {pose(name:string,step:number):void}).pose(clip,step);
    root.updateMatrixWorld(true);
    const file=palmAt();
    say({who,tier,grab,first,lag:first-grab,grabHidden,step,file:arr(file),fileErrorMm:mm(file,grabPalm!)});
  }
  expect.soft(grabHidden).toBeGreaterThan(0);
  expect.soft(first).toBeGreaterThan(grab);
}

it("measures the pocket grab separately from the first drawn stacks and the later roll",async()=>{
  await readTheList();
  const windows=collect();
  for (const tier of ["rough","film"] as const) {
    const seated=await seatThree(tier);
    const off=windows.has("Sal") ? registerSalHandSteps(seated.men.Sal as unknown as BuiltSal,config):null;
    try { for (const row of windows.values()) if (row.frames.length) measure(seated,row); }
    finally { off?.(); seated.leave(); }
  }
  expect(windows.has("Vince") && windows.has("Donnie")).toBe(true);
},380000);
