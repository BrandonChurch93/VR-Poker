// The cuff's brass button lies on the back of the cuff, at its middle, and stands on the cloth as the page draws it
// (ruling B2060, 7).
//
// H5, the picture from the seat, shows the right cuff's button on the top of the cuff.
// MEASURED Dec 6, 2026 on a /tmp copy of H5: 700 px of brass, 46 x 21 px, at (0.772, 0.777) of the picture. On stills
// from the eyes at rest before this row (seed 1987, frame 30, hand.before-draw, 2720 x 1530): 115 and 87 px on the
// rough tier and 61 and 55 px on the film tier, at the thumb's side of each sleeve and cut by the frame's lower edge.
// The button lay on the thumb's side, 32 degrees toward the palm by the cloth's own count round the arm
// (pipeline/blender/hands/build_hands.py, build_denim_cuff): 116.7 degrees from the middle of the wrist's back, on
// the palm's half, as this row reads it.
//
// Two trials, each drawn from the seat (MEASURED Dec 7, 2026, rough tier, the same still):
//   - 43.2 degrees toward the little finger's side (12 of the cloth's 28 strips): no brass found on either sleeve.
//     The right button stood on the sleeve's outline, edge on; the left was not seen.
//   - 9.2 degrees toward the thumb's side (9 strips), the place this row holds: right 126 px, left none. The left
//     button was under the cloth: the page draws the sleeve forward over the watch at the back of the left arm
//     (src/hands/clay-pose.ts, the cuff), and the cloth stood 35.8 mm from the arm's line where the button's top
//     stood at 33.9. With the button set on the cloth as drawn (clay-pose.ts, seatCuffButton): left 159 px, right
//     121 px. (10 strips, 9.6 degrees toward the little finger's side: left 164 px, right 83 px.)
//
// What this row reads is the cause, in the hand's own frame (+y out of the back of the wrist, +z up the arm, +x the
// thumb's side on the left hand and the little finger's on the right):
//   1. off the four built files, the button's middle is within 15 degrees of the middle of the wrist's back;
//   2. off the files, it sits on the cloth (no farther than 1.5 mm from a point of it), 20 to 30 mm behind the
//      cuff's edge, and on the left hand 3 mm or more from every point of the watch's case;
//   3. on the hand as the page makes it ready (captureClayHandRest), the button's top stands 2 mm or more over the
//      highest point of the cloth under it and its underside is not over that point by more than 0.5 mm (it is
//      seen, and it does not float), read along the line out of the arm through the button's middle, on the cloth
//      within the button's own half width;
//   4. as the page makes a hand ready (the cloth at the back of the arm is drawn forward to one level, read by the
//      angle round the arm in 24 places) no point of the cloth is drawn farther toward the fingers than the lip's
//      rest and 2 mm. A trial that turned the cloth by a part of a strip (35 degrees) left a place at the back of the
//      right arm with no point of the lip in it, and the page drew a blade of cloth forward over the back of the
//      right hand (seen on a still, Dec 6, 2026). The cloth is turned by whole strips (build_hands.py,
//      PLACKET_TURN_STRIPS), so its points stand at the angles they stood at.
//   5. off the four built files, the button is 14.2 to 15.7 mm across (the farthest two of its points apart).
//      MEASURED Dec 7, 2026 on /tmp copies of the approved pictures, the button's width against a part of the same
//      arm in the same picture: H4 0.16 of the cuff's width (53 of 330 px) and 0.215 of the wrist's (53 of 246 px),
//      H5 0.225 of the wrist's (46 of 204 px). On our files the cuff is 88.8 mm across and the wrist at the hem
//      69.8 mm, so the approved button is 14.2 mm by the cuff and 15.0 and 15.7 mm by the wrist. Before this row the
//      button was 12.0 mm across on all four files: 0.135 of the cuff and 0.172 of the wrist.
//   6. off the four built files, the button is a flat disc (ruling B2505, 6: "ours a dome 33 px, yellower, with a
//      bright spot, against the copy's flat disc"): along its own axis it is no more than 2.8 mm from underside to
//      top, and its top rises no more than 0.3 mm over the highest point of its outer quarter (the rim). Before this
//      row it was 3.78 mm high and its dome rose 0.74 mm over the rim's quarter. Row 3 (the top 2 mm or more over
//      the cloth as the page seats it) is why the disc is not thinner: at 2.6 mm the film's left hand read 2.00.
//   7. the button's stuff, as the files hold it (the film tier's material hand_brass: three numbers; the rough
//      tier's one sheet: the middle of the button's patch in the colour sheet and in the roughness and metal sheet):
//      metal no more than 0.5, roughness 0.5 or more, the colour's red over green 1.05 to 1.4 and green over blue
//      1.0 to 1.4. MEASURED Dec 7, 2026 with pipeline/look/bench/hands_tools/button_measure.py on a /tmp copy of
//      H5: the button 149, 101, 70, red over green 1.48, green over blue 1.44; 0.08 of its px lighter than 1.25 of
//      its median luma and 0.02 darker than 0.75 of it. Ours from the seat before this row, both tiers: 165 to 168,
//      98 to 101, 29 to 31, red over green 1.66 to 1.68, green over blue 3.26 to 3.38; 0.24 to 0.27 lighter, 0.21
//      to 0.24 darker: a polished yellow metal with a bright spot and a dark side (#a6803d: red over green 1.30,
//      green over blue 2.10; roughness 0.36, metal 0.84). The seat's light is warm, so the file's ratios are under
//      the picture's: #605044 (1.20 and 1.18) reads 1.48 and 1.48 to 1.50 from the seat. Before this row, off the files:
//      height 3.78 mm, rise 0.74 mm, 166, 128, 61, roughness 0.36, metal 0.84.
import fs from "node:fs";
import path from "node:path";
import { inflateSync } from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { captureClayHandRest } from "../src/hands/clay-pose";
import { CUFF } from "../src/hands/sleeve";

