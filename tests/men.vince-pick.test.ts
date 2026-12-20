// The table supplies the motion and impact. The hand supplies only poses;
// no direct placement, shop use, or fabricated hit in these four throws.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { Mesh, Triangle, Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { stillInputs, type Pose, type Vec3, type World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { add, sub, scale, lerp3, smooth, rot, norm, dist, qSlerp } from "../src/hands/math";
import { carryPose, graspPose, restPose } from "../src/hands/poses";
import { shoulderOf } from "../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { sweptBall } from "../src/scenes/men/looseball";
import { resetPick, stepPick } from "../src/scenes/men/toothpick";
import { parseGlb, repoPath, lineOnDisk } from "../src/scenes/sal/built/testing";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { ballCatchHand } from "../src/shop/ballback";
import { cutterHeard, newWorkMemory, ownPlacesOf } from "../src/shop/hears";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const launch: Vec3 = [-0.2, 1.12, 0.5], toss: Vec3 = [-1.835, 1.55, -1.57];
const guard = (w: World) => ownPlacesOf(w).find(o => o.thing === "toothpick");
const k = config.clock.tickHz / config.clock.puppetStepHz;

function play(release: number, velocity: Vec3, watch?: (w: World) => void) {
  const n = startNight({preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false});
  const w = n.engine.world, script = scriptedHands(config, tablePort, n.engine.ctx.random);
  let id = "", start = 0, p0: Vec3 = [0,0,0], p1: Vec3 = [0,0,0];
  n.setSource({name: "scripted", at(tick, world) {
    const x = script.at(tick, world);
    if (tick === 30) x.presses.push("shop.buy:ball");
    if (start && tick >= start) {
      const h = x.hands.left, j = tick - release;
      const wind = add(p1, scale(velocity, -5/60));
      h.wrist.p = j < -6 ? lerp3(p0, wind, smooth((tick-start)/36)) : add(p1, scale(velocity, Math.min(2, j+1)/60));
      h.joints = null;
      if (j >= 0) { h.holds = null; h.curl = [0,0,0,0,0]; h.pinch = 0; }
    }
    return x;
  }});
  let hit = -1, caught = false, held = false, lost = -1, since = -1, seat = -1, done = -1;
  for (let i = 0; i < release + 450; i++) {
    n.engine.step(1);
    const t = w.tick-1, s = w.men.Vince, b = w.things.list.find(x => x.kind === "ball");
    if (!id && b?.asleep) {
      id = b.id;
      script.add([{do: "take", hand: "left", thing: id}]);
    }
    if (id && b && !start && script.idle() && b.heldBy === "left") {
      start = t+1; p0 = [...w.hands.left.wrist.p]; p1 = add(p0, sub(launch, b.p));
    }
    if (t === release-1) { assert.equal(b?.heldBy, "left"); assert.deepEqual(b.p, launch); }
    if (t === release) {
      assert.equal(w.hands.more.left.letGoAt, t);
      assert.equal(w.hands.more.left.lastHeld, id);
      assert.equal(b?.where, "air");
    }
    for (const e of w.things.happened) if (e.id === id && e.what === "hit" && e.on === "Vince" && hit < 0) {
      hit = t;
      caught = !!ballCatchHand(w, e.on, e.at);
    }
    if (w.shop.ballHeld?.some(x => x.man === "Vince")) held = true;
    const p = s.replacingPick;
    if (p) {
      assert.equal(lost < 0 ? t : lost, p.lost);
      lost = p.lost;
      assert.equal(!!guard(w), !!p.seated);
      assert.equal(!!s.own?.toothpick, !!p.seated);
      assert(s.own?.jacket);
      if (p.since != null) { since = p.since; assert.equal(s.action, "idle"); }
      if (p.seated && seat < 0) seat = w.tick;
    } else if (lost >= 0 && done < 0) done = w.tick;
    if (t >= release && watch) watch(w);
  }
  console.log(JSON.stringify({release, velocity, start, hit, caught, held, lost, since, seat, done}));
  assert(start && guard(w)?.byBone);
  return {hit, caught, held, lost, since, seat, done, night: n};
}

it("uses a finite sweep, not a point, extension or stationary overlap", () => {
  const crosses = (a: Vec3,b: Vec3) => sweptBall(a,b,[0,0,0],[0.02,0,0],0.008);
  assert(crosses([0.01,0,-0.05],[0.01,0,0.05]));
  assert(!crosses([0.01,0.023,-0.05],[0.01,0.023,0.05]));
  assert(!crosses([0.06,0,-0.05],[0.06,0,0.05]));
  assert(!crosses([0,0,0],[0,0,0]));
});

it("a lower hit, a catch on the same path, and opening a motionless hand cause no withdrawal", () => {
  const miss = play(1594, [-1.835,1.25,-1.57]), caught = play(1500,toss), drop = play(1594,[0,0,0]);
  assert(miss.hit > 0 && !miss.caught && caught.caught && caught.held && drop.hit < 0);
  assert.deepEqual([miss.lost,caught.lost,drop.lost],[-1,-1,-1]);
});

