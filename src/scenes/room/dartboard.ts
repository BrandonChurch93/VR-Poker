// Procedural vintage dartboard face texture and baked material (room-002).
// Pure integer/math RGBA DataTexture (no HTML Canvas): deterministic in Node/Vitest and browser.
// Matches V1's vintage bristle dartboard: dark charcoal number ring with crisp cream numbers,
// 20 alternating charcoal-black and warm-cream sectors, vintage crimson-red and dark-green
// double/triple rings, red/green bullseye, and sisal grain.
import * as THREE from "three";
import { worldMaterial, type BakedLight, type Tier } from "../../world";
import { getBakedDartboard } from "../../world/baked";
import { places } from "./layout";

// Standard clockface dartboard order clockwise from 12 o'clock (20 at top).
const BOARD_NUMBERS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5] as const;

// 5x7 crisp bitmap glyphs for digits 0-9.
const DIGITS: Record<string, readonly string[]> = {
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
};

// Matches pipeline/blender/room/build_room.py's dartboard Z-lean (-2.468 deg) so painted sectors
// align with the 3D wire spider modeled on room.dartboard.
const BOARD_ROT_RAD = (-2.4680705 * Math.PI) / 180;

// Ring radii as shares of outer radius R (matching build_room.py's rings = 0.755, 0.71, 0.47, 0.43, 0.07, 0.03).
const R_OUTER_DOUBLE = 0.755;
const R_INNER_DOUBLE = 0.705;
const R_OUTER_TRIPLE = 0.472;
const R_INNER_TRIPLE = 0.425;
const R_OUTER_BULL = 0.078;
const R_INNER_BULL = 0.034;

const hash2 = (x: number, y: number): number => {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
};

// Vintage dartboard palette (sRGB 0..255) calibrated to V1's smoky back-wall board.
const COL_BLACK: readonly [number, number, number] = [34, 30, 28];
const COL_CREAM: readonly [number, number, number] = [212, 194, 156];
const COL_RED: readonly [number, number, number] = [172, 42, 34];
const COL_GREEN: readonly [number, number, number] = [38, 84, 46];
const COL_RING_BG: readonly [number, number, number] = [32, 28, 27];
const COL_RIM_EDGE: readonly [number, number, number] = [56, 50, 46];
const COL_WIRE: readonly [number, number, number] = [116, 110, 102];
const COL_NUM: readonly [number, number, number] = [214, 204, 182];

