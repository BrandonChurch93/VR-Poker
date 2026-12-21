import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import {
  MEN_SOLIDS, SEATS, bringBackStrays, guideLiftTicks, holdPointOf, kindOf,
  makeThing, pathAt, pathEnd, placeOf, stepPaths,
} from "../../src/scenes/table";
import { detourAt, guideLift } from "../../src/scenes/table/guide-lift";
import { STEPS } from "../../src/scenes/table/handsteps";

const clock = clockNumbers();
const gap = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const floorGuide = (kind: string) => {
  const things = emptyWorld(config, config.seed).things;
  const seat = MEN_SOLIDS[0], hand = holdPointOf(seat.name);
  const [fx, fz] = SEATS[seat.name].facing;
  // B16145's blocked side, not an invented obstacle or a patched table.
  const at: Vec3 = [seat.x - .89 * fx - 1.02 * fz, kindOf(kind).size[1] / 2, seat.z - .89 * fz + 1.02 * fx];
  const [homeX, homeZ] = placeOf(kind).at;
  const card = makeThing(things, kind, [...at], { id: kind, owner: "You", where: "floor", data: { homeX, homeZ } });
  return { things, card, at, hand };
};

for (const kind of ["house_card", "ranking_card"]) {
  for (const times of [[80, 131, 80], [131, 80, 131]]) {
    it(kind + " honors each minimum in order " + times.join("/"), () => {
      const { card, at, hand } = floorGuide(kind);
      const before = structuredClone(card);
      const lifts = times.map(min => guideLift(card, [...at], [...hand], min));
      expect(lifts.map(l => l.ticks)).toEqual(times);
      lifts.forEach((lift, i) => {
        expect(lift.points.length).toBeGreaterThan(2);
        expect(lift).toEqual(guideLift(structuredClone(card), at, hand, times[i]));
        expect(detourAt(lift, -times[i])).toEqual(at);
        expect(detourAt(lift, 0)).toEqual(hand);
        let p = at;
        for (let n = 1 - times[i]; n <= 0; n++) {
          const next = detourAt(lift, n);
          expect(gap(next, p)).toBeLessThanOrEqual(STEPS.stepMostM);
          p = next;
        }
      });
      expect(card).toEqual(before);
    });
  }

  it(kind + " isolates returned arrays and recomputes changed geometry and the speed floor", () => {
    const { card, at, hand } = floorGuide(kind);
    const a = guideLift(card, at, hand, 1);
    const snapshot = structuredClone(a);
    expect(a.ticks).toBe(Math.ceil(a.length / (STEPS.stepMostM - 1e-9)));
    expect(a.ticks).toBeGreaterThan(1);
    a.points[1][0] += 1;
    expect(guideLift(card, at, hand, 1)).toEqual(snapshot);
    const moved: Vec3 = [hand[0], hand[1] - .12, hand[2]];
    const b = guideLift(card, moved, hand, 1);
    expect(b.points).toHaveLength(2);
    expect(b.length).toBeCloseTo(.12, 12);
    expect(b.ticks).toBe(3);
    moved[1] -= .5;
    expect(b.at[1]).toBeCloseTo(hand[1] - .12, 12);
    expect(guideLift(card, moved, hand, 1).length).toBeCloseTo(.62, 12);
    expect(guideLift(card, at, hand, 1)).toEqual(snapshot);
    expect(guideLift(card, hand, hand, 17).ticks).toBe(17);
    expect(detourAt(guideLift(card, hand, hand, 4), -2)).toEqual(hand);
  });

  it(kind + " schedules and samples the same return after an independent longer request", () => {
    const { card, things, at, hand } = floorGuide(kind);
    const leave = guideLiftTicks(at, hand);
    // A deliberately different API request, not a claim that gameplay
    // ordinarily issues it. It must not affect the table's pickup clock.
    guideLift(card, at, hand, leave + 37);
    expect(bringBackStrays(things, 0, clock)).toEqual([kind]);
    expect(card.data.pathT0).toBe(leave);
    const end = pathEnd(card);
    expect(end).toBeLessThanOrEqual(config.shop.returnSeconds * clock.tickHz);
    const cold = structuredClone(card);
    for (let i = leave; i >= 0; i--) {
      guideLift(card, at, hand, leave + 11);
      expect(pathAt(things.list, card, i)).toEqual(pathAt([cold], structuredClone(cold), i));
    }
    let last = at;
    for (let i = 0; i <= end; i++) {
      stepPaths(things, i);
      expect(gap(last, card.p)).toBeLessThanOrEqual(STEPS.stepMostM);
      if (!i) expect(card.p).toEqual(at);
      if (i === leave) expect([card.where, card.p]).toEqual(["man", hand]);
      if (i === leave + 1) expect(card.where).toBe("air");
      last = [...card.p];
    }
    expect([card.where, card.asleep]).toEqual(["table", true]);
    expect(things.happened.map(e => e.what)).toEqual(["came_back", "landed"]);
    console.log({ kind, leave, end });
  });
}
