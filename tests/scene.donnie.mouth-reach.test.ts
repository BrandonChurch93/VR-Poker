// HOW FAR DONNIE'S UPPER ROW REACHES ACROSS HIS OPEN MOUTH, AND WHETHER IT IS SEEN TO CHANGE ITS WIDTH (B2790 (1), B2823 (1) to (3),
// lead, Dec 7, 2026).
//
// B2790 (1): "the reach's bar is now 0.74 to 0.80 of the opening, with 0.09 to 0.17 of it dark at each side, measured the readers'
// way (px over lum 105 inside the opening in the tooth band), on both tiers, seat and front". B2823 (1): "no change of 3 px or more
// between neighbouring steps at the seat's 3x". B2823 (3): "bar 0 px at 0,0,0 inside the opening at the seat's laugh on rough".
//
// WHAT THESE ROWS READ, AND WHAT THEY DO NOT. They stand in the cell of tests/scene.donnie.mouth-rows (640 x 480 at 13.3 degrees
// upright: 480 / (2 tan 6.65 deg) = 2,058 px to the unit, against the seat's 3x still of 900 px at 26.3 degrees, 1,926: the cell is
// 1.07 times as fine, so a bar in px held here is a little harder than at the still, never easier). They count what stands at each
// px with no drawing: no lamp, no paint, no lum. So "lit" here is a column that holds upper teeth (part 1), and "the opening" is the
// columns that hold any of the mouth's parts (1 to 5) in the rows where the upper teeth stand. A tooth that the lamps leave under
// lum 105 counts here as row, and skin that the page draws black inside the mouth counts here as skin, not as opening; the readers'
// way on the page's own stills is the scratch tool reach_rd.py and stays the judge.
//
// The steps of the third group are the take's own: line F1.33's sound (public/audio/mp3/voice/F1.33.json, its bursts and 30 a second
// level) read by laughSoundAt as the live layer reads it, steps 14 to 220 of the line's 233 (the steps where the row is shown whole,
// the ones the lead's count of 206 pairs stands on). The head's shake and the body's are not laid: the head stands as at the still.
//
// The fourth group is the black wedge's cause as traced (Report 54): skin points (mark 0) of the built head that still carry the old
// inside's near-black colour (every channel under 0.05). A face that holds such a point is drawn dark to black by the page; the row
// counts the px of the cell whose nearest face is one, and the bar is the lead's 0.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { laughSoundAt, readLaughSound } from "../src/faces/laugh-sound";
import { LAUGH_MIX_BY_MAN } from "../src/faces/live";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";

type Set = "film" | "rough";
const SEED = 1987;
const BASE = 1200;
const TICK = BASE + 60;
const EYE = [0, 1.32, 0.9] as const;
const LOOK = [0, 1.25, 0.898] as const;
const FOV = 13.3;
const W = 640;
const H = 480;
/** a skin point whose colour is under this in every channel carries the old inside's near black (the head's own skin is 1) */
const DARK = 0.05;
/** the upper lip's inner face: skin of the mouth's box (the head file's own frame at rest, metres) whose triangle stands more than this far behind the lip's foremost point */
const BEHIND_THE_LIP = 0.003;
const LIP_BOX = { x: 0.03, yLow: -0.1, yHigh: -0.07, zLow: 0.02 };
const LIP_FRONT = { x: 0.014, yLow: -0.092, yHigh: -0.082 };
/** world.men.Donnie as the page holds it at a still (the same line as tests/scene.donnie.mouth-neck.test.ts), before the laugh is laid on it. */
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

/** The laugh's mouth at a share of its hold and of its pulse (1 and 1: the peak, as tests/scene.donnie.mouth-rows lays it). */
type Laid = { hold: number; pulse: number };
const PEAK: Laid = { hold: 1, pulse: 1 };
const laid = (at: Laid): Record<string, number> => {
  const out: Record<string, number> = {};
  const mix = LAUGH_MIX_BY_MAN.Donnie;
  for (const [k, v] of Object.entries(mix.hold)) out[k] = (out[k] ?? 0) + (v ?? 0) * at.hold;
  for (const [k, v] of Object.entries(mix.pulse)) out[k] = Math.min(1, (out[k] ?? 0) + (v ?? 0) * at.pulse);
  return out;
};

