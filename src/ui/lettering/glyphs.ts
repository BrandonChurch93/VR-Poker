// The room's one lettering (kit/03-METHOD.md, Words in the world): a hand-made single-stroke face,
// drawn here as strokes and never loaded as a font file. So there is no font to wait for before a
// capture, no browser's own text drawing in the way, and the same text gives the same pixels on
// every machine. It serves the captions, the help card on the watch, the name of the hand under
// the fan, the ranking card, and later the house card (kit/13-SHOP.md, section 3).
//
// Units: the baseline is y 0, a capital is CAP units high, a small letter X_HEIGHT. x runs right.
// A glyph is [ink width, path]. Path words:
//   M x y            start a stroke
//   L x y            line to
//   A cx cy rx ry a0 a1   arc of an ellipse, degrees, counter-clockwise when a1 > a0; joins the stroke in hand
//   O cx cy rx ry    a whole ellipse, a stroke of its own
//   D x y            a dot
//   N                end the stroke in hand
import { ui } from "../tuning";

export const CAP = 7;
export const X_HEIGHT = 5;
export const ASCENT = 7.6;
export const DESCENT = 2.4;

export type Stroke = number[]; // x0, y0, x1, y1, ...
export interface Glyph {
  width: number;
  strokes: Stroke[];
}

const BOWL = "O 1.8 2.5 1.8 2.5";
const CAP_S = "A 1.9 5.25 1.9 1.75 30 270 A 1.9 1.75 1.9 1.75 90 -150";
const SMALL_A = `${BOWL} M 3.6 5 L 3.6 0`;
const SMALL_O = BOWL;
const SMALL_U = "M 0 5 L 0 1.7 A 1.7 1.7 1.7 1.7 180 360 M 3.4 5 L 3.4 0";
const SMALL_E = "M 0.05 2.6 L 3.6 2.6 A 1.8 2.5 1.8 2.5 3 318";
const COMMA = "O 0.85 0.45 0.4 0.4 M 0.95 0.25 L 0.2 -1.45";
const TICK = "M 0.4 7.3 L 0 5.5";

