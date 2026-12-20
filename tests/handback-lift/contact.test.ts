// Shop §7. Use the live floor throws, not a hand-authored pose or a
// change to the path. Test contact again on the final held sample.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { Box3, Quaternion, SkinnedMesh, Vector3, type Object3D } from "three";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Thing, World } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { BAR_MM, seatThree, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import { kindOf } from "../../src/scenes/table/kinds";
import { moneyOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const hash = (x: unknown) => createHash("sha256").update(JSON.stringify(x)).digest("hex");
const pos = (bone: Object3D) => bone.getWorldPosition(new Vector3());
const half = new Vector3(...kindOf("stack").size).multiplyScalar(0.5);
const box = new Box3(half.clone().negate(), half);

// The end joint is not the fingertip. Require actual visible skin,
// dominantly weighted to that finger, inside the oriented paper volume.
function insideIndex(root: Object3D, ten: Thing) {
  const inverse = new Quaternion(...ten.q).invert(), centre = new Vector3(...ten.p);
  let inside = 0;
  root.traverseVisible(m => {
    if (!(m instanceof SkinnedMesh)) return;
    const joint = m.skeleton.bones.findIndex(b => b.name === "index_3_R");
    if (joint < 0) return;
    const { skinIndex, skinWeight } = m.geometry.attributes;
    const v = new Vector3();
    for (let i = 0; i < skinIndex.count; i++) {
      let best = 0;
      for (let j = 1; j < 4; j++) if (skinWeight.getComponent(i, j) > skinWeight.getComponent(i, best)) best = j;
      if (skinIndex.getComponent(i, best) !== joint) continue;
      m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).sub(centre).applyQuaternion(inverse);
      if (box.containsPoint(v)) inside++;
    }
  });
  return inside;
}

