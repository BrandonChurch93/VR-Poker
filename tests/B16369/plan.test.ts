import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import { dist, dot, norm, qConj, rot } from "../../src/hands/math";
import {
  SEATS, landingQ, layAt, makeThing, orderChoice, serveOrder, servePlacesOf, servePoseAt,
  serveWayOf, setTable, yawOf,
} from "../../src/scenes/table";

// A paired calculation, not an execution of the pre-change game. The
// original serve used landingQ(landing.yaw) both at spawn and at rest.
for (const layout of ["ordinary", "first cluster occupied", "felt full"]) {
  it("original planned yaw versus issued service: " + layout, () => {
    const { things } = emptyWorld(config, 69);
    setTable(things);
    if (layout !== "ordinary") {
      for (const p of servePlacesOf("clippers")) {
        if (layout === "first cluster occupied" && p.yaw !== 0) continue;
        const blocker = makeThing(things, "die", [0, 0, 0]);
        layAt(things, blocker, p.at[0], p.at[1], landingQ(0));
      }
    }
    const plan = orderChoice(things.list, "clippers")!.landing;
    const q = landingQ(plan.yaw);
    const t = serveOrder(things, "bought.1", "clippers", 9, 10, clockNumbers())[0]!;
    const prev = { ...t, q, data: { ...t.data, fromYaw: yawOf(q), toYaw: yawOf(q) } };
    const list = things.list.map(o => o === t ? prev : o);
    const old = serveWayOf(list, prev)!, now = serveWayOf(things.list, t)!;
    const [x, z] = SEATS.You.at;
    const buyer = norm([x - plan.at[0], 0, z - plan.at[1]]);
    const tip: Vec3 = [0, 0, .085];
    const before = dot(rot(old.q, tip), buyer), after = dot(rot(now.q, tip), buyer);
    let maxDelta = 0, minLead = Infinity;
    for (let tick = now.fromTick; tick <= now.restTick; tick++) {
      const a = servePoseAt(list, prev, tick), b = servePoseAt(things.list, t, tick);
      expect(a.p).toEqual(b.p);
      // The same four world-space corners in the original box frame,
      // including every tick of the push, regardless of which end leads.
      for (const sx of [-.032, .032]) for (const sz of [-.085, .085]) {
        const [u, v, w] = rot(qConj(a.q), rot(b.q, [sx, 0, sz]));
        maxDelta = Math.max(maxDelta, Math.abs(Math.abs(u) - .032), Math.abs(v), Math.abs(Math.abs(w) - .085));
      }
      minLead = Math.min(minLead, -dot(rot(b.q, tip), buyer));
    }
    const palmShift = now.palm && old.palm ? dist(now.palm, old.palm) : 0;
    console.log("paired", JSON.stringify({ layout, plan, before, after, minLead, maxDelta, palmShift }));
    expect(now.byFloor).toBe(plan.on === "floor");
    expect(now.palm === null).toBe(old.palm === null);
    expect(palmShift).toBeLessThan(1e-12);
    expect(maxDelta).toBeLessThan(1e-12);
    expect([now.fromTick, now.downTick, now.restTick, now.arc]).toEqual([old.fromTick, old.downTick, old.restTick, old.arc]);
    expect(after).toBeCloseTo(-Math.abs(before), 12);
    expect(minLead).toBeGreaterThanOrEqual(0);
    if (layout === "ordinary") expect(before).toBeGreaterThan(0);
    if (layout === "felt full") expect(now.byFloor).toBe(true);
  });
}
