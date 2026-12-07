import { beforeAll, describe, expect, it } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { manPose } from "../src/scenes/sal/puppet/api";
import { readTheList } from "../src/sound/testing/listread";
import { trialEPlayerObstacles } from "../src/ui/system";
import {
  eyesView,
  overlaps,
  placeCaption,
  rectOfBox,
  rectOfPlacement,
  viewRect,
  type Box,
  type Rect,
} from "../src/ui/placer";

const W = 1280;
const H = 720;

const toPxRect = (r: Rect, bounds: Rect) => {
  const x0 = Math.round(((r.x0 - bounds.x0) / (bounds.x1 - bounds.x0)) * W);
  const x1 = Math.round(((r.x1 - bounds.x0) / (bounds.x1 - bounds.x0)) * W);
  const y0 = Math.round(((bounds.y1 - r.y1) / (bounds.y1 - bounds.y0)) * H);
  const y1 = Math.round(((bounds.y1 - r.y0) / (bounds.y1 - bounds.y0)) * H);
  return { x0, y0, x1, y1 };
};

const sharedPx = (a: { x0: number; y0: number; x1: number; y1: number }, b: { x0: number; y0: number; x1: number; y1: number }) => {
  const dx = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0));
  const dy = Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  return dx * dy;
};

describe("B1255 (2) / B1659 (3)(b) speech caption clearance from player bare hands", () => {
  beforeAll(async () => {
    await readTheList();
  });

  it("seed 1987 frame 1444: speech caption clears faces and bare hands at placement and holds its place mid-line (B1710 (4)–(5))", () => {
    const take = makeWorldTake({ preset: "hand.whole", seed: 1987 });
    const world = worldAt(take, 1444 * 2);
    const view = eyesView(world.hands.head, config);
    const bounds = viewRect(view);

    expect(world.ui.captions.length).toBeGreaterThan(0);

    const menFaces: Box[] = (["Sal", "Vince", "Donnie"] as const).map((man) => {
      const p = manPose(world, man, config);
      const r = p.headRadius;
      return {
        min: [p.head[0] - r, p.head[1] - r, p.head[2] - r],
        max: [p.head[0] + r, p.head[1] + r, p.head[2] + r],
      };
    });

    for (const cap of world.ui.captions) {
      expect(cap.place).toBeTruthy();
      const capRect = rectOfPlacement(view, cap.place!);
      expect(capRect).toBeTruthy();
      const capPx = toPxRect(capRect!, bounds);

      let faceShared = 0;
      for (const fb of menFaces) {
        const fr = rectOfBox(view, fb);
        if (fr) faceShared += sharedPx(capPx, toPxRect(fr, bounds));
      }

      // Per B1710 (4)–(5), a plate is placed clear of faces and bare hands at line start and
      // does not flee mid-line when the player's own live hand reaches into its space.
      const startDelta = cap.place!.sinceTick - world.tick;
      const startWorld = worldAt(take, 1444 * 2 + startDelta);
      const startView = eyesView(startWorld.hands.head, config);
      const startBounds = viewRect(startView);
      const startCapRect = rectOfPlacement(startView, cap.place!);
      expect(startCapRect).toBeTruthy();
      const startCapPx = toPxRect(startCapRect!, startBounds);
      const startObs = trialEPlayerObstacles(startWorld, config);
      let startActiveHandShared = 0;
      for (const hb of [...startObs.cardsHandObstacles, ...startObs.reachObstacles]) {
        const hr = rectOfBox(startView, hb);
        if (hr) startActiveHandShared += sharedPx(startCapPx, toPxRect(hr, startBounds));
      }

      expect(faceShared).toBe(0);
      expect(startActiveHandShared).toBe(0);
      expect(cap.place!.sinceTick).toBe(cap.fromTick);
    }
  });

  it("when no place is clear of both faces and hands, faces win and the plate covers the least of the hand", () => {
    const view = eyesView({ p: [0, 1.2, 0.9], q: [0, 0, 0, 1] }, config);
    // Face right in the upper-center
    const face: Box = { min: [-0.22, 1.08, -0.3], max: [0.22, 1.42, -0.1] };
    // Huge hand/forearm obstacle covering the entire view except where the face sits,
    // with a second denser obstacle on the left so the right side has strictly less hand coverage.
    const handWhole: Box = { min: [-2.0, 0.1, -0.35], max: [2.0, 2.4, -0.15] };
    const handLeftExtra: Box = { min: [-2.0, 0.1, -0.35], max: [0.05, 2.4, -0.15] };

    const placed = placeCaption(
      {
        view,
        speaker: face,
        faces: [face],
        obstacles: [handWhole, handLeftExtra],
        cards: null,
        widthCaps: 14,
        heightCaps: 3,
      },
      config,
    );

    const faceRect = rectOfBox(view, face)!;
    const faceHit = overlaps(placed.rect, faceRect, 0);
    const metCase = !placed.forced
      ? "clear of both faces and hands"
      : !faceHit
        ? "faces won, least hand overlap"
        : "face covered";
    console.log(`crowded fallback: case=${metCase}, forced=${placed.forced}, faceHit=${faceHit}, x=${placed.p[0].toFixed(3)}`);

    expect(placed.forced).toBe(true);
    expect(faceHit).toBe(false);
    // Should choose the right side (less hand coverage than the double-covered left side)
    expect(placed.p[0]).toBeGreaterThan(0);
  });
});
