// B2257 (4), B2271 (3), B2282 (4), B2298 (3), B2344 (4): beside Sal's neck on his left (the picture's right from
// the seat), between the neck, the shirt's collar and the coat, the eye meets shirt, collar, vest, coat or the
// neck's own skin and nothing else. Read with no light and no browser (tests/scene.sal.seen.ts: what the eye
// meets first, px by px), on both tiers, from the seat's eye, aimed at his neck, near (26.3 degrees) and at the
// seat's own field of view, in four poses:
//   rest   he looks at the seat;
//   turn   his head turned to his right (the look of the laugh's end, where the page reads the right jaw's box);
//   cards  the look down at his cards (the head at its 30 degrees), the yields of collar and vest whole;
//   laugh  the laugh with the jaw open 0.55.
// In the box (the px rectangle round the cloth's points that lie, at rest, beside the neck on his left) it counts:
//   through    px where nothing of him is drawn though a triangle of his lies on the ray: the eye passes into him
//              between culled sides (a hole);
//   inside     px where the first thing met is the back of his cloth (the dark inner side of shirt, vest or tie);
//   skin       px of the body's own skin (the film body's stub at the neck, the rough body's hand colour);
//   other      px of anything else of the body (buttons, ring, pocket square);
//   neckVest   px of the head where, with the yields left at 0, the vest is seen (neck colour where the vest stood);
//   neckUnder  px of the head with shirt over them in the same column (the neck seen under a piece of shirt);
//   free       px of shirt that are not joined, px to px, to the largest piece of shirt in the box (a cream piece
//              standing free of the collar);
//   joined     (B2373 (3), at rest alone) px of such a piece whose triangle is joined IN THE MESH to the collar's
//              band and is cut off from the collar only in the picture; at rest it is counted here and held at
//              31 px near and 5 px from the seat; in the other three poses it counts as free;
//   lining     px of the inside of the coat's back (the coat behind the neck's axis, its drawn side looking back
//              at the neck): 0 at rest; printed, with no bar, in the other three poses.
// Every other count is 0. The suit is read with the sides the page draws (wearWorld: the film coat front-sided). The collar's two rows on the page (tests/scene.sal.collar.browser.test.ts: the tie's wash under
// 6 percent, the right jaw's rim under 80 px) hold the same place with the light on.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { headOf } from "../src/faces/head";
import type { Performance } from "../src/faces/types";
import { joinSal, seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, builtPaths, parseGlb } from "../src/scenes/sal/built/testing";
import { wearWorld } from "../src/scenes/sal/built/wear";
import { VIEW_FROM_SEAT } from "../src/scenes/table/layout";
import fs from "node:fs";
import { KIND, seeSal, seenMeshes, type Box, type Seen, type SeenMesh } from "./scene.sal.seen";

const W = 640, H = 480;
const NEAR_FOV = 26.3;
const TURN_LOOK: [number, number, number] = [-1.35, 1.25, 0.9];
const CARDS_LOOK: [number, number, number] = [0, 0.74, -0.30];
const LAUGH_JAW_OPEN = 0.55;
/** Beside the neck on his left, at rest, in the body file's own frame (+x his left, y up, +z his front). */
const besideNeckLeft = (x: number, y: number, z: number): boolean => x >= 0.03 && x <= 0.21 && y >= 0.99 && y <= 1.15 && z >= -0.03 && z <= 0.25;

/** B2373 (3): the bars of the line `joined` at rest, as the ruling writes them. */
const JOINED_AT_REST = { near: 31, seat: 5 };

/** The facing's mark in a body file (scripts/mend-sal-shirt-facing.mts), by mesh name. */
function facingMarks(file: string): Map<string, { triangles: [number, number] }> {
  const buf = fs.readFileSync(file);
  const json = JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString("utf8"));
  const out = new Map<string, { triangles: [number, number] }>();
  for (const m of json.meshes ?? []) if (m.extras?.shirtFacing) out.set(m.name, m.extras.shirtFacing);
  return out;
}

export interface BoxCounts { through: number; inside: number; skin: number; other: number; neckVest: number; neckUnder: number; free: number; joined: number; lining: number }
const NAMES = ["through", "inside", "skin", "other", "neckVest", "neckUnder", "free", "joined", "lining"] as const;
const noCounts = (): BoxCounts => ({ through: 0, inside: 0, skin: 0, other: 0, neckVest: 0, neckUnder: 0, free: 0, joined: 0, lining: 0 });

