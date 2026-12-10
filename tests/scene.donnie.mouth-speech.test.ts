// DONNIE'S TEETH AT HIS OPEN SPEECH MOUTHS, BY PARTS (B2891 (i), B2918 (5), B2929 (4), lead, Dec 7, 2026).
//
// Both readers of the sheet s56 name first: at the widest speech shape (viseme_aa 1 with jawOpen 0.749) rough shows
// no teeth at all and film no upper teeth over a full lower row. The lead's rulings: "an upper row at the widest speech
// shape at least 3 px tall close and seen from the seat" (B2891); "the lower row behind your own hollow's wall on
// 1,574 px is yours. A row first, seen failing (lower teeth px drawn at the widest speech shape from the seat: 4 now),
// then the wall moved behind the row" (B2918 (5)); "by parts, from the seat's four eyes and close; you find the bar by
// measure and say how" (B2929 (4)).
//
// THE READING. Counted in Node with three.js and no drawing, as tests/scene.donnie.mouth-rows.test.ts counts: body and
// head joined by the game's own joiner and posed by the game's own drawAt while he sits idle and looks at the seat's
// eye; every shape of his face named jaw..., viseme_..., mouth... or cheek... is set to the mouth's and to nothing else.
// The eye is the seat's 0, 1.25, 0.898 of the sheets' stills, aimed at the middle of his upper row, 1600 x 900. THE
// SEAT'S FOUR EYES, as pipeline/mouth/fit/sal.json's lonePxNote names them for the first mouth's builder ("from the
// seat, 2 cm to his left, 2 cm to his right, 2 cm higher"): the seat's eye, 2 cm to each side of it across the line to
// his mouth and level, and 2 cm above it. Close is 26.3 degrees; the seat's own is 70 degrees.
// At each px two things are read: the part nearest the eye (0 skin and hair, 1 upper teeth, 2 lower teeth, 3 tongue,
// 4 gums, 5 the hollow, 9 his body), and the part nearest the eye with the hollow's triangles left out.
//
// THE BAR BY MEASURE (said as B2929 (4) asks). "Behind the hollow's wall" is a px whose nearest part is the hollow and
// whose nearest part with the hollow left out is a tooth of either row: the hollow closes the mouth BEHIND the teeth, so
// no px of it has a tooth behind it where the piece stands as built. The bar is that count's own zero, and it is read
// on the same files at the laugh's peak beside it (printed; MEASURED 0 px on ca0c64e49, both tiers, the five views), so
// the zero is a number this piece already holds at another mouth and not one picked. The lead's 3 px is his own bar.
//
// THE SHAPE IS NOT THE GAME'S (tests/scene.donnie.mouth-neck.test.ts, B2266 (5) and B2312 (2)): viseme_aa 1 with
// jawOpen 0.749 drops his chin about 61 mm, and no frame of his spoken files and no tick of his laugh drops it farther
// than 29.7 mm. So the same two readings are made at the mouths the game does draw: every frame of every spoken file of
// his in public/faces taken through faceAt, and of the distinct mouths the 6 of most chin drop and the 6 of most
// jawOpen (as the neck's row picks its 36), from the seat's eye, close.
//
// B2983 (3), lead, 5:27 PM MT: "No bar reads the upper teeth at an open speech mouth, so one is owed, and I do not set
// it by guess. First the reading row, with no bar: at each of the six open speech mouths it prints the upper row's px
// in view and their height, before bab8e9dfc's across knob and now, rough and film." The last row below is that
// reading. BEFORE is the head pair of ca0c64e49, the last commit before the knob `upperRow.rootsByTier.<tier>.across`
// (88881a5ba), read out of git into a file of /tmp; NOW is the pair in public/assets/men. The mouths are picked once,
// on the head as it stands now, and the same mouths are set on both heads: the six of most jawOpen ("the six open
// speech mouths") and, beside them, the six of most chin drop. Two views: the seat's eye close and the seat's eye at
// 70 degrees. It holds no bar: it fails only where a reading cannot be made (the commit not in the clone).
//
// B3002 (3), lead, 5:55 PM MT: "The holding row at 70 degrees (12 of 12 mouths read 0 + 0 from the seat): yes, as a
// holding row with its bar at what it reads now. Its title says it holds; it does not say the look is met." The row
// before the reading: the same count at the same 12 mouths from the seat's eye at 70 degrees, the seat's own angle.
// MEASURED on bab8e9dfc (a scratch print, 5:16 PM MT): 0 + 0 at 12 of 12 on both tiers, where the close row reads
// film's 2 px of lower teeth at G3.19.json frame 67. The close row stays as it is, red on film; no bar is moved.
//
// B2941 (1), lead, 4:12 PM MT: "The bar binds at the game's own mouths: the laugh's peak and the 12 most open mouths of
// his spoken files. The s56 shape (viseme_aa 1 with jawOpen 0.749, a chin drop the game does not reach) is no bar from
// now: its rows stay as printed numbers with the reason in the header, not red." So the first two rows below, written
// red at that shape on efb15ff21 (rough: 1,539 to 1,578 px of teeth behind the wall close, the upper row 0 px; film: the
// upper row 0 px, 1 to 3 px behind the wall), now print that shape's numbers and hold their bar at the laugh's peak
// alone; "the wall's mend at that shape is dropped". B2941 (2): at the game's mouths no bar stands on the upper row
// until the readers answer a sheet of them.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
const BASE = 1200;
const TICK = BASE + 60;
const SEAT_EYE = [0, 1.25, 0.898] as const;
const W = 1600;
const H = 900;
const WIDEST_SPEECH: Record<string, number> = { viseme_aa: 1, jawOpen: 0.749 };
// the last commit of agent/mouth-inside before the knob upperRow.rootsByTier.<tier>.across (88881a5ba); B2983 (3)
const BEFORE_THE_ACROSS_KNOB = "ca0c64e4996b0a40e634a3adb1f237aecf330b75";
// one settled frame of the game with Donnie seated (the rows' file's own)
const DONNIE_AT_THE_STILL = {"action":"idle","variant":0,"actionSince":4392,"busyUntil":null,"lookAt":"cards","lineId":null,"lineSince":3520,"temper":0,"tells":[],"args":[],"actionUntil":4408,"from":[0.497,0.865,0,0.5496,0.79,-0.1711,0,0,0,0,0,0],"carried":[],"cut":false,"cutOf":null,"lineAtStart":"D4.05","lineSinceAtStart":3520,"before":{"action":"look at his cards","variant":0,"since":4292,"line":"D4.05","lineSince":3520},"befores":[{"action":"look at his cards","variant":0,"since":4292,"line":"D4.05","lineSince":3520}],"idlePick":81102,"cards":"held","lineUntil":3663,"lookPoint":[0.497,0.865,0],"lookFromPoint":[0.34766400000000003,0.7824,-0.126104],"lookFromEyes":[0.398,0.8,-0.143],"lookFromShoulders":[0.2655925925925926,0.7537037037037037,-0.09855555555555555],"lookFromStand":[0.398,0.8,-0.143],"tellSince":{},"tellUntil":{},"lookSince":4416,"lookUntil":4560,"lookVariant":0,"lastVariant":{"ante":2,"play with his chain":0,"look at his cards":0},"nextBusinessAt":4795,"playerAt":[0,1.2,0.9,-0.18,0.7758,0.42,0.18,0.7758,0.42],"playerMovedAt":null,"inbox":[],"queue":[],"awaits":[],"startledAt":null,"lastLineId":"D4.05","head":[0.8384,1.287,-0.0003],"mouth":[0.7261,1.1263,-0.0002],"handL":[0.497,0.865,0],"handR":[0.5496,0.79,-0.1711]};

