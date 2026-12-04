// Room surface & prop materials and geometry refinements for room-004 through room-009.
// Every material wraps worldMaterial() so it inherits the shared baked light map (or live lights),
// ACES tone mapping, and the `standins` diagnostic flag without modifying config/look.json or src/world/.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { worldMaterial, type BakedLight, type Tier } from "../../world";
import { lampDomeInsideY } from "./lamp";
import { beads, door, lamp, neon, places, shelf, shell, wallRelief } from "./layout";

/**
 * room-006 / M163 Point 3 / M169 Call 262(a)-(e): Olive-ochre mottled plaster walls (warm ochre near the lamp,
 * grey-olive away from it), cool grey-olive lower dado band, gravity-straight soft vertical streaks & brown
 * seepage stains, placed V1 right-of-door chipped-rim patches (zero in V2's box, sparse elsewhere), fewer
 * varied-weight hairline cracks, and distance-faded fine speckle/weave/micro-grain (kept at V2 distance with
 * halved dark flecks, faded out by V1 back-wall distance) — strictly albedo-modulated (zero self-emission at ?lamp=0).
 * M169(e): legacy wLayer wTone peel-island mask is zeroed in wallsMaterial so wBand runs whole with no clean-edged
 * cream island anywhere in the room (without modifying src/world/materials.ts).
 */