/** The collar's band, told from the rest of the shirt as scripts/mend-sal-shirt-facing.mts tells it. */
const BAND = { axisZ: -0.025, rhoMax: 0.17, yMin: 1.035, yMax: 1.105, behindZ: -0.1 };

/**
 * B2373 (3): which triangles of the shirt are joined IN THE MESH to the collar's band. Per mesh of the list, per
 * triangle: 1 when the triangle hangs, through points that stand in one place (to 0.01 mm), on a piece of the band.
 * The band's pieces are told with the facing's own triangles (the file's mark `shirtFacing`) left out: the pieces
 * of shirt that lie wholly in the ring round the neck and reach behind it. A sheet that only lies near the band,
 * sharing no point's place with it (the loose sheet of fc467e20), is not joined.
 */
function joinedToBand(meshes: readonly SeenMesh[], marks: ReadonlyMap<string, { triangles: [number, number] }>): Uint8Array[] {
  return meshes.map((x) => {
    const idx = x.mesh.geometry.index!;
    const pos = x.mesh.geometry.getAttribute("position");
    const nT = idx.count / 3;
    const out = new Uint8Array(nT);
    const mark = marks.get(x.mesh.name);
    const isFacing = (t: number): boolean => !!mark && t >= mark.triangles[0] && t < mark.triangles[0] + mark.triangles[1];
    const shirt: number[] = [];
    for (let t = 0; t < nT; t++) if (x.kinds[t] === KIND.shirt) shirt.push(t);
    if (shirt.length === 0) return out;
    const place = new Map<string, number>();
    const at = (i: number): number => {
      const k = `${Math.round(pos.getX(i) * 1e5)},${Math.round(pos.getY(i) * 1e5)},${Math.round(pos.getZ(i) * 1e5)}`;
      let id = place.get(k);
      if (id === undefined) { id = place.size; place.set(k, id); }
      return id;
    };
    const corner = shirt.map((t) => [at(idx.getX(t * 3)), at(idx.getX(t * 3 + 1)), at(idx.getX(t * 3 + 2))] as const);
    const pieces = (leaveOut: (t: number) => boolean): Int32Array => {
      const parent = new Int32Array(place.size);
      for (let i = 0; i < parent.length; i++) parent[i] = i;
      const find = (a: number): number => { while (parent[a] !== a) { parent[a] = parent[parent[a]!]!; a = parent[a]!; } return a; };
      shirt.forEach((t, k) => { if (leaveOut(t)) return; const c = corner[k]!; parent[find(c[1])] = find(c[0]); parent[find(c[2])] = find(c[0]); });
      return Int32Array.from(shirt, (_t, k) => find(corner[k]![0]));
    };
    // the band's pieces, the facing left out
    const bare = pieces(isFacing);
    const ring = new Map<number, { inRing: boolean; zMin: number }>();
    shirt.forEach((t, k) => {
      if (isFacing(t)) return;
      let r = ring.get(bare[k]!);
      if (!r) { r = { inRing: true, zMin: Infinity }; ring.set(bare[k]!, r); }
      for (let c = 0; c < 3; c++) {
        const i = idx.getX(t * 3 + c);
        const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
        if (Math.hypot(px, pz - BAND.axisZ) > BAND.rhoMax || py < BAND.yMin || py > BAND.yMax) r.inRing = false;
        if (pz < r.zMin) r.zMin = pz;
      }
    });
    const isBand = (k: number): boolean => { const r = ring.get(bare[k]!); return !isFacing(shirt[k]!) && !!r && r.inRing && r.zMin < BAND.behindZ; };
    // what hangs on them, the facing counted in
    const whole = pieces(() => false);
    const withBand = new Set<number>();
    shirt.forEach((_t, k) => { if (isBand(k)) withBand.add(whole[k]!); });
    shirt.forEach((t, k) => { if (withBand.has(whole[k]!)) out[t] = 1; });
    return out;
  });
}

/**
 * B2282 (4), B2373 (1): the inside of the coat's back seen past the neck. Per mesh, per triangle: 1 for a triangle
 * of the coat that lies, at rest, behind the neck's axis (z under -0.05 in the body file's frame) and whose drawn
 * side looks back at that axis (the part of its normal toward the axis over 0.3; the top of the shoulder, which
 * looks up, is not it). Met first in the box beside the neck, it is the coat's back seen through the gap between
 * the neck and the coat's front.
 */
