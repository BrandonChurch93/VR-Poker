// WHERE THE THING VINCE TOOK IS DRAWN (src/shop/kept.ts; the lead's B8211 and B8215, Dec 15, 2026: "moving the item
// from source via a reachable catch (-0.45, 1.00, 0.26) at since+48 to p at since+116 ... Leave p the final resting
// point; export a pure helper keptAt(row, tick)"). Pure sums; the night's own take is tests/shop.vincekeeps.test.ts.
import { describe, expect, it } from "vitest";
import type { Thing, Vec3 } from "../src/core/world";
import { SEATS, TABLE } from "../src/scenes/table/layout";
import { KEPT, keptAt, keptRestOf, placeKeptInList } from "../src/shop/kept";

const row = { id: "bought.1", source: [0.1, 0.95, 0.5] as Vec3, p: keptRestOf(0, TABLE.feltY), since: 1000 };
const mm = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;

describe("keptAt(row, tick)", () => {
  it("is the source to the tick it was taken, the lead's catch place 48 ticks on, its rest from 116 ticks on, and the same answer twice", () => {
    expect(keptAt(row, 990)).toEqual(row.source);
    expect(keptAt(row, 1000)).toEqual(row.source);
    expect(keptAt(row, 1048)).toEqual([-0.45, 1.0, 0.26]);
    expect(keptAt(row, 1116)).toEqual(row.p);
    expect(keptAt(row, 5000)).toEqual(row.p);
    expect(keptAt(row, 1077)).toEqual(keptAt(row, 1077));
    expect(KEPT.catchTicks).toBe(48);
    expect(KEPT.restTicks).toBe(116);
  });
  it("goes without a jump: no tick's step is over 25 mm, the first and the last step of each leg are the smallest, and it is on the straight line of its leg", () => {
    let most = 0;
    for (let t = 1000; t < 1120; t++) most = Math.max(most, mm(keptAt(row, t), keptAt(row, t + 1)));
    expect(most).toBeLessThanOrEqual(25);
    expect(mm(keptAt(row, 1000), keptAt(row, 1001))).toBeLessThan(mm(keptAt(row, 1023), keptAt(row, 1024)));
    expect(mm(keptAt(row, 1047), keptAt(row, 1048))).toBeLessThan(mm(keptAt(row, 1023), keptAt(row, 1024)));
    expect(mm(keptAt(row, 1115), keptAt(row, 1116))).toBeLessThan(mm(keptAt(row, 1080), keptAt(row, 1081)));
    const at = keptAt(row, 1024);
    const whole = mm(row.source, KEPT.catchAt);
    expect(mm(row.source, at) + mm(at, KEPT.catchAt)).toBeCloseTo(whole, 6);
    console.log(`MEASURE the kept thing's largest step ${most.toFixed(1)} mm a tick (${(most * 0.06).toFixed(2)} m/s)`);
  });
  it("a row with no place it was taken from, or a tick that is no number, is at its rest", () => {
    expect(keptAt({ ...row, source: [Number.NaN, 0, 0] as Vec3 }, 1010)).toEqual(row.p);
    expect(keptAt(row, Number.NaN)).toEqual(row.p);
  });
});

describe("where it rests", () => {
  it("the first on the rail at his far side, (-0.459, felt + 0.05, -0.321): over the rail, 1.3 m from the player's seat, nearer Vince's seat than any other; each further one 8 degrees on toward Sal and 70 mm or more from the last", () => {
    const first = keptRestOf(0, TABLE.feltY);
    expect(first[0]).toBeCloseTo(-0.4587, 3);
    expect(first[1]).toBeCloseTo(TABLE.feltY + 0.05, 9);
    expect(first[2]).toBeCloseTo(-0.3212, 3);
    const out = Math.hypot(first[0], first[2]);
    expect(out).toBeGreaterThan(TABLE.feltRadius);
    expect(out).toBeLessThan(TABLE.radius);
    const to = (seat: keyof typeof SEATS) => Math.hypot(first[0] - SEATS[seat].at[0], first[2] - SEATS[seat].at[1]);
    expect(to("You")).toBeGreaterThan(1.2);
    expect(to("Vince")).toBeLessThan(Math.min(to("Sal"), to("Donnie"), to("You")));
    for (let n = 1; n < 5; n++) {
      const a = keptRestOf(n - 1, TABLE.feltY);
      const b = keptRestOf(n, TABLE.feltY);
      expect(mm(a, b)).toBeGreaterThanOrEqual(70);
      expect(b[2]).toBeLessThan(a[2]);
      expect(Math.hypot(b[0] - SEATS.You.at[0], b[2] - SEATS.You.at[1])).toBeGreaterThan(1.2);
    }
  });
});

describe("the drawer's list", () => {
  const thing = (where: Thing["where"]): Thing => ({ id: "bought.1", kind: "hairspray", p: [9, 9, 9], q: [0, 0, 0, 1], v: [1, 1, 1], w: [1, 1, 1], asleep: false, heldBy: null, where, owner: "You", data: {} }) as Thing;
  it("a kept thing that is away in the table is put in the list at keptAt of the tick drawn, still and in no hand; one not away, one in the list already, or a full list: not put", () => {
    const list: Thing[] = [];
    expect(placeKeptInList(list, [row], [thing("away")], 1048, 10)).toBe(1);
    expect(list[0]!.p).toEqual([-0.45, 1.0, 0.26]);
    expect(list[0]!.v).toEqual([0, 0, 0]);
    expect(list[0]!.heldBy).toBeNull();
    expect(placeKeptInList(list, [row], [thing("away")], 1048, 10)).toBe(0);
    expect(placeKeptInList([], [row], [thing("table")], 1048, 10)).toBe(0);
    expect(placeKeptInList([], [row], [thing("away")], 1048, 0)).toBe(0);
    expect(placeKeptInList([], [], [thing("away")], 1048, 10)).toBe(0);
  });
});
