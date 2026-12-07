// DONNIE'S NECK IN HIS OPEN MOUTH (the lead's job E, B2058 and B2085 (2), Dec 6, 2026).
// From the player's seat, at the widest mouths the game draws (first written at viseme_aa 1 with jawOpen 0.749: see
// THE FIRST CASE IS NOW A GUARD below), no line of sight that goes in through Donnie's opening may reach his body: the mouth's piece (its hollow's back wall and floor) stands in front
// of the neck that runs up inside his head. Counted in Node, with three.js and no drawing, on the files of
// public/assets/men/: the body and the head are joined by the game's own joiner and posed by the game's own drawAt
// on the world the page holds at the preset hand.before-draw, seed 1987, frame 33 (tick 4482: he looks at his
// cards, his head 24.5 degrees down); every point of every draw is then laid through the seat's camera of the
// lead's picture (place 0, 1.25, 0.898; aim 0.827, 1.260, 0; 26.3 degrees; 1280 x 720) and the nearest draw of
// each px of the picture's cut (x 500, y 450, 220 x 160) is read. A px of the body that no px of the body joins to
// the cut's edge is a px of the neck seen through the head: the same count as pipeline/mouth/count_body.py --apart
// makes on the page's still with the body painted green.
// HIS OUTLINE IS NOT HIS OPENING (the lead's B2557 (3), Dec 7, 2026: "a px of the body with no triangle of the head
// anywhere on its ray is his outline and is not counted; the row keeps counting the body where the head's triangles
// stand on the ray"). At E1.03.json frame 141 with his head 30 degrees down the count read 8 px that are not in his
// mouth: an island of the body at his head's outline, 77 mm to his right of the middle of his head and 13 to 16 mm
// under the mouth's box, the room on one side of it and his head's skin on the other, with no triangle of his head
// before or behind any of the 8. So a px of the body that no px of the body joins to the cut's edge is counted only
// where a triangle of his head's file, facing the eye or not, drawn or not, lies on the px's line of sight: a line
// that goes in through his opening and reaches the neck inside his head has the back of his head behind it.
// The steepest pitch the game reaches (B2096 (1), read on merge 31's tree): what the face lays on the head (the look,
// the listening, the laugh's shake, a line's nods) is held so that the whole downward pitch, the body's pose and the
// head's together, is at most 30.0 degrees below level: MAX_DOWN_HEAD_PITCH_DEG in src/faces/live.ts, held in
// src/faces/face.ts (B1771 (3) / B1811 (4)). Donnie has no lower cap while he laughs
// (LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN of src/faces/live.ts names Sal only), and config/showcase.json
// faces.live.headMaxDegrees.down is 28, the most the head turns from the trunk. This frame stands him 24.56 degrees
// down; pipeline/mouth/seat_parts.tool.ts --down 30 stands him at the steepest and tells the piece's parts apart.
// THE GAME'S OWN SHAPES (B2266 (5), Dec 7, 2026). The shape of the first case below (viseme_aa 1 with jawOpen 0.749)
// drops his chin 61 mm on his head's files and is not drawn by the game: taken through the game's own faceAt, no
// frame of his spoken files holds viseme_aa over 0.5 together with jawOpen over 0.104 (MEASURED on the faces' tip
// ed73ee2a4: 189 files, 31,520 frames; the widest chin drop of any frame 28.7 mm). The second group of cases
// counts the same thing at the shapes the game does draw: every frame of every spoken file of his in public/faces
// is taken through faceAt; of the distinct mouths (the shapes named jaw..., viseme_... and mouth...; every other
// shape 0) the 24 of most chin drop (the chin's point as tests/faces.donnie-chin.test.ts picks it: |x| < 15 mm,
// z > 30 mm, most drop in jawOpen) and the 12 of most jawOpen are kept, and the laugh's peak (LAUGH_MIX_BY_MAN's
// hold and pulse, summed, each at most 1) is added, and with it the peak as B2307 (4) will make it (jawOpen 0.60 with
// mouthUpperUp 0.25). Each is counted with his head as the frame stands it (24.56
// degrees down) and at the steepest pitch the game holds (30 degrees down: the face's pitch is turned until the
// head's mount stands there).
// THE FIRST CASE IS NOW A GUARD (the lead's B2312 (2), Dec 7, 2026). The case at viseme_aa 1 with jawOpen 0.749 no
// longer stands as a row: that shape drops his chin 61.45 mm (rough) and 60.62 mm (film) where the game's widest
// frame drops it 28.69 and 29.31 mm, and it read 1,121 px on the mouth's fitted rough of 865d2b251 and 944 px
// (rough) and 3 px (film) on his head's builder's own files of 3a673d341. In its place stands a guard on what the
// cases rest on: every frame of every spoken file of his, taken through faceAt, and every tick of his laugh (the
// hold and the pulse of LAUGH_MIX_BY_MAN, each anywhere from 0 to 1 and summed with no cap) drops his chin no
// farther than the widest case counted. If the faces ever reach farther the guard fails and the cases widen.
import { readdirSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces";
import { headOf } from "../src/faces/head";
import { LAUGH_MIX_BY_MAN } from "../src/faces/live";
import { readPerformance } from "../src/faces/performance";
import type { FaceWorld } from "../src/faces/types";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";

type Set = "film" | "rough";
const SEED = 1987;
const TICK = 4482;
/** world.men.Donnie as the page holds it at that still (window.vrPoker.state() after still("room.v1", 33)). */
const DONNIE_AT_THE_STILL = {"action":"idle","variant":0,"actionSince":4392,"busyUntil":null,"lookAt":"cards","lineId":null,"lineSince":3520,"temper":0,"tells":[],"args":[],"actionUntil":4408,"from":[0.497,0.865,0,0.5496,0.79,-0.1711,0,0,0,0,0,0],"carried":[],"cut":false,"cutOf":null,"lineAtStart":"D4.05","lineSinceAtStart":3520,"before":{"action":"look at his cards","variant":0,"since":4292,"line":"D4.05","lineSince":3520},"befores":[{"action":"look at his cards","variant":0,"since":4292,"line":"D4.05","lineSince":3520}],"idlePick":81102,"cards":"held","lineUntil":3663,"lookPoint":[0.497,0.865,0],"lookFromPoint":[0.34766400000000003,0.7824,-0.126104],"lookFromEyes":[0.398,0.8,-0.143],"lookFromShoulders":[0.2655925925925926,0.7537037037037037,-0.09855555555555555],"lookFromStand":[0.398,0.8,-0.143],"tellSince":{},"tellUntil":{},"lookSince":4416,"lookUntil":4560,"lookVariant":0,"lastVariant":{"ante":2,"play with his chain":0,"look at his cards":0},"nextBusinessAt":4795,"playerAt":[0,1.2,0.9,-0.18,0.7758,0.42,0.18,0.7758,0.42],"playerMovedAt":null,"inbox":[],"queue":[],"awaits":[],"startledAt":null,"lastLineId":"D4.05","head":[0.8384,1.287,-0.0003],"mouth":[0.7261,1.1263,-0.0002],"handL":[0.497,0.865,0],"handR":[0.5496,0.79,-0.1711]};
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

/** His body and head joined and seated once; the count at a mouth (every shape it does not name is 0) with his head
 *  as the frame stands it (down null) or `down` degrees below level. At each px of the cut, what stands nearest the
 *  eye: 0 nothing of his, 1 his head's file, 2 his body's file; and whether any triangle of his head's file, drawn
 *  or not, lies on the px's line of sight. */
const standing = async (set: Set): Promise<((mouth: Record<string, number>, down: number | null) => { kind: Uint8Array; headOnTheRay: Uint8Array; headDownDeg: number }) & { head: THREE.Mesh | null }> => {
  const [body, headFile] = await Promise.all([parseGlb(`public/assets/men/donnie-body.${set}.glb`), parseGlb(`public/assets/men/donnie-head.${set}.glb`)]);
  const head = headOf("Donnie", set, headFile.scene);
  const m = joinDonnie({ config, body: body.scene, animations: body.animations, head });
  seatDonnie(m, config);
  const world = emptyWorld(config, SEED);
  world.tick = TICK;
  (world.men as unknown as Record<string, unknown>).Donnie = JSON.parse(JSON.stringify(DONNIE_AT_THE_STILL));
  const face = m.drawAt(world, TICK).face;
  const downNow = (): number => {
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(m.body.mount.getWorldQuaternion(new THREE.Quaternion()));
    return (Math.asin(-fwd.y) * 180) / Math.PI;
  };
  let headMesh: THREE.Mesh | null = null;
  m.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.name === "head") headMesh = mesh;
  });
  const count = (mouth: Record<string, number>, down: number | null): { kind: Uint8Array; headOnTheRay: Uint8Array; headDownDeg: number } => {
  const shapes: Record<string, number> = {};
  for (const k of Object.keys(face.shapes)) shapes[k] = mouth[k] ?? 0;
  let pitch = face.head.pitch;
  m.drawAt(world, TICK, { face: { ...face, shapes, head: { ...face.head, pitch } } });
  m.root.updateMatrixWorld(true);
  if (down !== null) {
    for (let k = 0; k < 6; k++) {
      pitch += ((down - downNow()) * Math.PI) / 180;
      m.drawAt(world, TICK, { face: { ...face, shapes, head: { ...face.head, pitch } } });
      m.root.updateMatrixWorld(true);
    }
  }
  const headDownDeg = downNow();

  const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 50);
  camera.position.set(PLACE[0], PLACE[1], PLACE[2]);
  camera.lookAt(AIM[0], AIM[1], AIM[2]);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();

  const kind = new Uint8Array(CUT.w * CUT.h);
  const headOnTheRay = new Uint8Array(CUT.w * CUT.h);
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
      const notDrawn = (material.side === THREE.FrontSide && area > 0) || (material.side === THREE.BackSide && area < 0);
      if (notDrawn && !underHead) continue;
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
          if (underHead) headOnTheRay[i] = 1;
          if (notDrawn) continue;
          if (z < depth[i]!) {
            depth[i] = z;
            kind[i] = underHead ? 1 : 2;
          }
        }
      }
    }
  });
  return { kind, headOnTheRay, headDownDeg };
  };
  return Object.assign(count, { head: headMesh as THREE.Mesh | null });
};

