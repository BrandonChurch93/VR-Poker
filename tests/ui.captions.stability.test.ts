/**
 * B420 (2) + B461 (7c) — Caption night stability and table-obstacle avoidance:
 * (1) Across the full hand.whole preset: 0 noPlace ticks, 0 outside-view ticks, and when the player's
 *     head is still (not actively panning), <= 2 of 16 lines move and no line moves more than once.
 * (2) Lying ranking_card, pot money, and served order obstacles push a caption clear of the obstacle.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { eyesView, overlaps, placeCaption, rectOfBox, rectOfPlacement, stillInView, type Box } from "../src/ui/placer";

describe("caption stability and table-obstacle avoidance (B420 2, B461 7c)", () => {
  beforeAll(async () => {
    await readTheList();
  });
  it("keeps hand.whole captions stable (0 noPlace, 0 outside view, <= 2 of 16 still-head moves, <= 1 per line)", () => {
    const night = startNight({ preset: "hand.whole", seed: config.seed });
    const ticks = Math.round(gamePresets["hand.whole"].seconds * config.clock.tickHz);
    const lines = new Map<string, { moves: number; moving: boolean; lastP: [number, number, number] | null; noPlace: number; outside: number }>();
    let prevHeadQ: [number, number, number, number] | null = null;

    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      const w = night.engine.world;
      const hq = w.hands.head.q;
      const headMoving =
        prevHeadQ !== null &&
        Math.abs(hq[0] - prevHeadQ[0]) + Math.abs(hq[1] - prevHeadQ[1]) + Math.abs(hq[2] - prevHeadQ[2]) + Math.abs(hq[3] - prevHeadQ[3]) > 1e-4;
      prevHeadQ = [hq[0], hq[1], hq[2], hq[3]];

      const view = eyesView(w.hands.head, config);
      for (const c of w.ui.captions) {
        let row = lines.get(c.lineId);
        if (!row) {
          row = { moves: 0, moving: false, lastP: c.place ? [...c.place.p] : null, noPlace: 0, outside: 0 };
          lines.set(c.lineId, row);
        }
        if (!c.place) {
          row.noPlace++;
          continue;
        }
        if (!stillInView(view, c.place)) row.outside++;
        if (row.lastP) {
          const d = Math.hypot(c.place.p[0] - row.lastP[0], c.place.p[1] - row.lastP[1], c.place.p[2] - row.lastP[2]);
          const nowMoving = d > 1e-3;
          if (!headMoving && nowMoving && !row.moving) row.moves++;
          row.moving = nowMoving;
          row.lastP = [...c.place.p];
        } else {
          row.lastP = [...c.place.p];
        }
      }
    }

    const total = lines.size;
    expect(total).toBeGreaterThanOrEqual(16);
    let movedLines = 0;
    let maxMovesPerLine = 0;
    let noPlaceTotal = 0;
    let outsideTotal = 0;
    for (const r of lines.values()) {
      if (r.moves > 0) movedLines++;
      if (r.moves > maxMovesPerLine) maxMovesPerLine = r.moves;
      noPlaceTotal += r.noPlace;
      outsideTotal += r.outside;
    }

    expect(noPlaceTotal).toBe(0);
    expect(outsideTotal).toBe(0);
    expect(maxMovesPerLine).toBeLessThanOrEqual(1);
    expect(movedLines).toBeLessThanOrEqual(Math.floor((total * 2) / 16));
  });

  it("shifts a caption clear of a blocking table obstacle (ranking_card / pot / served order)", () => {
    const view = eyesView({ p: [0, 1.2, 0.9], q: [0, 0, 0, 1] }, config);
    const speaker: Box = { min: [-0.1, 1.05, -0.55], max: [0.1, 1.32, -0.35] };
    const baseInput = {
      view,
      speaker,
      faces: [speaker],
      cards: null,
      widthCaps: 14,
      heightCaps: 3,
    };
    const clear = placeCaption(baseInput, config);
    expect(stillInView(view, clear)).toBe(true);

    // Place a table/room obstacle directly on top of the clear caption spot.
    const blocker: Box = {
      min: [clear.p[0] - 0.1, clear.p[1] - 0.08, clear.p[2] - 0.08],
      max: [clear.p[0] + 0.1, clear.p[1] + 0.08, clear.p[2] + 0.08],
    };
    const shifted = placeCaption({ ...baseInput, obstacles: [blocker] }, config);
    expect(stillInView(view, shifted)).toBe(true);
    const rCap = rectOfPlacement(view, shifted);
    const rObs = rectOfBox(view, blocker);
    expect(rCap).not.toBeNull();
    expect(rObs).not.toBeNull();
    expect(overlaps(rCap!, rObs!)).toBe(false);
  });
});
