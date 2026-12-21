import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { keepRest } from "../../src/scenes/sal/puppet/rides";
import { RestHistory, startOf } from "./rest";

// The first observed split, reduced to the short/long list fields the test
// reads. Negative controls change a copy, never the live night.
function split() {
  const make = (action: string, since: number, variant = 0) => ({ action, variant, since, line: null, lineSince: -1 });
  const root = emptyWorld(config, 2).men.Sal;
  const h = new RestHistory(43 * 4);
  const deal = make("deal", 4312, 1), idle = make("idle", 4600), look = make("look at his cards", 4612, 1);
  const a = { ...root, action: "idle", actionSince: 4600, before: deal, befores: [deal], beforesLong: [deal] };
  h.read(a, 4600);
  h.read({ ...a, action: look.action, actionSince: 4612, variant: 1, before: idle, befores: [idle, deal], beforesLong: [idle, deal] }, 4612);
  const rest = { ...a, variant: 0, actionSince: 4692, before: look, befores: [look], beforesLong: [look, idle, deal] };
  expect(h.read(rest, 4692)).toEqual(rest.beforesLong.map(startOf));
  const top = make("idle", 4692);
  const turn = { ...rest, action: "turn to a man", actionSince: 4700, before: top, befores: [top, look], beforesLong: [top, ...rest.beforesLong] };
  keepRest(turn, { ...rest }, turn.action, 4700);
  expect(h.read(turn, 4700)).toEqual(turn.beforesLong.map(startOf));
  return { h, rest };
}

it("B17002: exact restore, then a real new start consumes the restored idle once", () => {
  const { h, rest } = split();
  expect(h.read(rest, 4844)).toEqual(rest.beforesLong.map(startOf));
  const before = { ...rest.before, action: "idle", variant: 0, since: 4692 };
  expect(h.read({ ...rest, action: "sip", actionSince: 4888, before, befores: [before], beforesLong: [before] }, 4888)).toEqual([startOf(before)]);
  expect(h.restored).toBe(1);
});

it("B17002: neither a distinct rewind nor a modified saved list is a restoration", () => {
  const a = split(), b = split();
  expect(() => a.h.read({ ...a.rest, actionSince: 4688 }, 4844)).toThrow("unexpected rewind");
  expect(() => b.h.read({ ...b.rest, beforesLong: b.rest.beforesLong.slice(1) }, 4844)).toThrow("altered history");
});
