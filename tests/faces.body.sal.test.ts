// BODYOF ON SAL'S REAL BODY (src/faces/body.ts; src/faces/CONTRACT.md, section 11; HANDOVER.md, step 6).
// tests/faces.body.test.ts tries the code on a MADE-UP body. This file tries it on the body its builder
// makes: out/work/sal/sal-body.film.glb and .rough.glb, from `bash pipeline/blender/sal/make_body.sh quick`
// (under 1 minute once the head is built; the whole make_body.sh draws pictures too, about 6 minutes).
// The files are not in the repo, so with no file the tests are SKIPPED and say so. A skip is not a pass:
// run the line above first. FACES_BODY_DIR names another folder of body files.
//
// What the body's owner STATES and this file MEASURES on the file itself:
//   - the node `sal_head_mount` hangs under the bone `head`, and at rest sits where the body's own record
//     says (`headMount.at`; the owner's words: 0, 1.302, 0.125 with y up and z forward);
//   - `sal_hold_L` and `sal_hold_R` hang under the hands;
//   - no performance in the file moves `neck` or `head`: they are left to the live layer.
// The tree is made from the file's own list of nodes (name, place, turn, size, children): the loader of
// three.js builds the same tree, and keeps a name as long as it holds no space and none of [ ] . : /
// (checked below). No mesh is read: `bodyOf` and `applyBody` use the named nodes only.
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { applyBody, bodyOf, mountHead, BODY_PARTS } from "../src/faces/body";
import { headOf } from "../src/faces/head";
import type { Face } from "../src/faces";

const DIR = process.env.FACES_BODY_DIR ?? "out/work/sal";
/** `faces.live.neckShare` (Decision B96). Until the key is on main the first value of B96 stands in, and the test says so. */
const shareInConfig = (config.faces.live as unknown as { neckShare?: number }).neckShare;
const NECK_SHARE = shareInConfig ?? 0.4;

interface FileNode { name?: string; translation?: number[]; rotation?: number[]; scale?: number[]; matrix?: number[]; children?: number[] }
interface FileDoc { nodes: FileNode[]; scenes: { nodes: number[] }[]; scene?: number; animations?: { name?: string; channels: { target: { node?: number; path: string } }[] }[]; skins?: { joints: number[] }[] }

const docOf = (file: string): FileDoc => {
  const bytes = readFileSync(file);
  expect(bytes.toString("latin1", 0, 4)).toBe("glTF");
  const size = bytes.readUInt32LE(12);
  expect(bytes.toString("latin1", 16, 20)).toBe("JSON");
  return JSON.parse(bytes.toString("utf8", 20, 20 + size)) as FileDoc;
};
/** The file's nodes as a tree of three.js, under a root that stands for the man (his forward is +z, his up +y). */
const treeOf = (doc: FileDoc) => {
  const joints = new Set((doc.skins ?? []).flatMap((s) => s.joints));
  const made = doc.nodes.map((n, i) => {
    const o = joints.has(i) ? new THREE.Bone() : new THREE.Object3D();
    o.name = n.name ?? "";
    if (n.matrix) new THREE.Matrix4().fromArray(n.matrix).decompose(o.position, o.quaternion, o.scale);
    if (n.translation) o.position.fromArray(n.translation);
    if (n.rotation) o.quaternion.fromArray(n.rotation);
    if (n.scale) o.scale.fromArray(n.scale);
    return o;
  });
  doc.nodes.forEach((n, i) => (n.children ?? []).forEach((c) => made[i]!.add(made[c]!)));
  const root = new THREE.Group();
  root.name = "sal_body_file";
  for (const i of doc.scenes[doc.scene ?? 0]!.nodes) root.add(made[i]!);
  root.updateMatrixWorld(true);
  return { root, made };
};
const worldTurn = (o: THREE.Object3D): THREE.Quaternion => {
  o.updateWorldMatrix(true, false);
  return o.getWorldQuaternion(new THREE.Quaternion());
};
const worldPlace = (o: THREE.Object3D): THREE.Vector3 => {
  o.updateWorldMatrix(true, false);
  return o.getWorldPosition(new THREE.Vector3());
};
/**
 * The angle between two turns, radians. Read from the sine of the half angle, not the cosine: this file's
 * numbers are 32-bit (a bone's size here is 0.9999999 of 1), and near 0 the cosine turns an error of 1 part
 * in 100 million into 0.0001 rad. The sine keeps it as small as it is.
 */
