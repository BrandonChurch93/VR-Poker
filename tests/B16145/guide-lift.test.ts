import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import {
  MEN_SOLIDS, SEATS, TABLE, bringBackStrays, guideLiftTicks, hold, holdPointOf, kindOf,
  makeThing, pathAt, pathEnd, placeOf, radiusOf, stepPaths,
} from "../../src/scenes/table";

const clock = clockNumbers();
const limit = Math.round(config.shop.returnSeconds * clock.tickHz);

// The closest point on the whole chord, not merely its two frames.
function clearance(a: Vec3, b: Vec3, radius: number) {
  const dx = b[0] - a[0], dz = b[2] - a[2];
  const d2 = dx * dx + dz * dz;
  return Math.min(...MEN_SOLIDS.map(({ x, z, r }) => {
    const u = d2 ? Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[2]) * dz) / d2)) : 0;
    return Math.hypot(a[0] + u * dx - x, a[2] + u * dz - z) - r - radius;
  }));
}

for (const kind of ["house_card", "ranking_card"]) {
  const [width, height, depth] = kindOf(kind).size;
  const corner = Math.hypot(width, depth) / 2;
  const [homeX, homeZ] = placeOf(kind).at;
  it(kind + " can start closer than its corner radius without jumping or cutting through the post", () => {
    const things = emptyWorld(config, config.seed).things;
    const seat = MEN_SOLIDS[0], hand = holdPointOf(seat.name);
    const at: Vec3 = [seat.x, height / 2, seat.z - seat.r - Math.min(width, depth) / 2 - 0.001];
    const card = makeThing(things, kind, at, { id: kind, owner: "You", where: "floor", data: { homeX, homeZ } });
    expect(bringBackStrays(things, 0, clock)).toEqual([kind]);
    const leave = Number(card.data.pathT0);
    let p = at;
    for (let i = 0; i <= leave; i++) {
      const next = pathAt(things.list, card, i).p;
      expect(next).toEqual(pathAt(things.list, structuredClone(card), i).p);
      expect(clearance(p, next, radiusOf(card))).toBeGreaterThan(0);
      expect(Math.hypot(next[0] - p[0], next[1] - p[1], next[2] - p[2])).toBeLessThanOrEqual(0.06);
      p = next;
    }
    expect(p).toEqual(hand);
    expect(pathEnd(card)).toBeLessThanOrEqual(limit);
  });

  for (const seat of MEN_SOLIDS) {
    const [fx, fz] = SEATS[seat.name].facing;
    const hand = holdPointOf(seat.name);
    it(kind + " goes around either side of " + seat.name + " and leaves his hand once", () => {
      for (const side of [-1, 1]) {
        const things = emptyWorld(config, config.seed).things;
        // Donnie's right-side case approximates the floor point recovered
        // from the seven seed-2027 frames. Mirror and rotate for the others.
        const at: Vec3 = [seat.x - 0.89 * fx - side * 1.02 * fz, height / 2, seat.z - 0.89 * fz + side * 1.02 * fx];
        const card = makeThing(things, kind, at, { id: kind, owner: "You", where: "floor", data: { homeX, homeZ } });
        expect(clearance(at, hand, radiusOf(card))).toBeLessThan(0);
        expect(bringBackStrays(things, 0, clock)).toEqual([kind]);
        const leave = Number(card.data.pathT0), end = pathEnd(card);
        expect(leave).toBe(guideLiftTicks(at, hand));
        expect(end).toBeLessThanOrEqual(limit);
        let gap = Infinity, step = 0;
        for (let tick = 0; tick <= end; tick++) {
          const before = card.p;
          stepPaths(things, tick);
          const p = card.p;
          gap = Math.min(gap, clearance(before, p, corner));
          step = Math.max(step, Math.hypot(p[0] - before[0], p[1] - before[1], p[2] - before[2]));
          if (tick === 0) expect(p).toEqual(at);
          if (tick <= leave && p[1] < hand[1]) expect([p[0], p[2]]).toEqual([at[0], at[2]]);
          if (tick === leave) expect([card.where, p]).toEqual(["man", hand]);
          if (tick === leave + 1) expect(card.where).toBe("air");
          expect([card.heldBy, card.owner]).toEqual([null, "You"]);
          expect(bringBackStrays(things, tick, clock)).toEqual([]);
        }
        console.log({ kind, seat: seat.name, side, leave, end, gap, step });
        expect(gap).toBeGreaterThan(0);
        expect(step).toBeLessThanOrEqual(0.06);
        expect(things.happened.map(e => [e.what, e.on])).toEqual([["came_back", seat.name], ["landed", "felt"]]);
        expect([card.where, card.asleep, ...card.p]).toEqual(["table", true, homeX, TABLE.feltY + height / 2, homeZ]);
        expect(things.list[0]).toBe(card);
        expect(hold(things, kind, "left", { p: [...card.p], q: [...card.q] })).toBe(true);
      }
    });

    it(kind + " keeps the exact clear lift in front of " + seat.name, () => {
      const things = emptyWorld(config, config.seed).things;
      const at: Vec3 = [hand[0] + fx * 0.15, TABLE.feltY + height / 2, hand[2] + fz * 0.15];
      const card = makeThing(things, kind, at, { id: kind, owner: "You", data: { homeX, homeZ } });
      const ticks = guideLiftTicks(at, hand);
      Object.assign(card.data, { pathT0: ticks, waitX: at[0], waitY: at[1], waitZ: at[2],
        fromX: hand[0], fromY: hand[1], fromZ: hand[2] });
      const up = hand[1] - at[1], across = Math.hypot(hand[0] - at[0], hand[2] - at[2]);
      for (let n = 0; n >= -ticks; n--) {
        const s = 1 + n / ticks;
        const u = s < 1 / 6 ? 3.6 * s * s : s > 5 / 6 ? 1 - 3.6 * (1 - s) * (1 - s) : 1.2 * s - 0.1;
        const d = (up + across) * u;
        const a = Math.max(0, (d - up) / across);
        expect(pathAt(things.list, card, n + ticks).p).toEqual([
          at[0] + (hand[0] - at[0]) * a, at[1] + up * Math.min(1, d / up), at[2] + (hand[2] - at[2]) * a,
        ]);
      }
    });
  }
}