export const wallsMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plaster", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // Compensate for Join 37 G3 grade [1.13, 0.93, 0.93] + warm lamp #ffe6c2 so upper wall
  // lands on V1's warm olive-ochre (Lab ~ 51-58, 8-9, 20-24) rather than peach (a ~ 18).
  material.color.set("#c8c0b5");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  // Match base wall color so wLayer's smooth tan peel islands and long thin stroke arcs do not paint over the wall;
  // authentic small grey-lilac chipped patches, drips, cracks, speckle, and fine weave are generated procedurally below.
  (u.wColourB.value as THREE.Color).set("#c8c0b5");
  // Grey-olive lower dado coat (replaces mauve-pink #938182).
  (u.wBand.value as THREE.Color).set("#7a8272");
  // Zero out wLayer's single large 380x210 slow stain blob while preserving dado band height/softness (z, w).
  const stain = u.wStain.value as THREE.Vector4;
  stain.y = 0.0;
  // Zero out wLayer's cavity and bump from clean-edged peel islands & long arcs; procedural relief replaces it below.
  const detail = u.wDetail.value as THREE.Vector4;
  detail.y = 0.0;
  detail.z = 0.0;

  const calRow = places.find((p) => p.id === "calendar");
  const phoneRow = places.find((p) => p.id === "phone");
  const cordRow = places.find((p) => p.id === "phone.cord");
  const brk1Row = places.find((p) => p.id === "shelf.bracket.1");
  const brk2Row = places.find((p) => p.id === "shelf.bracket.2");

  const extra = {
    uWallGeom: { value: new THREE.Vector4(wallRelief.baseboardHigh, shell.ceiling, shell.zBack, 0) },
    uWallBounds: { value: new THREE.Vector4(shell.xLeft, shell.xRight, shell.zBack, shell.zOutside) },
    // Wall-mounted prop contact AO footprints (layout.ts room-space coordinates):
    uShelfContact: { value: new THREE.Vector4(shelf.z, shelf.y, shelf.length * 0.5, 0.015) },
    uShelfBrackets: {
      value: new THREE.Vector4(
        brk1Row ? brk1Row.at[2] : shelf.z - 0.25,
        brk2Row ? brk2Row.at[2] : shelf.z + 0.25,
        brk1Row ? brk1Row.at[1] : shelf.y - 0.08,
        brk1Row ? brk1Row.size[1] * 0.5 : 0.07,
      ),
    },
    uCalContact: {
      value: new THREE.Vector4(
        calRow ? calRow.at[2] : -0.33,
        calRow ? calRow.at[1] : 1.15,
        calRow ? calRow.size[2] * 0.5 : 0.13,
        calRow ? calRow.size[1] * 0.5 : 0.21,
      ),
    },
    uPhoneContact: {
      value: new THREE.Vector4(
        phoneRow ? phoneRow.at[0] : 1.64,
        phoneRow ? phoneRow.at[1] : 1.53,
        phoneRow ? phoneRow.size[0] * 0.5 : 0.175,
        phoneRow ? phoneRow.size[1] * 0.5 : 0.185,
      ),
    },
    uPhoneCordContact: {
      value: new THREE.Vector4(
        cordRow ? cordRow.at[0] : 1.6,
        cordRow ? cordRow.at[1] : 1.11,
        cordRow ? cordRow.size[0] * 0.5 : 0.015,
        cordRow ? cordRow.size[1] * 0.5 : 0.24,
      ),
    },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec4 uWallGeom; // baseboardHigh, ceilingY, zBack, unused
uniform vec4 uWallBounds; // xLeft, xRight, zBack, zOutside
uniform vec4 uShelfContact; // zCenter, yCenter, halfLenZ, halfThickY
uniform vec4 uShelfBrackets; // brk1Z, brk2Z, brkY, brkHalfH
uniform vec4 uCalContact; // zCenter, yCenter, halfW_Z, halfH_Y
uniform vec4 uPhoneContact; // xCenter, yCenter, halfW_X, halfH_Y
uniform vec4 uPhoneCordContact; // xCenter, yCenter, halfW_X, halfH_Y

float wallHash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
vec2 wallHash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float wallNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = wallHash21(i);
  float b = wallHash21(i + vec2(1.0, 0.0));
  float c = wallHash21(i + vec2(0.0, 1.0));
  float d = wallHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float wallFbm3(vec2 p) {
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * wallNoise(p);
    p = rot * p * 2.03 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}
// Sparse scattered chipped plaster SDF for walls outside V1's placed group and V2's clean box.
float wallChipSdf(vec2 uv) {
  float cellSize = 1.15;
  vec2 g = uv / cellSize;
  vec2 id = floor(g);
  vec2 f = fract(g);
  // Each chip center sits in [0.22, 0.78] of its 1.15 m cell, so neighbor cells are >= 0.253 m away
  // and their SDF is >= 0.60*0.253 - 0.052 - 0.037 = 0.0628 m (far past the 0.007 m rim smoothstep).
  // Only cell (0,0) can affect any pixel.
  float keep = wallHash21(id * 1.37 + 9.2);
  if (keep < 0.82) return 1.0;
  vec2 h = wallHash22(id * 2.13 + 4.7);
  vec2 center = 0.22 + 0.56 * h;
  vec2 d = (f - center) * cellSize;
  // Coarse reject before trig/fBm: max rad 0.052, max |jag| 0.5*(0.046+0.020+0.008) = 0.037, min asp 0.60
  // -> |d| > 0.22 m gives sd >= 0.60*0.22 - 0.052 - 0.037 = 0.043 m >> 0.007 m.
  if (dot(d, d) > 0.0484) return 1.0;
  float ang = wallHash21(id + 13.7) * 6.2831;
  float ca = cos(ang), sa = sin(ang);
  vec2 dr = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y);
  float asp = mix(0.60, 1.50, wallHash21(id + 29.1));
  dr.x *= asp;
  float rad = mix(0.026, 0.052, wallHash21(id + 41.3));
  float baseDist = length(dr) - rad;
  // |jag| <= 0.037 -> baseDist > 0.085 gives sd > 0.048 m >> 0.007 m.
  if (baseDist > 0.085) return 1.0;
  float jag = (wallFbm3(uv * 18.0 + id * 3.1) - 0.5) * 0.046
            + (wallFbm3(uv * 40.0 + id * 5.7) - 0.5) * 0.020
            + (wallNoise(uv * 85.0 + id * 7.3) - 0.5) * 0.008;
  return min(1.0, baseDist + jag);
}
// Placed irregular chipped-plaster patch SDF (metres on a wall plane) with tunable raggedness.
float wallPlacedChip(vec2 p, vec2 center, vec2 halfSize, float rot, float seed) {
  vec2 d = p - center;
  float minHalf = min(halfSize.x, halfSize.y);
  float maxH = max(max(halfSize.x, halfSize.y), 0.005);
  // |jag| <= 0.5*(0.54+0.28+0.14) = 0.48 -> sdf >= (length(q) - 1.34)*minHalf.
  // All callers cut at <= 0.008 m, so length(q) > qMax = 1.34 + 0.025/max(minHalf,0.004) guarantees sdf > 0.025 m.
  // Since length(q) >= length(d)/maxH, |d| > qMax*maxH rejects before cos/sin.
  float qMax = 1.34 + 0.025 / max(minHalf, 0.004);
  float rCut = qMax * maxH;
  if (dot(d, d) > rCut * rCut) return 1.0;
  float ca = cos(rot), sa = sin(rot);
  vec2 dr = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y);
  vec2 q = dr / max(halfSize, vec2(0.005));
  if (dot(q, q) > qMax * qMax) return 1.0;
  float jag = (wallFbm3(p * 20.0 + vec2(seed * 3.7, seed * 5.1)) - 0.5) * 0.54
            + (wallFbm3(p * 48.0 + vec2(seed * 7.3, -seed * 2.9)) - 0.5) * 0.28
            + (wallNoise(p * 110.0 + vec2(seed * 11.1, seed * 4.3)) - 0.5) * 0.14;
  return (length(q) - 0.86 + jag) * minHalf;
}
// Ragged angular/torn flake SDF using L-infinity/L2 blend + strong multi-octave tear perturbation.
float wallRaggedFlake(vec2 p, vec2 center, vec2 halfSize, float rot, float seed) {
  vec2 d = p - center;
  float minHalf = min(halfSize.x, halfSize.y);
  float maxH = max(max(halfSize.x, halfSize.y), 0.004);
  // |jag| <= 0.5*(0.68+0.34+0.18) = 0.60 -> sdf >= (baseShape - 1.44)*minHalf.
  // boxMetric >= length(q)/sqrt(2), so baseShape >= (0.58 + 0.42*0.7071)*length(q) > 0.876*length(q) >= 0.876*length(d)/maxH.
  // All callers cut at <= 0.014 m (and shifted-rim checks at <= 0.020 m), so baseShape > 1.44 + 0.025/max(minHalf,0.004)
  // guarantees sdf > 0.025 m; rejecting before cos/sin and before fBm cannot reach any cut.
  float bMax = 1.44 + 0.025 / max(minHalf, 0.004);
  float rCut = (bMax / 0.876) * maxH;
  if (dot(d, d) > rCut * rCut) return 1.0;
  float ca = cos(rot), sa = sin(rot);
  vec2 dr = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y);
  vec2 q = dr / max(halfSize, vec2(0.004));
  float boxMetric = max(abs(q.x), abs(q.y));
  float circMetric = length(q);
  float baseShape = mix(circMetric, boxMetric, 0.42);
  if (baseShape > bMax) return 1.0;
  float jag = (wallFbm3(p * 24.0 + vec2(seed * 4.1, seed * 6.3)) - 0.5) * 0.68
            + (wallFbm3(p * 56.0 + vec2(seed * 8.7, -seed * 3.5)) - 0.5) * 0.34
            + (wallNoise(p * 125.0 + vec2(seed * 13.3, seed * 5.9)) - 0.5) * 0.18;
  return (baseShape - 0.84 + jag) * minHalf;
}
// Placed kinked hairline crack between two room-plane points a and b.
float wallPlacedCrack(vec2 p, vec2 a, vec2 b, float width, float seed, float aa) {
  vec2 ab = b - a;
  float len = max(length(ab), 0.001);
  vec2 dir = ab / len;
  vec2 nrm = vec2(-dir.y, dir.x);
  vec2 ap = p - a;
  float t = dot(ap, dir) / len;
  // endTaper = smoothstep(0.0, 0.10, tc) * (1.0 - smoothstep(0.85, 1.0, tc)) is 0.0 for t <= 0.0 or t >= 1.0.
  if (t <= 0.0 || t >= 1.0) return 0.0;
  float drawW = max(width, aa);
  // |kink * sin(...)| <= 0.5*(0.014 + 0.0045) = 0.00925; smoothstep cuts at perp >= drawW * 1.45.
  if (abs(dot(ap, nrm)) > 0.00925 + drawW * 1.45) return 0.0;
  float tc = clamp(t, 0.0, 1.0);
  float kink = (wallFbm3(p * 32.0 + vec2(seed * 5.3, seed * 2.1)) - 0.5) * 0.014
             + (wallNoise(p * 88.0 + vec2(seed * 9.7, -seed * 4.3)) - 0.5) * 0.0045;
  float perp = abs(dot(ap, nrm) + kink * sin(tc * 3.14159));
  if (perp >= drawW * 1.45) return 0.0;
  float subPx = clamp(width / drawW, 0.25, 1.0);
  float endTaper = smoothstep(0.0, 0.10, tc) * (1.0 - smoothstep(0.85, 1.0, tc));
  float breakMask = 0.55 + 0.45 * smoothstep(0.18, 0.58, wallNoise(p * 52.0 + vec2(seed * 3.1, 7.4)));
  return (1.0 - smoothstep(drawW * 0.35, drawW * 1.45, perp)) * endTaper * subPx * breakMask;
}
// Placed organic curved/tapered plaster scuff stroke between a and b on a wall plane (metres).
float wallPlacedStroke(vec2 p, vec2 a, vec2 b, float width, float bend, float seed, float aa) {
  vec2 ab = b - a;
  float len = max(length(ab), 0.001);
  vec2 dir = ab / len;
  vec2 nrm = vec2(-dir.y, dir.x);
  vec2 ap = p - a;
  float t = dot(ap, dir) / len;
  // End smoothsteps cut at t <= -0.04 and t >= 1.04.
  if (t <= -0.04 || t >= 1.04) return 0.0;
  float tc = clamp(t, 0.0, 1.0);
  float curve = bend * sin(tc * 3.14159);
  float taper = smoothstep(0.0, 0.14, tc) * (1.0 - smoothstep(0.86, 1.0, tc));
  float w = width * (0.45 + 0.55 * taper);
  float drawW = max(w, aa);
  // |wobble| <= 0.5 * width * 1.45 = 0.725 * width; smoothstep cuts at perp >= drawW * 1.55.
  if (abs(dot(ap, nrm) - curve) > 0.725 * width + drawW * 1.55) return 0.0;
  float wobble = (wallFbm3(p * 65.0 + vec2(seed * 4.3, seed * 7.1)) - 0.5) * (width * 1.45);
  float perp = abs(dot(ap, nrm) - curve + wobble);
  if (perp >= drawW * 1.55) return 0.0;
  float subPx = clamp(w / drawW, 0.28, 1.0);
  float breakTex = 0.42 + 0.58 * smoothstep(0.22, 0.68, wallNoise(p * 115.0 + vec2(seed * 5.7, -seed * 3.9)));
  return (1.0 - smoothstep(drawW * 0.30, drawW * 1.55, perp)) * smoothstep(-0.04, 0.06, t) * (1.0 - smoothstep(0.94, 1.04, t)) * subPx * breakTex;
}
// Placed organic spot/fleck on a wall plane (metres).
float wallPlacedDot(vec2 p, vec2 c, float rad, float soft, float seed, float pFw) {
  vec2 d = p - c;
  float aa = max(soft, pFw * 0.65);
  // |jag| <= 0.5 * rad * 0.48 = 0.24 * rad -> dist = length(d) + jag >= length(d) - 0.24 * rad.
  // smoothstep cuts at dist >= rad + aa, so length(d) >= 1.24 * rad + aa returns 0.0 before fBm.
  float rMax = 1.24 * rad + aa;
  if (dot(d, d) >= rMax * rMax) return 0.0;
  float jag = (wallFbm3(p * 95.0 + vec2(seed * 3.1, seed * 6.7)) - 0.5) * (rad * 0.48);
  float dist = length(d) + jag;
  return 1.0 - smoothstep(max(0.0, rad - aa * 0.5), rad + aa, dist);
}
// Aperiodic jittered fine plaster specks & uneven tooth (M187 2(b): zero periodic pitch or lattice).
float wallFineSpecks(vec2 p) {
  // Layer 1: sparse fine irregular dark specks (rotated 23 deg, cell 0.011 m, ~34% populated)
  mat2 rot1 = mat2(0.9205, -0.3907, 0.3907, 0.9205);
  vec2 g1 = (rot1 * p) / 0.011;
  vec2 id1 = floor(g1);
  vec2 f1 = fract(g1);
  float keep1 = step(0.66, wallHash21(id1 * 1.73 + vec2(13.1, 7.7)));
  vec2 h1 = wallHash22(id1 * 2.31 + vec2(5.4, 19.2));
  vec2 c1 = 0.28 + 0.44 * h1;
  float r1 = mix(0.10, 0.20, wallHash21(id1 * 3.19 + vec2(2.1, 11.3)));
  float d1 = length(f1 - c1);
  float speck1 = keep1 * (1.0 - smoothstep(r1 * 0.45, r1 * 1.35, d1))
               * mix(0.45, 1.0, wallHash21(id1 * 4.07 + vec2(8.3, 3.9)));

  // Layer 2: finer pinprick specks at incommensurate scale & angle (rotated 61 deg, cell 0.0067 m, ~28% populated)
  mat2 rot2 = mat2(0.4848, -0.8746, 0.8746, 0.4848);
  vec2 g2 = (rot2 * p + vec2(3.17, -1.93)) / 0.0067;
  vec2 id2 = floor(g2);
  vec2 f2 = fract(g2);
  float keep2 = step(0.72, wallHash21(id2 * 2.11 + vec2(29.3, 14.7)));
  vec2 h2 = wallHash22(id2 * 1.87 + vec2(17.9, 6.1));
  vec2 c2 = 0.28 + 0.44 * h2;
  float r2 = mix(0.10, 0.20, wallHash21(id2 * 3.71 + vec2(9.4, 21.8)));
  float d2 = length(f2 - c2);
  float speck2 = keep2 * (1.0 - smoothstep(r2 * 0.45, r2 * 1.35, d2))
               * mix(0.40, 0.95, wallHash21(id2 * 5.13 + vec2(4.2, 16.5)));

  // Uneven plaster tooth (two incommensurate rotated noise octaves modulated by slow patchiness)
  float patchEnv = 0.45 + 0.55 * wallFbm3(p * 26.0 + vec2(4.1, -6.3));
  float toothA = wallNoise(rot1 * p * 185.0 + vec2(7.3, 12.1)) - 0.5;
  float toothB = wallNoise(rot2 * p * 315.0 + vec2(-11.4, 8.9)) - 0.5;
  float tooth = (0.58 * toothA + 0.42 * toothB) * patchEnv;
  float specks = max(speck1, speck2 * 0.82) * (0.55 + 0.45 * patchEnv);
  return tooth * 0.85 - specks * 1.85;
}
// Fewer, varied-weight, varied-length irregular hairline cracks (M169(d)).
float wallShortCrack(vec2 uv, float aa) {
  float cellSize = 0.72;
  vec2 g = uv / cellSize;
  vec2 id = floor(g);
  vec2 f = fract(g);
  float crack = 0.0;
  // Max |kink| = 0.5*(0.016 + 0.0045) = 0.01025, max w = 0.00165*1.25 = 0.0020625, smoothstep cuts at 1.35*max(w, aa).
  // xReject = 0.011 + max(0.003, aa * 1.4) > 0.01025 + 1.35 * max(0.0020625, aa).
  float xReject = 0.011 + max(0.003, aa * 1.4);
  // Neighbor cell centers lie >= 0.18 cells (0.1296 m) behind the border, and max crack reach is ~0.16 m;
  // only check a neighbor along an axis when within 0.06 cells of that border.
  int iMin = (f.x < 0.06) ? -1 : 0;
  int iMax = (f.x > 0.94) ? 1 : 0;
  int jMin = (f.y < 0.06) ? -1 : 0;
  int jMax = (f.y > 0.94) ? 1 : 0;
  for (int j = jMin; j <= jMax; j++) {
    for (int i = iMin; i <= iMax; i++) {
      vec2 nid = id + vec2(float(i), float(j));
      float keep = wallHash21(nid * 3.17 + 19.4);
      if (keep < 0.66) continue;
      vec2 h = wallHash22(nid * 1.91 + 7.3);
      vec2 center = vec2(float(i), float(j)) + 0.18 + 0.64 * h;
      vec2 d = (f - center) * cellSize;
      // Coarse bounding-circle reject: max halfLen 0.135, xReject -> |d|^2 > 0.16^2 + xReject^2 cannot reach crack.
      if (dot(d, d) > 0.0256 + xReject * xReject) continue;
      // Mostly vertical/diagonal cracks (-38..+38 deg from vertical)
      float ang = (wallHash21(nid + 5.7) - 0.5) * 1.32;
      float ca = cos(ang), sa = sin(ang);
      vec2 p = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y);
      // Varied length: 4.4 cm up to 27 cm
      float halfLen = mix(0.022, 0.135, pow(wallHash21(nid + 11.3), 1.6));
      if (abs(p.y) >= halfLen || abs(p.x) > xReject) continue;
      float kink = (wallFbm3(uv * 28.0 + nid * 5.1) - 0.5) * 0.016
                 + (wallNoise(uv * 92.0 + nid * 2.3) - 0.5) * 0.0045;
      float along = abs(p.y) / halfLen;
      float endTaper = 1.0 - smoothstep(0.45, 1.0, along);
      // Hairline weight varied per crack and along the crack
      float baseW = mix(0.00055, 0.00165, pow(wallHash21(nid + 23.9), 1.8));
      float alongVar = 0.50 + 0.75 * wallNoise(uv * 26.0 + nid * 4.1);
      float w = baseW * (0.35 + 0.65 * endTaper) * alongVar;
      float drawW = max(w, aa);
      float subPx = clamp(w / drawW, 0.20, 1.0);
      float line = (1.0 - smoothstep(drawW * 0.35, drawW * 1.35, abs(p.x + kink))) * endTaper * subPx;
      float breakMask = smoothstep(0.20, 0.52, wallNoise(uv * 44.0 + nid * 9.7));
      float strength = mix(0.34, 0.80, wallHash21(nid + 31.7));
      crack = max(crack, line * breakMask * strength);
    }
  }
  return crack;
}`,
      )
      .replace(
        "wTone = dot(w, vec3(sx.a, sy.a, sz.a));",
        "wTone = 0.0; // M169(e): zero legacy wLayer peel-island mask so wBand runs whole with no clean-edged cream island",
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float wallBaseboardMask = 0.0;
  float wallBaseboardCap = 0.0;
  float wallCeilBeamMask = 0.0;
  float wallPatchRough = 0.0;
  {
    float bbH = uWallGeom.x;
    float ceilY = uWallGeom.y;
    float zBack = uWallGeom.z;
    // Wall-plane coordinates (metres) with a per-wall offset so walls do not mirror each other
    float isSidePlane = step(0.5, abs(wNormal.x));
    float wallSign = sign(wNormal.x + wNormal.z * 0.5);
    float wallU = mix(wRoom.x, wRoom.z, isSidePlane) + wallSign * 0.73;
    float wallV = wRoom.y;
    vec2 wallUV = vec2(wallU, wallV);
    float isVertWall = 1.0 - smoothstep(0.6, 0.9, abs(wNormal.y));
    float inMainRoom = step(zBack - 0.03, wRoom.z);

    // M163 3(b): Keep cornerAO on the right wall & back-right corner (V2 bears it out);
    // remove it from the left wall & back-left corner (V1 corner at x~870 is soft, not a hard dark line).
    float isRightWall = smoothstep(0.35, 0.65, -wNormal.x);
    float isBackWallFace = smoothstep(0.35, 0.65, wNormal.z);
    float distZ = min(abs(wRoom.z - uWallBounds.z), abs(wRoom.z - uWallBounds.w));
    float distRightX = abs(wRoom.x - uWallBounds.y);
    float cornerDistRight = mix(distRightX, distZ, isRightWall);
    float cornerMask = isVertWall * inMainRoom * clamp(isRightWall + isBackWallFace, 0.0, 1.0);
    float cornerTight = pow(1.0 - smoothstep(0.0, 0.22, cornerDistRight), 1.6);
    float cornerBroadSide = pow(1.0 - smoothstep(0.0, 1.45, cornerDistRight), 1.35);
    float cornerBroadBack = pow(1.0 - smoothstep(0.0, 0.85, cornerDistRight), 1.6);
    float cornerAO = cornerMask * (0.19 * cornerTight + mix(0.045 * cornerBroadBack, 0.26 * cornerBroadSide, isRightWall));

    // --- Wall plaster form & texture (M176 Call 269 Touches 1-5) ---
    // Touch 5 (critical VR/headset fix): Measure from the seat's fixed room-space eye point (0, 1.2, 0.9),
    // NOT live cameraPosition, so nothing on any wall pops, fades, or shifts under 0.3 m head motion or
    // between stereo VR eyes (0.064 m apart). V2's box (2.50..2.64 m) keeps full 1.0 detail; back wall
    // (>=2.90 m everywhere) sits cleanly at 0.0 grain/weave/speckle.
    vec2 rUV = vec2(wRoom.z, wRoom.y);
    vec2 bUV = vec2(wRoom.x, wRoom.y);
    // Keep all screen-space derivatives outside non-uniform branches.
    float wallUvAa = max(0.00045, length(fwidth(wallUV)) * 0.65);
    float bUvFw = length(fwidth(bUV));
    float rUvFw = length(fwidth(rUV));
    float bCrackAa = max(0.0005, bUvFw * 0.60);
    float rCrackAa = max(0.0005, rUvFw * 0.60);
    float rStrokeAa = max(0.00055, rUvFw * 0.65);
    float seatDist = length(vec3(0.0, 1.2, 0.9) - wRoom);
    float grainFade = 1.0 - smoothstep(2.66, 2.86, seatDist);
    float weaveFade = 1.0 - smoothstep(2.62, 2.84, seatDist);
    float speckFade = 1.0 - smoothstep(2.66, 2.86, seatDist);
    // Alcove (wRoom.z < zBack - 0.18) overwrites diffuseColor and wDH below; horizontal faces have isVertWall == 0.
    bool doVertWall = isVertWall > 0.0001 && wRoom.z >= zBack - 0.18;

    // 1. Broad multi-scale organic mottling + Touch 4 soft V1 plaster mottle (zero pepper, zero weave)
    float mottleBroad = 0.0;
    float mottleMed = 0.0;
    float patina = 1.0;
    float broadWash = 0.0;
    float vertStreaks = 0.0;
    float brownStains = 0.0;
    if (doVertWall) {
      mottleBroad = wallFbm3(wallUV * 1.45 + vec2(3.1, 1.7)) - 0.5;
      mottleMed = wallFbm3(wallUV * 4.8 + vec2(11.3, -5.2)) - 0.5;
      float mottleCloud = 0.45 + 0.55 * wallFbm3(wallUV * 2.1 + vec2(-6.4, 4.9));
      float mottleSoft = (wallFbm3(wallUV * 16.5 + vec2(7.3, -9.1)) - 0.5) * mottleCloud;
      float mottlePlaster = (wallFbm3(wallUV * 42.0 + vec2(-13.7, 5.8)) - 0.5) * mottleCloud;
      // Continuous smooth fine plaster mottle (zero-mean bounded fBm, zero thresholding -> 0.00% pepper, 0 weave)
      float mottleFine = 0.0;
      if (isBackWallFace > 0.0001) {
        mottleFine = (wallFbm3(wallUV * 96.0 + vec2(19.2, -11.4)) - 0.5) * mottleCloud;
      }
      float backSoftBoost = mix(1.0, 1.75, isBackWallFace);
      patina = 1.0 + isVertWall * (
        0.20 * mottleBroad
        + 0.12 * mottleMed
        + 0.115 * backSoftBoost * mottleSoft
        + 0.110 * backSoftBoost * mottlePlaster
        + 0.145 * isBackWallFace * mottleFine
      );

      // 2. Gravity-straight soft vertical streaks & soft stains (M184: no brown run right of door; quiet plaster in V2's box)
      float vertTaper = smoothstep(0.22, 1.25, wallV) * (1.0 - 0.10 * smoothstep(ceilY - 0.10, ceilY, wallV));
      if (vertTaper > 0.0001) {
        float dripWarpMed = (wallFbm3(vec2(wallU * 1.8, wallV * 1.1) + vec2(5.4, 2.1)) - 0.5) * 0.028;
        float dripWarpFine = (wallFbm3(vec2(wallU * 4.2, wallV * 1.6) + vec2(-3.1, 7.2)) - 0.5) * 0.011;
        float broadWashCol = wallFbm3(vec2((wallU + dripWarpMed * 1.4) * 2.4, wallV * 0.42 + 2.1));
        float broadWashBlob = wallFbm3(vec2(wallU * 2.2 - 3.7, wallV * 1.65 + 0.8));
        float streakColMed = wallFbm3(vec2((wallU + dripWarpMed) * 5.8, wallV * 0.34 + 1.3));
        float streakColFine = wallFbm3(vec2((wallU + dripWarpFine) * 16.5, wallV * 0.65 - 2.7));
        float streakEnv = smoothstep(0.32, 0.64, wallFbm3(vec2(wallU * 1.25 + 6.7, wallV * 0.50 + 1.8)));
        // Softly calm generic heavy washes over V2's smooth plaster zone and right of the door (V1 has faint mottle there, no run)
        float v2CalmZone = isRightWall * inMainRoom
                         * smoothstep(0.18, 0.44, wRoom.z) * (1.0 - smoothstep(1.36, 1.62, wRoom.z))
                         * smoothstep(0.86, 1.06, wRoom.y);
        float rodCalmZone = isBackWallFace * inMainRoom
                          * smoothstep(1.26, 1.44, wRoom.x) * smoothstep(1.58, 1.86, wRoom.y);
        float washAtten = (1.0 - 0.82 * v2CalmZone) * (1.0 - 0.78 * rodCalmZone);
        broadWash = isVertWall * vertTaper * washAtten * (
          0.56 * pow(smoothstep(0.42, 0.72, broadWashCol), 1.15)
          + 0.44 * pow(smoothstep(0.46, 0.75, broadWashBlob), 1.25)
        );
        vertStreaks = isVertWall * vertTaper * washAtten * (
          0.42 * (0.35 + 0.65 * streakEnv) * pow(smoothstep(0.47, 0.72, streakColMed), 1.30)
          + 0.28 * (0.25 + 0.75 * streakEnv) * pow(smoothstep(0.50, 0.74, streakColFine), 1.45)
        );
        // Soft dappled brown age stains across side walls & back-left (calm right of door & in V2's smooth plaster)
        float brownCluster = smoothstep(0.44, 0.70, wallFbm3(wallUV * vec2(1.8, 1.35) + vec2(-4.2, 2.8)));
        if (brownCluster > 0.0001) {
          float brownDapple = wallFbm3(vec2((wallU + dripWarpMed * 0.8) * 6.5, wallV * 2.5 + 3.1));
          brownStains = isVertWall * vertTaper * washAtten * brownCluster * pow(smoothstep(0.46, 0.74, brownDapple), 1.25);
        }
      }
    }

    // M184 Item 1: V2's own stains and streaks on the right wall (placed by eye against V2, quiet wall between)
    float onRightBack = isRightWall * inMainRoom;
    float rightGate = step(0.5, onRightBack);
    float v2SoftStains = 0.0;
    if (onRightBack > 0.0001) {
      // M187 2(a): Localized organic stain at upper left of V2 (~70 px wide in V2, soft upper end well below ceiling)
      // with drip point near (1905,205) -> rUV (0.643, 1.508)
      float v2UpperLeftStain = 0.0;
      if (rUV.y > 1.450) {
        float v2ULBody = 0.0;
        if (rUV.y > 1.495) {
          vec2 ulD = rUV - vec2(0.642, 1.645);
          float ulDiag = ulD.x * 0.94 - ulD.y * 0.34;
          float ulAlong = ulD.x * 0.34 + ulD.y * 0.94;
          float ulWarpDiag = (wallFbm3(rUV * 8.5 + vec2(1.7, -3.1)) - 0.5) * 0.044;
          float ulWarpAlong = (wallFbm3(rUV * 6.5 + vec2(-2.9, 4.3)) - 0.5) * 0.056;
          float ulDiagW = ulDiag + ulWarpDiag;
          float ulAlongW = ulAlong + ulWarpAlong;
          // Across: ~0.11 m FWHM (~60-70 px in V2) with gentle taper toward upper end; Along: soft upper end fading out by y ~ 1.98 m
          float ulHalfW = mix(0.064, 0.048, smoothstep(-0.08, 0.24, ulAlongW));
          v2ULBody = exp(-pow(ulDiagW / ulHalfW, 2.0))
                   * exp(-pow(max(0.0, -ulAlongW - 0.055) / 0.058, 2.0))
                   * exp(-pow(max(0.0, ulAlongW - 0.095) / 0.125, 2.0))
                   * smoothstep(1.495, 1.560, rUV.y);
        }
        // Narrow soft drip tongue descending through (0.643, 1.508) down to ~1.455
        float dripCenterZ = 0.640 + 0.20 * (1.535 - rUV.y);
        float v2ULDrip = exp(-pow((rUV.x - dripCenterZ) / 0.013, 2.0))
                       * smoothstep(1.450, 1.490, rUV.y) * (1.0 - smoothstep(1.560, 1.615, rUV.y));
        float ulEnv = clamp(max(v2ULBody * 0.94, v2ULDrip * 0.78), 0.0, 1.0);
        if (ulEnv > 0.0001) {
          float ulTex = 0.54 + 0.46 * wallFbm3(rUV * 16.0 + vec2(2.7, -4.3));
          v2UpperLeftStain = onRightBack * ulEnv * ulTex;
        }
      }
      // Two soft vertical streaks on right of V2: x 2270..2280 and x 2300..2330
      float v2Streak1 = 0.0;
      if (rUV.y > 1.02 && rUV.y < 1.82) {
        float v2S1Z = 1.222 - 0.165 * (rUV.y - 1.386) + (wallFbm3(vec2(rUV.x * 6.0, rUV.y * 4.5)) - 0.5) * 0.015;
        float s1Env = onRightBack * exp(-pow((rUV.x - v2S1Z) / 0.016, 2.0))
                    * smoothstep(1.02, 1.18, rUV.y) * (1.0 - smoothstep(1.66, 1.82, rUV.y))
                    * (0.38 + 0.62 * exp(-pow((rUV.y - 1.36) / 0.075, 2.0)) + 0.25 * smoothstep(1.44, 1.64, rUV.y));
        if (s1Env > 0.0001) {
          v2Streak1 = s1Env * (0.48 + 0.52 * wallFbm3(vec2(rUV.x * 26.0, rUV.y * 7.5) + vec2(1.4, -3.2)));
        }
      }
      float v2Streak2 = 0.0;
      if (rUV.y > 1.02 && rUV.y < 1.84) {
        float v2S2Z = 1.278 - 0.140 * (rUV.y - 1.386) + (wallFbm3(vec2(rUV.x * 5.0, rUV.y * 3.8) + vec2(3.1, 1.7)) - 0.5) * 0.018;
        float s2Env = onRightBack * exp(-pow((rUV.x - v2S2Z) / 0.032, 2.0))
                    * smoothstep(1.02, 1.22, rUV.y) * (1.0 - smoothstep(1.68, 1.84, rUV.y))
                    * (0.38 + 0.62 * smoothstep(1.26, 1.56, rUV.y));
        if (s2Env > 0.0001) {
          v2Streak2 = s2Env * (0.52 + 0.48 * wallFbm3(vec2(rUV.x * 20.0, rUV.y * 6.2) + vec2(-2.9, 4.1)));
        }
      }
      v2SoftStains = clamp(v2UpperLeftStain * 0.58 + v2Streak1 * 0.44 + v2Streak2 * 0.64, 0.0, 0.72);
    }

    // 3. Placed V1 chips & marks (M176 Touches 1 & 2, M184 Item 4 soft grey-lilac flakes)
    float aboveBb = smoothstep(bbH + 0.05, bbH + 0.18, wallV);
    float allowScatter = isVertWall * inMainRoom * (1.0 - step(0.15, isRightWall))
                       * (1.0 - step(0.15, isBackWallFace) * step(1.20, wRoom.x))
                       * (1.0 - smoothstep(0.55, 0.85, wNormal.x));
    float scatterSdf = 1.0;
    float scatterSdfShift = 1.0;
    if (allowScatter > 0.0001 && aboveBb > 0.0001) {
      scatterSdf = mix(1.0, wallChipSdf(wallUV), allowScatter);
      // scatterSdfShift only feeds rimInnerDark/rimOuterLight, which cut at rimSdf <= 0.007 m.
      if (scatterSdf < 0.02) {
        scatterSdfShift = mix(1.0, wallChipSdf(wallUV + vec2(-0.0045, 0.0055)), allowScatter);
      }
    }

    float onBackRight = isBackWallFace * inMainRoom;
    float backGate = step(0.5, onBackRight);

    float sdfChip1 = 1.0;
    float maskChip1 = 0.0;
    float maskChip1DarkFlake = 0.0;
    float chip1UnderShadow = 0.0;
    float sdfTopPeel = 1.0;
    float maskTopPeel = 0.0;
    float topPeelUnderShadow = 0.0;
    float sdfCasingPeel = 1.0;
    float maskCasingPeel = 0.0;
    float casingRightEdge = 0.0;
    float maskCasingFleck = 0.0;
    float casingCracks = 0.0;
    float maskMarkMid = 0.0;
    if (backGate > 0.5) {
      // M184 Item 4: chip1 (~x 2137..2178, y 278..312 -> bUV ~(1.996, 1.879))
      // Soft ragged grey-lilac flake (soft feathered edge, NO cut-out step) + soft dark flaking along left/upper-left edge.
      sdfChip1 = min(
        wallRaggedFlake(bUV, vec2(1.994, 1.878), vec2(0.054, 0.035), 0.22, 1.7),
        wallRaggedFlake(bUV, vec2(1.968, 1.868), vec2(0.032, 0.027), -0.15, 2.3)
      );
      maskChip1 = isVertWall * inMainRoom * smoothstep(0.011, -0.008, sdfChip1);
      // Soft dark flaking hugging the left & upper-left edge of chip1 (as in V1, no detached top-right bar)
      float sdfChip1FlakeUL = min(
        wallRaggedFlake(bUV, vec2(1.946, 1.902), vec2(0.022, 0.010), 0.30, 11.4),
        min(
          wallRaggedFlake(bUV, vec2(1.942, 1.880), vec2(0.011, 0.016), -0.08, 12.7),
          wallRaggedFlake(bUV, vec2(1.944, 1.858), vec2(0.010, 0.010), 0.15, 13.9)
        )
      );
      maskChip1DarkFlake = smoothstep(0.009, -0.005, sdfChip1FlakeUL) * (1.0 - maskChip1 * 0.50);
      // Subtle dark torn shadow streak just below-left of chip1 (as in V1)
      if (bUV.y > 1.805 && bUV.y < 1.915) {
        float c1Env = exp(-pow((bUV.x - 1.942) / 0.024, 2.0))
                    * smoothstep(1.805, 1.855, bUV.y) * (1.0 - smoothstep(1.875, 1.915, bUV.y));
        if (c1Env > 0.0001) {
          chip1UnderShadow = c1Env * (0.45 + 0.55 * wallFbm3(bUV * 36.0 + vec2(3.1, 7.2))) * (1.0 - maskChip1 * 0.7);
        }
      }

      // M187 2(c): Top peel — pale V1-toned flake in THREE pieces with ragged readable edges + soft shade under it.
      float sdfTopLobe1 = wallRaggedFlake(bUV, vec2(2.138, 2.468), vec2(0.032, 0.026), -0.25, 4.1);
      float sdfTopBody  = wallRaggedFlake(bUV, vec2(2.118, 2.408), vec2(0.052, 0.030), -0.48, 5.3);
      float sdfTopTongue = wallRaggedFlake(bUV, vec2(2.050, 2.360), vec2(0.022, 0.038), 0.45, 6.7);
      sdfTopPeel = min(min(sdfTopLobe1, sdfTopBody), sdfTopTongue);
      maskTopPeel = isVertWall * inMainRoom * smoothstep(0.0045, -0.0035, sdfTopPeel);
      // Soft underside shade falling just below/lower-right of the torn flake pieces (as in V1, no hard black outline)
      if (maskTopPeel < 0.9999) {
        vec2 bUVTopSh = bUV + vec2(-0.0075, 0.0135);
        float sdfTopPeelSh = min(
          min(
            wallRaggedFlake(bUVTopSh, vec2(2.138, 2.468), vec2(0.032, 0.026), -0.25, 4.1),
            wallRaggedFlake(bUVTopSh, vec2(2.118, 2.408), vec2(0.052, 0.030), -0.48, 5.3)
          ),
          wallRaggedFlake(bUVTopSh, vec2(2.050, 2.360), vec2(0.022, 0.038), 0.45, 6.7)
        );
        if (sdfTopPeelSh < 0.014) {
          topPeelUnderShadow = (1.0 - maskTopPeel)
                             * smoothstep(0.014, -0.005, sdfTopPeelSh)
                             * (0.65 + 0.35 * wallFbm3(bUV * 48.0 + vec2(4.3, -2.7)));
        }
      }

      // Touch 1c: Casing peel — ONE ragged grey-lilac patch hugging the casing's right edge down beside
      // the jamb (~x 1897..1927, y 155..250 -> bUV x 1.305..1.380, y 1.98..2.20), widening above the
      // corner (~x 1865..1925, y 118..160 -> bUV x 1.235..1.380, y 2.19..2.29); NO clean round disc,
      // NO near-black strip; small white fleck around (1905,212) -> bUV (1.356, 2.065); TWO cracks
      // leaving top right ~(1918,118) -> bUV (1.361, 2.286) up to (1.377, 2.426) and left to (1.243, 2.300).
      float casingJambPart = wallRaggedFlake(bUV, vec2(1.344, 2.095), vec2(0.044, 0.108), 0.03, 7.3);
      float casingCornerPart = wallPlacedChip(bUV, vec2(1.318, 2.235), vec2(0.072, 0.048), -0.22, 8.9);
      float casingTopTip = wallRaggedFlake(bUV, vec2(1.348, 2.264), vec2(0.030, 0.026), 0.14, 9.5);
      sdfCasingPeel = min(min(casingJambPart, casingCornerPart), casingTopTip);
      maskCasingPeel = isVertWall * inMainRoom * smoothstep(0.008, -0.006, sdfCasingPeel);
      // Subtle thin dark outer peel line along the jagged right border of the casing peel (NOT a black strip)
      casingRightEdge = (1.0 - maskCasingPeel) * smoothstep(0.0065, 0.0005, sdfCasingPeel)
                      * smoothstep(1.342, 1.368, bUV.x);
      // Small white fleck inside casing peel around (1905, 212) -> bUV (1.356, 2.065)
      float sdfCasingFleck = wallRaggedFlake(bUV, vec2(1.356, 2.065), vec2(0.009, 0.022), -0.08, 10.2);
      maskCasingFleck = smoothstep(0.0035, -0.0020, sdfCasingFleck);
      // Two hairline cracks leaving casing peel top-right (1.361, 2.286)
      float casingCrackUp = wallPlacedCrack(bUV, vec2(1.361, 2.282), vec2(1.377, 2.432), 0.0014, 15.1, bCrackAa);
      float casingCrackLeft = wallPlacedCrack(bUV, vec2(1.361, 2.286), vec2(1.240, 2.302), 0.0013, 16.3, bCrackAa);
      casingCracks = clamp(casingCrackUp + casingCrackLeft, 0.0, 1.0);

      // Touch 2: Additional V1 dark ragged marks + ragged chips 2 & 3 on right wall
      // Mark B: small dark ragged crescent/arch mark at ~(1975,105)..(1990,115) -> back wall bUV (1.515, 2.304)
      float sdfMarkMid = min(
        wallRaggedFlake(bUV, vec2(1.515, 2.309), vec2(0.018, 0.006), -0.18, 17.4),
        wallRaggedFlake(bUV, vec2(1.528, 2.300), vec2(0.007, 0.011), 0.35, 18.2)
      );
      maskMarkMid = smoothstep(0.0060, -0.0025, sdfMarkMid);
    }

    // Right wall V1 group (projected past back-right corner onto right wall, >1.5 m from V2's box):
    // chip2 tall grey-lilac (2389,220..2429,307), chip3 large patch (2568,367..down past y 480),
    // and Mark A: far-right dark ragged patch ~(2550,80)..(2605,125) -> rUV (-1.548, 2.147)
    float sdfChip2 = 1.0;
    float sdfChip2Sh = 1.0;
    float sdfChip3 = 1.0;
    float sdfChip3Sh = 1.0;
    float maskMarkFar = 0.0;
    float markFarArch = 0.0;
    float markFarDot = 0.0;
    if (rightGate > 0.5) {
      if (aboveBb > 0.0001) {
        vec2 rUVSh = rUV + vec2(-0.0045, 0.0055);
        sdfChip2 = wallRaggedFlake(rUV, vec2(-1.873, 1.920), vec2(0.068, 0.114), -0.06, 2.9);
        // Shifted SDFs only feed rimInnerDark/rimOuterLight, which cut at rimSdf <= 0.007 m.
        if (sdfChip2 < 0.02) {
          sdfChip2Sh = wallRaggedFlake(rUVSh, vec2(-1.873, 1.920), vec2(0.068, 0.114), -0.06, 2.9);
        }
        sdfChip3 = wallRaggedFlake(rUV, vec2(-1.365, 1.445), vec2(0.102, 0.165), 0.08, 6.2);
        if (sdfChip3 < 0.02) {
          sdfChip3Sh = wallRaggedFlake(rUVSh, vec2(-1.365, 1.445), vec2(0.102, 0.165), 0.08, 6.2);
        }
      }
      float sdfMarkFar = min(
        wallRaggedFlake(rUV, vec2(-1.548, 2.140), vec2(0.058, 0.018), 0.34, 19.7),
        wallRaggedFlake(rUV, vec2(-1.572, 2.152), vec2(0.026, 0.014), -0.15, 20.3)
      );
      maskMarkFar = smoothstep(0.006, -0.003, sdfMarkFar);
      markFarArch = clamp(
        wallPlacedCrack(rUV, vec2(-1.590, 2.148), vec2(-1.572, 2.212), 0.0016, 21.1, rCrackAa)
        + wallPlacedCrack(rUV, vec2(-1.572, 2.212), vec2(-1.515, 2.192), 0.0015, 22.4, rCrackAa),
        0.0, 1.0
      );
      markFarDot = smoothstep(0.003, -0.0015, wallRaggedFlake(rUV, vec2(-1.536, 2.060), vec2(0.005, 0.009), 0.1, 23.6));
    }

    // Combine scattered chips (if any) + darker right-wall V1 patches (chip2 + chip3)
    float darkChipSdf = min(sdfChip2, sdfChip3);
    float darkChipSdfSh = min(sdfChip2Sh, sdfChip3Sh);
    float rimSdf = min(scatterSdf, darkChipSdf);
    float rimSdfShift = min(scatterSdfShift, darkChipSdfSh);

    float maskScatterChip = isVertWall * inMainRoom * smoothstep(0.002, -0.003, scatterSdf) * aboveBb;
    float maskDarkChip = isVertWall * inMainRoom * smoothstep(0.002, -0.003, darkChipSdf) * aboveBb;
    float maskLightChip = clamp(max(maskChip1, maskTopPeel), 0.0, 1.0) * aboveBb;
    float patchMask = clamp(max(max(maskScatterChip, maskDarkChip), max(maskLightChip, maskCasingPeel)), 0.0, 1.0);

    // Directional relief rims ONLY on scattered chips and chip2/chip3 (NOT on chip1, top peel, or casing peel!)
    float rimActive = clamp(max(maskScatterChip, maskDarkChip), 0.0, 1.0);
    float rimInnerDark = rimActive * smoothstep(-0.009, 0.001, rimSdf) * smoothstep(-0.001, 0.005, rimSdfShift - rimSdf);
    float rimOuterLight = isVertWall * inMainRoom * (1.0 - patchMask) * (1.0 - smoothstep(0.0, 0.007, rimSdf))
                        * smoothstep(-0.001, 0.005, rimSdf - rimSdfShift) * aboveBb;
    float patchInnerTex = 1.0;
    if (patchMask > 0.0001) {
      patchInnerTex = 0.94 + 0.12 * wallFbm3(wallUV * 38.0 + vec2(4.2, 8.9));
    }
    wallPatchRough = patchMask;

    // 4. Fewer, varied-weight, varied-length irregular hairline cracks (M169(d))
    float crackEnv = isVertWall * inMainRoom * smoothstep(bbH + 0.04, bbH + 0.15, wallV);
    float shortCrack = 0.0;
    if (crackEnv > 0.0001) {
      shortCrack = crackEnv * wallShortCrack(wallUV, wallUvAa);
    }

    // 5. M184 Items 1 & 2: V2's own sharp marks placed on the right wall at V2's exact places; ZERO random dabs on any wall!
    float v2MarksDark = 0.0;
    float v2MarksSoft = 0.0;
    if (rightGate > 0.5 && rUV.x > 0.35 && rUV.x < 1.38 && rUV.y > 1.04 && rUV.y < 1.76) {
      // (a) Spatter and hooked scuff at (2092,175,2115,265) -> rUV z 0.952..0.982, y 1.390..1.528
      float sp1 = wallPlacedStroke(rUV, vec2(0.957, 1.524), vec2(0.954, 1.506), 0.0020, 0.0018, 31.1, rStrokeAa);
      float sp2 = wallPlacedStroke(rUV, vec2(0.958, 1.522), vec2(0.973, 1.494), 0.0022, -0.0024, 32.3, rStrokeAa);
      if (sp1 > 0.0 || sp2 > 0.0) {
        float spBreak = smoothstep(0.24, 0.62, wallNoise(rUV * 170.0 + vec2(9.2, -4.1)));
        sp1 *= (0.45 + 0.55 * spBreak);
        sp2 *= (0.40 + 0.60 * spBreak);
      }
      float spDots = max(
        max(wallPlacedDot(rUV, vec2(0.962, 1.514), 0.0025, 0.0011, 33.1, rUvFw),
            wallPlacedDot(rUV, vec2(0.969, 1.501), 0.0022, 0.0010, 33.7, rUvFw)),
        max(wallPlacedDot(rUV, vec2(0.975, 1.490), 0.0019, 0.0009, 34.2, rUvFw),
            max(wallPlacedDot(rUV, vec2(0.957, 1.505), 0.0022, 0.0010, 34.8, rUvFw),
                wallPlacedDot(rUV, vec2(0.966, 1.509), 0.0017, 0.0009, 35.1, rUvFw)))
      );
      float hkTop = wallPlacedStroke(rUV, vec2(0.970, 1.451), vec2(0.973, 1.441), 0.0025, -0.0012, 35.4, rStrokeAa);
      float hkMid = wallPlacedStroke(rUV, vec2(0.972, 1.438), vec2(0.962, 1.425), 0.0020, 0.0020, 36.1, rStrokeAa);
      float hkBot = wallPlacedStroke(rUV, vec2(0.962, 1.425), vec2(0.977, 1.395), 0.0029, -0.0072, 36.9, rStrokeAa);
      float hkDots = max(
        wallPlacedDot(rUV, vec2(0.959, 1.429), 0.0020, 0.0010, 37.3, rUvFw),
        max(wallPlacedDot(rUV, vec2(0.965, 1.404), 0.0028, 0.0011, 37.9, rUvFw),
            wallPlacedDot(rUV, vec2(0.980, 1.394), 0.0019, 0.0009, 38.4, rUvFw))
      );
      float markSpatterHook = clamp(max(max(sp1, sp2), spDots) * 0.96 + max(max(hkTop, hkMid), max(hkBot, hkDots)) * 0.98, 0.0, 1.0);

      // (b) Scuff of two or three thin leaning strokes at (1858,248,1885,302) -> rUV z 0.580..0.620, y 1.344..1.434
      float ln1 = wallPlacedStroke(rUV, vec2(0.594, 1.348), vec2(0.616, 1.428), 0.0028, -0.0028, 41.2, rStrokeAa);
      float ln2 = wallPlacedStroke(rUV, vec2(0.588, 1.362), vec2(0.606, 1.418), 0.0023, 0.0022, 42.5, rStrokeAa);
      float ln3 = wallPlacedStroke(rUV, vec2(0.583, 1.382), vec2(0.592, 1.404), 0.0024, 0.0010, 43.1, rStrokeAa);
      float lnSmudge = wallPlacedDot(rUV, vec2(0.598, 1.385), 0.010, 0.008, 43.8, rUvFw) * 0.28;
      float lnRaw = max(max(ln1 * 0.78, ln2 * 0.60), max(ln3 * 0.56, lnSmudge));
      float markLeanScuff = 0.0;
      if (lnRaw > 0.0001) {
        float lnBreak = 0.35 + 0.65 * smoothstep(0.22, 0.68, wallFbm3(rUV * 85.0 + vec2(-3.1, 6.4)));
        markLeanScuff = clamp(lnRaw * lnBreak, 0.0, 0.82);
      }

      // (c) One thin hooked stroke at (2015,383,2022,413) -> rUV z 0.885..0.896, y 1.138..1.192
      float markThinHook = wallPlacedStroke(rUV, vec2(0.889, 1.140), vec2(0.888, 1.190), 0.0017, 0.0040, 44.7, rStrokeAa) * 0.72;

      // (d) Small strokes at (2033,234,2050,269) -> rUV z 0.872..0.892, y 1.390..1.445
      float sm1 = wallPlacedStroke(rUV, vec2(0.881, 1.424), vec2(0.888, 1.442), 0.0025, 0.0010, 45.3, rStrokeAa);
      float sm2 = wallPlacedStroke(rUV, vec2(0.874, 1.392), vec2(0.879, 1.407), 0.0026, -0.0008, 46.1, rStrokeAa);
      float smDot = wallPlacedDot(rUV, vec2(0.880, 1.414), 0.0016, 0.0010, 46.8, rUvFw);
      float markSmallStrokes = clamp(max(sm1 * 0.76, max(sm2 * 0.80, smDot * 0.48)), 0.0, 0.84);

      // (e) Thin faint stroke at (2051,138,2059,183) -> rUV z 0.864..0.886, y 1.528..1.598
      float fnStr = wallPlacedStroke(rUV, vec2(0.866, 1.597), vec2(0.884, 1.530), 0.0015, -0.0014, 47.4, rStrokeAa) * 0.44;
      float fnTip = wallPlacedDot(rUV, vec2(0.884, 1.531), 0.0023, 0.0012, 48.2, rUvFw) * 0.68;
      float markFaintStroke = max(fnStr, fnTip);

      // (f) Small round spot at (2139,122,2151,134) -> rUV (1.000, 1.601)
      float spotDot = wallPlacedDot(rUV, vec2(1.000, 1.601), 0.0088, 0.0042, 49.6, rUvFw);
      float markRoundSpot = 0.0;
      if (spotDot > 0.0001) {
        float spotTex = 0.72 + 0.28 * wallFbm3(rUV * 140.0 + vec2(3.3, -5.1));
        markRoundSpot = spotDot * 0.44 * spotTex;
      }

      // (g) Thin dashes at (1827,120,1832,152) -> rUV z 0.486..0.498, y 1.610..1.664
      float dsh1 = wallPlacedStroke(rUV, vec2(0.488, 1.662), vec2(0.491, 1.645), 0.0017, 0.0006, 50.3, rStrokeAa);
      float dsh2 = wallPlacedStroke(rUV, vec2(0.494, 1.631), vec2(0.497, 1.612), 0.0017, -0.0005, 51.1, rStrokeAa);
      float markThinDashes = max(dsh1, dsh2) * 0.42;

      v2MarksDark = clamp(max(markSpatterHook, max(markSmallStrokes, markThinHook)), 0.0, 1.0);
      v2MarksSoft = clamp(max(max(markLeanScuff, markFaintStroke), max(markRoundSpot, markThinDashes)), 0.0, 0.85);
    }

    // 6. M184 Item 1: Quiet smooth plaster in V2's box + fine dotted grain at lower right of V2
    float microGrain = 0.0;
    float finePore = 0.0;
    float fineSpeckGrain = 0.0;
    float v2LowerRightEnv = onRightBack
                          * smoothstep(0.90, 1.16, rUV.x) * (1.0 - smoothstep(1.40, 1.58, rUV.x))
                          * smoothstep(0.94, 1.10, rUV.y) * (1.0 - smoothstep(1.30, 1.50, rUV.y));
    if (doVertWall) {
      if (grainFade > 0.0001) {
        microGrain = (wallNoise(wallUV * 220.0 + vec2(5.1, 13.7)) - 0.5) * 2.0;
        finePore = (wallNoise(wallUV * 410.0 + vec2(19.3, 7.2)) - 0.5) * 2.0;
      }
      // M187 2(b): Aperiodic uneven plaster tooth & fine irregular specks at lower right of V2 (zero fixed pitch / lattice)
      if (v2LowerRightEnv > 0.0001 && weaveFade > 0.0001) {
        fineSpeckGrain = wallFineSpecks(rUV);
      }
    }
    float localGrain = 0.008 * microGrain * grainFade
                     + 0.006 * finePore * grainFade
                     + 0.055 * fineSpeckGrain * v2LowerRightEnv * weaveFade;
    float weaveFactor = 1.0 + isVertWall * localGrain;

    // Soft lower-wall scuffing & warm age patina rising gently above baseboard molding (bbH..0.95 m)
    float mainVertMask = isVertWall * inMainRoom;
    float lowerZone = mainVertMask * smoothstep(bbH - 0.005, bbH + 0.018, wallV) * (1.0 - smoothstep(bbH + 0.06, 0.95, wallV));
    float lowerScuff = 0.0;
    if (lowerZone > 0.0001) {
      float scuffBroad = wallFbm3(wallUV * vec2(4.2, 5.1) + vec2(2.3, 7.1));
      float scuffFine = wallNoise(wallUV * vec2(24.0, 16.0) + vec2(9.1, 3.7));
      lowerScuff = lowerZone * (0.48 * smoothstep(0.35, 0.82, scuffBroad) + 0.52 * smoothstep(0.50, 0.88, scuffFine));
    }
    float lowerPatinaGrad = mainVertMask * smoothstep(bbH - 0.005, bbH + 0.015, wallV) * pow(1.0 - smoothstep(bbH, 0.72, wallV), 1.5);

    // Subtle contact shadow immediately above baseboard & crown shadow at ceiling junction (y > ceilY - 0.075)
    float aboveBbShadow = smoothstep(bbH - 0.002, bbH + 0.008, wallV) * (1.0 - smoothstep(bbH + 0.008, bbH + 0.042, wallV)) * step(zBack - 0.015, wRoom.z);
    float crownShadow = smoothstep(ceilY - 0.075, ceilY - 0.004, wallV) * (1.0 - smoothstep(0.50, 0.80, abs(wNormal.y)));

    // Apply albedo modulations (strictly multiplicative, zero centerLift, zero self-emission at ?lamp=0)
    diffuseColor.rgb *= patina * weaveFactor * (1.0 - 0.085 * lowerScuff - 0.14 * aboveBbShadow - 0.16 * crownShadow);
    // Soft plaster washes, gentle vertical streaks, & V2's placed upper-left stain + right vertical streaks
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.54, 0.46, 0.37), clamp(broadWash * 0.46 + vertStreaks * 0.42 + v2SoftStains, 0.0, 0.62));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.46, 0.38, 0.29), clamp(brownStains * 0.44, 0.0, 0.42));

    // Placed & sparse chipped-rim patches (strictly multiplicative in wall luminance -> zero at ?lamp=0):
    float wallLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    // M184 Item 4: Cool grey-lilac plaster flake for chip1; M187 2(c): paler V1 warm-grey flake for Top Peel
    vec3 lightPatchCol = vec3(wallLuma * 1.23, wallLuma * 1.35, wallLuma * 1.86) * patchInnerTex;
    vec3 topPeelCol = vec3(wallLuma * 1.34, wallLuma * 1.40, wallLuma * 1.54) * patchInnerTex;
    // Casing peel: cool grey-lilac of the disc's tone (~7-11 L darker than wall, NO black strip)
    vec3 casingPatchCol = mix(diffuseColor.rgb, vec3(wallLuma * 0.84, wallLuma * 0.87, wallLuma * 1.02), 0.78) * patchInnerTex;
    vec3 midPatchCol = diffuseColor.rgb * vec3(0.92, 0.96, 1.24) * patchInnerTex;
    vec3 darkPatchCol = diffuseColor.rgb * vec3(0.58, 0.62, 0.90) * patchInnerTex;

    diffuseColor.rgb = mix(diffuseColor.rgb, midPatchCol, maskScatterChip * 0.92);
    diffuseColor.rgb = mix(diffuseColor.rgb, casingPatchCol, maskCasingPeel * 0.90);
    diffuseColor.rgb = mix(diffuseColor.rgb, darkPatchCol, maskDarkChip * 0.94);
    diffuseColor.rgb = mix(diffuseColor.rgb, lightPatchCol, maskChip1 * aboveBb * 0.90);
    diffuseColor.rgb = mix(diffuseColor.rgb, topPeelCol, maskTopPeel * aboveBb * 0.80);
    diffuseColor.rgb *= (1.0 - 0.28 * topPeelUnderShadow * aboveBb);
    // Small white plaster fleck inside casing peel around (1905, 212)
    vec3 fleckCol = mix(diffuseColor.rgb, vec3(wallLuma * 1.62, wallLuma * 1.66, wallLuma * 1.74), 0.88);
    diffuseColor.rgb = mix(diffuseColor.rgb, fleckCol, maskCasingFleck * 0.94);

    // Directional relief rims on scattered & chip2/chip3 only; NO rim or outline on chip1 or top peel
    diffuseColor.rgb *= (1.0 - 0.42 * rimInnerDark);
    diffuseColor.rgb *= (1.0 + 0.14 * rimOuterLight);
    // Chip1 soft upper-left dark flaking & soft under-left shadow
    float flakeTex = 1.0;
    if ((maskChip1DarkFlake + maskMarkFar + markFarArch + markFarDot + maskMarkMid) > 0.0001) {
      flakeTex = 0.68 + 0.32 * wallFbm3(wallUV * 72.0 + vec2(2.4, -4.1));
    }
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.32, 0.25, 0.21), clamp(maskChip1DarkFlake * 0.72 * flakeTex + chip1UnderShadow * 0.24, 0.0, 0.76));
    // Casing peel subtle thin dark right border & two hairline cracks
    diffuseColor.rgb *= (1.0 - 0.24 * casingRightEdge);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.34, 0.28, 0.23), casingCracks * 0.68);
    // Touch 2: additional V1 dark ragged marks (far-right patch + arch/dot, mid-upper mark)
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.36, 0.28, 0.22), clamp((maskMarkFar * 0.58 + markFarArch * 0.46 + markFarDot * 0.54 + maskMarkMid * 0.56) * flakeTex, 0.0, 0.74));

    // Varied-weight hairline cracks & V2's placed sharp/soft marks (zero random dabs on any wall)
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.36, 0.30, 0.25), shortCrack * 0.68);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.24, 0.17, 0.13), v2MarksDark * 0.84);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.34, 0.28), v2MarksSoft * 0.68);

    // Architectural corner AO (right wall / back-right corner only) & lower-wall patina
    diffuseColor.rgb *= vec3(1.0 - cornerAO * 0.95, 1.0 - cornerAO * 1.00, 1.0 - cornerAO * 1.06);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.89, 0.86, 0.81), lowerPatinaGrad);

    // Procedural plaster relief normal gradient (exclude soft light flakes from sharp height step)
    float hardPatchMask = clamp(max(maskScatterChip, maskDarkChip), 0.0, 1.0);
    float procH = (0.0014 * mottleMed - 0.0026 * hardPatchMask - 0.0012 * shortCrack) * isVertWall;
    wDH += vec2(dFdx(procH), dFdy(procH));

    // Pass 8 / M163 3(c): Soft, purely albedo-modulated contact AO behind shelf, calendar, and wall phone (+ cord).
    // Calendar AO is gated to behind/right/under the calendar so it does not darken box (12,610,52,690) left of it.
    float propAO = 0.0;
    float isLeftWall = smoothstep(0.55, 0.85, wNormal.x) * (1.0 - smoothstep(0.03, 0.12, abs(wRoom.x - uWallBounds.x)));
    if (isLeftWall > 0.001) {
      vec2 dBoard = max(abs(vec2(wRoom.z - uShelfContact.x, wRoom.y - uShelfContact.y)) - uShelfContact.zw, 0.0);
      float boardTight = exp(-pow(length(dBoard) / 0.038, 1.5)) * 0.24;
      float underZ = 1.0 - smoothstep(uShelfContact.z - 0.02, uShelfContact.z + 0.06, abs(wRoom.z - uShelfContact.x));
      float belowBoard = uShelfContact.y - uShelfContact.w - wRoom.y;
      float boardUnder = underZ * smoothstep(-0.015, 0.012, belowBoard) * exp(-pow(max(belowBoard, 0.0) / 0.115, 1.45)) * 0.22;
      vec2 dB1 = max(abs(vec2(wRoom.z - uShelfBrackets.x, wRoom.y - uShelfBrackets.z)) - vec2(0.018, uShelfBrackets.w), 0.0);
      vec2 dB2 = max(abs(vec2(wRoom.z - uShelfBrackets.y, wRoom.y - uShelfBrackets.z)) - vec2(0.018, uShelfBrackets.w), 0.0);
      float brkAO = (exp(-pow(length(dB1) / 0.042, 1.5)) + exp(-pow(length(dB2) / 0.042, 1.5))) * 0.18;
      vec2 dBot = max(abs(vec2(wRoom.z - uShelfContact.x, wRoom.y - (uShelfContact.y + 0.135))) - vec2(uShelfContact.z - 0.04, 0.11), 0.0);
      float bottlesAO = exp(-pow(length(dBot) / 0.075, 1.6)) * 0.085;
      float calNotLeft = 1.0 - smoothstep(uCalContact.x + uCalContact.z - 0.004, uCalContact.x + uCalContact.z + 0.002, wRoom.z);
      vec2 dCal = max(abs(vec2(wRoom.z - uCalContact.x, wRoom.y - uCalContact.y)) - uCalContact.zw, 0.0);
      float calTight = calNotLeft * exp(-pow(length(dCal) / 0.020, 1.6)) * 0.18;
      vec2 dCalDrop = max(abs(vec2(wRoom.z - (uCalContact.x - 0.012), wRoom.y - (uCalContact.y - 0.016))) - uCalContact.zw, 0.0);
      float calDrop = calNotLeft * exp(-pow(length(dCalDrop) / 0.036, 1.5)) * 0.11;
      propAO = max(propAO, isLeftWall * clamp(boardTight + boardUnder + brkAO + bottlesAO + calTight + calDrop, 0.0, 0.40));
    }
    float isBackWall = smoothstep(0.55, 0.85, wNormal.z) * (1.0 - smoothstep(0.03, 0.12, abs(wRoom.z - uWallBounds.z)));
    if (isBackWall > 0.001) {
      // M163 Point 5 / M168 Call 260(a): Directional drop shadow falling to the RIGHT (+x) and UNDER (-y) the phone
      // (above & left stay clean near V1; right is lighter toward V1 L* 53.6; under is deeper toward V1 L* 35.7).
      float px = wRoom.x - uPhoneContact.x;
      float py = wRoom.y - uPhoneContact.y;
      float hw = uPhoneContact.z;
      float hh = uPhoneContact.w;
      float below = -hh - py;
      float right = px - hw;
      float underX = smoothstep(-hw - 0.004, -hw + 0.020, px) * (1.0 - smoothstep(hw + 0.016, hw + 0.105, px));
      float underY = smoothstep(-0.010, 0.004, below) * exp(-pow(max(below - 0.032, 0.0) / 0.078, 1.45));
      float phoneUnder = underX * underY * 0.80;
      float rightY = (1.0 - smoothstep(hh - 0.024, hh + 0.006, py)) * smoothstep(-hh - 0.090, -hh - 0.012, py);
      float rightX = smoothstep(-0.010, 0.004, right) * exp(-pow(max(right - 0.004, 0.0) / 0.032, 1.45));
      float phoneRight = rightY * rightX * 0.04;
      float phoneAO = max(phoneUnder, phoneRight) + 0.10 * min(phoneUnder, phoneRight);
      float cordCx = uPhoneContact.x - hw * 0.34 + 0.018;
      float cordCy = uPhoneCordContact.y + 0.04;
      vec2 dCord = max(abs(vec2(wRoom.x - cordCx, wRoom.y - cordCy)) - vec2(0.042, 0.21), 0.0);
      float cordAO = exp(-pow(length(dCord) / 0.036, 1.5)) * 0.20;
      propAO = max(propAO, isBackWall * clamp(max(phoneAO, cordAO) + 0.18 * min(phoneAO, cordAO), 0.0, 0.82));
    }
    diffuseColor.rgb *= vec3(1.0 - propAO * 0.94, 1.0 - propAO * 1.00, 1.0 - propAO * 1.08);

    // M168 Call 258(d) / M178 Call 271: Strip wall peel, dado band, and stain blotches from the alcove behind the doorway
    // (wRoom.z < zBack - 0.18) in the room's own material while keeping config/look.json and main walls untouched.
    if (wRoom.z < zBack - 0.18) {
      float alcoveMottle = (wallFbm3(wallUV * 3.1 + vec2(4.2, -1.7)) - 0.5) * 2.0;
      diffuseColor.rgb = diffuse * (1.0 + 0.015 * alcoveMottle);
      wDH = vec2(0.0);
    }

    // Baseboard molding along back & side walls (weathered dark walnut trim with ogee cap & shoe molding)
    wallBaseboardMask = (1.0 - smoothstep(bbH - 0.002, bbH + 0.007, wallV)) * step(zBack - 0.015, wRoom.z);
    if (wallBaseboardMask > 0.001) {
      float bbV = clamp(wallV / max(bbH, 0.05), 0.0, 1.0);
      float segIdx = floor((wallU + 4.0) / 1.18);
      float segHash = fract(sin(segIdx * 73.1 + 19.7) * 43758.5453);
      float grain = 0.88 + 0.12 * sin(bbV * 58.0 + sin(wallU * 3.8 + segHash * 6.28) * 1.5);
      float fineGrain = 0.95 + 0.05 * sin(bbV * 145.0 + wallU * 7.0);
      // Moulded baseboard profile: upper ogee cap lip (0.86..0.97), shadow cove (0.76..0.85), shoe molding (0.04..0.18)
      float topCrevice = smoothstep(0.94, 1.0, bbV);
      float capLip = exp(-pow((bbV - 0.90) / 0.055, 2.0));
      float capCove = exp(-pow((bbV - 0.79) / 0.042, 2.0));
      float shoeRidge = exp(-pow((bbV - 0.13) / 0.048, 2.0));
      float floorAO = 1.0 - smoothstep(0.0, 0.075, bbV);
      // Subtle vertical miter/butt joint seam between baseboard lengths
      float jointU = fract((wallU + 4.0) / 1.18);
      float jointEdge = min(jointU, 1.0 - jointU);
      float jointSeam = 1.0 - smoothstep(0.003, 0.011, jointEdge);
      float profile = 1.0 + 0.22 * capLip + 0.12 * shoeRidge - 0.34 * capCove - 0.30 * topCrevice - 0.32 * floorAO - 0.26 * jointSeam;
      float scuff = smoothstep(0.55, 0.95, sin(wallU * 19.0 + bbV * 11.0) * cos(wallU * 6.5 - bbV * 14.0)) * (1.0 - smoothstep(0.18, 0.55, bbV));
      vec3 bbWood = vec3(0.145, 0.092, 0.060) * mix(0.88, 1.10, segHash) * grain * fineGrain * profile;
      bbWood = mix(bbWood, bbWood * 1.18 + vec3(0.012, 0.008, 0.004), scuff * 0.28);
      diffuseColor.rgb = mix(diffuseColor.rgb, bbWood, wallBaseboardMask);
      wallBaseboardCap = wallBaseboardMask * clamp(capLip + 0.7 * shoeRidge, 0.0, 1.0);
    }

    // Ceiling plaster patina & weathered timber cross-beams (ceiling faces down: wNormal.y < -0.55)
    float ceilMask = smoothstep(-0.55, -0.82, wNormal.y) * smoothstep(ceilY - 0.18, ceilY - 0.05, wallV) * step(zBack - 0.05, wRoom.z);
    if (ceilMask > 0.001) {
      float cMottle1 = sin(wRoom.x * 3.9 + sin(wRoom.z * 3.3) * 1.5) * cos(wRoom.z * 4.5 - wRoom.x * 2.1);
      float cMottle2 = sin(wRoom.x * 15.7 - wRoom.z * 12.3) * cos(wRoom.z * 17.1 + wRoom.x * 9.7);
      float cPatina = 1.0 + 0.045 * cMottle1 + 0.025 * cMottle2;
      // Subtle hairline ceiling plaster crack & water-ring stain
      float ringD = length(wRoom.xz - vec2(0.55, -1.05));
      float waterRing = exp(-pow((ringD - 0.42) / 0.045, 2.0)) * 0.08;
      vec3 ceilPlaster = diffuseColor.rgb * cPatina * (1.0 - waterRing);
      // Weathered dark-timber cross-beams spanning x at z = -1.65, -0.55, 0.55, 1.65 (pitch 1.10 m)
      float beamDist = abs(fract((wRoom.z + 2.20) / 1.10) - 0.5) * 1.10;
      float beamMask = 1.0 - smoothstep(0.058, 0.072, beamDist);
      float beamEdgeGroove = exp(-pow((beamDist - 0.068) / 0.010, 2.0));
      float beamAO = smoothstep(0.068, 0.095, beamDist) * (1.0 - smoothstep(0.095, 0.19, beamDist));
      float bGrain = 0.88 + 0.12 * sin(beamDist * 190.0 + sin(wRoom.x * 4.2) * 1.6);
      vec3 beamWood = vec3(0.15, 0.10, 0.068) * bGrain * (1.0 - 0.25 * beamEdgeGroove);
      vec3 ceilCol = mix(ceilPlaster * (1.0 - 0.18 * beamAO), beamWood, beamMask);
      diffuseColor.rgb = mix(diffuseColor.rgb, ceilCol, ceilMask);
      wallCeilBeamMask = ceilMask * beamMask;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = clamp(roughnessFactor + 0.05 * wallPatchRough, 0.0, 1.0);
  roughnessFactor = mix(roughnessFactor, 0.44, wallBaseboardMask);
  roughnessFactor = mix(roughnessFactor, 0.62, wallCeilBeamMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Subtle satin wood sheen on baseboard cap/shoe molding strictly scaled by lampLevel (zero at ?lamp=0).
  if (flagged < 0.5 && lampLevel > 0.001 && wallBaseboardMask > 0.05) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float bbSpec = (pow(ndh, 20.0) * 0.085 + pow(ndh, 6.0) * 0.03) * (0.35 + 0.65 * wallBaseboardCap);
    float fresnel = pow(1.0 - ndv, 3.0) * 0.025 * wallBaseboardCap;
    reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.66, 0.45, 0.28) * wallBaseboardMask * (bbSpec + fresnel);
  }
  // M174 Point 2 / M182 Point 6: Soft mauve-pink bounce floor on the underside of wall.back.lintel so dark slivers under the head = 0 px
  // (strictly scaled by lampLevel, zero at ?lamp=0; right-wall white wedge stays 0 px).
  if (flagged < 0.5 && lampLevel > 0.001 && wNormal.y < -0.4 && wRoom.y > 2.01 && wRoom.y < 2.07 && wRoom.z < uWallBounds.z + 0.02 && wRoom.z > uWallBounds.z - 0.22 && wRoom.x > 0.25 && wRoom.x < 1.38) {
    reflectedLight.indirectDiffuse = max(reflectedLight.indirectDiffuse, vec3(0.155, 0.062, 0.098) * lampLevel);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.walls.baked.v7";
  return material;
};

/**
 * Wide dark matte wooden floorboard planks running along z beside the left wall (V3/V2):
 * desaturated dark weathered umber-brown timber (cool-neutral base compensating for the warm lamp
 * and G3 working grade), wide planks (~0.285 m) with dark recessed longitudinal grooves,
 * staggered cross-board end-joints, per-plank tonal variation, lengthwise wood grain,
 * and matte high-roughness finish (zero glossy varnish sheen; strictly zero at ?lamp=0).
 * Pass 9 folds soft, strictly albedo-modulated floor contact AO along the room wall/baseboard
 * perimeter and under the standing back-left/back-right crates and beer kegs (zero extra draw calls,
 * zero self-emission at ?lamp=0).
 */
export const floorMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("floor", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  material.envMapIntensity = 0.06;
  // Muted dark umber-taupe base compensates for warm lamp #ffe6c2 + G3 grade [1.13, 0.93, 0.93]
  // so V3 floor lands on dark matte muted brown (Lab ~ 16.3, 9.5, 11.9) without orange cast.
  material.color.set("#685d5a");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#443c3a");
  (u.wRough.value as THREE.Vector2).set(0.88, 0.96);
  (u.wStain.value as THREE.Vector4).y = 0.08;
  (u.wDetail.value as THREE.Vector4).z = 0.22;

  // M163 8(c): layout.ts is the sole source of truth for floor footprints; fail loudly if an id is missing.
  const crateFootprint = (id: string) => {
    const row = places.find((p) => p.id === id);
    if (!row) throw new Error(`room: missing layout place "${id}" for floor crate footprint`);
    return new THREE.Vector4(row.at[0], row.at[2], row.size[0] * 0.5, row.size[2] * 0.5);
  };
  const kegFootprint = (id: string) => {
    const row = places.find((p) => p.id === id);
    if (!row) throw new Error(`room: missing layout place "${id}" for floor keg footprint`);
    return new THREE.Vector4(row.at[0], row.at[2], row.size[0] * 0.5, 0);
  };

  const extra = {
    // Room shell XZ inner bounds & doorway opening (layout.ts room-space coordinates):
    uFloorBounds: { value: new THREE.Vector4(shell.xLeft, shell.xRight, shell.zBack, shell.zOutside) },
    uFloorDoor: { value: new THREE.Vector4(door.x, door.width * 0.5, shell.zBack, 0) },
    // Standing floor-crate XZ footprints: (centerX, centerZ, halfW_X, halfD_Z)
    uCrateBack1: { value: crateFootprint("crates.back.1.1") },
    uCrateBack2: { value: crateFootprint("crates.back.2.1") },
    uCrateBack3: { value: crateFootprint("crates.back.3.1") },
    uCrateRight1: { value: crateFootprint("crates.right.1.1") },
    uCrateRight2: { value: crateFootprint("crates.right.2.1") },
    // Standing floor-keg XZ footprints: (centerX, centerZ, radius, unused)
    uKegBackLeft: { value: kegFootprint("kegs.back.left.1") },
    uKegBackRight: { value: kegFootprint("kegs.back.right.1") },
    uKegRight: { value: kegFootprint("kegs.right.1") },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec4 uFloorBounds; // xLeft, xRight, zBack, zOutside
uniform vec4 uFloorDoor; // doorX, doorHalfW, zBack, unused
uniform vec4 uCrateBack1; // cx, cz, hx, hz
uniform vec4 uCrateBack2;
uniform vec4 uCrateBack3;
uniform vec4 uCrateRight1;
uniform vec4 uCrateRight2;
uniform vec4 uKegBackLeft; // cx, cz, radius, unused
uniform vec4 uKegBackRight;
uniform vec4 uKegRight;
float flHash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float flNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(flHash21(i), flHash21(i + vec2(1.0, 0.0)), u.x),
    mix(flHash21(i + vec2(0.0, 1.0)), flHash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float flFbm(vec2 p) {
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * flNoise(p);
    p = rot * p * 2.03 + vec2(13.7, 29.3);
    a *= 0.5;
  }
  return v;
}`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float floorGrooveMask = 0.0;
  float floorVarnishMask = 0.0;
  float floorContactAO = 0.0;
  {
    // Wide worn planks running along z (parallel to left/right walls in V3/V2), ~0.285 m nominal width
    float plankPitch = 0.285;
    float roughIdx = floor(wRoom.x / plankPitch);
    // Ragged organic seam meander & chipped plank edges along z (V3 torn wood, M182 Point 5)
    float seamWobble =
      (flNoise(vec2(wRoom.z * 1.1, roughIdx * 3.7 + 1.3)) - 0.5) * 0.024 +
      (flNoise(vec2(wRoom.z * 4.6, roughIdx * 7.1 + 5.1)) - 0.5) * 0.011 +
      (flNoise(vec2(wRoom.z * 17.5, roughIdx * 11.3 + 2.7)) - 0.5) * 0.0052 +
      (flNoise(vec2(wRoom.z * 48.0, roughIdx * 19.1 + 4.3)) - 0.5) * 0.0022;
    float warpedX = wRoom.x + 0.016 * sin(roughIdx * 12.9898) + seamWobble;
    float plankIdx = floor(warpedX / plankPitch);
    float plankU = fract(warpedX / plankPitch);
    // Deterministic per-plank hashes
    float h1 = fract(sin(plankIdx * 127.1 + 31.7) * 43758.5453);
    float h2 = fract(sin(plankIdx * 269.5 + 183.3) * 43758.5453);
    // Uneven chipped longitudinal plank seams along x edges
    float edgeX = min(plankU, 1.0 - plankU);
    float seamVar = flNoise(vec2(wRoom.z * 2.6, plankIdx * 5.3 + 2.1));
    float seamChip = smoothstep(0.60, 0.88, flNoise(vec2(wRoom.z * 16.0 + plankIdx * 3.9, plankIdx * 9.1)))
                   * flNoise(vec2(wRoom.z * 42.0, plankIdx * 13.7));
    float gxInner = mix(0.0022, 0.0085, seamVar) + seamChip * 0.0125;
    float gxOuter = mix(0.0085, 0.0195, seamVar) + seamChip * 0.0185;
    float grooveX = (1.0 - smoothstep(gxInner, gxOuter, edgeX)) * mix(0.62, 1.0, flNoise(vec2(wRoom.z * 5.2, plankIdx * 11.1)));
    // Staggered cross-board end-joints along z as ragged uneven cracks
    float jointPitch = 1.45;
    float baseZShift = wRoom.z + h1 * jointPitch;
    float roughSeg = floor(baseZShift / jointPitch);
    float crackJag =
      (flNoise(vec2(plankU * 12.0 + plankIdx * 3.1, roughSeg * 7.7)) - 0.5) * 0.0042 +
      (flNoise(vec2(plankU * 38.0 + plankIdx * 9.3, roughSeg * 13.1)) - 0.5) * 0.0018;
    float zShift = baseZShift + crackJag * jointPitch;
    float boardSeg = floor(zShift / jointPitch);
    float jointU = fract(zShift / jointPitch);
    float edgeZ = min(jointU, 1.0 - jointU);
    float gzVar = flNoise(vec2(plankU * 9.5 + plankIdx * 4.1, boardSeg * 5.9));
    float gzInner = mix(0.00045, 0.00105, gzVar);
    float gzOuter = mix(0.00145, 0.00270, gzVar);
    float grooveZ = (1.0 - smoothstep(gzInner, gzOuter, edgeZ)) * mix(0.75, 1.0, gzVar);
    floorGrooveMask = clamp(max(grooveX, grooveZ), 0.0, 1.0);
    // Per-board weathered dark wood tone variation (balanced to keep V3 box overall tone)
    float segHash = fract(sin((plankIdx * 19.3 + boardSeg * 73.1) * 12.9898) * 43758.5453);
    float plankTone = mix(0.82, 1.14, segHash);
    vec3 warmShift = mix(vec3(0.95, 0.96, 0.98), vec3(1.04, 1.02, 0.99), h2);
    // Coarse dark wood grain fibers & long lengthwise splits/cracks matching V3 torn wood (M182 Point 5)
    float fiberWarp = (flNoise(vec2(plankU * 6.5 + h1 * 9.0, wRoom.z * 1.6 + h2 * 4.0)) - 0.5) * 0.085;
    float uFib = plankU + fiberWarp;
    float grainWave = sin((uFib * 32.0 + h1 * 11.0) + sin(wRoom.z * 2.0 + h2 * 6.28) * 2.2);
    float fineGrain = sin(uFib * 110.0 + wRoom.z * 3.8 + h2 * 15.0 + sin(wRoom.z * 1.4 + h1 * 5.0) * 1.4);
    float grain = 0.89 + 0.075 * grainWave + 0.035 * fineGrain;
    // Bold coarse dark grain bands running strongly along z
    float coarseStreak = smoothstep(0.46, 0.80, flFbm(vec2(uFib * 15.0 + plankIdx * 4.7, wRoom.z * 0.95 + h1 * 5.0)))
                       * smoothstep(0.32, 0.72, flNoise(vec2(uFib * 34.0 + h2 * 8.0, wRoom.z * 1.25)));
    // Long ragged dark cracks / wood checks running lengthwise along each plank
    float crackField1 = abs(flNoise(vec2(uFib * 16.0 + plankIdx * 6.3, wRoom.z * 0.65 + boardSeg * 3.1)) - 0.5);
    float crackEnv1 = smoothstep(0.50, 0.78, flNoise(vec2(plankU * 4.2 + h1 * 7.0, wRoom.z * 0.55 + 2.1)));
    float longCrack = (1.0 - smoothstep(0.008, 0.034, crackField1)) * crackEnv1 * (1.0 - floorGrooveMask);
    float crackField2 = abs(flNoise(vec2(uFib * 29.0 + plankIdx * 11.1, wRoom.z * 1.05 + h2 * 5.3)) - 0.5);
    float crackEnv2 = smoothstep(0.58, 0.84, flNoise(vec2(plankU * 7.5 + h2 * 3.0, wRoom.z * 0.85 + 6.7)));
    float fineCrack = (1.0 - smoothstep(0.006, 0.024, crackField2)) * crackEnv2 * (1.0 - floorGrooveMask);
    float woodSplit = clamp(max(longCrack, fineCrack * 0.75), 0.0, 1.0);
    float edgeWear = smoothstep(0.11, 0.015, edgeX) * (1.0 - grooveX);
    float endWear = smoothstep(0.020, 0.002, edgeZ) * (1.0 - grooveZ);
    // Ragged splintered pale wood gouges strictly torn along the plank grain (NO smooth spilled-paint blobs or round dots)
    float wearPatch = smoothstep(0.50, 0.78, flFbm(vec2(uFib * 5.0 + h1 * 4.0, wRoom.z * 1.1 + h2 * 4.0)));
    float gougeZone = smoothstep(0.60, 0.82, flNoise(vec2(plankU * 3.8 + plankIdx * 5.1, wRoom.z * 1.25 + 3.1)));
    float splinterRibs = smoothstep(0.42, 0.74, flFbm(vec2(uFib * 38.0 + plankIdx * 9.3, wRoom.z * 2.4 + h1 * 7.0)));
    float splinterTear = smoothstep(0.48, 0.80, flNoise(vec2(uFib * 72.0 + h2 * 13.0, wRoom.z * 6.5 + 1.7)));
    float gougeMask = gougeZone * splinterRibs * (0.45 + 0.55 * splinterTear) * (1.0 - floorGrooveMask);
    // Thin ragged lengthwise pale scrapes / splinters along grain
    float scrapeLine = smoothstep(0.66, 0.86, flNoise(vec2(uFib * 46.0 + 1.7, wRoom.z * 1.9 + h1 * 4.0)))
                     * smoothstep(0.54, 0.78, flNoise(vec2(plankU * 6.0 + 9.2, wRoom.z * 1.4 + 4.1)))
                     * (1.0 - floorGrooveMask);
    float grimePatch = smoothstep(0.46, 0.78, flFbm(vec2(wRoom.x * 2.0 - 5.3, wRoom.z * 1.6 + 2.9)));
    float scuff = clamp(0.35 + 0.40 * wearPatch + 0.45 * gougeMask - 0.25 * grimePatch, 0.0, 1.0);
    floorVarnishMask = (1.0 - floorGrooveMask) * mix(0.25, 0.75, scuff);
    vec3 woodCol = diffuseColor.rgb * vec3(0.92, 0.90, 0.92) * plankTone * warmShift * grain;
    woodCol *= (1.0 - 0.42 * coarseStreak) * (1.0 - 0.62 * woodSplit);
    woodCol = mix(woodCol, woodCol * 1.14 + vec3(0.004, 0.003, 0.003), wearPatch * 0.28);
    // Exposed splintered raw pale wood inside ragged gouges & scrapes (modulated by fine grain, no smooth paint blobs)
    vec3 paleWood = woodCol * 1.58 + vec3(0.015, 0.012, 0.010);
    woodCol = mix(woodCol, paleWood, clamp(gougeMask * 0.72 + scrapeLine * 0.50, 0.0, 0.78));
    woodCol *= mix(1.0, 0.76, grimePatch * 0.62);
    woodCol = mix(woodCol, woodCol * 1.12 + vec3(0.004, 0.003, 0.003), edgeWear * 0.24);
    woodCol *= mix(1.0, 0.82, endWear * 0.58);
    // Subtle elongated weathered iron-stain nail slits near board ends (NO round dark dots)
    float zDistM = edgeZ * jointPitch;
    float zNailEnd = 0.036 + 0.010 * (h2 - 0.5);
    float uN1 = 0.20 + 0.035 * (segHash - 0.5);
    float uN2 = 0.80 - 0.035 * (h1 - 0.5);
    float dN1 = length(vec2((plankU - uN1) * plankPitch * 2.2, (zDistM - zNailEnd) * 0.65));
    float dN2 = length(vec2((plankU - uN2) * plankPitch * 2.2, (zDistM - zNailEnd) * 0.65));
    float dNail = min(dN1, dN2);
    float nailSlit = (1.0 - smoothstep(0.0020, 0.0048, dNail)) * (1.0 - floorGrooveMask);
    woodCol *= mix(1.0, 0.52, nailSlit * 0.70);
    // Deepen recessed plank seams and thin end-joint cracks
    diffuseColor.rgb = mix(woodCol, woodCol * 0.20, floorGrooveMask * 0.92);
    // Pass 9: Soft, strictly albedo-modulated floor contact AO along wall/baseboard perimeter & under standing crates/kegs
    float isFloorTop = smoothstep(0.5, 0.85, wNormal.y);
    if (isFloorTop > 0.001) {
      float inRoomZ = smoothstep(uFloorBounds.z - 0.04, uFloorBounds.z + 0.04, wRoom.z);
      float dLeft = max(wRoom.x - uFloorBounds.x, 0.0);
      float dRight = max(uFloorBounds.y - wRoom.x, 0.0);
      float dBack = max(wRoom.z - uFloorBounds.z, 0.0);
      float dOutside = max(uFloorBounds.w - wRoom.z, 0.0);
      float notDoorway = smoothstep(uFloorDoor.y - 0.03, uFloorDoor.y + 0.05, abs(wRoom.x - uFloorDoor.x));
      float aoLeft = inRoomZ * (exp(-pow(dLeft / 0.062, 1.45)) * 0.25 + exp(-pow(dLeft / 0.175, 1.5)) * 0.10);
      float aoRight = inRoomZ * (exp(-pow(dRight / 0.062, 1.45)) * 0.25 + exp(-pow(dRight / 0.175, 1.5)) * 0.10);
      float aoBack = inRoomZ * notDoorway * (exp(-pow(dBack / 0.062, 1.45)) * 0.24 + exp(-pow(dBack / 0.175, 1.5)) * 0.09);
      float aoOutside = inRoomZ * (exp(-pow(dOutside / 0.062, 1.45)) * 0.22 + exp(-pow(dOutside / 0.175, 1.5)) * 0.08);
      float perimAO = clamp(1.0 - (1.0 - aoLeft) * (1.0 - aoRight) * (1.0 - aoBack) * (1.0 - aoOutside), 0.0, 0.42);

      float crateAO = 0.0;
      vec2 dC;
      float distC;
      dC = max(abs(wRoom.xz - uCrateBack1.xy) - uCrateBack1.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);
      dC = max(abs(wRoom.xz - uCrateBack2.xy) - uCrateBack2.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);
      dC = max(abs(wRoom.xz - uCrateBack3.xy) - uCrateBack3.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);
      dC = max(abs(wRoom.xz - uCrateRight1.xy) - uCrateRight1.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.058, 1.45)) * 0.36 + exp(-pow(distC / 0.175, 1.5)) * 0.15);
      dC = max(abs(wRoom.xz - uCrateRight2.xy) - uCrateRight2.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);

      float kegAO = 0.0;
      float distK;
      distK = max(length(wRoom.xz - uKegBackLeft.xy) - uKegBackLeft.z, 0.0);
      kegAO = max(kegAO, exp(-pow(distK / 0.052, 1.45)) * 0.32 + exp(-pow(distK / 0.155, 1.5)) * 0.13);
      distK = max(length(wRoom.xz - uKegBackRight.xy) - uKegBackRight.z, 0.0);
      kegAO = max(kegAO, exp(-pow(distK / 0.052, 1.45)) * 0.32 + exp(-pow(distK / 0.155, 1.5)) * 0.13);
      distK = max(length(wRoom.xz - uKegRight.xy) - uKegRight.z, 0.0);
      kegAO = max(kegAO, exp(-pow(distK / 0.055, 1.45)) * 0.34 + exp(-pow(distK / 0.165, 1.5)) * 0.14);

      float propFloorAO = clamp(1.0 - (1.0 - clamp(crateAO, 0.0, 0.48)) * (1.0 - clamp(kegAO, 0.0, 0.45)), 0.0, 0.50);
      floorContactAO = isFloorTop * clamp(1.0 - (1.0 - perimAO) * (1.0 - propFloorAO), 0.0, 0.58);
    }
    diffuseColor.rgb *= vec3(1.0 - floorContactAO * 0.94, 1.0 - floorContactAO * 1.00, 1.0 - floorContactAO * 1.08);
    floorVarnishMask *= (1.0 - floorContactAO * 0.85);
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(clamp(roughnessFactor - 0.04 * floorVarnishMask + 0.05 * floorContactAO, 0.86, 0.96), 0.97, floorGrooveMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Minimal matte dust-sheen under lamp (strictly multiplied by lampLevel: zero at ?lamp=0; no glossy varnish).
  if (flagged < 0.5 && lampLevel > 0.001 && floorVarnishMask > 0.05) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float varnishSpec = pow(ndh, 6.0) * 0.003;
    float fresnel = pow(1.0 - ndv, 3.0) * 0.002;
    reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.55, 0.55, 0.55) * floorVarnishMask * (varnishSpec + fresnel);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.floor.baked.v2";
  return material;
};

