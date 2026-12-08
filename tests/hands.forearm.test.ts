// The bend of the wrist: the clay hand's rig has a forearm bone that the denim cuff and its button follow, so the
// sleeve can stand at an angle to the hand. Left alone it changes nothing; turned, it carries the cuff and leaves
// the fingers where they were.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { FiveFingers, HandSide, Pose } from "../src/core/world";
import { HAND_PART, captureClayHandRest, disposeClayHandRig, poseClayHand, type ClayHandRig } from "../src/hands/clay-pose";
import { SLEEVE, SLEEVE_STRAIGHT, shoulderOf, sleeveAim } from "../src/hands/sleeve";

const OPEN: FiveFingers = [0, 0, 0, 0, 0];
const WRIST: Pose = { p: [0.1, 0.9, -0.3], q: [0, 0, 0, 1] };
const SIDES: HandSide[] = ["left", "right"];
const TIERS = ["rough", "film"] as const;

let prevSelf: unknown;
let prevCreateImageBitmap: unknown;
const rigs = new Map<string, ClayHandRig>();

const load = async (side: HandSide, tier: (typeof TIERS)[number]): Promise<ClayHandRig> => {
  const key = `${side}.${tier}`;
  const had = rigs.get(key);
  if (had) return had;
  const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  const gltf = await new GLTFLoader().parseAsync(ab, "");
  const rig = captureClayHandRest(gltf.scene);
  rigs.set(key, rig);
  return rig;
};

const skinned = (rig: ClayHandRig): THREE.SkinnedMesh[] => {
  const out: THREE.SkinnedMesh[] = [];
  rig.root.traverse((o) => {
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) out.push(o as THREE.SkinnedMesh);
  });
  return out;
};
const isSleeve = (m: THREE.SkinnedMesh): boolean => /cuff|button|watch/i.test(m.name) || /cuff|button|watch/i.test(m.geometry.name);
/**
 * Which part of the sleeve vertex i of a mesh is, or null when it is the hand's (the clay, the nails). The film
 * tier's parts are meshes of their own, known by name; the rough tier's hand is one mesh that says it of each vertex
 * in `_part` (the part's number is returned, so the parts can be counted).
 */
const sleevePart = (m: THREE.SkinnedMesh, i: number): string | null => {
  if (isSleeve(m)) return m.name;
  const part = m.geometry.getAttribute("_part");
  if (!part) return null;
  const k = Math.round(part.getX(i));
  return k === HAND_PART.cuff || k === HAND_PART.button || k === HAND_PART.strap || k === HAND_PART.case ? `${m.name}:${k}` : null;
};

/** Where vertex i of a skinned mesh is drawn, in the world, as the page's shader would put it. */
const drawnAt = (m: THREE.SkinnedMesh, i: number): THREE.Vector3 => {
  m.skeleton.update();
  return m.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(m.matrixWorld);
};
/** A sample of a mesh's vertices: every `step`th. */
const sample = (m: THREE.SkinnedMesh, step: number): number[] => {
  const n = m.geometry.getAttribute("position").count;
  const out: number[] = [];
  for (let i = 0; i < n; i += step) out.push(i);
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
  for (const rig of rigs.values()) disposeClayHandRig(rig);
  rigs.clear();
  const g = globalThis as Record<string, unknown>;
  if (prevSelf === undefined) delete g.self;
  else g.self = prevSelf;
  if (prevCreateImageBitmap === undefined) delete g.createImageBitmap;
  else g.createImageBitmap = prevCreateImageBitmap;
});

