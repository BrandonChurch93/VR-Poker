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
import { dartAt, faceAt } from "../src/faces";
import { applyFace, headOf, type Head } from "../src/faces/head";
import { HEAD_NUMBERS_STATED } from "../src/faces/live";
import type { Face, HeadNumbers } from "../src/faces/types";
import own from "../src/faces/heads.own.json";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { readEyeRestFromGlb } from "../scripts/read-eye-rest.mjs";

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
const faceOf = (man: ManName, world: unknown, seat: unknown, numbers: HeadNumbers, tick = 600): Face =>
  faceAt({ man, world, tick, config, performance: null, lastPerformance: null, seat, rest: { brow: 0, smile: 0, lid: 0 }, head: numbers } as never);

const dartZeroTick = (man: ManName, from = 600): number => {
  for (let t = from; t < from + 600; t++) {
    const d = dartAt(1988, man, t, config);
    if (d.yaw === 0 && d.pitch === 0) return t;
  }
  throw new Error(`no dart = 0 tick found for ${man}`);
};

describe("the aim takes off each eyeball's own angle when a look is laid (B2174 (1), (2); B2232 (2), (3))", () => {
  const HALF = 0.033;
  for (const set of ["rough", "film"] as const) {
    it(`Donnie, ${set}: held on the player on a dart = 0 tick, each ball's forward lies within 1 degree of its line to the seat (B1945, B2232 (2))`, () => {
      const dart = dartAt(1988, "Donnie", 600, config);
      expect(dart.yaw, "tick 600 is a dart = 0 tick (yaw)").toBe(0);
      expect(dart.pitch, "tick 600 is a dart = 0 tick (pitch)").toBe(0);
      const stands = entryOf("Donnie", set);
      expect(stands, "src/faces/heads.own.json carries Donnie's two angles").toBeTruthy();
      const numbers = { ...HEAD_NUMBERS_STATED, eyeOwnDegrees: stands } as HeadNumbers;
      const b = bareHead("Donnie", numbers, stands, HALF);
      const got = b.off(faceOf("Donnie", heldOnYou("Donnie"), b.seat, numbers), SEAT_POINT);
      console.log(`MEASURED B2174 (2) / B2232 (2) Donnie ${set} (dart=0): left ${got.left.toFixed(2)} deg, right ${got.right.toFixed(2)} deg off line to seat (bar 1)`);
      expect(got.left, "left ball, degrees off its line").toBeLessThanOrEqual(1);
      expect(got.right, "right ball, degrees off its line").toBeLessThanOrEqual(1);
    });
  }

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

  for (const set of ["rough", "film"] as const) {
    it(`Vince, ${set}: eyeRest read from head GLB by scripts/read-eye-rest.mjs; held on the player (dart = 0) applyFace lays Q(turn) * Q(own)^-1 * rest within 1 deg of seat (B2232 (3))`, () => {
      const tick = dartZeroTick("Vince", 600);
      const dart = dartAt(1988, "Vince", tick, config);
      expect(dart.yaw, `tick ${tick} is a dart = 0 tick (yaw)`).toBe(0);
      expect(dart.pitch, `tick ${tick} is a dart = 0 tick (pitch)`).toBe(0);

      const rec = readEyeRestFromGlb(`public/assets/men/vince-head.${set}.glb`);
      const qRestL = new THREE.Quaternion(...rec.eyeRest.left);
      const qRestR = new THREE.Quaternion(...rec.eyeRest.right);

      // Build a minimal head scene whose eyeball_L/R carry the GLB's own eyeRest (no numbers hardcoded)
      const root = new THREE.Group();
      const headNode = new THREE.Group();
      headNode.name = "head";
      root.add(headNode);
      const skin = new THREE.Mesh(new THREE.BufferGeometry());
      skin.morphTargetDictionary = { jawOpen: 0 };
      skin.morphTargetInfluences = [0];
      headNode.add(skin);

      const eyeL = new THREE.Group();
      eyeL.name = "eyeball_L";
      eyeL.position.set(HALF, 0, 0);
      eyeL.quaternion.copy(qRestL);
      const markL = new THREE.Object3D();
      markL.position.set(0, 0, 1); // Vince's painted disc axis is the ball's own +z
      eyeL.add(markL);
      headNode.add(eyeL);

      const eyeR = new THREE.Group();
      eyeR.name = "eyeball_R";
      eyeR.position.set(-HALF, 0, 0);
      eyeR.quaternion.copy(qRestR);
      const markR = new THREE.Object3D();
      markR.position.set(0, 0, 1);
      eyeR.add(markR);
      headNode.add(eyeR);

      const head = headOf("Vince", set, root);
      const fr = frameOf("Vince", config);
      const trunk = new THREE.Group();
      const p = plainSeatedHead("Vince", config);
      trunk.position.set(p[0], p[1], p[2]);
      trunk.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
      trunk.add(root);

      const seat = { eyes: p as Vec3, forward: fr.f as Vec3, up: [0, 1, 0] as Vec3, eyeHalfM: HALF };
      const face = faceOf("Vince", heldOnYou("Vince"), seat, head.numbers, tick);
      root.rotation.set(face.head.pitch, face.head.yaw + face.shoulders.yaw, 0, "YXZ");
      applyFace(head, face);
      trunk.updateMatrixWorld(true);

      const offDeg = (eye: THREE.Object3D, mark: THREE.Object3D) => {
        const at = eye.getWorldPosition(new THREE.Vector3());
        const f = mark.getWorldPosition(new THREE.Vector3()).sub(at).normalize();
        const line = new THREE.Vector3(SEAT_POINT[0], SEAT_POINT[1], SEAT_POINT[2]).sub(at).normalize();
        return Math.acos(Math.max(-1, Math.min(1, f.dot(line)))) / RAD;
      };
      const offL = offDeg(eyeL, markL);
      const offR = offDeg(eyeR, markR);
      console.log(`MEASURED B2232 (3) Vince ${set} (sha ${rec.sha256.slice(0, 8)}, dart=0): left ${offL.toFixed(2)} deg, right ${offR.toFixed(2)} deg off line to seat (bar 1; rest L yaw=${rec.nodeForwardDeg.left.yaw.toFixed(2)} pitch=${rec.nodeForwardDeg.left.pitch.toFixed(2)}, R yaw=${rec.nodeForwardDeg.right.yaw.toFixed(2)} pitch=${rec.nodeForwardDeg.right.pitch.toFixed(2)})`);
      expect(offL, "Vince left ball deg off seat line").toBeLessThanOrEqual(1);
      expect(offR, "Vince right ball deg off seat line").toBeLessThanOrEqual(1);

      // Verify exact Q(turn) * Q(own)^-1 * rest composition on both balls
      for (const side of ["left", "right"] as const) {
        const qTurn = new THREE.Quaternion().setFromEuler(new THREE.Euler(face.eyes[side].pitch, face.eyes[side].yaw, 0, "YXZ"));
        const ownA = face.eyesOwn![side];
        const qOwnInv = new THREE.Quaternion().setFromEuler(new THREE.Euler(ownA.pitch, ownA.yaw, 0, "YXZ")).invert();
        const want = qTurn.clone().multiply(qOwnInv).multiply(head.eyeRest[side]);
        expect(head.eyes[side]!.quaternion.angleTo(want) / RAD, `Vince ${set} ${side} Q(turn)*Q(own)^-1*rest`).toBeLessThan(1e-4);
      }

      // With no look laid, balls stand at eyeRest as the file has them
      const restFace = faceOf("Vince", noLook("Vince"), undefined, head.numbers, tick);
      const wantRestL = new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(restFace.eyes.left.pitch, restFace.eyes.left.yaw, 0, "YXZ"))
        .multiply(qRestL);
      const wantRestR = new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(restFace.eyes.right.pitch, restFace.eyes.right.yaw, 0, "YXZ"))
        .multiply(qRestR);
      applyFace(head, restFace);
      expect(eyeL.quaternion.angleTo(wantRestL) / RAD, "Vince no-look left stays at eyeRest").toBeLessThan(1e-4);
      expect(eyeR.quaternion.angleTo(wantRestR) / RAD, "Vince no-look right stays at eyeRest").toBeLessThan(1e-4);
    });
  }

  it("Sal: no entry, so the balls are turned by the look's angles from the file's standing, as before", () => {
    expect(entryOf("Sal", "rough")).toBeUndefined();
    expect(entryOf("Sal", "film")).toBeUndefined();
    const b = bareHead("Sal", HEAD_NUMBERS_STATED, undefined, HALF);
    const face = faceOf("Sal", heldOnYou("Sal"), b.seat, HEAD_NUMBERS_STATED);
    const got = b.off(face, SEAT_POINT);
    for (const side of ["left", "right"] as const) {
      const want = new THREE.Quaternion().setFromEuler(new THREE.Euler(face.eyes[side].pitch, face.eyes[side].yaw, 0, "YXZ"));
      expect(got.quats[side].angleTo(want) / RAD, `Sal ${side} ball`).toBeLessThan(1e-4);
    }
  });
});