const SIDES = ["left", "right"] as const;
const TIERS = ["rough", "film"] as const;
type Side = (typeof SIDES)[number];
type Tier = (typeof TIERS)[number];
/** The button's middle is within this of the middle of the wrist's back, degrees round the arm. */
const BUTTON_FROM_BACK_DEG = 15;
/** The button's middle behind the cuff's edge at the hand, metres. */
const BUTTON_BEHIND_EDGE_M: [number, number] = [0.02, 0.03];
/** The button is no farther than this from a point of the cloth, metres. */
const BUTTON_ON_CLOTH_M = 0.0015;
/** The left hand's button is at least this far from every point of the watch's case, metres. */
const BUTTON_OFF_CASE_M = 0.003;
/** On the readied hand the button's top stands at least this far over the highest point of the cloth under it, metres. */
const BUTTON_PROUD_M = 0.002;
/** On the readied hand the button's underside is no farther than this over the highest point of the cloth under it, metres. */
const BUTTON_FLOAT_M = 0.0005;
/** No point of the cloth is drawn farther toward the fingers than the lip's rest and this, metres. */
const LIP_SLACK_M = 0.002;
/** The button's width, the farthest two of its points apart, metres. */
const BUTTON_ACROSS_M: [number, number] = [0.0142, 0.0157];
/** The rough tier's one mesh says which part each vertex is in `_PART` (pipeline/blender/hands/build_hands.py, PART_NUMBER). */
const PART = { cloth: 1, button: 3, case: 5 } as const;

type Kind = "cloth" | "button" | "case" | null;
type Read = { acrossM: number; fromBackDeg: number; behindEdgeM: number; onClothM: number; offCaseM: number | null; lipLeastM: number; proudM: number; floatM: number; heightM: number; riseM: number };
/** The button from underside to top along its own axis, at the most, metres. */
const BUTTON_HEIGHT_MOST_M = 0.0028;
/** The button's top over the highest point of its outer quarter, at the most, metres. */
const BUTTON_RISE_MOST_M = 0.0003;
/** The button's stuff: its metal at the most, its roughness at the least, and its colour (sRGB) by two ratios. */
const BUTTON_METAL_MOST = 0.5;
const BUTTON_ROUGH_LEAST = 0.5;
const BUTTON_RED_OVER_GREEN: [number, number] = [1.05, 1.4];
const BUTTON_GREEN_OVER_BLUE: [number, number] = [1.0, 1.4];
/** The rough tier's one sheet: the button's patch (ROUGH_SHEET_AT in build_hands.py), x from the left, y from the foot. */
const ROUGH_BUTTON_PATCH = { x: 1104, fromFoot: 672, size: 64 };
const reads = new Map<string, Read>();

