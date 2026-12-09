// B3565 (3): Guard helper for tests/world.eye.knee.test.ts so a lost WebGL context
// reports LOST CONTEXT by name instead of returning a false all-black still reading.
export type StillContextCheck = {
  contextLost: boolean;
  isContextLost: boolean;
  maxRgb: number;
  label: string;
};

export function assertStillContextAlive(check: StillContextCheck): void {
  const reasons: string[] = [];
  if (check.contextLost) reasons.push("webglcontextlost");
  if (check.isContextLost) reasons.push("gl.isContextLost()=true");
  if (check.maxRgb === 0) reasons.push("all-black still (maxRgb=0)");
  if (reasons.length > 0) {
    throw new Error(`LOST CONTEXT: ${check.label} (${reasons.join(", ")})`);
  }
}

export type FrameDrawnCheck = {
  meanLum: number;
  label: string;
};

/** B3622 (1): Guard against an undrawn / black film still (mean Lum < 2, cause UNKNOWN). */
export function assertFrameDrawn(check: FrameDrawnCheck): void {
  if (check.meanLum < 2) {
    throw new Error(`FRAME NOT DRAWN: ${check.label} (meanLum=${check.meanLum.toFixed(2)} < 2)`);
  }
}