type Row = { px: number; columns: number; first: number; last: number; centre: number; tallest: number };
const rowOf = (part: Uint8Array, which: number): Row => {
  const perColumn = new Int32Array(W);
  let px = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (part[y * W + x] === which) { perColumn[x]!++; px++; }
  let first = -1, last = -1, columns = 0, tallest = 0;
  for (let x = 0; x < W; x++) {
    if (perColumn[x]! < 2) continue;
    if (first < 0) first = x;
    last = x;
    columns++;
    tallest = Math.max(tallest, perColumn[x]!);
  }
  return { px, columns, first, last, centre: (first + last) / 2, tallest };
};

const joined = new Map<Set, Promise<ReturnType<typeof joinDonnie>>>();
/** His body and head of one tier, joined and seated once and drawn again for each cell. */
const manOf = (set: Set): Promise<ReturnType<typeof joinDonnie>> => {
  let p = joined.get(set);
  if (!p) {
    p = (async () => {
      const [body, headFile] = await Promise.all([parseGlb(`public/assets/men/donnie-body.${set}.glb`), parseGlb(`public/assets/men/donnie-head.${set}.glb`)]);
      const head = headOf("Donnie", set, headFile.scene);
      const m = joinDonnie({ config, body: body.scene, animations: body.animations, head });
      seatDonnie(m, config);
      return m;
    })();
    joined.set(set, p);
  }
  return p;
};

/**
 * At each px of the cell, the part of his head's file nearest the eye (0 skin and hair, 1 to 5 the mouth's parts, 7 the upper lip's inner
 * face), 9 his body, 255 nothing; and in `dark` 1 where that nearest face is skin that holds a skin point coloured under DARK in every
 * channel (the old inside's colour left on the skin).
 */