const parseGlb = (file: string): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> => {
  const g = globalThis as unknown as Record<string, unknown>;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  return new Promise((ok, no) => {
    const b = readFileSync(file);
    new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (x) => ok({ scene: x.scene, animations: x.animations }), no);
  });
};

type View = { name: string; eye: readonly [number, number, number]; fov: number };
type Count = { upper: number; lower: number; upperTallest: number; lowerTallest: number; upperBehindHollow: number; lowerBehindHollow: number; hollow: number; tongue: number; rowAboveLipMm: number; rowAboveLipColumns: number; mmAPx: number };

/** His body and head joined and seated once; then the count at a mouth from a view. */
const standing = async (set: Set, headPath?: string): Promise<{ count: (mouth: Record<string, number>, view: View) => Count; views: View[]; head: THREE.Mesh }> => {
  const [body, headFile] = await Promise.all([parseGlb(`public/assets/men/donnie-body.${set}.glb`), parseGlb(headPath ?? `public/assets/men/donnie-head.${set}.glb`)]);
  const head = headOf("Donnie", set, headFile.scene);
  const m = joinDonnie({ config, body: body.scene, animations: body.animations, head });
  seatDonnie(m, config);
  const world = emptyWorld(config, SEED);
  world.tick = TICK;
  const man = JSON.parse(JSON.stringify(DONNIE_AT_THE_STILL)) as Record<string, unknown>;
  Object.assign(man, { lineId: null, lastLineId: null, lineSince: 0, lineUntil: 0, temper: 0, tells: [], action: "idle", variant: 0, actionSince: BASE, actionUntil: BASE + 240, lookAt: "You", lookPoint: SEAT_EYE, lookFromPoint: SEAT_EYE, lookFromEyes: SEAT_EYE, lookFromShoulders: SEAT_EYE, lookFromStand: SEAT_EYE, lookSince: BASE - 120 });
  (world.men as unknown as Record<string, unknown>).Donnie = man;
  const face = m.drawAt(world, TICK).face;
  let headMesh: THREE.Mesh | null = null;
  m.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.name === "head") headMesh = mesh;
  });
  if (!headMesh) throw new Error(`his head's file (${set}) holds no draw named head`);
  const v = new THREE.Vector3();
  const pose = (mouth: Record<string, number>): void => {
    const shapes: Record<string, number> = {};
    for (const k of Object.keys(face.shapes)) shapes[k] = /^(jaw|viseme_|mouth|cheek)/.test(k) ? (mouth[k] ?? 0) : (face.shapes as Record<string, number>)[k]!;
    m.drawAt(world, TICK, { face: { ...face, shapes } });
    m.root.updateMatrixWorld(true);
  };
  /** the middle of his upper row as it stands in the room at this mouth */
  const aimNow = (): THREE.Vector3 => {
    const aim = new THREE.Vector3();
    let n1 = 0;
    m.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const own = mesh.name === "teeth_upper";
      const p = mesh.name === "head" ? mesh.geometry.attributes._part : undefined;
      if (!p && !own) return;
      for (let i = 0; i < mesh.geometry.attributes.position!.count; i++) {
        if (!own && Math.round(p!.getX(i)) !== 1) continue;
        mesh.getVertexPosition(i, v);
        aim.add(v.applyMatrix4(mesh.matrixWorld));
        n1++;
      }
    });
    if (!n1) throw new Error(`his head's file (${set}) holds no upper teeth: neither points marked 1 in the head's _PART nor a draw named teeth_upper`);
    return aim.multiplyScalar(1 / n1);
  };
  // the seat's four eyes, laid out once on the line to his mouth at rest
  pose({});
  const rest = aimNow();
  const across = new THREE.Vector3(rest.z - SEAT_EYE[2], 0, -(rest.x - SEAT_EYE[0])).normalize().multiplyScalar(0.02);
  const views: View[] = [
    { name: "the seat's eye, close (26.3 degrees)", eye: SEAT_EYE, fov: 26.3 },
    { name: "2 cm to one side, close", eye: [SEAT_EYE[0] + across.x, SEAT_EYE[1], SEAT_EYE[2] + across.z], fov: 26.3 },
    { name: "2 cm to the other side, close", eye: [SEAT_EYE[0] - across.x, SEAT_EYE[1], SEAT_EYE[2] - across.z], fov: 26.3 },
    { name: "2 cm higher, close", eye: [SEAT_EYE[0], SEAT_EYE[1] + 0.02, SEAT_EYE[2]], fov: 26.3 },
    { name: "the seat's eye at 70 degrees", eye: SEAT_EYE, fov: 70 },
  ];

  const count = (mouth: Record<string, number>, view: View): Count => {
    pose(mouth);
    const camera = new THREE.PerspectiveCamera(view.fov, W / H, 0.05, 50);
    camera.position.set(view.eye[0], view.eye[1], view.eye[2]);
    const aim = aimNow();
    camera.lookAt(aim);
    const mmAPx = (2 * camera.position.distanceTo(aim) * Math.tan((view.fov * Math.PI) / 360) * 1000) / H;
    // the upper row's own lower edge in each column, seen or hidden (the lowest px any of its triangles covers)
    const rowFoot = new Int32Array(W).fill(-1);
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    const part = new Uint8Array(W * H).fill(255);
    const depth = new Float32Array(W * H).fill(Infinity);
    const partNoHollow = new Uint8Array(W * H).fill(255);
    const depthNoHollow = new Float32Array(W * H).fill(Infinity);
    m.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.visible || !mesh.geometry.attributes.position) return;
      let underHead = false;
      for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (p === m.body.mount) underHead = true;
      const marks = mesh.name === "head" ? mesh.geometry.attributes._part : undefined;
      const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
      const n = mesh.geometry.attributes.position.count;
      const sx = new Float64Array(n);
      const sy = new Float64Array(n);
      const sz = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        mesh.getVertexPosition(i, v);
        v.applyMatrix4(mesh.matrixWorld).project(camera);
        sx[i] = ((v.x + 1) / 2) * W;
        sy[i] = ((1 - v.y) / 2) * H;
        sz[i] = v.z;
      }
      const index = mesh.geometry.index;
      const tris = index ? index.count : n;
      const at = (k: number): number => (index ? index.getX(k) : k);
      // a head file may hold its teeth as draws of their own, named teeth_upper and teeth_lower (B2348 (5)), in place of marks
      const named = mesh.name === "teeth_upper" ? 1 : mesh.name === "teeth_lower" ? 2 : mesh.name === "tongue" ? 3 : mesh.name === "gums" ? 4 : -1;
      const partOf = (i: number): number => {
        if (named >= 0) return named;
        const p = marks ? Math.round(marks.getX(i)) : 0;
        return p === 6 ? 0 : p;
      };
      for (let t = 0; t < tris; t += 3) {
        const a = at(t), b = at(t + 1), c = at(t + 2);
        if (sz[a]! > 1 || sz[b]! > 1 || sz[c]! > 1 || sz[a]! < -1 || sz[b]! < -1 || sz[c]! < -1) continue;
        const ax = sx[a]!, ay = sy[a]!, bx = sx[b]!, by = sy[b]!, cx = sx[c]!, cy = sy[c]!;
        const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); // px, y down: a front face is negative
        if (area === 0) continue;
        if (material.side === THREE.FrontSide && area > 0) continue;
        if (material.side === THREE.BackSide && area < 0) continue;
        const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
        const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
        const what = underHead ? Math.min(partOf(a), partOf(b), partOf(c)) : 9;
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5, py = y + 0.5;
            const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
            const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
            const w2 = 1 - w0 - w1;
            if (w0 < 0 || w1 < 0 || w2 < 0) continue;
            const z = w0 * sz[a]! + w1 * sz[b]! + w2 * sz[c]!;
            const i = y * W + x;
            if (what === 1 && y > rowFoot[x]!) rowFoot[x] = y;
            if (z < depth[i]!) {
              depth[i] = z;
              part[i] = what;
            }
            if (what !== 5 && z < depthNoHollow[i]!) {
              depthNoHollow[i] = z;
              partNoHollow[i] = what;
            }
          }
        }
      }
    });
    const out: Count = { upper: 0, lower: 0, upperTallest: 0, lowerTallest: 0, upperBehindHollow: 0, lowerBehindHollow: 0, hollow: 0, tongue: 0, rowAboveLipMm: NaN, rowAboveLipColumns: 0, mmAPx };
    const up = new Int32Array(W);
    const low = new Int32Array(W);
    for (let i = 0; i < W * H; i++) {
      const p = part[i]!;
      if (p === 1) { out.upper++; up[i % W]!++; }
      else if (p === 2) { out.lower++; low[i % W]!++; }
      else if (p === 3) out.tongue++;
      else if (p === 5) {
        out.hollow++;
        if (partNoHollow[i] === 1) out.upperBehindHollow++;
        else if (partNoHollow[i] === 2) out.lowerBehindHollow++;
      }
    }
    for (let x = 0; x < W; x++) {
      out.upperTallest = Math.max(out.upperTallest, up[x]!);
      out.lowerTallest = Math.max(out.lowerTallest, low[x]!);
    }
    // B2918 (5): how far the upper row's lower edge stands above the upper lip's lower edge, as the eye sees them: in each
    // column of the middle half of the row's own columns, the opening's top (the first px from above whose nearest part is
    // the mouth's piece) less the px under the row's own foot; mm by the picture's mm a px at his mouth. Under 0: the
    // row's foot hangs below the lip's edge and is seen.
    let first = -1, last = -1;
    for (let x = 0; x < W; x++) {
      if (rowFoot[x]! < 0) continue;
      if (first < 0) first = x;
      last = x;
    }
    const gaps: number[] = [];
    for (let x = Math.ceil(first + (last - first) / 4); first >= 0 && x <= Math.floor(last - (last - first) / 4); x++) {
      if (rowFoot[x]! < 0) continue;
      let top = -1;
      for (let y = 0; y < H; y++) {
        const p = part[y * W + x]!;
        if (p >= 1 && p <= 5) { top = y; break; }
      }
      if (top < 0) continue;
      gaps.push((top - (rowFoot[x]! + 1)) * mmAPx);
    }
    gaps.sort((p, q) => p - q);
    out.rowAboveLipColumns = gaps.length;
    if (gaps.length) out.rowAboveLipMm = gaps.length % 2 ? gaps[(gaps.length - 1) / 2]! : (gaps[gaps.length / 2 - 1]! + gaps[gaps.length / 2]!) / 2;
    return out;
  };
  return { count, views, head: headMesh as THREE.Mesh };
};

