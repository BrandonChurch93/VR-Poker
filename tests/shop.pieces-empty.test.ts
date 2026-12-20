import * as THREE from "three";
import { expect, it } from "vitest";
import { buildFlatPieces } from "../src/shop/pieces3d";

it("sends no empty piece buffers between lens samples and refreshes every row on reuse", () => {
  const texture = new THREE.Texture();
  const flat = buildFlatPieces("shop.uses.pieces", 2, texture, texture);
  const g = flat.mesh.geometry;
  const versions = () => [g.index!.version, ...["position", "aSize", "aColor", "aKind", "aThin"]
    .map(name => (g.getAttribute(name) as THREE.BufferAttribute).version)];
  const empty = () => {
    const before = versions();
    flat.begin([1, 0, 0]);
    expect(flat.put("invisible", 2, 0, 0, 1, 0, 1, 1, 1, 0, false)).toBe(false);
    expect(flat.end()).toBe(0);
    expect(g.drawRange.count).toBe(0);
    expect(flat.mesh.visible).toBe(false);
    expect(flat.list()).toHaveLength(0);
    expect(versions()).toEqual(before);
  };
  try {
    empty();
    for (const x of [2, 3]) {
      const before = versions();
      flat.begin([1, 0, 0]);
      expect(flat.put("spark", x, 0, 0, 1, 1, 1, 1, 1, 0, true)).toBe(true);
      expect(flat.end()).toBe(1);
      expect(g.drawRange.count).toBe(6);
      expect(flat.mesh.visible).toBe(true);
      expect(g.getAttribute("position").getX(0)).toBe(x - 1);
      expect(versions()).toEqual(before.map(v => v + 1));
      empty();
      empty();
    }
  } finally {
    flat.dispose();
    texture.dispose();
  }
});