/** The px of the body that no px of the body joins to the cut's edge, where a triangle of his head lies on the px's
 *  line of sight (B2557 (3): without one the px is his outline). `outline` is the count of those left out. */
const bodySeenThroughTheHead = (kind: Uint8Array, headOnTheRay: Uint8Array): { px: number; outline: number } => {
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
  let px = 0;
  let outline = 0;
  for (let i = 0; i < kind.length; i++) if (kind[i] === 2 && !seen[i]) {
    if (headOnTheRay[i]) px++;
    else outline++;
  }
  return { px, outline };
};

type Mouth = { name: string; mouth: Record<string, number>; chinDropMm: number };
/** The mouths the game draws: see the head of this file. Each with where it was read and its chin drop (mm). Beside
 *  them, for the guard: how many files and frames were read, the farthest chin drop of any frame (every frame, not
 *  only the distinct mouths), and the farthest of his laugh's ticks. */
const theGamesMouths = (head: THREE.Mesh): Mouth[] & { files: number; frames: number; farthestFrameMm: number; farthestFrameAt: string; farthestLaughMm: number; farthestLaughAt: string } => {
  const pos = head.geometry.attributes.position!;
  const dict = head.morphTargetDictionary ?? {};
  const steps = head.geometry.morphAttributes.position ?? [];
  const jaw = steps[dict.jawOpen ?? -1];
  if (!jaw) throw new Error("his head's file has no jawOpen");
  let chin = -1;
  let most = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(pos.getX(i)) >= 0.015 || pos.getZ(i) <= 0.03) continue;
    const drop = -jaw.getY(i);
    if (drop > most) { most = drop; chin = i; }
  }
  const dropOf = (mouth: Record<string, number>): number => {
    let y = 0;
    for (const [k, v] of Object.entries(mouth)) {
      const at = steps[dict[k] ?? -1];
      if (at) y += at.getY(chin) * v;
    }
    return -y * 1000;
  };
  const world = {
    seed: SEED,
    talk: { speaking: [] },
    men: {
      Sal: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0 },
      Vince: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0 },
      Donnie: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0, lineId: "TEST", lineSince: 600 },
    },
  } as unknown as FaceWorld;
  const seen = new Map<string, Mouth>();
  let files = 0;
  let frames = 0;
  let farthestFrameMm = -Infinity;
  let farthestFrameAt = "none";
  for (const f of readdirSync("public/faces").filter((x) => x.endsWith(".json") && x !== "index.json").sort()) {
    const perf = readPerformance(JSON.parse(readFileSync(`public/faces/${f}`, "utf8")), () => {});
    if (!perf || perf.man !== "Donnie") continue;
    files++;
    const w = { ...world, men: { ...world.men, Donnie: { ...world.men.Donnie, lineId: perf.id, lineSince: 600 } } } as unknown as FaceWorld;
    for (let i = 0; i < perf.frames; i++) {
      const face = faceAt({ man: "Donnie", world: w, tick: 600 + Math.round((i / perf.hz) * config.clock.tickHz), config, performance: perf, stepped: false });
      const mouth: Record<string, number> = {};
      for (const [k, v] of Object.entries(face.shapes)) if (/^(jaw|viseme_|mouth)/.test(k) && Math.abs(v) > 0.005) mouth[k] = Math.round(v * 1000) / 1000;
      const key = JSON.stringify(Object.keys(mouth).sort().map((k) => [k, mouth[k]]));
      if (!seen.has(key)) seen.set(key, { name: `${f} frame ${i}`, mouth, chinDropMm: dropOf(mouth) });
      // the guard's own reading: the frame's shapes as faceAt gives them, unrounded and with none left out
      frames++;
      const mm = dropOf(face.shapes as Record<string, number>);
      if (mm > farthestFrameMm) { farthestFrameMm = mm; farthestFrameAt = `${f} frame ${i}`; }
    }
  }
  const all = [...seen.values()];
  const kept = new Set<Mouth>();
  for (const m of [...all].sort((a, b) => b.chinDropMm - a.chinDropMm).slice(0, 24)) kept.add(m);
  for (const m of [...all].sort((a, b) => (b.mouth.jawOpen ?? 0) - (a.mouth.jawOpen ?? 0))) {
    if (kept.size >= 36) break;
    kept.add(m);
  }
  const laugh: Record<string, number> = {};
  const mix = LAUGH_MIX_BY_MAN.Donnie;
  for (const [k, v] of Object.entries(mix.hold)) laugh[k] = (laugh[k] ?? 0) + (v ?? 0);
  for (const [k, v] of Object.entries(mix.pulse)) laugh[k] = Math.min(1, (laugh[k] ?? 0) + (v ?? 0));
  // every tick of his laugh lays hold x a and pulse x b on his face, a and b from 0 to 1 (src/faces/live.ts); the
  // chin's drop is a straight sum of the shapes, so its farthest is at one of the four corners, summed with no cap
  let farthestLaughMm = -Infinity;
  let farthestLaughAt = "none";
  for (const a of [0, 1]) for (const b of [0, 1]) {
    const at: Record<string, number> = {};
    for (const [k, v] of Object.entries(mix.hold)) at[k] = (at[k] ?? 0) + a * (v ?? 0);
    for (const [k, v] of Object.entries(mix.pulse)) at[k] = (at[k] ?? 0) + b * (v ?? 0);
    const mm = dropOf(at);
    if (mm > farthestLaughMm) { farthestLaughMm = mm; farthestLaughAt = `the tick of hold ${a} and pulse ${b}`; }
  }
  // the laugh's peak as the lead's B2307 (4) / B2312 (5b) will make it (jawOpen 0.60 with mouthUpperUp 0.25, where
  // the faces' tip ed73ee2a4 holds 0.50 and 0): counted before it lands, so that the mouth's piece is fitted to it
  const laughToCome: Record<string, number> = { ...laugh, jawOpen: Math.max(laugh.jawOpen ?? 0, 0.6), mouthUpperUpLeft: Math.max(laugh.mouthUpperUpLeft ?? 0, 0.25), mouthUpperUpRight: Math.max(laugh.mouthUpperUpRight ?? 0, 0.25) };
  return Object.assign(
    [...kept, { name: "the laugh's peak", mouth: laugh, chinDropMm: dropOf(laugh) }, { name: "the laugh's peak at jawOpen 0.60 with mouthUpperUp 0.25 (B2307 (4))", mouth: laughToCome, chinDropMm: dropOf(laughToCome) }],
    { files, frames, farthestFrameMm, farthestFrameAt, farthestLaughMm, farthestLaughAt },
  );
};

