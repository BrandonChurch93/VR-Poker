// DONNIE'S NECK IN HIS OPEN MOUTH (the lead's job E, B2058 and B2085 (2), Dec 6, 2026).
// From the player's seat, at the widest speech shape (viseme_aa 1 with jawOpen 0.749), no line of sight that goes in
// through Donnie's opening may reach his body: the mouth's piece (its hollow's back wall and floor) stands in front
// of the neck that runs up inside his head. Counted in Node, with three.js and no drawing, on the files of
// public/assets/men/: the body and the head are joined by the game's own joiner and posed by the game's own drawAt
// on the world the page holds at the preset hand.before-draw, seed 1987, frame 33 (tick 4482: he looks at his
// cards, his head 24.5 degrees down); every point of every draw is then laid through the seat's camera of the
// lead's picture (place 0, 1.25, 0.898; aim 0.827, 1.260, 0; 26.3 degrees; 1280 x 720) and the nearest draw of
// each px of the picture's cut (x 500, y 450, 220 x 160) is read. A px of the body that no px of the body joins to
// the cut's edge is a px of the neck seen through the head: the same count as pipeline/mouth/count_body.py --apart
// makes on the page's still with the body painted green.
// The steepest pitch the game reaches (B2096 (1), read on merge 31's tree): what the face lays on the head (the look,
// the listening, the laugh's shake, a line's nods) is held so that the whole downward pitch, the body's pose and the
// head's together, is at most 30.0 degrees below level: MAX_DOWN_HEAD_PITCH_DEG in src/faces/live.ts, held in
// src/faces/face.ts (B1771 (3) / B1811 (4)). Donnie has no lower cap while he laughs
// (LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN of src/faces/live.ts names Sal only), and config/showcase.json
// faces.live.headMaxDegrees.down is 28, the most the head turns from the trunk. This frame stands him 24.56 degrees
// down; pipeline/mouth/seat_parts.tool.ts --down 30 stands him at the steepest and tells the piece's parts apart.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";

type Set = "film" | "rough";
const SEED = 1987;
const TICK = 4482;
/** world.men.Donnie as the page holds it at that still (window.vrPoker.state() after still("room.v1", 33)). */
const DONNIE_AT_THE_STILL = {"action":"idle","variant":0,"actionSince":4392,"busyUntil":null,"lookAt":"cards","lineId":null,"lineSince":3520,"temper":0,"tells":[],"args":[],"actionUntil":4408,"from":[0.497,0.865,0,0.5496,0.79,-0.1711,0,0,0,0,0,0],"carried":[],"cut":false,"cutOf":null,"lineAtStart":"D4.05","lineSinceAtStart":3520,"before":{"action":"look at his cards","variant":0,"since":4292,"line":"D4.05","lineSince":3520},"befores":[{"action":"look at his cards","variant":0,"since":4292,"line":"D4.05","lineSince":3520}],"idlePick":81102,"cards":"held","lineUntil":3663,"lookPoint":[0.497,0.865,0],"lookFromPoint":[0.34766400000000003,0.7824,-0.126104],"lookFromEyes":[0.398,0.8,-0.143],"lookFromShoulders":[0.2655925925925926,0.7537037037037037,-0.09855555555555555],"lookFromStand":[0.398,0.8,-0.143],"tellSince":{},"tellUntil":{},"lookSince":4416,"lookUntil":4560,"lookVariant":0,"lastVariant":{"ante":2,"play with his chain":0,"look at his cards":0},"nextBusinessAt":4795,"playerAt":[0,1.2,0.9,-0.18,0.7758,0.42,0.18,0.7758,0.42],"playerMovedAt":null,"inbox":[],"queue":[],"awaits":[],"startledAt":null,"lastLineId":"D4.05","head":[0.8384,1.287,-0.0003],"mouth":[0.7261,1.1263,-0.0002],"handL":[0.497,0.865,0],"handR":[0.5496,0.79,-0.1711]};
const WIDEST_SPEECH: Record<string, number> = { viseme_aa: 1, jawOpen: 0.749 };
const PLACE = [0, 1.25, 0.898] as const;
const AIM = [0.827, 1.26, 0.0] as const;
const FOV = 26.3;
const W = 1280;
const H = 720;
const CUT = { x: 500, y: 450, w: 220, h: 160 };

const parseGlb = (file: string): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> => {
  const g = globalThis as unknown as Record<string, unknown>;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  return new Promise((ok, no) => {
    const b = readFileSync(file);
    new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (x) => ok({ scene: x.scene, animations: x.animations }), no);
  });
};

