// SOUND-DRIVEN LAUGH ENVELOPE FOR WORDLESS ROWS (B613, B622).
// Reads `bursts` ([start, end][] in seconds) and `level30` (30 Hz RMS dB array)
// shipped beside wordless voice files (`public/audio/{opus,mp3}/voice/<id>.json`).
// Pure, deterministic, no I/O.

export interface LaughSound {
  seconds: number;
  bursts: readonly (readonly [number, number])[];
  level30: readonly number[];
}

export interface LaughSoundSample {
  /** Mouth opening drive in [0, 1]: opens within 0.1 s of burst start, eases shut in silences. */
  jaw: number;
  /** Eye squint & cheek lift hold in [0, 1]: holds through silences < 0.5 s, eases in silences >= 0.5 s, eases to 0 in 0.4–0.8 s after last sound. */
  hold: number;
  /** Body / head shake drive in [-1, 1]: active during bursts, 0 in silences. */
  shake: number;
  /** Normalized sound level at this moment in [0, 1] (from level30). */
  level: number;
  /** Raw dB level at this moment (from level30). */
  db: number;
}

const clamp = (x: number, lo: number, hi: number): number => (x < lo ? lo : x > hi ? hi : x);
const smoothstep = (t: number): number => {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
};

/** Duration (seconds) over which the face eases back to rest after the row's last sound (B613 bar: 0.4 to 0.8 s). */
export const LAUGH_TAIL_EASE_SECONDS = 0.55;
/** Silence threshold (seconds) below which eye squint and lifted cheeks hold without easing (B613 bar: 0.5 s). */
export const LAUGH_HOLD_SILENCE_SECONDS = 0.5;
/** Mouth attack time from burst start (seconds; B613 bar: <= 0.1 s). */
const JAW_ATTACK_SEC = 0.035;
/** Mouth release time after burst end (seconds; eases smoothly toward shut in silences). */
const JAW_RELEASE_SEC = 0.035;

/** Parses `{ seconds, bursts, level30 }` from a sound record JSON, or returns null if absent/invalid. */
export const readLaughSound = (json: unknown): LaughSound | null => {
  if (!json || typeof json !== "object") return null;
  const o = json as Record<string, unknown>;
  if (!Array.isArray(o.bursts) || !Array.isArray(o.level30) || o.bursts.length === 0 || o.level30.length === 0) return null;
  const bursts: [number, number][] = [];
  for (const b of o.bursts) {
    if (!Array.isArray(b) || b.length < 2 || typeof b[0] !== "number" || typeof b[1] !== "number") return null;
    bursts.push([b[0], b[1]]);
  }
  const level30: number[] = [];
  for (const v of o.level30) {
    if (typeof v !== "number" || !Number.isFinite(v)) return null;
    level30.push(v);
  }
  const seconds = typeof o.seconds === "number" && o.seconds > 0 ? o.seconds : level30.length / 30;
  return { seconds, bursts, level30 };
};

/** Samples raw dB and normalized [0, 1] level from `level30` at time `tSec`. */
export const levelAt = (sound: LaughSound, tSec: number): { db: number; norm: number } => {
  const arr = sound.level30;
  if (arr.length === 0) return { db: -100, norm: 0 };
  let peakDb = -100;
  for (let i = 0; i < arr.length; i++) if (arr[i] > peakDb) peakDb = arr[i];
  const idx = clamp(tSec * 30, 0, arr.length - 1);
  const i0 = Math.floor(idx);
  const i1 = Math.min(arr.length - 1, i0 + 1);
  const f = idx - i0;
  const db = arr[i0] * (1 - f) + arr[i1] * f;
  const floorDb = peakDb - 28;
  const norm = peakDb <= -95 ? 0 : clamp((db - floorDb) / 28, 0, 1);
  return { db, norm };
};

/** Evaluates jaw, cheek/eye hold, and body shake at `tSec` seconds from the row's start. */
export const laughSoundAt = (sound: LaughSound, tSec: number): LaughSoundSample => {
  const { db, norm } = levelAt(sound, tSec);
  const bursts = sound.bursts;
  if (bursts.length === 0 || tSec < 0) return { jaw: 0, hold: 0, shake: 0, level: norm, db };

  const firstStart = bursts[0][0];
  const lastEnd = bursts[bursts.length - 1][1];

  // 1. Jaw pulse: follows bursts & level30 directly.
  let jaw = 0;
  let activeBurstIndex = -1;
  for (let i = 0; i < bursts.length; i++) {
    const [b0, b1] = bursts[i];
    if (tSec >= b0 && tSec <= b1 + JAW_RELEASE_SEC) {
      const attack = smoothstep((tSec - b0) / JAW_ATTACK_SEC);
      // Smooth 0.05 s release centered on burst end (b1 - 0.025 to b1 + 0.025) so the mouth eases toward shut right as silence starts.
      const release = 1 - smoothstep((tSec - (b1 - 0.025)) / 0.05);
      const raw = tSec <= b1 ? 0.55 + 0.45 * norm : 0.55 + 0.45 * levelAt(sound, b1).norm;
      jaw = Math.max(jaw, attack * release * raw);
      if (tSec <= b1) activeBurstIndex = i;
    }
  }

  // 2. Eye squeeze & lifted cheeks hold:
  //    - ramps in with first burst (0.08 s)
  //    - holds at 1 through bursts and silences < 0.5 s
  //    - eases down during silences >= 0.5 s
  //    - eases smoothly to 0 over LAUGH_TAIL_EASE_SECONDS (0.55 s) after the row's last sound
  let hold = 0;
  if (tSec < firstStart) {
    hold = 0;
  } else if (tSec <= lastEnd) {
    const intro = smoothstep((tSec - firstStart) / 0.08);
    if (activeBurstIndex >= 0) {
      hold = intro;
    } else {
      // Between two bursts: find the surrounding silence [s0, s1].
      let s0 = firstStart;
      let s1 = lastEnd;
      for (let i = 0; i < bursts.length - 1; i++) {
        if (tSec > bursts[i][1] && tSec < bursts[i + 1][0]) {
          s0 = bursts[i][1];
          s1 = bursts[i + 1][0];
          break;
        }
      }
      const silDur = s1 - s0;
      if (silDur < LAUGH_HOLD_SILENCE_SECONDS) {
        hold = intro;
      } else {
        // Ease down after 0.12 s into the long silence, ease back up over the last 0.08 s before next burst.
        const down = smoothstep((tSec - (s0 + 0.12)) / 0.25);
        const up = smoothstep((tSec - (s1 - 0.08)) / 0.08);
        const dip = 1 - 0.7 * down * (1 - up);
        hold = intro * dip;
      }
    }
  } else {
    // Tail ease after last sound: smooth return to 0 in LAUGH_TAIL_EASE_SECONDS (0.55 s).
    const tail = 1 - smoothstep((tSec - lastEnd) / LAUGH_TAIL_EASE_SECONDS);
    hold = tail;
  }

  // 3. Body shake: oscillates only during bursts, weighted by sound level.
  const shake = activeBurstIndex >= 0 ? Math.sin(tSec * 2 * Math.PI * 5.2) * (0.45 + 0.55 * norm) * jaw : 0;

  return { jaw: clamp(jaw, 0, 1), hold: clamp(hold, 0, 1), shake: clamp(shake, -1, 1), level: norm, db };
};
