// Single 13x4 playing-card face atlas + per-instance UV offset attribute for 1-draw-call rendering of all 52
// readable card faces (kit/03-METHOD.md, Cards and money; M132 Call 220 item f).
//
// Atlas layout matches cardOf(index) in src/game/cards.ts:
//   col = (index >> 2) % 13  -> ranks 2, 3, 4, 5, 6, 7, 8, 9, 10, J, Q, K, A
//   row = index & 3          -> suits c (clubs), d (diamonds), h (hearts), s (spades)
//
// Built as a deterministic THREE.DataTexture with zero DOM dependencies so Node tests and browser builds produce
// identical bytes.
import * as THREE from "three";

export const CARD_ATLAS_COLS = 13;
export const CARD_ATLAS_ROWS = 4;
export const CARD_UV_OFFSET_ATTR = "cardUvOffset";

const RANKS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"] as const;
const SUITS = ["c", "d", "h", "s"] as const;

/** Per-instance UV offset [uOffset, vOffset] in the 13x4 atlas for deck card index 0..51. */
export const cardAtlasOffset = (index: number): [number, number] => {
  const finite = Number.isFinite(index) ? Math.trunc(index) : 0;
  const safe = ((finite % 52) + 52) % 52;
  const col = safe >> 2;
  const row = safe & 3;
  return [col / CARD_ATLAS_COLS, row / CARD_ATLAS_ROWS];
};

// Compact 5x7 bitmap glyphs for ranks (1 = ink, 0 = background).
const GLYPHS: Record<string, readonly string[]> = {
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
};

type Rgb = readonly [number, number, number];
const STOCK: Rgb = [238, 229, 209];
const EDGE_TINT: Rgb = [223, 212, 189];
const FRAME_LINE: Rgb = [188, 174, 148];
const BLACK_INK: Rgb = [28, 25, 30];
const RED_INK: Rgb = [164, 32, 28];
const COURT_GOLD: Rgb = [186, 146, 74];

const setPx = (data: Uint8Array, w: number, h: number, x: number, y: number, rgb: Rgb): void => {
  if (x < 0 || x >= w || y < 0 || y >= h) return;
  const o = (y * w + x) * 4;
  data[o] = rgb[0];
  data[o + 1] = rgb[1];
  data[o + 2] = rgb[2];
  data[o + 3] = 255;
};

/** Evaluates whether normalized point (nx, ny) in [-1, 1]^2 (ny up = -1, down = +1) is inside a suit pip. */
const inSuit = (suit: (typeof SUITS)[number], nx: number, ny: number): boolean => {
  if (suit === "d") return Math.abs(nx) * 1.25 + Math.abs(ny) * 0.95 <= 0.92;
  if (suit === "h") {
    // Heart: two upper lobes + pointed bottom.
    const y = -ny;
    if (y >= 0.05) {
      const dx = Math.abs(nx) - 0.42;
      const dy = y - 0.36;
      return dx * dx + dy * dy <= 0.44 * 0.44;
    }
    return Math.abs(nx) <= (y + 0.92) * 0.96 && y >= -0.92;
  }
  if (suit === "s") {
    // Spade: pointed top + two lower lobes + stem.
    const y = -ny;
    if (y <= -0.58 && Math.abs(nx) <= 0.2 + (-0.58 - y) * 0.7 && y >= -0.95) return true;
    if (y >= 0.08) return Math.abs(nx) <= (0.95 - y) * 0.95 && y <= 0.95;
    const dx = Math.abs(nx) - 0.38;
    const dy = y + 0.14;
    return dx * dx + dy * dy <= 0.42 * 0.42 && y >= -0.62;
  }
  // Club: three circles + stem.
  const y = -ny;
  if (y <= -0.45 && Math.abs(nx) <= 0.17 + (-0.45 - y) * 0.65 && y >= -0.94) return true;
  const top = nx * nx + (y - 0.42) * (y - 0.42) <= 0.36 * 0.36;
  const side = (Math.abs(nx) - 0.4) ** 2 + (y + 0.08) ** 2 <= 0.36 * 0.36;
  const core = nx * nx + y * y <= 0.24 * 0.24;
  return top || side || core;
};

const drawSuit = (
  data: Uint8Array,
  atlasW: number,
  atlasH: number,
  ox: number,
  oy: number,
  cellH: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  suit: (typeof SUITS)[number],
  rgb: Rgb,
  invert = false,
): void => {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  for (let py = y0; py <= y1; py++) {
    const ny = ((py - cy) / ry) * (invert ? -1 : 1);
    for (let px = x0; px <= x1; px++) {
      const nx = (px - cx) / rx;
      if (inSuit(suit, nx, ny)) {
        setPx(data, atlasW, atlasH, ox + px, oy + (cellH - 1 - py), rgb);
      }
    }
  }
};

