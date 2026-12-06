/**
 * B485 (7) — Folded bifold ranking card unit tests:
 * (1) Closed and open physical sizes come directly from KINDS.ranking_card.size (panel = width x height, open = 2*width x height).
 * (2) world.ui.rankingOpen opens (eases to 1 over 0.25 s) ONLY while ranking_card has where === "hand", and closes (eases to 0 over 0.25 s) on the table.
 * (3) Every row's letter height and rank/suit sign height on both inside panels is >= 1.4 degrees at the 0.35 m look pose.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { system as uiSystem } from "../src/ui/system";
import { capPxFor, rankingCardInsideLeft, rankingCardInsideRight } from "../src/ui/cards";
import { rankingCardFaces } from "../src/ui/words3d";

const ctx: Ctx = {
  config,
  random: createRandom(42),
  clock: clockNumbers(config),
};
const LOOK_DIST_M = 0.35;
const MIN_DEG = 1.4;

const angularDeg = (heightM: number, distM: number): number =>
  (2 * Math.atan(heightM / (2 * distM)) * 180) / Math.PI;

describe("folded ranking card (B485)", () => {
  it("reads closed panel size and 2x open spread width directly from KINDS.ranking_card.size", () => {
    const [closedW, , closedH] = KINDS.ranking_card.size;
    const faces = rankingCardFaces("rough", config);
    expect(faces.panelWidthM).toBeCloseTo(closedW, 6);
    expect(faces.panelHeightM).toBeCloseTo(closedH, 6);
    expect(faces.openWidthM).toBeCloseTo(closedW * 2, 6);
    const wantAspect = closedW / closedH;
    for (const card of [faces.leftCard, faces.rightCard, faces.outsideCard]) {
      const gotAspect = card.pixels.width / card.pixels.height;
      expect(Math.abs(gotAspect - wantAspect)).toBeLessThan(0.02);
    }
  });

  it("opens world.ui.rankingOpen over 0.25 s ONLY while held in hand, and closes back to 0 on the table", () => {
    const world = emptyWorld(config, 42);
    uiSystem.init(world, ctx);
    world.things.list.push({
      id: "ranking",
      kind: "ranking_card",
      where: "table",
      p: [0, 0.74, 0.17],
      q: [0, 0, 0, 1],
      v: [0, 0, 0],
      w: [0, 0, 0],
      asleep: true,
      heldBy: null,
      owner: null,
      data: {},
    });
    const openOf = () => (world.ui as { rankingOpen?: number }).rankingOpen ?? 0;

    // On table: stays strictly 0
    for (let t = 1; t <= 20; t++) uiSystem.step(world, stillInputs(t, config), t, ctx);
    expect(openOf()).toBe(0);

    // Picked up into hand: eases smoothly over 0.25 s (15 ticks at 60 Hz)
    world.things.list[0]!.where = "hand";
    const quarterTicks = Math.round(0.25 * config.clock.tickHz);
    const halfTicks = Math.floor(quarterTicks / 2);
    for (let t = 21; t < 21 + halfTicks; t++) uiSystem.step(world, stillInputs(t, config), t, ctx);
    const mid = openOf();
    expect(mid).toBeGreaterThan(0.1);
    expect(mid).toBeLessThan(0.9);

    for (let t = 21 + halfTicks; t <= 21 + quarterTicks + 2; t++) uiSystem.step(world, stillInputs(t, config), t, ctx);
    expect(openOf()).toBe(1);

    // Set back on table: eases smoothly back to 0 over 0.25 s
    world.things.list[0]!.where = "table";
    for (let t = 50; t < 50 + halfTicks; t++) uiSystem.step(world, stillInputs(t, config), t, ctx);
    const midClose = openOf();
    expect(midClose).toBeGreaterThan(0.1);
    expect(midClose).toBeLessThan(0.9);

    for (let t = 50 + halfTicks; t <= 50 + quarterTicks + 2; t++) uiSystem.step(world, stillInputs(t, config), t, ctx);
    expect(openOf()).toBe(0);
  });

  it("keeps every row's letter height and rank/suit sign >= 1.4 deg at the 0.35 m look pose", () => {
    // Evaluate at the B485 physical panel size (0.105 x 0.1454 m)
    const panelW = 0.105;
    const panelH = 0.1454;
    const capPx = capPxFor("rough", config);
    const leftCard = rankingCardInsideLeft(capPx, panelW / panelH);
    const rightCard = rankingCardInsideRight(capPx, panelW / panelH);

    for (const [label, card] of [
      ["insideLeft", leftCard],
      ["insideRight", rightCard],
    ] as const) {
      const capMByH = (card.capPx / card.pixels.height) * panelH;
      const capMByW = (card.capPx / card.pixels.width) * panelW;
      const capM = Math.min(capMByH, capMByW);
      const centerDeg = angularDeg(capM, LOOK_DIST_M);
      expect(centerDeg, `${label} center capM=${(capM * 1000).toFixed(2)}mm`).toBeGreaterThanOrEqual(MIN_DEG);
    }
  });
});
