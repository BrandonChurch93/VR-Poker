// THE INK A STROKE TAKES OUT OF THE PAPER, SUMMED ACROSS THE STROKE (the lead's B2357, 5; Dec 7, 2026).
//
// A reading tool for a still of the card, beside tests/shop.canvas.browser.test.ts, which reads with it.
//
// WHY. A figure a few px high on a still was first read by its darkest px against the paper (B2256, 3). That
// number moves with where the stroke falls on the still's pixels: a stroke 1.7 px wide that lies on one column
// darkens it almost wholly, and the same stroke astride two columns darkens each by half. The card was moved
// (B2313) with its drawing unchanged, and the darkest px of the same nought went from 10.2 to 1 to 5.7 to 1.
// What a stroke takes out of the paper in all, summed across it, does not: between the two places the same
// strokes moved by 0.19 px of full ink at the most.
//
// HOW. On the figure's middle row of the still (its two middle rows where its height in px is even: the mean of
// the two), each px's lost light is 1 less its light over the paper's, never under 0 nor over 1. A stroke is a
// peak of that line, 0.3 or more; two peaks 2 px apart or nearer, with half or more of the lower one kept between
// them, are one stroke. A stroke runs from the valley on its left to the valley on its right (from the peak
// outward for as long as the line does not rise), and its ink is the sum of the lost light between the two
// valleys, each valley's own px counted by half: a valley is shared by the strokes on its two sides. The unit is
// px of full ink: 1.0 is one px of the still gone wholly dark.
//
// The valley is cut on BOTH sides. A reading that ran a price's first figure out to the window's left edge counted
// the dollar sign's right side into the 1's stem (1.81 to 2.80 where the stem alone is 1.51 to 1.85).

/** One stroke of the line: its peak, the two valleys that bound it (indices of the line), and its ink in px of full ink. */
export interface Stroke { peak: number; from: number; to: number; ink: number }

/** What a figure's middle rows gave: the rows of the still read, the lost light of each px across the window, and the strokes found, left to right. */
export interface InkAcross { rows: number[]; lost: number[]; strokes: Stroke[] }

/** The least lost light that is a stroke's peak. */
export const STROKE_PEAK = 0.3;

/** The strokes of a line of lost light, left to right. */
export const strokesOf = (lost: readonly number[]): Stroke[] => {
  const n = lost.length;
  const peaks: number[] = [];
  for (let i = 0; i < n; i++) {
    if (lost[i] < STROKE_PEAK) continue;
    if ((i === 0 || lost[i] >= lost[i - 1]) && (i === n - 1 || lost[i] > lost[i + 1])) peaks.push(i);
  }
  // Two peaks of one stroke: near each other, with half or more of the lower one kept between them.
  const groups: number[][] = [];
  for (const p of peaks) {
    const last = groups[groups.length - 1];
    const q = last ? last[last.length - 1] : -1;
    let least = Infinity;
    for (let i = q; last && i <= p; i++) least = Math.min(least, lost[i]);
    if (last && p - q <= 2 && least >= 0.5 * Math.min(lost[q], lost[p])) last.push(p);
    else groups.push([p]);
  }
  return groups.map((g) => {
    let from = g[0];
    while (from > 0 && lost[from - 1] <= lost[from]) from -= 1;
    let to = g[g.length - 1];
    while (to < n - 1 && lost[to + 1] <= lost[to]) to += 1;
    let ink = -lost[from] / 2 - lost[to] / 2;
    for (let i = from; i <= to; i++) ink += lost[i];
    let peak = g[0];
    for (const p of g) if (lost[p] > lost[peak]) peak = p;
    return { peak, from, to, ink };
  });
};

/**
 * Read a figure's strokes on a still.
 *
 * `light(x, y)`: the still's light at a px (linear). `paper`: the light of the paper about the figure.
 * `figure`: the columns and rows the figure's own ink is looked for in, `[x0, y0, x1, y1]`, whole px, ends counted:
 * its rows are those that hold a px under half the paper's light, and the middle one or two of them are read.
 * `across`: the first and last column of the line read, which reaches past the figure to the valleys on both sides.
 */
export const inkAcross = (light: (x: number, y: number) => number, paper: number, figure: readonly [number, number, number, number], across: readonly [number, number]): InkAcross => {
  const inked: number[] = [];
  for (let y = figure[1]; y <= figure[3]; y++) {
    let ink = false;
    for (let x = figure[0]; x <= figure[2] && !ink; x++) ink = light(x, y) < paper / 2;
    if (ink) inked.push(y);
  }
  if (inked.length === 0) return { rows: [], lost: [], strokes: [] };
  const [first, last] = [inked[0], inked[inked.length - 1]];
  const high = last - first + 1;
  const middle = first + Math.floor((high - 1) / 2);
  const rows = high % 2 === 0 ? [middle, middle + 1] : [middle];
  const lost: number[] = [];
  for (let x = across[0]; x <= across[1]; x++) {
    let sum = 0;
    for (const y of rows) sum += 1 - Math.min(1, Math.max(0, light(x, y) / paper));
    lost.push(sum / rows.length);
  }
  return { rows, lost, strokes: strokesOf(lost) };
};
