// The table publishes tick t's path at t+1. Test the drawn solid, not another call to servePoseAt.
import { expect, it } from "vitest";
import { Object3D, SkinnedMesh, Vector3 } from "three";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Thing, type World } from "../src/core/world";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { SERVE_PUSH_TICKS, SERVE_RETURN_TICKS, thingOutwardDir, thingSignedDepth } from "../src/scenes/sal/built/serve";
import { orderChoice, serveWayOf, stepBought } from "../src/scenes/table/bought";
import { stepPaths } from "../src/scenes/table/cards";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { drawnThings } from "../src/shop/things";

const point = (o: Object3D) => o.getWorldPosition(new Vector3());
const step = (a: Vector3[], b: Vector3[]) => Math.max(...a.map((p, i) => p.distanceTo(b[i]!)));

function probe(man: BuiltSal, side: "L" | "R") {
  const h = man.root.getObjectByName("hand_" + side)!;
  const digits = ["thumb", "index", "middle", "ring", "little"].map(n => man.root.getObjectByName(n + "_3_" + side)!);
  const arms = (["L", "R"] as const).flatMap(s => [man.root.getObjectByName("hand_" + s)!, man.body.holds[s]]);
  const samples: { mesh: SkinnedMesh; i: number; pad?: string }[] = [];
  man.root.traverse(mesh => {
    if (!(mesh instanceof SkinnedMesh)) return;
    const { skinIndex, skinWeight, position } = mesh.geometry.attributes;
    for (let i = 0; i < position.count; ++i) {
      let sum = 0, best = 0, pad: string | undefined;
      for (let j = 0; j < 4; ++j) {
        const name = mesh.skeleton.bones[skinIndex.getComponent(i, j)]!.name;
        const m = /^(thumb|index|middle|ring|little)_([123])_([LR])$/.exec(name);
        if (!m || m[3] !== side) continue;
        const weight = skinWeight.getComponent(i, j);
        sum += weight;
        if (weight > best) {
          best = weight;
          pad = m[2] === "3" ? m[1] : undefined;
        }
      }
      if (sum >= 0.25) samples.push({ mesh, i, pad: best >= 0.35 ? pad : undefined });
    }
  });
  expect(samples.length).toBeGreaterThan(0);
  return (world: World, item?: Thing) => {
    man.drawAt(world, world.tick);
    man.root.updateMatrixWorld(true);
    const tips = digits.map(point);
    const pads = new Map<string, { d: number; n: Vector3 }>();
    let worst = -Infinity, dip = -Infinity;
    const skin = samples.map(({ mesh, i, pad }) => {
      const v = new Vector3().fromBufferAttribute(mesh.geometry.attributes.position, i);
      mesh.applyBoneTransform(i, v).applyMatrix4(mesh.matrixWorld);
      const r = Math.hypot(v.x, v.z);
      if (r <= TABLE.radius) dip = Math.max(dip, TABLE.feltY + (r > TABLE.feltRadius ? TABLE.railRise : 0) - v.y);
      if (item) {
        const { shape, size } = kindOf(item.kind);
        const p = v.toArray();
        const d = thingSignedDepth(p, item.p, item.q, shape, size);
        worst = Math.max(worst, d);
        if (pad && d > (pads.get(pad)?.d ?? -Infinity)) {
          pads.set(pad, { d, n: thingOutwardDir(p, item.p, item.q, shape, size, new Vector3()) });
        }
      }
      return v;
    });
    const thumb = pads.get("thumb");
    const opposed = [...pads.values()].filter(p => thumb && Math.abs(thumb.d) <= 0.001 &&
      Math.abs(p.d) <= 0.001 && thumb.n.dot(p.n) < -0.5).length;
    return { arms: arms.map(point), tips, local: tips.map(v => h.worldToLocal(v.clone())), skin, worst, dip, opposed };
  };
}

