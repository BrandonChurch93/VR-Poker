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
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { faceAt } from "../src/faces";
import { applyFace, type Head } from "../src/faces/head";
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

const take = makeWorldTake({ seed: 1988 });
const baseWorld = worldAt(take, 600);
const heldOnYou = (man: ManName) => ({
  ...baseWorld,
  men: { ...baseWorld.men, [man]: { ...baseWorld.men[man], lookAt: "You" as const, lookPoint: SEAT_POINT, lookFromPoint: SEAT_POINT, lookSince: 500 } },
});
const noLook = (man: ManName) => ({
  ...baseWorld,
  men: { ...baseWorld.men, [man]: { ...baseWorld.men[man], lookAt: null, lookPoint: null, lookFromPoint: null } },
});
const faceOf = (man: ManName, world: unknown, seat: unknown, numbers: HeadNumbers): Face =>
  faceAt({ man, world, tick: 600, config, performance: null, lastPerformance: null, seat, rest: { brow: 0, smile: 0, lid: 0 }, head: numbers } as never);

describe("the aim takes off each eyeball's own angle when a look is laid (B2174 (1), (2))", () => {
  const HALF = 0.033;
  for (const set of ["rough", "film"] as const) {
    it(`Donnie, ${set}: held on the player each ball's forward lies within 1 degree of its line to the seat (B1945's row)`, () => {
      const stands = entryOf("Donnie", set);
      expect(stands, "src/faces/heads.own.json carries Donnie's two angles").toBeTruthy();
      const numbers = { ...HEAD_NUMBERS_STATED, eyeOwnDegrees: stands } as HeadNumbers;
      const b = bareHead("Donnie", numbers, stands, HALF);
      const got = b.off(faceOf("Donnie", heldOnYou("Donnie"), b.seat, numbers), SEAT_POINT);
      console.log(`MEASURED B2174 (2) Donnie ${set}: held on the player, the left ball's forward ${got.left.toFixed(2)} deg and the right ball's ${got.right.toFixed(2)} deg off its line to the seat (bar 1; the balls stand ${stands!.left.yaw} and ${stands!.right.yaw} deg from the head's forward with no look laid)`);
      expect(got.left, "left ball, degrees off its line").toBeLessThanOrEqual(1);
      expect(got.right, "right ball, degrees off its line").toBeLessThanOrEqual(1);
    });
  }

  it("Donnie: the look's own angles and the eyeLook shapes are the ones a head with no entry gets (the lids do not move by it)", () => {
    const stands = entryOf("Donnie", "rough");
    const withEntry = { ...HEAD_NUMBERS_STATED, eyeOwnDegrees: stands } as HeadNumbers;
    const b = bareHead("Donnie", withEntry, stands, HALF);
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

  it("Donnie: with no look laid the balls stand as the file has them", () => {
    const stands = entryOf("Donnie", "rough");
    const numbers = { ...HEAD_NUMBERS_STATED, eyeOwnDegrees: stands } as HeadNumbers;
    const b = bareHead("Donnie", numbers, stands, HALF);
    const face = faceOf("Donnie", noLook("Donnie"), undefined, numbers);
    const got = b.off(face, SEAT_POINT);
    const want = new THREE.Quaternion().setFromEuler(new THREE.Euler(face.eyes.left.pitch, face.eyes.left.yaw, 0, "YXZ"));
    expect(got.quats.left.angleTo(want) / RAD, "left ball: the look's own turn from the file's standing and nothing more").toBeLessThan(1e-4);
  });

  for (const man of ["Sal", "Vince"] as ManName[]) {
    it(`${man}: no entry, so the balls are turned by the look's angles from the file's standing, as before`, () => {
      expect(entryOf(man, "rough")).toBeUndefined();
      expect(entryOf(man, "film")).toBeUndefined();
      const b = bareHead(man, HEAD_NUMBERS_STATED, undefined, HALF);
      const face = faceOf(man, heldOnYou(man), b.seat, HEAD_NUMBERS_STATED);
      const got = b.off(face, SEAT_POINT);
      for (const side of ["left", "right"] as const) {
        const want = new THREE.Quaternion().setFromEuler(new THREE.Euler(face.eyes[side].pitch, face.eyes[side].yaw, 0, "YXZ"));
        expect(got.quats[side].angleTo(want) / RAD, `${man} ${side} ball`).toBeLessThan(1e-4);
      }
    });
  }
});
