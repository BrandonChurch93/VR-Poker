// Which parts of a clay hand cast a shadow. The tier decides, inside the hands' own library (B416, 2): asked nothing,
// every mesh of a film hand casts one, and the small parts of a rough hand (the nails, the cuff's button, the watch's
// three parts) cast none, so each costs one draw a frame and not two; the clay and the denim cuff still cast, and
// every mesh still receives. `smallShadows` is only for a bench that asks for the other.
//
// The rough tier's hand is one mesh (the clay, the cuff, the nails, the button, the watch's strap and case) and the
// watch's face. The lamp's shadow pass draws a coarser hand, with no nails, button or watch in it, out of the same
// geometry. The ruled share (B373, B390): both hands with their cuffs, both passes counted, in 6 draws and 30,000
// triangles.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { HandSide } from "../src/core/world";
import { HAND_PART, SHADOW_HAND, SMALL_PARTS, captureClayHandRest, disposeClayHandRig, isRoughHand, type ClayHandRig } from "../src/hands/clay-pose";

const SIDES: HandSide[] = ["left", "right"];
const TIERS = ["rough", "film"] as const;
let prevSelf: unknown;
let prevCreateImageBitmap: unknown;
const made: ClayHandRig[] = [];

const load = async (side: HandSide, tier: (typeof TIERS)[number], opts?: { smallShadows?: boolean }): Promise<ClayHandRig> => {
  const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  const gltf = await new GLTFLoader().parseAsync(ab, "");
  const rig = opts ? captureClayHandRest(gltf.scene, opts) : captureClayHandRest(gltf.scene);
  made.push(rig);
  return rig;
};
const meshes = (rig: ClayHandRig): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  rig.root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) out.push(o as THREE.Mesh);
  });
  return out;
};

beforeAll(() => {
  const g = globalThis as Record<string, unknown>;
  prevSelf = g.self;
  prevCreateImageBitmap = g.createImageBitmap;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
});
afterAll(() => {
  for (const r of made) disposeClayHandRig(r);
  const g = globalThis as Record<string, unknown>;
  if (prevSelf === undefined) delete g.self;
  else g.self = prevSelf;
  if (prevCreateImageBitmap === undefined) delete g.createImageBitmap;
  else g.createImageBitmap = prevCreateImageBitmap;
});

