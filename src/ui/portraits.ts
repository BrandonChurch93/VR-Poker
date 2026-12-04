// Procedural, deterministic 3D heightfield-sculpted stop-motion clay puppet portraits
// for Sal, Vince, and Donnie (table.words.caption-face-pictures; kit/02-SUBJECT.md, kit/04-LOOK.md).
// Pure pixels from valueAt() alone: no DOM, no wall clock, no unseeded RNG. Same speaker and size
// produce identical bytes on every machine and run.
import { valueAt } from "../core/random";
import type { Colour, Pixels } from "./lettering/lettering";

type Who = "Sal" | "Vince" | "Donnie" | "Other";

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

/** Smooth elliptical dome bump in [0, 1] (zero outside radius, C1-smooth). */
const dome = (x: number, y: number, cx: number, cy: number, rx: number, ry: number): number => {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  const r2 = dx * dx + dy * dy;
  if (r2 >= 1) return 0;
  return Math.sqrt(1 - r2);
};

/** Smooth Gaussian lump (positive or negative carving). */
const gauss = (x: number, y: number, cx: number, cy: number, sx: number, sy: number): number => {
  const dx = (x - cx) / sx;
  const dy = (y - cy) / sy;
  return Math.exp(-(dx * dx + dy * dy));
};

/** Distance from point to segment. */
const segDist = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = clamp((pax * bax + pay * bay) / Math.max(1e-6, bax * bax + bay * bay));
  return Math.hypot(pax - bax * h, pay - bay * h);
};

/** C1-smooth capsule ridge along a segment (zero infinite-slope edge artifacts). */
const ridge = (px: number, py: number, ax: number, ay: number, bx: number, by: number, rad: number): number => {
  const d = segDist(px, py, ax, ay, bx, by);
  if (d >= rad) return 0;
  const t = d / rad;
  const w = 1 - t * t;
  return w * w;
};

/** Smooth elliptical signed distance (negative inside). */
const sdEllipse = (px: number, py: number, cx: number, cy: number, rx: number, ry: number): number => {
  const dx = (px - cx) / rx;
  const dy = (py - cy) / ry;
  return (Math.sqrt(dx * dx + dy * dy) - 1) * Math.min(rx, ry);
};