describe("the clay hand's forearm: the bend of the wrist", () => {
  for (const tier of TIERS) {
    for (const side of SIDES) {
      it(`${side} hand, ${tier} tier: one more bone, at the wrist, and every skin weight still adds up`, async () => {
        const rig = await load(side, tier);
        expect(rig.forearm).toBeDefined();
        const wrist = rig.bones["wrist"]!, forearm = rig.forearm!.bone;
        // the hand keeps its 25 joints: the forearm is not one of them
        expect(Object.keys(rig.bones).length).toBe(25);
        expect(rig.bones["forearm"]).toBeUndefined();
        expect(forearm.parent).toBe(wrist.parent);
        expect(forearm.position.distanceTo(wrist.position)).toBe(0);
        expect(Math.abs(forearm.quaternion.dot(wrist.quaternion))).toBeCloseTo(1, 6);
        const meshes = skinned(rig);
        expect(meshes.length).toBeGreaterThan(0);
        const skeletons = new Set(meshes.map((m) => m.skeleton));
        expect(skeletons.size).toBe(1);
        const skeleton = meshes[0]!.skeleton;
        expect(skeleton.bones.filter((b) => b === forearm).length).toBe(1);
        expect(skeleton.bones.length).toBe(skeleton.boneInverses.length);
        const at = skeleton.bones.indexOf(wrist), to = skeleton.bones.indexOf(forearm);
        // the cuff's band has a bone of its own, which stands on the forearm and rides up it (tests/hands.cuff.test.ts)
        const band = skeleton.bones.indexOf(rig.cuff!.bone);
        expect(band).toBeGreaterThan(to);
        // it hangs on the forearm's bone, and at rest stands at no offset from it and with no turn
        expect(rig.cuff!.bone.parent).toBe(forearm);
        expect(rig.cuff!.bone.position.length()).toBe(0);
        expect(Math.abs(rig.cuff!.bone.quaternion.w)).toBe(1);
        expect(rig.cuff!.bone.scale.toArray()).toEqual([1, 1, 1]);
        expect(skeleton.boneInverses[band]!.equals(skeleton.boneInverses[to]!)).toBe(true);
        const sleeveParts = new Set<string>();
        for (const m of meshes) {
          const index = m.geometry.getAttribute("skinIndex"), weight = m.geometry.getAttribute("skinWeight"), place = m.geometry.getAttribute("position");
          // the sleeve's vertices and the hand's, each counted by itself (one mesh can hold both)
          let worstSum = 0, sleeveVerts = 0, handVerts = 0, onWrist = 0, onForearm = 0, forearmInHand = 0, wristInArm = 0;
          for (let i = 0; i < index.count; i++) {
            const sleeve = sleevePart(m, i);
            if (sleeve !== null) {
              sleeveParts.add(sleeve);
              sleeveVerts++;
            } else handVerts++;
            let sum = 0;
            for (let c = 0; c < 4; c++) {
              const w = weight.getComponent(i, c), b = index.getComponent(i, c);
              sum += w;
              if (w <= 0) continue;
              if (b === at) {
                if (sleeve !== null) onWrist += w;
                else if (place.getZ(i) >= 0.03) wristInArm += w;
              }
              if (b === to || b === band) {
                if (sleeve !== null) onForearm += w;
                else if (place.getZ(i) <= -0.004) forearmInHand += w;
              }
            }
            worstSum = Math.max(worstSum, Math.abs(sum - 1));
          }
          expect(worstSum).toBeLessThan(1e-3);
          expect(sleeveVerts + handVerts).toBe(index.count);
          if (sleeveVerts > 0) {
            // the cuff, its button and the watch are the forearm's alone
            expect(onWrist).toBe(0);
            expect(onForearm).toBeGreaterThan(0);
          }
          // the hand is the hand's: no forearm in the palm or the fingers, no wrist far up the arm
          expect(forearmInHand).toBe(0);
          expect(wristInArm).toBe(0);
        }
        // the cuff and its button at the least
        expect(sleeveParts.size).toBeGreaterThanOrEqual(2);
      });

      it(`${side} hand, ${tier} tier: run straight on the forearm changes nothing; left alone it is aimed at the elbow and the hand stays; turned, it carries the cuff and not the fingers`, async () => {
        const rig = await load(side, tier);
        const meshes = skinned(rig);
        // the sleeve run straight on from the hand: the forearm's bone is where the file has it, to the last bit
        const errsStraight = poseClayHand(rig, side, WRIST, 0, OPEN, 0, SLEEVE_STRAIGHT);
        expect(rig.forearm).toBeDefined();
        expect(rig.forearm!.bone.quaternion.equals(rig.forearm!.restQ)).toBe(true);
        expect(rig.forearm!.bone.position.equals(rig.forearm!.restP)).toBe(true);
        const straight = meshes.map((m) => sample(m, 37).map((i) => drawnAt(m, i)));
        // left alone (the page gives no forearm) the sleeve is aimed at the elbow (sleeve.ts): the same as that aim
        // given by name, and the palm and the fingers are where they were with the sleeve straight
        const errsAimed = poseClayHand(rig, side, WRIST, 0, OPEN, 0, sleeveAim(side, WRIST));
        const aimed = meshes.map((m) => sample(m, 37).map((i) => drawnAt(m, i)));
        const errsAlone = poseClayHand(rig, side, WRIST, 0, OPEN);
        expect(errsAimed).toEqual(errsStraight);
        expect(errsAlone).toEqual(errsStraight);
        let handStayed = 0, sleeveWent = 0, longer = 0;
        // the arm's line in the room at this wrist, and how much longer the piece above the elbow is drawn there
        const armLine = new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion(...sleeveAim(side, WRIST).q)).applyQuaternion(new THREE.Quaternion(...WRIST.q));
        // (the whole cloth ends 0.42 m from the wrist and the wrist's way past the reach, and 0.10 m more from 0.20 m past it on: tests/hands.upper-arm.test.ts)
        const over = Math.hypot(WRIST.p[0] - shoulderOf(side)[0], WRIST.p[1] - shoulderOf(side)[1], WRIST.p[2] - shoulderOf(side)[2]) - (SLEEVE.upperArmM + SLEEVE.forearmM);
        const step = Math.max(0, Math.min(1, over / 0.2));
        const factor = over > 0 ? (SLEEVE.endM - SLEEVE.thinM + over + 0.1 * step * step * (3 - 2 * step) - SLEEVE.forearmM) / (SLEEVE.endM - SLEEVE.thinM - SLEEVE.forearmM) : 1;
        expect(factor, "this wrist stands past the arm's reach: the piece above the elbow is drawn longer").toBeGreaterThan(1);
        meshes.forEach((m, k) => {
          const place = m.geometry.getAttribute("position");
          sample(m, 37).forEach((i, n) => {
            const now = drawnAt(m, i);
            // this wrist is past the arm's reach from the shoulder: there the upper-arm piece runs straight on (sleeve.ts, armAim).
            // Up to the elbow the sleeve is the aimed one to the last bit. Above the elbow the piece is drawn longer along
            // that same line (the lead's B3845 (2), Dec 8, 2026; sleeve.ts, SLEEVE.farShortM; until then this check held
            // every point where the aimed sleeve has it): a point z up the built arm stands (z - forearmM) x (the factor
            // - 1) farther along the line, and less than that only inside the elbow's blend.
            const z = place.getZ(i);
            if (sleevePart(m, i) === null || z <= SLEEVE.forearmM) {
              expect(now.distanceTo(aimed[k]![n]!)).toBeLessThan(1e-6);
            } else {
              const off = now.clone().sub(aimed[k]![n]!);
              const along = off.dot(armLine);
              const most = (z - SLEEVE.forearmM) * (factor - 1);
              expect(off.addScaledVector(armLine, -along).length(), `a point ${z.toFixed(3)} m up the built arm, off the arm's line`).toBeLessThan(1e-5);
              expect(along, `a point ${z.toFixed(3)} m up the built arm, how far on along the line`).toBeGreaterThan(-1e-5);
              expect(along, `a point ${z.toFixed(3)} m up the built arm, how far on along the line`).toBeLessThan(most + 1e-5);
              if (z >= SLEEVE.forearmM + SLEEVE.elbowBlendM) {
                expect(Math.abs(along - most), `a point ${z.toFixed(3)} m up the built arm, how far on along the line against ${most.toFixed(4)} m`).toBeLessThan(1e-5);
                longer++;
              }
            }
            if (sleevePart(m, i) === null && place.getZ(i) <= -0.004) {
              expect(now.distanceTo(straight[k]![n]!)).toBeLessThan(1e-6);
              handStayed++;
            } else if (sleevePart(m, i) !== null && now.distanceTo(straight[k]![n]!) > 1e-4) sleeveWent++;
          });
        });
        expect(handStayed).toBeGreaterThan(0);
        expect(longer, "points read on the piece above the elbow's blend").toBeGreaterThan(0);
        // at this wrist the elbow is not straight behind the hand: the aim does turn the sleeve
        expect(sleeveWent).toBeGreaterThan(0);
        // the same pose again, with the forearm named straight: nothing moves from the straight one
        const errsSame = poseClayHand(rig, side, WRIST, 0, OPEN, 0, { p: [0, 0, 0], q: [0, 0, 0, 1] });
        expect(errsSame).toEqual(errsStraight);
        meshes.forEach((m, k) => sample(m, 37).forEach((i, n) => expect(drawnAt(m, i).distanceTo(straight[k]![n]!)).toBeLessThan(1e-6)));
        // the forearm turned 40 degrees about the palm's own line (the hand's y) and set 20 mm aside
        const half = (40 * Math.PI) / 360;
        const bend: Pose = { p: [0.02, 0, 0], q: [0, Math.sin(half), 0, Math.cos(half)] };
        const errsBent = poseClayHand(rig, side, WRIST, 0, OPEN, 0, bend);
        expect(errsBent).toEqual(errsStraight);
        const turn = new THREE.Matrix4().compose(
          new THREE.Vector3(WRIST.p[0] + 0.02, WRIST.p[1], WRIST.p[2]),
          new THREE.Quaternion(0, Math.sin(half), 0, Math.cos(half)),
          new THREE.Vector3(1, 1, 1),
        ).multiply(new THREE.Matrix4().makeTranslation(-WRIST.p[0], -WRIST.p[1], -WRIST.p[2]));
        meshes.forEach((m, k) => {
          const place = m.geometry.getAttribute("position");
          let moved = 0, stayed = 0;
          sample(m, 37).forEach((i, n) => {
            const was = straight[k]![n]!, now = drawnAt(m, i);
            if (sleevePart(m, i) !== null) {
              // the sleeve goes with the forearm, whole
              expect(now.distanceTo(was.clone().applyMatrix4(turn))).toBeLessThan(1e-5);
              moved++;
            } else if (place.getZ(i) <= -0.004) {
              // the palm and the fingers stay with the hand
              expect(now.distanceTo(was)).toBeLessThan(1e-6);
              stayed++;
            } else if (place.getZ(i) >= 0.03) {
              // the clay up inside the sleeve goes with the sleeve
              expect(now.distanceTo(was.clone().applyMatrix4(turn))).toBeLessThan(1e-5);
              moved++;
            }
          });
          expect(moved + stayed).toBeGreaterThan(0);
        });
        // and back: the sleeve runs straight on again
        poseClayHand(rig, side, WRIST, 0, OPEN, 0, SLEEVE_STRAIGHT);
        meshes.forEach((m, k) => sample(m, 37).forEach((i, n) => expect(drawnAt(m, i).distanceTo(straight[k]![n]!)).toBeLessThan(1e-6)));
      });
    }
  }

  it("a forearm that is not a number leaves the sleeve where the hand puts it", async () => {
    const rig = await load("right", "rough");
    const meshes = skinned(rig);
    // the sleeve's vertices of every mesh (on the rough tier they are in the hand's one mesh)
    const sleeve = (m: THREE.SkinnedMesh): number[] => sample(m, 7).filter((i) => sleevePart(m, i) !== null);
    poseClayHand(rig, "right", WRIST, 0, OPEN);
    const straight = meshes.map((m) => sleeve(m).map((i) => drawnAt(m, i)));
    expect(straight.reduce((n, list) => n + list.length, 0)).toBeGreaterThan(50);
    poseClayHand(rig, "right", WRIST, 0, OPEN, 0, { p: [Number.NaN, Infinity, 0], q: [Number.NaN, 0, 0, 0] });
    meshes.forEach((m, k) => sleeve(m).forEach((i, n) => {
      const now = drawnAt(m, i);
      expect(Number.isFinite(now.x) && Number.isFinite(now.y) && Number.isFinite(now.z)).toBe(true);
      expect(now.distanceTo(straight[k]![n]!)).toBeLessThan(1e-6);
    }));
  });

  it("taking the rest of a hand a second time gives it no second forearm", async () => {
    const rig = await load("left", "rough");
    const again = captureClayHandRest(rig.root);
    expect(again.forearm?.bone).toBe(rig.forearm!.bone);
    expect(Object.keys(again.bones).length).toBe(25);
    const bones: string[] = [];
    again.root.traverse((o) => {
      if ((o as THREE.Bone).isBone) bones.push(o.name);
    });
    expect(bones.filter((n) => n === "forearm").length).toBe(1);
    for (const m of skinned(again)) expect(m.skeleton.bones.filter((b) => b.name === "forearm").length).toBe(1);
    // nor a second elbow or upper arm (ruling B732, 3)
    for (const name of ["elbow", "upper-arm"]) {
      expect(bones.filter((n) => n === name).length, name).toBe(1);
      for (const m of skinned(again)) expect(m.skeleton.bones.filter((b) => b.name === name).length, name).toBe(1);
    }
    expect(again.elbow?.bone).toBe(rig.elbow!.bone);
    expect(again.upperArm?.bone).toBe(rig.upperArm!.bone);
  });
});
