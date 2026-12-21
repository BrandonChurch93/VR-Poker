// Playback only. The B15458 fixture owns the drawn head/contact transform.
import { createHash } from "node:crypto";
import type { BufferAttribute, InterleavedBufferAttribute, Mesh } from "three";
import { expect, it } from "vitest";
import type { ShopHair } from "../../src/core/world";
import { applyHair, hairShown } from "../../src/faces/hair";
import regions from "../../src/faces/hair.regions.json";
import { headOf } from "../../src/faces/head";
import { parseGlb } from "../../src/scenes/sal/built/testing";

const whole: ShopHair = {
  salBald: true, salSidesCut: false, salNewHairCut: false, donnieMulletCut: false,
  donnieMustacheWhole: true, vinceHairCut: false,
};
const legacy = { ...whole, vinceHairCut: true };
const cut = (vinceHairMask: number) => ({ ...legacy, vinceHairMask });
type Attribute = BufferAttribute | InterleavedBufferAttribute;
const version = (a: Attribute) => "data" in a ? a.data.version : a.version;
const snapshot = (a: Attribute) => {
  const values = new Float32Array(a.count * a.itemSize);
  for (let j = 0; j < values.length; j++) values[j] = a.getComponent(Math.floor(j / a.itemSize), j % a.itemSize);
  return values;
};
const digest = (mesh: Mesh) => {
  const h = createHash("sha256");
  for (const name of ["position", "color"]) h.update(Buffer.from(snapshot(mesh.geometry.getAttribute(name)).buffer));
  return h.digest("hex");
};

for (const tier of ["rough", "film"] as const) {
  it(`Vince ${tier}: blade strips use the original head, not the last cut`, async () => {
    const { scene } = await parseGlb(`public/assets/men/vince-head.${tier}.glb`);
    const head = headOf("Vince", tier, scene);
    const mesh = scene.getObjectByName("head") as Mesh;
    const { geometry, material } = mesh;
    const part = geometry.getAttribute("_part");
    const index = geometry.getIndex();
    const pos = geometry.getAttribute("position");
    const colour = geometry.getAttribute("color");
    const rest = snapshot(pos), paint = snapshot(colour), file = digest(mesh);
    const row = regions.men.vince[tier];
    expect(pos.count).toBe(row.points);
    expect(applyHair(head, undefined)).toBe(false);
    expect(applyHair(head, { ...whole, vinceHairMask: 7 })).toBe(false);
    expect(applyHair(head, legacy)).toBe(true);
    const middle = digest(mesh);
    expect(middle).not.toBe(file);
    for (const bits of [1, 0, 8, -1, 2.5]) expect(applyHair(head, cut(bits))).toBe(false);
    expect(applyHair(head, { ...legacy, salNewHairCut: true, salNewHairMask: 6 })).toBe(false);

    // Each order starts after regrowth. At every step check all points,
    // including colour outside the strip, against the saved file coordinates.
    const results = new Map<number, string>([[1, middle]]);
    for (const order of [[1, 3, 7], [4, 6, 7], [2, 3, 7], [4, 5, 7]]) {
      expect(applyHair(head, whole)).toBe(true);
      expect(digest(mesh)).toBe(file);
      expect(geometry.getAttribute("color")).toBe(colour);
      for (const bits of order) {
        expect(applyHair(head, cut(bits))).toBe(true);
        expect(hairShown(head)).toEqual({ key: "vince.strip", grown: null, unlaid: [] });
        expect(mesh.geometry).toBe(geometry);
        expect(mesh.material).toBe(material);
        expect(geometry.getIndex()).toBe(index);
        expect(geometry.getAttribute("position")).toBe(pos);
        const now = geometry.getAttribute("color");
        const stamp = version(pos);
        expect(applyHair(head, cut(bits))).toBe(false);
        expect(version(pos)).toBe(stamp);
        expect(geometry.getAttribute("color")).toBe(now);
        let distanceError = 0, colourError = 0;
        for (let i = 0; i < pos.count; i++) {
          const x = rest[3*i]!, y = rest[3*i+1]!, z = rest[3*i+2]!;
          let weight = 0;
          if (Math.round(part.getX(i)) === 6 && y >= -0.05) {
            const t = Math.min(1, Math.max(0, (Math.abs(x) - 0.017) / 0.013));
            const edge = t * t * (3 - 2 * t);
            if (bits & 1) weight += 1 - edge;
            if (bits & (x < 0 ? 2 : 4)) weight += edge;
          }
          const moved = Math.hypot(pos.getX(i) - x, pos.getY(i) - y, pos.getZ(i) - z);
          const radius = Math.hypot(x, y - 0.03, z + 0.09);
          distanceError = Math.max(distanceError, Math.abs(moved - Math.min(0.02 * weight, radius / 2)));
          for (let c = 0; c < colour.itemSize; c++) {
            const before = paint[i * colour.itemSize + c]!;
            const ratio = c < 3 ? row.skinOverHair[c]! * 0.35 : 1;
            const expected = before * (1 + (ratio - 1) * weight);
            colourError = Math.max(colourError, Math.abs(now.getComponent(i, c) - expected));
          }
        }
        expect(distanceError).toBeLessThan(1e-6);
        expect(colourError).toBeLessThan(2e-6);
        const fingerprint = digest(mesh);
        if (results.has(bits)) expect(fingerprint).toBe(results.get(bits));
        results.set(bits, fingerprint);
      }
    }
    expect(new Set([file, ...results.values()]).size).toBe(8);
    expect(applyHair(head, legacy)).toBe(true);
    expect(digest(mesh)).toBe(middle);
    expect(applyHair(head, { ...whole, vinceHairMask: 2 })).toBe(true);
    expect(digest(mesh)).toBe(file);
    expect(applyHair(head, cut(2))).toBe(true);
    expect(applyHair(head, undefined)).toBe(true);
    expect(hairShown(head)).toEqual({ key: "", grown: null, unlaid: [] });
    expect(geometry.getAttribute("color")).toBe(colour);
    expect(digest(mesh)).toBe(file);
  }, 60_000);
}
