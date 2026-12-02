// The arithmetic of the measures of kit/07-QUALITY-BAR.md that a helper command can take from pictures and
// takes alone. Pure: no file, no clock, no random number. Used by tools/measure.mjs and tools/parts.mjs.

/** The fixed patches of a picture, as parts of its width and height: a grid, each patch the middle half of
 * its cell, so no patch touches the frame's edge or a neighbour. 15 gives 5 across and 3 down. */
export const patchBoxes = (count) => {
  if (!Number.isInteger(count) || count < 1) throw new Error(`The number of patches must be a whole number above 0, not ${count}.`);
  let rows = Math.floor(Math.sqrt(count));
  while (count % rows) rows--;
  const cols = count / rows;
  const boxes = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) boxes.push({ name: `r${r + 1}c${c + 1}`, x: (c + 0.25) / cols, y: (r + 0.25) / rows, width: 0.5 / cols, height: 0.5 / rows });
  return boxes;
};

const toLinear = new Float64Array(256);
for (let i = 0; i < 256; i++) {
  const v = i / 255;
  toLinear[i] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

/** The mean colour of a box of an 8-bit sRGB picture, in linear light. The box is in parts of the picture. */
export const meanLinear = ({ width, height, data }, box) => {
  const x0 = Math.min(width - 1, Math.max(0, Math.round(box.x * width)));
  const y0 = Math.min(height - 1, Math.max(0, Math.round(box.y * height)));
  const x1 = Math.min(width, Math.max(x0 + 1, Math.round((box.x + box.width) * width)));
  const y1 = Math.min(height, Math.max(y0 + 1, Math.round((box.y + box.height) * height)));
  let r = 0;
  let g = 0;
  let b = 0;
  for (let y = y0; y < y1; y++) {
    let i = (y * width + x0) * 3;
    for (let x = x0; x < x1; x++, i += 3) {
      r += toLinear[data[i]];
      g += toLinear[data[i + 1]];
      b += toLinear[data[i + 2]];
    }
  }
  const n = (x1 - x0) * (y1 - y0);
  return { rgb: [r / n, g / n, b / n], pixels: n, box: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } };
};

/** CIE L*a*b* (D65) of a linear sRGB colour. */
export const labOf = ([r, g, b]) => {
  const X = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const Y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const Z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
};

/** The distance between two Lab colours (CIE 1976): about 2 is the least a careful eye sees side by side. */
export const deltaE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const round = (v, places = 3) => Number(v.toFixed(places));
const spread = (list) => {
  const mean = list.reduce((n, v) => n + v, 0) / list.length;
  return Math.sqrt(list.reduce((n, v) => n + (v - mean) ** 2, 0) / list.length);
};

/** The patches of a frame against the same patches of a picture. Each patch is a number, and so is the whole. */
export const patchMeasure = (frame, picture, count) => {
  const patches = patchBoxes(count).map((box) => {
    const f = meanLinear(frame, box);
    const p = meanLinear(picture, box);
    const fl = labOf(f.rgb);
    const pl = labOf(p.rgb);
    return { name: box.name, part: box, frame: { box: f.box, lab: fl.map((v) => round(v)) }, picture: { box: p.box, lab: pl.map((v) => round(v)) }, deltaE: round(deltaE(fl, pl)), lighter: round(fl[0] - pl[0]), chroma: round(Math.hypot(fl[1], fl[2]) - Math.hypot(pl[1], pl[2])) };
  });
  const mean = (key) => round(patches.reduce((n, p) => n + p[key], 0) / patches.length);
  return {
    count: patches.length,
    meanDeltaE: mean("deltaE"),
    maxDeltaE: round(Math.max(...patches.map((p) => p.deltaE))),
    worst: patches.reduce((a, p) => (p.deltaE > a.deltaE ? p : a)).name,
    // Above 0 the frame is brighter than the picture; light that drifts bright shows here.
    meanLighter: mean("lighter"),
    meanChroma: mean("chroma"),
    // How far the patches differ in lightness among themselves: light that drifts even shows as a frame number under the picture's.
    lightSpread: { frame: round(spread(patches.map((p) => p.frame.lab[0]))), picture: round(spread(patches.map((p) => p.picture.lab[0]))) },
    patches,
  };
};

/** Against the last record of the same measure: fell, held or rose. A rise is explained in the log. */
export const trendOf = (now, before, hold = 0.05) => {
  if (before === null || before === undefined) return { word: "first", change: null };
  const change = round(now - before);
  return { word: Math.abs(change) <= hold ? "held" : change < 0 ? "fell" : "rose", change };
};

/**
 * Stepping: every pose change of a track lands on a step, and so on a whole drawn frame. `rows` holds
 * `width` numbers a tick from tick 0; `ticksPerStep` is clock.tickHz / the step rate. A change between tick
 * t-1 and t counts at tick t, and is on a step only when t divides evenly by ticksPerStep.
 */
export const steppingOf = ({ rows, width }, ticksPerStep) => {
  if (!Number.isInteger(ticksPerStep) || ticksPerStep < 1) throw new Error(`The ticks in a step must be a whole number, not ${ticksPerStep}.`);
  const ticks = rows.length / width;
  let changes = 0;
  const off = [];
  for (let t = 1; t < ticks; t++) {
    let changed = false;
    for (let i = 0; i < width && !changed; i++) changed = rows[t * width + i] !== rows[(t - 1) * width + i];
    if (!changed) continue;
    changes++;
    if (t % ticksPerStep !== 0) off.push(t);
  }
  return { ticks, changes, offStep: off.length, firstOffStepTicks: off.slice(0, 10), pass: off.length === 0 };
};

/** Pixels that are not black in a `standins` view, where everything not flagged is painted black. */
export const flaggedPixels = ({ width, height, data }, floor = 8) => {
  let n = 0;
  for (let i = 0; i < data.length; i += 3) if (data[i] > floor || data[i + 1] > floor || data[i + 2] > floor) n++;
  return { flagged: n, pixels: width * height, part: n / (width * height) };
};