type Mouth = { name: string; mouth: Record<string, number>; chinDropMm: number };
/** The open mouths the game draws when he speaks: of the distinct mouths of every frame of his spoken files, taken through faceAt, the 6 of most chin drop and the 6 of most jawOpen (the picking of tests/scene.donnie.mouth-neck.test.ts, fewer kept). */
const theGamesOpenMouths = (head: THREE.Mesh): Mouth[] => {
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
  for (const f of readdirSync("public/faces").filter((x) => x.endsWith(".json") && x !== "index.json").sort()) {
    const perf = readPerformance(JSON.parse(readFileSync(`public/faces/${f}`, "utf8")), () => {});
    if (!perf || perf.man !== "Donnie") continue;
    const w = { ...world, men: { ...world.men, Donnie: { ...world.men.Donnie, lineId: perf.id, lineSince: 600 } } } as unknown as FaceWorld;
    for (let i = 0; i < perf.frames; i++) {
      const face = faceAt({ man: "Donnie", world: w, tick: 600 + Math.round((i / perf.hz) * config.clock.tickHz), config, performance: perf, stepped: false });
      const mouth: Record<string, number> = {};
      for (const [k, v] of Object.entries(face.shapes)) if (/^(jaw|viseme_|mouth)/.test(k) && Math.abs(v) > 0.005) mouth[k] = Math.round(v * 1000) / 1000;
      const key = JSON.stringify(Object.keys(mouth).sort().map((k) => [k, mouth[k]]));
      if (!seen.has(key)) seen.set(key, { name: `${f} frame ${i}`, mouth, chinDropMm: dropOf(mouth) });
    }
  }
  const all = [...seen.values()];
  const kept = new Set<Mouth>();
  for (const m of [...all].sort((a, b) => b.chinDropMm - a.chinDropMm).slice(0, 6)) kept.add(m);
  for (const m of [...all].sort((a, b) => (b.mouth.jawOpen ?? 0) - (a.mouth.jawOpen ?? 0))) {
    if (kept.size >= 12) break;
    kept.add(m);
  }
  return [...kept];
};

