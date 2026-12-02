// THE HEAD ON A MAN'S BODY (src/faces/body.ts; src/faces/CONTRACT.md, section 11).
// Sal's body is not joined yet, so the body here is MADE UP: bones with the names the body's builder
// gave the lead (`neck`, `head`, `sal_head_mount`, `sal_hold_L`, `sal_hold_R`), set at odd turns on
// purpose, because this folder may not lean on how a bone's own axes lie. The head is made up too:
// a `head` node with one shape, two eyeballs and a cigar that rides the lip.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { applyBody, bodyOf, mountHead, moveOwnThing, BODY_PARTS } from "../src/faces/body";
import { config } from "../src/core/config";
import type { ShowcaseConfig } from "../src/core/config";
import { applyFace, headOf } from "../src/faces/head";
import { liveOf } from "../src/faces/live";
import type { Face } from "../src/faces";

const q = (x: number, y: number, z: number): THREE.Quaternion => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "XYZ"));
const bone = (name: string, parent: THREE.Object3D, at: [number, number, number], turn: THREE.Quaternion): THREE.Object3D => {
  const o = new THREE.Bone();
  o.name = name;
  o.position.set(...at);
  o.quaternion.copy(turn);
  parent.add(o);
  return o;
};

/** A made-up body: sits turned in the room; every bone's own axes lie another way. `skip` leaves one named thing out. */
const madeUpBody = (skip = "", headUnderNeck = true, mountUnderHead = true) => {
  const room = new THREE.Group();
  const root = new THREE.Group();
  root.name = "sal_body";
  root.position.set(0.4, 0.9, -1.2);
  root.quaternion.copy(q(0, 2.1, 0)); // he sits turned at the table
  room.add(root);
  const spine = bone("spine", root, [0, 0.3, 0], q(-1.4, 0.2, 0.1));
  const neck = skip === "neck" ? spine : bone("neck", spine, [0, 0.25, 0.01], q(0.3, -0.1, 0.05));
  const headBone = skip === "head" ? neck : bone("head", headUnderNeck ? neck : spine, [0, 0.09, 0.0], q(0.2, 0.4, -0.3));
  // the mount undoes the bones' odd axes, so the head file's +z is the man's forward and +y his up
  const mount = new THREE.Object3D();
  mount.name = "sal_head_mount";
  if (skip !== "sal_head_mount") (mountUnderHead ? headBone : spine).add(mount);
  mount.position.set(0, 0.05, 0.02);
  room.updateMatrixWorld(true);
  const parentWorld = headBone.getWorldQuaternion(new THREE.Quaternion());
  mount.quaternion.copy(parentWorld.invert()).multiply(root.getWorldQuaternion(new THREE.Quaternion()));
  const armR = bone("arm_R", spine, [-0.2, 0.2, 0], q(0.5, 0, 1.2));
  const handR = bone("hand_R", armR, [0, 0.5, 0], q(0.1, 0.9, 0));
  const armL = bone("arm_L", spine, [0.2, 0.2, 0], q(0.5, 0, -1.2));
  const handL = bone("hand_L", armL, [0, 0.5, 0], q(0.1, -0.9, 0));
  if (skip !== "sal_hold_R") bone("sal_hold_R", handR, [0.01, 0.08, 0.02], q(0.3, 0.2, 0.1));
  if (skip !== "sal_hold_L") bone("sal_hold_L", handL, [-0.01, 0.08, 0.02], q(0.3, -0.2, -0.1));
  room.updateMatrixWorld(true);
  return { room, root, spine, neck, headBone, mount, armR, handR };
};

/** A made-up head file: a `head` node with one mesh that carries the shape jawOpen, two eyeballs and a cigar that rides jawOpen. */
const madeUpHead = (withCigar = true) => {
  const scene = new THREE.Group();
  const head = new THREE.Object3D();
  head.name = "head";
  scene.add(head);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.1, 0.01, 0, 0.1, 0, 0.01, 0.1], 3));
  geometry.morphAttributes.position = [new THREE.Float32BufferAttribute([0, -0.01, 0, 0, -0.01, 0, 0, 0, 0], 3)];
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
  mesh.name = "skin";
  mesh.morphTargetDictionary = { jawOpen: 0 };
  mesh.morphTargetInfluences = [0];
  head.add(mesh);
  for (const [name, x] of [["eyeball_L", 0.04], ["eyeball_R", -0.04]] as const) {
    const eye = new THREE.Object3D();
    eye.name = name;
    eye.position.set(x, 0, 0);
    head.add(eye);
  }
  if (withCigar) {
    const cigar = new THREE.Object3D();
    cigar.name = "cigar";
    cigar.position.set(0.021, -0.066, 0.046);
    cigar.userData = { ridesOn: "head", rideM: { jawOpen: [0, -0.012, -0.009] } };
    head.add(cigar);
  }
  return headOf("Sal", "film", scene);
};

