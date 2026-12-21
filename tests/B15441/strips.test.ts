// Playback only: no shop head-hit substitute, browser, drawing or old test imports.
import { createHash } from "node:crypto";
import type { Mesh } from "three";
import { expect, it } from "vitest";
import type { ShopHair } from "../../src/core/world";
import { applyHair, hairShown } from "../../src/faces/hair";
import { headOf } from "../../src/faces/head";
import { parseGlb } from "../../src/scenes/sal/built/testing";

const grown: ShopHair = {
  salBald: false, salSidesCut: false, salNewHairCut: false,
  donnieMulletCut: false, donnieMustacheWhole: true, vinceHairCut: false,
};
const legacy = { ...grown, salNewHairCut: true };
const cut = (salNewHairMask: number) => ({ ...legacy, salNewHairMask });
const digest = (mesh: Mesh) => {
  const hash = createHash("sha256");
  for (const name of ["position", "color", "normal"]) {
    const a = mesh.geometry.getAttribute(name);
    if (a) hash.update(new Uint8Array(a.array.buffer, a.array.byteOffset, a.array.byteLength));
  }
  return hash.digest("hex");
};

for (const tier of ["rough", "film"] as const) {
  it(`Sal ${tier}: cuts follow rest-scalp x, accumulate and reset on the original shell`, async () => {
    const { scene } = await parseGlb(`public/assets/men/sal-head.${tier}.glb`);
    const head = headOf("Sal", tier, scene);
    const scalp = scene.getObjectByName("head") as Mesh;
    const skin = digest(scalp);
    const rest = scalp.geometry.getAttribute("position");
    // Dispatch only: a Sal mask alone never asks for another man's mesh.
    for (const man of ["Donnie", "Vince"] as const) {
      expect(applyHair({ ...head, man }, cut(6))).toBe(false);
    }
    expect(applyHair(head, { ...cut(4), salBald: true })).toBe(false);
    expect(applyHair(head, grown)).toBe(true);
    const shell = hairShown(head).grown!;
    const whole = shell.geometry;
    const full = digest(shell);
    const from = shell.userData.fromPoints as number[];
    const vertices = whole.getAttribute("position").count;
    const indices = whole.getIndex()!.count;
    expect(vertices).toBeGreaterThan(0);
    expect(indices).toBeGreaterThan(300);
    expect(from.length).toBe(vertices);
    expect(applyHair(head, { ...grown, salNewHairMask: 6 })).toBe(false);
    expect(applyHair(head, legacy)).toBe(true);
    const centre = digest(shell);
    const original = shell.geometry;
    expect(centre).not.toBe(full);
    expect(applyHair(head, cut(1))).toBe(false);
    expect(applyHair(head, cut(8))).toBe(false);
    expect(shell.geometry).toBe(original);

    // Compare every coordinate and colour to the two endpoints. Check the
    // all-cut endpoint independently against the original 1.5 mm stubble.
    expect(applyHair(head, cut(7))).toBe(true);
    const short = shell.geometry;
    const uncut = whole.getAttribute("position");
    const low = short.getAttribute("position");
    const moved = [0, 0, 0];
    let heightError = 0;
    for (let i = 0; i < vertices; i++) {
      const j = from[i]!, x = rest.getX(j), y = rest.getY(j), z = rest.getZ(j);
      const high = Math.hypot(uncut.getX(i) - x, uncut.getY(i) - y, uncut.getZ(i) - z);
      const down = Math.hypot(low.getX(i) - x, low.getY(i) - y, low.getZ(i) - z);
      heightError = Math.max(heightError, Math.abs(down - Math.min(high, 0.0015)));
      if (high - down > 0.001) moved[x < -0.03 ? 0 : x > 0.03 ? 2 : 1]++;
    }
    expect(heightError).toBeLessThan(1e-6);
    expect(moved.every(n => n > 0)).toBe(true);

    for (const bits of [2, 3, 4, 5, 6, 7, 1]) {
      expect(applyHair(head, cut(bits))).toBe(true);
      const shown = hairShown(head);
      expect(shown.key).toBe("sal.grown+sal.grown.strip");
      expect(shown.unlaid).toEqual([]);
      expect(shown.grown).toBe(shell);
      expect(shell.parent).toBe(scalp);
      expect(shell.material).toBe(scalp.material);
      const geometry = shell.geometry;
      expect(geometry.getIndex()!.count).toBe(indices);
      expect(geometry.getAttribute("position").count).toBe(vertices);
      expect(shell.userData.fromPoints).toEqual(from);
      expect(applyHair(head, cut(bits))).toBe(false);
      expect(shell.geometry).toBe(geometry);
      for (const name of ["position", "color"]) {
        const a = whole.getAttribute(name), b = short.getAttribute(name), actual = geometry.getAttribute(name);
        let error = 0;
        for (let i = 0; i < vertices; i++) {
          const x = rest.getX(from[i]!);
          const t = Math.max(0, Math.min(1, (Math.abs(x) - 0.016) / 0.014));
          const side = t * t * (3 - 2 * t);
          const fraction = (bits & 1 ? 1 - side : 0) + (bits & (x < 0 ? 2 : 4) ? side : 0);
          for (let c = 0; c < 3; c++) {
            const expected = a.getComponent(i, c) * (1 - fraction) + b.getComponent(i, c) * fraction;
            error = Math.max(error, Math.abs(actual.getComponent(i, c) - expected));
          }
        }
        expect(error, `${name} mask ${bits}`).toBeLessThan(1e-6);
      }
    }
    expect(digest(shell)).toBe(centre);
    expect(applyHair(head, undefined)).toBe(true);
    expect(hairShown(head)).toEqual({ key: "", unlaid: [], grown: null });
    expect(applyHair(head, cut(4))).toBe(true);
    expect(digest(shell)).not.toBe(centre);
    expect(applyHair(head, grown)).toBe(true);
    expect(digest(shell)).toBe(full);
    expect(digest(scalp)).toBe(skin);
  }, 60_000);
}
