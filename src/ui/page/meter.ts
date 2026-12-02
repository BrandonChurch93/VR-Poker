// The frame-time readout of ?stats=1 and the text end of ?mode=probe, as pure functions of the frame
// stamps the browser hands to requestAnimationFrame. They measure the page for Brandon's own machines
// and headset (kit/03-METHOD.md, Performance budgets) and never reach a pixel of the game or a decision.
import { copy } from "../../copy";

export interface FrameSummary {
  frames: number;
  meanMs: number;
  medianMs: number;
  p95Ms: number;
  worstMs: number;
  framesPerSecond: number;
}

/** The summary of a list of frame stamps in milliseconds (one per drawn frame, in order). */
export const summarise = (stamps: readonly number[]): FrameSummary | null => {
  if (stamps.length < 2) return null;
  const gaps: number[] = [];
  for (let i = 1; i < stamps.length; i++) gaps.push(stamps[i] - stamps[i - 1]);
  const sorted = [...gaps].sort((a, b) => a - b);
  const at = (share: number) => sorted[Math.min(sorted.length - 1, Math.floor(share * sorted.length))];
  const meanMs = gaps.reduce((sum, g) => sum + g, 0) / gaps.length;
  return { frames: gaps.length, meanMs, medianMs: at(0.5), p95Ms: at(0.95), worstMs: sorted[sorted.length - 1], framesPerSecond: meanMs > 0 ? 1000 / meanMs : 0 };
};

/** Keeps the last `size` + 1 stamps: the readout's sliding window. */
export const createWindow = (size: number) => {
  const stamps: number[] = [];
  return {
    add(stamp: number): void {
      stamps.push(stamp);
      if (stamps.length > size + 1) stamps.shift();
    },
    count: () => stamps.length,
    summary: () => summarise(stamps),
  };
};

const one = (v: number) => v.toFixed(1);

/** The one line of the ?stats=1 readout. */
export const statsLine = (s: FrameSummary | null, tier: string): string =>
  s ? copy.stats.line(one(s.meanMs), one(s.worstMs), one(s.framesPerSecond), tier) : copy.stats.waiting;

export interface ProbeFacts {
  commit: string;
  tier: string;
  width: number;
  height: number;
  /** The graphics card as the browser names it; "" when the browser does not say. */
  renderer: string;
  userAgent: string;
  /** True when the address asked for the headset emulator. */
  emulator: boolean;
  /** True while a headset session is presenting. */
  inHeadset: boolean;
  summary: FrameSummary | null;
  settleFrames: number;
}

/** True when the browser draws in software: the numbers are then no graphics card's. */
export const isSoftware = (renderer: string): boolean => /swiftshader|llvmpipe|software/i.test(renderer);

/** The probe's text, for Brandon to copy into the chat. Plain lines, the same for the same facts. */
export const probeText = (f: ProbeFacts): string => {
  const p = copy.probe;
  const s = f.summary;
  const lines = [
    p.title,
    `${p.rowCommit}: ${f.commit || p.unknown}`,
    `${p.rowTier}: ${f.tier}`,
    `${p.rowSize}: ${f.width} x ${f.height}`,
    `${p.rowWhere}: ${f.emulator ? p.emulator : f.inHeadset ? p.inHeadset : p.onPage}`,
    `${p.rowRenderer}: ${f.renderer || p.unknown}`,
    `${p.rowBrowser}: ${f.userAgent || p.unknown}`,
  ];
  if (isSoftware(f.renderer)) lines.push(p.software);
  if (s) {
    lines.push(
      `${p.rowFrames}: ${s.frames} (${p.afterSettle(String(f.settleFrames))})`,
      `${p.rowMean}: ${one(s.meanMs)} ms (${one(s.framesPerSecond)} ${p.perSecond})`,
      `${p.rowMedian}: ${one(s.medianMs)} ms`,
      `${p.rowP95}: ${one(s.p95Ms)} ms`,
      `${p.rowWorst}: ${one(s.worstMs)} ms`,
    );
  } else lines.push(p.noFrames);
  lines.push(p.capNote);
  return lines.join("\n");
};
