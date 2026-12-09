// WORDLESS LAUGH SOUND-DRIVEN FACE (B613, B622).
// Verifies every bar of B613 (b):
//  1. Silence share (>= 0.15 s) with jawOpen > 1/3 peak < 10%, and burst share with jawOpen < 1/3 peak < 10%.
//  2. Mouth opens within 0.1 s of burst start and eases toward shut in silences.
//  3. Eyes' squeeze and lifted cheeks hold through silences < 0.5 s and ease in silences >= 0.5 s.
//  4. Head/body shake goes with bursts and stops in silences.
//  5. From the row's last sound, the face eases back to rest in 0.4 to 0.8 s and does not snap.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt, LAUGH_TAIL_EASE_SECONDS, laughSoundAt, type LaughSound } from "../src/faces";
import { SEAT, worldWith } from "./faces.helpers";

// Representative burst + 30 Hz level patterns matching F1.33 (long run + short gap), F1.32 (4 bursts), F1.03 (10 bursts), and a >= 0.5 s silence.
const makeLevel30 = (seconds: number, bursts: readonly [number, number][]): number[] => {
  const n = Math.round(seconds * 30);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / 30;
    const inside = bursts.some(([a, b]) => t >= a && t <= b);
    out.push(inside ? -12 - 4 * Math.sin(t * 7) : -65);
  }
  return out;
};

const F1_33_LIKE: LaughSound = {
  seconds: 7.93,
  bursts: [
    [0.24, 7.56],
    [7.74, 7.8],
  ],
  level30: makeLevel30(7.93, [
    [0.24, 7.56],
    [7.74, 7.8],
  ]),
};

const F1_03_LIKE: LaughSound = {
  seconds: 8.89,
  bursts: [
    [0.09, 1.19],
    [1.37, 1.53],
    [1.73, 1.87],
    [2.06, 3.46],
    [3.95, 5.42],
    [5.67, 6.69],
    [6.85, 7.43],
    [7.61, 7.71],
    [7.91, 8.09],
    [8.24, 8.7],
  ],
  level30: makeLevel30(8.89, [
    [0.09, 1.19],
    [1.37, 1.53],
    [1.73, 1.87],
    [2.06, 3.46],
    [3.95, 5.42],
    [5.67, 6.69],
    [6.85, 7.43],
    [7.61, 7.71],
    [7.91, 8.09],
    [8.24, 8.7],
  ]),
};

const LONG_GAP: LaughSound = {
  seconds: 4.0,
  bursts: [
    [0.2, 1.0],
    [1.3, 2.0], // 0.30 s silence (< 0.5 s): hold stays up
    [2.8, 3.4], // 0.80 s silence (>= 0.5 s): hold eases down
  ],
  level30: makeLevel30(4.0, [
    [0.2, 1.0],
    [1.3, 2.0],
    [2.8, 3.4],
  ]),
};

