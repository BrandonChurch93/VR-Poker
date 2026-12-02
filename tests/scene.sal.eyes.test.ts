// HIS EYES UNDER THE WIDE LIGHT (src/scenes/sal/built/wear.ts, `eyesTakeBulb`; the manager's M51; the lead, B260).
// The word is the world's own (`EYE_FROM_BULB`, src/world/lights.ts) and the key is the look's
// (`lightGroups.lamp.wide.eyesFromBulb`, config/look.json): this folder adds no word and no number. On a tree whose
// world has no such word nothing is marked, and the test says so.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import * as world from "../src/world";
import { EYE_FROM_BULB, EYES, eyesFromBulbAsked, eyesTakeBulb, KEPT } from "../src/scenes/sal/built/wear";

/** What three.js gives a standard material of its own, before anything is laid on it. */
const PLAIN = { ...new THREE.MeshStandardMaterial().defines };

const head = (): { root: THREE.Object3D; by: Record<string, THREE.MeshStandardMaterial> } => {
  const root = new THREE.Object3D();
  const by: Record<string, THREE.MeshStandardMaterial> = {};
  for (const name of ["clay_eye.001", "clay_iris.001", "clay_pupil", "clay_head", "clay_cigar"]) {
    const m = new THREE.MeshStandardMaterial();
    m.name = name;
    by[name] = m;
    root.add(new THREE.Mesh(new THREE.BufferGeometry(), m));
  }
  return { root, by };
};

describe("the built Sal: his eyeballs and the wide light", () => {
  it("the word is the world's own, read by its name, and the three eyeball materials are ones the file keeps", () => {
    expect(EYE_FROM_BULB).toBe((world as { EYE_FROM_BULB?: string }).EYE_FROM_BULB);
    for (const name of EYES) expect(KEPT, name).toContain(name);
    console.log(EYE_FROM_BULB === undefined ? "NO WORD `EYE_FROM_BULB` in src/world of this tree: nothing can be marked here" : `the world's word is ${EYE_FROM_BULB}; the look's key asks it: ${eyesFromBulbAsked()}`);
  });

  it("off, or with no key in the look's config: no material is touched", () => {
    const { root, by } = head();
    expect(eyesTakeBulb(root, false)).toEqual([]);
    if (!eyesFromBulbAsked()) expect(eyesTakeBulb(root)).toEqual([]);
    for (const m of Object.values(by)) expect(m.defines, m.name).toEqual(PLAIN);
  });

  it("on: the word is laid on the three eyeball materials and on no other, once, and a define a material had is kept", () => {
    const { root, by } = head();
    by["clay_iris.001"]!.defines = { ...PLAIN, MINE: "1" };
    const marked = eyesTakeBulb(root, true);
    if (EYE_FROM_BULB === undefined) {
      expect(marked).toEqual([]);
      for (const name of ["clay_eye.001", "clay_pupil", "clay_head", "clay_cigar"]) expect(by[name]!.defines, name).toEqual(PLAIN);
      return;
    }
    expect(marked.sort()).toEqual(["clay_eye.001", "clay_iris.001", "clay_pupil"]);
    expect(by["clay_eye.001"]!.defines).toEqual({ ...PLAIN, [EYE_FROM_BULB]: "" });
    expect(by["clay_iris.001"]!.defines).toEqual({ ...PLAIN, MINE: "1", [EYE_FROM_BULB]: "" });
    expect(by["clay_pupil"]!.defines).toEqual({ ...PLAIN, [EYE_FROM_BULB]: "" });
    for (const name of ["clay_head", "clay_cigar"]) expect(by[name]!.defines, name).toEqual(PLAIN);
    expect(eyesTakeBulb(root, true), "a second call marks nothing more").toEqual([]);
  });
});
