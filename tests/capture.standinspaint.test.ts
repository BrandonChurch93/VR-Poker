// THE `standins` VIEW LEAVES NO COLOUR WHERE NOTHING IS FLAGGED (the lead's B8041, 3b).
// src/core/CONTRACT.md, section F: "The `standins` diagnostic view paints every marked object in `STAND_IN_COLOUR`
// and everything else black". tools/lib/measures.mjs flaggedPixels counts every pixel that is not black as a flagged
// one. The page left a shape that was not flagged in its own colour, so the measure could pass for no unit:
// MEASURED on 07307998 from the seat, 852,699 of 921,600 pixels counted as flagged (92.52 in a hundred).
// Checked here on plain shapes with no browser: what the paint does to each kind of shape, and that it is undone.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { INSTANCES_ROW } from "../src/core/instances";
import { STAND_IN_COLOUR, markStandIn } from "../src/core/parts";
import { paintStandIns, type StandInPaints } from "../src/capture/standinspaint";

const paints = (): StandInPaints => ({
  flagged: new THREE.MeshBasicMaterial({ color: STAND_IN_COLOUR }),
  flaggedMany: new THREE.MeshBasicMaterial({ color: STAND_IN_COLOUR }),
  black: new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }),
  blackMany: new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }),
});
const box = (material: THREE.Material | THREE.Material[], name: string) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
  m.name = name;
  return m;
};
const many = (mesh: THREE.Mesh) => {
  mesh.geometry.setAttribute(INSTANCES_ROW, new THREE.InstancedBufferAttribute(new Float32Array(4), 4));
  return mesh;
};
const selfFlagging = (on: number) => new THREE.ShaderMaterial({ uniforms: { flagged: { value: on }, uFlagColour: { value: new THREE.Color(STAND_IN_COLOUR) } } });

const stage = () => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x203040);
  const root = new THREE.Group();
  scene.add(root);
  const p = paints();
  return { scene, root, p };
};

describe("the `standins` view of the game's scene", () => {
  it("a flagged shape is the stand-in colour, a shape that draws many at once by the many's paint (as before)", () => {
    const { scene, root, p } = stage();
    const a = box(new THREE.MeshStandardMaterial({ color: 0x884422 }), "a stand-in");
    const b = many(box(new THREE.MeshStandardMaterial({ color: 0x884422 }), "a stand-in of many"));
    root.add(a, b);
    markStandIn("room.door", a);
    markStandIn("table.chips", b);
    paintStandIns(scene, root, p);
    expect(a.material).toBe(p.flagged);
    expect(b.material).toBe(p.flaggedMany);
  });

  it("a solid shape that is not flagged is black, in the game's root and outside it, one or many, each of its materials", () => {
    const { scene, root, p } = stage();
    const built = box(new THREE.MeshStandardMaterial({ color: 0x884422 }), "a built wall");
    const builtMany = many(box(new THREE.MeshStandardMaterial({ color: 0x228844 }), "built chips"));
    const two = box([new THREE.MeshStandardMaterial({ color: 0xffffff }), new THREE.MeshBasicMaterial({ color: 0x00ff00 })], "two materials");
    const outside = box(new THREE.MeshBasicMaterial({ color: 0xffffff }), "outside the root");
    root.add(built, builtMany, two);
    scene.add(outside);
    paintStandIns(scene, root, p);
    expect(built.material, built.name).toBe(p.black);
    expect(builtMany.material, builtMany.name).toBe(p.blackMany);
    expect(two.material, two.name).toEqual([p.black, p.black]);
    expect(outside.material, outside.name).toBe(p.black);
    // Black hides what is behind it, as the built shape does in the game: it is still drawn.
    for (const o of [built, builtMany, two, outside]) expect(o.layers.mask, o.name).not.toBe(0);
  });

  it("a shape that is not flagged and can be seen through is not drawn: it leaves no colour and hides no flag behind it", () => {
    const { scene, root, p } = stage();
    const glass = box(new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }), "glass");
    const cut = box(new THREE.MeshStandardMaterial({ color: 0x553311, alphaTest: 0.5 }), "hair cards");
    const mapped = box(new THREE.MeshStandardMaterial({ color: 0x553311, alphaMap: new THREE.Texture() }), "a cut-out by a map");
    const points = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xffffff }));
    const line = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffffff }));
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xffffff }));
    root.add(glass, cut, mapped, points, line, sprite);
    const kept = [glass, cut, mapped, points, line, sprite].map((o) => [o, (o as THREE.Mesh).material, o.layers.mask] as const);
    const unpaint = paintStandIns(scene, root, p);
    for (const [o] of kept) expect(o.layers.mask, o.name || o.type).toBe(0);
    unpaint();
    for (const [o, material, mask] of kept) {
      expect(o.layers.mask, o.name || o.type).toBe(mask);
      expect((o as THREE.Mesh).material, o.name || o.type).toBe(material);
    }
  });

  it("a shape that flags itself keeps its own material: by its `flagged` number, or by wearing the stand-in colour", () => {
    const { scene, root, p } = stage();
    const smoke = box(selfFlagging(1), "smoke that flags itself");
    const sheet = box(new THREE.MeshBasicMaterial({ color: STAND_IN_COLOUR, transparent: true, opacity: 0.6 }), "a sheet in the stand-in colour");
    const notNow = box(selfFlagging(0), "a material of the look that is not flagged");
    const halves = box([selfFlagging(1), new THREE.MeshStandardMaterial({ color: 0x777777 })], "one flagged material of two");
    root.add(smoke, sheet, notNow, halves);
    const smokeWas = smoke.material;
    const sheetWas = sheet.material;
    const flaggedHalf = (halves.material as THREE.Material[])[0];
    paintStandIns(scene, root, p);
    expect(smoke.material).toBe(smokeWas);
    expect(sheet.material).toBe(sheetWas);
    expect(smoke.layers.mask).not.toBe(0);
    expect(sheet.layers.mask).not.toBe(0);
    expect(notNow.material).toBe(p.black);
    expect(halves.material).toEqual([flaggedHalf, p.black]);
  });

  it("the ground behind everything is black, and all of it is put back as it was", () => {
    const { scene, root, p } = stage();
    const background = scene.background;
    const flagged = box(new THREE.MeshStandardMaterial({ color: 0x884422 }), "a stand-in");
    const built = box(new THREE.MeshStandardMaterial({ color: 0x884422 }), "built");
    const two = box([new THREE.MeshStandardMaterial(), new THREE.MeshStandardMaterial()], "two");
    root.add(flagged, built, two);
    markStandIn("room.door", flagged);
    const was = [flagged, built, two].map((o) => [o, o.material, o.layers.mask] as const);
    const unpaint = paintStandIns(scene, root, p);
    expect((scene.background as THREE.Color).getHex()).toBe(0x000000);
    unpaint();
    expect(scene.background).toBe(background);
    for (const [o, material, mask] of was) {
      expect(o.material, o.name).toBe(material);
      expect(o.layers.mask, o.name).toBe(mask);
    }
  });
});