for (const tier of ["rough", "film"] as const) {
  for (const product of ["whiskey_bottle", "flare"] as const) {
    it.skipIf(!builtOnDisk(tier)).each(["L", "R"] as const)(
      "published " + product + " grip, approach, clearance and seek parity (" + tier + ", %s)",
      async side => {
        const man = await joinFromDisk(tier);
        try {
          seatSal(man, config);
          const draw = probe(man, side);
          const w = emptyWorld(config, 1), uid = "bought.1", clock = clockNumbers(config);
          const list = w.things.list;
          w.shop.orders.push({ item: "beer", uid: "bought.2", tick: 1 });
          // Block actual listed places. Never reflect or move a served item to select a hand.
          if (side === "R") for (let i = 0; i < 6; ++i) {
            const { at } = orderChoice(list, product, ["beer"])!.landing;
            if (at[0] < 0) break;
            makeThing(w.things, "glass", [at[0], TABLE.feltY + kindOf("glass").size[1] / 2, at[1]],
              { id: "block." + i, owner: "You", where: "table" });
          }
          const reach = Math.round(config.shop.reachUnderSeconds * clock.tickHz);
          const start = reach + (side === "R" ? 13 : 0);
          const slide = Math.round(config.shop.slideAcrossSeconds * clock.tickHz);
          w.men.Sal.action = "serve";
          w.men.Sal.actionSince = 0;
          w.men.Sal.actionUntil = start + slide + SERVE_PUSH_TICKS + SERVE_RETURN_TICKS;
          let previous: ReturnType<typeof draw> | undefined, identity: Thing | undefined;
          let down = Infinity, held = 0, touching = 0, depth = -Infinity, released = -Infinity, dip = -Infinity;
          let arm = 0, skin = 0, local = 0, distal = 0;
          const cuts: [World, ReturnType<typeof draw>][] = [];
          for (w.tick = reach - 46; w.tick < Math.min(w.men.Sal.actionUntil, down + SERVE_PUSH_TICKS + SERVE_RETURN_TICKS); ++w.tick) {
            const t = w.tick;
            w.shop.serve = t < start ? { uid, item: product, phase: "reaching_under", since: Math.max(0, t - reach + 1) }
              : t < start + slide ? { uid, item: product, phase: "sliding", since: start } : null;
            const item = list.find(x => x.id === uid);
            expect(!!item).toBe(t > start);
            expect(list.some(x => x.id === "bought.2")).toBe(false);
            if (item && !identity) {
              identity = item;
              const way = serveWayOf(list, item)!;
              expect(way.byFloor).toBe(false);
              expect(way.side).toBe(side === "L" ? 1 : -1);
              down = way.downTick;
            }
            const pose = draw(w, item);
            // Keep checking every joint and all skin until the empty arm is home.
            if (previous) {
              arm = Math.max(arm, step(previous.arms, pose.arms));
              skin = Math.max(skin, step(previous.skin, pose.skin));
              distal = Math.max(distal, step(previous.tips, pose.tips));
              local = Math.max(local, step(previous.local, pose.local));
            }
            if (t >= reach - 7) dip = Math.max(dip, pose.dip);
            if (item) {
              expect(item).toBe(identity);
              const visible = drawnThings(list).filter(x => x.data.bought === uid);
              expect(visible).toHaveLength(1);
              expect(visible[0]).toBe(identity);
              if (t <= down + 1) {
                held++;
                if (pose.opposed >= 2) touching++;
                depth = Math.max(depth, pose.worst);
              } else released = Math.max(released, pose.worst);
            }
            if ([reach - 21, start + 1, down + 1, down + 2, down + 67, down + 68].includes(t)) cuts.push([structuredClone(w), pose]);
            previous = pose;
            stepBought(w, t, clock);
            stepPaths(w.things, t);
          }
          expect(cuts).toHaveLength(6);
          let cut = 0;
          for (const [world, expected] of cuts.reverse()) {
            const fresh = await joinFromDisk(tier);
            try {
              seatSal(fresh, config);
              for (const sample of [probe(fresh, side), draw]) {
                const single = sample(structuredClone(world));
                cut = Math.max(cut, step(single.arms, expected.arms), step(single.skin, expected.skin), step(single.tips, expected.tips));
              }
            } finally { fresh.dispose(); }
          }
          console.log({ tier, product, side, held, touching, depth, released, dip, arm, skin, local, distal, cut });
          expect(held).toBeGreaterThan(1);
          expect.soft(touching).toBe(held);
          expect.soft(depth).toBeLessThanOrEqual(0.001);
          expect.soft(Number.isFinite(released)).toBe(true);
          expect.soft(released).toBeLessThan(-0.001);
          expect.soft(dip).toBeLessThanOrEqual(0);
          expect.soft(arm).toBeLessThanOrEqual(0.06);
          expect.soft(skin).toBeLessThanOrEqual(0.06);
          expect.soft(local).toBeLessThanOrEqual(0.02);
          expect.soft(distal).toBeLessThanOrEqual(0.06);
          expect.soft(cut).toBeLessThanOrEqual(0.00001);
        } finally { man.dispose(); }
      }, 30_000,
    );
  }
}
