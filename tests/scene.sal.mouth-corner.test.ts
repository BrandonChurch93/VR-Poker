// SAL'S MOUTH PIECE AT HIS LIP CORNERS (the lead's B2179 (2) and B2195 (2), Dec 6, 2026).
// From straight before the opening, 13.3 degrees upright (the eye at 0, 1.20, 0.898 aimed at 0, 1.20, -0.859; 1080 x 1080;
// the view the mouth's stills call front), in the laugh's shape laughC3b of pipeline/mouth/fit/sal.json, the mouth's piece
// (the points marked _PART 1 to 5 in his head's file) is seen in the opening and nowhere else: no small patch of it stands
// apart from the opening. On the film pair of ddf252b93 (head 11b96c55f) the game's still held 6 px of the piece at his
// right lip corner (x 329..331, y 634..636), cut off from the opening by a thread of skin: the hollow's wall (file
// triangle 49228, points 26211, 25932, 25931) stood 0.1 to 0.7 mm in front of the skin's fold there (traced with
// pipeline/mouth/tracew.mjs and tracew_px.py).
// Counted in Node with three.js and no drawing, on the files of public/assets/men/: the body and the head are joined by the
// game's own joiner and posed by the game's own drawAt on the world the mouth's stills hold (preset night.open, seed 1987,
// tick 1260, Sal idle and looking at the seat's eye), every shape of his face set to nothing but laughC3b's; every point
// of every draw is laid through that camera and the nearest drawn triangle is read at 16 places (4 x 4) inside each px of
// the cut (x 280, y 560, 480 x 200). A px is the piece's when the piece is the nearest at one or more of its 16 places;
// the px of the piece are gathered into patches (px that touch, corners too); the largest patch is the opening, and the
// px of every other patch under 40 px are counted (the still's own rule: patches of 40 px and over are named, not counted).
// THE SECOND COUNT (Dec 7, 2026; the first count alone was too weak). On the pair of 91b8e63af (the hollow's ring 1 drawn
// 2 mm toward the middle at that corner) the first count read 0 and the game's still read 0 px in small patches, yet the
// same px still held the piece: the island had only been joined to the opening, and the trace of px 330,635 read the
// hollow's band (triangle 49227) 0.7 mm in front of the skin's triangle 10888. So the row also counts the px in which, at
// one or more of the 16 places, the piece is the nearest drawn thing and a triangle of the head's skin that faces the eye
// lies within 2 mm behind it on the same line: the piece standing outside the skin. Through the opening itself the skin
// behind the piece is the far side of his head and the inside of his lips and cheeks, which face away from the eye.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinSal, seatSal } from "../src/scenes/sal/built/man";

type Set = "film" | "rough";
const SEED = 1987;
const TICK = 1260;
/** world.men.Sal as the page holds it at the mouth's stills (pipeline/mouth/tracew.mjs writes it beside the still). */
const SAL_AT_THE_STILL = {"action":"idle","variant":0,"actionSince":0,"busyUntil":null,"lookAt":"You","lineId":null,"lineSince":0,"temper":0,"tells":[],"args":[],"actionUntil":0,"from":[0.1689,0.79,-0.5504,-0.1711,0.79,-0.5496,0,0,0,0,0,0],"carried":[],"cut":false,"cutOf":null,"lineAtStart":null,"lineSinceAtStart":0,"before":{"action":"idle","variant":0,"since":0,"line":null,"lineSince":0},"befores":[{"action":"idle","variant":0,"since":0,"line":null,"lineSince":0}],"idlePick":342637,"cards":"none","lineUntil":0,"lookPoint":[0,1.25,0.898],"lookFromPoint":[0,1.25,0.898],"lookFromEyes":[0,1.25,0.898],"lookFromShoulders":[0,1.25,0.898],"lookFromStand":[0,1.25,0.898],"tellSince":{},"tellUntil":{},"lookSince":1080,"lookUntil":90,"lookVariant":0,"lastVariant":{},"nextBusinessAt":288,"playerAt":[0,1.2,0.9,-0.18,0.7758,0.42,0.18,0.7758,0.42],"playerMovedAt":null,"inbox":[],"queue":[],"awaits":[],"startledAt":null,"lastLineId":null,"head":[-0.043,1.2912,-0.8802],"mouth":[-0.04,1.2288,-0.7559],"handL":[0.1689,0.79,-0.5504],"handR":[-0.1711,0.79,-0.5496]};
/** The laugh's shape laughC3b, as pipeline/mouth/fit/sal.json holds it (faces.laughC3b). */
const LAUGH_C3B: Record<string, number> = {"jawOpen": 0.22, "mouthSmileLeft": 0.55, "mouthSmileRight": 0.55, "mouthLowerDownLeft": 0.04, "mouthLowerDownRight": 0.04, "mouthUpperUpLeft": 0.25, "mouthUpperUpRight": 0.25, "cheekSquintLeft": 0.6, "cheekSquintRight": 0.6, "eyeSquintLeft": 0.5, "eyeSquintRight": 0.5, "browInnerUp": 0.2, "browOuterUpLeft": 0.4, "browOuterUpRight": 0.4, "noseSneerLeft": 0.14, "noseSneerRight": 0.14, "sal_cigarClench": 1.0};
const PLACE = [0, 1.2, 0.898] as const;
const AIM = [0, 1.2, -0.859] as const;
const FOV = (2 * Math.atan(Math.tan((70 * Math.PI) / 360) / 6) * 180) / Math.PI; // 13.3 degrees
const SIZE = 1080;
const CUT = { x: 280, y: 560, w: 480, h: 200 };
const SUB = 4;
const SMALL = 40;
const OUTSIDE_WITHIN_M = 0.002;