/**
 * Rustic weathered wooden crates (back-left stack behind radio/kegs in V1/V3 and right-wall stacks in V2):
 * dark aged timber with horizontal infill plank seams, vertical corner framing slats/battens,
 * top/bottom frame rails, directional wood grain, weathered edge scuffs, and dark recessed gaps.
 */
export const cratesMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  // M173 Point 5: Use isotropic "plain" base layer instead of "wood" to eliminate the 90-line vertical plank ribbing
  // baked into worldMaterial("wood") while preserving warm-brown timber tone and soft thin plank gaps matching V1.
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  material.color.set("#cca690");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#a3826e");
  (u.wRough.value as THREE.Vector2).set(0.64, 0.86);
  (u.wStain.value as THREE.Vector4).y = 0.05;
  (u.wDetail.value as THREE.Vector4).z = 0.08;

  const crateBoxesGlsl = places
    .filter((p) => p.id.startsWith("crates."))
    .map((row) => {
      const [cx, cy, cz] = row.at;
      const [sx, sy, sz] = row.size;
      const hx = (sx * 0.5 - 0.032).toFixed(4);
      const hy = (sy * 0.5 - 0.019).toFixed(4);
      const hz = (sz * 0.5 - 0.032).toFixed(4);
      return `  if (abs(p.x - (${cx.toFixed(4)})) < ${hx} && abs(p.y - (${cy.toFixed(4)})) < ${hy} && abs(p.z - (${cz.toFixed(4)})) < ${hz}) return 1.0;`;
    })
    .join("\n");

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
float isCrateInnerGap(vec3 p) {
${crateBoxesGlsl}
  return 0.0;
}`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float crateSeamMask = 0.0;
  vec3 crateBaseAlbedo = diffuseColor.rgb;
  if (isCrateInnerGap(wRoom) > 0.5) {
    // Recessed crate inner backing visible through the 8 mm slat gaps (M181 2b / M182):
    // soft dark shadow (~0.65-0.72 sRGB of the crate's own front plank) on every crate, never paler than planks.
    diffuseColor.rgb *= 0.44;
    crateSeamMask = 0.85;
  } else {
    bool isTopFace = abs(wNormal.y) > 0.55;
    if (isTopFace) {
      float lidPitch = 0.112;
      float lidIdx = floor(wRoom.z / lidPitch);
      float lidU = fract(wRoom.z / lidPitch);
      float edge = min(lidU, 1.0 - lidU);
      crateSeamMask = 1.0 - smoothstep(0.006, 0.036, edge);
      float h = fract(sin(lidIdx * 91.7 + 17.3) * 43758.5453);
      float grain = 0.94 + 0.06 * sin(lidU * 26.0 + sin(wRoom.x * 4.5 + h * 6.28) * 1.5);
      float plankTone = mix(0.90, 1.07, h);
      diffuseColor.rgb = mix(diffuseColor.rgb * plankTone * grain, diffuseColor.rgb * 0.72, crateSeamMask * 0.55);
    } else {
      // Side face of stacked crates: outer corner framing slats + horizontal infill planks with soft thin gaps (M173.5 / M181)
      float along = abs(wNormal.x) > 0.5 ? wRoom.z : wRoom.x;
      float crateW = 0.445;
      float crateH = (wRoom.x < -0.75 && wRoom.z > -1.35) ? 0.37 : 0.56;
      float uCrate = fract((along + 2.0) / crateW);
      float vCrate = fract(max(wRoom.y, 0.0) / crateH);
      float cRow = floor(max(wRoom.y, 0.0) / crateH);
      float cCol = floor((along + 2.0) / crateW);

      float edgeU = min(uCrate, 1.0 - uCrate);
      float edgeV = min(vCrate, 1.0 - vCrate);
      bool isVertSlat = edgeU < 0.12;
      bool isHorizRail = !isVertSlat && edgeV < 0.10;
      float innerFrameGroove =
        (exp(-pow((edgeU - 0.12) / 0.016, 2.0)) * step(0.09, edgeV) * 0.50) +
        (exp(-pow((edgeV - 0.10) / 0.016, 2.0)) * step(0.11, edgeU) * 0.50);
      float stackSeam = 1.0 - smoothstep(0.004, 0.022, edgeV);

      if (isVertSlat) {
        float h = fract(sin((cCol * 37.1 + cRow * 11.7) * 12.9898) * 43758.5453);
        float vGrain = 0.95 + 0.05 * sin(uCrate * 90.0 + sin(wRoom.y * 5.0 + h * 6.28) * 1.4);
        float outerWear = smoothstep(0.045, 0.006, edgeU);
        vec3 slatCol = diffuseColor.rgb * mix(0.94, 1.06, h) * vGrain;
        slatCol = mix(slatCol, slatCol * 1.10 + vec3(0.008, 0.006, 0.005), outerWear * 0.25);
        diffuseColor.rgb = mix(slatCol, slatCol * 0.70, stackSeam * 0.55);
        crateSeamMask = stackSeam * 0.6;
      } else if (isHorizRail) {
        float h = fract(sin((cCol * 53.3 + cRow * 29.1) * 12.9898) * 43758.5453);
        float hGrain = 0.95 + 0.05 * sin(vCrate * 90.0 + sin(along * 5.5 + h * 6.28) * 1.5);
        vec3 railCol = diffuseColor.rgb * mix(0.93, 1.06, h) * hGrain;
        diffuseColor.rgb = mix(railCol, railCol * 0.70, stackSeam * 0.55);
        crateSeamMask = stackSeam * 0.6;
      } else {
        // Horizontal infill planks with soft thin shadow lines and horizontal wood grain
        float innerV = (vCrate - 0.10) / 0.80;
        float plankF = innerV * 3.0;
        float pIdx = floor(plankF);
        float pU = fract(plankF);
        float pEdge = min(pU, 1.0 - pU);
        float plankSeam = 1.0 - smoothstep(0.008, 0.048, pEdge);
        float h = fract(sin((pIdx * 41.7 + cRow * 17.3 + cCol * 67.9) * 12.9898) * 43758.5453);
        float pTone = mix(0.92, 1.06, h);
        float pGrain = 0.94 + 0.06 * sin(pU * 26.0 + sin(along * 5.8 + h * 6.28) * 1.6);
        float bevel = mix(0.96, 1.04, smoothstep(0.15, 0.85, pU));
        vec3 plankCol = diffuseColor.rgb * pTone * pGrain * bevel;
        crateSeamMask = clamp(max(plankSeam * 0.60, innerFrameGroove * 0.55), 0.0, 1.0);
        diffuseColor.rgb = mix(plankCol, plankCol * 0.70, crateSeamMask * 0.52);
      }
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.88, crateSeamMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // M165 Point 6 / M186 Point 2(a): soft warm-wood bounce floor inside recessed plank gaps & keg-crate shadow slot
  // (strictly scaled by lampLevel, zero at ?lamp=0; leaves lit right-crate 0.53 gaps unchanged).
  if (flagged < 0.5 && lampLevel > 0.001) {
    vec3 softGapFloor = crateBaseAlbedo * vec3(0.105, 0.070, 0.048) * lampLevel;
    reflectedLight.indirectDiffuse = max(reflectedLight.indirectDiffuse, softGapFloor);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.crates.baked.v8";
  return material;
};

/**
 * M163 Point 7, M173 Point 5 & M181 Point 2(b): Shift/narrow crates.back.2 to match layout.ts AND
 * re-UV each crate's existing rotated GLB `.inside` backing triangles to that crate's own mid-face
 * plank UV (tagged with aCrateGap = 1.0) so physical 8 mm slat gaps read as V1's soft dark lines
 * (~0.60-0.76 of plank brightness) on every crate with zero protruding core boxes or angular patches.
 */
export const reshapeCratesGeometry = (source: THREE.BufferGeometry): THREE.BufferGeometry => {
  const geom = source.index ? source.toNonIndexed() : source.clone();
  const pos = geom.getAttribute("position") as THREE.BufferAttribute;
  const uvAttr = geom.getAttribute("uv") as THREE.BufferAttribute | undefined;
  const oldHalfW = 0.235;
  const newHalfW = 0.21;
  const newCx = -1.03;
  const scaleX = newHalfW / oldHalfW;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Isolate crates.back.2 (rear tall column against zBack = -2.0, x in [-1.19, -0.68], z < -1.522)
    // without touching crates.back.1 (z > -1.525) or crates.back.3 (x >= -0.67, y <= 1.20).
    const isBack2 = z < -1.522 && ((y > 1.11 && x < -0.66) || x < -0.675);
    if (isBack2) {
      const oldCx = y > 1.11 ? -0.915 : -0.935;
      const nx = newCx + (x - oldCx) * scaleX;
      pos.setX(i, nx);
    }
  }
  pos.needsUpdate = true;

  const crateRows = places.filter((p) => p.id.startsWith("crates."));
  for (const row of crateRows) {
    const [cx, cy, cz] = row.at;
    const [sx, sy, sz] = row.size;
    const isRight = row.id.startsWith("crates.right.");

    // Find a representative mid-face slat vertex UV belonging to this crate (center of room-facing face,
    // never a bright top/corner vertex) so recessed gaps match that crate's own adjacent plank illumination.
    let bestDist = Infinity;
    let repU = 0.5;
    let repV = 0.5;
    if (uvAttr) {
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        if (
          Math.abs(vx - cx) <= sx * 0.54 &&
          Math.abs(vy - cy) <= sy * 0.42 &&
          Math.abs(vz - cz) <= sz * 0.54
        ) {
          const onRoomFace = isRight
            ? vx < cx - sx * 0.5 + 0.026 && Math.abs(vz - cz) < sz * 0.36
            : vz > cz + sz * 0.5 - 0.026 && Math.abs(vx - cx) < sx * 0.36;
          if (!onRoomFace) continue;
          const d = isRight
            ? Math.hypot(vz - cz, vy - cy)
            : Math.hypot(vx - cx, vy - cy);
          if (d < bestDist) {
            bestDist = d;
            repU = uvAttr.getX(i);
            repV = uvAttr.getY(i);
          }
        }
      }
    }

    // Re-UV the GLB's own rotated `.inside` backing triangles (strictly behind the 0.032 m battens+slats)
    // to that crate's mid-face plank UV so cratesMaterial renders them as soft dark lines (no extra attribute).
    const limX = sx * 0.5 - 0.033;
    const limZ = sz * 0.5 - 0.033;
    const limY = sy * 0.5 - 0.020;
    for (let i = 0; i < pos.count; i += 3) {
      const centX = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
      const centY = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
      const centZ = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
      if (
        Math.abs(centX - cx) > sx * 0.55 ||
        Math.abs(centY - cy) > sy * 0.52 ||
        Math.abs(centZ - cz) > sz * 0.55
      ) {
        continue;
      }
      let allInside = true;
      for (let k = 0; k < 3; k++) {
        if (
          Math.abs(pos.getX(i + k) - cx) >= limX ||
          Math.abs(pos.getZ(i + k) - cz) >= limZ ||
          Math.abs(pos.getY(i + k) - cy) >= limY
        ) {
          allInside = false;
          break;
        }
      }
      if (allInside && uvAttr && bestDist < Infinity) {
        for (let k = 0; k < 3; k++) {
          uvAttr.setXY(i + k, repU, repV);
        }
      }
    }
  }
  if (uvAttr) uvAttr.needsUpdate = true;
  for (const attr of Object.keys(geom.attributes)) {
    if (attr !== "position" && attr !== "normal" && attr !== "uv") {
      geom.deleteAttribute(attr);
    }
  }
  if (!geom.getAttribute("normal")) geom.computeVertexNormals();
  if (source.getIndex()) {
    const count = pos.count;
    const indices = count > 65535 ? new Uint32Array(count) : new Uint16Array(count);
    for (let i = 0; i < count; i++) indices[i] = i;
    geom.setIndex(new THREE.BufferAttribute(indices, 1));
  }
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
};

/**
 * M163 Point 2: Drawn door head height (~65 px in V1 instead of ~90 px) and flush outer edges
 * (zero overhang over left/right jambs, flush Z depth with jambs) while preserving baked lightmap UVs.
 */
export const DOOR_HEAD_DRAWN_HIGH = 0.112;

export const reshapeDoorGeometry = (source: THREE.BufferGeometry): THREE.BufferGeometry => {
  const geom = source.clone();
  const pos = geom.getAttribute("position") as THREE.BufferAttribute;
  const oldHalfW = door.width * 0.5 + door.frame + 0.02;
  const flushHalfW = door.width * 0.5 + door.frame;
  const xScale = flushHalfW / oldHalfW;
  const headBaseY = door.height - 0.002;
  const zFrontScale = 0.06 / 0.065;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    if (y > headBaseY) {
      const t = Math.max(0, Math.min(1, (y - door.height) / door.headHigh));
      y = door.height + t * DOOR_HEAD_DRAWN_HIGH;
      x = door.x + (x - door.x) * xScale;
      if (z > shell.zBack) {
        z = shell.zBack + (z - shell.zBack) * zFrontScale;
      }
      pos.setXYZ(i, x, y, z);
    }
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
};

/**
 * M163 Point 2: Plain, flat dusty mauve-brown doorway casing (flush head, flat un-fluted jambs)
 * matching V1's dusty mauve-brown tone (L ~34.7, 31.7, 39.2) instead of dark fluted walnut.
 */
export const doorFrameMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // Dusty mauve-brown albedo calibrated under warm lamp + Join 37 G3 grade to hit V1's mauve-brown Lab.
  material.color.set("#95818f");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#7b6976");
  (u.wRough.value as THREE.Vector2).set(0.68, 0.86);
  (u.wStain.value as THREE.Vector4).y = 0.06;

  const doorLeft = door.x - door.width / 2;
  const doorRight = door.x + door.width / 2;
  const extra = {
    uDoorFrame: { value: new THREE.Vector4(doorLeft, doorRight, door.height, door.frame) },
    uDoorHead: { value: new THREE.Vector3(DOOR_HEAD_DRAWN_HIGH, shell.zBack, door.x) },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec4 uDoorFrame; // doorLeft, doorRight, doorHeight, frameWidth
uniform vec3 uDoorHead;  // headHigh, zBack, doorX`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float doorRidgeMask = 0.0;
  float doorBrassMask = 0.0;
  {
    float dLeft = uDoorFrame.x;
    float dRight = uDoorFrame.y;
    float dH = uDoorFrame.z;
    float fW = uDoorFrame.w;
    float hH = uDoorHead.x;
    float zBack = uDoorHead.y;
    float dX = uDoorHead.z;
    bool isThreshold = wRoom.y < 0.04;
    if (isThreshold) {
      // Worn doorway threshold under the beaded curtain with center foot-traffic wear & brass scuff lip
      float centerWear = exp(-pow((wRoom.x - dX) / 0.28, 2.0));
      float tGrain = 0.88 + 0.12 * sin(wRoom.z * 95.0 + sin(wRoom.x * 5.0) * 1.4);
      vec3 oakBase = diffuseColor.rgb * 0.55 * mix(0.76, 1.08, centerWear) * tGrain;
      doorBrassMask = smoothstep(zBack - 0.025, zBack - 0.008, wRoom.z) * (1.0 - smoothstep(zBack + 0.018, zBack + 0.032, wRoom.z)) * smoothstep(0.45, 0.85, wNormal.y);
      float brassScuff = 0.86 + 0.14 * sin(wRoom.x * 38.0 + wRoom.z * 55.0);
      vec3 brassCol = vec3(0.42, 0.30, 0.14) * brassScuff;
      diffuseColor.rgb = mix(oakBase, brassCol, doorBrassMask * 0.90);
      doorRidgeMask = centerWear * 0.4;
    } else {
      bool isHead = wRoom.y >= dH - 0.005;
      float u;
      float along;
      if (isHead) {
        u = clamp((wRoom.y - dH) / hH, 0.0, 1.0);
        along = wRoom.x;
      } else if (wRoom.x < 0.5 * (dLeft + dRight)) {
        u = clamp((dLeft - wRoom.x) / fW, 0.0, 1.0);
        along = wRoom.y;
      } else {
        u = clamp((wRoom.x - dRight) / fW, 0.0, 1.0);
        along = wRoom.y;
      }
      // Plain, flat casing boards (M163 Point 2): subtle inner opening shade & faint miter join, no flutes/grooves.
      float innerShade = 1.0 - 0.08 * smoothstep(0.08, 0.0, u);
      float outerShade = 1.0 - 0.06 * smoothstep(0.92, 1.0, u);
      float miterLine = 0.0;
      if (wRoom.y >= dH - 0.012 && wRoom.y <= dH + hH + 0.012) {
        float dy = wRoom.y - dH;
        float dxL = dLeft - wRoom.x;
        float dxR = wRoom.x - dRight;
        if (dxL > -0.005 && dxL < fW + 0.005) {
          miterLine = max(miterLine, exp(-pow((dy - dxL * (hH / max(fW, 0.02))) / 0.0035, 2.0)));
        }
        if (dxR > -0.005 && dxR < fW + 0.005) {
          miterLine = max(miterLine, exp(-pow((dy - dxR * (hH / max(fW, 0.02))) / 0.0035, 2.0)));
        }
      }
      // Fine subtle wood grain along board length (flat matte finish)
      float grain1 = sin(u * 42.0 + sin(along * 5.0) * 1.2);
      float grain2 = sin(u * 105.0 + along * 8.0);
      float grain = 0.96 + 0.028 * grain1 + 0.012 * grain2;
      // Gentle recess darkening on the inner door stop behind the jamb plane
      float recess = wRoom.z < zBack + 0.005 ? 0.78 : 1.0;
      diffuseColor.rgb = diffuseColor.rgb * innerShade * outerShade * grain * recess * (1.0 - 0.16 * miterLine);
      doorRidgeMask = 0.0;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(0.80, 0.30, doorBrassMask);`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  metalnessFactor = mix(metalnessFactor, 0.78, doorBrassMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Subtle brass threshold glint strictly scaled by lampLevel (zero at ?lamp=0); casing stays matte flat.
  if (flagged < 0.5 && lampLevel > 0.001 && doorBrassMask > 0.05) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float brassSpec = (pow(ndh, 28.0) * 0.24 + pow(1.0 - ndv, 3.0) * 0.06) * doorBrassMask;
    reflectedLight.directSpecular += lampLevel * uLampColour * (vec3(0.85, 0.66, 0.34) * brassSpec);
  }
  // M174 Point 2: Soft mauve-pink bounce floor on the underside soffit of door.head so dark slivers under the head = 0 px
  // (strictly scaled by lampLevel, zero at ?lamp=0; right-wall white wedge stays 0 px).
  if (flagged < 0.5 && lampLevel > 0.001 && wNormal.y < -0.4 && wRoom.y >= uDoorFrame.z - 0.012 && wRoom.y <= uDoorFrame.z + 0.015 && wRoom.x >= uDoorFrame.x - 0.02 && wRoom.x <= uDoorFrame.y + 0.02) {
    reflectedLight.indirectDiffuse = max(reflectedLight.indirectDiffuse, vec3(0.085, 0.032, 0.052) * lampLevel);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.door.baked.v4";
  return material;
};

/**
 * M163 Point 7: Narrow back-left/back-right keg stacks to V1 width (~182 px top keg vs prior ~229 px)
 * and sculpt raised rolling ribs and stepped chimes radially on all kegs while preserving baked lightmap UVs.
 */
export const reshapeKegsGeometry = (source: THREE.BufferGeometry): THREE.BufferGeometry => {
  const geom = source.clone();
  const pos = geom.getAttribute("position") as THREE.BufferAttribute;
  // M173 Point 2: Read right-wall keg centre and height from layout.ts instead of hardcoded (1.79, -0.34).
  const rightKeg = places.find((p) => p.id === "kegs.right.1");
  const rightCx = rightKeg ? rightKeg.at[0] : 1.82;
  const rightCz = rightKeg ? rightKeg.at[2] : -0.6;
  const rightH = rightKeg ? rightKeg.size[1] : 0.6;
  const oldTallX = -0.67;
  const oldTallZ = -1.0;
  const oldLeftX = -1.04;
  const oldLeftZ = -0.89;
  const newTallX = -0.695;
  const newLeftX = -0.985;
  const rScale = 0.286 / 0.36;
  const smooth = (e0: number, e1: number, x: number): number => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    let cx: number;
    let cz: number;
    let kegH: number;
    if (x > 0) {
      cx = rightCx;
      cz = rightCz;
      kegH = rightH;
    } else {
      const dLeft = Math.hypot(x - oldLeftX, z - oldLeftZ);
      const dTall = Math.hypot(x - oldTallX, z - oldTallZ);
      kegH = 0.45;
      if (dLeft < dTall) {
        x = newLeftX + (x - oldLeftX) * rScale;
        z = oldLeftZ + (z - oldLeftZ) * rScale;
        cx = newLeftX;
        cz = oldLeftZ;
      } else {
        x = newTallX + (x - oldTallX) * rScale;
        z = oldTallZ + (z - oldTallZ) * rScale;
        cx = newTallX;
        cz = oldTallZ;
      }
    }
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    if (r > 0.04) {
      const h = ((y % kegH) + kegH) % kegH / kegH;
      const rib1 = Math.exp(-Math.pow((h - 0.333) / 0.028, 2));
      const rib2 = Math.exp(-Math.pow((h - 0.667) / 0.028, 2));
      const chimeTop = smooth(0.89, 0.96, h);
      const chimeBot = smooth(0.11, 0.04, h);
      const waist = Math.exp(-Math.pow((h - 0.12) / 0.026, 2)) + Math.exp(-Math.pow((h - 0.88) / 0.026, 2));
      const dr = 0.0085 * (rib1 + rib2) + 0.006 * (chimeTop + chimeBot) - 0.003 * waist;
      const mul = (r + dr) / r;
      x = cx + dx * mul;
      z = cz + dz * mul;
    }
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
};

/**
 * room-009 / M173 Point 1: Smooth warm brushed steel beer kegs with two clean rolled ribs, chime collar,
 * aged ochre-yellow center band, and camera-facing upper-chime hand slot (no fine stacked-ring ridges).
 * Pass 10 sheen gating (lampLevel > 0.001) kept strictly intact.
 */
export const kegsMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  // M173 Point 1: Use smooth isotropic "plain" base layer instead of "steel" (which has 160-line horizontal ring noise)
  // so the keg body reads as smooth steel with two rolled ribs matching V1.
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // M163 Point 7: warmer, darker pewter-bronze steel matching V1 (L 31-38, a* 16-17 vs prior L 46-49, a* 5.4-6.2).
  material.color.set("#826764");
  material.metalness = 0.48;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#6c5451");
  (u.wRough.value as THREE.Vector2).set(0.24, 0.36);
  (u.wStain.value as THREE.Vector4).y = 0.04;
  (u.wDetail.value as THREE.Vector4).y = 0.0001;
  (u.wDetail.value as THREE.Vector4).z = 0.04;

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <roughnessmap_fragment>",
        `  float kegBandMask = 0.0;
  float kegRibCrevice = 0.0;
  float kegChime = 0.0;
  float kegSlotCutout = 0.0;
  float kegSlotRim = 0.0;
  float kegBrush = 1.0;
  {
    // Left/back stacks use 0.45 m tall kegs; right keg uses 0.60 m.
    float kegH = wRoom.x < 0.0 ? 0.45 : 0.60;
    float h = fract(max(wRoom.y, 0.0) / kegH);
    // Smooth steel body (M173 Point 1: no periodic horizontal striping/stacked rings)
    kegBrush = 1.0;
    // Two clean rolled ribs at h = 1/3 and 2/3 + stepped chimes
    float ribShadow = exp(-pow((h - 0.312) / 0.017, 2.0)) + exp(-pow((h - 0.646) / 0.017, 2.0));
    float ribCrest = exp(-pow((h - 0.338) / 0.017, 2.0)) + exp(-pow((h - 0.672) / 0.017, 2.0));
    kegRibCrevice = clamp(ribShadow, 0.0, 1.0);
    float chimeStep = exp(-pow((h - 0.105) / 0.016, 2.0)) + exp(-pow((h - 0.895) / 0.016, 2.0));
    float chimeLip = smoothstep(0.065, 0.0, h) + smoothstep(0.935, 1.0, h);
    kegChime = clamp(chimeStep * 0.85 + chimeLip * 0.70, 0.0, 1.0);

    // Camera-facing upper-chime stadium hand slot (V1 detail, h around 0.922)
    float sideFace = 1.0 - smoothstep(0.45, 0.85, abs(wNormal.y));
    vec2 nHoriz = normalize(vec2(wNormal.x, wNormal.z) + vec2(1e-5));
    vec2 slotFace = normalize(vec2(0.24, 0.97));
    float azSin = nHoriz.x * slotFace.y - nHoriz.y * slotFace.x;
    float azCos = dot(nHoriz, slotFace);
    if (sideFace > 0.35 && azCos > 0.65 && h > 0.82 && h < 0.985) {
      // Stadium SDF in (angular offset, vertical h offset)
      vec2 sp = vec2(azSin, (h - 0.918) * 3.8);
      vec2 q = abs(sp) - vec2(0.18, 0.045);
      float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.055;
      kegSlotCutout = 1.0 - smoothstep(-0.012, 0.012, sd);
      kegSlotRim = smoothstep(-0.010, 0.014, sd) * (1.0 - smoothstep(0.014, 0.058, sd));
    }

    float steelMod = kegBrush * (1.0 - 0.32 * kegRibCrevice - 0.16 * kegChime + 0.22 * ribCrest + 0.30 * kegSlotRim);
    // Balance vertical lamp-cone falloff across stacked kegs so lower kegs stay as dark as V1 (L 31-38 across stack)
    // while upper kegs retain V1's smooth pewter highlight.
    float stackShade = mix(0.28, 1.24, smoothstep(0.68, 1.22, wRoom.y));
    // Painted aged ochre-yellow identification band between the two rolling ribs (narrower like V1: h in 0.40..0.58)
    kegBandMask = sideFace * smoothstep(0.39, 0.415, h) * (1.0 - smoothstep(0.565, 0.59, h));
    // Subtle aged scuff wear on the muted ochre-yellow paint (no periodic horizontal banding)
    float wear = clamp(0.88 + 0.12 * sin(wRoom.x * 19.0 + wRoom.z * 17.0 + h * 11.0), 0.76, 1.0);
    vec3 ochrePaint = vec3(0.215, 0.145, 0.036) * wear * stackShade * (1.0 - 0.20 * kegRibCrevice);
    vec3 steelBase = diffuseColor.rgb * steelMod * stackShade;
    steelBase = mix(steelBase, steelBase * 0.42, kegSlotCutout * 0.88);
    diffuseColor.rgb = mix(steelBase, ochrePaint, kegBandMask * 0.78);
  }
#include <roughnessmap_fragment>
  // Steel is smooth-brushed (0.24..0.36); painted ochre band, recessed slot & crevices are rougher.
  roughnessFactor = mix(clamp(roughnessFactor + 0.18 * kegRibCrevice + 0.10 * kegChime - 0.08 * kegSlotRim, 0.20, 0.68), 0.62, kegBandMask);
  roughnessFactor = mix(roughnessFactor, 0.82, kegSlotCutout);`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  // Brushed warm pewter steel; low metalness on painted ochre band, slot recess, and crevices.
  metalnessFactor = mix(0.50 * (1.0 - 0.35 * kegRibCrevice), 0.08, max(kegBandMask, kegSlotCutout));`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Anisotropic brushed warm steel cylindrical vertical sheen & metallic roll-off under lamp.
  if (flagged < 0.5) {
    vec2 nH = vec2(wNormal.x, wNormal.z);
    float nHLen = length(nH);
    if (nHLen > 0.05) {
      nH /= nHLen;
      vec3 toCamW = normalize(cameraPosition - wRoom);
      vec2 vH = normalize(vec2(toCamW.x, toCamW.z) + vec2(1e-5));
      vec2 lH = normalize(vec2(uBulb.x - wRoom.x, uBulb.z - wRoom.z) + vec2(1e-5));
      vec2 hH = normalize(lH + vH);
      float ndh = max(dot(nH, hH), 0.0);
      float ndv = max(dot(normalize(wNormal), toCamW), 0.0);
      // Cylindrical roll-off: darken shadow flanks so the steel cylinder reads metallic, not flat.
      float flank = mix(0.60, 1.04, smoothstep(0.12, 0.86, ndh));
      reflectedLight.indirectDiffuse *= mix(flank, mix(0.76, 1.02, smoothstep(0.15, 0.85, ndh)), kegBandMask);
      // Anisotropic vertical specular stripe + broad brushed metallic sheen + grazing Fresnel (Pass 10: zero at ?lamp=0).
      if (lampLevel > 0.001) {
        float stackSpec = mix(0.45, 1.0, smoothstep(0.32, 1.28, wRoom.y));
        float anisoTight = pow(ndh, 20.0);
        float anisoBroad = pow(ndh, 4.2);
        float fresnel = pow(1.0 - ndv, 3.0);
        float steelFactor = (1.0 - kegBandMask) * (1.0 - 0.55 * kegSlotCutout) * (1.0 - 0.50 * kegRibCrevice) * (1.0 - 0.22 * kegChime) * stackSpec;
        vec3 warmSteelTint = vec3(0.88, 0.66, 0.63) * kegBrush;
        vec3 lampTint = mix(warmSteelTint, uLampColour * warmSteelTint, 0.36);
        vec3 anisoSpec = lampTint * lampLevel * steelFactor * (0.18 * anisoTight + 0.058 * anisoBroad + 0.042 * fresnel + 0.14 * kegSlotRim * anisoBroad);
        // Subtle satin specular on the painted ochre band so it curves with the keg.
        vec3 bandSpec = vec3(0.24, 0.17, 0.07) * lampLevel * kegBandMask * stackSpec * (0.045 * pow(ndh, 8.0));
        reflectedLight.directSpecular += anisoSpec + bandSpec;
      }
    }
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.kegs.baked.v6";
  return material;
};

/**
 * M163 Point 5: Extract the baked lightmap UV centroid of the largest front-facing triangle
 * on the wall phone housing so procedural handset, round buttons, thick coiled cord, and
 * chrome cradle prongs all sample the exact Cycles baked phone-front lighting (blocking
 * unshadowed live neon through the solid back wall at ?lamp=0).
 */
export const extractPhoneFrontUv = (source: THREE.BufferGeometry): [number, number] => {
  const row = places.find((p) => p.id === "phone");
  const cx = row ? row.at[0] : 1.64;
  const cy = row ? row.at[1] : 1.53;
  const cz = row ? row.at[2] : -1.965;
  const h = row ? row.size[1] : 0.37;
  const d = row ? row.size[2] : 0.07;
  const hh = h * 0.5;
  const hd = d * 0.5;
  const zFace = cz + hd;
  const pos = source.getAttribute("position") as THREE.BufferAttribute | undefined;
  const norm = source.getAttribute("normal") as THREE.BufferAttribute | undefined;
  const uv = source.getAttribute("uv") as THREE.BufferAttribute | undefined;
  if (!pos || !uv) return [0.5, 0.5];
  const idx = source.getIndex();
  const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
  // Target upper-right unoccluded front-facing (+Z normal) body triangle (away from old keypad-plate shadow)
  const targetX = cx + 0.11;
  const targetY = cy + 0.13;
  let bestDist = Infinity;
  let bestUv: [number, number] = [0.5, 0.5];
  for (let t = 0; t < triCount; t++) {
    const a = idx ? idx.getX(t * 3) : t * 3;
    const b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    const maxZ = Math.max(pos.getZ(a), pos.getZ(b), pos.getZ(c));
    const minZ = Math.min(pos.getZ(a), pos.getZ(b), pos.getZ(c));
    const minY = Math.min(pos.getY(a), pos.getY(b), pos.getY(c));
    if (maxZ > zFace + 0.0018 || minZ < zFace - 0.003 || minY < cy - hh - 0.005) continue;
    if (norm) {
      const avgNz = (norm.getZ(a) + norm.getZ(b) + norm.getZ(c)) / 3;
      if (avgNz < 0.92) continue;
    }
    const tx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3;
    const ty = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
    const dist = Math.hypot(tx - targetX, ty - targetY);
    if (dist < bestDist) {
      bestDist = dist;
      bestUv = [
        (uv.getX(a) + uv.getX(b) + uv.getX(c)) / 3,
        (uv.getY(a) + uv.getY(b) + uv.getY(c)) / 3,
      ];
    }
  }
  return bestUv;
};

const preparePhonePart = (geom: THREE.BufferGeometry, uvPoint: [number, number]): THREE.BufferGeometry => {
  const g = geom.index ? geom.toNonIndexed() : geom.clone();
  if (!g.getAttribute("normal")) g.computeVertexNormals();
  const count = g.getAttribute("position").count;
  const uvs = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    uvs[i * 2] = uvPoint[0];
    uvs[i * 2 + 1] = uvPoint[1];
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  for (const key of Object.keys(g.attributes)) {
    if (key !== "position" && key !== "normal" && key !== "uv") g.deleteAttribute(key);
  }
  return g;
};

/**
 * M163 Point 5: Upgraded wall phone geometry matching V1's silhouette and details:
 * - Preserves the Cycles lightmapped rounded housing body from shapes.glb
 * - Chunky vintage handset (~24-27 px wide in V1 vs old 7-8 px stick) with sculpted ear/mouth cups
 * - 3x4 grid of small round cylindrical pushbuttons directly on the housing face (no square tiles/plate)
 * - One thick dark coiled handset cord hanging in a tight U-loop on the left under the handset
 */
export const buildPhoneGeometry = (tier: Tier, source: THREE.BufferGeometry): THREE.BufferGeometry => {
  const row = places.find((p) => p.id === "phone");
  const cordRow = places.find((p) => p.id === "phone.cord");
  const cx = row ? row.at[0] : 1.64;
  const cy = row ? row.at[1] : 1.53;
  const cz = row ? row.at[2] : -1.965;
  const w = row ? row.size[0] : 0.35;
  const h = row ? row.size[1] : 0.37;
  const d = row ? row.size[2] : 0.07;
  const hh = h * 0.5;
  const hd = d * 0.5;
  const zFace = cz + hd;
  const frontUv = extractPhoneFrontUv(source);

  const geos: THREE.BufferGeometry[] = [];

  // 1. Keep original lightmapped phone housing body triangles from shapes.glb
  const srcPos = source.getAttribute("position") as THREE.BufferAttribute;
  const srcNorm = source.getAttribute("normal") as THREE.BufferAttribute | undefined;
  const srcUv = source.getAttribute("uv") as THREE.BufferAttribute | undefined;
  const srcIdx = source.getIndex();
  const triCount = srcIdx ? Math.floor(srcIdx.count / 3) : Math.floor(srcPos.count / 3);
  const bodyPos: number[] = [];
  const bodyNorm: number[] = [];
  const bodyUv: number[] = [];
  for (let t = 0; t < triCount; t++) {
    const a = srcIdx ? srcIdx.getX(t * 3) : t * 3;
    const b = srcIdx ? srcIdx.getX(t * 3 + 1) : t * 3 + 1;
    const c = srcIdx ? srcIdx.getX(t * 3 + 2) : t * 3 + 2;
    const maxZ = Math.max(srcPos.getZ(a), srcPos.getZ(b), srcPos.getZ(c));
    const minY = Math.min(srcPos.getY(a), srcPos.getY(b), srcPos.getY(c));
    if (maxZ > zFace + 0.0018 || minY < cy - hh - 0.005) continue;
    for (const v of [a, b, c]) {
      bodyPos.push(srcPos.getX(v), srcPos.getY(v), srcPos.getZ(v));
      if (srcNorm) bodyNorm.push(srcNorm.getX(v), srcNorm.getY(v), srcNorm.getZ(v));
      if (srcUv) bodyUv.push(srcUv.getX(v), srcUv.getY(v));
      else bodyUv.push(frontUv[0], frontUv[1]);
    }
  }
  const bodyGeo = new THREE.BufferGeometry();
  bodyGeo.setAttribute("position", new THREE.Float32BufferAttribute(bodyPos, 3));
  if (bodyNorm.length === bodyPos.length) {
    bodyGeo.setAttribute("normal", new THREE.Float32BufferAttribute(bodyNorm, 3));
  } else {
    bodyGeo.computeVertexNormals();
  }
  bodyGeo.setAttribute("uv", new THREE.Float32BufferAttribute(bodyUv, 2));
  geos.push(bodyGeo);

  // Flush unoccluded front-face panel covering the old baked keypad-plate shadow rectangle
  const frontPanel = new THREE.BoxGeometry(w - 0.022, h - 0.022, 0.0018);
  frontPanel.translate(cx, cy, zFace + 0.0004);
  geos.push(preparePhonePart(frontPanel, frontUv));
  frontPanel.dispose();

  // 2. Chunky vintage bakelite handset on the left (~0.070 m wide = ~25-27 px in V1 2720x1530)
  const hx = cx - w * 0.295;
  const radSegs = tier === "rough" ? 8 : 14;
  const cupSegs = tier === "rough" ? 10 : 18;
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, h * 0.33, 0.026),
    new THREE.Vector3(-0.002, h * 0.16, 0.040),
    new THREE.Vector3(-0.003, 0, 0.044),
    new THREE.Vector3(-0.002, -h * 0.16, 0.040),
    new THREE.Vector3(0, -h * 0.33, 0.026),
  ]);
  const handleRaw = new THREE.TubeGeometry(handleCurve, tier === "rough" ? 12 : 20, 0.035, radSegs, false);
  // Subtle oval grip profile (chunky ~0.070 m wide in X, sleek ~0.050 m deep in Z)
  const hPos = handleRaw.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < hPos.count; i++) {
    const z = hPos.getZ(i);
    hPos.setZ(i, 0.036 + (z - 0.036) * 0.72);
  }
  handleRaw.computeVertexNormals();
  handleRaw.translate(hx, cy, zFace);
  geos.push(preparePhonePart(handleRaw, frontUv));
  handleRaw.dispose();

  // Sculpted rounded earpiece and mouthpiece bell cups at top and bottom of handset
  const cupProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.038, 0.0),
    new THREE.Vector2(0.043, 0.008),
    new THREE.Vector2(0.044, 0.022),
    new THREE.Vector2(0.040, 0.036),
    new THREE.Vector2(0.030, 0.046),
    new THREE.Vector2(0.015, 0.052),
    new THREE.Vector2(0.0, 0.054),
  ];
  for (const sy of [1, -1]) {
    const cup = new THREE.LatheGeometry(cupProfile, cupSegs);
    cup.rotateX(Math.PI / 2);
    cup.translate(hx + 0.004, cy + sy * h * 0.325, zFace + 0.004);
    geos.push(preparePhonePart(cup, frontUv));
    cup.dispose();
  }

  // 3. 3x4 grid of small round pushbuttons directly on the housing front face (no square plate)
  const btnSegs = tier === "rough" ? 8 : 14;
  const kx0 = cx + w * 0.14;
  const ky0 = cy - h * 0.035;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const btn = new THREE.CylinderGeometry(0.0108, 0.0120, 0.009, btnSegs);
      btn.rotateX(Math.PI / 2);
      btn.translate(kx0 + (c - 1) * 0.042, ky0 + (1.5 - r) * 0.034, zFace + 0.0045);
      geos.push(preparePhonePart(btn, frontUv));
      btn.dispose();
    }
  }
  // Small horizontal lower accent bar/button beneath keypad (matches V1 ref)
  const lowerBtn = new THREE.BoxGeometry(0.032, 0.009, 0.005);
  lowerBtn.translate(kx0, ky0 - 0.102, zFace + 0.003);
  geos.push(preparePhonePart(lowerBtn, frontUv));
  lowerBtn.dispose();

  // 4. M175 Touch 2: One continuous coiled handset cord in a rounded U-loop matching V1 at 1x and 4x:
  // wider legs (13-16 px), gravity-stretched hang (~10 px high, ~6 px low), loop bottom ~row 702-728, span x 1955-2008.
  const low = (cordRow ? cordRow.at[1] - cordRow.size[1] * 0.5 : 0.87) + 0.022;
  const xLeft = hx + 0.005;
  const xRight = cx - w * 0.015;
  const yTopL = cy - h * 0.43;
  const yTopR = cy - hh;
  const uRadius = Math.max(0.026, 0.5 * ((xRight + 0.004) - (xLeft - 0.006)));
  const xU = 0.5 * ((xLeft - 0.006) + (xRight + 0.004));
  const yU = low + uRadius;
  const guidePts: THREE.Vector3[] = [];
  // Left descending leg from handset bottom
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const x = xLeft - 0.006 * t - 0.004 * Math.sin(Math.PI * t);
    const y = yTopL + (yU - yTopL) * t;
    const z = zFace + 0.019 - 0.004 * t;
    guidePts.push(new THREE.Vector3(x, y, z));
  }
  // Smooth semicircular bottom U-turn
  for (let i = 1; i <= 10; i++) {
    const ang = Math.PI + (Math.PI * i) / 11;
    guidePts.push(new THREE.Vector3(xU + uRadius * Math.cos(ang), yU + uRadius * Math.sin(ang), zFace + 0.015));
  }
  // Right ascending leg into single base grommet
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const x = xRight + 0.004 * (1 - t);
    const y = yU + (yTopR - yU) * t;
    const z = zFace + 0.015 - 0.017 * t;
    guidePts.push(new THREE.Vector3(x, y, z));
  }
  const centerCurve = new THREE.CatmullRomCurve3(guidePts);
  const turns = tier === "rough" ? 18 : 37;
  const per = tier === "rough" ? 5 : 7;
  const totalSteps = turns * per;
  const coilR = 0.0142;
  const wireR = 0.0066;
  // Uniform arc-length centerline points with gravity-stretched variable turn density (~10 px apart high, ~6 px low)
  const centerPts = centerCurve.getSpacedPoints(totalSteps);
  const yTopMax = Math.max(yTopL, yTopR);
  const ySpan = Math.max(0.05, yTopMax - low);
  const densityAt = (y: number): number => {
    const hNorm = Math.max(0, Math.min(1, (y - low) / ySpan));
    // Lower density (wider pitch ~10 px) near top of legs; higher density (tighter pitch ~6 px) near bottom U-loop
    return 1.48 - 0.88 * Math.pow(hNorm, 0.72);
  };
  const cumPhase = new Float64Array(totalSteps + 1);
  for (let i = 1; i <= totalSteps; i++) {
    const ym = 0.5 * (centerPts[i - 1].y + centerPts[i].y);
    cumPhase[i] = cumPhase[i - 1] + densityAt(ym);
  }
  const phaseScale = (turns * Math.PI * 2) / (cumPhase[totalSteps] || 1);
  const helixPts: THREE.Vector3[] = [];
  const zAxis = new THREE.Vector3(0, 0, 1);
  const tan = new THREE.Vector3();
  const binorm = new THREE.Vector3();
  const norm = new THREE.Vector3();
  for (let i = 0; i <= totalSteps; i++) {
    const prev = centerPts[Math.max(0, i - 1)];
    const next = centerPts[Math.min(totalSteps, i + 1)];
    tan.subVectors(next, prev).normalize();
    binorm.crossVectors(tan, zAxis);
    if (binorm.lengthSq() < 1e-6) binorm.set(1, 0, 0);
    else binorm.normalize();
    norm.crossVectors(binorm, tan).normalize();
    const s = i / totalSteps;
    // Short clean end taper so tight coils start right below handset and end right at the single base grommet
    const endTaper = Math.min(1, s / 0.025, (1 - s) / 0.025);
    const r = coilR * (0.28 + 0.72 * endTaper);
    const ang = cumPhase[i] * phaseScale;
    const hp = centerPts[i]
      .clone()
      .addScaledVector(binorm, r * Math.cos(ang))
      .addScaledVector(norm, r * Math.sin(ang));
    helixPts.push(hp);
  }
  const cordCurve = new THREE.CatmullRomCurve3(helixPts);
  const cordGeo = new THREE.TubeGeometry(cordCurve, totalSteps, wireR, tier === "rough" ? 4 : 6, false);
  geos.push(preparePhonePart(cordGeo, frontUv));
  cordGeo.dispose();

  const merged = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  if (!merged) throw new Error("room: failed to merge phone geometry");
  if (source.getIndex()) {
    const count = merged.getAttribute("position").count;
    const indices = count > 65535 ? new Uint32Array(count) : new Uint16Array(count);
    for (let i = 0; i < count; i++) indices[i] = i;
    merged.setIndex(new THREE.BufferAttribute(indices, 1));
  }
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