describe("B613: wordless laugh face follows bursts and level30", () => {
  const c = config;
  const hz = c.clock.tickHz; // 60

  it("keeps silence jaw-open share and burst jaw-shut share each under 10% on F1.33 and F1.03 shapes", () => {
    for (const [man, sound] of [
      ["Donnie", F1_33_LIKE],
      ["Sal", F1_03_LIKE],
    ] as const) {
      const startTick = 600;
      const endTick = startTick + Math.round(sound.seconds * hz);
      const w = worldWith(1987, man, null, startTick);
      w.talk.speaking.push({ lineId: man === "Donnie" ? "F1.33" : "F1.03", speaker: man, what: "cue", startTick, endTick, cutTick: null, momentId: null });
      w.men[man].action = "laugh";
      w.men[man].actionSince = startTick;
      w.men[man].actionUntil = endTick;

      const silences: [number, number][] = [];
      let prev = 0;
      for (const [b0, b1] of sound.bursts) {
        if (b0 - prev >= 0.15) silences.push([prev, b0]);
        prev = b1;
      }
      if (sound.seconds - prev >= 0.15) silences.push([prev, sound.seconds]);

      const rows: { t: number; jaw: number; inBurst: boolean; inSil: boolean }[] = [];
      let peakJaw = 0;
      for (let i = 0; i < sound.level30.length; i++) {
        const t = i / 30;
        const tick = startTick + Math.round(t * hz);
        const f = faceAt({
          man,
          world: w,
          tick,
          config: c,
          laughSound: sound,
          seat: SEAT,
          stepped: false,
          body: { laugh: { since: startTick, until: endTick, open: 0.5 } },
        });
        const jaw = f.shapes.jawOpen ?? 0;
        if (jaw > peakJaw) peakJaw = jaw;
        rows.push({
          t,
          jaw,
          inBurst: sound.bursts.some(([a, b]) => t >= a && t <= b),
          inSil: silences.some(([a, b]) => t >= a && t <= b),
        });
      }

      const thr = peakJaw / 3;
      const silRows = rows.filter((r) => r.inSil);
      const burstRows = rows.filter((r) => r.inBurst);
      const silOver = silRows.filter((r) => r.jaw > thr).length / silRows.length;
      const burstUnder = burstRows.filter((r) => r.jaw < thr).length / burstRows.length;

      // B3163 (3) (m125 J24): Sal laugh peak jawOpen lowered 0.45 -> 0.24 (bar 0.25 -> 0.20).
      expect(peakJaw).toBeGreaterThan(0.20);
      expect(silOver).toBeLessThan(0.1);
      expect(burstUnder).toBeLessThan(0.1);
    }
  });

  it("opens mouth within 0.1 s of burst start, holds eyes/cheeks through silences < 0.5 s, eases in silences >= 0.5 s, shakes only in bursts, and eases to rest in 0.4–0.8 s after last sound", () => {
    // 1. Mouth opens within 0.1 s of burst start (burst starts at 0.2 s)
    expect(laughSoundAt(LONG_GAP, 0.25).jaw).toBeGreaterThan(0.5);
    expect(laughSoundAt(LONG_GAP, 0.05).jaw).toBe(0);

    // 2. Short silence (1.0 -> 1.3 s = 0.30 s < 0.5 s): eyes/cheeks hold stays 1.0; mouth eases shut
    const shortMid = laughSoundAt(LONG_GAP, 1.15);
    expect(shortMid.hold).toBeCloseTo(1.0, 5);
    expect(shortMid.jaw).toBe(0);
    expect(shortMid.shake).toBe(0);

    // 3. Long silence (2.0 -> 2.8 s = 0.80 s >= 0.5 s): eyes/cheeks ease down below 0.5
    const longMid = laughSoundAt(LONG_GAP, 2.45);
    expect(longMid.hold).toBeLessThan(0.5);
    expect(longMid.jaw).toBe(0);
    expect(longMid.shake).toBe(0);

    // 4. Shake is active during bursts
    let peakShake = 0;
    for (let t = 0.25; t <= 0.95; t += 0.02) peakShake = Math.max(peakShake, Math.abs(laughSoundAt(LONG_GAP, t).shake));
    expect(peakShake).toBeGreaterThan(0.3);

    // 5. Tail ease after last sound (3.4 s) takes 0.4 to 0.8 s and does not snap
    expect(LAUGH_TAIL_EASE_SECONDS).toBeGreaterThanOrEqual(0.4);
    expect(LAUGH_TAIL_EASE_SECONDS).toBeLessThanOrEqual(0.8);
    const tailStart = laughSoundAt(LONG_GAP, 3.4).hold;
    const tailMid = laughSoundAt(LONG_GAP, 3.4 + LAUGH_TAIL_EASE_SECONDS * 0.5).hold;
    const tailEnd = laughSoundAt(LONG_GAP, 3.4 + LAUGH_TAIL_EASE_SECONDS).hold;
    expect(tailStart).toBeCloseTo(1, 5);
    expect(tailMid).toBeGreaterThan(0.35);
    expect(tailMid).toBeLessThan(0.65);
    expect(tailEnd).toBe(0);
  });
});
