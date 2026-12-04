// Procedural, deterministic stop-motion clay portraits for the three men at the table
// (table.words.caption-face-pictures; kit/02-SUBJECT.md, kit/04-LOOK.md).
// Pure pixels from valueAt() alone: no DOM, no wall clock, no unseeded RNG. Same speaker and size
// produce identical bytes on every machine and run.
import { valueAt } from "../core/random";
import type { Colour, Pixels } from "./lettering/lettering";

const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const clampByte = (v: number) => {
  const r = Math.round(v);
  return r < 1 ? 1 : r > 254 ? 254 : r;
};
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixC = (a: Colour, b: Colour, t: number): [number, number, number] => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

const sdEllipse = (px: number, py: number, cx: number, cy: number, rx: number, ry: number): number => {
  const dx = (px - cx) / rx;
  const dy = (py - cy) / ry;
  return (Math.sqrt(dx * dx + dy * dy) - 1) * Math.min(rx, ry);
};

const sdSegment = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = clamp((pax * bax + pay * bay) / Math.max(1e-6, bax * bax + bay * bay));
  return Math.hypot(pax - bax * h, pay - bay * h);
};

const clayGrain = (nx: number, ny: number, salt: number): number => {
  const gx = nx * 28;
  const gy = ny * 28;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = valueAt(salt, ix, iy);
  const b = valueAt(salt, ix + 1, iy);
  const c = valueAt(salt, ix, iy + 1);
  const d = valueAt(salt, ix + 1, iy + 1);
  return (a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy - 0.5) * 2;
};

/** Warm-lit matte clay shading for a head/feature with overhead lamp key and pink neon rim. */
const shadeClay = (base: Colour, nx: number, ny: number, cx: number, cy: number, rx: number, ry: number, grain: number): [number, number, number] => {
  const lx = (nx - cx) / rx;
  const ly = (ny - cy) / ry;
  const lz = Math.sqrt(Math.max(0.06, 1 - Math.min(0.94, lx * lx * 0.78 + ly * ly * 0.78)));
  // Key light: warm green-enamel table lamp from slightly above and front-left.
  const key = clamp(-0.24 * lx - 0.52 * ly + 0.82 * lz, 0, 1);
  // Soft matte clay wrap (never harsh plastic specular).
  const wrap = 0.42 + 0.64 * Math.pow(key, 0.85);
  // Subtle pink neon edge rim from the beaded doorway on the right side.
  const rim = smoothstep(0.38, 0.92, lx) * (1 - smoothstep(0.35, 0.95, Math.abs(ly))) * 0.24;
  // Soft warm forehead/cheek bounce.
  const micro = 1 + grain * 0.045;
  return [
    base[0] * wrap * micro + rim * 215,
    base[1] * wrap * 0.97 * micro + rim * 76,
    base[2] * wrap * 0.91 * micro + rim * 128,
  ];
};

const blendOver = (dst: [number, number, number], src: Colour, alpha: number): [number, number, number] => {
  const a = clamp(alpha);
  return [mix(dst[0], src[0], a), mix(dst[1], src[1], a), mix(dst[2], src[2], a)];
};

const cache = new Map<string, Pixels>();

/**
 * Renders a deterministic, warm-lit clay puppet portrait medallion for Sal, Vince, or Donnie
 * (or a warm-lit silhouette for any other name) into a square RGBA Pixels buffer.
 */
