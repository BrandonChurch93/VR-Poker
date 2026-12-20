// One uninterrupted cash drag. A second press is a new pickup, not a
// cancellation of the pending wager: only real contact can take it back.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3, World } from "../../src/core/world";
import * as THREE from "three";
import { houseCardOutline, CARD_THICKNESS_M } from "../../src/shop/draw3d";
import { sub, rot, qConj, add, scale, norm, cross, qAxis, dot, len } from "../../src/hands/math";
import type { TablePort } from "../../src/hands/port";
import { mouseHands, type MouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const deadline = Math.round(config.game.commitSeconds * config.clock.tickHz);
function gesture(w: World, port: TablePort, mouse: MouseHands, tick: () => void, id: string) {
  let x = 0, y = -.2;
  const bets: number[] = [], grips = new Set<string>();
  const run = (n: number) => {
    for (let i = 0; i < n; ++i) {
      tick();
      if (w.hands.left.holds) grips.add(w.hands.left.holds);
      if (w.hands.right.holds) throw Error("Other hand took " + w.hands.right.holds);
      for (const m of w.hands.moves) if (m.do === "push_stacks") {
        expect(m.stacks).toBe(1);
        bets.push(w.tick - 1);
      }
    }
  };
  const button = (type: "up" | "down" | "cancel") => { mouse.push(w.tick, { type }); run(1); };
  const move = (target: Vec3 | string, n = 1) => {
    const x0 = x, y0 = y;
    for (let i = 1; i <= n; ++i) {
      const p = typeof target === "string" ? port.shape(w, target)!.p : target;
      const [u, v] = mouse.screenOf(p)!, t = i / n, smooth = t * t * (3 - 2 * t);
      x = x0 + (u - x0) * smooth; y = y0 + (v - y0) * smooth;
      mouse.push(w.tick, { type: "move", x, y }); run(1);
    }
  };
  const release = () => {
    button("up");
    for (let i = 0; i < 240 && w.hands.left.holds; ++i) run(1);
    expect(w.hands.left.holds).toBeNull();
    grips.clear();
    return w.tick - 1;
  };
  move(id, 24); run(15); button("down");
  for (let i = 0; i < 240 && w.hands.left.holds !== id; ++i) run(1);
  expect(w.hands.left.holds).toBe(id);
  run(30); move([-.03, config.seat.tableHeightM, .08], 42); run(30);
  return { run, button, move, release, grips, bets };
}

it("second press evidence", () => {
  const n = startNight({ preset: "night.first", mode: "live", seed: 96, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, v = gameViews["room.v1"], id = "stack.You.14";
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(v.aim, v.from),
  });
  n.setSource(mouse);
  while (w.tick < 4800 && w.game.pending?.actor !== "You") engine.step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const d = gesture(w, tablePort, mouse, () => engine.step(1), id);
  d.release();
  expect(tablePort.shape(w, id)?.where).toBe("air");

  function read(label:string) {
    const { s } = mouse.save() as any;
    const c=config.seat, base: Vec3=[0,c.eyeHeightM,c.tableDiameterM/2+.3];
    const eye=add(base,s.lean), yawed=rot(qAxis([0,1,0],s.yaw),norm(sub([0,c.tableHeightM,.12],base)));
    const right=norm(cross(yawed,[0,1,0])), f=rot(qAxis(right,s.pitch),yawed);
    const tan=Math.tan(eyesFovDegrees(config,16/9)*Math.PI/360);
    const ray=norm(add(f,add(scale(right,s.x*tan*16/9),scale(cross(right,f),s.y*tan))));
    const plane=(p:Vec3,q:any,half:number[])=>{
      const a=rot(qConj(q),sub(eye,p)), b=rot(qConj(q),ray);
      const t=-a[1]/b[1], local=add(a,scale(b,t));
      const hit=Math.abs(local[0])<=half[0] && Math.abs(local[2])<=half[1];
      return {t,local,half,hit,point:add(eye,scale(ray,t))};
    };
    const all=tablePort.all(w,"aim");
    const targets=all.flatMap(o=>{
      const v=sub(o.p,eye),off=len(sub(v,scale(ray,dot(v,ray))));
      if(off>Math.max(o.radius,.025)&&![id,"ranking_card","house_card"].includes(o.id))return [];
      return [{id:o.id,p:o.p,where:o.where,off,radius:o.radius,hit:o.flatHalf&&plane(o.p,o.q,o.flatHalf)}];
    });
    const house=tablePort.feltFace!(w)!, rank=tablePort.shape(w,"ranking_card")!;
    // Independent drawn camera (gamescene.aim) and rounded plate (draw3d).
    const camera=new THREE.PerspectiveCamera(eyesFovDegrees(config,16/9),16/9);
    camera.position.fromArray(w.hands.head.p);
    camera.quaternion.fromArray(w.hands.head.q);
    camera.updateMatrixWorld(true);
    const cast=new THREE.Raycaster();
    cast.setFromCamera(new THREE.Vector2(s.x,s.y),camera);
    const plate=new THREE.Shape(houseCardOutline().map(([x,z])=>new THREE.Vector2(x,z)));
    const g=new THREE.ExtrudeGeometry(plate,{depth:CARD_THICKNESS_M,bevelEnabled:false,steps:1});
    g.rotateX(-Math.PI/2).translate(0,-CARD_THICKNESS_M/2,0);
    const mesh=new THREE.Mesh(g);
    const hc=w.things.list.find(t=>t.id==="house_card")!;
    mesh.position.fromArray(hc.p); mesh.position.y+=.0009;
    mesh.quaternion.fromArray(hc.q); mesh.updateMatrixWorld(true);
    const paper=new THREE.Mesh(new THREE.BoxGeometry(.105,.0012,.1454));
    paper.position.fromArray(rank.p); paper.quaternion.fromArray(rank.q); paper.updateMatrixWorld(true);
    const hits=cast.intersectObjects([mesh,paper],false).map(h=>({
      id:h.object===mesh?"house":"ranking",point:h.point.toArray(),t:h.distance}));
    console.log(JSON.stringify({label,drawnEye:cast.ray.origin.toArray(),drawnRay:cast.ray.direction.toArray(),hits}));
    expect(hits.map(h=>h.id)).toEqual(["house"]);
    expect(plane(house.p,house.q,house.half).hit).toBe(true);
    expect(plane(add(rank.p,rot(rank.q,[0,.0006,0])),rank.q,rank.flatHalf!).hit).toBe(false);
    console.log(JSON.stringify({label,tick:w.tick,last:s.tick,x:s.x,y:s.y,eye,ray,stackEye:s.left.stackEye,
      mode:s.left.mode,line:s.left.line.map((a:any)=>[a.holds,a.putDownEnd]),targets,
      rank:plane(add(rank.p,rot(rank.q,[0,.0006,0])),rank.q,rank.flatHalf!),
      house:plane(house.p,house.q,house.half),cash:tablePort.shape(w,id)?.p}));
  }
  read("before");
  d.button("down");
  read("after");
  d.run(120);
  expect([...d.grips]).toEqual(["house_card"]);
  expect(d.bets).toHaveLength(1);
  expect(w.game.view!.seats.You.dollars).toBe(190);
  console.log("grips", [...d.grips], "bets", d.bets, "dollars", w.game.view!.seats.You.dollars);
},60000);