const faceOf = (yaw: number, pitch: number, roll: number, shapes: Record<string, number> = {}): Face =>
  ({ man: "Sal", shapes, eyes: { left: { yaw: 0, pitch: 0 }, right: { yaw: 0, pitch: 0 } }, head: { yaw, pitch, roll }, shoulders: { yaw: 0 }, breath: { chest: 0, depth: 1, beat: 0 }, blink: 0 }) as unknown as Face;

const worldTurn = (o: THREE.Object3D): THREE.Quaternion => {
  o.updateWorldMatrix(true, false);
  return o.getWorldQuaternion(new THREE.Quaternion());
};
const worldPlace = (o: THREE.Object3D): THREE.Vector3 => {
  o.updateWorldMatrix(true, false);
  return o.getWorldPosition(new THREE.Vector3());
};
/** The angle between two turns, radians. */
const apart = (a: THREE.Quaternion, b: THREE.Quaternion): number => a.angleTo(b);
/** `turn` in the man's own axes, as a turn in the room. */
const inTheRoom = (root: THREE.Object3D, turn: THREE.Quaternion): THREE.Quaternion => {
  const m = worldTurn(root);
  return m.clone().multiply(turn).multiply(m.clone().invert());
};
const turnOf = (yaw: number, pitch: number, roll: number): THREE.Quaternion => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, "YXZ"));
const NECK_SHARE = liveOf(config).neckShare; // faces.live.neckShare of the config (Decision B96)

describe("finding the body's named things", () => {
  it("finds neck, head, the mount and the two holds by name", () => {
    const made = madeUpBody();
    const body = bodyOf("Sal", made.root, { neckShare: NECK_SHARE });
    expect(body.neck).toBe(made.neck);
    expect(body.head).toBe(made.headBone);
    expect(body.mount.name).toBe("sal_head_mount");
    expect([body.holds.L.name, body.holds.R.name]).toEqual(["sal_hold_L", "sal_hold_R"]);
    expect(BODY_PARTS).toEqual({ neck: "neck", head: "head", mount: "_head_mount", holdLeft: "_hold_L", holdRight: "_hold_R" });
  });
  it("fails with the name of the thing that is not there", () => {
    for (const name of ["neck", "head", "sal_head_mount", "sal_hold_L", "sal_hold_R"]) {
      expect(() => bodyOf("Sal", madeUpBody(name).root, { neckShare: NECK_SHARE }), name).toThrow(`holds no node named ${name}`);
    }
  });
  it("fails when head does not hang under neck, when the mount does not hang under head, and when the share is not 0 to 1", () => {
    expect(() => bodyOf("Sal", madeUpBody("", false).root, { neckShare: NECK_SHARE })).toThrow("does not hang under neck");
    expect(() => bodyOf("Sal", madeUpBody("", true, false).root, { neckShare: NECK_SHARE })).toThrow("sal_head_mount does not hang under the bone head");
    for (const share of [-0.1, 1.1, Number.NaN]) expect(() => bodyOf("Sal", madeUpBody().root, { neckShare: share })).toThrow("neckShare must be 0 to 1");
  });
  it("reads neckShare from faces.live of the config it is given; a caller's own number wins; with neither it says what it needs", () => {
    expect(bodyOf("Sal", madeUpBody().root, { config }).neckShare).toBe((config.faces.live as unknown as { neckShare: number }).neckShare);
    const other = structuredClone(config) as ShowcaseConfig;
    (other.faces.live as unknown as { neckShare: number }).neckShare = 0.7;
    expect(bodyOf("Sal", madeUpBody().root, { config: other }).neckShare).toBe(0.7);
    expect(bodyOf("Sal", madeUpBody().root, { config: other, neckShare: 0.25 }).neckShare).toBe(0.25);
    expect(() => bodyOf("Sal", madeUpBody().root, {})).toThrow("bodyOf needs { config }");
    // a config without the key is refused by name, and a number out of range in the config is refused too
    const without = structuredClone(config) as ShowcaseConfig;
    delete (without.faces.live as unknown as { neckShare?: number }).neckShare;
    expect(() => bodyOf("Sal", madeUpBody().root, { config: without })).toThrow("faces.live.neckShare");
    const wrong = structuredClone(config) as ShowcaseConfig;
    (wrong.faces.live as unknown as { neckShare: number }).neckShare = 1.5;
    expect(() => bodyOf("Sal", madeUpBody().root, { config: wrong })).toThrow("neckShare must be 0 to 1");
  });
});

