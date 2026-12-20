// B14193: E4.08 on the played night, including the reach below the edge
// and the empty hand coming back. Read the same skin as handsunder.tool,
// not just a wrist or a proxy for the fingers.
import * as THREE from "three";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { TABLE } from "../../src/scenes/table/layout";
import type { BowlHanded } from "../../src/scenes/vince/bowlhand";
import { readTheList } from "../../src/sound/testing/listread";

// Clip the straight segment between two samples at the top surface.
// The radial range of the part below it must miss the entire annulus.
function crosses(a: THREE.Vector3, b: THREE.Vector3, y: number, inner: number, outer: number) {
  const top = y - 0.00005; // same 0.05 mm threshold as handsunder.tool
  if (a.y >= top && b.y >= top) return false;
  const dx = b.x - a.x, dz = b.z - a.z;
  const lo = a.y < top ? 0 : (top - a.y) / (b.y - a.y);
  const hi = b.y < top ? 1 : (top - a.y) / (b.y - a.y);
  const r = (t: number) => Math.hypot(a.x + dx * t, a.z + dz * t);
  const d = dx * dx + dz * dz;
  const near = d ? THREE.MathUtils.clamp(-(a.x * dx + a.z * dz) / d, lo, hi) : lo;
  return r(near) < outer && Math.max(r(lo), r(hi)) >= inner;
}

for (const tier of ["rough", "film"] as const) {
  it(tier + ": Vince takes his right hand around the rail both ways without losing his bowl", async () => {
    await readTheList();
    const seat = await seatThree(tier);
    try {
      const man = seat.men.Vince;
      const points: [THREE.SkinnedMesh, number, THREE.Vector3][] = [];
      man.root.traverse(o => {
        const mesh = o as THREE.SkinnedMesh;
        if (!mesh.isSkinnedMesh) return;
        const { skinIndex: ids, skinWeight: weights } = mesh.geometry.attributes;
        for (let i = 0; i < ids.count; i++) {
          let best = 0;
          for (let j = 1; j < 4; j++) if (weights.getComponent(i, j) > weights.getComponent(i, best)) best = j;
          const name = mesh.skeleton.bones[ids.getComponent(i, best)].name;
          if (/^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_R$/.test(name)) points.push([mesh, i, new THREE.Vector3()]);
        }
      });
      expect(points.length).toBeGreaterThan(0);
      const { engine } = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
      const w = engine.world, v = new THREE.Vector3(), wrist = v.clone(), last = v.clone();
      const upper = man.root.getObjectByName("upper_arm_R")!, forearm = man.root.getObjectByName("forearm_R")!;
      const elbow = v.clone(), shoulder = v.clone();
      let arm = 0, fore = 0, lengthChange = 0, swept = 0;
      let min = Infinity, worst = 0, under = 0, peak = 0, peakAt = 0, off = 0, carry = 0, returned = false;
      const first = 73888, end = 74248;
      for (let t = 1; t <= end; t++) {
        engine.step(1);
        if (t < first) continue;
        const { bowl } = man.drawAt(w, t) as { bowl?: BowlHanded };
        man.root.updateMatrixWorld(true);
        seat.bones.Vince.R.getWorldPosition(wrist);
        upper.getWorldPosition(shoulder);
        forearm.getWorldPosition(elbow);
        if (t === first) { arm = shoulder.distanceTo(elbow); fore = elbow.distanceTo(wrist); }
        lengthChange = Math.max(lengthChange, Math.abs(shoulder.distanceTo(elbow) - arm), Math.abs(elbow.distanceTo(wrist) - fore));
        const step = t === first ? 0 : wrist.distanceTo(last);
        if (step > peak) { peak = step; peakAt = t; }
        last.copy(wrist);
        const way = w.things.vinceBowl;
        if (way && t >= way.riseTick && t < (way.awayTick ?? Infinity)) {
          expect(bowl?.inHand, "holding at " + t).toBe(true);
          expect(bowl?.to).toBe(1);
          off = Math.max(off, bowl!.off);
          carry++;
        }
        if (t === 74228) {
          expect(bowl?.inHand).toBe(false);
          returned = !!way?.back;
        }
        let low = Infinity, radial = Infinity;
        for (const [mesh, i, previous] of points) {
          mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
          if (t > first && (crosses(previous, v, TABLE.feltY, 0, TABLE.feltRadius)
            || crosses(previous, v, TABLE.feltY + TABLE.railRise, TABLE.feltRadius, TABLE.radius))) swept++;
          previous.copy(v);
          const r = Math.hypot(v.x, v.z);
          if (v.y < TABLE.feltY + TABLE.railRise) radial = Math.min(radial, r - TABLE.radius);
          if (r < TABLE.radius) low = Math.min(low, v.y - TABLE.feltY - (r >= TABLE.feltRadius ? TABLE.railRise : 0));
        }
        if (low < min) { min = low; worst = t; }
        if (low < -0.00005) under++;
        if (bowl && bowl.to < 1 && (step > 0.001 || t === 74228)) {
          console.log(tier, t, "wrist mm", wrist.toArray().map(n => (n * 1000).toFixed(1)).join(","),
            "step, top gap, outside gap mm", ...[step, low, radial].map(n => (n * 1000).toFixed(3)));
        }
      }
      console.log({ tier, vertices: points.length, first, end, under, minMM: min * 1000, worst, peakMM: peak * 1000, peakAt, carry, offMM: off * 1000, returned, swept, lengthChangeMM: lengthChange * 1000 });
      expect(returned).toBe(true);
      expect(carry).toBeGreaterThan(0);
      expect(off).toBeLessThanOrEqual(0.002);
      expect(peak).toBeLessThanOrEqual(0.060);
      expect(under).toBe(0);
      expect(swept).toBe(0);
      expect(lengthChange).toBeLessThan(0.0001);
    } finally { seat.leave(); }
  }, 600000);
}