/**
 * room-008 / M163 Point 5: Wall phone with dark weathered grey-taupe housing, chunky black
 * bakelite handset on the left, one thick dark coiled cord hanging below, and small round
 * pushbuttons on the right.
 */
export const phoneMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // M168 Call 260(b): Lighter warm grey-brown housing albedo matching V1 (L* 44.2 face under keys, 55.0 top strip).
  material.color.set("#cac3bc");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#b0aaa4");
  (u.wRough.value as THREE.Vector2).set(0.42, 0.58);
  (u.wStain.value as THREE.Vector4).y = 0.05;

  const row = places.find((p) => p.id === "phone");
  const cx = row ? row.at[0] : 1.64;
  const cy = row ? row.at[1] : 1.53;
  const cz = row ? row.at[2] : -1.965;
  const w = row ? row.size[0] : 0.35;
  const h = row ? row.size[1] : 0.37;
  const d = row ? row.size[2] : 0.07;

  const extra = {
    uPhonePos: { value: new THREE.Vector3(cx, cy, cz) },
    uPhoneSize: { value: new THREE.Vector3(w, h, d) },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec3 uPhonePos;
uniform vec3 uPhoneSize;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float phoneSpecMask = 0.0;
  float phoneMetalMask = 0.0;
  float phoneCordMask = 0.0;
  {
    vec3 lp = wRoom - uPhonePos;
    float hw = uPhoneSize.x * 0.5;
    float hh = uPhoneSize.y * 0.5;
    float hd = uPhoneSize.z * 0.5;
    // Coiled cord hangs below body (y < -hh + 0.006)
    bool isCord = lp.y < -hh + 0.006;
    // Chunky handset & ear/mouthpiece cups protrude in front of body face (z > hd + 0.002) on left side
    bool isHandset = !isCord && lp.x < -0.020 && lp.z > hd + 0.002;
    // Small round push-buttons & lower accent bar protrude from front face (z > hd + 0.0022) on right side
    bool isKeys = !isCord && !isHandset && lp.x > -0.015 && lp.z > hd + 0.0022;

    if (isCord) {
      // M175 Touch 2: Warmer dark brown-black rubber coiled cord matching V1 ([61, 31, 28] in darkest fifth, less red)
      float coilFacing = clamp(0.58 + 0.42 * wNormal.z, 0.46, 1.0);
      float coilTop = clamp(0.74 + 0.26 * wNormal.y, 0.58, 1.0);
      diffuseColor.rgb = vec3(0.185, 0.145, 0.165) * coilFacing * coilTop;
      phoneCordMask = 1.0;
      phoneSpecMask = 0.56;
    } else if (isHandset) {
      // Chunky dark charcoal/bakelite handset with smooth rounded grip highlight and cup rim detail
      vec3 bakelite = vec3(0.068, 0.064, 0.070);
      float cupDist = min(
        length(vec2(lp.x + uPhoneSize.x * 0.275, lp.y - uPhoneSize.y * 0.325)),
        length(vec2(lp.x + uPhoneSize.x * 0.275, lp.y + uPhoneSize.y * 0.325))
      );
      float cupRim = exp(-pow((cupDist - 0.036) / 0.0045, 2.0));
      float handleSheen = 0.76 + 0.28 * pow(clamp(wNormal.z, 0.0, 1.0), 1.4);
      diffuseColor.rgb = bakelite * handleSheen * (1.0 + 0.22 * cupRim);
      phoneSpecMask = 0.88;
    } else if (isKeys) {
      // Small round warm-ivory pushbuttons with dark cylindrical side recess (restored to c3a74d3d per M175)
      bool isKeyFace = wNormal.z > 0.65;
      if (isKeyFace) {
        diffuseColor.rgb = vec3(0.62, 0.59, 0.53);
        phoneSpecMask = 0.70;
      } else {
        diffuseColor.rgb = vec3(0.14, 0.13, 0.12);
        phoneSpecMask = 0.20;
      }
    } else {
      // Weathered warm grey-brown matte vintage housing body (M174 Point 3: restore right-rim darkening to L ~30.0
      // while keeping face under keys and top strip unchanged).
      float edgeX = abs(lp.x) / max(hw, 0.01);
      float edgeY = abs(lp.y) / max(hh, 0.01);
      float chamfer = smoothstep(0.86, 0.99, max(edgeX, edgeY));
      float rightRim = smoothstep(0.76, 0.96, lp.x / max(hw, 0.01));
      float rightSideFace = smoothstep(0.12, 0.60, wNormal.x);
      float topGrad = 0.90 + 0.22 * clamp(lp.y / max(hh, 0.01), -1.0, 1.0);
      vec3 bodyCol = diffuseColor.rgb * topGrad * (1.0 - 0.20 * chamfer) * (1.0 - 0.64 * max(rightRim, rightSideFace));
      // Soft recessed cast shadow under the chunky handset on the left side of the front face
      if (lp.z > hd - 0.008 && lp.x < -0.010) {
        float bayMask = smoothstep(-0.010, -0.042, lp.x) * (1.0 - smoothstep(0.88, 0.96, edgeY));
        bodyCol *= mix(1.0, 0.52, bayMask);
      }
      // Upper vintage number-card / label plate above the round buttons on the right upper face (matches V1)
      if (lp.z > hd - 0.008 && lp.x > -0.004 && lp.x < hw - 0.024 && lp.y > 0.068 && lp.y < 0.108) {
        float lx = (lp.x - (-0.004)) / max((hw - 0.024) - (-0.004), 0.01);
        float ly = (lp.y - 0.068) / (0.108 - 0.068);
        float lEdge = max(abs(lx - 0.5) * 2.0, abs(ly - 0.5) * 2.0);
        if (lEdge > 0.86) {
          bodyCol = vec3(0.24, 0.23, 0.21);
          phoneMetalMask = 0.55;
        } else {
          float textLine = smoothstep(0.30, 0.75, sin(ly * 24.0)) * smoothstep(0.12, 0.24, lx) * (1.0 - smoothstep(0.76, 0.88, lx));
          bodyCol = mix(vec3(0.60, 0.56, 0.48), vec3(0.28, 0.26, 0.24), textLine * 0.36);
        }
      }
      // Subtle top recessed speaker/logo slot above the number card (matches V1)
      if (lp.z > hd - 0.008 && lp.x > 0.004 && lp.x < hw - 0.032 && lp.y > 0.132 && lp.y < 0.148) {
        bodyCol *= 0.62;
      }
      // Subtle molded housing seam & corner mounting screw recesses
      float wallShadow = smoothstep(0.0, -hd, lp.z);
      diffuseColor.rgb = bodyCol * (1.0 - 0.25 * wallShadow);
      phoneSpecMask = 0.38;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(mix(0.52, 0.34, phoneSpecMask), 0.28, phoneMetalMask);
  roughnessFactor = mix(roughnessFactor, 0.44, phoneCordMask);`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  metalnessFactor = mix(metalnessFactor, 0.80, phoneMetalMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Matte dark housing, bakelite handset, metallic bezel & coiled cord specular strictly scaled by lampLevel (zero at ?lamp=0).
  if (flagged < 0.5 && lampLevel > 0.001 && phoneSpecMask > 0.05) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float tight = pow(ndh, 28.0) * 0.16;
    float broad = pow(ndh, 7.0) * 0.045;
    float fresnel = pow(1.0 - ndv, 3.0) * 0.045;
    vec3 specTint = mix(vec3(0.62, 0.58, 0.54), vec3(0.82, 0.80, 0.78), phoneMetalMask);
    reflectedLight.directSpecular += lampLevel * uLampColour * specTint * phoneSpecMask * (tight + broad + fresnel);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.phone.baked.v3";
  return material;
};

/**
 * Pass 5 / M163 Point 5: Procedural dark brushed-steel wall-phone cradle brackets, twin switchhook
 * prongs, and bottom cord grommet collar (positioned at phone center in shapes.ts), with baked
 * lightmap UVs from the phone front face so unshadowed live neon is completely blocked at ?lamp=0.
 */
export const buildPhoneCradleGeometry = (tier: Tier, frontUv: [number, number] = [0.5, 0.5]): THREE.BufferGeometry => {
  const row = places.find((p) => p.id === "phone");
  const w = row ? row.size[0] : 0.35;
  const h = row ? row.size[1] : 0.37;
  const d = row ? row.size[2] : 0.07;
  const hx = -w * 0.295;
  const zFace = d * 0.5;
  const segs = tier === "rough" ? 6 : 10;
  const geos: THREE.BufferGeometry[] = [];

  for (const sy of [1, -1]) {
    const cy = sy * h * 0.20;
    // Escutcheon backplate mounted flush to the phone cradle bay
    const plate = new THREE.BoxGeometry(0.058, 0.024, 0.006);
    plate.translate(hx, cy, zFace + 0.002);
    geos.push(plate);
    // Twin dark-steel cradle fork prongs hugging the chunky handset shaft
    for (const sx of [-1, 1]) {
      const arm = new THREE.BoxGeometry(0.007, 0.011, 0.028);
      arm.translate(hx + sx * 0.035, cy, zFace + 0.016);
      geos.push(arm);
      // Upward-hooked tip at the front of each prong
      const tip = new THREE.BoxGeometry(0.007, 0.013, 0.006);
      tip.translate(hx + sx * 0.035, cy + sy * 0.004, zFace + 0.029);
      geos.push(tip);
    }
  }
  // Single compact cord grommet collar at bottom of phone housing (aligned with right leg of the coiled cord U-loop)
  const grommet = new THREE.CylinderGeometry(0.0085, 0.0072, 0.007, segs);
  grommet.translate(-w * 0.015, -h * 0.5 - 0.002, d * 0.44);
  geos.push(grommet);

  const merged = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  if (!merged) throw new Error("room: failed to merge phone cradle geometry");
  const count = merged.getAttribute("position").count;
  const uvs = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    uvs[i * 2] = frontUv[0];
    uvs[i * 2 + 1] = frontUv[1];
  }
  merged.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

export const phoneCradleMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("steel", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  material.color.set("#5e6064");
  material.metalness = 0.52;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#3e4044");
  (u.wRough.value as THREE.Vector2).set(0.36, 0.48);
  (u.wStain.value as THREE.Vector4).y = 0.05;

  const extra = {
    uCradleLampLevel: { value: 1.0 },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uCradleLampLevel;`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Brushed-steel specular glint strictly scaled by uCradleLampLevel (zero at ?lamp=0).
  if (flagged < 0.5 && uCradleLampLevel > 0.001) {
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.56, 0.0, 1.0)).xyz + vViewPosition);
    vec3 halfV = normalize(toLampV + toEyeV);
    float ndh = max(dot(nV, halfV), 0.0);
    float ndv = max(dot(nV, toEyeV), 0.0);
    float chromeSpec = pow(ndh, 32.0) * 0.28 + pow(ndh, 8.0) * 0.07 + pow(1.0 - ndv, 3.0) * 0.06;
    reflectedLight.directSpecular += uCradleLampLevel * vec3(0.88, 0.84, 0.78) * chromeSpec;
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.phone.cradle.baked.v2";
  return material;
};

