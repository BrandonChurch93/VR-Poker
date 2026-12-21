import { expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../../src/capture/worldtake";
import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, type Thing, type Vec3 } from "../../src/core/world";
import { dist, dot, norm, sub } from "../../src/hands/math";
import { graspPose } from "../../src/hands/poses";
import { tablePort } from "../../src/hands/table-port";
import {
  BOUGHT, LANDING, SEATS, blockersOf, footprintOf, gapBetween, kindOf, landingQ, orderLandings,
  qTurn, serveOrder, servePoseAt, serveWayOf, setTable, yawOf, type ServeWay,
} from "../../src/scenes/table";
import { buildShopKindMesh } from "../../src/shop/props3d";

const clock = clockNumbers();
const [seatX, seatZ] = SEATS.You.at;
const towardBuyer = (p: Vec3): Vec3 => norm([seatX - p[0], 0, seatZ - p[2]]);
const axis: Vec3 = [0, 0, 1];

// Use both ends of the actual prop, with the same uniform length scale,
// X/Z centring and base anchor as the held and served model.
function ends(rough: boolean) {
  const k = kindOf("clippers");
  const model = buildShopKindMesh("clippers", "clippers", k, rough)!;
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const scale = k.size[2] / (bounds.max.z - bounds.min.z);
  const offset = bounds.getCenter(new THREE.Vector3()).multiplyScalar(scale);
  offset.y = bounds.min.y * scale + k.size[1] / 2;
  const teeth: Vec3[] = [], handle: Vec3[] = [];
  model.traverse(o => {
    if (!(o instanceof THREE.Mesh)) return;
    const pos = o.geometry.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      const end = Math.abs(v.z - bounds.max.z) < 1e-6 ? teeth : Math.abs(v.z - bounds.min.z) < 1e-6 ? handle : null;
      if (end) end.push(v.multiplyScalar(scale).sub(offset).toArray() as Vec3);
    }
  });
  expect(teeth.length).toBeGreaterThan(0);
  expect(handle.length).toBeGreaterThan(0);
  for (const p of teeth) expect(p[2]).toBeCloseTo(.085, 8);
  for (const p of handle) expect(p[2]).toBeCloseTo(-.085, 8);
  return { teeth, handle };
}

it("paid order: the handle leads from Sal's hand through the push and into reach", () => {
  const n = startNight({ preset: "night.later", seed: 69, script: [{ tick: 30, presses: ["shop.buy:clippers"] }] });
  const w = n.engine.world;
  const models = [ends(false), ends(true)];
  const charges: number[] = [];
  let way: ServeWay | null = null;
  const rows: { tick: number; p: Vec3; teeth: number; handle: number }[] = [];
  let served: Thing | undefined;
  let gap = Infinity;
  for (let i = 0; i < 2400; i++) {
    n.engine.step(1);
    for (const sp of w.shop.spends) if (sp.what === "clippers") charges.push(sp.stacks);
    const t = w.things.list.find(o => o.id === "bought.1" && o.kind === "clippers");
    if (!t) continue;
    way ??= serveWayOf(w.things.list, t);
    if (!way) throw new Error("missing service path");
    const tick = w.tick - 1;
    const project = (p: Vec3) => dot(qTurn(t.q, p), towardBuyer(t.p));
    rows.push({ tick, p: [...t.p], teeth: Math.max(...models.flatMap(m => m.teeth.map(project))),
      handle: Math.min(...models.flatMap(m => m.handle.map(project))) });
    if (tick >= way.downTick) {
      const poly = footprintOf(t);
      for (const b of blockersOf(w.things.list, tick >= way.restTick, new Set([t.id]))) {
        gap = Math.min(gap, gapBetween(poly, b.poly));
      }
    }
    if (t.where === "table" && t.asleep && w.shop.bought.some(o => o.uid === t.id)) {
      served = t;
      break;
    }
  }
  if (!served || !way) throw new Error("no paid felt delivery");
  const shape = tablePort.shape(w, served.id)!;
  // The pickup poses only: neither a squeeze nor a later wrist turn.
  const hands = (["left", "right"] as const).map(side =>
    dot(qTurn(graspPose(side, config, shape).q, [0, 0, -1]), qTurn(served.q, axis)));
  const first = rows[0]!, down = rows.find(r => r.tick === way!.downTick)!, last = rows.at(-1)!;
  const maxTooth = Math.max(...rows.map(r => r.teeth)), minHandle = Math.min(...rows.map(r => r.handle));
  console.log("paid", JSON.stringify({ charges, way, first, down, last, gap, maxTooth, minHandle, hands, samples: rows.length }));
  expect(charges).toEqual([3]);
  expect(way.byFloor).toBe(false);
  expect(served.owner).toBe("You");
  expect(w.shop.bought.map(o => o.item)).toEqual(["clippers"]);
  expect(first.tick).toBe(way.fromTick);
  expect(dist(first.p, way.from)).toBeLessThan(1e-8);
  expect(dist(down.p, way.down)).toBeLessThan(1e-8);
  expect(dist(last.p, way.rest)).toBeLessThan(1e-8);
  expect(way.restTick - way.downTick).toBe(Math.round(config.table.serve.pushSeconds * clock.tickHz));
  expect(gap).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
  expect.soft(maxTooth, "entire metal face away from buyer").toBeLessThan(0);
  expect.soft(minHandle, "entire handle toward buyer").toBeGreaterThan(0);
  expect.soft(Math.min(...hands), "both approach directions").toBeGreaterThan(0);
}, 120000);

// Reconstruct the pre-change service turn from the fixed landing planner.
// The paired path uses the same way data, differing only in the original yaw.
// Match every corner rather than comparing polygon winding or starting index.
it.each(Object.keys(BOUGHT))("%s: planned centres, footprint and travel", item => {
  const { things } = emptyWorld(config, 69);
  setTable(things);
  const plan = orderLandings(things.list, item);
  const made = serveOrder(things, "bought.1", item, 9, 10, clock);
  expect(made.length).toBe(BOUGHT[item]!.count);
  for (const [i, t] of made.entries()) {
    const l = plan[i]!, q = landingQ(l.yaw), yaw = yawOf(q);
    const old = { ...t, q, data: { ...t.data, fromYaw: yaw, toYaw: yaw } };
    const way = serveWayOf(things.list, t)!;
    expect(way.restTick).toBe(9 + Math.round(config.shop.slideAcrossSeconds * clock.tickHz));
    expect(way.rest[0]).toBeCloseTo(l.at[0], 9);
    expect(way.rest[2]).toBeCloseTo(l.at[1], 9);
    let cornerError = 0, travel = 0, prev = way.from;
    for (let tick = way.fromTick; tick <= way.restTick; tick++) {
      const a = servePoseAt(things.list, t, tick), b = servePoseAt(things.list, old, tick);
      expect(a.p).toEqual(b.p);
      travel += dist(a.p, prev);
      prev = a.p;
      if (item !== "clippers") expect(a.q).toEqual(b.q);
      const before = footprintOf({ ...t, ...b });
      for (const [x, z] of footprintOf({ ...t, ...a })) {
        cornerError = Math.max(cornerError, Math.min(...before.map(([u, v]) => Math.hypot(u - x, v - z))));
      }
    }
    expect(cornerError).toBeLessThan(1e-9);
    if (item === "clippers") {
      const lead = dot(qTurn(way.q, axis), towardBuyer(way.rest));
      console.log("table", JSON.stringify({ way, yaw, cornerError, travel, lead }));
      expect(lead).toBeLessThan(0);
    }
  }
});
