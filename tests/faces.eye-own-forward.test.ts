// B2174 (1), (2) (Dec 6, 2026): Donnie's two eyeballs stand turned in his head file with no look laid
// (MEASURED by pipeline/heads/donnie/tripo/eye_forward_read.py on his rough head: left 6.09 deg to his
// left, right 4.25 deg to his right, 10.46 deg apart), because each ball's painted disc sits where the
// disc of Brandon's own head sits. The page turned each ball by the look's angles from that standing, so
// held on the player each ball's forward lay that far off its line to the seat (B1945's row: 1 degree).
// The lead's ruling: the files stay; the aim takes off each ball's own angle when a look is laid
// (src/faces/heads.own.json), and a head with no entry there is aimed as before.
//
// These rows turn two bare nodes with the real applyFace: no head file is read and no picture is drawn.
// The page's own row (each ball's forward against its line on a drawn still) is the head builder's, in
// pipeline/heads/donnie/tripo/shapes.test.mjs.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { dartAt, faceAt } from "../src/faces";
import { applyFace, headOf, type Head } from "../src/faces/head";
import { HEAD_NUMBERS_STATED } from "../src/faces/live";
import type { Face, HeadNumbers } from "../src/faces/types";
import own from "../src/faces/heads.own.json";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";

const RAD = Math.PI / 180;
const SEAT_POINT: Vec3 = [0, 1.32, 0.9];
type Angles = { left: { yaw: number; pitch: number }; right: { yaw: number; pitch: number } };
const entryOf = (man: ManName, set: "rough" | "film"): Angles | undefined =>
  (own as unknown as Record<string, Record<string, { eyeOwnDegrees?: Angles }> | undefined>)[man]?.[set]?.eyeOwnDegrees;

/** The ball's forward with no look laid, in the head's own space, from its two angles. */
const forwardOf = (a: { yaw: number; pitch: number } | undefined) =>
  new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler((a?.pitch ?? 0) * RAD, (a?.yaw ?? 0) * RAD, 0, "YXZ"));

/** Two bare balls on a bare head at the man's seat, each with a mark on its own forward. */
const bareHead = (man: ManName, numbers: HeadNumbers, stands: Angles | undefined, half: number) => {
  const fr = frameOf(man, config);
  const trunk = new THREE.Group();
  const p = plainSeatedHead(man, config);
  trunk.position.set(p[0], p[1], p[2]);
  trunk.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
  const headNode = new THREE.Group();
  trunk.add(headNode);
  const ball = (x: number, a: { yaw: number; pitch: number } | undefined) => {
    const node = new THREE.Group();
    node.position.set(x, 0, 0);
    const mark = new THREE.Object3D();
    mark.position.copy(forwardOf(a));
    node.add(mark);
    headNode.add(node);
    return { node, mark };
  };
  const left = ball(half, stands?.left);
  const right = ball(-half, stands?.right);
  const head: Head = {
    man,
    set: "rough",
    root: headNode,
    skins: [],
    names: [],
    missing: [],
    eyes: { left: left.node, right: right.node },
    eyeRest: { left: new THREE.Quaternion(), right: new THREE.Quaternion() },
    numbers,
    numbersFrom: "stated",
    own: null,
  };
  /** Degrees between a ball's forward and the line from its middle to the point, after the face is put on. */
  const off = (face: Face, point: Vec3) => {
    headNode.rotation.set(face.head.pitch, face.head.yaw + face.shoulders.yaw, 0, "YXZ");
    applyFace(head, face);
    trunk.updateMatrixWorld(true);
    const one = (b: { node: THREE.Object3D; mark: THREE.Object3D }) => {
      const at = b.node.getWorldPosition(new THREE.Vector3());
      const f = b.mark.getWorldPosition(new THREE.Vector3()).sub(at).normalize();
      const line = new THREE.Vector3(point[0], point[1], point[2]).sub(at).normalize();
      return Math.acos(Math.max(-1, Math.min(1, f.dot(line)))) / RAD;
    };
    return { left: one(left), right: one(right), quats: { left: left.node.quaternion.clone(), right: right.node.quaternion.clone() } };
  };
  return { head, off, seat: { eyes: p as Vec3, forward: fr.f as Vec3, up: [0, 1, 0] as Vec3, eyeHalfM: half } };
};

let baseWorld!: ReturnType<typeof worldAt>;
beforeAll(async () => {
  await readTheList();
  const take = makeWorldTake({ seed: 1988 });
  baseWorld = worldAt(take, 600);
});
const heldOnYou = (man: ManName) => ({
  ...baseWorld,
  talk: { ...baseWorld.talk, speaking: [] },
  men: { ...baseWorld.men, [man]: { ...baseWorld.men[man], lookAt: "You" as const, lookPoint: SEAT_POINT, lookFromPoint: SEAT_POINT, lookSince: 500 } },
});
const noLook = (man: ManName) => ({
  ...baseWorld,
  men: { ...baseWorld.men, [man]: { ...baseWorld.men[man], lookAt: null, lookPoint: null, lookFromPoint: null } },
});
const faceOf = (man: ManName, world: unknown, seat: unknown, numbers: HeadNumbers, tick = 600): Face =>
  faceAt({ man, world, tick, config, performance: null, lastPerformance: null, seat, rest: { brow: 0, smile: 0, lid: 0 }, head: numbers } as never);

const dartZeroTick = (man: ManName, from = 600): number => {
  for (let t = from; t < from + 600; t++) {
    const d = dartAt(1988, man, t, config);
    if (d.yaw === 0 && d.pitch === 0) return t;
  }
  throw new Error(`no dart = 0 tick found for ${man}`);
};

