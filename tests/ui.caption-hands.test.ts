import { beforeAll, describe, expect, it } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { sleeveAim } from "../src/hands/sleeve";
import { manPose } from "../src/scenes/sal/puppet/api";
import { readTheList } from "../src/sound/testing/listread";
import {
  eyesView,
  overlaps,
  placeCaption,
  rectOfBox,
  rectOfPlacement,
  turn,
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

const handAndForearmBoxes = (world: ReturnType<typeof worldAt>): Box[] => {
  const out: Box[] = [];
  const r = 0.065;
  for (const side of ["left", "right"] as const) {
    const h = world.hands[side];
    if (!h?.wrist) continue;
    const wp = h.wrist.p;
    const fwd = turn([0, 0, -0.09], h.wrist.q);
    const arm = sleeveAim(side, h.wrist, config);
    const back1 = turn([0, 0, 0.1], arm.q);
    const back2 = turn([0, 0, 0.2], arm.q);
    const back3 = turn([0, 0, 0.3], arm.q);
    const pts: Vec3[] = [
      wp,
      [wp[0] + fwd[0], wp[1] + fwd[1], wp[2] + fwd[2]],
      [wp[0] + back1[0], wp[1] + back1[1], wp[2] + back1[2]],
      [wp[0] + back2[0], wp[1] + back2[1], wp[2] + back2[2]],
      [wp[0] + back3[0], wp[1] + back3[1], wp[2] + back3[2]],
    ];
    for (const pt of pts) {
      out.push({
        min: [pt[0] - r, pt[1] - r, pt[2] - r],
        max: [pt[0] + r, pt[1] + r, pt[2] + r],
      });
    }
  }
  return out;
};

describe("B1255 (2) speech caption clearance from player hands and forearms", () => {
  beforeAll(async () => {
    await readTheList();
  });

  it("seed 1987 frame 1444: speech caption plate shares 0 picture points with player hands/forearms and faces", () => {
    const take = makeWorldTake({ preset: "hand.whole", seed: 1987 });
    const world = worldAt(take, 1444 * 2);
    const view = eyesView(world.hands.head, config);
    const bounds = viewRect(view);
    const handBoxes = handAndForearmBoxes(world);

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

      let handShared = 0;
      for (const hb of handBoxes) {
        const hr = rectOfBox(view, hb);
        if (hr) handShared += sharedPx(capPx, toPxRect(hr, bounds));
      }

      const metCase = faceShared === 0 && handShared === 0
        ? "clear of both faces and hands"
        : faceShared === 0
          ? "faces won, least hand overlap"
          : "face covered";
      console.log(`seed 1987 frame 1444 (${cap.speaker}): case=${metCase}, faceSharedPx=${faceShared}, handSharedPx=${handShared}`);

      expect(faceShared).toBe(0);
      expect(handShared).toBe(0);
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