function coatBehindNeck(meshes: readonly SeenMesh[]): Uint8Array[] {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  return meshes.map((x) => {
    const idx = x.mesh.geometry.index!;
    const pos = x.mesh.geometry.getAttribute("position");
    const out = new Uint8Array(idx.count / 3);
    for (let t = 0; t < out.length; t++) {
      if (x.kinds[t] !== KIND.coat) continue;
      a.fromBufferAttribute(pos, idx.getX(t * 3)); b.fromBufferAttribute(pos, idx.getX(t * 3 + 1)); c.fromBufferAttribute(pos, idx.getX(t * 3 + 2));
      const cx = (a.x + b.x + c.x) / 3, cz = (a.z + b.z + c.z) / 3;
      if (cz >= -0.05) continue;
      n.subVectors(b, a).cross(c.sub(a)).normalize();
      const tx = -cx, tz = BAND.axisZ - cz, tl = Math.hypot(tx, tz) || 1;
      if ((n.x * tx + n.z * tz) / tl > 0.3) out[t] = 1;
    }
    return out;
  });
}

function countBox(posed: Seen, zero: Seen, box: Box, joined: readonly Uint8Array[], behind: readonly Uint8Array[]): BoxCounts {
  const { w } = posed;
  const c = noCounts();
  const bw = box.x1 - box.x0 + 1, bh = box.y1 - box.y0 + 1;
  // pieces of shirt in the box, px joined to px by a side
  const piece = new Int32Array(bw * bh).fill(-1);
  const sizes: number[] = [];
  const stack: number[] = [];
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const q = y * bw + x;
    if (piece[q] !== -1 || posed.kind[(box.y0 + y) * w + box.x0 + x] !== KIND.shirt) continue;
    const id = sizes.length;
    let n = 0;
    piece[q] = id; stack.push(q);
    while (stack.length) {
      const s = stack.pop()!;
      n++;
      const sx = s % bw, sy = (s - sx) / bw;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = sx + dx, ny = sy + dy;
        if (nx < 0 || ny < 0 || nx >= bw || ny >= bh) continue;
        const nq = ny * bw + nx;
        if (piece[nq] !== -1 || posed.kind[(box.y0 + ny) * w + box.x0 + nx] !== KIND.shirt) continue;
        piece[nq] = id; stack.push(nq);
      }
    }
    sizes.push(n);
  }
  let largest = -1;
  for (let i = 0; i < sizes.length; i++) if (largest < 0 || sizes[i]! > sizes[largest]!) largest = i;
  for (let x = box.x0; x <= box.x1; x++) {
    let shirtOver = false;
    for (let y = box.y0; y <= box.y1; y++) {
      const p = y * w + x;
      const k = posed.kind[p]!;
      if (k === KIND.none) { if (posed.covered[p]) c.through++; continue; }
      if (posed.face[p] === -1 && k !== KIND.head && k !== KIND.onHead) { c.inside++; continue; }
      if (k === KIND.coat && behind[posed.mesh[p]!]![posed.tri[p]!]) c.lining++;
      if (k === KIND.skin) c.skin++;
      else if (k === KIND.other) c.other++;
      else if (k === KIND.head) {
        if (zero.kind[p] === KIND.vest) c.neckVest++;
        if (shirtOver) c.neckUnder++;
      } else if (k === KIND.shirt) {
        shirtOver = true;
        if (piece[(y - box.y0) * bw + (x - box.x0)] !== largest) {
          if (joined[posed.mesh[p]!]![posed.tri[p]!]) c.joined++; else c.free++;
        }
      }
    }
  }
  return c;
}