const parseGlb = (file: string): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> => {
  const g = globalThis as unknown as Record<string, unknown>;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  return new Promise((ok, no) => {
    const b = readFileSync(file);
    new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (x) => ok({ scene: x.scene, animations: x.animations }), no);
  });
};

/** For each px of the cut, at how many of its 16 places the mouth's piece is the nearest drawn thing; the same for the skin; and at how many the piece stands outside the skin. */
export const pieceAtEachPx = async (set: Set): Promise<{ piece: Uint8Array; skin: Uint8Array; outside: Uint8Array }> => {
  const [body, headFile] = await Promise.all([parseGlb(`public/assets/men/sal-body.${set}.glb`), parseGlb(`public/assets/men/sal-head.${set}.glb`)]);
  const head = headOf("Sal", set, headFile.scene);
  const m = joinSal({ config, body: body.scene, animations: body.animations, head });
  seatSal(m, config);
  const world = emptyWorld(config, SEED);
  world.tick = TICK;
  (world.men as unknown as Record<string, unknown>).Sal = JSON.parse(JSON.stringify(SAL_AT_THE_STILL));
  const weights: Record<string, number> = LAUGH_C3B;
  const face = m.drawAt(world, TICK).face;
  const shapes: Record<string, number> = {};
  for (const k of Object.keys(face.shapes)) shapes[k] = weights[k] ?? 0;
  for (const k of Object.keys(weights)) if (!(k in shapes)) throw new Error(`the head has no shape named ${k}`);
  m.drawAt(world, TICK, { face: { ...face, shapes } });
  m.root.updateMatrixWorld(true);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 50);
  camera.position.set(PLACE[0], PLACE[1], PLACE[2]);
  camera.lookAt(AIM[0], AIM[1], AIM[2]);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();

  const GW = CUT.w * SUB, GH = CUT.h * SUB;
  const kind = new Uint8Array(GW * GH); // 0 nothing, 1 the head's skin, 2 the mouth's piece, 3 another draw
  const depth = new Float32Array(GW * GH).fill(Infinity); // metres from the eye along its line of sight
  const skinBehind = new Float32Array(GW * GH).fill(Infinity); // the nearest eye-facing skin behind the piece, where the piece is nearest
  const v = new THREE.Vector3();
  const skinFacing: number[][] = []; // eye-facing triangles of the head's skin: ax, ay, az, bx, by, bz, cx, cy, cz, area
  m.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry.attributes.position) return;
    for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (!p.visible) return;
    const parts = mesh.name === "head" ? mesh.geometry.attributes._part : undefined;
    const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
    const n = mesh.geometry.attributes.position.count;
    const sx = new Float64Array(n), sy = new Float64Array(n), sz = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      mesh.getVertexPosition(i, v);
      v.applyMatrix4(mesh.matrixWorld);
      sz[i] = -v.clone().applyMatrix4(camera.matrixWorldInverse).z;
      v.project(camera);
      sx[i] = (((v.x + 1) / 2) * SIZE - CUT.x) * SUB;
      sy[i] = (((1 - v.y) / 2) * SIZE - CUT.y) * SUB;
    }
    const index = mesh.geometry.index;
    const count = index ? index.count : n;
    const at = (k: number): number => (index ? index.getX(k) : k);
    for (let t = 0; t < count; t += 3) {
      const a = at(t), b = at(t + 1), c = at(t + 2);
      const ax = sx[a]!, ay = sy[a]!, bx = sx[b]!, by = sy[b]!, cx = sx[c]!, cy = sy[c]!;
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); // y down: a front face (counter-clockwise as drawn) is negative
      if (area === 0) continue;
      if (material.side === THREE.FrontSide && area > 0) continue;
      if (material.side === THREE.BackSide && area < 0) continue;
      const is = parts ? (Math.max(Math.round(parts.getX(a)), Math.round(parts.getX(b)), Math.round(parts.getX(c))) > 0 ? 2 : 1) : 3;
      if (is === 1 && area < 0) skinFacing.push([ax, ay, sz[a]!, bx, by, sz[b]!, cx, cy, sz[c]!, area]);
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(GW - 1, Math.ceil(Math.max(ax, bx, cx)));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(GH - 1, Math.ceil(Math.max(ay, by, cy)));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
          const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const z = 1 / (w0 / sz[a]! + w1 / sz[b]! + w2 / sz[c]!);
          const i = y * GW + x;
          if (z < depth[i]!) {
            depth[i] = z;
            kind[i] = is;
          }
        }
      }
    }
  });
  for (const [ax, ay, az, bx, by, bz, cx, cy, cz, area] of skinFacing as [number, number, number, number, number, number, number, number, number, number][]) {
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(GW - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(GH - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * GW + x;
        if (kind[i] !== 2) continue;
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
        const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = 1 / (w0 / az + w1 / bz + w2 / cz);
        if (z > depth[i]! && z < skinBehind[i]!) skinBehind[i] = z;
      }
    }
  }
  const piece = new Uint8Array(CUT.w * CUT.h), skin = new Uint8Array(CUT.w * CUT.h), outside = new Uint8Array(CUT.w * CUT.h);
  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      const g = y * GW + x, k = kind[g], i = Math.floor(y / SUB) * CUT.w + Math.floor(x / SUB);
      if (k === 2) {
        piece[i]!++;
        if (skinBehind[g]! - depth[g]! < OUTSIDE_WITHIN_M) outside[i]!++;
      } else if (k === 1) skin[i]!++;
    }
  }
  return { piece, skin, outside };
};