const g = globalThis as Record<string, unknown>;
const had = { window: g.window, self: g.self, createImageBitmap: g.createImageBitmap };

const sceneOf = async (side: Side, tier: Tier): Promise<THREE.Object3D> => {
  const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
  return (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
};
/** The points of the cloth, the button and the watch's case, in the hand's own frame, as the file or the readied hand has them. */
const pointsOf = (root: THREE.Object3D): Record<"cloth" | "button" | "case", THREE.Vector3[]> => {
  const out = { cloth: [] as THREE.Vector3[], button: [] as THREE.Vector3[], case: [] as THREE.Vector3[] };
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || /shadow/i.test(m.name)) return;
    const pos = m.geometry.getAttribute("position") as THREE.BufferAttribute;
    const part = m.geometry.getAttribute("_part") as THREE.BufferAttribute | undefined;
    const whole: Kind = part ? null : /watch_case/i.test(m.name) ? "case" : /watch/i.test(m.name) ? null : /button/i.test(m.name) ? "button" : /cuff/i.test(m.name) ? "cloth" : null;
    for (let i = 0; i < pos.count; i++) {
      const which = part ? Math.round(part.getX(i)) : -1;
      const kind: Kind = part ? (which === PART.cloth ? "cloth" : which === PART.button ? "button" : which === PART.case ? "case" : null) : whole;
      if (kind) out[kind].push(new THREE.Vector3().fromBufferAttribute(pos, i));
    }
  });
  return out;
};
const farthest = (a: THREE.Vector3[]): number => {
  let d = 0;
  for (const p of a) for (const q of a) d = Math.max(d, p.distanceToSquared(q));
  return Math.sqrt(d);
};
const least = (a: THREE.Vector3[], b: THREE.Vector3[]): number => {
  let d = Infinity;
  for (const p of a) for (const q of b) d = Math.min(d, p.distanceToSquared(q));
  return Math.sqrt(d);
};

