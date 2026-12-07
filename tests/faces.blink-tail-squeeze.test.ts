// B2766 (3) (Dec 7, 2026): The blink's tail (0 < blink < 1) does not stack on the cheek/eye squeeze
// (at D2.10 frame 35, blink=0.40 stacked on cheekSquint=1 + eyeSquint=0.39/0.32 gave eyeBlink 0.40/0.43;
// with non-stacking blink tail, eyeBlink stays <= 0.22 on both eyes).
// Full blinks (blink === 1) still close completely, and non-squint half-blinks stay unchanged.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { HEAD_NUMBERS_STATED, faceAt } from "../src/faces";
import { applyLidRule } from "../src/faces/lids";
import { SEAT, worldWith } from "./faces.helpers";

describe("B2766 (3): blink tail does not stack on eye/cheek squeeze", () => {
  it("D2.10 frame 35 squeeze (blink=0.40, cheekSquint=1.0, eyeSquint=0.39/0.32): eyeBlinkL/R <= 0.22 (does not stack)", () => {
    const shapes: Record<string, number> = {
      eyeBlinkLeft: 0,
      eyeBlinkRight: 0,
      eyeSquintLeft: 0.3867,
      eyeSquintRight: 0.3185,
      cheekSquintLeft: 1.0,
      cheekSquintRight: 1.0,
      eyeLookDownLeft: 0,
      eyeLookDownRight: 0,
      eyeWideLeft: 0,
      eyeWideRight: 0,
    };
    applyLidRule(shapes, {
      man: "Sal",
      blink: 0.4,
      pitchLid: 0,
      blinkShutAt: HEAD_NUMBERS_STATED.blinkShutAt,
      hasLine: true,
    });
    console.log(
      `MEASURED B2766 (3) D2.10 f35 applyLidRule: eyeBlinkL=${shapes.eyeBlinkLeft.toFixed(4)} eyeBlinkR=${shapes.eyeBlinkRight.toFixed(4)}`,
    );
    expect(shapes.eyeBlinkLeft, "eyeBlinkLeft must not stack above 0.22 on squeeze").toBeLessThanOrEqual(0.225);
    expect(shapes.eyeBlinkRight, "eyeBlinkRight must not stack above 0.22 on squeeze").toBeLessThanOrEqual(0.225);
  });

  it("end-to-end faceAt on Sal laugh during a blink tail (0.35 <= blink <= 0.45): eyeBlink yields under cheekSquint", () => {
    // Scan ticks of a Sal laugh world to find a real blink-tail tick (0.35 <= blink <= 0.45)
    let found = false;
    for (let t = 100; t < 800; t++) {
      const world = worldWith(1988, "Sal", null, 100);
      world.talk.speaking.push({
        speaker: "Sal",
        lineId: "F1.03",
        startTick: 50,
        endTick: 900,
        cutTick: null,
        what: "sound",
        momentId: null,
      });
      const face = faceAt({
        man: "Sal",
        tick: t,
        world,
        config,
        seat: SEAT,
        stepped: false,
        laughSound: { seconds: 15, bursts: [[0.1, 14.5]], level30: new Array(450).fill(-8) },
      });
      if (face.blink >= 0.35 && face.blink <= 0.45) {
        found = true;
        console.log(
          `MEASURED B2766 (3) faceAt t=${t}: blink=${face.blink.toFixed(3)} eyeBlinkL=${(face.shapes.eyeBlinkLeft ?? 0).toFixed(4)} eyeBlinkR=${(face.shapes.eyeBlinkRight ?? 0).toFixed(4)} csL=${(face.shapes.cheekSquintLeft ?? 0).toFixed(3)}`,
        );
        expect(face.shapes.eyeBlinkLeft ?? 0).toBeLessThan(face.blink * 0.85);
        expect(face.shapes.eyeBlinkRight ?? 0).toBeLessThan(face.blink * 0.85);
        break;
      }
    }
    expect(found, "found a blink-tail tick during Sal laugh").toBe(true);
  });

  it("full blink (blink=1) still closes to shut even under full squeeze, and non-squint half-blink is unchanged", () => {
    const shut = { left: 1.0, right: 1.0 };
    const fullSqueezed: Record<string, number> = {
      eyeBlinkLeft: 0,
      eyeBlinkRight: 0,
      eyeSquintLeft: 0.4,
      eyeSquintRight: 0.4,
      cheekSquintLeft: 1.0,
      cheekSquintRight: 1.0,
    };
    applyLidRule(fullSqueezed, { man: "Sal", blink: 1.0, pitchLid: 0, blinkShutAt: shut });
    expect(fullSqueezed.eyeBlinkLeft).toBeCloseTo(1.0, 5);
    expect(fullSqueezed.eyeBlinkRight).toBeCloseTo(1.0, 5);

    const plainHalf: Record<string, number> = {
      eyeBlinkLeft: 0,
      eyeBlinkRight: 0,
      eyeSquintLeft: 0,
      eyeSquintRight: 0,
      cheekSquintLeft: 0,
      cheekSquintRight: 0,
    };
    applyLidRule(plainHalf, { man: "Sal", blink: 0.5, pitchLid: 0, blinkShutAt: shut });
    expect(plainHalf.eyeBlinkLeft).toBeCloseTo(0.5, 5);
    expect(plainHalf.eyeBlinkRight).toBeCloseTo(0.53, 5);
  });
});
