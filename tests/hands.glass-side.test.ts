import { expect, it } from "vitest";
import type { Vec3 } from "../src/core/world";
import { keepOut } from "../src/hands/system";
import type { ThingShape } from "../src/hands/port";
import { handsTuning } from "../src/hands/tuning";
import { config } from "../src/core/config";

const dt = 1 / config.clock.tickHz;
const budget = handsTuning.catchUpMetresPerSecond * dt;
const glass = (id: string, p: Vec3): ThingShape => ({
  id, p, q: [0, 0, 0, 1], kind: "glass", radius: .039, halfHeight: .0425, flat: false, where: "table"
});
const other = glass("glass.You", [0, .7825, 0]);
const keep = (from: Vec3, to: Vec3, support = other) => keepOut(to, [
  { d: [0, 0, 0], r: .039, below: .0425, glass: { shape: glass("bought.1", from), supports: [support] } }
], .74, .6, []).p;
const travel = (a: Vec3, b: Vec3) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
const clear = (p: Vec3) => Math.hypot(p[0], p[2]) >= .078 / Math.cos(Math.PI / 16) || p[1] >= .8675 - 1e-7;

it("a glass reaching the side of another does not jump onto the rim, from every bearing", () => {
  for (let i = 0; i < 64; i++) {
    const angle = i * Math.PI / 32;
    const at = (r: number, y: number): Vec3 => [r * Math.cos(angle), y, r * Math.sin(angle)];
    let p = at(.08, .7825);
    for (const request of [at(.077,.783), at(.060,.799), at(.041,.8185), at(.041,.848), at(.041,.875), at(.041,.885)]) {
      const next = keep(p, request);
      expect(travel(p,next)).toBeLessThanOrEqual(budget);
      expect(next[1]).toBeCloseTo(request[1], 7);
      for (let j = 0; j <= 16; j++) expect(clear(p.map((x,k) => x + (next[k]-x) * j/16) as Vec3)).toBe(true);
      p = next;
    }
    expect(p).toEqual(at(.041,.885));
  }
});
it("a glass lowered from directly above settles on the other rim without sliding sideways", () => {
  const p = keep([0,.881,0], [0,.856,0]);
  expect(p[0]).toBe(0); expect(p[2]).toBe(0); expect(p[1]).toBeCloseTo(.8675, 7);
});
it("the player's bill roll still supports the glass without moving", () => {
  const roll: ThingShape = { ...other, id:"roll.You.0", kind:"roll", radius:.033, halfHeight:.027, p:[-.165,.767,.292], rollHalf:[.033,.027] };
  const p = keep([-.108,.841,.318],[-.108,.7865,.318],roll);
  expect(p[1]).toBeCloseTo(.8365,7);
  expect(roll.p).toEqual([-.165,.767,.292]);
});
