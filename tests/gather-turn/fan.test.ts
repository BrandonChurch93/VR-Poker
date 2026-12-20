import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type Quat } from "../../src/core/world";
import { cardHalfUp, cardsOf, FAN_WAY_TICKS, gatherCards, gatherTurn, makeDeck, pathAt, pathEnd } from "../../src/scenes/table/cards";
import { qLying, qUnit, yawOf } from "../../src/scenes/table/kinds";
import { groundAt } from "../../src/scenes/table/things";

// Donnie's five release poses on night.first, seed 1987, gathers 30741 and 41193.
const fan: Quat[] = [
  [0.395416, 0.733727, -0.262126, 0.486396],
  [0.367272, 0.681503, -0.300292, 0.557216],
  [0.335458, 0.622469, -0.335458, 0.622469],
  [0.300292, 0.557216, -0.367272, 0.681503],
  [0.262126, 0.486396, -0.395416, 0.733727],
];
const apart = (a: Quat, b: Quat) =>
  2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180 / Math.PI;

it.each([1, -1])("gathers a tilted fan without reversing its heading or cutting the felt (side %i)", side => {
  const things = emptyWorld(config, config.seed).things;
  makeDeck(things);
  const cards = cardsOf(things).slice(0, fan.length);
  const poses = fan.map(([x, y, z, w]) => qUnit([x, side * y, side * z, w]));
  cards.forEach((card, i) => {
    card.where = "man";
    card.owner = side === 1 ? "Donnie" : "Vince";
    card.data.seat = card.owner;
    card.data.spot = "fan";
    card.q = poses[i];
  });
  gatherCards(things, 10, clockNumbers(), "Sal");
  cards.forEach((card, i) => {
    let last = poses[i];
    expect(apart(last, gatherTurn(card, 0)!)).toBeLessThan(0.01);
    for (let k = 1; k <= FAN_WAY_TICKS; k++) {
      const q = gatherTurn(card, k)!;
      expect(side * yawOf(q)).toBeGreaterThanOrEqual(-1e-8);
      expect(side * yawOf(q)).toBeLessThanOrEqual(side * yawOf(last) + 1e-8);
      expect(apart(last, q)).toBeLessThan(14);
      last = q;
    }
    expect(apart(last, qLying(0, false))).toBeLessThan(0.01);
    for (let tick = 10; tick <= pathEnd(card); tick++) {
      const { p, q } = pathAt(things.list, card, tick);
      expect(p[1] - cardHalfUp(q)).toBeGreaterThanOrEqual(groundAt(p[0], p[2]).y - 1e-8);
    }
  });
});
