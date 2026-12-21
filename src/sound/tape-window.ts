// Pure, opt-in timing arithmetic. No loader, audio graph, asset list, clock or shop writes.
import type { DeckWindow } from "../shop/deck-cues";

/** Private marker release only, NOT the player stop-row minimum. B16971. */
export const TAPE_RELEASE_FRAMES = 96;

export interface TapeRegion {
  readonly key: DeckWindow["part"];
  readonly offsetFrames: number;
  readonly frames: number;
}

export interface TapeWindow {
  readonly token: string;
  readonly source: DeckWindow["source"];
  readonly part: DeckWindow["part"];
  readonly offset: number;
  readonly start: number;
  readonly naturalEnd: number;
  readonly release: number | null;
  readonly end: number;
  readonly rampFrames: number;
}

const frame = (n: number) => {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError("invalid tape frame");
  return n;
};

/** One 48 kHz voice per capture-local deck token, at native speed. All ends exclusive.
 * Supply the same region list on both paths. Bounds never read the gap or next attack. */
export function tapeWindow(w: DeckWindow, regions: readonly TapeRegion[], bufferFrames: number,
                           rampFrames = TAPE_RELEASE_FRAMES, framesPerTick = 800): TapeWindow | null {
  frame(rampFrames);
  if (!frame(framesPerTick) || !w.token || !w.source.startsWith("thing:")) throw new RangeError("invalid tape event");
  let last = 0;
  if (regions.length !== 3) throw new RangeError("three tape markers required");
  for (const [i, r] of regions.entries()) {
    if (r.key !== ["T1", "T2", "T3"][i] || frame(r.offsetFrames) < last || !frame(r.frames))
      throw new RangeError("invalid tape marker");
    last = frame(r.offsetFrames + r.frames);
  }
  const r = regions.find(x => x.key === w.part);
  if (!r || last > frame(bufferFrames)) throw new RangeError("missing tape frames");
  const start = frame(frame(w.startTick) * framesPerTick);
  const naturalEnd = frame(start + r.frames);
  const stop = w.endTick === null ? naturalEnd : frame(frame(w.endTick) * framesPerTick);
  if (stop <= start) return null; // superseded in this tick: no attack or tail
  const release = stop < naturalEnd ? stop : null;
  const end = release === null ? naturalEnd : Math.min(naturalEnd, frame(release + rampFrames));
  return { token: w.token, source: w.source, part: w.part, offset: r.offsetFrames,
    start, naturalEnd, release, end, rampFrames };
}

/** Unity from sample zero. Only the retiring instance loses gain. An existing
 * source gain multiplies this factor; device scheduling must hold its standing
 * value at release. Like player.end, the ramp is truncated by natural expiry. */
export function tapeGain(w: TapeWindow, n: number): number {
  if (!Number.isSafeInteger(n) || n < w.start || n >= w.end) return 0;
  return w.release === null || n < w.release ? 1 : 1 - (n - w.release) / w.rampFrames;
}

/** Reconcile one complete control tick against voices already started, including
 * outgoing tails. Newly closed windows are never started; missed starts do not
 * resume. Only a matching open voice can be retired. Dispose at capture change.
 * A consumer must also retain unended control tokens for deckWindows carry. */
export function tapeVoices(previous: readonly TapeWindow[], batch: readonly TapeWindow[],
                           now: number): readonly TapeWindow[] {
  frame(now);
  const voices = new Map<string, TapeWindow>();
  for (const v of previous) if (v.start <= now && now < v.end) voices.set(v.token, v);
  for (const v of batch) {
    const old = voices.get(v.token);
    if (v.release === null || v.release > now || !old || old.release !== null ||
        old.source !== v.source || old.start !== v.start || old.part !== v.part ||
        old.offset !== v.offset || old.naturalEnd !== v.naturalEnd) continue;
    if (v.end <= now) voices.delete(v.token);
    else voices.set(v.token, v);
  }
  for (const v of batch) {
    if (v.release === null && v.start === now && !voices.has(v.token)) voices.set(v.token, v);
  }
  return [...voices.values()];
}
