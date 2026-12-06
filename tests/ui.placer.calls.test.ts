import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { placeCaptionCalls, resetPlaceCaptionCalls } from "../src/ui/placer";

describe("B447: caption placer call count and determinism", () => {
  it("runs placeCaption only when a caption comes up or its place becomes invalid, not every tick", () => {
    resetPlaceCaptionCalls();
    const { engine } = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    let firstLineId: string | null = null;
    let lineTicks = 0;
    let callsBefore = 0;
    let callsAfter = 0;

    for (let i = 0; i < 1200; i++) {
      engine.step();
      const cap = engine.world.ui.captions[0];
      if (!firstLineId && cap) {
        firstLineId = cap.lineId;
        callsBefore = placeCaptionCalls() - 1; // include the initial placement call
        lineTicks = 1;
      } else if (firstLineId && cap && cap.lineId === firstLineId) {
        lineTicks++;
        callsAfter = placeCaptionCalls();
      } else if (firstLineId && (!cap || cap.lineId !== firstLineId)) {
        break;
      }
    }

    expect(firstLineId).not.toBeNull();
    expect(lineTicks).toBeGreaterThan(40);
    const callsForOneCaption = callsAfter - callsBefore;
    // A caption that hangs for > 40 ticks must not re-run placeCaption every tick (only on arrival / invalidation).
    expect(callsForOneCaption).toBeGreaterThanOrEqual(1);
    expect(callsForOneCaption).toBeLessThanOrEqual(3);
  });

  it("keeps caption placement bit-exact for the same seed and tick", () => {
    const run = () => {
      const { engine } = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
      const snaps: unknown[] = [];
      for (let i = 0; i < 600; i++) {
        engine.step();
        if (i % 60 === 0) snaps.push(structuredClone(engine.world.ui.captions));
      }
      return snaps;
    };
    expect(run()).toEqual(run());
  });
});