const mix3 = (a: readonly [number, number, number], b: readonly [number, number, number], t: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const sampleBoard = (nx: number, ny: number): [number, number, number] => {
  // Rotate into board-local coordinates matching the 3D wire lean.
  const c = Math.cos(-BOARD_ROT_RAD);
  const s = Math.sin(-BOARD_ROT_RAD);
  const x = nx * c - ny * s;
  const y = nx * s + ny * c;
  const r = Math.hypot(x, y);

  if (r > 1.0) return [COL_RING_BG[0], COL_RING_BG[1], COL_RING_BG[2]];

  // Clockwise angle from 12 o'clock (+y), in [0, 2*PI).
  let ang = Math.atan2(x, y);
  if (ang < 0) ang += Math.PI * 2;
  const sectorStep = (Math.PI * 2) / 20;
  // Sector 0 ("20") spans [-9 deg, +9 deg] around 12 o'clock.
  const shifted = (ang + sectorStep / 2) % (Math.PI * 2);
  const sector = Math.floor(shifted / sectorStep) % 20;
  const even = sector % 2 === 0;

  let col: [number, number, number];
  if (r < R_INNER_BULL) {
    col = [COL_RED[0], COL_RED[1], COL_RED[2]];
  } else if (r < R_OUTER_BULL) {
    col = [COL_GREEN[0], COL_GREEN[1], COL_GREEN[2]];
  } else if (r <= R_OUTER_DOUBLE) {
    const inBand = (r >= R_INNER_DOUBLE && r <= R_OUTER_DOUBLE) || (r >= R_INNER_TRIPLE && r <= R_OUTER_TRIPLE);
    if (inBand) {
      col = even ? [COL_RED[0], COL_RED[1], COL_RED[2]] : [COL_GREEN[0], COL_GREEN[1], COL_GREEN[2]];
    } else {
      col = even ? [COL_BLACK[0], COL_BLACK[1], COL_BLACK[2]] : [COL_CREAM[0], COL_CREAM[1], COL_CREAM[2]];
    }
  } else {
    // Outer black number ring with subtle beveled outer rim.
    col = r > 0.965 ? mix3(COL_RING_BG, COL_RIM_EDGE, Math.min(1, (r - 0.965) / 0.035)) : [COL_RING_BG[0], COL_RING_BG[1], COL_RING_BG[2]];
  }

  // Concentric wire spider rings.
  const wireHalf = 0.0045;
  for (const ringR of [R_OUTER_DOUBLE, R_INNER_DOUBLE, R_OUTER_TRIPLE, R_INNER_TRIPLE, R_OUTER_BULL, R_INNER_BULL]) {
    const d = Math.abs(r - ringR);
    if (d < wireHalf) {
      const w = 1 - d / wireHalf;
      col = mix3(col, COL_WIRE, w * 0.72);
    }
  }
  // 20 radial wire dividers between outer bull and outer double.
  if (r >= R_OUTER_BULL && r <= R_OUTER_DOUBLE) {
    const distFromEdge = Math.min(shifted % sectorStep, sectorStep - (shifted % sectorStep));
    const arcDist = distFromEdge * r;
    if (arcDist < wireHalf) {
      const w = 1 - arcDist / wireHalf;
      col = mix3(col, COL_WIRE, w * 0.72);
    }
  }
  // Outer metal wire ring around the number band.
  const dOuter = Math.abs(r - 0.972);
  if (dOuter < 0.005) {
    col = mix3(col, COL_WIRE, (1 - dOuter / 0.005) * 0.45);
  }

  // Vintage numbers around the outer black ring (r around 0.865).
  if (r >= 0.785 && r <= 0.945) {
    const numStr = String(BOARD_NUMBERS[sector]);
    const centerAng = sector * sectorStep;
    let dAng = ang - centerAng;
    if (dAng > Math.PI) dAng -= Math.PI * 2;
    if (dAng < -Math.PI) dAng += Math.PI * 2;
    // Flip bottom-half numbers upright so they read cleanly like a real dartboard.
    const bottomHalf = sector >= 6 && sector <= 14;
    const tang = (bottomHalf ? -dAng : dAng) * 0.865;
    const rad = bottomHalf ? 0.865 - r : r - 0.865;
    const charW = 0.056;
    const charH = 0.095;
    const gap = 0.012;
    const totalW = numStr.length * charW + (numStr.length - 1) * gap;
    const u0 = tang + totalW / 2;
    const v0 = charH / 2 - rad;
    if (u0 >= 0 && u0 < totalW && v0 >= 0 && v0 < charH) {
      const stride = charW + gap;
      const ci = Math.floor(u0 / stride);
      const localU = u0 - ci * stride;
      if (ci >= 0 && ci < numStr.length && localU < charW) {
        const glyph = DIGITS[numStr[ci]];
        const gx = Math.min(4, Math.floor((localU / charW) * 5));
        const gy = Math.min(6, Math.floor((v0 / charH) * 7));
        if (glyph && glyph[gy]?.[gx] === "1") {
          col = mix3(col, COL_NUM, 0.88);
        }
      }
    }
  }

  return col;
};

const dartboardTextures = new Map<number, THREE.DataTexture>();

export const dartboardTexture = (tier: Tier): THREE.DataTexture => {
  const size = tier === "rough" ? 256 : 512;
  const cached = dartboardTextures.get(size);
  if (cached) return cached;

  const baked = getBakedDartboard(size);
  let data: Uint8Array;
  if (baked) {
    data = baked;
  } else {
    data = new Uint8Array(size * size * 4);
    // 2x2 supersampling for crisp anti-aliased radial wedges, rings, and numbers.
    const offsets = [-0.25, 0.25];
    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        let sr = 0;
        let sg = 0;
        let sb = 0;
        for (const oy of offsets) {
          const ny = ((py + 0.5 + oy) / size) * 2 - 1;
          for (const ox of offsets) {
            const nx = ((px + 0.5 + ox) / size) * 2 - 1;
            const c = sampleBoard(nx, ny);
            sr += c[0];
            sg += c[1];
            sb += c[2];
          }
        }
        // Subtle vintage sisal bristle grain & gentle age vignette.
        const nx = ((px + 0.5) / size) * 2 - 1;
        const ny = ((py + 0.5) / size) * 2 - 1;
        const r = Math.hypot(nx, ny);
        const grain = 0.94 + 0.12 * hash2(px, py);
        const vig = 1.0 - 0.12 * Math.min(1, r * r);
        const scale = (grain * vig) / 4;
        const idx = (py * size + px) * 4;
        data[idx] = Math.max(0, Math.min(255, Math.round(sr * scale)));
        data[idx + 1] = Math.max(0, Math.min(255, Math.round(sg * scale)));
        data[idx + 2] = Math.max(0, Math.min(255, Math.round(sb * scale)));
        data[idx + 3] = 255;
      }
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.name = `room.dartboard.face.${size}`;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  dartboardTextures.set(size, tex);
  return tex;
};

/**
 * Baked room material for room.dartboard: inherits worldMaterial's exact baked light map
 * (lamp, neon, fill groups + standins flag) and maps the vintage dartboard face onto wRoom.xy
 * without modifying the GLB's light-map UVs.
 */
export const dartboardMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const row = places.find((p) => p.id === "dartboard");
  const cx = row ? row.at[0] : -0.465;
  const cy = row ? row.at[1] : 1.75;
  const radius = row ? row.size[0] / 2 : 0.225;

  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  const tex = dartboardTexture(tier);
  const dartUniforms = {
    uDartMap: { value: tex },
    uDartCenter: { value: new THREE.Vector3(cx, cy, radius) },
  };
  const existingUniforms = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  Object.assign(existingUniforms, dartUniforms);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, dartUniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform sampler2D uDartMap;
uniform vec3 uDartCenter;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  {
    vec2 dPos = (wRoom.xy - uDartCenter.xy) / uDartCenter.z;
    float dR = length(dPos);
    if (wNormal.z > 0.2 && dR <= 1.04) {
      vec2 dUv = clamp(dPos * 0.5 + 0.5, 0.002, 0.998);
      diffuseColor.rgb = texture2D(uDartMap, dUv).rgb;
    } else {
      diffuseColor.rgb = vec3(0.015, 0.013, 0.012);
    }
  }
#include <roughnessmap_fragment>`,
      );
  };
  material.customProgramCacheKey = () => "world.dartboard.baked";
  return material;
};