function run(side: "left" | "right" | null, rig?: SeatedMen) {
  const n = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const w = n.engine.world;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
  n.setSource({ name: "scripted", gripBlend: 1, at: (t, world) => hands.at(t, world) } as InputSource);
  const man = side === "left" ? "Vince" : "Donnie";
  const body = rig?.men[man], pad = body?.root.getObjectByName("index_3_R");
  const schedule: unknown[] = [], trace: unknown[] = [];
  let id = "", exit = -1, taken = -1, launch = -1, landed = -1, look = -1;
  let seek: World | undefined, tip: Vector3 | undefined;
  const peak = { L: 0, R: 0 }, before: Partial<Record<"L" | "R", Vector3>> = {};
  for (let i = 0; i < 1700; i++) {
    n.engine.step(1);
    const t = w.tick, view = w.game.view;
    schedule.push([view?.stage, view?.turn, view?.potDollars, view?.seats.You.dollars,
      ...Object.values(w.men).map(s => [s.action, s.variant, s.actionSince, s.lineId, s.busyUntil])]);
    if (!side) continue;
    if (!id && view?.stage === "before_draw" && view.potDollars > 0 &&
        w.things.list.filter(o => o.kind === "card" && o.owner === "You" && o.asleep && o.data.spot === "row" && !o.data.path).length === 5) {
      const pile = moneyOf(w.things, "You").filter(o => o.kind === "stack" && o.where === "table" && o.asleep && !o.data.path);
      if (!pile.length) continue;
      id = pile.reduce((a, b) => b.p[1] > a.p[1] ? b : a).id;
      hands.add([{ do: "take", hand: side, thing: id },
        { do: "toss", hand: side, toward: [side === "left" ? -1.4 : 1.4, 1.1] }, { do: "rest", hand: side }]);
    }
    if (!id) continue;
    const ten = w.things.list.find(o => o.id === id)!, s = w.men[man];
    if (typeof ten.data.stackExit === "number") exit = ten.data.stackExit;
    for (const e of w.things.happened) if (e.id === id && e.what === "came_back") {
      assert.equal(e.on, man);
      assert.equal(taken, -1);
      taken = t;
      launch = Number(ten.data.pathT0);
    }
    if (taken > 0 && landed < 0 && ten.where === "table" && ten.asleep && !ten.data.path) landed = t;
    if (exit < 0 || (landed > 0 && t > landed + 80)) continue;
    const pose = linePoseAt(w, man, t, k);
    trace.push([ten.where, ten.p.slice(), ten.q.slice(), s.lookAt, s.lookPoint, s.handR, pose]);
    if (pose?.id === "handback") {
      assert(s.action === "idle" && !s.lineId && (!s.gesture || s.gesture.done));
      if (ten.where === "man" && t % k === 0 && s.lookAt === id &&
          new Vector3(...s.lookPoint).distanceTo(new Vector3(...ten.p)) < 0.0001 && look < 0) look = t;
    }
    if (!rig || !body || !pad) continue;
    body.drawAt(w, t);
    for (const hand of ["L", "R"] as const) {
      const at = pos(rig.bones[man][hand]);
      if (before[hand]) peak[hand] = Math.max(peak[hand], at.distanceTo(before[hand]!) * 1000);
      before[hand] = at;
    }
    if (launch > 0 && t === launch + 1) {
      assert.equal(ten.where, "man");
      assert.equal(pose?.id, "handback");
      tip = pos(pad);
      const gap = tip.distanceTo(new Vector3(...ten.p)) * 1000;
      const skin = insideIndex(body.root, ten);
      console.log({ man, tier: rig.tier, look, finalHeld: t, gap, skin });
      expect(gap).toBeLessThan(15);
      expect(skin).toBeGreaterThan(0);
      seek = structuredClone(w);
      if (man === "Donnie") assert(s.inbox.some(r => r.must && r.action === "knock"));
    }
    if (launch > 0 && t === launch + 2) {
      assert.equal(ten.where, "air");
      if (man === "Donnie") {
        assert.equal(s.action, "knock");
        assert.notEqual(pose?.id, "handback");
        assert(!s.handback);
      }
    }
  }
  if (side) {
    // Lock the original exit, pickup, pathT0 and landing independently;
    // no resetting the clock at pickup or stretching a throw to meet him.
    expect([exit, taken, launch, landed]).toEqual(side === "left" ? [1081, 1186, 1231, 1262] : [1127, 1243, 1282, 1323]);
    assert(look >= taken && look <= launch && !w.men[man].handback);
    if (rig) {
      assert(body && pad && seek && tip);
      console.log({ man, peak });
      expect(Math.max(peak.L, peak.R)).toBeLessThanOrEqual(BAR_MM);
      const saved: World = JSON.parse(JSON.stringify(seek));
      const frozen = hash(saved.men[man]);
      body.drawAt(saved, saved.tick);
      expect(pos(pad).distanceTo(tip)).toBeLessThan(0.00001);
      expect(hash(saved.men[man])).toBe(frozen);
      const absent = () => expect(linePoseAt(saved, man, saved.tick, k)?.id).not.toBe("handback");
      const state = saved.men[man];
      state.inbox.push({ action: "sip" });
      absent();
      state.inbox.pop();
      state.carried.push({ hand: "R", what: "glass", from: [0, 1, 0] });
      absent();
      state.carried.pop();
      state.lineId = "A6.08";
      absent();
    }
  }
  const random = ["sal", "vince", "donnie"].flatMap(m =>
    ["look", "business"].map(key => n.engine.ctx.random.stream(m + "." + key).save()));
  return { schedule: hash(schedule), trace: hash(trace), random: hash(random) };
}

beforeAll(async () => { console.log((await readTheList()).said); }, 60_000);
it.each(["rough", "film"] as const)("meets both rising tens on the %s rig, then gives poker the hand", async tier => {
  const rig = await seatThree(tier, true);
  try {
    const quiet = run(null);
    for (const side of ["left", "right"] as const) {
      const live = run(side, rig);
      expect(live.schedule).toBe(quiet.schedule);
      expect(run(side)).toEqual(live);
    }
  } finally { rig.leave(); }
}, 180_000);
