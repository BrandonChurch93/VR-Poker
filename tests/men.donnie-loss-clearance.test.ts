// Focused repeat: vitest run tests/men.donnie-loss-clearance.test.ts
// At the same tick, change only the extra bend. The rough body is one
// mesh; use the same skin weights to separate fingers from chest on both.
import { expect, it } from "vitest";
import { BufferAttribute, BufferGeometry, Matrix4, SkinnedMesh, Vector3 } from "three";
import { MeshBVH } from "three-mesh-bvh";
import { startNight } from "../src/capture/worldtake";
import type { ManState } from "../src/core/world";
import type { BuiltDonnie } from "../src/scenes/donnie/built/man";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { readTheList } from "../src/sound/testing/listread";

function touches(body: BuiltDonnie) {
  const hand: number[] = [], chest: number[] = [], p = new Vector3();
  body.root.traverseVisible(mesh => {
    if (!(mesh instanceof SkinnedMesh)) return;
    const { skinIndex, skinWeight } = mesh.geometry.attributes, index = mesh.geometry.index!;
    const part = Array.from({ length: skinIndex.count }, (_, i) => {
      let fingers = 0, trunk = 0, arm = 0;
      for (let j = i * 4; j < i * 4 + 4; j++) {
        const name = mesh.skeleton.bones[skinIndex.array[j]].name, w = skinWeight.array[j];
        if (/^(hand|thumb|index|middle|ring|pinky)_/.test(name)) fingers += w;
        else if (/^(shoulder|upper_arm|forearm)_/.test(name)) arm += w;
        else if (/^(chest|spine|neck)/.test(name)) trunk += w;
      }
      return fingers > .5 ? 3 : fingers + arm > .5 ? 2 : trunk > .2 ? 1 : 0;
    });
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
      const kind = Math.max(part[a], part[b], part[c]);
      if (kind !== 1 && kind !== 3) continue;
      const dest = kind === 3 ? hand : chest;
      for (const v of [a, b, c]) {
        mesh.getVertexPosition(v, p).applyMatrix4(mesh.matrixWorld);
        dest.push(p.x, p.y, p.z);
      }
    }
  });
  const geometry = (xyz: number[]) => {
    if (!xyz.length) throw new Error("missing skin");
    const g = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float64Array(xyz), 3));
    return Object.assign(g, { boundsTree: new MeshBVH(g) });
  };
  return geometry(hand).boundsTree.intersectsGeometry(geometry(chest), new Matrix4());
}

it("Donnie’s raised-hand clip: the fingers clear the jacket on the way back, with both wrists unchanged", async () => {
  await readTheList();
  const { engine } = startNight({ preset: "night.first", mode: "capture", seed: 1987, autoplay: true });
  const w = engine.world, s = w.men.Donnie;
  while (!s.showdownLoss && w.tick < 9000) engine.step(1);
  expect(s.showdownLoss?.short).toBe(true);
  const start = w.tick;
  const seats = await Promise.all([seatThree("rough", false), seatThree("film", false)]);
  try {
    for (let step = 6; step <= 12; step++) {
      engine.step(start + step * 4 - w.tick);
      for (const seat of seats) {
        const body = seat.men.Donnie as unknown as BuiltDonnie;
        body.stepped = false;
        const sample = (showdownLoss: ManState["showdownLoss"]) => {
          body.drawAt({ ...w, men: { ...w.men, Donnie: { ...s, showdownLoss } } }, w.tick);
          const wrists = Object.values(seat.bones.Donnie).map(b => b.getWorldPosition(new Vector3()));
          return { hit: touches(body), wrists };
        };
        const off = sample(undefined), on = sample(s.showdownLoss);
        const label = seat.tier + " tick " + w.tick;
        expect(off.hit, label).toBe(false);
        expect(on.hit, label).toBe(false);
        on.wrists.forEach((v, i) => expect(v.distanceTo(off.wrists[i]), label).toBeLessThan(1e-5));
        // Positive control: steps 2 and 1 supply exactly .18 and .08,
        // the two rejected return amounts, over this very same live pose.
        if (step >= 11) expect(sample({ short: true, since: w.tick - (13 - step) * 4 }).hit, label).toBe(true);
      }
    }
  } finally { seats.forEach(seat => seat.leave()); }
}, 90_000);
