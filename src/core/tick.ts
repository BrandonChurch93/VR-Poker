// The tick clock (kit/05-ARCHITECTURE.md, Determinism). The game steps clock.tickHz times a second,
// always by the same length. Live play follows real time in whole ticks and steps at most
// clock.maxCatchUpTicks for one drawn frame, so a slow machine runs slow and never skips or spirals.
// In capture, time is the frame index over clock.captureFps. In a test the test steps the ticks.

export interface ClockNumbers {
  tickHz: number;
  physicsSubsteps: number;
  puppetStepHz: number;
  captureFps: number;
  maxCatchUpTicks: number;
  faceStepHz: number;
}

/** The rule in clock.note: every pose change lands on a whole drawn frame. Returns what breaks it. */
export const clockRuleProblems = (c: ClockNumbers): string[] => {
  const problems: string[] = [];
  const whole = (v: number) => Number.isInteger(v) && v > 0;
  for (const [name, v] of Object.entries(c)) if (!whole(v)) problems.push(`clock: ${name} must be a whole number above 0, not ${v}`);
  if (problems.length) return problems;
  if (c.tickHz % c.captureFps !== 0) problems.push(`clock: tickHz ${c.tickHz} does not divide evenly by captureFps ${c.captureFps}`);
  if (c.captureFps % c.puppetStepHz !== 0) problems.push(`clock: captureFps ${c.captureFps} does not divide evenly by puppetStepHz ${c.puppetStepHz}`);
  if (c.captureFps % c.faceStepHz !== 0) problems.push(`clock: captureFps ${c.captureFps} does not divide evenly by faces.stepHz ${c.faceStepHz}`);
  return problems;
};

export const ticksPerFrame = (c: ClockNumbers) => c.tickHz / c.captureFps;
/** The tick a drawn frame of a capture starts on. */
export const tickOfFrame = (c: ClockNumbers, frame: number) => frame * ticksPerFrame(c);
/** Which body pose a tick shows: the men's bodies change pose puppetStepHz times a second. */
export const puppetStep = (c: ClockNumbers, tick: number) => Math.floor(tick / (c.tickHz / c.puppetStepHz));
/** Which face pose a tick shows: faces change faces.stepHz times a second. */
export const faceStep = (c: ClockNumbers, tick: number) => Math.floor(tick / (c.tickHz / c.faceStepHz));

export class TickClock {
  tick = 0;
  private owedMs = 0;
  constructor(readonly numbers: ClockNumbers) {}
  get tickSeconds() {
    return 1 / this.numbers.tickHz;
  }
  /**
   * Live play only. Given the real milliseconds since the last drawn frame, says how many whole
   * ticks to step now: at most maxCatchUpTicks. Time beyond that is dropped, not owed.
   */
  owed(elapsedMs: number): number {
    const tickMs = 1000 / this.numbers.tickHz;
    this.owedMs += Math.max(0, elapsedMs);
    // The small allowance keeps a frame time that is a whole number of ticks from losing one to rounding.
    let ticks = Math.floor(this.owedMs / tickMs + 1e-9);
    this.owedMs = Math.max(0, this.owedMs - ticks * tickMs);
    if (ticks > this.numbers.maxCatchUpTicks) {
      ticks = this.numbers.maxCatchUpTicks;
      this.owedMs = 0;
    }
    return ticks;
  }
  advance(ticks = 1) {
    this.tick += ticks;
  }
  reset() {
    this.tick = 0;
    this.owedMs = 0;
  }
}