/**
 * M163 Point 2: Slim matte wooden beaded-curtain top header rail tucked flush under door.height.
 * Removes the Pass 5 glossy metallic brass brackets/screws/lip that caught a blinding white
 * specular wedge (x 820..876, y 151..168) from the live world.light.neon PointLight at ?lamp=0.
 */
export const buildBeadsRailGeometry = (tier: Tier): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 5 : 8;
  const rw = door.width;
  const geos: THREE.BufferGeometry[] = [];

  // M174 Point 2: Tuck header bar flush at door.height (local y 0.004..0.010, max.y <= 0.01)
  // while still straddling zBack inside door.head so dark slivers under the head = 0 px and the right-wall white wedge stays 0 px.
  const bar = new THREE.BoxGeometry(rw - 0.02, 0.006, 0.044);
  bar.translate(0, 0.007, 0.012);
  geos.push(bar);

  const rod = new THREE.CylinderGeometry(0.0015, 0.0015, rw - 0.02, segs);
  rod.rotateZ(Math.PI / 2);
  rod.translate(0, 0.0055, 0.004);
  geos.push(rod);

  const merged = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  if (!merged) throw new Error("room: failed to merge beads rail geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

export const beadsRailMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  // M174 Point 2: Soft mauve-rose wood header matching underside of doorway head so no dark slivers (<40) appear.
  material.color.set("#8b5a6d");
  material.metalness = 0.0;
  material.roughness = 0.92;
  material.envMapIntensity = 0.0;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#72485a");
  (u.wRough.value as THREE.Vector2).set(0.90, 0.96);
  (u.wStain.value as THREE.Vector4).y = 0.04;

  const extra = {
    uRailHalfW: { value: door.width * 0.5 },
    uRailLampLevel: { value: 1.0 },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uRailHalfW;
uniform float uRailLampLevel;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
  roughnessFactor = 0.94;`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  metalnessFactor = 0.0;`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Keep underside of header rail soft matte mauve (no neon specular blowout, no dark slivers < 40).
  if (flagged < 0.5) {
    reflectedLight.directSpecular *= 0.0;
    reflectedLight.directDiffuse *= mix(0.28, 1.0, uRailLampLevel);
    reflectedLight.indirectDiffuse += vec3(0.22, 0.075, 0.135) * mix(0.35, 1.0, uRailLampLevel);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.beads.rail.v4";
  return material;
};

/**
 * M174 Point 1 & M182 Point 2: Mauve-lit doorway bead strands matching V1: 4 to 5 px wide at seat distance,
 * long continuous tubular beads (~42 per strand) with very faint subtle joints so strands read as smooth
 * continuous lines at 1x rather than dashed. Count (25 strands), spacing (~14 px), and body tone stay unchanged.
 */
export const buildBeadStrandGeometry = (tier: Tier): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 5 : 8;
  const long = door.height * 0.99;
  const geos: THREE.BufferGeometry[] = [];

  // Continuous inner cord nearly matching bead radius so neon never bleeds through joints to look dashed
  const cord = new THREE.CylinderGeometry(0.0058, 0.0058, long, segs, 1, true);
  cord.translate(0, -long * 0.5, 0);
  geos.push(cord);

  // Long tubular beads (~42 on film, ~24 on rough) filling 96% of each pitch with only subtle micro-seams
  const count = tier === "rough" ? 24 : 42;
  const pitch = (long - 0.01) / count;
  const beadH = pitch * 0.96;
  const beadR = 0.0068;
  const openBead = tier === "rough";
  for (let i = 0; i < count; i++) {
    const y = -0.008 - (i + 0.5) * pitch;
    const r = beadR * (0.95 + 0.08 * ((i * 7) % 3) * 0.5);
    const bead = new THREE.CylinderGeometry(r * 0.94, r * 0.94, beadH, segs, 1, openBead);
    bead.translate(0, y, 0);
    geos.push(bead);
  }

  const merged = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  if (!merged) throw new Error("room: failed to merge bead strand geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

export const beadsStrandMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  // Dusty mauve strands lit by the pink neon behind them (M168 Call 258c + M182 Point 2 faint joints).
  material.color.set("#7c4a62");
  material.metalness = 0.0;
  material.roughness = 0.86;
  material.envMapIntensity = 0.06;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#5e344a");
  (u.wRough.value as THREE.Vector2).set(0.86, 0.95);
  (u.wStain.value as THREE.Vector4).y = 0.04;

  const count = tier === "rough" ? 24 : 42;
  const pitch = (door.height * 0.99 - 0.01) / count;
  const extra = {
    lampLevel: { value: 1.0 },
    uNeonLevel: { value: 1.0 },
    uBeadPitch: { value: pitch },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float lampLevel;
uniform float uNeonLevel;
uniform float uBeadPitch;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float beadJointMask = 0.0;
  {
    // Very faint occasional joints along object-space y matching V1 (spread ~8-11, smooth lines at 1x, M182 Point 2)
    float localY = max(0.0, -wAt.y - 0.008);
    float beadIdx = floor(localY / max(uBeadPitch, 0.01));
    float phase = fract(localY / max(uBeadPitch, 0.01));
    float dJoint = min(phase, 1.0 - phase);
    float jointVar = fract(sin(beadIdx * 43.17 + floor(wRoom.x * 28.0) * 19.73) * 43758.5453);
    float faintGate = mix(0.22, 1.0, smoothstep(0.35, 0.85, jointVar));
    beadJointMask = (1.0 - smoothstep(0.018, 0.068, dJoint)) * faintGate;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.31, 0.43), beadJointMask * 0.18);
  }
#include <roughnessmap_fragment>`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  if (flagged < 0.5) {
    reflectedLight.directSpecular *= 0.05 * lampLevel;
    // Soft mauve translucency/rim scatter from the pink neon alcove directly behind the beads (zero when neon is off).
    float hProx = exp(-pow((wAt.y + 0.28) / 0.95, 2.0));
    float neonWrap = 0.26 + 0.74 * hProx;
    // M186 Point 2(e): bring joint scatter part of the way back so strand texture is just seen at 2x (follows uNeonLevel).
    vec3 beadScatter = mix(vec3(0.145, 0.044, 0.088), vec3(0.26, 0.10, 0.175), beadJointMask * 0.62);
    reflectedLight.indirectDiffuse += uNeonLevel * neonWrap * beadScatter;
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.beads.strand.v6";
  return material;
};

/**
 * M163 Point 2: Thick rounded-rectangle neon tube matching V1's thick blazing white-pink bar
 * instead of a thin pink line.
 */
export const buildNeonTubeGeometry = (tier: Tier): THREE.BufferGeometry => {
  const [cx, cy, cz] = neon.at;
  const w = neon.size[0];
  const h = neon.size[1];
  const rad = 0.022;
  const corner = h * 0.36;
  const perCorner = tier === "rough" ? 4 : 8;
  const radialSegs = tier === "rough" ? 8 : 14;

  const pts: THREE.Vector3[] = [];
  const corners: Array<[number, number, number]> = [
    [w * 0.5 - corner, -h * 0.5 + corner, -90],
    [w * 0.5 - corner, h * 0.5 - corner, 0],
    [-w * 0.5 + corner, h * 0.5 - corner, 90],
    [-w * 0.5 + corner, -h * 0.5 + corner, 180],
  ];
  for (const [ccx, ccy, a0] of corners) {
    for (let k = 0; k <= perCorner; k++) {
      const a = THREE.MathUtils.degToRad(a0 + (90 * k) / perCorner);
      pts.push(new THREE.Vector3(cx + ccx + corner * Math.cos(a), cy + ccy + corner * Math.sin(a), cz + 0.012));
    }
  }
  const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal", 0.25);
  const tubularSegs = tier === "rough" ? 44 : 88;
  const geom = new THREE.TubeGeometry(curve, tubularSegs, rad, radialSegs, true);
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
};

export interface NeonTubeMat {
  material: THREE.MeshBasicMaterial;
  base: THREE.Color;
  uniforms: {
    uNeonLevel: { value: number };
    uFlagged: { value: number };
  };
}

export const neonTubeMaterial = (colour: number): NeonTubeMat => {
  const base = new THREE.Color(colour);
  const material = new THREE.MeshBasicMaterial({ color: base.clone(), name: "room.stand-in.glow" });
  const uniforms = {
    uNeonLevel: { value: 1.0 },
    uFlagged: { value: 0.0 },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vNeonNormal;
varying vec3 vNeonViewDir;`,
      )
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
  vNeonNormal = normalize(normalMatrix * normal);
  vNeonViewDir = normalize(-mvPosition.xyz);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uNeonLevel;
uniform float uFlagged;
varying vec3 vNeonNormal;
varying vec3 vNeonViewDir;`,
      )
      .replace(
        "#include <opaque_fragment>",
        `  if (uFlagged < 0.5 && uNeonLevel > 0.001) {
    float facing = abs(dot(normalize(vNeonNormal), normalize(vNeonViewDir)));
    float core = smoothstep(0.16, 0.58, facing);
    vec3 edgePink = vec3(2.10, 0.28, 0.95);
    vec3 coreWhitePink = vec3(3.85, 3.20, 3.55);
    vec3 litTube = mix(edgePink, coreWhitePink, core);
    outgoingLight = mix(outgoingLight, litTube, uNeonLevel);
  }
#include <opaque_fragment>`,
      );
  };
  material.customProgramCacheKey = () => "world.room.neon.tube.v2";
  return { material, base, uniforms };
};