const drawGlyph = (
  data: Uint8Array,
  atlasW: number,
  atlasH: number,
  ox: number,
  oy: number,
  cellH: number,
  x: number,
  y: number,
  scale: number,
  text: string,
  rgb: Rgb,
  rot180 = false,
): void => {
  const chars = text.split("");
  const charW = 5 * scale;
  const gap = Math.max(1, scale);
  const totalW = chars.length * charW + (chars.length - 1) * gap;
  const totalH = 7 * scale;
  for (let ci = 0; ci < chars.length; ci++) {
    const g = GLYPHS[chars[ci]];
    if (!g) continue;
    const bx = ci * (charW + gap);
    for (let gy = 0; gy < 7; gy++) {
      for (let gx = 0; gx < 5; gx++) {
        if (g[gy][gx] !== "1") continue;
        for (let sy = 0; sy < scale; sy++) {
          for (let sx = 0; sx < scale; sx++) {
            const lx = bx + gx * scale + sx;
            const ly = gy * scale + sy;
            const px = rot180 ? Math.round(x + totalW - 1 - lx) : Math.round(x + lx);
            const py = rot180 ? Math.round(y + totalH - 1 - ly) : Math.round(y + ly);
            setPx(data, atlasW, atlasH, ox + px, oy + (cellH - 1 - py), rgb);
          }
        }
      }
    }
  }
};

// Classic pip layouts in normalized cell coordinates [0..1, 0..1].
const PIP_POSITIONS: Record<number, readonly (readonly [number, number, boolean])[]> = {
  2: [[0.5, 0.26, false], [0.5, 0.74, true]],
  3: [[0.5, 0.24, false], [0.5, 0.5, false], [0.5, 0.76, true]],
  4: [[0.35, 0.26, false], [0.65, 0.26, false], [0.35, 0.74, true], [0.65, 0.74, true]],
  5: [[0.35, 0.26, false], [0.65, 0.26, false], [0.5, 0.5, false], [0.35, 0.74, true], [0.65, 0.74, true]],
  6: [[0.35, 0.25, false], [0.65, 0.25, false], [0.35, 0.5, false], [0.65, 0.5, false], [0.35, 0.75, true], [0.65, 0.75, true]],
  7: [[0.35, 0.24, false], [0.65, 0.24, false], [0.5, 0.37, false], [0.35, 0.5, false], [0.65, 0.5, false], [0.35, 0.76, true], [0.65, 0.76, true]],
  8: [[0.35, 0.24, false], [0.65, 0.24, false], [0.5, 0.37, false], [0.35, 0.5, false], [0.65, 0.5, false], [0.5, 0.63, true], [0.35, 0.76, true], [0.65, 0.76, true]],
  9: [[0.34, 0.22, false], [0.66, 0.22, false], [0.34, 0.4, false], [0.66, 0.4, false], [0.5, 0.5, false], [0.34, 0.6, true], [0.66, 0.6, true], [0.34, 0.78, true], [0.66, 0.78, true]],
  10: [[0.34, 0.22, false], [0.66, 0.22, false], [0.5, 0.31, false], [0.34, 0.4, false], [0.66, 0.4, false], [0.34, 0.6, true], [0.66, 0.6, true], [0.5, 0.69, true], [0.34, 0.78, true], [0.66, 0.78, true]],
};

/**
 * Deterministic 13x4 playing-card face atlas texture (sRGB RGBA).
 * Column = rank (2..A), Row = suit (c, d, h, s).
 */