const apart = (a: THREE.Quaternion, b: THREE.Quaternion): number => {
  const q = a.clone().normalize().invert().multiply(b.clone().normalize());
  return 2 * Math.atan2(Math.hypot(q.x, q.y, q.z), Math.abs(q.w));
};
const above = (o: THREE.Object3D): string[] => {
  const out: string[] = [];
  for (let p = o.parent; p; p = p.parent) out.push(p.name);
  return out;
};
const faceOf = (yaw: number, pitch: number, roll: number): Face =>
  ({ man: "Sal", shapes: {}, eyes: { left: { yaw: 0, pitch: 0 }, right: { yaw: 0, pitch: 0 } }, head: { yaw, pitch, roll }, shoulders: { yaw: 0 }, breath: { chest: 0, depth: 1, beat: 0 }, blink: 0 }) as unknown as Face;
const turnOf = (yaw: number, pitch: number, roll: number): THREE.Quaternion => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, "YXZ"));
/** A head file with next to nothing in it (its node, one shape, two eyeballs), to hang from the mount. */
const bareHead = () => {
  const scene = new THREE.Group();
  const head = new THREE.Object3D();
  head.name = "head";
  scene.add(head);
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial());
  mesh.geometry.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.1, 0.01, 0, 0.1, 0, 0.01, 0.1], 3));
  mesh.geometry.morphAttributes.position = [new THREE.Float32BufferAttribute([0, -0.01, 0, 0, -0.01, 0, 0, 0, 0], 3)];
  mesh.morphTargetDictionary = { jawOpen: 0 };
  mesh.morphTargetInfluences = [0];
  head.add(mesh);
  for (const name of ["eyeball_L", "eyeball_R"]) {
    const eye = new THREE.Object3D();
    eye.name = name;
    head.add(eye);
  }
  return headOf("Sal", "film", scene);
};