describe.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))("Sal: beside his neck the eye meets cloth or the neck's skin and nothing else (B2257 (4), B2282 (4), B2344 (4))", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: in the box beside the neck on his left, at rest, turned, at his cards and in the laugh, near and from the seat: 0 px through him, of an inner side, of the body's skin, of the neck where the vest stood or under shirt, of shirt standing free`, async () => {
      const laughPerf: Performance = {
        v: 1, id: "TEST.LAUGH", man: "Sal", kind: "laugh", silent: true, seconds: 10, hz: 60, frames: 600,
        timing: { from: "test", checked: true },
        curves: { jawOpen: Math.round(LAUGH_JAW_OPEN * 255) },
        marks: [], accents: [], mood: [], words: [], looks: [],
        steps: { hz: 15, per: 4, picks: [] },
      };
      const paths = builtPaths(tier);
      const [bodyGlb, headGlb] = await Promise.all([parseGlb(paths.body), parseGlb(paths.head)]);
      const man = joinSal({
        config,
        body: bodyGlb.scene,
        animations: bodyGlb.animations,
        head: headOf("Sal", tier, headGlb.scene),
        lines: { get: (id) => (id === "TEST.LAUGH" ? laughPerf : null) },
      });
      seatSal(man, config);
      // The sides the page draws: the loader changes the suit's material for the world's wool (front-sided) by wearWorld.
      wearWorld(man.root, tier);
      const meshes = seenMeshes(man, tier);
      const joined = joinedToBand(meshes, facingMarks(paths.body));
      const behind = coatBehindNeck(meshes);
      const eye = VIEW_FROM_SEAT.from;
      const cam = new THREE.PerspectiveCamera(NEAR_FOV, W / H, 0.05, 20);
      const neck = new THREE.Vector3();

      const pose = (name: "rest" | "turn" | "cards" | "laugh"): void => {
        const world = emptyWorld(config, config.seed);
        world.tick = 6000;
        const s = world.men.Sal;
        const look = (p: readonly [number, number, number]): void => { s.lookPoint = [p[0], p[1], p[2]]; s.lookFromPoint = [p[0], p[1], p[2]]; s.lookSince = 0; };
        look(eye);
        let play: { name: string; step: number } | undefined;
        if (name === "turn") look(TURN_LOOK);
        if (name === "cards") { play = { name: "sal.action.look-at-his-cards.2", step: 20 }; look(CARDS_LOOK); }
        if (name === "laugh") { play = { name: "sal.action.laugh.1", step: 5 }; s.lineId = "TEST.LAUGH"; s.lastLineId = "TEST.LAUGH"; s.lineSince = 5990; s.lineUntil = 6600; }
        man.drawAt(world, world.tick, { play });
        man.root.updateMatrixWorld(true);
      };

      const worst = noCounts();
      const worstJoinedAtRest = { near: 0, seat: 0 };
      let liningAtRest = 0;
      for (const name of ["rest", "turn", "cards", "laugh"] as const) {
        pose(name);
        man.root.getObjectByName("neck")!.getWorldPosition(neck);
        for (const view of ["near", "seat"] as const) {
          cam.position.set(eye[0], eye[1], eye[2]);
          cam.fov = view === "near" ? NEAR_FOV : VIEW_FROM_SEAT.fieldOfViewDegrees;
          cam.lookAt(neck);
          const zero = seeSal(meshes, cam, W, H, true, besideNeckLeft);
          const posed = seeSal(meshes, cam, W, H, false);
          expect(zero.box, `${tier} ${name} ${view}: the box is in the picture`).not.toBeNull();
          const box = zero.box!;
          const c = countBox(posed.seen, zero.seen, box, joined, behind);
          // B2373 (3): at rest alone a piece joined to the band in the mesh is counted on its own line; in every
          // other pose it is free like any other.
          if (name === "rest") { worstJoinedAtRest[view] = c.joined; c.joined = 0; liningAtRest = Math.max(liningAtRest, c.lining); } else { c.free += c.joined; c.joined = 0; }
          console.log(`MEASURED B2257(4) ${tier} ${name} ${view}: box x ${box.x0}..${box.x1} y ${box.y0}..${box.y1} of ${W}x${H}; ${NAMES.map((n) => `${n}=${n === "joined" && name === "rest" ? worstJoinedAtRest[view] : c[n]}`).join(", ")}`);
          for (const n of NAMES) if (c[n] > worst[n]) worst[n] = c[n];
        }
      }
      man.dispose();
      console.log(`MEASURED B2257(4) ${tier} worst of the eight: ${NAMES.map((n) => `${n}=${worst[n]}`).join(", ")}`);
      // `lining` is barred at rest alone (the gap the facing fills, B2373 (1) and (2)); in the other poses it is printed.
      for (const n of NAMES) if (n !== "lining") expect(worst[n], `${tier}: px of '${n}' in the box, the worst of the eight views`).toBe(0);
      expect(liningAtRest, `${tier}: px of the inside of the coat's back in the box at rest, the worse of the two views`).toBe(0);
      expect(worstJoinedAtRest.near, `${tier}: px of shirt joined to the band in the mesh but cut off from the collar in the picture, at rest, near`).toBeLessThanOrEqual(JOINED_AT_REST.near);
      expect(worstJoinedAtRest.seat, `${tier}: the same from the seat`).toBeLessThanOrEqual(JOINED_AT_REST.seat);
    });
  }
});