describe("the aim takes off each eyeball's own angle when a look is laid (B2174 (1), (2); B2232 (2); B2290 (3); B2295 (2))", () => {
  const HALF = 0.033;
  const SYNTHETIC_STANDS: Angles = {
    left: { yaw: 6.09, pitch: 0.23 },
    right: { yaw: -4.25, pitch: -1.32 },
  };

  it("B2290 (3), B2295 (2): src/faces/heads.own.json carries no eye-aim patch for Sal, Vince, or Donnie", () => {
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      for (const set of ["rough", "film"] as const) {
        expect(entryOf(man, set), `${man} ${set} has no eyeOwnDegrees patch`).toBeUndefined();
      }
    }
  });

  it("mechanism: when a head carries eyeOwnDegrees, held on the player on a dart = 0 tick each ball's forward lies within 1 degree of its line to the seat (B1945, B2232 (2))", () => {
    const dart = dartAt(1988, "Donnie", 600, config);
    expect(dart.yaw, "tick 600 is a dart = 0 tick (yaw)").toBe(0);
    expect(dart.pitch, "tick 600 is a dart = 0 tick (pitch)").toBe(0);
    const numbers = { ...HEAD_NUMBERS_STATED, eyeOwnDegrees: SYNTHETIC_STANDS } as HeadNumbers;
    const b = bareHead("Donnie", numbers, SYNTHETIC_STANDS, HALF);
    const got = b.off(faceOf("Donnie", heldOnYou("Donnie"), b.seat, numbers), SEAT_POINT);
    expect(got.left, "left ball, degrees off its line").toBeLessThanOrEqual(1);
    expect(got.right, "right ball, degrees off its line").toBeLessThanOrEqual(1);
  });

  it("dartAt: states the dart's largest turn across a full night (B2232 (2))", () => {
    let maxYawDeg = 0;
    let maxPitchDeg = 0;
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      for (let tick = 0; tick <= 10800; tick += 3) {
        const d = dartAt(1988, man, tick, config);
        maxYawDeg = Math.max(maxYawDeg, Math.abs(d.yaw) / RAD);
        maxPitchDeg = Math.max(maxPitchDeg, Math.abs(d.pitch) / RAD);
      }
    }
    const barYaw = config.faces.live.dartDegrees.yaw;
    const barPitch = config.faces.live.dartDegrees.pitch;
    console.log(`MEASURED B2232 (2) dartAt largest turn (seed 1988, ticks 0..10800): yaw=${maxYawDeg.toFixed(3)} deg (bar <= ${barYaw}), pitch=${maxPitchDeg.toFixed(3)} deg (bar <= ${barPitch})`);
    expect(maxYawDeg).toBeGreaterThan(0);
    expect(maxPitchDeg).toBeGreaterThan(0);
    expect(maxYawDeg, "dartAt max yaw deg").toBeLessThanOrEqual(barYaw + 1e-6);
    expect(maxPitchDeg, "dartAt max pitch deg").toBeLessThanOrEqual(barPitch + 1e-6);
  });

  it("mechanism: the look's own angles and the eyeLook shapes are the ones a head with no entry gets (the lids do not move by it)", () => {
    const withEntry = { ...HEAD_NUMBERS_STATED, eyeOwnDegrees: SYNTHETIC_STANDS } as HeadNumbers;
    const b = bareHead("Donnie", withEntry, SYNTHETIC_STANDS, HALF);
    const a = faceOf("Donnie", heldOnYou("Donnie"), b.seat, withEntry);
    const z = faceOf("Donnie", heldOnYou("Donnie"), b.seat, HEAD_NUMBERS_STATED);
    expect(a.eyes.left.yaw).toBe(z.eyes.left.yaw);
    expect(a.eyes.left.pitch).toBe(z.eyes.left.pitch);
    expect(a.eyes.right.yaw).toBe(z.eyes.right.yaw);
    expect(a.eyes.right.pitch).toBe(z.eyes.right.pitch);
    expect(a.head).toEqual(z.head);
    expect(a.shoulders).toEqual(z.shoulders);
    expect(a.shapes).toEqual(z.shapes);
  });

  it("mechanism: with no look laid the balls stand as the file has them", () => {
    const numbers = { ...HEAD_NUMBERS_STATED, eyeOwnDegrees: SYNTHETIC_STANDS } as HeadNumbers;
    const b = bareHead("Donnie", numbers, SYNTHETIC_STANDS, HALF);
    const face = faceOf("Donnie", noLook("Donnie"), undefined, numbers);
    const got = b.off(face, SEAT_POINT);
    const want = new THREE.Quaternion().setFromEuler(new THREE.Euler(face.eyes.left.pitch, face.eyes.left.yaw, 0, "YXZ"));
    expect(got.quats.left.angleTo(want) / RAD, "left ball: the look's own turn from the file's standing and nothing more").toBeLessThan(1e-4);
  });

  it("Sal, Vince, Donnie: no entry, so the balls are turned by the look's angles from the file's standing", () => {
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      const b = bareHead(man, HEAD_NUMBERS_STATED, undefined, HALF);
      const face = faceOf(man, heldOnYou(man), b.seat, HEAD_NUMBERS_STATED);
      const got = b.off(face, SEAT_POINT);
      for (const side of ["left", "right"] as const) {
        const want = new THREE.Quaternion().setFromEuler(new THREE.Euler(face.eyes[side].pitch, face.eyes[side].yaw, 0, "YXZ"));
        expect(got.quats[side].angleTo(want) / RAD, `${man} ${side} ball`).toBeLessThan(1e-4);
      }
    }
  });
});