async function model(tier: "film" | "rough") {
  const body = await parseGlb(repoPath("public","assets","men","vince-body."+tier+".glb"));
  const file = await parseGlb(repoPath("public","assets","men","vince-head."+tier+".glb"));
  const head = headOf("Vince",tier,file.scene);
  const m = joinVince({config,body:body.scene,animations:body.animations,tier,head,stepped:false,
    lines:{get:id => id ? lineOnDisk(id) : null}});
  seatVince(m,config);
  reachVince(m,config);
  return m;
}

// Distance from the actual morphed triangles, not the collision ellipsoid.
function gap(mesh: Mesh, p: Vec3) {
  const q = mesh.worldToLocal(new Vector3(...p)), t = new Triangle(), near = new Vector3();
  const index = mesh.geometry.index!;
  let d = Infinity;
  for (let i = 0; i < index.count; i += 3) {
    mesh.getVertexPosition(index.getX(i),t.a);
    mesh.getVertexPosition(index.getX(i+1),t.b);
    mesh.getVertexPosition(index.getX(i+2),t.c);
    const distance = t.closestPointToPoint(q,near).distanceTo(q);
    if (distance < d) d = distance;
  }
  return d - 0.03;
}

it("the purchased ball crosses both picks before the solid, then Vince himself fits one and restores the guard", async () => {
  const models = await Promise.all([model("film"),model("rough")]);
  let first = false, seen = false, delivered = false, returned = false;
  const seek: { frame: World; visible: boolean; xyz: Vector3; which: number }[] = [];
  const prev = new Map<string, Vector3>();
  let largestStep = 0;
  const shot = play(1594,toss,w => {
    const s = w.men.Vince, p = s.replacingPick, T = w.tick;
    if (T !== 1609 && T !== 1610 && T !== 2000 && T !== 1884 && (p?.since == null || T % k)) return;
    for (const [which,m] of models.entries()) {
      const head = m.head!, own = head.own!, node = own.node as Mesh;
      const pose = m.drawAt(w,T);
      if ([1610,1756,1788,2000].includes(T)) seek.push({frame:JSON.parse(JSON.stringify(w)),visible:node.visible,xyz:node.position.clone(),which});
      if (p?.since != null || T === 1884) {
        const wrist = m.root.getObjectByName("hand_R")!.getWorldPosition(new Vector3());
        if (prev.has(head.set)) largestStep = Math.max(largestStep,prev.get(head.set)!.distanceTo(wrist));
        prev.set(head.set,wrist);
      }
      if (T === 1609) {
        const b = w.things.list.find(x => x.kind === "ball")!;
        const pick = gap(node,b.p), skin = gap(head.root.getObjectByName("head") as Mesh,b.p);
        console.log(head.set,"air",T-1,b.p,{pick,skin});
        assert(pick < 0 && skin > 0 && !p && node.visible);
        first = true;
      }
      if (T === 1610) { assert(p && !node.visible && !guard(w)); seen = true; }
      if (p?.since != null && T > p.since && T <= p.since + 16*k) {
        assert(pose.order.includes("pick") && node.visible);
        const pad = m.root.getObjectByName("index_3_R")!.getWorldPosition(new Vector3());
        const d = own.home.localToWorld(node.position.clone().add(new Vector3(0.03892,-0.02325,0.03455))).distanceTo(pad);
        if (p.seated) {
          const surface = gap(node,[pad.x,pad.y,pad.z]) + 0.03;
          console.log(head.set,"seat",T,{d,surface});
          assert(surface < 0.004);
          delivered = true;
        }
        assert(d < 0.005, head.set+" finger gap "+d);
      }
      if (T === 2000) {
        assert(!p && node.visible && guard(w)?.byBone);
        assert(node.position.distanceTo(new Vector3(...own.rest)) < 0.02);
        returned = true;
      }
    }
  });
  assert(first && seen && delivered && returned);
  assert(!shot.caught && !shot.held && shot.hit === 1609 && shot.lost === shot.hit);
  assert(shot.since > shot.lost && shot.seat === shot.since + 16*k && shot.done === shot.since + 40*k);
  console.log("largest wrist step",largestStep);
  assert(largestStep > 0 && largestStep < 0.06);
  assert.equal(seek.length,8);
  for (const {frame,visible,xyz,which} of [...seek].reverse().concat(seek)) {
    const m = models[which], node = m.head!.own!.node;
    m.drawAt(frame,frame.tick);
    assert.equal(node.visible,visible);
    assert(node.position.distanceTo(xyz) < 1e-8);
  }

  // Close an empty hand on the replacement. The guard must really play;
  // no second loss, take, synthetic event or loose toothpick.
  const n = shot.night, w = n.engine.world, start = w.tick, target = guard(w)!.p;
  const base = scriptedHands(config, tablePort, n.engine.ctx.random);
  n.setSource({name:"scripted", at(tick,world) {
    const input = base.at(tick,world), h = input.hands.right, d = tick - start;
    if (d < 140) h.wrist.p = lerp3(h.wrist.p,target,Math.min(1,(d+1)/50,(139-d)/50));
    if (d >= 50 && d < 90) { h.pinch = 1; h.curl = [1,1,1,1,1]; }
    return input;
  }});
  let guarded = false;
  for (let i = 0; i < 320; i++) {
    n.engine.step();
    const s = w.men.Vince;
    assert(!s.replacingPick && guard(w)?.byBone && !w.hands.right.holds);
    if (s.gesture?.id === "toothpick.vince" && s.gesture.since != null) guarded = true;
  }
  const grabs = n.set.shop.dispatchedEvents().filter(e => e.event === "hands.grab.toothpick.vince");
  console.log("fresh grab",grabs.map(e=>e.raisedTick),guarded);
  assert(guarded && grabs.length === 1 && grabs[0].raisedTick >= start);
});