describe("the head hangs from the mount", () => {
  it("sits at the mount's own place and turn, and its forward is the man's forward", () => {
    const made = madeUpBody();
    const body = bodyOf("Sal", made.root, { neckShare: NECK_SHARE });
    const head = madeUpHead();
    mountHead(body, head);
    expect(head.root.parent).toBe(body.mount);
    expect(worldPlace(head.root).distanceTo(worldPlace(body.mount))).toBeLessThan(1e-12);
    expect(apart(worldTurn(head.root), worldTurn(made.root))).toBeLessThan(1e-6);
  });
});

describe("the look is laid on top of the body's pose", () => {
  const faces: [number, number, number][] = [[0.3, 0, 0], [-0.5, 0.2, 0], [0, -0.3, 0], [0.7, 0.25, -0.1], [-1.0, -0.35, 0.15]];
  it("the head bone ends at face.head laid on the pose, in the man's own axes, for any share; the neck takes its share", () => {
    for (const share of [0, NECK_SHARE, 1]) {
      for (const [yaw, pitch, roll] of faces) {
        const made = madeUpBody();
        const body = bodyOf("Sal", made.root, { neckShare: share });
        const headBefore = worldTurn(made.headBone), neckBefore = worldTurn(made.neck);
        applyBody(body, faceOf(yaw, pitch, roll));
        const whole = turnOf(yaw, pitch, roll);
        expect(apart(worldTurn(made.headBone), inTheRoom(made.root, whole).multiply(headBefore)), `share ${share}, face ${yaw} ${pitch} ${roll}`).toBeLessThan(1e-6);
        const part = new THREE.Quaternion().slerp(whole, share);
        expect(apart(worldTurn(made.neck), inTheRoom(made.root, part).multiply(neckBefore))).toBeLessThan(1e-6);
        // the neck turns share times the whole angle
        expect(apart(worldTurn(made.neck), neckBefore)).toBeCloseTo(share * apart(new THREE.Quaternion(), whole), 6);
      }
    }
  });
  it("yaw to his left turns the mounted head's forward toward his left; pitch down turns it down", () => {
    const forwardInHisAxes = (yaw: number, pitch: number): THREE.Vector3 => {
      const made = madeUpBody();
      const body = bodyOf("Sal", made.root, { neckShare: NECK_SHARE });
      const head = madeUpHead();
      mountHead(body, head);
      applyBody(body, faceOf(yaw, pitch, 0));
      const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(worldTurn(head.root));
      return forward.applyQuaternion(worldTurn(made.root).invert());
    };
    const left = forwardInHisAxes(0.3, 0);
    expect(left.x).toBeCloseTo(Math.sin(0.3), 6); // +x is his left
    expect(left.y).toBeCloseTo(0, 6);
    const down = forwardInHisAxes(0, 0.2);
    expect(down.y).toBeCloseTo(-Math.sin(0.2), 6);
    expect(down.x).toBeCloseTo(0, 6);
  });
  it("a face that looks straight leaves the bones where the action put them", () => {
    const made = madeUpBody();
    const body = bodyOf("Sal", made.root, { neckShare: NECK_SHARE });
    const neck = made.neck.quaternion.clone(), head = made.headBone.quaternion.clone();
    applyBody(body, faceOf(0, 0, 0));
    expect(apart(made.neck.quaternion, neck)).toBeLessThan(1e-7);
    expect(apart(made.headBone.quaternion, head)).toBeLessThan(1e-7);
  });
  it("frame after frame: the action writes its pose, the look goes on top, and nothing builds up; no other bone is touched", () => {
    const made = madeUpBody();
    const body = bodyOf("Sal", made.root, { neckShare: NECK_SHARE });
    const others = [made.spine, made.armR, made.handR, body.mount, body.holds.L, body.holds.R].map((o) => [o, o.quaternion.clone(), o.position.clone()] as const);
    const face = faceOf(0.6, 0.2, -0.05);
    let first: THREE.Quaternion | null = null;
    for (let frame = 0; frame < 5; frame++) {
      // the action's pose for this frame (a lean of the neck and a tilt of the head), written every frame
      made.neck.quaternion.copy(q(0.5, 0.1, -0.2));
      made.headBone.quaternion.copy(q(-0.1, 0.3, 0.2));
      const before = worldTurn(made.headBone);
      applyBody(body, face);
      const after = worldTurn(made.headBone);
      expect(apart(after, inTheRoom(made.root, turnOf(0.6, 0.2, -0.05)).multiply(before))).toBeLessThan(1e-6);
      first ??= after;
      expect(apart(after, first)).toBeLessThan(1e-6);
    }
    for (const [o, turn, place] of others) {
      expect(o.quaternion.equals(turn), o.name).toBe(true);
      expect(o.position.equals(place), o.name).toBe(true);
    }
  });
});

