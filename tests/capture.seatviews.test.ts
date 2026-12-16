// The views from the seat that the kit names by unit (kit/07-QUALITY-BAR.md, the table of stills), as
// src/capture/views.ts holds them: cameras alone, so their framing is arithmetic and needs no browser.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { CLOSE_FILL, closeOf, gameViewNames, gameViews, restingWrists, seatViews, viewAround, viewHolding, type ViewNumbers } from "../src/capture/views";
import { seenIn } from "../src/scenes/room/views";
import { CRATE, SIDE_TABLE, eyesOf } from "../src/scenes/table/layout";
// @ts-expect-error a plain module of the tools
import { FIXED_TEST_VIEWS } from "../tools/lib/unitstills-plan.mjs";

const WIDE = 16 / 9;
const seen = (v: ViewNumbers, p: Readonly<Vec3>, aspect = WIDE) => seenIn({ from: v.from, to: v.aim, fovDegrees: v.fovDegrees, aspect }, p);
const MEN = ["Sal", "Vince", "Donnie"] as const;

describe("the views from the seat named by unit", () => {
  it("are in the game's list after the six that were there, each with whole numbers", () => {
    expect(gameViewNames().slice(0, 6)).toEqual(["room.v1", "room.v2", "room.v3", "table.top", "table.player", "shop.things"]);
    for (const name of ["sal.seat", "vince.seat", "donnie.seat", "hands.seat", "sal.close", "vince.close", "donnie.close", "table.side", "table.crate"]) {
      const v = gameViews[name];
      expect(v, name).toBeDefined();
      expect(v).toBe(seatViews[name]);
      for (const n of [...v.from, ...v.aim, ...v.up, v.fovDegrees]) expect(Number.isFinite(n), name).toBe(true);
      expect(v.fovDegrees, name).toBeGreaterThan(10);
      expect(v.fovDegrees, name).toBeLessThanOrEqual(config.formats.seatFovDegrees);
      expect(v.from, name).toEqual(gameViews["room.v1"].from);
    }
  });

  it("names every fixed test view of the kit, so tools/unitstills.mjs can make all seven", () => {
    for (const view of Object.values(FIXED_TEST_VIEWS as Record<string, string>)) expect(gameViewNames(), view).toContain(view);
  });

  it("sal.seat, donnie.seat and vince.seat are the room's V1, V2 and V3 under the man's name", () => {
    expect(gameViews["sal.seat"]).toEqual(gameViews["room.v1"]);
    expect(gameViews["donnie.seat"]).toEqual(gameViews["room.v2"]);
    expect(gameViews["vince.seat"]).toEqual(gameViews["room.v3"]);
    // the man each is named for is in its picture, and Sal in the middle of his
    expect(seen(gameViews["sal.seat"], eyesOf("Sal")).inside).toBe(true);
    expect(Math.abs(seen(gameViews["sal.seat"], eyesOf("Sal")).x)).toBeLessThan(0.05);
    expect(seen(gameViews["donnie.seat"], eyesOf("Donnie")).inside).toBe(true);
    expect(seen(gameViews["vince.seat"], eyesOf("Vince")).inside).toBe(true);
  });

  it("hands.seat looks straight ahead at the angle of the eyes, the three men above and both wrists below", () => {
    const v = gameViews["hands.seat"];
    expect(v.fovDegrees).toBe(config.formats.seatFovDegrees);
    expect(v.aim[0]).toBeCloseTo(v.from[0], 9);
    const sal = seen(v, eyesOf("Sal"));
    const wrists = seen(v, restingWrists());
    expect(sal.x).toBeCloseTo(0, 9);
    expect(sal.y).toBeGreaterThan(0.3);
    expect(wrists.y).toBeCloseTo(-sal.y, 9);
    for (const m of MEN) expect(seen(v, eyesOf(m)).inside, m).toBe(true);
    // lower than V1, where the resting wrists are at the picture's very edge
    expect(v.aim[1]).toBeLessThan(gameViews["room.v1"].aim[1]);
    expect(Math.abs(seen(gameViews["room.v1"], restingWrists()).y)).toBeGreaterThan(Math.abs(wrists.y) + 0.2);
    // the hands of a played hand, at rest and holding the fan up (wrists read from hand.whole, seed 1987)
    for (const p of [[-0.14, 0.825, 0.52], [0.14, 0.825, 0.52], [0.321, 0.95, 0.606]] as Vec3[]) {
      const s = seen(v, p);
      expect(s.inside).toBe(true);
      expect(s.y).toBeLessThan(-0.3);
      expect(Math.abs(s.y)).toBeLessThan(0.75);
    }
  });

  it("a close view holds the top of the man's head and the felt where he holds his cards, in a wide and in a square picture", () => {
    for (const m of MEN) {
      const v = gameViews[`${m.toLowerCase()}.close`];
      const { high, low } = closeOf(m);
      for (const aspect of [WIDE, 1]) {
        const h = seen(v, high, aspect);
        const l = seen(v, low, aspect);
        expect(h.inside && l.inside, `${m} at ${aspect}`).toBe(true);
        expect(h.y).toBeGreaterThan(0.6);
        expect(h.y).toBeLessThanOrEqual(CLOSE_FILL + 1e-9);
        expect(l.y).toBeCloseTo(-h.y, 9);
        expect(seen(v, eyesOf(m), aspect).inside).toBe(true);
      }
      // closer than the wide view the same man is judged in
      expect(v.fovDegrees).toBeLessThan(config.formats.seatFovDegrees * 0.7);
    }
    const sal = gameViews["sal.close"];
    expect(seen(sal, closeOf("Sal").high).y).toBeCloseTo(CLOSE_FILL, 9);
  });

  it("table.side and table.crate hold the whole top and what stands on it in the middle of a square picture", () => {
    for (const [name, box] of [["table.side", SIDE_TABLE], ["table.crate", CRATE]] as const) {
      const v = gameViews[name];
      let reach = 0;
      for (const y of [box.top, box.top + 0.3]) {
        for (const x of [box.x0, box.x1]) {
          for (const z of [box.z0, box.z1]) {
            const s = seen(v, [x, y, z], 1);
            expect(s.depth, name).toBeGreaterThan(0);
            reach = Math.max(reach, Math.abs(s.x), Math.abs(s.y));
          }
        }
      }
      expect(reach, name).toBeCloseTo(CLOSE_FILL, 9);
      // the middle of the top is near the picture's middle
      const mid = seen(v, [(box.x0 + box.x1) / 2, box.top, (box.z0 + box.z1) / 2], 1);
      expect(Math.abs(mid.x)).toBeLessThan(0.3);
      expect(Math.abs(mid.y)).toBeLessThan(0.5);
    }
    // the side table is on the player's right and the crate on his left
    expect(gameViews["table.side"].aim[0]).toBeGreaterThan(0);
    expect(gameViews["table.crate"].aim[0]).toBeLessThan(0);
  });

  it("the two rules of a camera: halfway between two points, and around some points", () => {
    const v = viewHolding([0, 1, 0], [0, 2, -2], [0, 0, -2], { fill: 0.5 });
    expect(v.aim[1]).toBeCloseTo(1, 9);
    expect(seen(v, [0, 2, -2]).y).toBeCloseTo(0.5, 9);
    expect(seen(v, [0, 0, -2]).y).toBeCloseTo(-0.5, 9);
    expect(viewHolding([0, 1, 0], [0, 2, -2], [0, 0, -2], { fovDegrees: 33 }).fovDegrees).toBe(33);
    const a = viewAround([0, 0, 0], [[-1, 0, -4], [1, 0, -4], [0, 0.5, -4], [0, -0.5, -4]], 0.5);
    expect(a.aim).toEqual([0, 0, -4]);
    expect(seen(a, [1, 0, -4], 1).x).toBeCloseTo(0.5, 9);
    expect(seen(a, [0, 0.5, -4], 1).y).toBeCloseTo(0.25, 9);
  });
});