it("an interrupted approach waits; a cut after delivery and reset never lose a second pick", () => {
  // Isolated lifecycle check only, not the gameplay trigger above.
  const w = startNight({preset:"night.later",seed:1987}).engine.world;
  const s = w.men.Vince;
  s.replacingPick = {lost:40,since:80};
  s.action = "ante";
  stepPick(w,83,k,60,null);
  assert.deepEqual(s.replacingPick,{lost:40});
  s.replacingPick = {lost:40,since:80,seated:true};
  stepPick(w,159,k,60,null);
  assert(!s.replacingPick);
  s.replacingPick = {lost:40};
  resetPick(w);
  assert(!s.replacingPick);
});

it("the cutter targets the protected point and the man's existing push-away keeps the pick", () => {
  // Exact endpoint as an isolated shop query only.
  const w = startNight({preset:"night.later",seed:1987}).engine.world;
  const cutter = w.things.list.find(x => x.kind === "cigar_cutter")!;
  cutter.p = [...guard(w)!.p];
  cutter.heldBy = "left";
  w.hands.left.holds = cutter.id;
  assert.deepEqual(cutterHeard(w,300,60,newWorkMemory()),[{kind:"cigar_cutter",man:"Vince"}]);

  // Then actually pick up the cutter and bring it to Vince's free hand.
  const n = startNight({preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false});
  const init = stillInputs(0,config), shoulder = shoulderOf("left",config), right = restPose("right",config);
  let left: Pose = restPose("left",config), lean: Vec3 = [0,0,0], squeeze = 0, nearest = Infinity;
  const ctl = ({p,q}: Pose, value: number) => ({
    joints:null, grip:{p:sub(p,rot(q,GRIP_TO_WRIST)),q}, trigger:0, squeeze:value,
  });
  n.setSource(headsetSource(() => ({
    head:{...init.head,p:add(init.head.p,lean)},left:ctl(left,squeeze),right:ctl(right,0),
  }),init));
  const live = n.engine.step(30);
  const item = live.things.list.find(x=>x.id === cutter.id)!, shape = tablePort.shape(live,cutter.id)!;
  const move = (to: Pose, ticks: number) => {
    const prev = left, oldLean = lean;
    const shift = scale(norm(sub(to.p,shoulder)),Math.max(0,dist(to.p,shoulder)-0.52));
    for (let j = 1; j <= ticks; j++) {
      const u = j/ticks;
      lean = lerp3(oldLean,shift,u);
      left = {p:lerp3(prev.p,to.p,u),q:qSlerp(prev.q,to.q,u)};
      n.engine.step();
      if (item.heldBy === "left") nearest = Math.min(nearest,dist(item.p,live.men.Vince.handR!));
      assert(!live.men.Vince.replacingPick && guard(live));
    }
  };
  const grip = graspPose("left",config,shape);
  move({...grip,p:add(grip.p,[0,0.13,0])},70);
  move(grip,18);
  squeeze = 1;
  move(grip,24);
  assert.equal(live.hands.left.holds,cutter.id);
  move({...grip,p:add(grip.p,[0,0.18,0])},24);
  move(carryPose("left",config,shape,[-0.17,1.01,0.51]),72);
  move(left,100);
  const over = (dy:number) => carryPose("left",config,shape,add(live.men.Vince.handR!,[0,dy,0.028]));
  move(over(0.17),52);
  move(over(0.045),16);
  move(over(0.17),12);
  move(left,60);
  const contact = n.set.shop.dispatchedEvents().filter(e=>e.event === "hands.cutter.vince");
  console.log("held cutter",contact.map(e=>e.raisedTick),nearest);
  assert.equal(item.heldBy,"left");
  assert(nearest <= 0.08);
  assert.equal(contact.length,1);
});
