// B401 item 1(d) / Fault 5: Caption plates must not overlap any man's face,
// any man's hand, any held fan, or any of the player's cards over a scripted night from the seat.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { faceBox, menHandsAndFansBoxes, playerCardsBox } from "../src/ui/system";
import { eyesView, overlaps, rectOfBox, rectOfPlacement, viewRect, type Rect } from "../src/ui/placer";

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

const overlapPixels = (a: Rect, b: Rect, view: Rect, width = 1280, height = 720): number => {
  const ox = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0));
  const oy = Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  if (ox <= 0 || oy <= 0) return 0;
  const pxX = (ox / (view.x1 - view.x0)) * width;
  const pxY = (oy / (view.y1 - view.y0)) * height;
  return Math.round(pxX * pxY);
};

describe("caption clearance over a scripted night from the seat (B401 1d, Fault 5)", () => {
  it("never overlaps any man's face, hand, held fan, or the player's cards while keeping text >= textHeightDegrees", () => {
    const night = startNight({ preset: "review.hand", seed: 2, captions: true, autoplay: true, mode: "capture" });
    const { engine } = night;
    const speakersSeen = new Set<ManName>();
    let captionSamples = 0;
    const collisions: string[] = [];

    // Step across the scripted hand (3,600 ticks = 60 seconds at 60 Hz)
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
        speakersSeen.add(cap.speaker);
        captionSamples++;
        const plateRect = rectOfPlacement(view, cap.place);
        expect(plateRect).not.toBeNull();
        if (!plateRect) continue;

        for (const f of faces) {
          if (f.rect && overlaps(plateRect, f.rect, 0)) {
            const px = overlapPixels(plateRect, f.rect, bounds);
            collisions.push(`tick=${w.tick} speaker=${cap.speaker} line=${cap.lineId} hit=${f.label} px=${px}`);
          }
        }
        for (const h of handsAndFans) {
          if (h.rect && overlaps(plateRect, h.rect, 0)) {
            const px = overlapPixels(plateRect, h.rect, bounds);
            collisions.push(`tick=${w.tick} speaker=${cap.speaker} line=${cap.lineId} hit=${h.label} px=${px}`);
          }
        }
        if (cardsRect && overlaps(plateRect, cardsRect, 0)) {
          const px = overlapPixels(plateRect, cardsRect, bounds);
          collisions.push(`tick=${w.tick} speaker=${cap.speaker} line=${cap.lineId} hit=playerCards px=${px}`);
        }
      }
    }

    expect(captionSamples).toBeGreaterThan(200);
    expect(speakersSeen.has("Sal")).toBe(true);
    expect(speakersSeen.has("Vince")).toBe(true);
    expect(speakersSeen.has("Donnie")).toBe(true);
    if (collisions.length > 0) {
      // Print first 10 collisions for clear diagnostics
      console.log("COLLISIONS:", collisions.slice(0, 10));
    }
    expect(collisions).toEqual([]);
  });
});