const cell = async (set: Set, from: "seat" | "face" | "seat, his head upright" = "seat", at: Laid = PEAK): Promise<{ part: Uint8Array; dark: Uint8Array; mouth: Record<string, number>; leanDeg: number }> => {
  const m = await manOf(set);
  const world = emptyWorld(config, SEED);
  world.tick = TICK;
  const man = JSON.parse(JSON.stringify(DONNIE_AT_THE_STILL)) as Record<string, unknown>;
  Object.assign(man, { lineId: null, lastLineId: null, lineSince: 0, lineUntil: 0, temper: 0, tells: [], action: "laugh", variant: 0, actionSince: BASE, actionUntil: BASE + 240, lookAt: "You", lookPoint: LOOK, lookFromPoint: LOOK, lookFromEyes: LOOK, lookFromShoulders: LOOK, lookFromStand: LOOK, lookSince: BASE - 120 });
  (world.men as unknown as Record<string, unknown>).Donnie = man;
  const face = m.drawAt(world, TICK).face;
  const mouth = laid(at);
  const shapes: Record<string, number> = {};
  for (const k of Object.keys(face.shapes)) shapes[k] = /^(jaw|viseme_|mouth|cheek)/.test(k) ? (mouth[k] ?? 0) : (face.shapes as Record<string, number>)[k]!;
  m.drawAt(world, TICK, { face: { ...face, shapes } });
  m.root.updateMatrixWorld(true);
  const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(m.body.mount.getWorldQuaternion(new THREE.Quaternion()));

  // the aim: the middle of his upper row as it stands in the room
  const v = new THREE.Vector3();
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
  aim.multiplyScalar(1 / n1);

  const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 50);
  const toEye = new THREE.Vector3(EYE[0], EYE[1], EYE[2]).sub(aim);
  const headUp = new THREE.Vector3(0, 1, 0).applyQuaternion(m.body.mount.getWorldQuaternion(new THREE.Quaternion()));
  camera.position.set(EYE[0], EYE[1], EYE[2]);
  camera.lookAt(aim);
  camera.updateMatrixWorld(true);
  // how far his head leans in the seat's picture: the angle of his head's own up from the picture's up (degrees; positive: its top toward the picture's right)
  const e = camera.matrixWorld.elements;
  const leanDeg = (Math.atan2(headUp.x * e[0]! + headUp.y * e[1]! + headUp.z * e[2]!, headUp.x * e[4]! + headUp.y * e[5]! + headUp.z * e[6]!) * 180) / Math.PI;
  if (from !== "seat") {
    // "face": straight on his face, the same distance from his upper row on his head's own forward line.
    // "seat, his head upright": the seat's eye and line, the picture turned about that line so that his head's up is the picture's up.
    if (from === "face") camera.position.copy(aim).addScaledVector(fwd, toEye.length());
    camera.up.copy(headUp);
    camera.lookAt(aim);
    camera.updateMatrixWorld(true);
  }
  camera.updateProjectionMatrix();

  const part = new Uint8Array(W * H).fill(255);
  const dark = new Uint8Array(W * H);
  const depth = new Float32Array(W * H).fill(Infinity);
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
    // the head's own points at rest, and the upper lip's foremost point in the middle of the mouth
    const rest = mesh.name === "head" ? mesh.geometry.attributes.position : undefined;
    let lipFront = -Infinity;
    if (rest && marks) for (let i = 0; i < n; i++) if (Math.round(marks.getX(i)) === 0 && Math.abs(rest.getX(i)) < LIP_FRONT.x && rest.getY(i) > LIP_FRONT.yLow && rest.getY(i) < LIP_FRONT.yHigh) lipFront = Math.max(lipFront, rest.getZ(i));
    for (let i = 0; i < n; i++) {
      mesh.getVertexPosition(i, v);
      v.applyMatrix4(mesh.matrixWorld).project(camera);
      sx[i] = ((v.x + 1) / 2) * W;
      sy[i] = ((1 - v.y) / 2) * H;
      sz[i] = v.z;
    }
    const index = mesh.geometry.index;
    const count = index ? index.count : n;
    const at = (k: number): number => (index ? index.getX(k) : k);
    // a head file may hold its teeth as draws of their own, named teeth_upper and teeth_lower (B2348 (5)), in place of marks
    const named = mesh.name === "teeth_upper" ? 1 : mesh.name === "teeth_lower" ? 2 : mesh.name === "tongue" ? 3 : mesh.name === "gums" ? 4 : -1;
    const partOf = (i: number): number => {
      if (named >= 0) return named;
      const p = marks ? Math.round(marks.getX(i)) : 0;
      return p === 6 ? 0 : p;
    };
    const colour = mesh.name === "head" ? mesh.geometry.attributes.color : undefined;
    const darkSkin = (i: number): boolean => !!colour && partOf(i) === 0 && Math.max(colour.getX(i), colour.getY(i), colour.getZ(i)) < DARK;
    for (let t = 0; t < count; t += 3) {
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
      const old = what === 0 && (darkSkin(a) || darkSkin(b) || darkSkin(c));
      // the upper lip's inner face: an all-skin triangle of the mouth's box that stands behind the lip's front at rest
      let inner = false;
      if (what === 0 && rest && Math.max(partOf(a), partOf(b), partOf(c)) === 0) {
        const z = (rest.getZ(a) + rest.getZ(b) + rest.getZ(c)) / 3, yy = (rest.getY(a) + rest.getY(b) + rest.getY(c)) / 3, xx = (rest.getX(a) + rest.getX(b) + rest.getX(c)) / 3;
        inner = Math.abs(xx) < LIP_BOX.x && yy > LIP_BOX.yLow && yy < LIP_BOX.yHigh && z > LIP_BOX.zLow && z < lipFront - BEHIND_THE_LIP;
      }
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
          const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const z = w0 * sz[a]! + w1 * sz[b]! + w2 * sz[c]!;
          const i = y * W + x;
          if (z < depth[i]!) {
            depth[i] = z;
            part[i] = inner ? 7 : what;
            dark[i] = old ? 1 : 0;
          }
        }
      }
    }
  });
  return { part, dark, mouth, leanDeg };
};