for (const tier of ["film", "rough"] as const) {
  const file = `${DIR}/sal-body.${tier}.glb`;
  const record = `${DIR}/record.seated.${tier}.json`;
  describe(`bodyOf on Sal's ${tier} body, as built (${file})`, () => {
    const there = existsSync(file);
    if (!there) console.log(`faces: ${file} is not there; bodyOf was NOT RUN on Sal's ${tier} body. Build it with: bash pipeline/blender/sal/make_body.sh quick`);
    if (there && shareInConfig === undefined) console.log("faces: config/showcase.json holds no faces.live.neckShare yet; this test used 0.4, the first value of Decision B96");

    it.skipIf(!there)("finds neck, head, the mount and the two holds by name; head under neck, the mount under head, the holds under the hands", () => {
      const doc = docOf(file);
      const { root } = treeOf(doc);
      const body = bodyOf("Sal", root, { neckShare: NECK_SHARE });
      expect([body.neck.name, body.head.name, body.mount.name, body.holds.L.name, body.holds.R.name]).toEqual(["neck", "head", "sal_head_mount", "sal_hold_L", "sal_hold_R"]);
      // each name is in the file once, and the loader of three.js keeps it as it is
      for (const name of [BODY_PARTS.neck, BODY_PARTS.head, `sal${BODY_PARTS.mount}`, `sal${BODY_PARTS.holdLeft}`, `sal${BODY_PARTS.holdRight}`]) {
        expect(doc.nodes.filter((n) => n.name === name).length, name).toBe(1);
        expect(THREE.PropertyBinding.sanitizeNodeName(name)).toBe(name);
      }
      expect(above(body.head)[0]).toBe("neck");
      expect(above(body.mount)[0]).toBe("head");
      expect(above(body.holds.L)[0]).toBe("hand_L");
      expect(above(body.holds.R)[0]).toBe("hand_R");
      console.log(`faces: Sal's ${tier} body: ${doc.nodes.length} nodes; above the mount: ${above(body.mount).slice(0, 7).join(" < ")}; above sal_hold_L: ${above(body.holds.L).slice(0, 5).join(" < ")}`);
    });

    it.skipIf(!there)("at rest the mount sits where the body's own record says, and stands as the man stands (the head file's forward is his forward)", () => {
      const { root } = treeOf(docOf(file));
      const body = bodyOf("Sal", root, { neckShare: NECK_SHARE });
      const at = worldPlace(body.mount);
      const lean = apart(worldTurn(body.mount), worldTurn(root));
      console.log(`faces: Sal's ${tier} body: the mount at rest is at ${at.toArray().map((v) => (Math.abs(v) < 5e-5 ? 0 : v).toFixed(4)).join(", ")} (metres; y up, z his forward); it leans ${((lean * 180) / Math.PI).toFixed(4)} degrees from the man's own axes`);
      expect(existsSync(record), `${record} (the body's own record, written beside the file)`).toBe(true);
      const said = (JSON.parse(readFileSync(record, "utf8")) as { headMount: { node: string; bone: string; at: [number, number, number] } }).headMount;
      expect(said.node).toBe("sal_head_mount");
      expect(said.bone).toBe("head");
      // the record is in Blender's axes (z up, -y forward): (x, y, z) there is (x, z, -y) here
      const saidHere = new THREE.Vector3(said.at[0], said.at[2], -said.at[1]);
      expect(at.distanceTo(saidHere) * 1000, "millimetres between the file and the record").toBeLessThan(0.5);
      expect((lean * 180) / Math.PI, "degrees the mount leans from the man's axes").toBeLessThan(0.01);
      // a head hung from it sits at that place and stands the same way
      const head = bareHead();
      mountHead(body, head);
      expect(worldPlace(head.root).distanceTo(at)).toBeLessThan(1e-9);
      expect(apart(worldTurn(head.root), worldTurn(root))).toBeLessThan(1e-6);
    });

    it.skipIf(!there)("no performance in the file moves neck, head or the mount: they are the live layer's", () => {
      const doc = docOf(file);
      const mine = new Set(["neck", "head", "sal_head_mount"]);
      const hits: string[] = [];
      let channels = 0;
      for (const a of doc.animations ?? []) {
        for (const c of a.channels) {
          channels++;
          const name = c.target.node === undefined ? "" : (doc.nodes[c.target.node]!.name ?? "");
          if (mine.has(name)) hits.push(`${a.name ?? "?"}: ${name}.${c.target.path}`);
        }
      }
      console.log(`faces: Sal's ${tier} body: ${(doc.animations ?? []).length} performances in the file, ${channels} channels, ${hits.length} of them on neck, head or the mount`);
      expect((doc.animations ?? []).length).toBeGreaterThan(0);
      expect(hits).toEqual([]);
    });

    it.skipIf(!there)("applyBody on it: the head bone ends at face.head laid on the rest pose, the neck takes its share, and the mount turns with the head", () => {
      for (const share of [0, NECK_SHARE, 1]) {
        for (const [yaw, pitch, roll] of [[0.3, 0, 0], [-0.5, 0.2, 0], [0, -0.3, 0], [0.7, 0.25, -0.1], [-1.0, -0.35, 0.15]] as const) {
          const { root } = treeOf(docOf(file));
          const body = bodyOf("Sal", root, { neckShare: share });
          const headBefore = worldTurn(body.head), neckBefore = worldTurn(body.neck), mountBefore = worldTurn(body.mount);
          applyBody(body, faceOf(yaw, pitch, roll));
          const whole = turnOf(yaw, pitch, roll); // the root stands as the room stands here, so his axes are the room's
          expect(apart(worldTurn(body.head), whole.clone().multiply(headBefore)), `share ${share}, face ${yaw} ${pitch} ${roll}`).toBeLessThan(1e-6);
          expect(apart(worldTurn(body.mount), whole.clone().multiply(mountBefore))).toBeLessThan(1e-6);
          expect(apart(worldTurn(body.neck), neckBefore)).toBeCloseTo(share * apart(new THREE.Quaternion(), whole), 6);
        }
      }
      // which way: yaw to his left (+) turns the mount's forward toward his left (+x); pitch down (+) turns it down (-y)
      const forward = (yaw: number, pitch: number): THREE.Vector3 => {
        const { root } = treeOf(docOf(file));
        const body = bodyOf("Sal", root, { neckShare: NECK_SHARE });
        applyBody(body, faceOf(yaw, pitch, 0));
        return new THREE.Vector3(0, 0, 1).applyQuaternion(worldTurn(body.mount));
      };
      expect(forward(0, 0).z).toBeGreaterThan(0.9999);
      expect(forward(0.4, 0).x).toBeGreaterThan(0.3);
      expect(forward(-0.4, 0).x).toBeLessThan(-0.3);
      expect(forward(0, 0.3).y).toBeLessThan(-0.2);
      // how far the turn carries the mount: said for knowing, no rule of the kit sets it
      const { root } = treeOf(docOf(file));
      const body = bodyOf("Sal", root, { neckShare: NECK_SHARE });
      const before = worldPlace(body.mount);
      applyBody(body, faceOf(0.6, 0, 0));
      console.log(`faces: Sal's ${tier} body: a look 0.6 rad to his left with neckShare ${NECK_SHARE} carries the mount ${(worldPlace(body.mount).distanceTo(before) * 1000).toFixed(1)} mm`);
    });
  });
}
