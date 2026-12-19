import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { capPxFor } from "../src/ui/cards";
import { helpOnWrist } from "../src/ui/help";

const copy = () => ({ ...config, captions: { ...config.captions } });

it("keeps each wrist layout when capture focus and a different game alternate", () => {
  const game = copy();
  const focus = helpOnWrist();
  const watch = helpOnWrist(game);
  expect(watch).not.toBe(focus);
  expect(watch).toEqual(focus);
  for (let tick = 0; tick < 3; tick++) {
    expect(helpOnWrist()).toBe(focus);
    expect(helpOnWrist(game)).toBe(watch);
  }
});

it("rebuilds the press spots for a changed reading angle even at the same pixel height", () => {
  const game = copy();
  const first = helpOnWrist(game);
  const px = capPxFor("rough", game);
  game.captions.textHeightDegrees += 0.001;
  expect(capPxFor("rough", game)).toBe(px);
  const resized = helpOnWrist(game);
  expect(resized.widthM).toBeGreaterThan(first.widthM);
  expect(resized.spots.leave.at).not.toEqual(first.spots.leave.at);
  expect(helpOnWrist(game)).toBe(resized);
});

it("rebuilds after a pixel-density change without replacing the other game's layout", () => {
  const game = copy();
  const other = helpOnWrist();
  const first = helpOnWrist(game);
  game.captions.readingPixelsPerDegree += 2;
  expect(capPxFor("rough", game)).not.toBe(capPxFor("rough"));
  const resized = helpOnWrist(game);
  expect(resized).not.toBe(first);
  expect(helpOnWrist()).toBe(other);
  expect(helpOnWrist(game)).toBe(resized);
});