describe("the clay hands' small parts and the lamp's shadow map", () => {
  it("asked nothing, the tier decides: every mesh of a film hand casts; a rough hand's small parts cast none; all receive", async () => {
    for (const tier of TIERS) for (const side of SIDES) {
      const rig = await load(side, tier);
      expect(isRoughHand(rig.root), `${side}.${tier} is told by its own file`).toBe(tier === "rough");
      for (const m of meshes(rig)) {
        expect(m.castShadow, `${side}.${tier}.${m.name} casts`).toBe(tier === "film" || !SMALL_PARTS.test(m.name));
        expect(m.receiveShadow, `${side}.${tier}.${m.name} receives`).toBe(true);
      }
    }
  });

  it("smallShadows: true is the same as asking nothing on the film tier, and smallShadows: false on the rough tier", async () => {
    const casts = (rig: ClayHandRig): string[] => meshes(rig).map((m) => `${m.name}:${m.castShadow}`).sort();
    for (const side of SIDES) {
      expect(casts(await load(side, "film", { smallShadows: true }))).toEqual(casts(await load(side, "film")));
      expect(casts(await load(side, "rough", { smallShadows: false }))).toEqual(casts(await load(side, "rough")));
      // a bench may still ask for the other
      for (const m of meshes(await load(side, "rough", { smallShadows: true }))) expect(m.castShadow, `${side}.${m.name}`).toBe(true);
    }
  });

  it("smallShadows: false, the film tier: the nails, the button and the watch cast none; the clay and the cuff still do; all receive", async () => {
    for (const tier of ["film"] as const) for (const side of SIDES) {
      const all = meshes(await load(side, tier, { smallShadows: false }));
      const casting = all.filter((m) => m.castShadow).map((m) => m.name).sort();
      const clay = all.filter((m) => /hand_clay/.test(m.name)).map((m) => m.name);
      const cuff = all.filter((m) => /denim_cuff/.test(m.name)).map((m) => m.name);
      expect(clay.length, `${side}.${tier} has its clay`).toBe(1);
      expect(cuff.length, `${side}.${tier} has its cuff`).toBe(1);
      // the shadow map draws the clay and what is left of the sleeve, and nothing else of the hand
      expect(casting, `${side}.${tier} casters`).toEqual(all.filter((m) => !SMALL_PARTS.test(m.name)).map((m) => m.name).sort());
      expect(casting).toContain(clay[0]);
      expect(casting).toContain(cuff[0]);
      for (const m of all) {
        expect(m.receiveShadow, `${side}.${tier}.${m.name} receives`).toBe(true);
        if (/nail|button|watch/i.test(m.name)) expect(m.castShadow, `${side}.${tier}.${m.name} casts none`).toBe(false);
      }
      // a small part is small: none of them is the clay or the cuff
      expect(all.filter((m) => SMALL_PARTS.test(m.name)).every((m) => !/hand_clay|denim_cuff/.test(m.name))).toBe(true);
      expect(all.filter((m) => !m.castShadow).length, `${side}.${tier} small parts`).toBeGreaterThanOrEqual(1);
    }
  });

  it("the film hands cast into the shadow map with 4 draws, not 11, when the small parts cast none", async () => {
    let casters = 0, wholeHands = 0;
    for (const side of SIDES) {
      const all = meshes(await load(side, "film", { smallShadows: false }));
      wholeHands += all.length;
      casters += all.filter((m) => m.castShadow).length;
    }
    expect(casters).toBe(4);
    expect(wholeHands).toBe(11);
  });

  /** The triangles a geometry's drawn range holds now. */
  const drawn = (g: THREE.BufferGeometry): number => Math.min(g.drawRange.count, g.getIndex()!.count - g.drawRange.start) / 3;

  it("the rough hand is one mesh and the watch's face; the shadow pass draws a coarser hand out of the same geometry", async () => {
    for (const side of SIDES) {
      const all = meshes(await load(side, "rough", { smallShadows: false }));
      expect(all.map((m) => m.name).sort(), `${side} meshes`).toEqual(side === "left" ? ["left_hand", "left_watch_dial"] : ["right_hand"]);
      // the file's shadow mesh is not drawn as a mesh: it was put into the hand's geometry and taken out of the root
      expect(all.some((m) => SHADOW_HAND.test(m.name))).toBe(false);
      const hand = all.find((m) => m.name === `${side}_hand`)!;
      const g = hand.geometry;
      const range = g.userData.shadowHand as { main: number; shadow: number };
      const index = g.getIndex()!;
      const part = g.getAttribute("_part");
      expect(range.main + range.shadow).toBe(index.count);
      expect(range.main % 3).toBe(0);
      expect(range.shadow % 3).toBe(0);
      // the main pass: the first range
      expect([g.drawRange.start, g.drawRange.count]).toEqual([0, range.main]);
      const mainTris = drawn(g);
      // the shadow pass: the second range, and back
      hand.onBeforeShadow(null as never, null as never, null as never, null as never, g, null as never, null as never);
      expect([g.drawRange.start, g.drawRange.count]).toEqual([range.main, range.shadow]);
      const shadowTris = drawn(g);
      hand.onAfterShadow(null as never, null as never, null as never, null as never, g, null as never, null as never);
      expect([g.drawRange.start, g.drawRange.count]).toEqual([0, range.main]);
      expect(shadowTris).toBeGreaterThan(0);
      expect(shadowTris, `${side} shadow hand is the coarser`).toBeLessThan(mainTris / 2);
      // the two ranges share no vertex; the main one has every part, the shadow one the clay and the cuff alone
      let mainTop = -1, shadowLow = Infinity;
      const mainParts = new Set<number>(), shadowParts = new Set<number>();
      for (let i = 0; i < range.main; i++) {
        mainTop = Math.max(mainTop, index.getX(i));
        mainParts.add(Math.round(part.getX(index.getX(i))));
      }
      for (let i = range.main; i < index.count; i++) {
        shadowLow = Math.min(shadowLow, index.getX(i));
        shadowParts.add(Math.round(part.getX(index.getX(i))));
      }
      expect(shadowLow).toBeGreaterThan(mainTop);
      const want = [HAND_PART.clay, HAND_PART.cuff, HAND_PART.nails, HAND_PART.button, ...(side === "left" ? [HAND_PART.strap, HAND_PART.case] : [])];
      expect([...mainParts].sort()).toEqual(want.sort());
      expect([...shadowParts].sort()).toEqual([HAND_PART.clay, HAND_PART.cuff]);
      // one material, and every mesh receives; the hand casts, the watch's face does not
      expect(Array.isArray(hand.material)).toBe(false);
      for (const m of all) expect(m.receiveShadow, `${side}.${m.name} receives`).toBe(true);
      expect(hand.castShadow).toBe(true);
      for (const m of all) if (SMALL_PARTS.test(m.name)) expect(m.castShadow, `${side}.${m.name} casts none`).toBe(false);
    }
  });

  it("the rough hands keep the ruled share: both hands, both passes, in 6 draws and 30,000 triangles; built with no option given they draw 5", async () => {
    for (const smallShadows of [undefined, false, true]) {
      let draws = 0, triangles = 0;
      for (const side of SIDES) {
        for (const m of meshes(smallShadows === undefined ? await load(side, "rough") : await load(side, "rough", { smallShadows }))) {
          const g = m.geometry;
          // the main pass
          draws += 1;
          expect(drawn(g)).toBeGreaterThan(0);
          triangles += drawn(g);
          if (!m.castShadow) continue;
          // the lamp's shadow pass
          m.onBeforeShadow(null as never, null as never, null as never, null as never, g, null as never, null as never);
          draws += 1;
          expect(drawn(g)).toBeGreaterThan(0);
          triangles += drawn(g);
          m.onAfterShadow(null as never, null as never, null as never, null as never, g, null as never, null as never);
        }
      }
      expect(draws, `draws, smallShadows ${smallShadows}`).toBe(smallShadows ? 6 : 5);
      expect(draws).toBeLessThanOrEqual(6);
      expect(triangles, `triangles, smallShadows ${smallShadows}`).toBeLessThanOrEqual(30000);
    }
  });
});