const laughPeak = (): Record<string, number> => {
  const out: Record<string, number> = {};
  const mix = LAUGH_MIX_BY_MAN.Donnie;
  for (const [k, v] of Object.entries(mix.hold)) out[k] = (out[k] ?? 0) + (v ?? 0);
  for (const [k, v] of Object.entries(mix.pulse)) out[k] = Math.min(1, (out[k] ?? 0) + (v ?? 0));
  return out;
};
const told = (c: Count): string => `upper row ${c.upper} px (tallest column ${c.upperTallest}), lower row ${c.lower} px (tallest ${c.lowerTallest}), hollow ${c.hollow} px, tongue ${c.tongue} px; behind the hollow's wall: upper ${c.upperBehindHollow} px, lower ${c.lowerBehindHollow} px`;

describe("Donnie's teeth at his open speech mouths, by parts, from the seat", () => {
  for (const set of ["rough", "film"] as const) {
    it(`${set}: at his laugh's peak, from the seat's four eyes close and from the seat at 70 degrees, 0 px of a tooth stand behind the hollow's wall; the s56 shape (viseme_aa 1, jawOpen 0.749) is printed beside and holds no bar (B2941 (1))`, async () => {
      const { count, views } = await standing(set);
      const behind: Record<string, number> = {};
      const behindAtTheS56Shape: Record<string, number> = {};
      for (const view of views) {
        const laugh = count(laughPeak(), view);
        const c = count(WIDEST_SPEECH, view);
        console.log(`Donnie ${set}, the widest speech shape, ${view.name}: ${told(c)}. Beside it, the laugh's peak in the same view: ${told(laugh)}`);
        behind[view.name] = laugh.upperBehindHollow + laugh.lowerBehindHollow;
        behindAtTheS56Shape[view.name] = c.upperBehindHollow + c.lowerBehindHollow;
      }
      console.log(`Donnie ${set}, px of his teeth behind the hollow's wall by view: at the laugh's peak (the bar, 0) ${JSON.stringify(behind)}; at the s56 shape (no bar, B2941 (1)) ${JSON.stringify(behindAtTheS56Shape)}`);
      expect(behind, "px of his teeth behind the hollow's wall at his laugh's peak, by view").toEqual(Object.fromEntries(views.map((view) => [view.name, 0])));
    }, 60_000);
    it(`${set}: the s56 shape's upper row is printed by view (its tallest column, its lower edge above the lip's in mm) and holds no bar (B2941 (1)); the views are all read`, async () => {
      const { count, views } = await standing(set);
      const tallest: Record<string, number> = {};
      const above: Record<string, string> = {};
      for (const view of views) {
        const c = count(WIDEST_SPEECH, view);
        tallest[view.name] = c.upperTallest;
        above[view.name] = `${c.rowAboveLipMm.toFixed(2)} mm (${c.rowAboveLipColumns} columns, ${c.mmAPx.toFixed(3)} mm a px)`;
      }
      const atLaugh = count(laughPeak(), views[0]!);
      console.log(`Donnie ${set}, the widest speech shape, his upper row's tallest column by view (px): ${JSON.stringify(tallest)}; his upper row's lower edge above his upper lip's lower edge, the median of the row's middle half (B2918 (5); under 0 the row hangs below the lip): ${JSON.stringify(above)}; at the laugh's peak from the seat's eye close ${atLaugh.rowAboveLipMm.toFixed(2)} mm`);
      expect(Object.keys(tallest).length, "every view is read").toBe(views.length);
    }, 60_000);
    it(`${set}: at the 12 most open mouths of his spoken files, from the seat's eye close, 0 px of a tooth stand behind the hollow's wall`, async () => {
      const { count, views, head } = await standing(set);
      const mouths = theGamesOpenMouths(head);
      const behind: Record<string, number> = {};
      for (const mouth of mouths) {
        const c = count(mouth.mouth, views[0]!);
        console.log(`Donnie ${set}, ${mouth.name} (chin drop ${mouth.chinDropMm.toFixed(1)} mm, jawOpen ${mouth.mouth.jawOpen ?? 0}, viseme_aa ${mouth.mouth.viseme_aa ?? 0}), ${views[0]!.name}: ${told(c)}; the upper row's lower edge ${c.rowAboveLipMm.toFixed(2)} mm above the lip's`);
        behind[mouth.name] = c.upperBehindHollow + c.lowerBehindHollow;
      }
      expect(mouths.length).toBe(12);
      expect(behind, "px of his teeth behind the hollow's wall, by mouth").toEqual(Object.fromEntries(mouths.map((mouth) => [mouth.name, 0])));
    }, 120_000);
    it(`${set}: a holding row (B3002 (3)): at the 12 most open mouths of his spoken files, from the seat's eye at 70 degrees, 0 px of a tooth stand behind the hollow's wall, as read on bab8e9dfc; it holds that reading and does not say the look is met`, async () => {
      const { count, views, head } = await standing(set);
      const fromTheSeat = views[views.length - 1]!;
      const mouths = theGamesOpenMouths(head);
      const behind: Record<string, string> = {};
      for (const mouth of mouths) {
        const c = count(mouth.mouth, fromTheSeat);
        behind[mouth.name] = `${c.upperBehindHollow}+${c.lowerBehindHollow}`;
      }
      console.log(`Donnie ${set}, the holding row of B3002 (3), ${fromTheSeat.name}: px of his teeth behind the hollow's wall at the 12 mouths, upper+lower: ${JSON.stringify(behind)}`);
      expect(fromTheSeat.fov).toBe(70);
      expect(mouths.length).toBe(12);
      expect(behind, "px of his teeth behind the hollow's wall from the seat at 70 degrees, upper+lower, by mouth").toEqual(Object.fromEntries(mouths.map((mouth) => [mouth.name, "0+0"])));
    }, 120_000);
    it(`${set}: the reading with no bar (B2983 (3)): at his open speech mouths the upper row's px in view and its tallest column, on the head before the across knob (${BEFORE_THE_ACROSS_KNOB.slice(0, 9)}) and on the head as it stands, close and from the seat at 70 degrees; every reading is made`, async () => {
      const dir = mkdtempSync(join(tmpdir(), "donnie-before-"));
      try {
        let before: Buffer;
        try {
          before = execFileSync("git", ["show", `${BEFORE_THE_ACROSS_KNOB}:public/assets/men/donnie-head.${set}.glb`], { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });
        } catch {
          throw new Error(`the head before the across knob is read at ${BEFORE_THE_ACROSS_KNOB}, which is not in this clone (git fetch origin ${BEFORE_THE_ACROSS_KNOB}); the reading cannot be made`);
        }
        const file = join(dir, `donnie-head.${set}.glb`);
        writeFileSync(file, before);
        const sha = (b: Buffer): string => createHash("sha256").update(b).digest("hex").slice(0, 12);
        const now = await standing(set);
        const was = await standing(set, file);
        console.log(`Donnie ${set}, the reading of B2983 (3), no bar: the head before the across knob ${sha(before)} (${BEFORE_THE_ACROSS_KNOB.slice(0, 9)}), the head as it stands ${sha(readFileSync(`public/assets/men/donnie-head.${set}.glb`))}`);
        const mouths = theGamesOpenMouths(now.head);
        const byJaw = new Set([...mouths].sort((a, b) => (b.mouth.jawOpen ?? 0) - (a.mouth.jawOpen ?? 0)).slice(0, 6));
        const seen = [now.views[0]!, now.views[now.views.length - 1]!];
        let readings = 0;
        for (const group of ["the six of most jawOpen", "the other six of the 12, of most chin drop"] as const) {
          for (const mouth of mouths) {
            if (byJaw.has(mouth) !== (group === "the six of most jawOpen")) continue;
            const parts: string[] = [];
            for (const view of seen) {
              const b = was.count(mouth.mouth, view);
              const n = now.count(mouth.mouth, view);
              readings += 2;
              parts.push(`${view.name}: the upper row before ${b.upper} px, tallest column ${b.upperTallest} px; now ${n.upper} px, tallest column ${n.upperTallest} px (the lower row before ${b.lower} px, now ${n.lower} px)`);
            }
            console.log(`Donnie ${set}, ${group}, ${mouth.name} (jawOpen ${mouth.mouth.jawOpen ?? 0}, viseme_aa ${mouth.mouth.viseme_aa ?? 0}, chin drop ${mouth.chinDropMm.toFixed(1)} mm): ${parts.join("; ")}`);
          }
        }
        expect(mouths.length).toBe(12);
        expect(readings, "every reading is made: 12 mouths, two views, two heads").toBe(48);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }, 180_000);
  }
});
