// Which parts of a clay hand cast a shadow. Asked nothing, every mesh casts one (the film tier's look). Told
// `smallShadows: false` (the rough tier's caller), the nails, the cuff's button and the watch's three parts cast none,
// so each costs one draw a frame and not two; the clay and the denim cuff still cast, and every mesh still receives.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { HandSide } from "../src/core/world";
import { SMALL_PARTS, captureClayHandRest, disposeClayHandRig, type ClayHandRig } from "../src/hands/clay-pose";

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
  it("asked nothing, every mesh of both hands casts and receives shadow on both tiers", async () => {
    for (const tier of TIERS) for (const side of SIDES) {
      for (const m of meshes(await load(side, tier))) {
        expect(m.castShadow, `${side}.${tier}.${m.name} casts`).toBe(true);
        expect(m.receiveShadow, `${side}.${tier}.${m.name} receives`).toBe(true);
      }
    }
  });

  it("smallShadows: true is the same as asking nothing", async () => {
    for (const side of SIDES) for (const m of meshes(await load(side, "rough", { smallShadows: true }))) expect(m.castShadow, `${side}.${m.name}`).toBe(true);
  });

  it("smallShadows: false: the nails, the button and the watch cast none; the clay and the cuff still do; all receive", async () => {
    for (const tier of TIERS) for (const side of SIDES) {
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

  it("the hands cast into the shadow map with 4 draws, not 11, when the small parts cast none", async () => {
    let casters = 0, wholeHands = 0;
    for (const side of SIDES) {
      const all = meshes(await load(side, "rough", { smallShadows: false }));
      wholeHands += all.length;
      casters += all.filter((m) => m.castShadow).length;
    }
    expect(casters).toBe(4);
    expect(wholeHands).toBeGreaterThanOrEqual(casters);
  });
});
