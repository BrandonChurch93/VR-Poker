// B12357 G3. The other hand stays put while the table finishes a gentle release.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Vec3 } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { LANDING } from "../src/scenes/table/landing";
import { letGo, LET_GO, stepGoWays } from "../src/scenes/table/letgo";
import { halfOf, makeThing, radiusOf } from "../src/scenes/table/things";

const felt = TABLE.feltY;
const release = (bought: boolean, other?: Vec3, at?: Vec3) => {
  const { things } = emptyWorld(config, 1987);
  makeThing(things, "house_card", [0.005, felt + 0.0005, 0.286]);
  const own = { id: "glass.You", data: { fill: 0.5 } };
  const spare = { id: "bought.1", data: { fill: 0.5, bought: "glass" } };
  const glass = makeThing(things, "glass", at ?? [-0.0122401, felt + 0.0445, 0.3617401], {
    ...(bought ? spare : own), where: "hand", owner: "You",
  });
  glass.heldBy = "left";
  const kept = other && makeThing(things, "glass", other, {
    ...(bought ? own : spare), where: "hand", owner: "You",
  });
  if (kept) kept.heldBy = "right";
  expect(letGo(things, glass, [0, 0, 0], [0, 0, 0], null, undefined, undefined, true)).toBe(true);
  const path: Vec3[] = [];
  for (let i = 0; glass.data.path && i < 100; i++) {
    stepGoWays(things);
    path.push([...glass.p]);
  }
  expect(glass).toMatchObject({ where: "table", heldBy: null, asleep: true, data: { fill: 0.5 } });
  expect(glass.p[1] - halfOf(glass)).toBeCloseTo(felt, 6);
  if (kept) expect(kept).toMatchObject({ where: "hand", heldBy: "right", p: other, data: { fill: 0.5 } });
  const gap = (p: Vec3) => kept ? Math.hypot(p[0] - kept.p[0], p[2] - kept.p[2]) - radiusOf(kept) - radiusOf(glass) : Infinity;
  const alongside = path.filter(p => kept && Math.abs(p[1] - kept.p[1]) < halfOf(kept) + halfOf(glass));
  return { path, end: glass.p, gap: gap(glass.p), closest: Math.min(...alongside.map(gap)) };
};

for (const bought of [false, true]) {
  it(`a low grip blocks the ${bought ? "replacement" : "original"} glass's route and landing, a raised grip does not`, () => {
    const clear = release(bought);
    const [x, y, z] = clear.end;
    expect(clear.path.length).toBeGreaterThan(0);
    const low = release(bought, [x, y + 0.03, z]);
    expect(low.gap).toBeGreaterThanOrEqual(LANDING.clearM - 1e-6);
    expect(low.closest).toBeGreaterThanOrEqual(LET_GO.standClearM - 1e-6);
    expect(release(bought, [x, y + 0.25, z]).path).toEqual(clear.path);
  });
}

it("rechecks the other grip at finger-open even 1 mm above a clear patch of felt", () => {
  const at: Vec3 = [0.26, felt + 0.0435, 0.27];
  expect(release(true, undefined, at).path).toHaveLength(0);
  const beside = release(true, [0.341, felt + 0.0725, 0.27], at);
  expect(beside.gap).toBeGreaterThanOrEqual(LANDING.clearM - 1e-6);
});
