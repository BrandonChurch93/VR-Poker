/**
 * B2806: Drawn-frame-time hysteresis gate for the non-blocking live WebGL2 fence.
 *
 * A player whose frames arrive on time never pays for gl.fenceSync / gl.getSyncParameter.
 * When drawn frames run slow (mean of the last `window` drawn frame durations > `onAboveMs`),
 * the fence turns on to cap in-flight GPU work to 1 frame; it turns off again once the mean
 * drops below `offBelowMs`.
 */
export const FENCE_GATE_DEFAULTS = {
  window: 8,
  onAboveMs: 50,
  offBelowMs: 33,
} as const;

export interface FenceGate {
  /** Whether a newly drawn frame should arm a fenceSync now. */
  active(): boolean;
  /** Record one drawn frame's duration in ms and update the gate state. Returns active(). */
  record(frameMs: number): boolean;
  /** Clear the rolling window and turn the gate off (e.g. on WebGL context loss). */
  reset(): void;
  /** Current mean of the rolling window (0 when empty). */
  mean(): number;
}

export const createFenceGate = (
  opts: { window?: number; onAboveMs?: number; offBelowMs?: number } = {},
): FenceGate => {
  const cap = Math.max(1, opts.window ?? FENCE_GATE_DEFAULTS.window);
  const onAboveMs = opts.onAboveMs ?? FENCE_GATE_DEFAULTS.onAboveMs;
  const offBelowMs = opts.offBelowMs ?? FENCE_GATE_DEFAULTS.offBelowMs;
  const samples: number[] = [];
  let sum = 0;
  let on = false;
  return {
    active: () => on,
    record: (frameMs: number) => {
      if (!Number.isFinite(frameMs) || frameMs < 0) return on;
      samples.push(frameMs);
      sum += frameMs;
      if (samples.length > cap) sum -= samples.shift()!;
      const avg = sum / samples.length;
      if (!on && avg > onAboveMs) on = true;
      else if (on && avg < offBelowMs) on = false;
      return on;
    },
    reset: () => {
      samples.length = 0;
      sum = 0;
      on = false;
    },
    mean: () => (samples.length > 0 ? sum / samples.length : 0),
  };
};

export interface PassStepGate extends FenceGate {
  /** Arm or leave off from the lobby frame's draw duration (ms) before the first seated frame. */
  armFromLobby(lobbyDrawMs: number): boolean;
}

/** B7022 (2): hysteresis gate for one-pass-per-step live film rendering, armed from lobby draw time. */
export const createPassStepGate = (
  opts: { window?: number; onAboveMs?: number; offBelowMs?: number } = {},
): PassStepGate => {
  const inner = createFenceGate(opts);
  return {
    ...inner,
    armFromLobby: (lobbyDrawMs: number) => {
      inner.reset();
      return inner.record(lobbyDrawMs);
    },
  };
};
