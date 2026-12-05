// B397 (a) + B401 item 3 + B465 (1, 3): Held & resting ranking card contract.
// Tests what the card does (size from kinds.ts, upright aspect, held pose, margin grip, paper stock)
// without slicing another unit's source text.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { gripFor } from "../src/hands/grips";
import { lookPose } from "../src/hands/poses";
import { pinchPointLocal } from "../src/hands/skeleton";
import { rot } from "../src/hands/math";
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

  it("holds the ranking card lower and tilted upward toward the overhead lamp", () => {
    const grip = gripFor("right", rkShape);
    const eye: [number, number, number] = [0, 1.15, 0.82];
    const fanPose = lookPose("right", config, grip, eye, "fan");
    const rkPose = lookPose("right", config, grip, eye, "ranking_card");
    // Held lower than the fan
    expect(rkPose.p[1]).toBeLessThan(fanPose.p[1] - 0.04);
    // Card face normal tilts strongly upward toward overhead lamp
    const faceNormal = rot(rkPose.q, [0, -1, 0]);
    expect(faceNormal[1]).toBeGreaterThan(0.65);
  });

  it("grips the ranking card in the bottom margin without covering any hand name or pip", () => {
    const grip = gripFor("right", rkShape);
    const pinch = pinchPointLocal("right");
    // Card centre is shifted out along -z from pinchPoint by >= 82% of half-length so pinch stays in bottom margin
    const offsetZ = pinch[2] - grip.thingInHand.p[2];
    expect(offsetZ / rkShape.radius).toBeGreaterThanOrEqual(0.82);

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
});
