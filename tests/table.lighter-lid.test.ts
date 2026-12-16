import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Thing } from "../src/core/world";
import { LIGHTER_SHUT_RAD, isLighterOpen, makeLighterDraw, splitLighterGeometry } from "../src/scenes/table/lighterdraw";

const loadGlbLighterGeometry = (tier: "rough" | "film"): THREE.BufferGeometry => {
  const buf = readFileSync(`public/models/table/table_props.${tier}.glb`);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const binOff = 20 + jsonLen + 8;
  const node = gltf.nodes.find((n: { name?: string }) => n.name === "table.thing.lighter");
  const prim = gltf.meshes[node.mesh].primitives[0];
  const geom = new THREE.BufferGeometry();

  const readAcc = (accIdx: number) => {
    const acc = gltf.accessors[accIdx];
    const bv = gltf.bufferViews[acc.bufferView];
    const off = binOff + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const comps = acc.type === "VEC3" ? 3 : acc.type === "VEC2" ? 2 : 1;
    const len = acc.count * comps;
    if (acc.componentType === 5126) return { arr: new Float32Array(buf.buffer, buf.byteOffset + off, len), comps };
    if (acc.componentType === 5123) return { arr: new Uint16Array(buf.buffer, buf.byteOffset + off, len), comps };
    return { arr: new Uint32Array(buf.buffer, buf.byteOffset + off, len), comps };
  };

  const pos = readAcc(prim.attributes.POSITION);
  geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos.arr), pos.comps));
  if (prim.attributes.NORMAL !== undefined) {
    const nrm = readAcc(prim.attributes.NORMAL);
    geom.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nrm.arr), nrm.comps));
  }
  if (prim.indices !== undefined) {
    const idx = readAcc(prim.indices);
    geom.setIndex(new THREE.BufferAttribute(idx.arr, 1));
  }
  return geom;
};

const makeLighterThing = (id: string, open: boolean): Thing => ({
  id,
  kind: "lighter",
  owner: null,
  where: "hand",
  heldBy: "right",
  p: [0.12, 0.92, 0.42],
  q: [0, 0, 0, 1],
  v: [0, 0, 0],
  w: [0, 0, 0],
  asleep: false,
  data: open ? { open: true } : {},
});

describe("lighter open/shut lid draw (B8141 / B8163)", () => {
  it("isLighterOpen is true strictly when data.open === true and false when key is absent", () => {
    expect(isLighterOpen({ data: { open: true } })).toBe(true);
    expect(isLighterOpen({ data: {} })).toBe(false);
    expect(isLighterOpen({ data: { open: false } })).toBe(false);
    expect(isLighterOpen(null)).toBe(false);
  });

  for (const tier of ["rough", "film"] as const) {
    it(`splits real ${tier} GLB lighter into body and lid and closes flush onto the case rim`, () => {
      const src = loadGlbLighterGeometry(tier);
      const split = splitLighterGeometry(src);
      expect(split.fromGlb).toBe(true);
      expect(split.body.getAttribute("position").count).toBeGreaterThan(0);
      expect(split.lid.getAttribute("position").count).toBeGreaterThan(0);

      // Rotate lid vertices by LIGHTER_SHUT_RAD around hinge and verify lid closes flush onto [hingeX, bodyMaxX].
      const bodyBox = split.body.boundingBox!;
      const lidPos = split.lid.getAttribute("position") as THREE.BufferAttribute;
      const c = Math.cos(LIGHTER_SHUT_RAD);
      const s = Math.sin(LIGHTER_SHUT_RAD);
      let shutMinX = Infinity;
      let shutMaxX = -Infinity;
      let shutMinY = Infinity;
      let shutMaxY = -Infinity;
      for (let i = 0; i < lidPos.count; i++) {
        const lx = lidPos.getX(i);
        const ly = lidPos.getY(i);
        const rx = split.hinge[0] + lx * c - ly * s;
        const ry = split.hinge[1] + lx * s + ly * c;
        if (rx < shutMinX) shutMinX = rx;
        if (rx > shutMaxX) shutMaxX = rx;
        if (ry < shutMinY) shutMinY = ry;
        if (ry > shutMaxY) shutMaxY = ry;
      }
      expect(shutMinX).toBeCloseTo(split.hinge[0], 3);
      expect(shutMaxX).toBeCloseTo(bodyBox.max.x, 3);
      expect(shutMinY).toBeCloseTo(split.hinge[1], 3);
      expect(shutMaxY - shutMinY).toBeCloseTo(0.018, 3);

      split.body.dispose();
      split.lid.dispose();
      src.dispose();
    });
  }

  it("toggles lid open -> shut -> open cleanly, hides when absent, and disposes cleanly", () => {
    const src = loadGlbLighterGeometry("rough");
    const mat = new THREE.MeshStandardMaterial();
    const drawer = makeLighterDraw(src, mat);

    const openLighter = makeLighterThing("shop.lighter.1", true);
    drawer.begin();
    drawer.put(openLighter, openLighter.p, openLighter.q);
    drawer.end();
    const rowsOpen = drawer.group.userData.rows as Array<{ id: string; open: boolean; lidRad: number }>;
    expect(rowsOpen).toEqual([{ id: "shop.lighter.1", open: true, lidRad: 0 }]);
    const slot0 = drawer.group.children[0] as THREE.Group;
    const lidMesh = slot0.getObjectByName("lighter.lid") as THREE.Mesh;
    expect(slot0.visible).toBe(true);
    expect(lidMesh.rotation.z).toBe(0);

    // Close lid (key deleted, matching table_builder_twenty's stepShopSaid)
    const shutLighter = makeLighterThing("shop.lighter.1", false);
    drawer.begin();
    drawer.put(shutLighter, shutLighter.p, shutLighter.q);
    drawer.end();
    expect(slot0.visible).toBe(true);
    expect(lidMesh.rotation.z).toBeCloseTo(LIGHTER_SHUT_RAD, 6);

    // Reopen lid
    drawer.begin();
    drawer.put(openLighter, openLighter.p, openLighter.q);
    drawer.end();
    expect(lidMesh.rotation.z).toBe(0);

    // Put away (not submitted in frame) -> hidden
    drawer.begin();
    drawer.end();
    expect(slot0.visible).toBe(false);

    drawer.dispose();
    expect(drawer.group.children.length).toBe(0);
    mat.dispose();
    src.dispose();
  });
});