/**
 * M163 Point 2: Dark matte backing behind the doorway neon tube so the nearby neon PointLight
 * renders the interior of the rectangle as rich magenta-pink rather than blowing it out to white,
 * letting the thick white-pink neon bar read crisply through the bead curtain as in V1.
 */
export const neonBackingMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  material.color.set("#2c1824");
  material.metalness = 0.0;
  material.roughness = 0.96;
  material.envMapIntensity = 0.0;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#20101a");
  (u.wRough.value as THREE.Vector2).set(0.94, 0.99);
  (u.wStain.value as THREE.Vector4).y = 0.02;

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_fragment_end>\n#endif",
      `#include <lights_fragment_end>
#endif
  if (flagged < 0.5) {
    reflectedLight.directSpecular *= 0.0;
    reflectedLight.indirectSpecular *= 0.0;
  }`,
    );
  };
  material.customProgramCacheKey = () => "world.room.neon.backing.v1";
  return material;
};

/**
 * room-004: Twisted dark-red & cream lamp pull cord with a dark tapered cone handle and tan cone ferrule,
 * keeping handle origin at (0, 0, 0) so lampPlaces().handle stays exact and anchoring the cord's upper end
 * strictly at the dome's inside wall (M163 1b).
 */
export const pullCordRestAnchorOffset = (rimYOverride?: number): number => {
  const pullR = Math.hypot(lamp.pull.x, lamp.pull.z);
  const anchorRestY = lampDomeInsideY(pullR + 0.005, rimYOverride);
  const handleRestY = lamp.rimY - lamp.pull.below;
  return Math.max(lamp.pull.handleHigh * 0.5 + 0.05, anchorRestY - handleRestY);
};

export const buildPullCordGeometry = (tier: Tier, rimYOverride?: number): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 10 : 18;
  const hh = lamp.pull.handleHigh; // 0.06 m
  const cordTop = pullCordRestAnchorOffset(rimYOverride);

  const tagPart = (g: THREE.BufferGeometry, partId: number): THREE.BufferGeometry => {
    const flat = g.index ? g.toNonIndexed() : g.clone();
    if (!flat.getAttribute("normal")) flat.computeVertexNormals();
    const count = flat.getAttribute("position").count;
    if (!flat.getAttribute("uv")) flat.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    const arr = new Float32Array(count);
    arr.fill(partId);
    flat.setAttribute("aPullPart", new THREE.Float32BufferAttribute(arr, 1));
    return flat;
  };

  // 0: Dark tapered cone handle centered at y = 0 (wider rounded base at bottom, narrow top collar).
  const conePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -hh * 0.5),
    new THREE.Vector2(0.0085, -hh * 0.5),
    new THREE.Vector2(0.0115, -hh * 0.42),
    new THREE.Vector2(0.0102, -hh * 0.18),
    new THREE.Vector2(0.0072, hh * 0.15),
    new THREE.Vector2(0.0046, hh * 0.42),
    new THREE.Vector2(0.0038, hh * 0.5),
    new THREE.Vector2(0.0, hh * 0.5),
  ];
  const coneRaw = new THREE.LatheGeometry(conePts, segs);
  const cone = tagPart(coneRaw, 0);
  coneRaw.dispose();

  // 1: Twisted cord rising straight from top of handle to the dome's inside wall (stretched dynamically in shader).
  const cordLen = cordTop - hh * 0.5;
  const cordSegsY = tier === "rough" ? 20 : 48;
  const cordRaw = new THREE.CylinderGeometry(0.0031, 0.0031, cordLen, segs, cordSegsY, false);
  cordRaw.translate(0, hh * 0.5 + cordLen * 0.5, 0);
  // Subtle helical ridge on the cord so the silhouette reads as twisted cord, not smooth wire or beads.
  const pos = cordRaw.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 1e-5) {
      const ang = Math.atan2(z, x);
      const twist = 1.0 + 0.14 * Math.sin(ang * 2.0 + y * 240.0);
      pos.setX(i, x * twist);
      pos.setZ(i, z * twist);
    }
  }
  pos.needsUpdate = true;
  cordRaw.computeVertexNormals();
  const cord = tagPart(cordRaw, 1);
  cordRaw.dispose();

  // 2: Small tan cone ferrule seated at the dome's inside wall where the cord enters (V1: x 1157..1170, y 105..125).
  const ferruleH = 0.022;
  const ferrulePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, cordTop - ferruleH),
    new THREE.Vector2(0.0035, cordTop - ferruleH),
    new THREE.Vector2(0.0044, cordTop - ferruleH * 0.65),
    new THREE.Vector2(0.0068, cordTop - ferruleH * 0.12),
    new THREE.Vector2(0.0070, cordTop),
    new THREE.Vector2(0.0, cordTop),
  ];
  const ferruleRaw = new THREE.LatheGeometry(ferrulePts, segs);
  const ferrule = tagPart(ferruleRaw, 2);
  ferruleRaw.dispose();

  const merged = mergeGeometries([cone, cord, ferrule], false);
  cone.dispose();
  cord.dispose();
  ferrule.dispose();
  if (!merged) throw new Error("room: failed to merge pull cord geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

export const pullCordMaterial = (tier: Tier, rimYOverride?: number): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#442824");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wRough.value as THREE.Vector2).set(0.55, 0.78);
  (u.wStain.value as THREE.Vector4).y = 0.04;

  const halfHandle = lamp.pull.handleHigh * 0.5;
  const restCordTop = pullCordRestAnchorOffset(rimYOverride);
  const baseCordLen = Math.max(0.05, restCordTop - halfHandle);
  const extra = {
    uHandleTop: { value: halfHandle },
    uBaseCordLen: { value: baseCordLen },
    uCordTarget: { value: new THREE.Vector3(0, restCordTop, 0) },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
attribute float aPullPart;
varying float vPullPart;
uniform float uHandleTop;
uniform float uBaseCordLen;
uniform vec3 uCordTarget;`,
      )
      .replace(
        "  wAt = transformed;",
        `  vPullPart = aPullPart;
  if (aPullPart > 0.5 && aPullPart < 1.5) {
    float t = clamp((transformed.y - uHandleTop) / max(uBaseCordLen, 0.001), 0.0, 1.0);
    vec3 startPos = vec3(0.0, uHandleTop, 0.0);
    vec3 span = uCordTarget - startPos;
    transformed = startPos + span * t + vec3(transformed.x, 0.0, transformed.z);
  } else if (aPullPart >= 1.5) {
    float dy = transformed.y - (uHandleTop + uBaseCordLen);
    transformed = uCordTarget + vec3(transformed.x, dy, transformed.z);
  }
  wAt = transformed;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying float vPullPart;
uniform float uHandleTop;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  {
    if (vPullPart < 0.5) {
      // Dark bronze/espresso cone handle
      diffuseColor.rgb = vec3(0.032, 0.022, 0.019);
    } else if (vPullPart < 1.5) {
      // Twisted dark-red and warm-cream cord strands
      float ang = atan(wAt.z, wAt.x);
      float spiral = smoothstep(-0.25, 0.25, sin(ang * 2.0 + wAt.y * 240.0));
      vec3 darkRed = vec3(0.13, 0.022, 0.020);
      vec3 cream = vec3(0.54, 0.46, 0.30);
      diffuseColor.rgb = mix(darkRed, cream, spiral);
    } else {
      // Tan cone ferrule at the dome's inside wall (V1)
      diffuseColor.rgb = vec3(0.46, 0.36, 0.22);
    }
  }
#include <roughnessmap_fragment>`,
      );
  };
  material.customProgramCacheKey = () => "world.room.pull.cord.v2";
  return material;
};

// ---- Left-wall background props: bottle shelf, wall calendar, vintage radio ----

const propHash2 = (x: number, y: number): number => {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
};

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

const mixRgb = (a: readonly [number, number, number], b: readonly [number, number, number], t: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

// Distance from point (px, py) to line segment (ax, ay)-(bx, by).
const segDist = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  const t = lenSq > 1e-8 ? clamp01(((px - ax) * dx + (py - ay) * dy) / lenSq) : 0;
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
};

// 5x7 crisp bitmap glyphs for calendar header & day digits.
const CAL_GLYPHS: Record<string, readonly string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
};

const sampleGlyphText = (
  text: string,
  u: number,
  v: number,
  u0: number,
  v0: number,
  charW: number,
  charH: number,
  gap: number,
): boolean => {
  if (v < v0 || v >= v0 + charH) return false;
  const stride = charW + gap;
  const relU = u - u0;
  if (relU < 0) return false;
  const ci = Math.floor(relU / stride);
  if (ci < 0 || ci >= text.length) return false;
  const localU = relU - ci * stride;
  if (localU >= charW) return false;
  const glyph = CAL_GLYPHS[text[ci]];
  if (!glyph) return false;
  const gx = Math.min(4, Math.floor((localU / charW) * 5));
  const gy = Math.min(6, Math.floor(((v - v0) / charH) * 7));
  return glyph[gy]?.[gx] === "1";
};

// Signed-like emblem ink coverage (0..1) for each of the 6 V1/V3 bottle labels in normalized [0..1]x[0..1].
/**
 * M163 Point 7 (B25): V1 six-bottle emblems indexed along z from back wall (-z, right in V1)
 * toward player (+z, left in V1):
 *   0: cobalt-blue glass   -> cowboy boot
 *   1: golden-amber glass  -> 5-pointed star
 *   2: amber-brown glass   -> vintage shield / seal crest
 *   3: emerald-green glass -> nautical anchor
 *   4: tall clear glass    -> crown / crest emblem
 *   5: tall clear glass    -> rooster silhouette
 */
