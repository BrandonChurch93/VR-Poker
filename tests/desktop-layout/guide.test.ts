import { expect, it } from "vitest";
import { copy } from "../../src/copy";
import { config } from "../../src/core/config";

const moves = Object.fromEntries(copy.howTo.moves);

it("distinguishes releasing the keys during the offer from waiting it out", () => {
  expect(moves["Last hand"]).toMatch(/Sal offers.*drag.*car keys past the line.*release to play/i);
  expect(moves["Last hand"]).toContain(`Wait ${config.game.keysHoldSeconds} seconds to keep them and end the night`);
});

it("teaches the one-hand tap route in order, without requiring a pickup", () => {
  expect(moves.Shop).toMatch(/one free hand.*quick.*click.*house card on the felt.*category.*item.*Buy/i);
  expect(moves.Shop).toMatch(/pointer still until each tap lands/);
  expect(moves.Shop).not.toMatch(/hold|Tab|pick up|press F/i);
});
