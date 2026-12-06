// B405 item 4: A caption plate that is up keeps its place unless a box comes into it;
// when it moves, it slides smoothly and never jumps (> 1 degree at the eye in one tick).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { startNight } from "../src/capture/worldtake";
import { eyesView } from "../src/ui/placer";

const degBetween = (
  eye: readonly [number, number, number],
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): number => {
  const ax = a[0] - eye[0], ay = a[1] - eye[1], az = a[2] - eye[2];
  const bx = b[0] - eye[0], by = b[1] - eye[1], bz = b[2] - eye[2];
  const la = Math.hypot(ax, ay, az), lb = Math.hypot(bx, by, bz);
  if (la < 1e-6 || lb < 1e-6) return 0;
  const dot = Math.max(-1, Math.min(1, (ax * bx + ay * by + az * bz) / (la * lb)));
  return (Math.acos(dot) * 180) / Math.PI;
};

describe("caption plate slide without jumping (B405 item 4)", () => {
  it("never moves more than 1 degree at the eye in a single tick across a scripted night", () => {
    const night = startNight({ preset: "review.hand", seed: 2, captions: true, autoplay: true, mode: "capture" });
    const { engine } = night;
    const prev = new Map<string, { p: [number, number, number]; tick: number }>();
    const jumps: string[] = [];
    let maxDeg = 0;

    for (let i = 0; i < 3600 && !engine.world.game.over; i++) {
      engine.step(1);
      const w = engine.world;
      const eye = eyesView(w.hands.head, config).eye;
      for (const cap of w.ui.captions) {
        if (!cap.place) continue;
        const p0 = prev.get(cap.lineId);
        if (p0 && p0.tick === w.tick - 1) {
          const d = degBetween(eye, p0.p, cap.place.p);
          if (d > maxDeg) maxDeg = d;
          if (d > 1.0) jumps.push(`tick=${w.tick} speaker=${cap.speaker} line=${cap.lineId} moveDeg=${d.toFixed(3)}`);
        }
        prev.set(cap.lineId, { p: [...cap.place.p], tick: w.tick });
      }
    }

    expect(maxDeg).toBeLessThanOrEqual(1.0);
    expect(jumps).toEqual([]);
  });
});