const bottleEmblemInk = (idx: number, u: number, v: number): number => {
  const x = u * 2 - 1; // -1..1 left to right
  const y = 1 - v * 2; // +1 top, -1 bottom
  if (idx === 0) {
    // Bottle 0 (rightmost in V1, cobalt-blue): fine cowboy boot silhouette
    const shaft = x >= -0.34 && x <= 0.02 && y >= -0.30 && y <= 0.46 && y <= 0.46 - 0.06 * Math.cos(((x + 0.16) / 0.18) * Math.PI);
    const foot = x >= -0.34 && x <= 0.48 && y >= -0.46 && y <= -0.14 && (x <= 0.08 || y <= -0.14 - 0.54 * Math.pow((x - 0.08) / 0.40, 1.3));
    const toe = Math.hypot((x - 0.40) * 2.3, (y + 0.37) * 3.1) < 0.24;
    const heelCut = x > -0.14 && x < 0.01 && y < -0.39;
    return (shaft || foot || toe) && !heelCut ? 1 : 0;
  }
  if (idx === 1) {
    // Bottle 1 (golden-yellow / honey amber): crisp 5-pointed star
    const ang = Math.atan2(y, x);
    const r = Math.hypot(x, y);
    const sector = (((ang - Math.PI / 2) % ((Math.PI * 2) / 5)) + (Math.PI * 2) / 5) % ((Math.PI * 2) / 5);
    const half = Math.PI / 5;
    const dAng = Math.abs(sector - half);
    const rOuter = 0.54;
    const rInner = 0.22;
    const t = dAng / half;
    const edgeR = (rInner * rOuter * Math.sin(half)) / (rInner * Math.sin(half * t) + rOuter * Math.sin(half * (1 - t)) + 1e-6);
    return r <= edgeR ? 1 : 0;
  }
  if (idx === 2) {
    // Bottle 2 (amber-brown whiskey, 4th from left in V1): 5-pointed star on a heraldic shield (M182 Point 4)
    // Classic heater shield outline: flat/arched top at y = 0.44, sides curving down to point at y = -0.52
    const shieldHalfW = (yy: number) => {
      if (yy > 0.44 || yy < -0.52) return -1;
      if (yy >= 0.08) return 0.44;
      const t = (0.08 - yy) / 0.60; // 0 at y=0.08, 1 at bottom point y=-0.52
      return 0.44 * Math.pow(Math.max(0, 1 - t * t), 0.72);
    };
    const hw = shieldHalfW(y);
    const inShield = hw > 0 && Math.abs(x) <= hw;
    // Bold shield border (outer edge + slight inner double line)
    if (hw > 0) {
      const topBar = y >= 0.37 && y <= 0.44 && Math.abs(x) <= 0.44;
      const sideEdge = Math.abs(Math.abs(x) - hw) < 0.048 && y <= 0.44 && y >= -0.52;
      const tipPoint = Math.hypot(x, y + 0.50) < 0.055;
      if (topBar || sideEdge || tipPoint) return 0.95;
    }
    // Crisp 5-pointed star centered inside the shield
    if (inShield) {
      const sy = y - 0.02;
      const ang = Math.atan2(sy, x);
      const r = Math.hypot(x, sy);
      const sector = (((ang - Math.PI / 2) % ((Math.PI * 2) / 5)) + (Math.PI * 2) / 5) % ((Math.PI * 2) / 5);
      const half = Math.PI / 5;
      const dAng = Math.abs(sector - half);
      const rOuter = 0.28;
      const rInner = 0.12;
      const t = dAng / half;
      const edgeR = (rInner * rOuter * Math.sin(half)) / (rInner * Math.sin(half * t) + rOuter * Math.sin(half * (1 - t)) + 1e-6);
      if (r <= edgeR) return 0.95;
    }
    return 0;
  }
  if (idx === 3) {
    // Bottle 3 (emerald-green): fine nautical anchor
    const ring = Math.abs(Math.hypot(x, y - 0.48) - 0.09) < 0.034;
    const shaft = segDist(x, y, 0, 0.39, 0, -0.46) < 0.044;
    const crossbar = segDist(x, y, -0.26, 0.25, 0.26, 0.25) < 0.038;
    const flukeR = Math.hypot(x, y + 0.06);
    const flukes = Math.abs(flukeR - 0.42) < 0.048 && y < -0.10 && Math.abs(x) < 0.46;
    const tipL = segDist(x, y, -0.40, -0.14, -0.48, -0.04) < 0.04;
    const tipR = segDist(x, y, 0.40, -0.14, 0.48, -0.04) < 0.04;
    return ring || shaft || crossbar || flukes || tipL || tipR ? 1 : 0;
  }
  if (idx === 4) {
    // Bottle 4 (tall slim clear glass, 2nd from left in V1): vintage royal crown (M173.4)
    // Base circlet band with horizontal double trim & jewel dots
    const baseRimBot = segDist(x, y, -0.42, -0.34, 0.42, -0.34) < 0.035;
    const baseRimTop = segDist(x, y, -0.45, -0.18, 0.45, -0.18) < 0.032;
    const baseSides =
      segDist(x, y, -0.42, -0.34, -0.52, 0.18) < 0.034 ||
      segDist(x, y, 0.42, -0.34, 0.52, 0.18) < 0.034;
    const jewels =
      Math.hypot(x, y + 0.26) < 0.042 ||
      Math.hypot(x + 0.22, y + 0.26) < 0.036 ||
      Math.hypot(x - 0.22, y + 0.26) < 0.036;
    // Five curved crown arches / tines rising from the band to topped pearl orbs
    const peakL = segDist(x, y, -0.52, 0.18, -0.32, -0.04) < 0.030 || segDist(x, y, -0.32, -0.04, -0.24, 0.28) < 0.030;
    const peakC = segDist(x, y, -0.24, 0.28, -0.12, -0.02) < 0.030 || segDist(x, y, -0.12, -0.02, 0.0, 0.36) < 0.032 ||
                  segDist(x, y, 0.0, 0.36, 0.12, -0.02) < 0.032 || segDist(x, y, 0.12, -0.02, 0.24, 0.28) < 0.030;
    const peakR = segDist(x, y, 0.24, 0.28, 0.32, -0.04) < 0.030 || segDist(x, y, 0.32, -0.04, 0.52, 0.18) < 0.030;
    const pearls =
      Math.hypot(x + 0.52, y - 0.22) < 0.048 ||
      Math.hypot(x + 0.24, y - 0.32) < 0.050 ||
      Math.hypot(x, y - 0.41) < 0.056 ||
      Math.hypot(x - 0.24, y - 0.32) < 0.050 ||
      Math.hypot(x - 0.52, y - 0.22) < 0.048;
    // Cross atop the center orb
    const cross = segDist(x, y, 0, 0.44, 0, 0.58) < 0.024 || segDist(x, y, -0.06, 0.52, 0.06, 0.52) < 0.022;
    return baseRimBot || baseRimTop || baseSides || jewels || peakL || peakC || peakR || pearls || cross ? 0.95 : 0;
  }
  // Bottle 5 (leftmost in V1, tall clear glass): fine rooster silhouette
  const body = Math.hypot((x + 0.04) * 1.6, (y + 0.02) * 2.0) < 0.38;
  const neck = segDist(x, y, -0.14, 0.05, -0.20, 0.36) < 0.085;
  const head = Math.hypot((x + 0.21) * 1.8, (y - 0.38) * 1.8) < 0.13;
  const beak = segDist(x, y, -0.28, 0.38, -0.40, 0.35) < 0.034;
  const comb = Math.hypot((x + 0.18) * 2.0, (y - 0.48) * 2.4) < 0.10;
  const tail1 = segDist(x, y, 0.14, 0.06, 0.42, 0.28) < 0.072;
  const tail2 = segDist(x, y, 0.18, 0.01, 0.46, 0.14) < 0.062;
  const tail3 = segDist(x, y, 0.16, -0.04, 0.42, -0.02) < 0.052;
  const leg1 = segDist(x, y, -0.05, -0.18, -0.08, -0.44) < 0.03;
  const leg2 = segDist(x, y, 0.07, -0.18, 0.09, -0.44) < 0.03;
  const foot = segDist(x, y, -0.15, -0.44, 0.17, -0.44) < 0.026;
  return body || neck || head || beak || comb || tail1 || tail2 || tail3 || leg1 || leg2 || foot ? 1 : 0;
};

const bottleLabelTextures = new Map<number, THREE.DataTexture>();

const bottleLabelsTexture = (tier: Tier): THREE.DataTexture => {
  const cellW = tier === "rough" ? 64 : 128;
  const cellH = tier === "rough" ? 80 : 160;
  const cached = bottleLabelTextures.get(cellW);
  if (cached) return cached;

  const width = cellW * 6;
  const height = cellH;
  const data = new Uint8Array(width * height * 4);
  const paperBase: readonly [number, number, number] = [218, 198, 166];
  const paperEdge: readonly [number, number, number] = [184, 160, 128];
  const inkCol: readonly [number, number, number] = [44, 36, 30];

  for (let b = 0; b < 6; b++) {
    for (let py = 0; py < cellH; py++) {
      for (let px = 0; px < cellW; px++) {
        const u = (px + 0.5) / cellW;
        const v = (py + 0.5) / cellH;
        // Fine parchment label silhouettes with delicate inner hairline border (no thick black frame).
        let inside = true;
        let hairline = false;
        if (b === 0) {
          // Cobalt-blue boot bottle: gently arched parchment label
          const topY = 0.05 + 0.08 * Math.pow((u - 0.5) * 2.0, 2.0);
          inside = u >= 0.05 && u <= 0.95 && v >= topY && v <= 0.95;
          hairline =
            inside &&
            ((u >= 0.08 && u <= 0.10) ||
              (u >= 0.90 && u <= 0.92) ||
              (v >= topY + 0.025 && v <= topY + 0.045) ||
              (v >= 0.905 && v <= 0.925));
        } else {
          inside = u >= 0.05 && u <= 0.95 && v >= 0.05 && v <= 0.95;
          hairline =
            inside &&
            ((u >= 0.08 && u <= 0.10) ||
              (u >= 0.90 && u <= 0.92) ||
              (v >= 0.075 && v <= 0.095) ||
              (v >= 0.905 && v <= 0.925));
        }

        const idx = (py * width + (b * cellW + px)) * 4;
        if (!inside) {
          data[idx] = 0;
          data[idx + 1] = 0;
          data[idx + 2] = 0;
          data[idx + 3] = 0;
          continue;
        }

        const edgeDist = Math.min(u, 1 - u, v, 1 - v);
        const ageVig = clamp01(1 - edgeDist * 4.0) * 0.38;
        const grain = 0.95 + 0.09 * propHash2(px + b * 197, py);
        let col = mixRgb(paperBase, paperEdge, ageVig);
        col = [col[0] * grain, col[1] * grain, col[2] * grain];
        if (hairline) col = mixRgb(col, inkCol, 0.34);

        // 2x2 supersampled fine emblem ink
        let ink = 0;
        for (const oy of [-0.25, 0.25]) {
          for (const ox of [-0.25, 0.25]) {
            ink += bottleEmblemInk(b, (px + 0.5 + ox) / cellW, (py + 0.5 + oy) / cellH);
          }
        }
        ink *= 0.25;
        if (ink > 0) col = mixRgb(col, inkCol, ink * 0.86);

        data[idx] = Math.max(0, Math.min(255, Math.round(col[0])));
        data[idx + 1] = Math.max(0, Math.min(255, Math.round(col[1])));
        data[idx + 2] = Math.max(0, Math.min(255, Math.round(col[2])));
        data[idx + 3] = 255;
      }
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.name = `room.shelf.bottle-labels.${cellW}`;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  bottleLabelTextures.set(cellW, tex);
  return tex;
};

/**
 * M173 Point 4: Keep shelf board and brackets untouched with their baked UVs, and replace the six
 * faceted GLB bottle cylinders with smooth 24-segment turned LatheGeometry bottles at the exact
 * measured bottle centers and V1 descending heights, preserving per-bottle baked lightmap UVs.
 */
export const reshapeShelfGeometry = (source: THREE.BufferGeometry): THREE.BufferGeometry => {
  const flat = source.index ? source.toNonIndexed() : source.clone();
  const pos = flat.getAttribute("position") as THREE.BufferAttribute;
  const uv = flat.getAttribute("uv") as THREE.BufferAttribute | undefined;
  const baseY = 1.49;
  const v1H = [0.192, 0.198, 0.208, 0.222, 0.244, 0.252];
  // M182 Point 4: Broad shoulders on the two clear bottles (bi 4 crown, bi 5 rooster) matching V1 instead of slim tubes
  const bodyR = [0.031, 0.030, 0.031, 0.032, 0.0345, 0.0375];
  const neckR = [0.011, 0.0105, 0.0105, 0.0105, 0.0105, 0.0108];

  const stats = Array.from({ length: 6 }, () => ({
    sx: 0,
    sz: 0,
    n: 0,
    bestScore: -Infinity,
    bestU: 0.5,
    bestV: 0.5,
  }));

  const keptPos: number[] = [];
  const keptUv: number[] = [];

  for (let i = 0; i < pos.count; i += 3) {
    const avgY = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    if (avgY <= 1.488) {
      for (let k = 0; k < 3; k++) {
        keptPos.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k));
        if (uv) keptUv.push(uv.getX(i + k), uv.getY(i + k));
      }
    } else {
      const avgZ = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
      const bi = avgZ < -0.618 ? 0 : avgZ < -0.5305 ? 1 : avgZ < -0.428 ? 2 : avgZ < -0.338 ? 3 : avgZ < -0.232 ? 4 : 5;
      // Pick the UV from the most room-facing (+X) mid-height triangle centroid inside this bottle's UV island
      const avgX = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
      const score = avgX * 2.0 - Math.abs(avgY - (baseY + 0.08));
      if (uv && score > stats[bi].bestScore) {
        stats[bi].bestScore = score;
        stats[bi].bestU = (uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2)) / 3;
        stats[bi].bestV = (uv.getY(i) + uv.getY(i + 1) + uv.getY(i + 2)) / 3;
      }
      for (let k = 0; k < 3; k++) {
        stats[bi].sx += pos.getX(i + k);
        stats[bi].sz += pos.getZ(i + k);
        stats[bi].n += 1;
      }
    }
  }
  flat.dispose();

  const boardGeom = new THREE.BufferGeometry();
  boardGeom.setAttribute("position", new THREE.Float32BufferAttribute(keptPos, 3));
  if (uv && keptUv.length === (keptPos.length / 3) * 2) {
    boardGeom.setAttribute("uv", new THREE.Float32BufferAttribute(keptUv, 2));
  }
  boardGeom.computeVertexNormals();

  const fallbackZ = [-0.671, -0.567, -0.482, -0.385, -0.288, -0.185];
  const geos: THREE.BufferGeometry[] = [boardGeom];

  for (let bi = 0; bi < 6; bi++) {
    const st = stats[bi];
    const cx = st.n > 0 ? st.sx / st.n : -1.19;
    const cz = st.n > 0 ? st.sz / st.n : fallbackZ[bi];
    const bu = st.bestScore > -Infinity ? st.bestU : 0.5;
    const bv = st.bestScore > -Infinity ? st.bestV : 0.5;
    const h = v1H[bi];
    const r = bodyR[bi];
    const nr = neckR[bi];
    const sh0 = bi >= 4 ? 0.56 : 0.52;
    const sh1 = bi >= 4 ? 0.72 : 0.70;
    const pts = bi >= 4
      ? [
          // Broad-shouldered clear liquor bottle silhouette with pronounced rounded shoulder & cork stopper (V1, M182 Point 4)
          new THREE.Vector2(0.001, 0),
          new THREE.Vector2(r * 0.94, 0),
          new THREE.Vector2(r, h * 0.03),
          new THREE.Vector2(r, h * sh0),
          new THREE.Vector2(r * 0.95, h * (sh0 + (sh1 - sh0) * 0.30)),
          new THREE.Vector2(r * 0.72, h * (sh0 + (sh1 - sh0) * 0.65)),
          new THREE.Vector2(nr * 1.18, h * sh1),
          new THREE.Vector2(nr, h * 0.88),
          new THREE.Vector2(nr * 1.18, h * 0.90),
          new THREE.Vector2(nr * 1.12, h * 0.915),
          // Cork stopper protruding above neck lip
          new THREE.Vector2(nr * 1.18, h * 0.92),
          new THREE.Vector2(nr * 1.24, h * 0.985),
          new THREE.Vector2(nr * 1.05, h),
          new THREE.Vector2(0.001, h),
        ]
      : [
          new THREE.Vector2(0.001, 0),
          new THREE.Vector2(r * 0.94, 0),
          new THREE.Vector2(r, h * 0.03),
          new THREE.Vector2(r, h * sh0),
          new THREE.Vector2(r * 0.88, h * (sh0 + (sh1 - sh0) * 0.38)),
          new THREE.Vector2(r * 0.56, h * (sh0 + (sh1 - sh0) * 0.76)),
          new THREE.Vector2(nr * 1.12, h * sh1),
          new THREE.Vector2(nr, h * 0.87),
          new THREE.Vector2(nr * 1.16, h * 0.895),
          new THREE.Vector2(nr * 1.14, h * 0.975),
          new THREE.Vector2(nr * 0.96, h),
          new THREE.Vector2(0.001, h),
        ];
    const rawLathe = new THREE.LatheGeometry(pts, 18);
    // Compute smooth cylindrical vertex normals BEFORE converting to non-indexed so bottles read round, not faceted!
    rawLathe.computeVertexNormals();
    const lathe = rawLathe.index ? rawLathe.toNonIndexed() : rawLathe;
    if (lathe !== rawLathe) rawLathe.dispose();
    lathe.translate(cx, baseY, cz);
    if (uv) {
      const lPos = lathe.getAttribute("position") as THREE.BufferAttribute;
      const lUv = new Float32Array(lPos.count * 2);
      for (let k = 0; k < lPos.count; k++) {
        lUv[k * 2] = bu;
        lUv[k * 2 + 1] = bv;
      }
      lathe.setAttribute("uv", new THREE.BufferAttribute(lUv, 2));
    } else if (lathe.getAttribute("uv")) {
      lathe.deleteAttribute("uv");
    }
    geos.push(lathe);
  }

  const merged = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  if (!merged) throw new Error("room: failed to merge shelf geometry");
  if (source.index) {
    const vCount = merged.getAttribute("position").count;
    const indices = vCount > 65535 ? new Uint32Array(vCount) : new Uint16Array(vCount);
    for (let j = 0; j < vCount; j++) indices[j] = j;
    merged.setIndex(new THREE.BufferAttribute(indices, 1));
  }
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

/**
 * Left-wall bottle shelf & 6 distinct liquor bottles in V1's order (M173 Point 4):
 * dark walnut shelf board/brackets below y = 1.487; above, six smooth round glass bottles
 * reading left-to-right in V1 (+z to -z): tall clear/rooster, tall clear/crown,
 * emerald-green/anchor, amber-brown/star-badge, golden-amber/star, cobalt-blue/boot.
 * Clear bottles are true translucent glass letting the plaster wall show through with a
 * subtle violet drink line at the foot and crisp glass specular streaks.
 * All specular highlights scale strictly with lampLevel so ?lamp=0 stays completely dark.
 */
export const shelfMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("wood", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.FrontSide;
  material.transparent = true;
  material.depthWrite = true;
  const labels = bottleLabelsTexture(tier);
  const extra = {
    uBottleLabels: { value: labels },
    uShelfTopY: { value: shelf.y + 0.017 }, // 1.487 m: board top is 1.485, bottles start at 1.490
  };
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform sampler2D uBottleLabels;
uniform float uShelfTopY;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float bottleGlassMask = 0.0;
  float bottleLiquidMask = 0.0;
  float bottleClearGlass = 0.0;
  float bottleClearVioletRim = 0.0;
  vec3 bottleGlassTint = vec3(1.0);
  {
    if (wRoom.y < uShelfTopY) {
      // Dark weathered walnut shelf board and brackets (V1/V3)
      float isBracket = smoothstep(uShelfTopY - 0.025, uShelfTopY - 0.04, wRoom.y);
      diffuseColor.rgb *= mix(vec3(0.66, 0.50, 0.38), vec3(0.46, 0.34, 0.26), isBracket);
      diffuseColor.a = 1.0;
    } else {
      // Six bottles ordered along z from back wall (-0.67, right in V1) toward player (-0.18, left in V1)
      float z = wRoom.z;
      int bi = 5;
      float midZ = -0.185;
      float botH = 0.252;
      float labelHalfW = 0.032;
      float labelY0 = 0.16;
      float labelY1 = 0.45;
      float capY0 = 0.915;
      // Default bi=5 (leftmost in V1): broad-shouldered clear glass bottle with rooster label, cork cap, violet pool at foot
      vec3 glassCol = vec3(0.24, 0.24, 0.23);
      vec3 liquidCol = vec3(0.26, 0.11, 0.38);
      vec3 meniscusCol = vec3(0.48, 0.24, 0.66);
      float liquidFill = 0.11;
      float isClear = 1.0;
      vec3 capCol = vec3(0.56, 0.38, 0.21);

      if (z < -0.618) {
        // Bottle 0 (rightmost in V1): cobalt-blue glass bottle with tan cap & cowboy boot label
        bi = 0; midZ = -0.671; botH = 0.192; labelHalfW = 0.030; labelY0 = 0.11; labelY1 = 0.49; capY0 = 0.88;
        glassCol = vec3(0.06, 0.21, 0.56); liquidCol = vec3(0.035, 0.12, 0.38); meniscusCol = vec3(0.24, 0.44, 0.80);
        liquidFill = 0.52; isClear = 0.0; capCol = vec3(0.50, 0.34, 0.18);
      } else if (z < -0.5305) {
        // Bottle 1: golden-yellow / honey amber bottle with dark cap & 5-pointed star label
        bi = 1; midZ = -0.567; botH = 0.198; labelHalfW = 0.030; labelY0 = 0.12; labelY1 = 0.49; capY0 = 0.89;
        glassCol = vec3(0.48, 0.32, 0.055); liquidCol = vec3(0.62, 0.38, 0.045); meniscusCol = vec3(0.86, 0.66, 0.22);
        liquidFill = 0.66; isClear = 0.15; capCol = vec3(0.07, 0.06, 0.055);
      } else if (z < -0.428) {
        // Bottle 2: amber-brown whiskey bottle with dark cap & star-on-shield label
        bi = 2; midZ = -0.482; botH = 0.208; labelHalfW = 0.030; labelY0 = 0.12; labelY1 = 0.49; capY0 = 0.89;
        glassCol = vec3(0.32, 0.15, 0.032); liquidCol = vec3(0.54, 0.21, 0.024); meniscusCol = vec3(0.80, 0.46, 0.12);
        liquidFill = 0.70; isClear = 0.15; capCol = vec3(0.06, 0.05, 0.048);
      } else if (z < -0.338) {
        // Bottle 3: emerald-green glass bottle with dark cap & nautical anchor label
        bi = 3; midZ = -0.385; botH = 0.222; labelHalfW = 0.032; labelY0 = 0.12; labelY1 = 0.50; capY0 = 0.90;
        glassCol = vec3(0.05, 0.30, 0.068); liquidCol = vec3(0.025, 0.18, 0.034); meniscusCol = vec3(0.18, 0.50, 0.16);
        liquidFill = 0.62; isClear = 0.0; capCol = vec3(0.07, 0.08, 0.06);
      } else if (z < -0.232) {
        // Bottle 4: broad-shouldered clear glass bottle with cork cap, royal crown label, violet pool at foot
        bi = 4; midZ = -0.288; botH = 0.244; labelHalfW = 0.030; labelY0 = 0.16; labelY1 = 0.46; capY0 = 0.915;
        glassCol = vec3(0.24, 0.24, 0.23); liquidCol = vec3(0.28, 0.12, 0.40); meniscusCol = vec3(0.50, 0.25, 0.68);
        liquidFill = 0.11; isClear = 1.0; capCol = vec3(0.58, 0.40, 0.22);
      }

      float yRel = clamp((wRoom.y - 1.490) / botH, 0.0, 1.0);
      if (yRel >= capY0) {
        // Natural matte cork texture on the two clear bottles (bi 4, 5), smooth cap on tinted bottles
        float corkGrain = isClear > 0.5 ? (0.86 + 0.16 * sin(yRel * 260.0) * cos(wRoom.z * 210.0) + 0.08 * sin(wRoom.y * 420.0)) : 1.0;
        diffuseColor.rgb = capCol * corkGrain;
        diffuseColor.a = 1.0;
      } else {
        vec3 nW = normalize(wNormal);
        vec3 toCamW = normalize(cameraPosition - wRoom);
        float ndv = clamp(abs(dot(nW, toCamW)), 0.0, 1.0);
        float glassEdge = pow(1.0 - ndv, 2.0);

        // Liquid fill below liquidFill with crisp meniscus rim & thick glass base punt
        float liqMask = 1.0 - smoothstep(liquidFill - 0.020, liquidFill + 0.018, yRel);
        float meniscus = exp(-pow((yRel - liquidFill) / 0.014, 2.0));
        float basePunt = smoothstep(0.095, 0.024, yRel) * (1.0 - smoothstep(0.020, 0.0, yRel));
        float baseShadow = smoothstep(0.035, 0.0, yRel);

        vec3 col;
        float alpha = 1.0;
        if (isClear > 0.5) {
          // M182 Point 4: Genuine clear glass with wall showing cleanly through, dark/clear base (NO white feet),
          // violet pool at the foot, and subtle violet right-side (-z, neon-facing) rim/contour line matching V1.
          float rightRim = smoothstep(-0.04, -0.58, nW.z) * pow(1.0 - ndv, 1.8);
          float lowerWeight = mix(0.28, 1.0, 1.0 - smoothstep(0.08, 0.56, yRel));
          float footPool = (1.0 - smoothstep(0.035, 0.135, yRel)) * smoothstep(0.0, 0.028, yRel);
          bottleClearVioletRim = clamp(rightRim * lowerWeight + footPool * 0.48 * smoothstep(-0.25, -0.60, nW.z - 0.25), 0.0, 1.0);

          vec3 clearCenter = vec3(0.14, 0.14, 0.14);
          vec3 clearRimCol = vec3(0.56, 0.56, 0.58);
          col = mix(clearCenter, clearRimCol, glassEdge * 0.88);
          // Subtle violet liquid pool at foot resting on dark glass base (no bright white punt!)
          col = mix(col, vec3(0.24, 0.11, 0.36), footPool * 0.62);
          col = mix(col, vec3(0.46, 0.22, 0.68), clamp(rightRim * lowerWeight * 0.92, 0.0, 0.88));
          // Dark contact reflection at the very bottom where glass meets walnut shelf
          col *= (1.0 - 0.58 * baseShadow);
          alpha = clamp(0.10 + 0.56 * glassEdge + 0.22 * footPool + 0.28 * baseShadow + 0.38 * rightRim * lowerWeight, 0.10, 0.84);
        } else {
          vec3 tintedEmpty = mix(glassCol * 0.78, glassCol * 1.55, glassEdge * 0.82);
          vec3 filledLiquid = liquidCol * mix(0.62, 1.24, ndv) * mix(0.82, 1.08, smoothstep(0.0, liquidFill, yRel));
          col = mix(tintedEmpty, filledLiquid, liqMask * 0.94);
          col = mix(col, meniscusCol, meniscus * 0.68);
          col = mix(col, mix(glassCol, meniscusCol, 0.55) * 1.28, basePunt * 0.42);
          col *= (1.0 - 0.25 * baseShadow);
          alpha = 1.0;
        }

        bottleGlassMask = 1.0;
        bottleLiquidMask = liqMask;
        bottleClearGlass = isClear;
        bottleGlassTint = mix(mix(vec3(1.0), mix(glassCol, liquidCol, liqMask) * 1.65 + vec3(0.22), 0.50), vec3(0.95, 0.96, 0.98), isClear * 0.85);

        // Room-facing fine parchment label panel (opaque paper on glass)
        if (wNormal.x > 0.18 && yRel >= labelY0 && yRel <= labelY1) {
          float lu = 0.5 - (z - midZ) / (labelHalfW * 2.0);
          float lv = 1.0 - (yRel - labelY0) / (labelY1 - labelY0);
          if (lu >= 0.0 && lu <= 1.0 && lv >= 0.0 && lv <= 1.0) {
            float stripU = (float(bi) + clamp(lu, 0.01, 0.99)) / 6.0;
            vec4 lbl = texture2D(uBottleLabels, vec2(stripU, clamp(lv, 0.01, 0.99)));
            if (lbl.a > 0.5) {
              col = lbl.rgb;
              alpha = 1.0;
              bottleGlassMask = 0.0;
              bottleLiquidMask = 0.0;
              bottleClearVioletRim = 0.0;
            }
          }
        }
        diffuseColor.rgb = col;
        diffuseColor.a = alpha;
      }
    }
  }
#include <roughnessmap_fragment>
  if (wRoom.y >= uShelfTopY) {
    roughnessFactor = mix(0.78, mix(0.09, 0.04, bottleClearGlass), bottleGlassMask);
  }`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  if (wRoom.y >= uShelfTopY) {
    metalnessFactor = mix(0.0, mix(0.10, 0.08, bottleClearGlass), bottleGlassMask);
  }`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Crisp glass bottle specular & V1 violet rim glint on clear bottles (strictly multiplied by lampLevel: zero at ?lamp=0).
  if (flagged < 0.5 && bottleGlassMask > 0.5 && lampLevel > 0.001) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    if (bottleClearGlass > 0.5) {
      // M186 Point 2(d): Clear glass outline seen all round at 1x + one soft cohesive highlight + violet foot rim (all scaled by lampLevel).
      float specCore = pow(ndh, 96.0);
      float specSoft = pow(ndh, 28.0);
      float rimAllRound = pow(1.0 - ndv, 2.3);
      reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.96, 0.96, 0.98) * (0.52 * specCore + 0.22 * specSoft + 0.30 * rimAllRound);
      reflectedLight.directSpecular += lampLevel * vec3(0.42, 0.16, 0.72) * bottleClearVioletRim * 0.55;
    } else {
      float specTight = pow(ndh, 72.0);
      float specBroad = pow(ndh, 16.0);
      float fresnel = pow(1.0 - ndv, 2.2);
      reflectedLight.directSpecular += lampLevel * uLampColour * bottleGlassTint * (0.56 * specTight + 0.11 * specBroad + 0.22 * fresnel);
    }
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.shelf.bottles.v6";
  return material;
};

