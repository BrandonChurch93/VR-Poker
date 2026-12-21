import { expect, it } from "vitest";
import { rideOf } from "../../src/faces/names";

it("Vince keeps the ordinary additive ride on non-laugh stretches, including F1.29 onset", () => {
  const ride = { vince_toothpickBite: [0, 0, 0], mouthStretchLeft: [0.001, 0, 0] };
  for (const stretch of [0.001, 12/255, 33/255, 45/255]) {
    const at = (l: number, r: number, s: number) => rideOf([0,0,0], ride, {
      mouthSmileLeft: l, mouthSmileRight: r, mouthStretchLeft: s, mouthStretchRight: s, jawOpen: 5/255,
    });
    const held = at(0,0,0);
    for (const [l,r] of [[0,0],[0,1],[1,0]]) {
      const p = at(l,r,stretch);
      expect(p[0]-held[0]).toBeCloseTo(stretch*0.001, 12);
      expect(p.slice(1)).toEqual(held.slice(1));
    }
    expect(at(1,1,stretch)[1]).toBeLessThan(held[1]);
  }
});
