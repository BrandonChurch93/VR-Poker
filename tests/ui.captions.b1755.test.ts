// B1755 (3): The plate's place holds against where the men's hands come while the line is up
// (at least every step of the action a man is in, or begins, while it is up), not against the pose
// of one tick alone. Reads seeds 2 and 1987 on review.hand: 0 hits against men's faces/hands/fans
// and player cards, and 0 moves over 1.0 degree at the eye in a single tick.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { faceBox, menHandsAndFansBoxes, playerCardsBox } from "../src/ui/system";
import { eyesView, overlaps, rectOfBox, rectOfPlacement, viewRect, type Rect } from "../src/ui/placer";

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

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

const overlapPixels = (a: Rect, b: Rect, view: Rect, width = 1280, height = 720): number => {
  const ox = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0));
  const oy = Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  if (ox <= 0 || oy <= 0) return 0;
  const pxX = (ox / (view.x1 - view.x0)) * width;
  const pxY = (oy / (view.y1 - view.y0)) * height;
  return Math.round(pxX * pxY);
};

const runSeed = (seed: number) => {
  const night = startNight({ preset: "review.hand", seed, captions: true, autoplay: true, mode: "capture" });
  const { engine } = night;
  const collisions: string[] = [];
  const jumps: string[] = [];
  const prev = new Map<string, { p: [number, number, number]; tick: number }>();
  let captionSamples = 0;
  let maxDeg = 0;

  for (let i = 0; i < 3600 && !engine.world.game.over; i++) {
    engine.step(1);
    const w = engine.world;
    if (w.ui.captions.length === 0) continue;

    const view = eyesView(w.hands.head, config);
    const bounds = viewRect(view);
    const faces = MEN.map((man) => ({ label: `face:${man}`, rect: rectOfBox(view, faceBox(w, man, config)) }));
    const handsAndFans = menHandsAndFansBoxes(w, config).map((box, idx) => ({
      label: `handOrFan:${idx}`,
      rect: rectOfBox(view, box),
    }));
    const pCards = playerCardsBox(w);
    const cardsRect = pCards ? rectOfBox(view, pCards) : null;

    for (const cap of w.ui.captions) {
      if (!cap.place) continue;
      captionSamples++;
      const plateRect = rectOfPlacement(view, cap.place);
      expect(plateRect).not.toBeNull();
      if (plateRect) {
        for (const f of faces) {
          if (f.rect && overlaps(plateRect, f.rect, 0)) {
            collisions.push(`tick=${w.tick} speaker=${cap.speaker} line=${cap.lineId} hit=${f.label} px=${overlapPixels(plateRect, f.rect, bounds)}`);
          }
        }
        for (const h of handsAndFans) {
          if (h.rect && overlaps(plateRect, h.rect, 0)) {
            collisions.push(`tick=${w.tick} speaker=${cap.speaker} line=${cap.lineId} hit=${h.label} px=${overlapPixels(plateRect, h.rect, bounds)}`);
          }
        }
        if (cardsRect && overlaps(plateRect, cardsRect, 0)) {
          collisions.push(`tick=${w.tick} speaker=${cap.speaker} line=${cap.lineId} hit=playerCards px=${overlapPixels(plateRect, cardsRect, bounds)}`);
        }
      }

      const p0 = prev.get(cap.lineId);
      if (p0 && p0.tick === w.tick - 1) {
        const d = degBetween(view.eye, p0.p, cap.place.p);
        if (d > maxDeg) maxDeg = d;
        if (d > 1.0) jumps.push(`tick=${w.tick} speaker=${cap.speaker} line=${cap.lineId} moveDeg=${d.toFixed(3)}`);
      }
      prev.set(cap.lineId, { p: [...cap.place.p], tick: w.tick });
    }
  }

  return { seed, captionSamples, collisions, jumps, maxDeg: Number(maxDeg.toFixed(4)) };
};

describe("B1755 (3) action-reach caption clearance and no-jump on review.hand seeds 2 and 1987", () => {
  for (const seed of [2, 1987]) {
    it(`seed ${seed}: 0 hits and 0 moves > 1.0 deg/tick`, () => {
      const r = runSeed(seed);
      console.log(`MEASURED B1755(3) review.hand s${seed}:`, {
        captionSamples: r.captionSamples,
        hits: r.collisions.length,
        jumps: r.jumps.length,
        maxDeg: r.maxDeg,
      });
      expect(r.captionSamples).toBeGreaterThan(100);
      expect(r.collisions).toEqual([]);
      expect(r.jumps).toEqual([]);
      expect(r.maxDeg).toBeLessThanOrEqual(1.0);
    });
  }
});