type Reach = { upperFirst: number; upperLast: number; openFirst: number; openLast: number; reach: number; darkLeft: number; darkRight: number; bandTop: number; bandBottom: number };
const reachOf = (part: Uint8Array): Reach => {
  const upper = rowOf(part, 1);
  let bandTop = -1, bandBottom = -1;
  for (let y = 0; y < H; y++) {
    let n = 0;
    for (let x = 0; x < W; x++) if (part[y * W + x] === 1) n++;
    if (n < 2) continue;
    if (bandTop < 0) bandTop = y;
    bandBottom = y;
  }
  let openFirst = -1, openLast = -1;
  for (let x = 0; x < W; x++) {
    let n = 0;
    for (let y = bandTop; y <= bandBottom; y++) {
      const p = part[y * W + x]!;
      if (p >= 1 && p <= 5) n++;
    }
    if (n < 2) continue;
    if (openFirst < 0) openFirst = x;
    openLast = x;
  }
  const open = openLast - openFirst + 1;
  return { upperFirst: upper.first, upperLast: upper.last, openFirst, openLast, reach: (upper.last - upper.first + 1) / open, darkLeft: (upper.first - openFirst) / open, darkRight: (openLast - upper.last) / open, bandTop, bandBottom };
};

/** px of the cell whose nearest face is skin holding a point of the old inside's colour, and how many of them lie in the box of the mouth's own parts widened by 24 px. */
const oldColourOf = (part: Uint8Array, dark: Uint8Array): { px: number; atTheMouth: number; first: number; last: number; top: number; bottom: number } => {
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = part[y * W + x]!; if (p >= 1 && p <= 5) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
  let px = 0, atTheMouth = 0, first = -1, last = -1, top = -1, bottom = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (dark[y * W + x] !== 1) continue;
    px++;
    if (x >= x0 - 24 && x <= x1 + 24 && y >= y0 - 24 && y <= y1 + 24) atTheMouth++;
    if (first < 0 || x < first) first = x;
    last = Math.max(last, x);
    if (top < 0) top = y;
    bottom = y;
  }
  return { px, atTheMouth, first, last, top, bottom };
};

// B2847 (1), lead, Dec 7, 2026, 2:35 PM MT: "Commit uw5 as it stands on your branch: the rows that fail on rough as expected failures
// titled NOT MET (B2847) with the px they read, the wedge's 104 px among them." A row named here is run with it.fails: it holds
// while the bar is missed and goes red the day the bar is met, so that the mark cannot outlive its cause. No bar is moved.
const NOT_MET: Record<string, string> = {
  "reach rough seat": "NOT MET (B2847): reads reach 0.822 (upper row columns 262 to 395, 134 px, of the opening's 241 to 403, 163 px), dark at the picture's right 0.049 (8 px)",
  "reach rough face": "NOT MET (B2847): reads reach 0.813 (upper row columns 250 to 388, 139 px, of the opening's 230 to 400, 171 px), dark at the picture's right 0.070 (12 px)",
  "corner rough": "NOT MET (B2847): reads 139 px in the cell; on the page's still from the seat 104 px at 0,0,0 at the picture's right corner",
};