beforeAll(async () => {
  g.window = globalThis;
  g.self = globalThis;
  g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  for (const tier of TIERS) {
    for (const side of SIDES) {
      const root = await sceneOf(side, tier);
      const built = pointsOf(root);
      if (built.cloth.length === 0 || built.button.length === 0) throw new Error(`${side}-hand.${tier}.glb: no cloth or no button read`);
      if (side === "left" && built.case.length === 0) throw new Error(`left-hand.${tier}.glb: no watch case read`);
      const mid = built.button.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(built.button.length);
      const edge = Math.min(...built.cloth.map((p) => p.z));
      // toward the little finger's side: -x on the left hand, +x on the right
      const fromBackDeg = (Math.atan2(side === "left" ? -mid.x : mid.x, mid.y) * 180) / Math.PI;
      // the hand as the page makes it ready: the cloth at the back of the arm drawn forward to one level
      const rig = captureClayHandRest(root);
      const readied = pointsOf(rig.root);
      // the readied button over the readied cloth, along the line out of the arm through the button's middle
      const at = readied.button.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(readied.button.length);
      const out = new THREE.Vector3(at.x, at.y, 0).normalize();
      const across = new THREE.Vector3(-out.y, out.x, 0);
      const half = Math.max(...readied.button.map((p) => Math.max(Math.abs(p.z - at.z), Math.abs(p.clone().sub(at).dot(across)))));
      const under = readied.cloth.filter((p) => p.dot(out) > 0 && Math.abs(p.z - at.z) <= half && Math.abs(p.clone().sub(at).dot(across)) <= half);
      if (under.length === 0) throw new Error(`${side}-hand.${tier}.glb: no point of the readied cloth under the button`);
      const highest = Math.max(...under.map((p) => p.dot(out)));
      // the button's own axis: the way its points are spread the least (the least axis of their spread about their
      // middle, found by repeated multiplying; the disc is the same all round, so that axis is its own)
      const centre = mid.clone();
      const c = [0, 0, 0, 0, 0, 0]; // xx, yy, zz, xy, xz, yz
      for (const p of built.button) {
        const d = p.clone().sub(centre);
        c[0] += d.x * d.x; c[1] += d.y * d.y; c[2] += d.z * d.z; c[3] += d.x * d.y; c[4] += d.x * d.z; c[5] += d.y * d.z;
      }
      const tr = c[0]! + c[1]! + c[2]!;
      const axis = new THREE.Vector3(mid.x, mid.y, 0).normalize();
      for (let k = 0; k < 200; k++) {
        const { x, y, z } = axis;
        axis.set(tr * x - (c[0]! * x + c[3]! * y + c[4]! * z), tr * y - (c[3]! * x + c[1]! * y + c[5]! * z), tr * z - (c[4]! * x + c[5]! * y + c[2]! * z)).normalize();
      }
      if (axis.dot(new THREE.Vector3(mid.x, mid.y, 0)) < 0) axis.negate();
      const hOf = (p: THREE.Vector3) => p.clone().sub(centre).dot(axis);
      const rOf = (p: THREE.Vector3) => p.clone().sub(centre).addScaledVector(axis, -hOf(p)).length();
      const radius = Math.max(...built.button.map(rOf));
      const top = Math.max(...built.button.map(hOf));
      reads.set(`${tier} ${side}`, {
        heightM: top - Math.min(...built.button.map(hOf)),
        riseM: top - Math.max(...built.button.filter((p) => rOf(p) >= 0.75 * radius).map(hOf)),
        acrossM: farthest(built.button),
        fromBackDeg,
        behindEdgeM: mid.z - edge,
        onClothM: least(built.button, built.cloth),
        offCaseM: side === "left" ? least(built.button, built.case) : null,
        lipLeastM: Math.min(...readied.cloth.map((p) => p.z)),
        proudM: Math.max(...readied.button.map((p) => p.dot(out))) - highest,
        floatM: Math.min(...readied.button.map((p) => p.dot(out))) - highest,
      });
    }
  }
}, 120_000);
afterAll(() => {
  for (const [k, v] of Object.entries(had)) {
    if (v === undefined) delete g[k];
    else g[k] = v;
  }
});