/** The patches of the piece's px (px that touch, corners too), largest first: px count and box in the picture. */
export const patchesOf = (piece: Uint8Array): { px: number; x0: number; y0: number; x1: number; y1: number }[] => {
  const seen = new Uint8Array(piece.length);
  const out: { px: number; x0: number; y0: number; x1: number; y1: number }[] = [];
  for (let s = 0; s < piece.length; s++) {
    if (!piece[s] || seen[s]) continue;
    const p = { px: 0, x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    const todo = [s];
    seen[s] = 1;
    while (todo.length) {
      const i = todo.pop()!;
      const x = i % CUT.w, y = (i - x) / CUT.w;
      p.px++;
      p.x0 = Math.min(p.x0, x + CUT.x); p.x1 = Math.max(p.x1, x + CUT.x); p.y0 = Math.min(p.y0, y + CUT.y); p.y1 = Math.max(p.y1, y + CUT.y);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx, Y = y + dy;
          if (X < 0 || Y < 0 || X >= CUT.w || Y >= CUT.h) continue;
          const j = Y * CUT.w + X;
          if (piece[j] && !seen[j]) { seen[j] = 1; todo.push(j); }
        }
      }
    }
    out.push(p);
  }
  return out.sort((a, b) => b.px - a.px);
};

describe("Sal's mouth piece is seen in his opening and nowhere beside it", () => {
  for (const set of ["rough", "film"] as const) {
    it(`${set}: in laughC3b, from before him at 13.3 degrees, 0 px of the piece stand in small patches apart from the opening`, async () => {
      const { piece, skin } = await pieceAtEachPx(set);
      const patches = patchesOf(piece);
      // the cut holds his face and his open mouth: the count is not of an empty picture
      expect(skin.filter((k) => k > 0).length).toBeGreaterThan(20000);
      expect(patches[0]!.px).toBeGreaterThan(5000);
      const apart = patches.slice(1).filter((p) => p.px < SMALL);
      expect({ px: apart.reduce((n, p) => n + p.px, 0), patches: apart }).toEqual({ px: 0, patches: [] });
    }, 180_000);
    it(`${set}: in laughC3b, from before him at 13.3 degrees, in 0 px does the piece stand outside the skin (eye-facing skin within 2 mm behind it)`, async () => {
      const { piece, outside } = await pieceAtEachPx(set);
      expect(piece.filter((k) => k > 0).length).toBeGreaterThan(5000);
      const at: [number, number, number][] = [];
      outside.forEach((k, i) => { if (k > 0) at.push([CUT.x + (i % CUT.w), CUT.y + Math.floor(i / CUT.w), k]); });
      expect({ px: at.length, first: at.slice(0, 24) }).toEqual({ px: 0, first: [] });
    }, 180_000);
  }
});