describe("Donnie's neck is not seen in his open mouth from the seat, at the mouths the game draws", () => {
  for (const set of ["rough", "film"] as const) {
    it(`${set}: the guard (B2312 (2)): no frame of his spoken files and no tick of his laugh drops his chin farther than the widest case counted`, async () => {
      const count = await standing(set);
      expect(count.head).not.toBeNull();
      const mouths = theGamesMouths(count.head!);
      const widestCaseMm = Math.max(...mouths.map((m) => m.chinDropMm));
      // B2334 (2): the largest chin drop on this tier and where it comes from, so that a moved mix shows in the log
      console.log(`Donnie ${set}: largest chin drop of a spoken frame ${mouths.farthestFrameMm.toFixed(2)} mm at ${mouths.farthestFrameAt} (of ${mouths.files} files, ${mouths.frames} frames); of his laugh ${mouths.farthestLaughMm.toFixed(2)} mm at ${mouths.farthestLaughAt}; the widest case counted ${widestCaseMm.toFixed(2)} mm (${mouths.find((m) => m.chinDropMm === widestCaseMm)?.name})`);
      // the reading is not of an empty folder
      expect(mouths.files).toBeGreaterThan(100);
      expect(mouths.frames).toBeGreaterThan(10_000);
      expect(mouths.farthestFrameMm, `a spoken frame drops his chin ${mouths.farthestFrameMm.toFixed(2)} mm, the widest case ${widestCaseMm.toFixed(2)} mm`).toBeLessThanOrEqual(widestCaseMm + 0.05);
      expect(mouths.farthestLaughMm, `a tick of his laugh drops his chin ${mouths.farthestLaughMm.toFixed(2)} mm, the widest case ${widestCaseMm.toFixed(2)} mm`).toBeLessThanOrEqual(widestCaseMm + 0.05);
    }, 120_000);
    for (const down of [null, 30] as const) {
      it(`${set}: at his 36 widest spoken mouths, his laugh's peak and the peak of B2307 (4), his head ${down === null ? "down on his cards as the frame stands it" : "30 degrees down, the steepest the game holds"}, 0 px of his body stand inside the opening`, async () => {
        const count = await standing(set);
        expect(count.head).not.toBeNull();
        const mouths = theGamesMouths(count.head!);
        expect(mouths.length).toBe(38);
        // the widest of them opens him: the chin drops more than 20 mm at the most
        expect(Math.max(...mouths.map((m) => m.chinDropMm))).toBeGreaterThan(20);
        const over: string[] = [];
        const atTheOutline: string[] = [];
        let first = true;
        for (const m of mouths) {
          const { kind, headOnTheRay, headDownDeg } = count(m.mouth, down);
          if (first) {
            // the cut holds his head and his body: the count is not of an empty picture
            expect(kind.filter((k) => k === 1).length).toBeGreaterThan(5000);
            expect(kind.filter((k) => k === 2).length).toBeGreaterThan(5000);
            first = false;
          }
          if (down === null) expect(headDownDeg).toBeGreaterThan(20);
          else expect(Math.abs(headDownDeg - down)).toBeLessThan(0.05);
          const { px, outline } = bodySeenThroughTheHead(kind, headOnTheRay);
          if (outline > 0) atTheOutline.push(`${outline} px at ${m.name}`);
          if (px > 0) over.push(`${px} px at ${m.name} (chin ${m.chinDropMm.toFixed(1)} mm, jawOpen ${(m.mouth.jawOpen ?? 0).toFixed(3)})`);
        }
        console.log(`Donnie ${set}, his head ${down === null ? "as the frame stands it" : `${down} degrees down`}: px of his body apart from the rest of it with no triangle of his head on their line of sight, his outline, not counted (B2557 (3)): ${atTheOutline.length ? atTheOutline.join("; ") : "none"}`);
        expect(over, over.join("; ")).toEqual([]);
      }, 120_000);
    }
  }
});