describe("the cuff's button on the back of the cuff", () => {
  it("the button's middle is within 15 degrees of the middle of the wrist's back, both hands, both tiers", () => {
    for (const [name, r] of reads) {
      console.log(
        `MEASURED ${name}: the button's middle ${r.fromBackDeg.toFixed(1)} degrees from the back's middle toward the little finger's side, ${(r.behindEdgeM * 1000).toFixed(1)} mm behind the cuff's edge, ${(r.onClothM * 1000).toFixed(2)} mm from the cloth${r.offCaseM === null ? "" : `, ${(r.offCaseM * 1000).toFixed(1)} mm from the watch's case`}; the readied cloth's lip at the least ${(r.lipLeastM * 1000).toFixed(2)} mm up the arm`,
      );
    }
    for (const [name, r] of reads) {
      expect(Math.abs(r.fromBackDeg), `${name}: degrees from the back's middle, either way`).toBeLessThanOrEqual(BUTTON_FROM_BACK_DEG);
    }
  });

  it("the button sits on the cloth, 20 to 30 mm behind the cuff's edge, and on the left hand 3 mm or more from the watch's case", () => {
    for (const [name, r] of reads) {
      expect(r.onClothM, `${name}: the button's least distance from the cloth, metres`).toBeLessThanOrEqual(BUTTON_ON_CLOTH_M);
      expect(r.behindEdgeM, `${name}: the button's middle behind the cuff's edge, metres`).toBeGreaterThanOrEqual(BUTTON_BEHIND_EDGE_M[0]);
      expect(r.behindEdgeM, `${name}: the button's middle behind the cuff's edge, metres`).toBeLessThanOrEqual(BUTTON_BEHIND_EDGE_M[1]);
      if (r.offCaseM !== null) expect(r.offCaseM, `${name}: the button's least distance from the watch's case, metres`).toBeGreaterThanOrEqual(BUTTON_OFF_CASE_M);
    }
  });

  it("on the hand as the page makes it ready, the button's top stands 2 mm or more over the cloth under it and its underside does not float over it", () => {
    for (const [name, r] of reads) {
      console.log(`MEASURED ${name}, readied: the button's top ${(r.proudM * 1000).toFixed(2)} mm over the highest point of the cloth under it, its underside ${(r.floatM * 1000).toFixed(2)} mm over it`);
    }
    for (const [name, r] of reads) {
      expect(r.proudM, `${name}: the button's top over the highest point of the cloth under it, metres`).toBeGreaterThanOrEqual(BUTTON_PROUD_M);
      expect(r.floatM, `${name}: the button's underside over the highest point of the cloth under it, metres`).toBeLessThanOrEqual(BUTTON_FLOAT_M);
    }
  });

  it("the button is 14.2 to 15.7 mm across, as the approved pictures hold it against the cuff and the wrist, both hands, both tiers", () => {
    for (const [name, r] of reads) console.log(`MEASURED ${name}: the button ${(r.acrossM * 1000).toFixed(2)} mm across`);
    for (const [name, r] of reads) {
      expect(r.acrossM, `${name}: the button's width, metres`).toBeGreaterThanOrEqual(BUTTON_ACROSS_M[0]);
      expect(r.acrossM, `${name}: the button's width, metres`).toBeLessThanOrEqual(BUTTON_ACROSS_M[1]);
    }
  });

  it("as the page makes a hand ready, no point of the cloth is drawn farther toward the fingers than the lip's rest and 2 mm", () => {
    for (const [name, r] of reads) expect(r.lipLeastM, `${name}: the readied cloth's least place up the arm, metres`).toBeGreaterThanOrEqual(CUFF.lipRestM - LIP_SLACK_M);
  });
});

/** One px of a picture held in a hand file (an 8 bit PNG, not interlaced), as [r, g, b]. */
const pixelOf = (file: string, name: string, x: number, fromFoot: number): [number, number, number] => {
  const glb = fs.readFileSync(path.resolve(process.cwd(), "public/models/hands", file));
  const jsonLength = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString("utf8"));
  const bin = glb.subarray(20 + jsonLength + 8);
  const image = (json.images as { name: string; bufferView: number }[]).find((i) => i.name === name);
  if (!image) throw new Error(`${file} holds no picture named ${name}`);
  const view = json.bufferViews[image.bufferView];
  const buf = Buffer.from(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength));
  let at = 8, width = 0, height = 0, bpp = 0;
  const idat: Buffer[] = [];
  while (at < buf.length) {
    const len = buf.readUInt32BE(at);
    const type = buf.subarray(at + 4, at + 8).toString("ascii");
    const data = buf.subarray(at + 8, at + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bpp = data[9] === 6 ? 4 : data[9] === 2 ? 3 : 0;
      if (bpp === 0 || data[8] !== 8 || data[12] !== 0) throw new Error(`${file}, ${name}: a PNG of a kind that is not read`);
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    at += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const y1 = height - 1 - fromFoot;
  let prev = new Uint8Array(stride), line = new Uint8Array(stride);
  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c, da = Math.abs(p - a), db = Math.abs(p - b), dc = Math.abs(p - c);
    return da <= db && da <= dc ? a : db <= dc ? b : c;
  };
  for (let y = 0; y <= y1; y++) {
    const filter = raw[y * (stride + 1)];
    const from = y * (stride + 1) + 1;
    line = new Uint8Array(stride);
    for (let i = 0; i < stride; i++) {
      const v = raw[from + i]!;
      const a = i >= bpp ? line[i - bpp]! : 0, b = prev[i]!, c = i >= bpp ? prev[i - bpp]! : 0;
      line[i] = filter === 1 ? (v + a) & 255 : filter === 2 ? (v + b) & 255 : filter === 3 ? (v + ((a + b) >> 1)) & 255 : filter === 4 ? (v + paeth(a, b, c)) & 255 : v;
    }
    prev = line;
  }
  return [line[x * bpp]!, line[x * bpp + 1]!, line[x * bpp + 2]!];
};
const toSrgb = (v: number): number => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));

