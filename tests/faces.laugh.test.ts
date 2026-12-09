// WHEN A MAN'S BODY LAUGHS HIS FACE LAUGHS (B534, B538).
// Tests:
//  1. Body laugh without sound: mouth opens in pulses matching poseOf's mouthOpen; eyes squeeze; Vince stays small.
//  2. Ease in and out over >= 0.2 s (0 at since and until, smooth ramp on both ends).
//  3. Laugh sound playing (F1.01 / F1.17 / F1.31): sound's face file owns mouth pulses; eyes squeeze with beat accents.
//  4. Spoken line begins during body laugh (A9.16): spoken line takes over mouth; body laugh keeps cheeks/lids/brows only.
//  5. All shapes stay within [0, faces.checks.maxShapeValue].
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { ManName } from "../src/game/events";
import { faceAt, isMouthShape, laughEnvelope, liveOf, readPerformance, valuesAt } from "../src/faces";
import { SAL_SPEECH_JAW_SCALE } from "../src/faces/face";
import type { Performance } from "../src/faces";
import { SAL } from "../src/scenes/sal/character";
import { VINCE } from "../src/scenes/vince/character";
import { DONNIE } from "../src/scenes/donnie/character";
import { poseOf } from "../src/scenes/sal/puppet/pose";
import { SEAT, worldWith } from "./faces.helpers";

const CHAR = { Sal: SAL, Vince: VINCE, Donnie: DONNIE } as const;
const addSpeaking = (w: ReturnType<typeof worldWith>, man: ManName, lineId: string, startTick: number, endTick: number) => {
  w.talk.speaking.push({ lineId, speaker: man, what: "cue", startTick, endTick, cutTick: null, momentId: null });
};
const loadFace = (id: string): Performance => {
  const p = readPerformance(JSON.parse(readFileSync(`public/faces/${id}.json`, "utf8")));
  if (!p) throw new Error(`missing performance ${id}`);
  return p;
};