export const speakerPortrait = (speaker: string, size: number): Pixels => {
  const s = Math.max(24, Math.round(size));
  const key = `${speaker}|${s}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const data = new Uint8ClampedArray(s * s * 4);
  const who = speaker === "Sal" || speaker === "Vince" || speaker === "Donnie" ? speaker : "Other";
  const salt = who === "Sal" ? 101 : who === "Vince" ? 202 : who === "Donnie" ? 303 : 404;

  // Per-character clay & wardrobe palette (from kit/02-SUBJECT.md & kit/04-LOOK.md).
  const skin: Colour =
    who === "Sal" ? [208, 152, 118]
    : who === "Vince" ? [196, 154, 120]
    : who === "Donnie" ? [216, 166, 130]
    : [194, 152, 120];
  const cheek: Colour =
    who === "Sal" ? [196, 114, 94]
    : who === "Vince" ? [174, 122, 98]
    : [204, 128, 102];
  const hair: Colour =
    who === "Sal" ? [86, 72, 66]
    : who === "Vince" ? [32, 26, 26]
    : [76, 46, 28];

  const pxSize = 2 / s;
  const aa = (d: number) => clamp(0.5 - d / (pxSize * 1.35));

  for (let y = 0; y < s; y++) {
    const ny = ((y + 0.5) / s) * 2 - 1; // -1 top .. +1 bottom
    for (let x = 0; x < s; x++) {
      const nx = ((x + 0.5) / s) * 2 - 1; // -1 left .. +1 right
      const g = clayGrain(nx, ny, salt);

      // 1. Moody back-room backdrop: deep warm walnut-green with subtle overhead lamp glow & pink neon rim.
      const lamp = Math.exp(-((nx + 0.12) * (nx + 0.12) + (ny + 0.65) * (ny + 0.65)) * 1.4);
      const neon = Math.exp(-((nx - 0.85) * (nx - 0.85) + (ny + 0.05) * (ny + 0.05)) * 2.2);
      const bgBase: Colour =
        who === "Sal" ? [40, 30, 34]
        : who === "Vince" ? [28, 34, 30]
        : [38, 30, 24];
      let col: [number, number, number] = [
        bgBase[0] + lamp * 52 + neon * 48 + g * 3,
        bgBase[1] + lamp * 40 + neon * 16 + g * 3,
        bgBase[2] + lamp * 24 + neon * 32 + g * 2,
      ];

      // 2. Back hair layer (Donnie's iconic mullet behind neck/shoulders).
      if (who === "Donnie") {
        const mulletL = sdEllipse(nx, ny, -0.34, 0.2, 0.24, 0.44);
        const mulletR = sdEllipse(nx, ny, 0.34, 0.2, 0.24, 0.44);
        const mulletBack = sdEllipse(nx, ny, 0, 0.12, 0.5, 0.48);
        const dMullet = Math.min(mulletL, mulletR, mulletBack);
        const aM = aa(dMullet);
        if (aM > 0) {
          const streak = Math.sin(nx * 26 + ny * 6) * 0.07;
          const hCol: Colour = [hair[0] * (0.78 + streak), hair[1] * (0.76 + streak), hair[2] * (0.74 + streak)];
          col = blendOver(col, hCol, aM);
        }
      }

      // 3. Shoulders & wardrobe (distinct per man).
      const shoulderY = who === "Sal" ? 0.86 : 0.9;
      const shoulderRx = who === "Sal" ? 0.86 : 0.76;
      const dShoulder = sdEllipse(nx, ny, 0, shoulderY, shoulderRx, 0.44);
      const aShoulder = aa(dShoulder);
      if (aShoulder > 0) {
        let coat: [number, number, number];
        const shade = clamp(0.75 - ny * 0.25 - nx * 0.12 + g * 0.04, 0.4, 1.15);
        if (who === "Sal") {
          // Purple-grey pinstripe suit + purple tie + white shirt V.
          const stripe = Math.abs(Math.sin(nx * 36)) > 0.86 ? 1.2 : 1.0;
          coat = [84 * shade * stripe, 72 * shade * stripe, 92 * shade * stripe];
          // Shirt V
          if (Math.abs(nx) < (ny - 0.42) * 0.42 && ny > 0.44) {
            coat = [212 * shade, 198 * shade, 180 * shade];
          }
          // Purple tie
          if (Math.abs(nx) < 0.085 && ny > 0.52) {
            coat = [118 * shade, 54 * shade, 108 * shade];
          }
        } else if (who === "Vince") {
          // Black leather jacket over tan turtleneck.
          const sheen = Math.exp(-((nx + 0.34) * (nx + 0.34) + (ny - 0.68) * (ny - 0.68)) * 9) * 34;
          coat = [34 * shade + sheen, 30 * shade + sheen * 0.9, 32 * shade + sheen * 0.85];
          // Tan turtleneck center
          if (Math.abs(nx) < 0.2 && ny > 0.38) {
            const rib = Math.sin(nx * 44) * 5;
            coat = [154 * shade + rib, 122 * shade + rib, 88 * shade + rib];
          }
        } else if (who === "Donnie") {
          // Black satin jacket with pale striped sleeves over white T-shirt & gold chain.
          coat = [36 * shade, 32 * shade, 36 * shade];
          if (Math.abs(nx) > 0.38) {
            const sleeveStripe = Math.sin((ny - Math.abs(nx) * 0.4) * 28) > 0.2 ? 1.0 : 0.42;
            coat = [208 * shade * sleeveStripe, 194 * shade * sleeveStripe, 166 * shade * sleeveStripe];
          }
          // White T-shirt scoop
          if (Math.abs(nx) < 0.22 && ny > 0.48) {
            coat = [218 * shade, 208 * shade, 192 * shade];
          }
          // Gold chain arc
          const chainD = Math.abs(Math.hypot(nx, (ny - 0.44) * 1.15) - 0.2);
          if (chainD < 0.025 && ny > 0.5) {
            coat = [214, 174, 78];
          }
        } else {
          coat = [72 * shade, 60 * shade, 52 * shade];
        }
        col = blendOver(col, coat, aShoulder);
      }

      // 4. Neck.
      const neckW = who === "Sal" ? 0.25 : 0.16;
      const dNeck = sdEllipse(nx, ny, 0, 0.44, neckW, 0.24);
      const aNeck = aa(dNeck);
      if (aNeck > 0) {
        const neckCol = shadeClay(skin, nx, ny, 0, 0.36, 0.35, 0.35, g);
        col = blendOver(col, [neckCol[0] * 0.78, neckCol[1] * 0.75, neckCol[2] * 0.73], aNeck);
      }

      // 5. Ears.
      const earX = who === "Sal" ? 0.46 : who === "Vince" ? 0.36 : 0.38;
      const earY = who === "Sal" ? 0.04 : 0.02;
      const dEar = Math.min(
        sdEllipse(nx, ny, -earX, earY, 0.1, 0.15),
        sdEllipse(nx, ny, earX, earY, 0.1, 0.15),
      );
      const aEar = aa(dEar);
      if (aEar > 0) {
        col = blendOver(col, shadeClay(skin, nx, ny, 0, 0.0, 0.52, 0.52, g), aEar);
      }

      // 6. Sculpted clay head silhouette.
      const headRx = who === "Sal" ? 0.46 : who === "Vince" ? 0.36 : 0.38;
      const headRy = who === "Sal" ? 0.49 : who === "Vince" ? 0.48 : 0.46;
      const headCy = who === "Sal" ? -0.02 : -0.04;
      let dHead = sdEllipse(nx, ny, 0, headCy, headRx, headRy);
      if (who === "Sal") {
        // Heavy jowls for Big Sal.
        dHead = Math.min(dHead, sdEllipse(nx, ny, 0, 0.16, 0.47, 0.34));
      } else if (who === "Vince") {
        // Sharper, leaner chin for Vince.
        dHead = Math.min(dHead, sdEllipse(nx, ny, 0, 0.22, 0.25, 0.24));
      }
      const aHead = aa(dHead);
      if (aHead > 0) {
        let face = shadeClay(skin, nx, ny, 0, headCy, headRx, headRy, g);
        // Warm rosy clay blush on cheeks.
        const blush = Math.max(
          Math.exp(-((nx + 0.2) * (nx + 0.2) + (ny - 0.08) * (ny - 0.08)) * 22),
          Math.exp(-((nx - 0.2) * (nx - 0.2) + (ny - 0.08) * (ny - 0.08)) * 22),
        ) * 0.24;
        face = mixC(face, cheek, blush);
        // Subtle brow shadow under forehead ridge.
        const browShadow = smoothstep(0.14, 0.0, Math.abs(ny + 0.13)) * smoothstep(0.32, 0.08, Math.abs(nx)) * 0.14;
        face = [face[0] * (1 - browShadow), face[1] * (1 - browShadow * 1.05), face[2] * (1 - browShadow * 1.1)];
        col = blendOver(col, face, aHead);
      }

      // 7. Front hair / bald shine.
      if (who === "Sal") {
        // Bald dome lamp sheen + side tufts above ears.
        const sheen = Math.exp(-((nx + 0.1) * (nx + 0.1) + (ny + 0.34) * (ny + 0.34)) * 18) * 0.26 * aHead;
        if (sheen > 0) col = blendOver(col, [242, 214, 184], sheen);
        const tuft = Math.min(
          sdEllipse(nx, ny, -0.42, -0.1, 0.09, 0.14),
          sdEllipse(nx, ny, 0.42, -0.1, 0.09, 0.14),
        );
        col = blendOver(col, hair, aa(tuft));
      } else if (who === "Vince") {
        // Slick combed-back dark hair with warm highlight wave.
        const dHairTop = sdEllipse(nx, ny, 0, -0.34, 0.39, 0.24);
        const dHairCut = sdEllipse(nx, ny, 0, -0.18, 0.33, 0.16);
        const dHair = Math.max(dHairTop, -dHairCut);
        const aH = aa(dHair);
        if (aH > 0) {
          const wave = Math.exp(-((nx + 0.08) * (nx + 0.08) + (ny + 0.42) * (ny + 0.42)) * 16) * 42;
          col = blendOver(col, [hair[0] + wave, hair[1] + wave * 0.9, hair[2] + wave * 0.85], aH);
        }
      } else if (who === "Donnie") {
        // Bushy feathered bangs & crown of Donnie's mullet.
        const dCrown = sdEllipse(nx, ny, 0, -0.33, 0.43, 0.25);
        const dBangCut = sdEllipse(nx, ny, 0.04, -0.16, 0.3, 0.14);
        const dFront = Math.max(dCrown, -dBangCut);
        const aH = aa(dFront);
        if (aH > 0) {
          const comb = Math.sin(nx * 30) * 8;
          col = blendOver(col, [hair[0] + comb + 10, hair[1] + comb * 0.7 + 6, hair[2] + comb * 0.5 + 4], aH);
        }
      }

      // 8. Eyes (matte sclera, dark iris, glossy lamp catchlight — kit/04-LOOK.md rule 1).
      const eyeY = who === "Sal" ? -0.07 : -0.09;
      const eyeSep = who === "Sal" ? 0.17 : 0.145;
      const eyeRx = who === "Sal" ? 0.078 : 0.068;
      const eyeRy = who === "Vince" ? 0.045 : 0.056;
      for (const side of [-1, 1]) {
        const ex = side * eyeSep;
        const dWhite = sdEllipse(nx, ny, ex, eyeY, eyeRx, eyeRy);
        const aWhite = aa(dWhite);
        if (aWhite > 0) {
          col = blendOver(col, [232, 222, 206], aWhite);
          const dIris = sdEllipse(nx, ny, ex, eyeY + 0.004, eyeRy * 0.72, eyeRy * 0.76);
          col = blendOver(col, [38, 30, 26], aa(dIris));
          // Wet eye specular highlight from overhead lamp.
          const dCatch = sdEllipse(nx, ny, ex - eyeRx * 0.24, eyeY - eyeRy * 0.24, eyeRy * 0.26, eyeRy * 0.26);
          col = blendOver(col, [248, 240, 224], aa(dCatch));
        }
      }

      // 9. Sculpted eyebrows.
      const browY = eyeY - 0.095;
      const browThick = who === "Sal" ? 0.036 : 0.025;
      const tilt = who === "Sal" ? 0.022 : who === "Vince" ? 0.015 : -0.012;
      const dBrowL = sdSegment(nx, ny, -eyeSep - 0.09, browY - tilt, -eyeSep + 0.08, browY + tilt) - browThick;
      const dBrowR = sdSegment(nx, ny, eyeSep - 0.08, browY + tilt, eyeSep + 0.09, browY - tilt) - browThick;
      col = blendOver(col, hair, aa(Math.min(dBrowL, dBrowR)));

      // 10. Sculpted clay nose (bulbous for Sal, lean for Vince, medium for Donnie).
      const noseRx = who === "Sal" ? 0.09 : who === "Vince" ? 0.055 : 0.065;
      const noseRy = who === "Sal" ? 0.075 : 0.065;
      const dNose = sdEllipse(nx, ny, 0, 0.06, noseRx, noseRy);
      const aNose = aa(dNose);
      if (aNose > 0) {
        const nCol = shadeClay([skin[0] * 0.96, skin[1] * 0.9, skin[2] * 0.86], nx, ny, 0, 0.05, noseRx * 1.1, noseRy * 1.1, g);
        col = blendOver(col, nCol, aNose);
      }

      // 11. Mouth, Donnie's mustache, Sal's cigar, Vince's toothpick.
      const mouthY = 0.22;
      if (who === "Donnie") {
        // Mustache above a wide grin.
        const dStacheL = sdSegment(nx, ny, -0.14, 0.17, -0.01, 0.145) - 0.03;
        const dStacheR = sdSegment(nx, ny, 0.01, 0.145, 0.14, 0.17) - 0.03;
        col = blendOver(col, hair, aa(Math.min(dStacheL, dStacheR)));
        const dGrin = sdSegment(nx, ny, -0.12, mouthY, 0.12, mouthY + 0.01) - 0.026;
        col = blendOver(col, [232, 222, 206], aa(dGrin));
      } else {
        const dMouth = sdSegment(nx, ny, -0.11, mouthY, 0.11, mouthY + (who === "Vince" ? -0.015 : 0.01)) - 0.018;
        col = blendOver(col, [92, 54, 46], aa(dMouth));
      }

      if (who === "Sal") {
        // Cigar angled out from right side of Sal's mouth + glowing ember + faint smoke wisp.
        const dCigar = sdSegment(nx, ny, 0.07, 0.23, 0.44, 0.34) - 0.038;
        const aCigar = aa(dCigar);
        if (aCigar > 0) {
          col = blendOver(col, [104, 66, 38], aCigar);
        }
        const dEmber = sdEllipse(nx, ny, 0.44, 0.34, 0.044, 0.044);
        const aEmber = aa(dEmber);
        if (aEmber > 0) {
          col = blendOver(col, [238, 108, 36], aEmber);
        }
        // Subtle warm glow around cigar ember.
        const emberGlow = Math.exp(-((nx - 0.44) * (nx - 0.44) + (ny - 0.34) * (ny - 0.34)) * 38) * 0.35;
        if (emberGlow > 0.01) col = blendOver(col, [242, 134, 62], emberGlow);
      } else if (who === "Vince") {
        // Toothpick angled neatly from corner of Vince's mouth.
        const dPick = sdSegment(nx, ny, 0.08, 0.215, 0.36, 0.26) - 0.012;
        col = blendOver(col, [228, 212, 174], aa(dPick));
      }

      // Soft warm vignette inside the circular medallion so the head pops forward.
      const r2 = nx * nx + ny * ny;
      const vig = 1 - smoothstep(0.55, 1.08, r2) * 0.28;
      const idx = (y * s + x) * 4;
      data[idx] = clampByte(col[0] * vig);
      data[idx + 1] = clampByte(col[1] * vig);
      data[idx + 2] = clampByte(col[2] * vig);
      data[idx + 3] = 255;
    }
  }

  const made: Pixels = { width: s, height: s, data };
  cache.set(key, made);
  return made;
};
