import { beforeAll, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { Quaternion, SkinnedMesh, Vector3 } from "three";
import { kindOf } from "../../src/scenes/table/kinds";
import type { World } from "../../src/core/world";
import { seatSal, type BuiltSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
// B14756. Same public inputs as shop.takeoff-table, seed 2. No scene loaded while stepping.
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { readTheList } from "../../src/sound/testing/listread";

async function replay() {
  const timing = await readTheList();
  const night = startNight({ preset: "night.later", seed: 2, autoplay: true });
  night.setSource({
    name: "scripted",
    at(tick) {
      const out = stillInputs(tick, config);
      const now = tick - night.startTick;
      const t = now % 704;
      const yaw = t < 600 ? 0 : t < 622 ? Math.min(170, (t-599)*8) : t < 682 ? 170 : Math.max(0, 170-(t-681)*8);
      const y = yaw * Math.PI / 360, p = -35 * (1-yaw/170) * Math.PI / 360;
      out.head = {
        p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM/2+0.3],
        q: [Math.cos(y)*Math.sin(p), Math.sin(y)*Math.cos(p), -Math.sin(y)*Math.sin(p), Math.cos(y)*Math.cos(p)],
      };
      const n = (now-30)/300;
      if (Number.isInteger(n) && n >= 0) out.presses.push("shop.buy:" + SHOP_ITEMS[(n+2)%SHOP_ITEMS.length].id);
      return out;
    },
  });
  return { timing, night };
}

const frames: World[] = [];
beforeAll(async () => {
  const { night, timing } = await replay();
  expect(timing.linesTimed).toBeGreaterThan(0);
  const world = night.engine.world;
  while (world.tick < 6340) {
    night.engine.step(1);
    if (world.tick >= 6278) frames.push(structuredClone(world));
  }
  const before = frames.find(w => w.tick === 6279)!;
  const cut = frames.find(w => w.tick === 6280)!;
  expect(before.men.Sal.action).toBe("serve");
  expect(cut.men.Sal.action).toBe("read a hand");
  expect(cut.men.Sal.cutOf?.action).toBe("serve");
  expect(cut.shop.serve?.item).toBe("quarters");
  expect(cut.things.list.find(t => t.id === cut.shop.serve?.uid)?.heldBy).toBeNull();
}, 60_000);

function skin(man: BuiltSal, side: string) {
  const vertices: { mesh: SkinnedMesh; index: number; was: Vector3 }[] = [];
  man.root.traverse(mesh => {
    if (!(mesh instanceof SkinnedMesh)) return;
    const { skinIndex, skinWeight, position } = mesh.geometry.attributes;
    const handBones = mesh.skeleton.bones.map(b =>
      /^(hand|(?:thumb|index|middle|ring|little)_[123])_[LR]$/.test(b.name) && b.name.endsWith(side));
    for (let index = 0; index < position.count; index++) {
      let sum = 0;
      for (let j = 0; j < 4; j++) {
        if (handBones[skinIndex.getComponent(index, j)]) sum += skinWeight.getComponent(index, j);
      }
      if (sum >= 0.25) vertices.push({ mesh, index, was: new Vector3() });
    }
  });
  expect(vertices.length).toBeGreaterThan(0);
  const v = new Vector3();
  return (world: World) => {
    // Conservative check against the standing glass's nominal cylinder.
    const glass = world.things.list.find(t => t.id === "glass.Sal")!;
    const [width, height] = kindOf(glass.kind).size;
    const center = new Vector3(...glass.p), local = new Quaternion(...glass.q).invert();
    let gap = Infinity;
    let peak = 0;
    for (const { mesh, index, was } of vertices) {
      mesh.getVertexPosition(index, v).applyMatrix4(mesh.matrixWorld);
      peak = Math.max(peak, v.distanceTo(was));
      was.copy(v);
      v.sub(center).applyQuaternion(local);
      gap = Math.min(gap, Math.max(Math.hypot(v.x, v.z) - width / 2, Math.abs(v.y) - height / 2));
    }
    if (world.tick >= 6280) expect(gap, side + " glass gap " + world.tick).toBeGreaterThan(0);
    return peak * 1000;
  };
}

for (const tier of ["rough", "film"] as const) {
  it(tier + ": both hands leave a released serve without a snap, through the next action", async () => {
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    const hands = ["L", "R"].map(side => skin(man, side));
    const poses = new Map<number, string>();
    const draw = (world: World) => {
      man.drawAt(world, world.tick);
      man.root.updateMatrixWorld(true);
      const matrices = new Float64Array(man.bones.length * 16);
      man.bones.forEach((b, i) => matrices.set(b.matrixWorld.elements, i * 16));
      return createHash("sha256").update(matrices).digest("hex");
    };
    for (const world of frames) {
      poses.set(world.tick, draw(world));
      const steps = hands.map(h => h(world));
      if (world.tick < 6280) continue;
      // The switch itself keeps the released hands in place. Also catch a
      // delayed snap when his lean finishes and the ordinary guards take over.
      expect(Math.max(...steps), "skin step (mm) " + world.tick).toBeLessThanOrEqual(world.tick === 6280 ? 2 : 60);
    }
    for (const world of [...frames].reverse()) {
      if (world.tick >= 6280) expect(draw(world), "reverse seek " + world.tick).toBe(poses.get(world.tick));
    }
    man.dispose();
  }, 60_000);
}