/** What stands nearest the eye at each px of the cut: 0 nothing of his, 1 his head's file, 2 his body's file. */
const nearestAtEachPx = async (set: Set): Promise<{ kind: Uint8Array; headDownDeg: number }> => {
  const [body, headFile] = await Promise.all([parseGlb(`public/assets/men/donnie-body.${set}.glb`), parseGlb(`public/assets/men/donnie-head.${set}.glb`)]);
  const head = headOf("Donnie", set, headFile.scene);
  const m = joinDonnie({ config, body: body.scene, animations: body.animations, head });
  seatDonnie(m, config);
  const world = emptyWorld(config, SEED);
  world.tick = TICK;
  (world.men as unknown as Record<string, unknown>).Donnie = JSON.parse(JSON.stringify(DONNIE_AT_THE_STILL));
  const face = m.drawAt(world, TICK).face;
  const shapes: Record<string, number> = {};
  for (const k of Object.keys(face.shapes)) shapes[k] = WIDEST_SPEECH[k] ?? 0;
  m.drawAt(world, TICK, { face: { ...face, shapes } });
  m.root.updateMatrixWorld(true);

  const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(m.body.mount.getWorldQuaternion(new THREE.Quaternion()));
  const headDownDeg = (Math.asin(-fwd.y) * 180) / Math.PI;

  const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 50);
  camera.position.set(PLACE[0], PLACE[1], PLACE[2]);
  camera.lookAt(AIM[0], AIM[1], AIM[2]);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();

  const kind = new Uint8Array(CUT.w * CUT.h);
  const depth = new Float32Array(CUT.w * CUT.h).fill(Infinity);
  const v = new THREE.Vector3();
  m.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible || !mesh.geometry.attributes.position) return;
    let underHead = false;
    for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (p === m.body.mount) underHead = true;
    const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
    const n = mesh.geometry.attributes.position.count;
    const sx = new Float64Array(n);
    const sy = new Float64Array(n);
    const sz = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      mesh.getVertexPosition(i, v);
      v.applyMatrix4(mesh.matrixWorld).project(camera);
      sx[i] = ((v.x + 1) / 2) * W - CUT.x;
      sy[i] = ((1 - v.y) / 2) * H - CUT.y;
      sz[i] = v.z;
    }
    const index = mesh.geometry.index;
    const count = index ? index.count : n;
    const at = (k: number): number => (index ? index.getX(k) : k);
    for (let t = 0; t < count; t += 3) {
      const a = at(t), b = at(t + 1), c = at(t + 2);
      const ax = sx[a]!, ay = sy[a]!, bx = sx[b]!, by = sy[b]!, cx = sx[c]!, cy = sy[c]!;
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); // px, y down: a front face (counter-clockwise as drawn) is negative
      if (area === 0) continue;
      if (material.side === THREE.FrontSide && area > 0) continue;
      if (material.side === THREE.BackSide && area < 0) continue;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(CUT.w - 1, Math.ceil(Math.max(ax, bx, cx)));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(CUT.h - 1, Math.ceil(Math.max(ay, by, cy)));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
          const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const z = w0 * sz[a]! + w1 * sz[b]! + w2 * sz[c]!;
          const i = y * CUT.w + x;
          if (z < depth[i]!) {
            depth[i] = z;
            kind[i] = underHead ? 1 : 2;
          }
        }
      }
    }
  });
  return { kind, headDownDeg };
};

/** The px of the body that no px of the body joins to the cut's edge. */
const bodySeenThroughTheHead = (kind: Uint8Array): number => {
  const seen = new Uint8Array(kind.length);
  const todo: number[] = [];
  const push = (x: number, y: number): void => {
    if (x < 0 || y < 0 || x >= CUT.w || y >= CUT.h) return;
    const i = y * CUT.w + x;
    if (kind[i] !== 2 || seen[i]) return;
    seen[i] = 1;
    todo.push(i);
  };
  for (let x = 0; x < CUT.w; x++) { push(x, 0); push(x, CUT.h - 1); }
  for (let y = 0; y < CUT.h; y++) { push(0, y); push(CUT.w - 1, y); }
  while (todo.length) {
    const i = todo.pop()!;
    const x = i % CUT.w, y = (i - x) / CUT.w;
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }
  let n = 0;
  for (let i = 0; i < kind.length; i++) if (kind[i] === 2 && !seen[i]) n++;
  return n;
};

describe("Donnie's neck is not seen in his open mouth from the seat", () => {
  for (const set of ["rough", "film"] as const) {
    it(`${set}: at the widest speech shape, his head down on his cards, 0 px of his body stand inside the opening`, async () => {
      const { kind, headDownDeg } = await nearestAtEachPx(set);
      // the pose is the page's: his head stands more than 20 degrees down (24.5 on the page's still)
      expect(headDownDeg).toBeGreaterThan(20);
      // the cut holds his head and his body: the count is not of an empty picture
      expect(kind.filter((k) => k === 1).length).toBeGreaterThan(5000);
      expect(kind.filter((k) => k === 2).length).toBeGreaterThan(5000);
      expect(bodySeenThroughTheHead(kind)).toBe(0);
    }, 120_000);
  }
});