describe("the cuff's button is a flat disc of a dull brass, as H5's copy has it (ruling B2505, 6)", () => {
  it("along its own axis the button is no more than 2.8 mm high and its top rises no more than 0.3 mm over its rim, both hands, both tiers", () => {
    for (const [name, r] of reads) console.log(`MEASURED ${name}: the button ${(r.heightM * 1000).toFixed(2)} mm from underside to top, its top ${(r.riseM * 1000).toFixed(2)} mm over its rim`);
    for (const [name, r] of reads) {
      expect(r.heightM, `${name}: the button from underside to top, metres`).toBeLessThanOrEqual(BUTTON_HEIGHT_MOST_M);
      expect(r.riseM, `${name}: the button's top over its rim, metres`).toBeLessThanOrEqual(BUTTON_RISE_MOST_M);
    }
  });

  for (const side of SIDES) {
    for (const tier of TIERS) {
      it(`${side}, ${tier}: the button's metal, roughness and colour as the file holds them`, () => {
        let rgb: [number, number, number], rough: number, metal: number;
        if (tier === "film") {
          const glb = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.film.glb`));
          const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString("utf8"));
          const mat = (json.materials as { name: string; pbrMetallicRoughness: { baseColorFactor?: number[]; metallicFactor?: number; roughnessFactor?: number } }[]).find((m) => m.name === "hand_brass");
          if (!mat) throw new Error(`${side}-hand.film.glb holds no material named hand_brass`);
          const c = mat.pbrMetallicRoughness.baseColorFactor ?? [1, 1, 1, 1];
          rgb = [toSrgb(c[0]!), toSrgb(c[1]!), toSrgb(c[2]!)];
          rough = mat.pbrMetallicRoughness.roughnessFactor ?? 1;
          metal = mat.pbrMetallicRoughness.metallicFactor ?? 1;
        } else {
          const x = ROUGH_BUTTON_PATCH.x + ROUGH_BUTTON_PATCH.size / 2, fromFoot = ROUGH_BUTTON_PATCH.fromFoot + ROUGH_BUTTON_PATCH.size / 2;
          rgb = pixelOf(`${side}-hand.rough.glb`, "rough_sheet_colour", x, fromFoot);
          const orm = pixelOf(`${side}-hand.rough.glb`, "rough_sheet_orm", x, fromFoot);
          rough = orm[1] / 255;
          metal = orm[2] / 255;
        }
        console.log(`MEASURED ${tier} ${side}: the button ${rgb.join(", ")}; red over green ${(rgb[0] / rgb[1]).toFixed(2)}, green over blue ${(rgb[1] / rgb[2]).toFixed(2)}; roughness ${rough.toFixed(2)}, metal ${metal.toFixed(2)}`);
        expect(metal).toBeLessThanOrEqual(BUTTON_METAL_MOST);
        expect(rough).toBeGreaterThanOrEqual(BUTTON_ROUGH_LEAST);
        expect(rgb[0] / rgb[1]).toBeGreaterThanOrEqual(BUTTON_RED_OVER_GREEN[0]);
        expect(rgb[0] / rgb[1]).toBeLessThanOrEqual(BUTTON_RED_OVER_GREEN[1]);
        expect(rgb[1] / rgb[2]).toBeGreaterThanOrEqual(BUTTON_GREEN_OVER_BLUE[0]);
        expect(rgb[1] / rgb[2]).toBeLessThanOrEqual(BUTTON_GREEN_OVER_BLUE[1]);
      });
    }
  }
});
