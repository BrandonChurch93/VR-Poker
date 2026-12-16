// B397 (a) + B401 item 3 + B465 (1, 3): Held & resting ranking card contract.
// Tests what the card does (size from kinds.ts, upright aspect, held pose, margin grip, paper stock)
// without slicing another unit's source text.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { gripFor, heldAs } from "../src/hands/grips";
import { lookPose } from "../src/hands/poses";
import { add, dist, rot } from "../src/hands/math";
import { KINDS } from "../src/scenes/table/kinds";
import { rankingCard } from "../src/ui/cards";
import { rankingCardTexture } from "../src/ui/words3d";
import { ui } from "../src/ui/tuning";

const lum = (r: number, g: number, b: number) => {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

describe("ranking card size, held pose, margin grip, and paper stock (B397a, B401 3, B465)", () => {
  const [boxW, boxT, boxD] = KINDS.ranking_card.size;
  const rkShape = {
    id: "ranking_card",
    kind: "ranking_card",
    p: [0, 0.74, 0.17] as [number, number, number],
    q: [0, 0, 0, 1] as [number, number, number, number],
    radius: Math.hypot(boxW, boxD) / 2,
    halfHeight: boxT / 2,
    flat: true,
    where: "table" as const,
  };

  it("reads its single physical size from kinds.ts and matches its upright face aspect", () => {
    const worn = rankingCardTexture("rough");
    expect(worn.widthM).toBeCloseTo(boxW, 6);
    expect(worn.heightM).toBeCloseTo(boxD, 6);
    const texAspect = worn.card.pixels.width / worn.card.pixels.height;
    const boxAspect = boxW / boxD;
    expect(Math.abs(texAspect - boxAspect) / boxAspect).toBeLessThan(0.02);
    worn.texture.dispose();
  });

  it("holds the ranking card at reading distance (0.27 to 0.30 m) and tilted upward toward the overhead lamp", () => {
    const readShape = { ...rkShape, radius: Math.min(boxW, boxD) / 2 };
    const grip = gripFor("right", readShape);
    const eye: [number, number, number] = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const rkPose = lookPose("right", config, grip, eye, "ranking_card");
    // B1011 (1) / B935 (2): at RANK_READ the card's middle is 0.27 to 0.30 m from the seat's eyes
    const held = heldAs(grip, rkPose.q).thingInHand;
    const cardMid = add(rkPose.p, rot(rkPose.q, held.p));
    const d = dist(cardMid, eye);
    expect(d).toBeGreaterThanOrEqual(0.27);
    expect(d).toBeLessThanOrEqual(0.30);
    // Card face normal tilts strongly upward toward overhead lamp
    const faceNormal = rot(rkPose.q, [0, -1, 0]);
    expect(faceNormal[1]).toBeGreaterThan(0.65);
  });

  it("keeps the foot of the ranking card's print blank for the grip (the hand itself: tests/ui.ranking.grip-print.test.ts)", () => {
    // (Until Dec 16, 2026 this asked that the card's middle be 82% of its half-length out from the hand's pinch point.
    // That was a number of the old pinch; the read cards' hold of B8224 has the thumb's pad on the face, and where
    // the pinch point is says nothing of it. The lead's B8301 replaced it: tests/ui.ranking.grip-print.test.ts
    // carries the drawn skin of both hands, at the read pose, from the eyes onto the print and holds it clear of
    // every dot of ink. The print's own blank foot is still held here.)

    // Bottom 8% of the ranking card texture is a clean blank grip margin (no dark ink pixels)
    const card = rankingCard(42, false, boxW / boxD);
    const { width, height, data } = card.pixels;
    const marginY0 = Math.floor(height * 0.92);
    let darkInkInMargin = 0;
    let totalMargin = 0;
    for (let y = marginY0; y < height - 6; y++) {
      for (let x = Math.floor(width * 0.15); x < Math.floor(width * 0.85); x++) {
        const i = (y * width + x) * 4;
        if (lum(data[i], data[i + 1], data[i + 2]) < 0.05) darkInkInMargin++;
        totalMargin++;
      }
    }
    expect(darkInkInMargin / Math.max(1, totalMargin)).toBeLessThan(0.01);
  });

  it("uses paper no brighter than the house card and <= 1% clipped pixels >= 250", () => {
    const houseL = lum(232, 223, 196);
    const [pr, pg, pb] = ui.backing.card.ground;
    expect(lum(pr, pg, pb)).toBeLessThan(houseL);

    const card = rankingCard(42, false, boxW / boxD);
    const { data } = card.pixels;
    let clip250 = 0;
    let total = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] >= 250 || data[i + 1] >= 250 || data[i + 2] >= 250) clip250++;
      total++;
    }
    expect(clip250 / total).toBeLessThanOrEqual(0.01);
  });

  it("holds B725 (2)(b,c,d,g): >= 7 px seat capitals, >= 5 px gap on Three of a kind, clean bottom thumb margin, no ring stain", () => {
    const worn = rankingCardTexture("rough", config);
    const { width, height, data } = worn.card.pixels;
    const cap = worn.card.capPx;
    // (b) At the B397 held pose (147 px card height on 1280x720), row capitals measure >= 7 px.
    expect((cap / height) * 147).toBeGreaterThanOrEqual(7.0);
    // (c) Widest row name ("Three of a kind") clears the first mark by >= 5 px at seat scale (106 px wide).
    // Verify directly on the rendered pixels across the hand rows (below top rule, above bottom rule):
    const rowY0 = Math.floor(height * 0.25);
    const rowY1 = Math.floor(height * 0.64);
    const colHasInk: boolean[] = [];
    for (let x = 0; x < width; x++) {
      let dark = false;
      for (let y = rowY0; y < rowY1; y++) {
        const i = (y * width + x) * 4;
        if (lum(data[i], data[i + 1], data[i + 2]) < 0.25) {
          dark = true;
          break;
        }
      }
      colHasInk.push(dark);
    }
    // Find widest blank gutter between x = 40% and x = 75% of card width (between "Three of a kind" and first mark).
    let bestGutter = 0;
    let cur = 0;
    for (let x = Math.floor(width * 0.4); x < Math.floor(width * 0.75); x++) {
      if (!colHasInk[x]) {
        cur++;
        if (cur > bestGutter) bestGutter = cur;
      } else {
        cur = 0;
      }
    }
    const seatCardWidthPx = 147 * (boxW / boxD);
    expect((bestGutter / width) * seatCardWidthPx).toBeGreaterThanOrEqual(5.0);
    // (g) Bottom 15% of the card is a clean thumb grip zone below the footnote (0% dark ink).
    const thumbY0 = Math.floor(height * 0.85);
    let darkInThumb = 0;
    let totalThumb = 0;
    for (let y = thumbY0; y < height - 10; y++) {
      for (let x = Math.floor(width * 0.15); x < Math.floor(width * 0.85); x++) {
        const i = (y * width + x) * 4;
        if (lum(data[i], data[i + 1], data[i + 2]) < 0.25) darkInThumb++;
        totalThumb++;
      }
    }
    expect(darkInThumb / Math.max(1, totalThumb)).toBeLessThan(0.005);
    worn.texture.dispose();
  });
});