describe("takes the cigar out: the own thing goes from the head to a hand and back", () => {
  const setUp = () => {
    const made = madeUpBody();
    const body = bodyOf("Sal", made.root, { neckShare: NECK_SHARE });
    const head = madeUpHead();
    mountHead(body, head);
    made.room.updateMatrixWorld(true);
    return { made, body, head, cigar: head.own!.node };
  };
  it("into the right hand: nothing jumps, it hangs from sal_hold_R, it follows the hand and no longer the lip", () => {
    const { made, body, head, cigar } = setUp();
    applyFace(head, faceOf(0, 0, 0, { jawOpen: 0.5 }));
    const place = worldPlace(cigar), turn = worldTurn(cigar);
    expect(moveOwnThing(body, head, "R")).toBe(true);
    expect(cigar.parent).toBe(body.holds.R);
    expect(head.own!.heldBy).toBe("R");
    expect(worldPlace(cigar).distanceTo(place)).toBeLessThan(1e-9);
    expect(apart(worldTurn(cigar), turn)).toBeLessThan(1e-6);
    // the lip moves: the cigar does not
    const inHand = cigar.position.clone();
    applyFace(head, faceOf(0, 0, 0, { jawOpen: 1 }));
    expect(cigar.position.equals(inHand)).toBe(true);
    // the arm moves: the cigar goes with the hold node
    const offset = worldPlace(cigar).sub(worldPlace(body.holds.R)).length();
    made.armR.quaternion.multiply(q(0.4, 0.1, 0));
    made.room.updateMatrixWorld(true);
    expect(worldPlace(cigar).distanceTo(place)).toBeGreaterThan(0.05);
    expect(worldPlace(cigar).sub(worldPlace(body.holds.R)).length()).toBeCloseTo(offset, 9);
  });
  it("and back: under the head where the file had it, riding the lip again", () => {
    const { body, head, cigar } = setUp();
    const home = cigar.parent;
    moveOwnThing(body, head, "R");
    expect(moveOwnThing(body, head, "head")).toBe(true);
    expect(cigar.parent).toBe(home);
    expect(head.own!.heldBy).toBe(null);
    expect(cigar.position.toArray()).toEqual([0.021, -0.066, 0.046]);
    expect(cigar.quaternion.equals(new THREE.Quaternion())).toBe(true);
    expect(cigar.scale.toArray()).toEqual([1, 1, 1]);
    applyFace(head, faceOf(0, 0, 0, { jawOpen: 1 }));
    expect(cigar.position.x).toBeCloseTo(0.021, 9);
    expect(cigar.position.y).toBeCloseTo(-0.066 - 0.012, 9);
    expect(cigar.position.z).toBeCloseTo(0.046 - 0.009, 9);
  });
  it("with atTheHold it sits at the hold node's own place and turn; the left hand works the same", () => {
    const { body, head, cigar } = setUp();
    moveOwnThing(body, head, "L", { atTheHold: true });
    expect(cigar.parent).toBe(body.holds.L);
    expect(worldPlace(cigar).distanceTo(worldPlace(body.holds.L))).toBeLessThan(1e-12);
    expect(apart(worldTurn(cigar), worldTurn(body.holds.L))).toBeLessThan(1e-6);
  });
  it("a head with no own thing: says false and moves nothing", () => {
    const made = madeUpBody();
    const body = bodyOf("Sal", made.root, { neckShare: NECK_SHARE });
    expect(moveOwnThing(body, madeUpHead(false), "R")).toBe(false);
  });
});