const SOURCE: Record<string, [number, string]> = {
  " ": [1.9, ""],
  A: [4.4, "M 0 0 L 2.2 7 L 4.4 0 M 0.8 2.4 L 3.6 2.4"],
  B: [4.2, "M 0 0 L 0 7 L 2.2 7 A 2.2 5.3 1.7 1.7 90 -90 L 0 3.6 M 2.2 3.6 L 2.4 3.6 A 2.4 1.8 1.8 1.8 90 -90 L 0 0"],
  C: [4.1, "A 2.2 3.5 2.2 3.5 50 310"],
  D: [4.2, "M 0 0 L 0 7 L 1.6 7 A 1.6 3.5 2.6 3.5 90 -90 L 0 0"],
  E: [3.6, "M 3.6 7 L 0 7 L 0 0 L 3.6 0 M 0 3.6 L 3 3.6"],
  F: [3.5, "M 3.5 7 L 0 7 L 0 0 M 0 3.6 L 2.9 3.6"],
  G: [4.4, "A 2.2 3.5 2.2 3.5 50 335 L 4.3 3.2 L 2.6 3.2"],
  H: [4.2, "M 0 0 L 0 7 M 4.2 0 L 4.2 7 M 0 3.6 L 4.2 3.6"],
  I: [1.8, "M 0.9 0 L 0.9 7 M 0 7 L 1.8 7 M 0 0 L 1.8 0"],
  J: [3.6, "M 1.0 7 L 3.8 7 M 2.9 7 L 2.9 1.6 A 1.45 1.6 1.45 1.6 0 -180"],
  K: [4, "M 0 0 L 0 7 M 4 7 L 0 2.8 M 1.5 4.4 L 4 0"],
  L: [3.4, "M 0 7 L 0 0 L 3.4 0"],
  M: [5.4, "M 0 0 L 0 7 L 2.7 2 L 5.4 7 L 5.4 0"],
  N: [4.3, "M 0 0 L 0 7 L 4.3 0 L 4.3 7"],
  O: [4.6, "O 2.3 3.5 2.3 3.5"],
  P: [4, "M 0 0 L 0 7 L 2.1 7 A 2.1 5.1 1.9 1.9 90 -90 L 0 3.2"],
  Q: [5.0, "O 2.3 3.5 2.3 3.5 M 2.4 2.1 L 5.0 -1.0"],
  R: [4, "M 0 0 L 0 7 L 2.1 7 A 2.1 5.1 1.9 1.9 90 -90 L 0 3.2 M 2.1 3.2 L 4 0"],
  S: [3.8, CAP_S],
  T: [4.2, "M 0 7 L 4.2 7 M 2.1 7 L 2.1 0"],
  U: [4.2, "M 0 7 L 0 2.1 A 2.1 2.1 2.1 2.1 180 360 L 4.2 7"],
  V: [4.4, "M 0 7 L 2.2 0 L 4.4 7"],
  W: [6, "M 0 7 L 1.5 0 L 3 5.2 L 4.5 0 L 6 7"],
  X: [4.2, "M 0 7 L 4.2 0 M 4.2 7 L 0 0"],
  Y: [4.2, "M 0 7 L 2.1 3.3 L 4.2 7 M 2.1 3.3 L 2.1 0"],
  Z: [4, "M 0 7 L 4 7 L 0 0 L 4 0"],
  a: [3.6, SMALL_A],
  b: [3.6, `M 0 7.4 L 0 0 ${BOWL}`],
  c: [3.3, "A 1.8 2.5 1.8 2.5 45 315"],
  d: [3.6, `M 3.6 7.4 L 3.6 0 ${BOWL}`],
  e: [3.6, SMALL_E],
  f: [2.5, "A 1.9 6.2 0.9 1.2 50 180 L 1 0 M 0 5 L 2.3 5"],
  g: [3.6, `${BOWL} M 3.6 5 L 3.6 -0.6 A 1.8 -0.6 1.8 1.6 0 -160`],
  h: [3.4, "M 0 7.4 L 0 0 M 0 3.3 A 1.7 3.3 1.7 1.7 180 0 L 3.4 0"],
  i: [0, "M 0 5 L 0 0 D 0 6.9"],
  j: [1.4, "M 1.4 5 L 1.4 -0.9 A 0.2 -0.9 1.2 1.3 0 -110 D 1.4 6.9"],
  k: [3.2, "M 0 7.4 L 0 0 M 3.1 5 L 0 2 M 1.2 3.1 L 3.2 0"],
  l: [0.9, "M 0 7.4 L 0 0.9 A 0.9 0.9 0.9 0.9 180 270"],
  m: [5.4, "M 0 5 L 0 0 M 0 3.5 A 1.35 3.5 1.35 1.5 180 0 L 2.7 0 M 2.7 3.5 A 4.05 3.5 1.35 1.5 180 0 L 5.4 0"],
  n: [3.4, "M 0 5 L 0 0 M 0 3.3 A 1.7 3.3 1.7 1.7 180 0 L 3.4 0"],
  o: [3.6, SMALL_O],
  p: [3.6, `M 0 5 L 0 -2.2 ${BOWL}`],
  q: [3.6, `M 3.6 5 L 3.6 -2.2 ${BOWL}`],
  r: [2.5, "M 0 5 L 0 0 M 0 3.3 A 1.7 3.3 1.7 1.7 180 60"],
  s: [3, "A 1.5 3.75 1.5 1.25 30 270 A 1.5 1.25 1.5 1.25 90 -150"],
  t: [2.4, "M 1 7 L 1 0.9 A 1.9 0.9 0.9 0.9 180 290 M 0 5 L 2.4 5"],
  u: [3.4, SMALL_U],
  v: [3.4, "M 0 5 L 1.7 0 L 3.4 5"],
  w: [5, "M 0 5 L 1.25 0 L 2.5 3.8 L 3.75 0 L 5 5"],
  x: [3.2, "M 0 5 L 3.2 0 M 3.2 5 L 0 0"],
  y: [3.4, "M 0 5 L 1.7 0.3 M 3.4 5 L 0.9 -2.2"],
  z: [3.2, "M 0 5 L 3.2 5 L 0 0 L 3.2 0"],
  "0": [3.8, "O 1.9 3.5 1.9 3.5"],
  "1": [2, "M 0 5.6 L 2 7 L 2 0"],
  "2": [3.8, "A 1.9 5.1 1.9 1.9 160 -40 L 0 0 L 3.8 0"],
  "3": [3.8, "A 1.8 5.25 1.8 1.75 150 -90 A 1.8 1.75 2 1.75 90 -150"],
  "4": [4, "M 3 0 L 3 7 L 0 2.2 L 4 2.2"],
  "5": [3.8, "M 3.5 7 L 0.5 7 L 0.3 4 A 1.7 2.2 1.9 2.2 120 -150"],
  "6": [3.8, "A 3.2 2.2 3.2 4.8 90 180 O 1.9 2.2 1.9 2.2"],
  "7": [3.8, "M 0 7 L 3.8 7 L 1.2 0"],
  "8": [3.8, "O 1.9 5.3 1.6 1.7 O 1.9 1.85 1.9 1.85"],
  "9": [3.8, "O 1.9 4.8 1.9 2.2 M 3.8 4.8 A 0.6 4.8 3.2 4.8 0 -90"],
  ".": [1.1, "O 0.72 0.45 0.42 0.42 D 0.72 0.45"],
  ",": [1.3, COMMA],
  "!": [0, "M 0 7 L 0 2.2 D 0 0.1"],
  "?": [3.2, "A 1.6 5.4 1.6 1.6 170 -60 L 1.6 3 L 1.6 2.2 D 1.6 0.1"],
  "'": [0.4, TICK],
  "\u2019": [0.4, TICK],
  "\u2018": [0.4, "M 0 7.3 L 0.4 5.5"],
  '"': [1.6, "M 0.4 7.3 L 0 5.5 M 1.6 7.3 L 1.2 5.5"],
  "\u201d": [1.6, "M 0.4 7.3 L 0 5.5 M 1.6 7.3 L 1.2 5.5"],
  "\u201c": [1.6, "M 0 7.3 L 0.4 5.5 M 1.2 7.3 L 1.6 5.5"],
  "-": [2.2, "M 0 2.8 L 2.2 2.8"],
  "\u2013": [3.4, "M 0 2.8 L 3.4 2.8"],
  "\u2014": [5.2, "M 0 2.8 L 5.2 2.8"],
  ":": [0, "D 0 0.1 D 0 4"],
  ";": [0.5, `D 0.5 4 ${COMMA}`],
  "(": [0.95, "A 2.6 2.6 2.6 5 130 230"],
  ")": [0.95, "A -1.65 2.6 2.6 5 50 -50"],
  "/": [3, "M 0 -0.6 L 3 7.4"],
  $: [3.8, `${CAP_S} M 1.9 7.9 L 1.9 -0.9`],
  "&": [4.2, "M 4.2 0 L 0.9 4.9 A 1.9 5.5 1.1 1.5 205 -25 L 0.2 2.5 A 1.9 1.8 1.9 1.8 155 380"],
  "+": [3, "M 0 3 L 3 3 M 1.5 1.5 L 1.5 4.5"],
  "%": [4, "M 0 0 L 4 7 O 0.8 5.9 0.8 1.1 O 3.2 1.1 0.8 1.1"],
  "\u2026": [3, "D 0 0.1 D 1.5 0.1 D 3 0.1"],
  "\u00e4": [3.6, `${SMALL_A} D 1 6.7 D 2.6 6.7`],
  "\u00f6": [3.6, `${SMALL_O} D 1 6.7 D 2.6 6.7`],
  "\u00fc": [3.4, `${SMALL_U} D 0.9 6.7 D 2.5 6.7`],
  "\u00e9": [3.6, `${SMALL_E} M 1.5 6.2 L 2.6 7.4`],
  // The four suits, for the ranking card: crisp solid-filled playing-card marks made of strokes.
  "\u2660": [3.8, "M 1.9 6.8 L 0.2 3.1 A 1.05 2.6 0.85 0.85 160 360 A 2.75 2.6 0.85 0.85 180 380 L 1.9 6.8 M 1.9 5.4 L 1.9 0 M 0.9 2.9 L 2.9 2.9 M 1.2 4.2 L 2.6 4.2 M 1.0 0 L 2.8 0"],
  "\u2665": [3.8, "M 1.9 0.2 L 0.2 3.9 A 1.05 4.4 0.85 0.85 200 0 A 2.75 4.4 0.85 0.85 180 -20 L 1.9 0.2 M 0.8 4.1 L 3.0 4.1 M 1.2 2.9 L 2.6 2.9 M 1.9 4.2 L 1.9 1.5"],
  "\u2666": [3.4, "M 1.7 0.2 L 0.1 3.4 L 1.7 6.6 L 3.3 3.4 L 1.7 0.2 M 1.7 1.5 L 1.7 5.3 M 0.9 3.4 L 2.5 3.4"],
  "\u2663": [4.0, "O 2.0 5.3 0.72 0.72 O 0.75 2.9 0.72 0.72 O 3.25 2.9 0.72 0.72 D 2.0 5.3 D 0.75 2.9 D 3.25 2.9 M 2.0 4.1 L 2.0 0 M 1.1 0 L 2.9 0"],
};

