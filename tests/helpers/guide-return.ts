import { expect } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import type { Thing, ThingsSlice } from "../../src/core/world";
import { grabNear, hold, insideReach, placeOf } from "../../src/scenes/table";

const limit = Math.round(config.shop.returnSeconds * clockNumbers().tickHz);

/** Begin on the first settled tick, not after the sweep on the next tick.
 * These worlds have a clear home for each guide. Watch another full return
 * window after the deadline so a second pickup cannot hide in the end pose. */
export const checkSettledGuide = (things: ThingsSlice, t: Thing, step: () => void) => {
  const landed = [...t.p];
  const away = !insideReach([t.p[0], t.p[2]]);
  const home = placeOf(t.kind).at;
  const label = `${t.id} at ${landed.join(", ")}`;
  expect([t.where, t.data.on, t.heldBy, t.asleep, !!t.data.path], label).toEqual(["table", "felt", null, true, false]);
  expect(things.happened.some(e => e.id === t.id && e.what === "came_back"), label).toBe(false);
  let back = 0, held = 0, airborne = 0, arrival = 0, longest = 0;
  for (let k = 1; k <= 2 * limit; k++) {
    const [x, y, z] = t.p;
    step();
    longest = Math.max(longest, 1000 * Math.hypot(t.p[0] - x, t.p[1] - y, t.p[2] - z));
    for (const event of things.happened) {
      if (event.id !== t.id || event.what !== "came_back") continue;
      expect(event.at, label).toEqual(landed);
      expect(["Sal", "Vince", "Donnie"], label).toContain(event.on);
      back++;
    }
    if (t.where === "man") held++;
    if (t.where === "air") airborne++;
    const resting = t.where === "table" && t.data.on === "felt" && t.asleep && !t.data.path && t.heldBy === null;
    if (away && !arrival && resting && t.p[0] === home[0] && t.p[2] === home[1]) arrival = k;
    if (!away || arrival) {
      const [tx, tz] = away ? home : [landed[0], landed[2]];
      if (!resting || t.p[0] !== tx || t.p[1] !== landed[1] || t.p[2] !== tz)
        throw new Error(`${label}: guide moved after settling at tick ${k}: ${t.where} ${t.p}`);
    }
  }
  expect(longest, `${label}: mm per tick`).toBeLessThanOrEqual(60);
  expect(back, label).toBe(away ? 1 : 0);
  if (away) {
    expect(held, label).toBeGreaterThan(1);
    expect(airborne, label).toBeGreaterThan(0);
    expect(arrival, label).toBeGreaterThan(0);
    expect(arrival, label).toBeLessThanOrEqual(limit);
  }
  // Only after both windows: a guide that looks home but is still reserved
  // by a return path or cannot be picked up at its centre has not come back.
  expect(grabNear(things, t.p), label).toBe(t.id);
  expect(hold(things, t.id, "left", { p: [...t.p], q: [...t.q] }), label).toBe(true);
  expect(t.heldBy, label).toBe("left");
  return { back, arrival, longest };
};