const calendarTextures = new Map<number, THREE.DataTexture>();

const calendarTexture = (tier: Tier): THREE.DataTexture => {
  const width = tier === "rough" ? 128 : 256;
  const height = tier === "rough" ? 208 : 416;
  const cached = calendarTextures.get(width);
  if (cached) return cached;

  const data = new Uint8Array(width * height * 4);
  const paperCol: readonly [number, number, number] = [234, 226, 212];
  const inkDark: readonly [number, number, number] = [44, 38, 34];
  const inkRed: readonly [number, number, number] = [168, 52, 42];
  const gridLine: readonly [number, number, number] = [118, 108, 96];

  // October 31-day layout starting on Wednesday (col 3) for authentic 5-row vintage calendar
  const startCol = 3;
  const weekLetters = ["S", "M", "T", "W", "T", "F", "S"];

  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const u = (px + 0.5) / width;
      const v = (py + 0.5) / height;
      const grain = 0.95 + 0.09 * propHash2(px, py);
      let col: [number, number, number];

      if (v < 0.474) {
        // ---- Top half: vintage painted rainbow trout over river stones & mossy water ----
        const tv = v / 0.474; // 0..1 inside top picture
        // River backdrop: mossy olive-green upper left bank, misty warm slate water, pale river stones at foot
        const bank = clamp01(1.0 - (u * 1.15 + tv * 0.72));
        const waterBase = mixRgb([152, 150, 138], [104, 108, 96], tv * 0.55);
        col = mixRgb(waterBase, [96, 108, 76], bank * 0.80);
        // Pale river pebbles along bottom of illustration
        if (tv > 0.64) {
          const r1 = Math.hypot((u - 0.50) * 2.4, (tv - 0.80) * 4.8);
          const r2 = Math.hypot((u - 0.65) * 2.9, (tv - 0.88) * 5.8);
          const r3 = Math.hypot((u - 0.32) * 3.0, (tv - 0.89) * 5.2);
          const rock = Math.max(clamp01(1 - r1), clamp01(1 - r2) * 0.90, clamp01(1 - r3) * 0.85);
          col = mixRgb(col, [206, 196, 180], rock * 0.85);
        }
        // Soft foliage vignette at very top corners
        const topVig = clamp01((0.14 - tv) * 4.0) * 0.32;
        col = mixRgb(col, [58, 64, 50], topVig);

        // Rainbow trout facing right: u in [0.10..0.88], tv in [0.22..0.70]
        const fx = (u - 0.51) / 0.36; // -1..1 along trout body (head at +1, tail at -1)
        const fy = (tv - 0.48) / 0.165; // -1..1 vertically (-1 top back, +1 bottom belly)
        // Tapered fusiform trout silhouette
        const bodyHalfH = fx > -0.68 && fx < 1.0 ? Math.sqrt(Math.max(0, 1 - Math.pow((fx - 0.08) / 0.92, 2))) * (fx < -0.35 ? 0.55 + 0.45 * ((fx + 0.68) / 0.33) : 1.0) : 0;
        const inBody = bodyHalfH > 0.02 && Math.abs(fy) < bodyHalfH;
        // Forked tail fin on left (fx in [-1.14..-0.62])
        const tailSpan = fx >= -1.14 && fx <= -0.62 ? 0.30 + 0.72 * ((-0.62 - fx) / 0.52) : 0;
        const tailFork = fx < -0.96 ? 0.42 * ((-0.96 - fx) / 0.18) : 0;
        const inTail = tailSpan > 0 && Math.abs(fy) < tailSpan && Math.abs(fy) >= tailFork;
        // Dorsal fin on top back
        const inDorsal = fx > -0.22 && fx < 0.18 && fy < -bodyHalfH + 0.08 && fy > -1.52 + 1.15 * Math.abs(fx + 0.04);
        // Reddish-orange pelvic & anal fins on lower belly
        const inFin1 = Math.hypot((fx + 0.38) * 3.8, (fy - 0.96) * 2.6) < 0.52;
        const inFin2 = Math.hypot((fx - 0.02) * 4.4, (fy - 1.02) * 2.5) < 0.46;

        if (inTail || inDorsal) {
          col = mixRgb([146, 102, 72], [98, 74, 54], clamp01((Math.abs(fy) + 0.2) * 0.7));
        } else if (inFin1 || inFin2) {
          col = [196, 86, 56];
        }
        if (inBody) {
          const vPos = fy / (bodyHalfH + 1e-4); // -1 back, 0 mid-flank, +1 belly
          const backCol: readonly [number, number, number] = [88, 92, 66];
          const midCol: readonly [number, number, number] = [192, 176, 148];
          const bellyCol: readonly [number, number, number] = [226, 216, 196];
          col = vPos < 0 ? mixRgb(midCol, backCol, clamp01(-vPos * 1.15)) : mixRgb(midCol, bellyCol, clamp01(vPos * 1.15));
          // Characteristic coral-pink rainbow lateral stripe
          const stripe = Math.exp(-Math.pow((vPos - 0.02) / 0.30, 2));
          col = mixRgb(col, [208, 122, 100], stripe * 0.65);
          // Fine dark trout speckles along upper back
          if (vPos < 0.05 && propHash2(Math.floor(px / 2), Math.floor(py / 2)) > 0.86) {
            col = mixRgb(col, [42, 40, 34], 0.55);
          }
          // Gill plate & eye near right snout
          const gill = Math.abs(Math.hypot((fx - 0.56) * 2.4, (fy - 0.04) * 1.4) - 0.42) < 0.055 && fx < 0.58;
          if (gill) col = mixRgb(col, [84, 62, 48], 0.65);
          const eyeD = Math.hypot((fx - 0.78) * 3.8, (fy + 0.14) * 3.8);
          if (eyeD < 0.22) col = eyeD < 0.11 ? [28, 24, 22] : [214, 196, 158];
        }
        // Subtle dark border around top print
        if (u < 0.02 || u > 0.98 || tv < 0.02) col = mixRgb(col, [44, 40, 34], 0.48);
      } else if (v < 0.488) {
        // ---- Fold crease shadow between picture card and calendar sheet ----
        col = [96, 88, 78];
      } else {
        // ---- Bottom half: crisp cream/white calendar sheet with month title & 7x5 grid ----
        col = [paperCol[0], paperCol[1], paperCol[2]];
        // Subtle fold shadow just below crease
        if (v < 0.505) col = mixRgb(col, [152, 142, 128], (0.505 - v) / 0.017 * 0.45);

        // Bold month title "OCTOBER" centered in v in [0.512..0.550]
        const title = "OCTOBER";
        const tCharW = 0.052;
        const tGap = 0.014;
        const tW = title.length * tCharW + (title.length - 1) * tGap;
        if (sampleGlyphText(title, u, v, 0.5 - tW * 0.5, 0.512, tCharW, 0.038, tGap)) {
          col = [inkDark[0], inkDark[1], inkDark[2]];
        }

        // Calendar grid box: u in [0.065..0.935], v in [0.602..0.942]
        const gx0 = 0.065;
        const gx1 = 0.935;
        const gy0 = 0.602;
        const gy1 = 0.942;
        const cw = (gx1 - gx0) / 7;
        const ch = (gy1 - gy0) / 5;

        // Weekday letters above each column (clear breathing room above grid line)
        if (v >= 0.564 && v <= 0.588 && u >= gx0 && u <= gx1) {
          const cIdx = Math.min(6, Math.floor((u - gx0) / cw));
          const cMid = gx0 + (cIdx + 0.5) * cw;
          if (sampleGlyphText(weekLetters[cIdx], u, v, cMid - 0.013, 0.566, 0.026, 0.019, 0.004)) {
            col = cIdx === 0 ? [inkRed[0], inkRed[1], inkRed[2]] : [inkDark[0], inkDark[1], inkDark[2]];
          }
        }

        // Grid lines & day numbers 1..31
        if (u >= gx0 - 0.004 && u <= gx1 + 0.004 && v >= gy0 - 0.004 && v <= gy1 + 0.004) {
          const fu = (u - gx0) / cw;
          const fv = (v - gy0) / ch;
          const nearVLine = Math.abs(fu - Math.round(fu)) < 0.045;
          const nearHLine = Math.abs(fv - Math.round(fv)) < 0.055;
          if (nearVLine || nearHLine) {
            col = mixRgb(col, gridLine, 0.78);
          } else if (fu >= 0 && fu < 7 && fv >= 0 && fv < 5) {
            const cIdx = Math.floor(fu);
            const rIdx = Math.floor(fv);
            const day = rIdx * 7 + cIdx - startCol + 1;
            if (day >= 1 && day <= 31) {
              const s = String(day);
              const dW = 0.025;
              const dH = 0.026;
              const dGap = 0.005;
              const totalW = s.length * dW + (s.length - 1) * dGap;
              const cellRight = gx0 + (cIdx + 1) * cw - 0.014;
              const cellTop = gy0 + rIdx * ch + 0.011;
              if (sampleGlyphText(s, u, v, cellRight - totalW, cellTop, dW, dH, dGap)) {
                col = cIdx === 0 ? [inkRed[0], inkRed[1], inkRed[2]] : [inkDark[0], inkDark[1], inkDark[2]];
              }
            }
          }
        }

        // Subtle multi-page stack edge along bottom and left borders (V1 ref)
        if (u < 0.022) {
          const stackLine = Math.sin(u * 420.0) > 0.2 ? 0.82 : 0.94;
          col = [col[0] * stackLine, col[1] * stackLine, col[2] * stackLine];
        }
        if (v > 0.976) {
          const stackLine = Math.sin(v * 520.0) > 0.2 ? 0.80 : 0.92;
          col = [col[0] * stackLine, col[1] * stackLine, col[2] * stackLine];
        }

        // Subtle curled bottom-right page corner matching V1 ref (pure matte paper albedo, zero emissive)
        if (u > 0.74 && v > 0.79) {
          // Gently curved diagonal fold line across bottom-right corner
          const foldLine = 1.725 - 0.035 * Math.pow((u - 0.88) / 0.14, 2);
          const diag = u + v * 0.84;
          // Lifted flap boundary curves slightly inward toward the corner tip
          const flapEdge = 1.635 + 0.028 * Math.pow((u - 0.86) / 0.15, 2);
          if (diag > foldLine) {
            // Exposed shadowed underlying calendar page behind the lifted corner
            const depth = clamp01((diag - foldLine) / 0.12);
            const underShadow = mixRgb([122, 110, 94], [166, 152, 134], depth * 0.72);
            col = underShadow;
          } else if (diag > flapEdge) {
            // Curled-back paper underside with rounded highlight ridge & soft shadow near inner edge
            const t = clamp01((diag - flapEdge) / (foldLine - flapEdge)); // 0 at flap tip, 1 at fold crease
            const ridge = Math.sin(t * Math.PI);
            const flapBase: readonly [number, number, number] = [208, 196, 176];
            const flapPeak: readonly [number, number, number] = [244, 236, 222];
            col = mixRgb(flapBase, flapPeak, ridge * 0.85);
            // Crisp hairline crease along the outer edge of the curled flap
            if (t < 0.12) col = mixRgb(col, [118, 106, 92], (0.12 - t) / 0.12 * 0.65);
          } else if (diag > flapEdge - 0.045) {
            // Soft cast shadow on the flat page just above/left of the curled flap
            const sh = clamp01(1 - (flapEdge - diag) / 0.045);
            col = mixRgb(col, [126, 114, 98], sh * sh * 0.42);
          }
        }
      }

      const idx = (py * width + px) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(col[0] * grain)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(col[1] * grain)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(col[2] * grain)));
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.name = `room.calendar.sheet.${width}x${height}`;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  calendarTextures.set(width, tex);
  return tex;
};

/**
 * Left-wall hanging calendar (V1/V3): crisp off-white paper month sheet with bold header,
 * 7x5 grid lines and day numerals below, and a vintage rainbow trout river illustration above.
 * Pure matte paper albedo driven strictly by baked lighting (zero emissive at ?lamp=0).
 */
export const calendarMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  const tex = calendarTexture(tier);
  const row = places.find((p) => p.id === "calendar");
  const cy = row ? row.at[1] : 1.15;
  const cz = row ? row.at[2] : -0.33;
  const ch = row ? row.size[1] : 0.42;
  const cw = row ? row.size[2] : 0.26;
  const extra = {
    uCalMap: { value: tex },
    uCalBounds: { value: new THREE.Vector4(cz - cw * 0.5, cz + cw * 0.5, cy - ch * 0.5, cy + ch * 0.5) },
  };
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform sampler2D uCalMap;
uniform vec4 uCalBounds; // zMin, zMax, yMin, yMax`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  {
    if (wNormal.x > 0.2) {
      // Viewing left wall from inside room (+x -> -x): +z is left, -z is right; +y is top.
      float cu = clamp((uCalBounds.y - wRoom.z) / (uCalBounds.y - uCalBounds.x), 0.002, 0.998);
      float cv = clamp((uCalBounds.w - wRoom.y) / (uCalBounds.w - uCalBounds.z), 0.002, 0.998);
      // Small metallic nail/tack at top center
      float nailD = length(vec2(cu - 0.5, (cv - 0.03) * 1.6));
      if (nailD < 0.032) {
        diffuseColor.rgb = vec3(0.28, 0.26, 0.24);
      } else {
        diffuseColor.rgb = texture2D(uCalMap, vec2(cu, cv)).rgb;
      }
    } else {
      diffuseColor.rgb = vec3(0.66, 0.62, 0.56);
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = 0.82;`,
      );
  };
  material.customProgramCacheKey = () => "world.room.calendar.baked.v1";
  return material;
};

/**
 * Vintage tabletop radio on the left keg/crate stack (V1):
 * brushed silver/chrome slatted speaker grille over dark acoustic cloth, crisp dark tuning
 * dial band with fine scale markings and tuner needle, dark charcoal knobs with chrome rings,
 * warm brushed silver-taupe front faceplate, warm walnut-grey cabinet sides, dark leather
 * carrying handle, and brushed chrome telescoping aerial.
 * Specular highlight scales strictly with lampLevel (zero emissive at ?lamp=0).
 */
/**
 * M163 Point 7: Resize and reposition the radio to match V1 (~144 px across vs prior 185 px,
 * centered on V1), drop the top handle arc triangles, and move the telescoping aerial from
 * top-left to top-right leaning up-left across the radio as in V1, preserving baked lightmap UVs.
 */
export const reshapeRadioGeometry = (source: THREE.BufferGeometry): THREE.BufferGeometry => {
  const flat = source.index ? source.toNonIndexed() : source.clone();
  const pos = flat.getAttribute("position") as THREE.BufferAttribute;
  const uv = flat.getAttribute("uv") as THREE.BufferAttribute | undefined;

  const row = places.find((p) => p.id === "radio");
  const newCx = row ? row.at[0] : -0.902;
  const newCy = row ? row.at[1] : 0.958;
  const newCz = row ? row.at[2] : -0.89;
  const newW = row ? row.size[0] : 0.202;
  const newH = row ? row.size[1] : 0.144;
  const newD = row ? row.size[2] : 0.068;

  // Original GLB radio center & size (prior to M163 Point 7)
  const oldCx = -0.99;
  const oldCy = 0.98;
  const oldCz = -0.89;
  const oldW = 0.26;
  const oldH = 0.16;
  const oldD = 0.08;
  const sx = newW / oldW;
  const sy = newH / oldH;
  const sz = newD / oldD;

  const yawRad = (10.55 * Math.PI) / 180;
  const cY = Math.cos(yawRad);
  const sY = Math.sin(yawRad);

  // Additional counter-clockwise tilt in radio-local XY so the top-right aerial leans up-left like V1
  const tiltRad = (24 * Math.PI) / 180;
  const cT = Math.cos(tiltRad);
  const sT = Math.sin(tiltRad);

  const keptPos: number[] = [];
  const keptUv: number[] = [];
  let frontUvDist = Infinity;
  let frontU = 0.5;
  let frontV = 0.5;

  for (let i = 0; i < pos.count; i += 3) {
    // Transform triangle vertices into old radio-local frame
    const lxs: [number, number, number] = [0, 0, 0];
    const lys: [number, number, number] = [0, 0, 0];
    const lzs: [number, number, number] = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const dx = pos.getX(i + k) - oldCx;
      const dy = pos.getY(i + k) - oldCy;
      const dz = pos.getZ(i + k) - oldCz;
      lxs[k] = dx * cY - dz * sY;
      lys[k] = dy;
      lzs[k] = dx * sY + dz * cY;
    }
    const clx = (lxs[0] + lxs[1] + lxs[2]) / 3;
    const cly = (lys[0] + lys[1] + lys[2]) / 3;
    const clz = (lzs[0] + lzs[1] + lzs[2]) / 3;
    const isAerial = cly > oldH * 0.5 + 0.034 || (cly > oldH * 0.5 + 0.002 && clx < -oldW * 0.5 * 0.72);
    const isHandle = !isAerial && cly > oldH * 0.5 + 0.002;
    // Sample a clean unobstructed front-face UV (lower-left margin of the case front, away from the old 3D dial box/knobs)
    if (!isAerial && !isHandle && uv && Math.abs(clz - oldD * 0.5) < 0.004) {
      for (let k = 0; k < 3; k++) {
        if (Math.abs(lzs[k] - oldD * 0.5) < 0.003) {
          const d = Math.hypot(lxs[k] - 0.0, lys[k] + oldH * 0.34);
          if (d < frontUvDist) {
            frontUvDist = d;
            frontU = uv.getX(i + k);
            frontV = uv.getY(i + k);
          }
        }
      }
    }
    // M182 Point 3: Drop protruding 3D GLB grille bars, rectangular dial box, and 2 lower knobs on the front face
    // so our sealed flat front panel carries V1's ~12 faint fine grille lines and single dark round dial cleanly.
    const isFrontProtrusion = !isAerial && !isHandle && clz > oldD * 0.5 - 0.001;
    if (isHandle || isFrontProtrusion) continue;

    for (let k = 0; k < 3; k++) {
      let nlx: number;
      let nly: number;
      let nlz: number;
      if (isAerial) {
        // Re-anchor aerial base from old top-left (-0.112, +0.08, 0) to new top-right (+newW*0.5 - 0.016, +newH*0.5, -0.012)
        const ax = lxs[k] - -0.112;
        const ay = lys[k] - oldH * 0.5;
        const az = lzs[k];
        const rx = ax * cT - ay * sT;
        const ry = ax * sT + ay * cT;
        nlx = newW * 0.5 - 0.016 + rx * 0.94;
        nly = newH * 0.5 + ry * 0.94;
        nlz = -0.012 + az;
      } else {
        nlx = lxs[k] * sx;
        nly = lys[k] * sy;
        nlz = lzs[k] * sz;
      }
      // M173 Point 3: Place radio upright/square to the back wall (yaw = 0) so its top and bottom edges
      // run horizontal in V1 instead of slanting from the original +10.55 deg GLB yaw.
      const wx = newCx + nlx;
      const wy = newCy + nly;
      const wz = newCz + nlz;
      keptPos.push(wx, wy, wz);
      if (uv) keptUv.push(uv.getX(i + k), uv.getY(i + k));
    }
  }

  // Seal the radio front face with a clean 2-triangle quad using the unobstructed mid-front-face UV
  // (zero missing triangles, zero dark baked shadow blotches from the stripped 3D dial box/knobs).
  {
    const x0 = newCx - newW * 0.5 + 0.002;
    const x1 = newCx + newW * 0.5 - 0.002;
    const y0 = newCy - newH * 0.5 + 0.002;
    const y1 = newCy + newH * 0.5 - 0.002;
    const zf = newCz + newD * 0.5;
    // CCW winding facing +Z (toward the room)
    keptPos.push(
      x0, y0, zf,
      x1, y0, zf,
      x1, y1, zf,
      x0, y0, zf,
      x1, y1, zf,
      x0, y1, zf,
    );
    if (uv) {
      for (let k = 0; k < 6; k++) keptUv.push(frontU, frontV);
    }
  }

  flat.dispose();
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(keptPos, 3));
  if (uv && keptUv.length === (keptPos.length / 3) * 2) {
    out.setAttribute("uv", new THREE.Float32BufferAttribute(keptUv, 2));
  }
  if (source.index) {
    const vCount = keptPos.length / 3;
    const indices = vCount > 65535 ? new Uint32Array(vCount) : new Uint16Array(vCount);
    for (let j = 0; j < vCount; j++) indices[j] = j;
    out.setIndex(new THREE.BufferAttribute(indices, 1));
  }
  out.computeVertexNormals();
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
};

export const radioMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  const row = places.find((p) => p.id === "radio");
  const cx = row ? row.at[0] : -0.902;
  const cy = row ? row.at[1] : 0.958;
  const cz = row ? row.at[2] : -0.89;
  const rw = row ? row.size[0] : 0.202;
  const rh = row ? row.size[1] : 0.144;
  const rd = row ? row.size[2] : 0.068;
  // M173 Point 3: Radio sits square to the back wall (yaw = 0).
  const extra = {
    uRadioPos: { value: new THREE.Vector3(cx, cy, cz) },
    uRadioSize: { value: new THREE.Vector3(rw, rh, rd) },
    uRadioRot: { value: new THREE.Vector2(1.0, 0.0) },
  };
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec3 uRadioPos;
uniform vec3 uRadioSize;
uniform vec2 uRadioRot; // cos(yaw), sin(yaw)`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float radioMetalMask = 0.0;
  float radioRough = 0.56;
  {
    vec3 dp = wRoom - uRadioPos;
    // Rotate into radio-local frame (-yaw around Y)
    float lx = dp.x * uRadioRot.x - dp.z * uRadioRot.y;
    float lz = dp.x * uRadioRot.y + dp.z * uRadioRot.x;
    float ly = dp.y;
    float hw = uRadioSize.x * 0.5;
    float hh = uRadioSize.y * 0.5;
    float hd = uRadioSize.z * 0.5;

    bool isAerial = ly > hh + 0.002;
    bool isFront = !isAerial && lz > hd - 0.005;

    if (isAerial) {
      // Brushed silver telescoping aerial (from top-right, leaning up-left, V1)
      diffuseColor.rgb = vec3(0.66, 0.64, 0.60);
      radioMetalMask = 0.72;
      radioRough = 0.26;
    } else if (isFront) {
      // M173 Point 3: Pale warm cream-beige vintage faceplate matching V1 (soft dark-taupe dial strip,
      // faint horizontal grille lines, soft round dial, no pitch-black strip or red needle).
      float nx = lx / hw;
      float ny = ly / hh;
      float brush = 0.96 + 0.04 * sin(ly * 280.0 + lx * 18.0);
      bool inDialBox = nx >= -0.84 && nx <= 0.84 && ny >= 0.34 && ny <= 0.78;
      bool inGrilleBox = nx >= -0.84 && nx <= 0.14 && ny >= -0.76 && ny <= 0.16;
      // M186 Point 2(b): Shift dial disc center right toward V1 (~x 846-848) without clipping right face edge.
      vec2 ringOffset = vec2(lx - hw * 0.67, ly + hh * 0.30);
      float ringR = length(ringOffset);
      float ringOuter = min(hw, hh) * 0.42;

      if (inDialBox) {
        float du = (nx + 0.84) / 1.68;
        float dv = (ny - 0.34) / 0.44;
        bool bezel = du < 0.025 || du > 0.975 || dv < 0.10 || dv > 0.90;
        if (bezel) {
          diffuseColor.rgb = vec3(0.54, 0.42, 0.40) * brush;
          radioMetalMask = 0.18;
          radioRough = 0.44;
        } else {
          // Dim soft dark-taupe tuning strip with faint warm scale markings (no red needle, no pitch-black strip)
          vec3 dialCol = vec3(0.15, 0.13, 0.115);
          float majorTicks = smoothstep(0.76, 0.95, sin(du * 76.0)) * smoothstep(0.26, 0.36, dv) * (1.0 - smoothstep(0.66, 0.76, dv));
          float bandLine = exp(-pow((dv - 0.50) / 0.055, 2.0));
          dialCol = mix(dialCol, vec3(0.50, 0.46, 0.40), clamp(majorTicks * 0.46 + bandLine * 0.28, 0.0, 1.0));
          diffuseColor.rgb = dialCol;
          radioMetalMask = 0.06;
          radioRough = 0.36;
        }
      } else if (inGrilleBox) {
        // M182 Point 3 & M186 Point 2(c): 12 fine horizontal speaker grille lines in V1 warm rose-brown (~122 lum)
        float gv = (ny + 0.76) / 0.92;
        float slatPhase = fract(gv * 12.0);
        float slatBar = smoothstep(0.12, 0.30, slatPhase) * (1.0 - smoothstep(0.70, 0.88, slatPhase));
        vec3 slotCol = vec3(0.54, 0.42, 0.40);
        vec3 barCol = vec3(0.66, 0.52, 0.50) * brush;
        diffuseColor.rgb = mix(slotCol, barCol, slatBar);
        radioMetalMask = 0.08;
        radioRough = mix(0.56, 0.48, slatBar);
      } else if (ringR < ringOuter) {
        // M186 Point 2(b): Round dial disc back to V1 tone (~56 lum) with upper-left & lower-right bevel glints
        if (ringR > ringOuter * 0.78) {
          vec2 rd = ringOffset / (ringR + 1e-4);
          float glintUL = smoothstep(0.35, 0.96, dot(rd, normalize(vec2(-0.55, 0.84))));
          float glintLR = smoothstep(0.45, 0.96, dot(rd, normalize(vec2(0.65, -0.76))));
          float glint = clamp(glintUL + glintLR * 0.85, 0.0, 1.0);
          vec3 rimBase = vec3(0.15, 0.115, 0.135);
          vec3 rimHi = vec3(0.86, 0.72, 0.64);
          diffuseColor.rgb = mix(rimBase, rimHi, glint * 0.88);
          radioMetalMask = mix(0.14, 0.38, glint);
          radioRough = mix(0.50, 0.26, glint);
        } else {
          float radial = ringR / (ringOuter * 0.78);
          float dome = 0.88 + 0.18 * (1.0 - radial * radial);
          diffuseColor.rgb = vec3(0.215, 0.165, 0.195) * dome;
          radioMetalMask = 0.16;
          radioRough = 0.40;
        }
      } else {
        float edgeTrim = smoothstep(0.006, 0.0, min(hw - abs(lx), hh - abs(ly)));
        vec3 faceCol = vec3(0.65, 0.51, 0.49) * brush;
        diffuseColor.rgb = mix(faceCol, vec3(0.38, 0.31, 0.28), edgeTrim * 0.55);
        radioMetalMask = 0.12;
        radioRough = 0.50;
      }
    } else {
      float woodGrain = 0.92 + 0.08 * sin(lz * 180.0 + ly * 45.0);
      diffuseColor.rgb = vec3(0.32, 0.27, 0.22) * woodGrain;
      radioMetalMask = 0.06;
      radioRough = 0.60;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = radioRough;`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  metalnessFactor = radioMetalMask;`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Gentle matte sheen under lamp (strictly multiplied by lampLevel: zero at ?lamp=0).
  if (flagged < 0.5 && radioMetalMask > 0.10 && lampLevel > 0.001) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float spec = pow(ndh, 20.0) * 0.16 + pow(ndh, 6.0) * 0.05;
    reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.76, 0.74, 0.72) * radioMetalMask * spec;
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.radio.baked.v7";
  return material;
};

/** Disposes and clears all procedural textures owned by room surface materials. */
export const disposeRoomSurfaceTextures = (): void => {
  for (const tex of bottleLabelTextures.values()) tex.dispose();
  bottleLabelTextures.clear();
  for (const tex of calendarTextures.values()) tex.dispose();
  calendarTextures.clear();
};