describe("body laugh on the face (B534 / B538)", () => {
  const c = config;
  const hz = c.clock.tickHz; // 60
  const since = 600;
  const until = 696; // 1.6 s = 96 ticks

  it("eases in and out smoothly over at least 0.2 s", () => {
    const easeSec = liveOf(c).laughEaseSeconds ?? 0.25;
    expect(easeSec).toBeGreaterThanOrEqual(0.2);
    const easeTicks = easeSec * hz;
    expect(laughEnvelope(since, since, until, easeTicks)).toBe(0);
    expect(laughEnvelope(until, since, until, easeTicks)).toBe(0);
    expect(laughEnvelope(since - 1, since, until, easeTicks)).toBe(0);
    expect(laughEnvelope(until + 1, since, until, easeTicks)).toBe(0);

    // Strictly rising across the first 0.2 s (12 ticks)
    let prev = 0;
    for (let dt = 1; dt <= Math.floor(0.2 * hz); dt++) {
      const e = laughEnvelope(since + dt, since, until, easeTicks);
      expect(e).toBeGreaterThan(prev);
      prev = e;
    }
    expect(laughEnvelope(since + Math.ceil(easeTicks), since, until, easeTicks)).toBeCloseTo(1, 5);

    // Strictly falling across the last 0.2 s (12 ticks)
    prev = 1;
    for (let dt = Math.floor(0.2 * hz); dt >= 1; dt--) {
      const e = laughEnvelope(until - dt, since, until, easeTicks);
      expect(e).toBeLessThanOrEqual(prev);
      prev = e;
    }
  });

  it("pulses mouth opening and eye squeeze with the body clip when a sound row plays (Sal, Vince, Donnie)", () => {
    const peakJaw: Record<ManName, number> = { Sal: 0, Vince: 0, Donnie: 0 };
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      const w = worldWith(1987, man, null);
      addSpeaking(w, man, man === "Sal" ? "D1.r01" : man === "Vince" ? "F1.17" : "F1.31", since, until);
      const s = w.men[man];
      s.action = "laugh";
      s.actionSince = since;
      s.actionUntil = until;
      s.variant = 1;
      // Variant 1 peaks at 0.20 (t+19), dips at 0.35 (t+34), peaks at 0.50 (t+48), dips at 0.65 (t+62), peaks at 0.80 (t+77)
      const sample = (t: number) => {
        const told = poseOf(s, t, w.seed, CHAR[man], c);
        return faceAt({
          man,
          world: w,
          tick: t,
          config: c,
          seat: SEAT,
          stepped: false,
          body: { puff: told.puff, smile: told.smile, brow: told.brow, laugh: { since, until, open: told.mouthOpen } },
        });
      };
      const rest = sample(since);
      const p1 = sample(since + 19);
      const d1 = sample(since + 34);
      const p2 = sample(since + 48);
      const d2 = sample(since + 62);
      const p3 = sample(since + 77);
      const end = sample(until);

      // Mouth opens in pulses: peaks > dips > rest
      // B4383 (1) / B4405 (b): Donnie holds jawOpen 0.60 across the laugh and pulses mouthLowerDown (+0.60).
      const pulseShape = man === "Donnie" ? "mouthLowerDownLeft" : "jawOpen";
      expect(p1.shapes[pulseShape]).toBeGreaterThan(d1.shapes[pulseShape]!);
      expect(p2.shapes[pulseShape]).toBeGreaterThan(d1.shapes[pulseShape]!);
      expect(p2.shapes[pulseShape]).toBeGreaterThan(d2.shapes[pulseShape]!);
      expect(p3.shapes[pulseShape]).toBeGreaterThan(d2.shapes[pulseShape]!);
      expect(rest.shapes.jawOpen).toBeCloseTo(end.shapes.jawOpen!, 5);
      expect(p2.shapes.jawOpen).toBeGreaterThan(rest.shapes.jawOpen! + 0.05);

      // B856 / B871 (3): Sal keeps eye/cheek squeeze at rest so his opening stays in F1's band (0.062–0.104 on all 4 views);
      // Vince and Donnie squeeze eyes/cheeks. Sal and Vince lower their brows the sheet's way (browDown > 0, browUp === 0).
      const eyeSqueezeL = (s: typeof p2.shapes) =>
        (s.eyeBlinkLeft ?? 0) + (s.eyeSquintLeft ?? 0) + (s.cheekSquintLeft ?? 0);
      const eyeSqueezeR = (s: typeof p2.shapes) =>
        (s.eyeBlinkRight ?? 0) + (s.eyeSquintRight ?? 0) + (s.cheekSquintRight ?? 0);
      if (man === "Sal") {
        expect(p2.shapes.eyeSquintLeft ?? 0).toBe(0);
        expect(p2.shapes.eyeSquintRight ?? 0).toBe(0);
        expect(p2.shapes.cheekSquintLeft ?? 0).toBeGreaterThan(rest.shapes.cheekSquintLeft ?? 0);
        expect(p2.shapes.cheekSquintRight ?? 0).toBeGreaterThan(rest.shapes.cheekSquintRight ?? 0);
      } else {
        expect(eyeSqueezeL(p2.shapes)).toBeGreaterThan(eyeSqueezeL(rest.shapes) + 0.2);
        expect(eyeSqueezeR(p2.shapes)).toBeGreaterThan(eyeSqueezeR(rest.shapes) + 0.2);
        expect(p2.shapes.cheekSquintLeft).toBeGreaterThan(rest.shapes.cheekSquintLeft! + 0.15);
      }
      if (man === "Sal" || man === "Vince") {
        // B1340 (3): browDown in the laugh is 0 for Sal and Vince.
        expect(p2.shapes.browDownLeft ?? 0).toBeCloseTo(rest.shapes.browDownLeft ?? 0, 5);
        expect(p2.shapes.browDownRight ?? 0).toBeCloseTo(rest.shapes.browDownRight ?? 0, 5);
        if (man === "Vince") {
          expect(p2.shapes.browOuterUpLeft ?? 0).toBe(0);
          expect(p2.shapes.browOuterUpRight ?? 0).toBe(0);
          // B1771 (2): Vince's laugh takes browInnerUp 0.90.
          expect(p2.shapes.browInnerUp ?? 0).toBeCloseTo(0.90, 2);
        } else {
          // B1438 (4): Sal's laugh lifts brows into F1's band (L +0.086 ± 0.02, R +0.024 ± 0.02).
          expect(p2.shapes.browOuterUpLeft ?? 0).toBeCloseTo(0.52, 2);
          expect(p2.shapes.browOuterUpRight ?? 0).toBeCloseTo(0.11, 2);
          expect(p2.shapes.browInnerUp ?? 0).toBeCloseTo(0.12, 2);
        }
      }
      expect(end.shapes.eyeSquintLeft).toBeCloseTo(rest.shapes.eyeSquintLeft!, 5);
      expect(end.shapes.cheekSquintLeft).toBeCloseTo(rest.shapes.cheekSquintLeft!, 5);

      // Every shape stays within [0, maxShapeValue]
      for (const f of [rest, p1, d1, p2, d2, p3, end]) {
        for (const v of Object.values(f.shapes)) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(c.faces.checks.maxShapeValue);
        }
      }
      peakJaw[man] = p2.shapes.jawOpen!;
    }
    // B1493 (4) / B2266 (1) / B3163 (3): Donnie's laugh jaw stays largest; Sal's lowered to 0.24 (m125 J24).
    expect(peakJaw.Sal).toBeLessThan(peakJaw.Donnie);
    expect(peakJaw.Sal).toBeGreaterThanOrEqual(0.18);
    expect(peakJaw.Vince).toBeLessThan(peakJaw.Donnie);
    expect(peakJaw.Vince).toBeGreaterThanOrEqual(0.17);
  });

  it("follows the laugh sound's face file when a laugh sound plays (F1.01, F1.17, F1.31)", () => {
    const cases: Array<[ManName, string]> = [
      ["Sal", "F1.01"],
      ["Vince", "F1.17"],
      ["Donnie", "F1.31"],
    ];
    for (const [man, id] of cases) {
      const perf = loadFace(id);
      const firstBeat = perf.accents.find((a) => a.kind === "beat");
      if (!firstBeat) throw new Error(`missing beat accent in ${id}`);
      const beatFrame = firstBeat.frame;
      const lineSince = since + 15;
      const w = worldWith(1987, man, perf, lineSince);
      addSpeaking(w, man, id, lineSince, until + 30);
      w.men[man].action = "laugh";
      w.men[man].actionSince = since;
      w.men[man].actionUntil = until + 30;
      w.men[man].variant = 1;

      const tBeat = lineSince + beatFrame;
      const tQuiet = lineSince + 2;
      const beatFace = faceAt({
        man,
        world: w,
        tick: tBeat,
        config: c,
        performance: perf,
        seat: SEAT,
        stepped: false,
        body: { smile: 1, laugh: { since, until: until + 30, open: 0.9 } },
      });
      const quietFace = faceAt({
        man,
        world: w,
        tick: tQuiet,
        config: c,
        performance: perf,
        seat: SEAT,
        stepped: false,
        body: { smile: 1, laugh: { since, until: until + 30, open: 0.9 } },
      });
      // Sound's face file owns the mouth (Sal & Donnie spoken jawOpen scaled by 0.62 per B2443 (1) / B2152 (4)).
      expect(beatFace.layers.mouth).toBe("line");
      const fileVals = valuesAt(perf, beatFrame);
      const jawScale = man === "Sal" ? SAL_SPEECH_JAW_SCALE : man === "Donnie" ? 0.62 : 1;
      expect(beatFace.shapes.jawOpen).toBeCloseTo((fileVals.jawOpen ?? 0) * jawScale, 4);
      // B1580 (1): Sal lifts lower lids (eyeSquintLeft 0.425, eyeSquintRight 0.350) at laugh beats; Vince & Donnie squeeze on beats.
      if (man === "Sal") {
        expect(beatFace.shapes.eyeSquintLeft ?? 0).toBeGreaterThanOrEqual(0.35);
        expect(beatFace.shapes.eyeSquintRight ?? 0).toBeGreaterThanOrEqual(0.28);
        expect(beatFace.shapes.cheekSquintLeft ?? 0).toBeGreaterThan(fileVals.cheekSquintLeft ?? 0);
        // B1340 (3): browDown in the laugh is 0 for Sal; B1438 (4): Sal's laugh lifts browOuterUpLeft/browInnerUp over rest.
        expect(beatFace.shapes.browDownLeft ?? 0).toBeCloseTo(fileVals.browDownLeft ?? 0, 4);
        expect(beatFace.shapes.browOuterUpLeft ?? 0).toBeGreaterThan(fileVals.browOuterUpLeft ?? 0);
        expect(beatFace.shapes.browInnerUp ?? 0).toBeGreaterThan(fileVals.browInnerUp ?? 0);
      } else {
        expect(beatFace.shapes.cheekSquintLeft).toBeGreaterThan(quietFace.shapes.cheekSquintLeft!);
        if (beatFace.layers.lids !== "line-look" && man !== "Donnie") {
          expect(beatFace.shapes.eyeSquintLeft).toBeGreaterThan(quietFace.shapes.eyeSquintLeft!);
        }
        if (man === "Vince") {
          expect(beatFace.shapes.browDownLeft ?? 0).toBeCloseTo(fileVals.browDownLeft ?? 0, 4);
          expect(beatFace.shapes.browOuterUpLeft ?? 0).toBeCloseTo(fileVals.browOuterUpLeft ?? 0, 4);
          // B1771 (2): Vince's laugh lifts browInnerUp (0.90 hold) over the file's baseline.
          expect(beatFace.shapes.browInnerUp ?? 0).toBeGreaterThan(fileVals.browInnerUp ?? 0);
        }
      }
    }
  });

  it("gives the mouth over to a spoken line when one begins during a body laugh (A9.16)", () => {
    const perf = loadFace("A9.16"); // Vince: "Two pair. Is that good?" (0 beats)
    const lineSince = since + 20;
    const tTalk = lineSince + 30;
    const w = worldWith(1987, "Vince", perf, lineSince);
    addSpeaking(w, "Vince", "A9.16", lineSince, until + 60);
    w.men.Vince.action = "laugh";
    w.men.Vince.actionSince = since;
    w.men.Vince.actionUntil = until;
    w.men.Vince.variant = 1;

    const withLaugh = faceAt({
      man: "Vince",
      world: w,
      tick: tTalk,
      config: c,
      performance: perf,
      seat: SEAT,
      stepped: false,
      body: { smile: 1, laugh: { since, until, open: 0.9 } },
    });
    const withoutLaugh = faceAt({
      man: "Vince",
      world: w,
      tick: tTalk,
      config: c,
      performance: perf,
      seat: SEAT,
      stepped: false,
      body: {},
    });

    expect(withLaugh.layers.mouth).toBe("line");
    // Every mouth shape matches the spoken line identically (laugh does NOT contaminate lips or jaw)
    for (const name of Object.keys(withLaugh.shapes)) {
      if (isMouthShape(name, "Vince", c)) {
        expect(withLaugh.shapes[name]).toBeCloseTo(withoutLaugh.shapes[name]!, 5);
      }
    }
    // Non-mouth laugh shapes (cheeks, lids, brows) still lift during the body laugh
    expect(withLaugh.shapes.eyeBlinkLeft! + withLaugh.shapes.eyeSquintLeft!).toBeGreaterThan(
      withoutLaugh.shapes.eyeBlinkLeft! + withoutLaugh.shapes.eyeSquintLeft! + 0.15,
    );
    expect(withLaugh.shapes.cheekSquintLeft).toBeGreaterThan(withoutLaugh.shapes.cheekSquintLeft! + 0.15);
  });

  it("starts no blink inside a laugh's first 0.4 s for any man (B551)", () => {
    const noBlinkTicks = Math.round(0.4 * c.clock.tickHz);
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      // Find a real scheduled blink tick for this man on seed 1987
      const wBase = worldWith(1987, man, null, 0);
      let blinkStart = -1;
      for (let t = 60; t < 2000; t++) {
        const bPrev = faceAt({ man, world: wBase, tick: t - 1, config: c, seat: SEAT, stepped: false }).blink;
        const bNow = faceAt({ man, world: wBase, tick: t, config: c, seat: SEAT, stepped: false }).blink;
        if (bPrev === 0 && bNow > 0) {
          blinkStart = t;
          break;
        }
      }
      expect(blinkStart).toBeGreaterThan(0);

      // Place a laugh starting 10 ticks before that blink (inside the first 0.4 s = 24 ticks)
      const laughSince = blinkStart - 10;
      const laughUntil = laughSince + 96;
      const wLaugh = worldWith(1987, man, null, 0);
      wLaugh.men[man].action = "laugh";
      wLaugh.men[man].actionSince = laughSince;
      wLaugh.men[man].actionUntil = laughUntil;

      for (let t = blinkStart; t < blinkStart + 9; t++) {
        const f = faceAt({
          man,
          world: wLaugh,
          tick: t,
          config: c,
          seat: SEAT,
          stepped: false,
          body: { laugh: { since: laughSince, until: laughUntil, open: 0.5 } },
        });
        expect(f.blink).toBe(0);
      }

      // A laugh starting > 0.4 s before that same blink lets the blink through normally
      const earlySince = blinkStart - noBlinkTicks - 2;
      const wEarly = worldWith(1987, man, null, 0);
      wEarly.men[man].action = "laugh";
      wEarly.men[man].actionSince = earlySince;
      wEarly.men[man].actionUntil = earlySince + 120;
      const peakAfter = Math.max(
        ...Array.from({ length: 9 }, (_, i) =>
          faceAt({
            man,
            world: wEarly,
            tick: blinkStart + i,
            config: c,
            seat: SEAT,
            stepped: false,
            body: { laugh: { since: earlySince, until: earlySince + 120, open: 0.5 } },
          }).blink,
        ),
      );
      expect(peakAfter).toBeGreaterThan(0.5);
    }
  });

  it("opens Vince's mouth visibly on his body laugh pulse when his laugh sound plays (B551 / B582 / B3234 (1))", () => {
    const w = worldWith(1987, "Vince", null, 0);
    addSpeaking(w, "Vince", "F1.17", since, until);
    w.men.Vince.action = "laugh";
    w.men.Vince.actionSince = since;
    w.men.Vince.actionUntil = until;
    const f = faceAt({
      man: "Vince",
      world: w,
      tick: since + 24,
      config: c,
      seat: SEAT,
      stepped: false,
      body: { laugh: { since, until, open: 0.18 } },
    });
    // B3234 (1) / m141: Vince peak jawOpen lowered 0.50 -> 0.28 (V1 working laugh); at body open=0.18 pulse gives 0.2117.
    expect(f.shapes.jawOpen).toBeGreaterThanOrEqual(0.18);
    expect(f.shapes.jawOpen).toBeLessThanOrEqual(0.32);
  });

  it("B582 (2): without a spoken sound row, body laugh shows pleased smile with mouth shut and small shake; with a sound row, laugh face starts and ends with the sound row", () => {
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      const wSilent = worldWith(1987, man, null, 0);
      wSilent.men[man].action = "laugh";
      wSilent.men[man].actionSince = since;
      wSilent.men[man].actionUntil = until;
      const silentFace = faceAt({
        man,
        world: wSilent,
        tick: since + 28,
        config: c,
        seat: SEAT,
        stepped: false,
        body: { laugh: { since, until, open: 0.9 } },
      });
      expect(silentFace.shapes.jawOpen ?? 0).toBe(0);
      expect(silentFace.shapes.mouthSmileLeft ?? 0).toBeGreaterThan(0.3);
      expect(Math.abs(silentFace.head.yaw)).toBeGreaterThan(0.005);

      // Sound row shorter than body laugh: open-mouth laugh ends at soundEnd even while body laugh continues.
      const wSound = worldWith(1987, man, null, 0);
      const soundStart = since + 10;
      const soundEnd = since + 50;
      addSpeaking(wSound, man, man === "Sal" ? "D1.r01" : man === "Vince" ? "F1.17" : "F1.31", soundStart, soundEnd);
      const during = faceAt({
        man,
        world: wSound,
        tick: soundStart + 20,
        config: c,
        seat: SEAT,
        stepped: false,
        body: { laugh: { since, until: since + 120, open: 0.5 } },
      });
      const afterSound = faceAt({
        man,
        world: wSound,
        tick: soundEnd + 10,
        config: c,
        seat: SEAT,
        stepped: false,
        body: { laugh: { since, until: since + 120, open: 0.5 } },
      });
      // B3163 (3) (m125 J24): Sal at open=0.5 reaches 0.12 (was 0.225 at 0.45); threshold 0.15 -> 0.10.
      expect(during.shapes.jawOpen ?? 0).toBeGreaterThan(0.10);
      expect(afterSound.shapes.jawOpen ?? 0).toBe(0);
    }
  });
});