export const cardFaceAtlasTexture = (tier: "film" | "rough" | "preview" = "rough"): THREE.DataTexture => {
  const cellW = tier === "film" ? 96 : 64;
  const cellH = tier === "film" ? 136 : 90;
  const atlasW = CARD_ATLAS_COLS * cellW;
  const atlasH = CARD_ATLAS_ROWS * cellH;
  const data = new Uint8Array(atlasW * atlasH * 4);
  const scale = tier === "film" ? 2 : 1;

  for (let row = 0; row < CARD_ATLAS_ROWS; row++) {
    const suit = SUITS[row];
    const ink = suit === "d" || suit === "h" ? RED_INK : BLACK_INK;
    for (let col = 0; col < CARD_ATLAS_COLS; col++) {
      const rank = RANKS[col];
      const ox = col * cellW;
      const oy = row * cellH;
      // Card stock fill + subtle edge darkening.
      for (let py = 0; py < cellH; py++) {
        for (let px = 0; px < cellW; px++) {
          const border = px < 2 || px >= cellW - 2 || py < 2 || py >= cellH - 2;
          setPx(data, atlasW, atlasH, ox + px, oy + (cellH - 1 - py), border ? EDGE_TINT : STOCK);
        }
      }
      // Subtle inner frame for court cards (J, Q, K).
      const isCourt = rank === "J" || rank === "Q" || rank === "K";
      if (isCourt) {
        const fx0 = Math.round(cellW * 0.22);
        const fx1 = Math.round(cellW * 0.78);
        const fy0 = Math.round(cellH * 0.18);
        const fy1 = Math.round(cellH * 0.82);
        for (let px = fx0; px <= fx1; px++) {
          setPx(data, atlasW, atlasH, ox + px, oy + (cellH - 1 - fy0), COURT_GOLD);
          setPx(data, atlasW, atlasH, ox + px, oy + (cellH - 1 - fy1), COURT_GOLD);
        }
        for (let py = fy0; py <= fy1; py++) {
          setPx(data, atlasW, atlasH, ox + fx0, oy + (cellH - 1 - py), COURT_GOLD);
          setPx(data, atlasW, atlasH, ox + fx1, oy + (cellH - 1 - py), COURT_GOLD);
        }
      } else {
        // Subtle hairline border near edge.
        const m = Math.max(2, Math.round(cellW * 0.04));
        for (let px = m; px < cellW - m; px++) {
          setPx(data, atlasW, atlasH, ox + px, oy + (cellH - 1 - m), FRAME_LINE);
          setPx(data, atlasW, atlasH, ox + px, oy + (cellH - 1 - (cellH - 1 - m)), FRAME_LINE);
        }
      }

      // Top-left & bottom-right corner indices (rank + small suit pip).
      const cornerX = Math.round(cellW * 0.08);
      const cornerY = Math.round(cellH * 0.06);
      const rankScale = rank === "10" ? scale : scale;
      const charCount = rank.length;
      const rankW = charCount * 5 * rankScale + (charCount - 1) * Math.max(1, rankScale);
      const rankH = 7 * rankScale;
      drawGlyph(data, atlasW, atlasH, ox, oy, cellH, cornerX, cornerY, rankScale, rank, ink, false);
      drawSuit(data, atlasW, atlasH, ox, oy, cellH, cornerX + rankW * 0.5, cornerY + rankH + cellH * 0.055, cellW * 0.075, cellH * 0.048, suit, ink, false);

      const brX = cellW - cornerX - rankW;
      const brY = cellH - cornerY - rankH;
      drawGlyph(data, atlasW, atlasH, ox, oy, cellH, brX, brY, rankScale, rank, ink, true);
      drawSuit(data, atlasW, atlasH, ox, oy, cellH, brX + rankW * 0.5, brY - cellH * 0.055, cellW * 0.075, cellH * 0.048, suit, ink, true);

      // Center artwork: Ace = oversized pip, Court = bold monogram + twin pips, 2..10 = classic pip layout.
      if (rank === "A") {
        drawSuit(data, atlasW, atlasH, ox, oy, cellH, cellW * 0.5, cellH * 0.5, cellW * 0.22, cellH * 0.16, suit, ink, false);
      } else if (isCourt) {
        const bigScale = scale * 2 + 1;
        const bw = 5 * bigScale;
        const bh = 7 * bigScale;
        drawGlyph(data, atlasW, atlasH, ox, oy, cellH, (cellW - bw) * 0.5, (cellH - bh) * 0.5, bigScale, rank, ink, false);
        drawSuit(data, atlasW, atlasH, ox, oy, cellH, cellW * 0.34, cellH * 0.29, cellW * 0.09, cellH * 0.065, suit, ink, false);
        drawSuit(data, atlasW, atlasH, ox, oy, cellH, cellW * 0.66, cellH * 0.71, cellW * 0.09, cellH * 0.065, suit, ink, true);
      } else {
        const n = Number(rank);
        const pips = PIP_POSITIONS[n] ?? [];
        const rx = cellW * 0.11;
        const ry = cellH * 0.078;
        for (const [px, py, inv] of pips) {
          drawSuit(data, atlasW, atlasH, ox, oy, cellH, cellW * px, cellH * py, rx, ry, suit, ink, inv);
        }
      }
    }
  }

  const tex = new THREE.DataTexture(data, atlasW, atlasH, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
};

/**
 * Wraps an instanced card-face material so every instance samples its own cell in the 13x4 atlas
 * using the per-instance `cardUvOffset` attribute (1 instanced draw call for all 52 distinct faces).
 */
export const forCardFaces = <M extends THREE.Material>(material: M): M => {
  const copy = material.clone() as M;
  const baseCompile = copy.onBeforeCompile;
  const baseKey = copy.customProgramCacheKey?.bind(copy);
  copy.onBeforeCompile = (shader, renderer) => {
    baseCompile.call(copy, shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", `attribute vec2 ${CARD_UV_OFFSET_ATTR};\nvoid main() {`)
      .replace(
        "#include <uv_vertex>",
        `#include <uv_vertex>\n#ifdef USE_MAP\n\tvMapUv = uv * vec2(${(1 / CARD_ATLAS_COLS).toFixed(8)}, ${(1 / CARD_ATLAS_ROWS).toFixed(8)}) + ${CARD_UV_OFFSET_ATTR};\n#endif`,
      );
  };
  copy.customProgramCacheKey = () => `${baseKey ? baseKey() : "base"}/card-face-atlas-13x4`;
  return copy;
};