/** Multi-octave deterministic matte clay pore & thumbprint grain in [-1, 1]. */
const fbm = (x: number, y: number, salt: number): number => {
  const sample = (fx: number, fy: number, s: number) => {
    const ix = Math.floor(fx);
    const iy = Math.floor(fy);
    const tx = fx - ix;
    const ty = fy - iy;
    const ux = tx * tx * (3 - 2 * tx);
    const uy = ty * ty * (3 - 2 * ty);
    const a = valueAt(s, ix, iy);
    const b = valueAt(s, ix + 1, iy);
    const c = valueAt(s, ix, iy + 1);
    const d = valueAt(s, ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  const n1 = sample(x * 16, y * 16, salt) - 0.5;
  const n2 = sample(x * 38, y * 38, salt + 17) - 0.5;
  return (n1 * 0.65 + n2 * 0.35) * 2;
};

/**
 * Evaluates the sculpted 3D clay height of a character's head & face at (x, y) in [-1, 1].
 * Used for finite-difference surface normals and cavity ambient occlusion so the portrait
 * reads as a lit stop-motion clay bust rather than flat 2D shapes.
 */
const faceHeight = (who: Who, x: number, y: number): number => {
  let h = 0;

  if (who === "Sal") {
    // Broad heavy cranium + fleshy jowls + double chin (F1).
    h = Math.max(h, dome(x, y, 0, -0.06, 0.48, 0.52) * 0.55);
    h = Math.max(h, dome(x, y, 0, 0.14, 0.49, 0.37) * 0.52);
    // Double chin & heavy neck fold
    h += gauss(x, y, 0, 0.42, 0.28, 0.1) * 0.12;
    // Forehead horizontal worry creases
    h -= Math.sin(y * 38) * gauss(x, y, 0, -0.34, 0.24, 0.08) * 0.015;
    // Heavy furrowed brow shelf + soft central vertical frown crease (smoothly blended above nose bridge)
    h += ridge(x, y, -0.3, -0.17, -0.055, -0.135, 0.078) * 0.12;
    h += ridge(x, y, 0.055, -0.135, 0.3, -0.17, 0.078) * 0.12;
    h -= gauss(x, y, 0, -0.175, 0.028, 0.05) * 0.032;
    // Carved eye sockets
    h -= gauss(x, y, -0.18, -0.07, 0.11, 0.085) * 0.13;
    h -= gauss(x, y, 0.18, -0.07, 0.11, 0.085) * 0.13;
    // Hooded upper eyelids & under-eye bags
    h += ridge(x, y, -0.26, -0.1, -0.1, -0.095, 0.036) * 0.06;
    h += ridge(x, y, 0.1, -0.095, 0.26, -0.1, 0.036) * 0.06;
    h += gauss(x, y, -0.18, 0.005, 0.095, 0.038) * 0.055;
    h += gauss(x, y, 0.18, 0.005, 0.095, 0.038) * 0.055;
    // Fleshy cheeks & deep nasolabial folds
    h += gauss(x, y, -0.27, 0.11, 0.15, 0.14) * 0.11;
    h += gauss(x, y, 0.27, 0.11, 0.15, 0.14) * 0.11;
    h -= ridge(x, y, -0.12, 0.09, -0.23, 0.26, 0.035) * 0.055;
    h -= ridge(x, y, 0.12, 0.09, 0.23, 0.26, 0.035) * 0.055;
    // Wide bulbous nose + nostrils
    h += ridge(x, y, 0, -0.1, 0, 0.06, 0.075) * 0.13;
    h += gauss(x, y, 0, 0.08, 0.1, 0.075) * 0.18;
    h += gauss(x, y, -0.09, 0.1, 0.055, 0.045) * 0.09;
    h += gauss(x, y, 0.09, 0.1, 0.055, 0.045) * 0.09;
    h -= gauss(x, y, -0.06, 0.125, 0.025, 0.018) * 0.06;
    h -= gauss(x, y, 0.06, 0.125, 0.025, 0.018) * 0.06;
    // Downturned clay mouth + chin boss
    h += gauss(x, y, 0, 0.24, 0.16, 0.055) * 0.06;
    h -= ridge(x, y, -0.15, 0.25, 0.08, 0.225, 0.024) * 0.07;
    h += gauss(x, y, 0, 0.34, 0.13, 0.07) * 0.08;
  } else if (who === "Vince") {
    // Lean, angular long face with sharp chin (F2).
    h = Math.max(h, dome(x, y, 0, -0.05, 0.38, 0.5) * 0.54);
    h = Math.max(h, dome(x, y, 0, 0.2, 0.27, 0.29) * 0.48);
    // Forehead creases
    h -= Math.sin(y * 42) * gauss(x, y, 0, -0.34, 0.22, 0.07) * 0.015;
    // Strong arched brow ridges
    h += ridge(x, y, -0.26, -0.16, -0.05, -0.18, 0.06) * 0.12;
    h += ridge(x, y, 0.05, -0.18, 0.26, -0.16, 0.06) * 0.12;
    // Deep-set eye sockets
    h -= gauss(x, y, -0.16, -0.075, 0.1, 0.08) * 0.14;
    h -= gauss(x, y, 0.16, -0.075, 0.1, 0.08) * 0.14;
    // Heavy upper lids & pronounced under-eye folds
    h += ridge(x, y, -0.23, -0.105, -0.09, -0.095, 0.032) * 0.065;
    h += ridge(x, y, 0.09, -0.095, 0.23, -0.105, 0.032) * 0.065;
    h += gauss(x, y, -0.16, -0.005, 0.085, 0.032) * 0.055;
    h += gauss(x, y, 0.16, -0.005, 0.085, 0.032) * 0.055;
    // Prominent cheekbones + gaunt cheek hollows
    h += gauss(x, y, -0.24, 0.06, 0.11, 0.09) * 0.1;
    h += gauss(x, y, 0.24, 0.06, 0.11, 0.09) * 0.1;
    h -= gauss(x, y, -0.22, 0.18, 0.09, 0.09) * 0.065;
    h -= gauss(x, y, 0.22, 0.18, 0.09, 0.09) * 0.065;
    h -= ridge(x, y, -0.09, 0.09, -0.17, 0.27, 0.028) * 0.055;
    h -= ridge(x, y, 0.09, 0.09, 0.17, 0.27, 0.028) * 0.055;
    // Long straight angular nose
    h += ridge(x, y, 0, -0.11, 0, 0.1, 0.06) * 0.15;
    h += gauss(x, y, 0, 0.11, 0.072, 0.065) * 0.16;
    h += gauss(x, y, -0.065, 0.12, 0.04, 0.035) * 0.07;
    h += gauss(x, y, 0.065, 0.12, 0.04, 0.035) * 0.07;
    h -= gauss(x, y, -0.045, 0.14, 0.018, 0.014) * 0.05;
    h -= gauss(x, y, 0.045, 0.14, 0.018, 0.014) * 0.05;
    // Tight skeptical lips & squared chin
    h += gauss(x, y, 0, 0.25, 0.13, 0.048) * 0.065;
    h -= ridge(x, y, -0.12, 0.255, 0.12, 0.245, 0.02) * 0.065;
    h += gauss(x, y, 0, 0.36, 0.11, 0.065) * 0.085;
  } else {
    // Donnie (F3): round friendly square-jawed face with full rosy cheeks.
    h = Math.max(h, dome(x, y, 0, -0.02, 0.4, 0.45) * 0.54);
    h = Math.max(h, dome(x, y, 0, 0.18, 0.37, 0.28) * 0.5);
    // Soft brow ridge
    h += ridge(x, y, -0.25, -0.15, -0.05, -0.15, 0.055) * 0.08;
    h += ridge(x, y, 0.05, -0.15, 0.25, -0.15, 0.055) * 0.08;
    // Gentle eye sockets
    h -= gauss(x, y, -0.155, -0.065, 0.095, 0.075) * 0.11;
    h -= gauss(x, y, 0.155, -0.065, 0.095, 0.075) * 0.11;
    // Full warm cheeks
    h += gauss(x, y, -0.23, 0.09, 0.13, 0.12) * 0.11;
    h += gauss(x, y, 0.23, 0.09, 0.13, 0.12) * 0.11;
    // Compact rounded nose
    h += ridge(x, y, 0, -0.08, 0, 0.06, 0.06) * 0.11;
    h += gauss(x, y, 0, 0.075, 0.078, 0.062) * 0.15;
    h += gauss(x, y, -0.065, 0.085, 0.042, 0.036) * 0.07;
    h += gauss(x, y, 0.065, 0.085, 0.042, 0.036) * 0.07;
    h -= gauss(x, y, -0.045, 0.105, 0.018, 0.013) * 0.045;
    h -= gauss(x, y, 0.045, 0.105, 0.018, 0.013) * 0.045;
    // Raised bushy horseshoe mustache + relaxed lower lip & dimpled chin
    h += ridge(x, y, -0.16, 0.21, -0.02, 0.155, 0.05) * 0.09;
    h += ridge(x, y, 0.02, 0.155, 0.16, 0.21, 0.05) * 0.09;
    h += gauss(x, y, 0, 0.255, 0.11, 0.04) * 0.055;
    h += gauss(x, y, 0, 0.35, 0.14, 0.065) * 0.07;
    h -= gauss(x, y, 0, 0.36, 0.025, 0.035) * 0.025;
  }

  return h;
};

/** Computes matte clay lighting from a 3D normal + cavity AO + grain. */
const lightClay = (
  base: Colour,
  nx: number,
  ny: number,
  nz: number,
  ao: number,
  grain: number,
  screenX: number,
  sheen = 0,
): [number, number, number] => {
  // Key light: warm overhead green-enamel table lamp from upper-left-front.
  const kx = -0.34;
  const ky = -0.52;
  const kz = 0.78;
  const ndl = clamp(nx * kx + ny * ky + nz * kz, 0, 1);
  // Matte wrapped clay diffuse (soft shadow rolloff, zero plastic harshness).
  const wrap = clamp((nx * kx + ny * ky + nz * kz + 0.32) / 1.32, 0, 1);
  const diff = 0.28 + 0.78 * Math.pow(wrap, 0.92);
  // Warm subtle bounce from the green baize table below.
  const bounce = clamp(ny * 0.5 + 0.5, 0, 1) * 0.12;
  // Subtle warm-pink doorway edge rim on the right contour.
  const rim = clamp(nx * 0.85 + 0.2, 0, 1) * smoothstep(0.1, 0.75, screenX) * 0.18;
  // Optional soft pomade/leather sheen (only for Vince's slicked hair / jacket).
  const spec = sheen > 0 ? Math.pow(clamp(ndl, 0, 1), 12) * sheen : 0;
  const micro = 1 + grain * 0.055;
  const shade = diff * ao * micro;
  return [
    base[0] * shade + bounce * 34 + rim * 165 + spec * 190,
    base[1] * shade * 0.97 + bounce * 42 + rim * 70 + spec * 175,
    base[2] * shade * 0.92 + bounce * 26 + rim * 96 + spec * 160,
  ];
};

const blendOver = (dst: [number, number, number], src: Colour, alpha: number): [number, number, number] => {
  const a = clamp(alpha);
  return [mix(dst[0], src[0], a), mix(dst[1], src[1], a), mix(dst[2], src[2], a)];
};

const cache = new Map<string, Pixels>();

/**
 * Renders a deterministic, warm-lit stop-motion clay puppet portrait for Sal, Vince, or Donnie
 * into a square RGBA Pixels buffer.
 */
export const speakerPortrait = (speaker: string, size: number): Pixels => {
  const s = Math.max(24, Math.round(size));
  const key = `${speaker}|${s}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const data = new Uint8ClampedArray(s * s * 4);
  const who: Who = speaker === "Sal" || speaker === "Vince" || speaker === "Donnie" ? speaker : "Other";
  const salt = who === "Sal" ? 131 : who === "Vince" ? 263 : who === "Donnie" ? 389 : 509;

  // Approved matte clay skin & hair palettes (from F1, F2, F3 under warm room light).
  const skin: Colour =
    who === "Sal" ? [210, 152, 122]
    : who === "Vince" ? [198, 150, 120]
    : who === "Donnie" ? [216, 164, 134]
    : [194, 152, 120];
  const cheek: Colour =
    who === "Sal" ? [192, 108, 92]
    : who === "Vince" ? [174, 114, 96]
    : [208, 122, 106];
  const hair: Colour =
    who === "Sal" ? [102, 82, 72]
    : who === "Vince" ? [34, 30, 32]
    : [72, 48, 38];

  const pxSize = 2 / s;
  const aa = (d: number) => clamp(0.5 - d / (pxSize * 1.35));
  const eps = 0.014;
  // Balanced bust crop per speaker: Donnie looser so his mullet crown clears the ring cleanly.
  const cropZoom = who === "Donnie" ? 0.96 : 0.87;
  const cropY = who === "Donnie" ? -0.05 : 0.02;

  for (let y = 0; y < s; y++) {
    const ny = (((y + 0.5) / s) * 2 - 1) * cropZoom + cropY;
    for (let x = 0; x < s; x++) {
      const nx = (((x + 0.5) / s) * 2 - 1) * cropZoom;
      const g = fbm(nx, ny, salt);

      // 1. Lighter, distinct per-man warm studio backing so each portrait parts cleanly from the dark caption plate.
      const halo = Math.exp(-((nx + 0.05) * (nx + 0.05) + (ny + 0.18) * (ny + 0.18)) * 1.15);
      const bgBase: Colour =
        who === "Sal" ? [98, 76, 52]
        : who === "Vince" ? [72, 84, 98]
        : who === "Donnie" ? [84, 92, 68]
        : [84, 74, 62];
      let col: [number, number, number] = [
        bgBase[0] + halo * 44 + g * 3,
        bgBase[1] + halo * 38 + g * 2.5,
        bgBase[2] + halo * 30 + g * 2,
      ];

      // 2. Back hair layer for Donnie's mullet (tapered layered strands hugging the neck, NOT flat ear flaps).
      if (who === "Donnie") {
        // Tapered back-of-neck mullet silhouette hugging jaw & collar
        const mulletBack = sdEllipse(nx, ny, 0, 0.1, 0.43, 0.54);
        const taperL = sdEllipse(nx, ny, -0.35, 0.36, 0.14, 0.22);
        const taperR = sdEllipse(nx, ny, 0.35, 0.36, 0.14, 0.22);
        const dMullet = Math.min(mulletBack, taperL, taperR);
        // Carve out bottom below collar so hair ends cleanly at the jacket collar
        const cutBot = ny - 0.56;
        const aM = aa(Math.max(dMullet, cutBot));
        if (aM > 0) {
          const strand = Math.sin(nx * 58 + ny * 10 + g * 2) * 0.12;
          const depth = clamp(0.68 - Math.abs(nx) * 0.35 - ny * 0.25 + strand, 0.32, 0.98);
          col = blendOver(col, [hair[0] * depth, hair[1] * depth, hair[2] * depth], aM);
        }
      }

      // 3. Shoulders & wardrobe matching F1 / F2 / F3.
      const shY = who === "Sal" ? 0.92 : 0.95;
      const shRx = who === "Sal" ? 0.92 : 0.84;
      const dSh = sdEllipse(nx, ny, 0, shY, shRx, 0.46);
      const aSh = aa(dSh);
      if (aSh > 0) {
        const shade = clamp(0.84 - ny * 0.24 - nx * 0.14 + g * 0.045, 0.42, 1.12);
        let coat: [number, number, number];
        if (who === "Sal") {
          // Purple-grey pinstripe suit + cream open-collar shirt + knotted plum tie (F1).
          const pin = Math.abs(Math.sin((nx - ny * 0.18) * 52)) > 0.9 ? 1.28 : 1.0;
          coat = [92 * shade * pin, 76 * shade * pin, 88 * shade * pin];
          // Lapel shadow V
          const lapelD = Math.abs(Math.abs(nx) - (0.38 - (ny - 0.56) * 0.36));
          if (lapelD < 0.025 && ny > 0.54) coat = [coat[0] * 0.65, coat[1] * 0.65, coat[2] * 0.65];
          // Open cream collar shirt V
          if (Math.abs(nx) < 0.32 - (ny - 0.52) * 0.42 && ny > 0.46) {
            const fold = 1 - Math.abs(nx) * 0.45;
            coat = [224 * shade * fold, 206 * shade * fold, 174 * shade * fold];
          }
          // Plum/burgundy knotted tie
          if (Math.abs(nx) < 0.12 && ny > 0.6) {
            const knot = 0.85 + dome(nx, ny, 0, 0.72, 0.12, 0.12) * 0.3;
            coat = [122 * shade * knot, 62 * shade * knot, 78 * shade * knot];
          }
        } else if (who === "Vince") {
          // Warm-lit dark leather jacket with clear shoulder modeling & notched lapels over ribbed tan turtleneck (F2).
          const leather = 1 + g * 0.08;
          const shLight =
            Math.exp(-((nx + 0.36) * (nx + 0.36) + (ny - 0.66) * (ny - 0.66)) * 5.2) * 44 +
            Math.exp(-((nx - 0.36) * (nx - 0.36) + (ny - 0.68) * (ny - 0.68)) * 5.6) * 32;
          coat = [78 * shade * leather + shLight, 72 * shade * leather + shLight * 0.94, 70 * shade * leather + shLight * 0.9];
          // Lapel seam highlight
          const lap = Math.abs(Math.abs(nx) - (0.34 - (ny - 0.6) * 0.25));
          if (lap < 0.025 && ny > 0.56) coat = [coat[0] + 24, coat[1] + 22, coat[2] + 20];
          // Ribbed tan turtleneck center (brighter warm knit so chest never reads as a black hole)
          if (Math.abs(nx) < 0.24 && ny > 0.42) {
            const rib = Math.sin(nx * 68) * 5;
            const fold = 0.88 + dome(nx, ny, 0, 0.62, 0.25, 0.25) * 0.24;
            coat = [(186 * fold + rib) * shade, (158 * fold + rib) * shade, (124 * fold + rib) * shade];
          }
        } else if (who === "Donnie") {
          // Dark satin bomber jacket with warm-toned cream raglan sleeves & crew-neck tee (softened so collar never makes two pale specks).
          const raglanLine = 0.28 + (ny - 0.54) * 0.58;
          if (Math.abs(nx) > raglanLine) {
            const sleeveShade = clamp(0.84 - Math.abs(nx) * 0.22 - ny * 0.16 + g * 0.03, 0.5, 1.0);
            coat = [182 * sleeveShade, 170 * sleeveShade, 148 * sleeveShade];
          } else {
            const sheen = Math.exp(-((Math.abs(nx) - 0.26) * (Math.abs(nx) - 0.26) + (ny - 0.72) * (ny - 0.72)) * 10) * 30;
            coat = [62 * shade + sheen, 58 * shade + sheen, 56 * shade + sheen];
          }
          // Ribbed dark bomber collar hugging the neck
          if (Math.abs(nx) < 0.27 && ny > 0.48 && ny < 0.64) {
            coat = [54 * shade, 50 * shade, 48 * shade];
          }
          // Warm cream crew-neck T-shirt center
          if (Math.abs(nx) < 0.19 && ny > 0.56) {
            coat = [196 * shade, 188 * shade, 174 * shade];
          }
          // Thin gold chain resting on the tee
          const chainR = Math.hypot(nx, (ny - 0.54) * 1.15);
          if (Math.abs(chainR - 0.19) < 0.018 && ny > 0.62) {
            coat = [208, 170, 84];
          }
        } else {
          coat = [72 * shade, 60 * shade, 52 * shade];
        }
        col = blendOver(col, coat, aSh);
      }

      // 4. Neck with warm chin cast shadow.
      const neckW = who === "Sal" ? 0.27 : who === "Vince" ? 0.165 : 0.2;
      const dNeck = sdEllipse(nx, ny, 0, 0.48, neckW, 0.25);
      const aNeck = aa(dNeck);
      if (aNeck > 0) {
        const chinShadow = smoothstep(0.32, 0.56, ny);
        const nShade = (0.58 + 0.32 * chinShadow) * (1 - Math.abs(nx) * 0.6);
        col = blendOver(col, [skin[0] * nShade, skin[1] * nShade * 0.94, skin[2] * nShade * 0.89], aNeck);
      }

      // 5. Ears (sculpted clay ears with inner concha shadow).
      const earX = who === "Sal" ? 0.47 : who === "Vince" ? 0.38 : 0.39;
      const earY = who === "Sal" ? 0.02 : who === "Vince" ? 0.01 : 0.03;
      const dEarL = sdEllipse(nx, ny, -earX, earY, 0.085, 0.14);
      const dEarR = sdEllipse(nx, ny, earX, earY, 0.085, 0.14);
      const dEar = Math.min(dEarL, dEarR);
      const aEar = aa(dEar);
      if (aEar > 0) {
        const inner = Math.min(
          sdEllipse(nx, ny, -earX + 0.015, earY, 0.04, 0.08),
          sdEllipse(nx, ny, earX - 0.015, earY, 0.04, 0.08),
        );
        const earAo = inner < 0 ? 0.72 : 0.92;
        col = blendOver(col, lightClay(skin, nx * 0.9, -0.1, 0.65, earAo, g, nx), aEar);
      }

      // 6. Sculpted 3D clay head with finite-difference surface normals & cavity AO!
      const dHead =
        who === "Sal"
          ? Math.min(sdEllipse(nx, ny, 0, -0.06, 0.47, 0.51), sdEllipse(nx, ny, 0, 0.14, 0.48, 0.36))
          : who === "Vince"
          ? Math.min(sdEllipse(nx, ny, 0, -0.05, 0.37, 0.49), sdEllipse(nx, ny, 0, 0.2, 0.26, 0.28))
          : Math.min(sdEllipse(nx, ny, 0, -0.02, 0.39, 0.44), sdEllipse(nx, ny, 0, 0.18, 0.36, 0.27));
      const aHead = aa(dHead);
      if (aHead > 0) {
        const hC = faceHeight(who, nx, ny);
        const hL = faceHeight(who, nx - eps, ny);
        const hR = faceHeight(who, nx + eps, ny);
        const hU = faceHeight(who, nx, ny - eps);
        const hD = faceHeight(who, nx, ny + eps);
        const dhx = (hR - hL) / (2 * eps);
        const dhy = (hD - hU) / (2 * eps);
        const invLen = 1 / Math.hypot(dhx, dhy, 1.35);
        const fnx = -dhx * invLen;
        const fny = -dhy * invLen;
        const fnz = 1.35 * invLen;
        // Cavity ambient occlusion from local Laplacian + contour edge darkening (capped at 1.0 to avoid bright pinholes)
        const lap = (hL + hR + hU + hD) * 0.25 - hC;
        const cavityAo = clamp(1 - lap * 6.5, 0.58, 1.0);
        const edgeAo = clamp(0.76 + smoothstep(0, -0.12, dHead) * 0.24, 0.72, 1.0);

        // Warm rosy cheek & nose-tip clay tint
        const blush = Math.max(
          gauss(nx, ny, -0.23, 0.08, 0.14, 0.11),
          gauss(nx, ny, 0.23, 0.08, 0.14, 0.11),
          gauss(nx, ny, 0, 0.08, 0.09, 0.07) * 0.65,
        ) * (who === "Donnie" ? 0.34 : 0.24);
        const skinTint = mixC(skin, cheek, blush);
        const faceCol = lightClay(skinTint, fnx, fny, fnz, cavityAo * edgeAo, g, nx);
        col = blendOver(col, faceCol, aHead);
      }

      // 7. Eyes (set deep inside the carved sockets, warm sclera, hooded upper lid shadow, dark iris + wet catchlight).
      const eyeY = who === "Sal" ? -0.068 : who === "Vince" ? -0.075 : -0.065;
      const eyeSep = who === "Sal" ? 0.18 : who === "Vince" ? 0.16 : 0.155;
      const eyeRx = who === "Sal" ? 0.074 : who === "Vince" ? 0.068 : 0.068;
      const eyeRy = who === "Sal" ? 0.05 : who === "Vince" ? 0.042 : 0.048;
      for (const side of [-1, 1]) {
        const ex = side * eyeSep;
        const dWhite = sdEllipse(nx, ny, ex, eyeY, eyeRx, eyeRy);
        const aWhite = aa(dWhite);
        if (aWhite > 0) {
          // Upper eyelid casts real shadow across top of sclera
          const lidShadow = smoothstep(eyeY - eyeRy, eyeY + eyeRy * 0.2, ny);
          const sc = 0.76 + 0.24 * lidShadow;
          col = blendOver(col, [232 * sc, 222 * sc, 206 * sc], aWhite);
          // Dark brown iris
          const dIris = sdEllipse(nx, ny, ex, eyeY + 0.005, eyeRy * 0.78, eyeRy * 0.82);
          col = blendOver(col, [42, 30, 24], aa(dIris));
          // Glossy wet catchlight from overhead lamp (kit/04-LOOK.md rule 1)
          const dCatch = sdEllipse(nx, ny, ex - eyeRx * 0.22, eyeY - eyeRy * 0.18, eyeRy * 0.26, eyeRy * 0.26);
          col = blendOver(col, [246, 238, 224], aa(dCatch));
        }
        // Sculpted upper eyelid lash line
        const dLid = segDist(nx, ny, ex - eyeRx * 1.02, eyeY - eyeRy * 0.2, ex + eyeRx * 1.02, eyeY - eyeRy * 0.25) - 0.01;
        col = blendOver(col, [68, 48, 38], aa(dLid) * 0.72);
      }

      // 8. Sculpted eyebrows (lifted cleanly above eyes so Sal's brows read as expressive eyebrows, never dark glasses).
      if (who === "Sal") {
        const bL = segDist(nx, ny, -0.28, -0.195, -0.07, -0.165) - 0.028;
        const bR = segDist(nx, ny, 0.07, -0.165, 0.28, -0.195) - 0.028;
        const aB = aa(Math.min(bL, bR));
        if (aB > 0) {
          const tex = 0.92 + Math.sin(nx * 70 + ny * 24) * 0.08;
          col = blendOver(col, [122 * tex, 102 * tex, 90 * tex], aB);
        }
      } else if (who === "Vince") {
        const bL = segDist(nx, ny, -0.26, -0.16, -0.06, -0.185) - 0.027;
        const bR = segDist(nx, ny, 0.06, -0.185, 0.26, -0.16) - 0.027;
        const aB = aa(Math.min(bL, bR));
        if (aB > 0) col = blendOver(col, [42, 36, 34], aB);
      } else {
        const bL = segDist(nx, ny, -0.24, -0.158, -0.06, -0.158) - 0.023;
        const bR = segDist(nx, ny, 0.06, -0.158, 0.24, -0.158) - 0.023;
        const aB = aa(Math.min(bL, bR));
        if (aB > 0) col = blendOver(col, [hair[0] * 0.88, hair[1] * 0.88, hair[2] * 0.88], aB);
      }

      // 9. Sculpted front hair (F1 side tufts, F2 tall combed pompadour, F3 feathered mullet crown & bangs).
      if (who === "Sal") {
        // Side hair tufts above ears only (bald dome stays fully exposed & matte clay!)
        const tuftL = sdEllipse(nx, ny, -0.45, -0.15, 0.07, 0.17);
        const tuftR = sdEllipse(nx, ny, 0.45, -0.15, 0.07, 0.17);
        const aT = aa(Math.min(tuftL, tuftR));
        if (aT > 0) {
          const comb = 0.88 + Math.sin(ny * 55) * 0.08;
          col = blendOver(col, [hair[0] * comb, hair[1] * comb, hair[2] * comb], aT);
        }
      } else if (who === "Vince") {
        // Soft sculpted dark pompadour rising above the forehead with gentle broad sheen (no hard vertical stripes).
        const crown = sdEllipse(nx, ny, 0, -0.46, 0.4, 0.31);
        const sideL = sdEllipse(nx, ny, -0.35, -0.18, 0.085, 0.24);
        const sideR = sdEllipse(nx, ny, 0.35, -0.18, 0.085, 0.24);
        const browCut = sdEllipse(nx, ny, 0, -0.2, 0.31, 0.22);
        const dHair = Math.min(Math.max(crown, -browCut), sideL, sideR);
        const aH = aa(dHair);
        if (aH > 0) {
          const comb = Math.sin(nx * 28 + g * 1.4) * 0.5 + 0.5;
          const sheen = Math.exp(-((nx + 0.06) * (nx + 0.06) + (ny + 0.52) * (ny + 0.52)) * 7.5) * (0.75 + 0.25 * comb);
          const hCol: [number, number, number] = [
            hair[0] * (0.94 + comb * 0.14) + sheen * 34,
            hair[1] * (0.94 + comb * 0.14) + sheen * 31,
            hair[2] * (0.94 + comb * 0.14) + sheen * 30,
          ];
          col = blendOver(col, hCol, aH);
        }
      } else if (who === "Donnie") {
        // Full swept-back mullet crown + feathered wispy bangs across the forehead (F3).
        const crown = sdEllipse(nx, ny, 0, -0.45, 0.43, 0.32);
        const templeL = sdEllipse(nx, ny, -0.37, -0.14, 0.09, 0.25);
        const templeR = sdEllipse(nx, ny, 0.37, -0.14, 0.09, 0.25);
        const browCut = sdEllipse(nx, ny, 0, -0.22, 0.32, 0.16);
        // Five feathered wispy bang locks hanging slightly over the forehead
        const b1 = segDist(nx, ny, -0.24, -0.38, -0.19, -0.24) - 0.034;
        const b2 = segDist(nx, ny, -0.12, -0.39, -0.07, -0.23) - 0.036;
        const b3 = segDist(nx, ny, 0.0, -0.4, 0.03, -0.25) - 0.035;
        const b4 = segDist(nx, ny, 0.12, -0.39, 0.16, -0.23) - 0.036;
        const b5 = segDist(nx, ny, 0.23, -0.38, 0.25, -0.25) - 0.032;
        const dHair = Math.min(Math.max(crown, -browCut), templeL, templeR, b1, b2, b3, b4, b5);
        const aH = aa(dHair);
        if (aH > 0) {
          const comb = Math.sin(nx * 56 + ny * 8) * 0.16;
          const topLight = smoothstep(0.05, -0.7, ny) * 0.34;
          const mult = clamp(0.78 + comb + topLight, 0.45, 1.32);
          col = blendOver(col, [hair[0] * mult, hair[1] * mult, hair[2] * mult], aH);
        }
      }

      // 10. Mouth crease, Donnie's dark bushy horseshoe mustache, Sal's cigar, Vince's toothpick.
      if (who === "Donnie") {
        // Distinct dark-brown bushy horseshoe mustache (F3) over a closed relaxed mouth.
        const stL = segDist(nx, ny, -0.165, 0.215, -0.015, 0.15) - 0.044;
        const stR = segDist(nx, ny, 0.015, 0.15, 0.165, 0.215) - 0.044;
        const aSt = aa(Math.min(stL, stR));
        if (aSt > 0) {
          const bristle = 0.8 + Math.sin(nx * 110 + ny * 30) * 0.16;
          col = blendOver(col, [hair[0] * 0.82 * bristle, hair[1] * 0.78 * bristle, hair[2] * 0.74 * bristle], aSt);
        }
        // Subtle closed relaxed lip line beneath mustache
        const dLip = segDist(nx, ny, -0.09, 0.235, 0.09, 0.235) - 0.011;
        col = blendOver(col, [126, 76, 66], aa(dLip) * 0.78);
      } else if (who === "Sal") {
        // Shrewd downturned mouth line
        const dM = segDist(nx, ny, -0.15, 0.25, 0.08, 0.225) - 0.013;
        col = blendOver(col, [96, 54, 46], aa(dM) * 0.85);
        // Thick rolled brown cigar on Sal's left (viewer's right) with yellow band & glowing ember (F1).
        const dCigar = segDist(nx, ny, 0.07, 0.23, 0.49, 0.275) - 0.052;
        const aC = aa(dCigar);
        if (aC > 0) {
          // Cylindrical shading across the cigar barrel
          const perp = ((ny - 0.23) * 0.42 - (nx - 0.07) * 0.045) / 0.42;
          const cyl = clamp(0.96 - Math.abs(perp) * 7, 0.48, 1.15);
          let cigCol: [number, number, number] = [108 * cyl, 72 * cyl, 44 * cyl];
          // Classic yellow-gold cigar paper band
          if (nx > 0.19 && nx < 0.26) cigCol = [208 * cyl, 168 * cyl, 82 * cyl];
          // Ash & muted warm ember tip (toned down so it never steals focus on the caption plate)
          if (nx > 0.44) {
            const ember = clamp((nx - 0.44) / 0.06, 0, 1);
            cigCol = mixC([86, 76, 70], [156, 82, 46], ember);
          }
          col = blendOver(col, cigCol, aC);
        }
      } else if (who === "Vince") {
        // Tight skeptical lip line
        const dM = segDist(nx, ny, -0.12, 0.255, 0.12, 0.245) - 0.012;
        col = blendOver(col, [96, 58, 50], aa(dM) * 0.85);
        // Wooden toothpick angled neatly down-right from corner of mouth (F2).
        const dPick = segDist(nx, ny, 0.08, 0.248, 0.28, 0.34) - 0.012;
        col = blendOver(col, [224, 202, 160], aa(dPick));
      }

      // Soft matte vignette inside the portrait frame so the sculpted clay head pops forward.
      const r2 = nx * nx + ny * ny;
      const vig = 1 - smoothstep(0.62, 1.1, r2) * 0.24;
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
