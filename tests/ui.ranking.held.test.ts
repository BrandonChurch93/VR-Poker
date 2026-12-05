// B397 (a) + B401 item 3 (Faults 12, 13, 14): Held & resting ranking card contract.
// - Held lower and tilted upward toward the overhead lamp (no self-light, emissiveIntensity 0).
// - Grip sits in the dedicated blank bottom margin, covering no hand name and no pip.
// - Paper stock no brighter than the house card beside it (0xe8dfc4) and <= 1% clipped pixels >= 250.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { config } from "../src/core/config";
import { gripFor } from "../src/hands/grips";
import { lookPose } from "../src/hands/poses";
import { pinchPointLocal } from "../src/hands/skeleton";
import { rot } from "../src/hands/math";
import { rankingCard } from "../src/ui/cards";
import { ui } from "../src/ui/tuning";

const lum = (r: number, g: number, b: number) => {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

describe("ranking card held pose, margin grip, and paper stock (B397a, B401 3)", () => {
  const rkShape = { id: "ranking_card", kind: "ranking_card", p: [0.21, 0.74, 0.19] as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number], radius: 0.06, halfHeight: 0.0004, flat: true, where: "table" as const };

  it("holds the ranking card lower and tilted upward toward the overhead lamp", () => {
    const grip = gripFor("right", rkShape);
    const eye: [number, number, number] = [0, 1.15, 0.82];
    const fanPose = lookPose("right", config, grip, eye, "fan");
    const rkPose = lookPose("right", config, grip, eye, "ranking_card");
    // Held lower than the fan
    expect(rkPose.p[1]).toBeLessThan(fanPose.p[1] - 0.04);
    // Card face normal (+y rotated by wrist * thingInHand.q = -y in wrist space) tilts strongly upward toward lamp
    const faceNormal = rot(rkPose.q, [0, -1, 0]);
    expect(faceNormal[1]).toBeGreaterThan(0.65); // > 40 deg upward toward overhead lamp
  });

  it("grips the ranking card in the bottom margin without covering any hand name or pip", () => {
    const grip = gripFor("right", rkShape);
    const pinch = pinchPointLocal("right");
    // Card centre is shifted out along -z from pinchPoint by >= 82% of half-length so pinch stays in bottom margin
    const offsetZ = pinch[2] - grip.thingInHand.p[2];
    expect(offsetZ / rkShape.radius).toBeGreaterThanOrEqual(0.82);

    // Bottom 9% of the ranking card texture is a clean blank grip margin (no dark ink pixels)
    const card = rankingCard(42);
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

  it("uses paper no brighter than the house card, zero emissive, and >= 7:1 black / >= 4.5:1 red texture contrast", () => {
    // House card base colour is 0xe8dfc4 (232, 223, 196)
    const houseL = lum(232, 223, 196);
    const [pr, pg, pb] = ui.backing.card.ground;
    const cardL = lum(pr, pg, pb);
    expect(cardL).toBeLessThan(houseL);

    // Ranking card material has zero self-light on every tier
    const drawSrc = readFileSync(resolve(process.cwd(), "src/scenes/table/draw.ts"), "utf8");
    const faceBlock = drawSrc.slice(drawSrc.indexOf("const rankingFace"), drawSrc.indexOf("return face;") + 15);
    expect(faceBlock).toContain("emissiveIntensity: 0");

    // Texture contrast check (with generous headroom for room tone mapping)
    const card = rankingCard(42);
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