describe("Donnie's upper row across his open mouth at the laugh's peak (B2790 (1)): 0.74 to 0.80 of the opening, 0.09 to 0.17 of it dark at each side", () => {
  for (const set of ["rough", "film"] as const) {
    for (const from of ["seat", "face"] as const) {
      const note = NOT_MET[`reach ${set} ${from}`];
      (note ? it.fails : it)(`${note ? `${note}. ` : ""}${set}, from the ${from}: the columns that hold upper teeth span 0.74 to 0.80 of the opening's, with 0.09 to 0.17 at each side`, async () => {
        const { part, leanDeg } = await cell(set, from);
        const r = reachOf(part);
        console.log(`Donnie ${set}, from the ${from}: upper row columns ${r.upperFirst} to ${r.upperLast}, opening ${r.openFirst} to ${r.openLast} in rows ${r.bandTop} to ${r.bandBottom}; reach ${r.reach.toFixed(3)}, dark at the picture's left ${r.darkLeft.toFixed(3)}, right ${r.darkRight.toFixed(3)}; his head leans ${leanDeg.toFixed(1)} degrees in the picture`);
        expect(r.reach).toBeGreaterThanOrEqual(0.74);
        expect(r.reach).toBeLessThanOrEqual(0.8);
        expect(r.darkLeft).toBeGreaterThanOrEqual(0.09);
        expect(r.darkLeft).toBeLessThanOrEqual(0.17);
        expect(r.darkRight).toBeGreaterThanOrEqual(0.09);
        expect(r.darkRight).toBeLessThanOrEqual(0.17);
      }, 60_000);
    }
  }
});

describe("Donnie's upper row does not change its width by 3 px or more between neighbouring steps of the laugh's take, from the seat (B2823 (1))", () => {
  const FIRST = 14, LAST = 220, HZ = 30;
  for (const set of ["rough", "film"] as const) {
    it(`${set}: line F1.33's own levels, steps ${FIRST} to ${LAST}: the row's width from one step to the next moves less than 3 px`, async () => {
      const sound = readLaughSound(JSON.parse(readFileSync("public/audio/mp3/voice/F1.33.json", "utf8")));
      if (!sound) throw new Error("public/audio/mp3/voice/F1.33.json holds no bursts and level for the laugh: the take's steps cannot be laid, and the row fails");
      const widths: number[] = [];
      let holdLeast = 1, pulseLeast = 1, pulseMost = 0;
      for (let step = FIRST; step <= LAST; step++) {
        const at = laughSoundAt(sound, step / HZ);
        holdLeast = Math.min(holdLeast, at.hold); pulseLeast = Math.min(pulseLeast, at.jaw); pulseMost = Math.max(pulseMost, at.jaw);
        const { part } = await cell(set, "seat", { hold: at.hold, pulse: at.jaw });
        const row = rowOf(part, 1);
        widths.push(row.first < 0 ? 0 : row.last - row.first + 1);
      }
      let most = 0, where = 0, over = 0;
      for (let k = 1; k < widths.length; k++) {
        const d = Math.abs(widths[k]! - widths[k - 1]!);
        if (d >= 3) over++;
        if (d > most) { most = d; where = FIRST + k; }
      }
      console.log(`Donnie ${set}: the upper row's width over the take's steps ${FIRST} to ${LAST}: ${Math.min(...widths)} to ${Math.max(...widths)} px; largest change between neighbours ${most} px (into step ${where}); ${over} of ${widths.length - 1} pairs at 3 px or more; the hold's least ${holdLeast.toFixed(2)}, the pulse ${pulseLeast.toFixed(2)} to ${pulseMost.toFixed(2)}`);
      expect(Math.min(...widths)).toBeGreaterThan(36);
      expect(most).toBeLessThan(3);
    }, 240_000);
  }
});

describe("No black corner in Donnie's open mouth at the laugh's peak from the seat (B2823 (3)): 0 px at 0,0,0 inside the opening on rough", () => {
  for (const set of ["rough", "film"] as const) {
    const note = NOT_MET[`corner ${set}`];
    (note ? it.fails : it)(`${note ? `${note}. ` : ""}${set}: no px of the cell shows skin that still carries the old inside's near-black colour`, async () => {
      const { part, dark } = await cell(set, "seat");
      const o = oldColourOf(part, dark);
      console.log(`Donnie ${set}, from the seat: ${o.px} px whose nearest face is skin holding a point coloured under ${DARK} (${o.atTheMouth} of them within 24 px of the mouth's own parts; columns ${o.first} to ${o.last}, rows ${o.top} to ${o.bottom})`);
      expect(o.px).toBe(0);
    }, 60_000);
  }
});