const round = (v: number) => Math.round(v * 1024) / 1024;

const parse = (path: string): Stroke[] => {
  const words = path.split(/\s+/).filter(Boolean);
  const strokes: Stroke[] = [];
  let cur: Stroke | null = null;
  const end = () => {
    if (cur && cur.length >= 2) strokes.push(cur);
    cur = null;
  };
  const num = (i: number) => {
    const v = Number(words[i]);
    if (!Number.isFinite(v)) throw new Error(`lettering: bad number "${words[i]}" in "${path}"`);
    return v;
  };
  const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number) => {
    const steps = Math.max(2, Math.ceil(Math.abs(a1 - a0) / ui.lettering.arcStepDegrees));
    for (let s = 0; s <= steps; s++) {
      const a = ((a0 + ((a1 - a0) * s) / steps) * Math.PI) / 180;
      (cur as Stroke).push(round(cx + rx * Math.cos(a)), round(cy + ry * Math.sin(a)));
    }
  };
  for (let i = 0; i < words.length; ) {
    const w = words[i];
    if (w === "M") {
      end();
      cur = [num(i + 1), num(i + 2)];
      i += 3;
    } else if (w === "L") {
      if (!cur) throw new Error(`lettering: L with no stroke in "${path}"`);
      (cur as Stroke).push(num(i + 1), num(i + 2));
      i += 3;
    } else if (w === "A") {
      if (!cur) cur = [];
      arc(num(i + 1), num(i + 2), num(i + 3), num(i + 4), num(i + 5), num(i + 6));
      i += 7;
    } else if (w === "O") {
      end();
      cur = [];
      arc(num(i + 1), num(i + 2), num(i + 3), num(i + 4), 0, 360);
      end();
      i += 5;
    } else if (w === "D") {
      end();
      strokes.push([num(i + 1), num(i + 2), num(i + 1), num(i + 2)]);
      i += 3;
    } else if (w === "N") {
      end();
      i += 1;
    } else throw new Error(`lettering: unknown word "${w}" in "${path}"`);
  }
  end();
  return strokes;
};

const GLYPHS = new Map<string, Glyph>();
for (const [ch, [width, path]] of Object.entries(SOURCE)) GLYPHS.set(ch, { width, strokes: parse(path) });

/** Every character the lettering can draw. */
export const letters = (): string[] => [...GLYPHS.keys()];
export const hasGlyph = (ch: string) => GLYPHS.has(ch);
/** The glyph of a character. A character the lettering does not have is drawn as its question mark. */
export const glyphOf = (ch: string): Glyph => GLYPHS.get(ch) ?? (GLYPHS.get("?") as Glyph);
/** The characters of a text that the lettering cannot draw. */
export const missingLetters = (text: string): string[] => [...new Set([...text].filter((ch) => ch !== "\n" && !GLYPHS.has(ch)))];
