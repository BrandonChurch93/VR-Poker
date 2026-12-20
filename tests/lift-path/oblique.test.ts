import assert from "node:assert/strict";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Vec3 } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { HOME_WAY } from "../../src/scenes/table/cards";
import { kindOf } from "../../src/scenes/table/kinds";
import { FLOOR } from "../../src/scenes/table/landing";
import { CRATE, SEAT_HEIGHT_M, SIDE_TABLE, TABLE } from "../../src/scenes/table/layout";
import { moneyOf } from "../../src/scenes/table/money";
import { MEN_SOLIDS } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

const [width, thickness, depth] = kindOf("stack").size;
const corner = Math.hypot(width, depth) / 2;
const furniture = [SIDE_TABLE, CRATE, { ...FLOOR.chairBuilt, top: SEAT_HEIGHT_M }];

// Bound the entire swept chord, not just the two poses. Use the closest
// point for cylinders and a containing rectangle for the flat sweep.
function checkSweep([x, y, z]: Vec3, [u, v, w]: Vec3) {
  const dx = u - x, dz = w - z, squared = dx * dx + dz * dz;
  const nearest = (cx: number, cz: number) => {
    const f = squared ? Math.min(1, Math.max(0, ((cx - x) * dx + (cz - z) * dz) / squared)) : 0;
    return Math.hypot(x + f * dx - cx, z + f * dz - cz);
  };
  const bottom = Math.min(y, v) - thickness / 2;
  assert(bottom >= 0);
  for (const m of MEN_SOLIDS) assert(nearest(m.x, m.z) >= m.r + corner);
  if (bottom < TABLE.feltY + TABLE.railRise) assert(nearest(0, 0) >= TABLE.radius + corner);
  for (const b of furniture) if (bottom < b.top) {
    const gx = Math.max(0, b.x0 - Math.max(x, u), Math.min(x, u) - b.x1);
    const gz = Math.max(0, b.z0 - Math.max(z, w), Math.min(z, w) - b.z1);
    assert(Math.hypot(gx, gz) >= corner);
  }
  return Math.hypot(dx, v - y, dz);
}

it("takes the real right-hand ten past the side table within the existing forty steps", async () => {
  await readTheList();
  const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const w = engine.world, controls = scriptedHands(config, tablePort, engine.ctx.random, []);
  const source: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1, at: (t, world) => controls.at(t, world),
  };
  setSource(source);
  let id = "", held = false, released = false, pickup = -1, launch = -1;
  let floor: Vec3 | undefined;
  const poses: Vec3[] = [];
  for (let i = 0; i < 1700; i++) {
    engine.step(1);
    const v = w.game.view;
    if (!id) {
      if (v?.stage !== "before_draw" || !v.potDollars || w.things.list.filter(o => o.kind === "card" &&
        o.owner === "You" && o.asleep && o.data.spot === "row" && !o.data.path).length !== 5) continue;
      const pile = moneyOf(w.things, "You").filter(o => o.kind === "stack" && o.where === "table" && o.asleep && !o.data.path);
      if (!pile.length) continue;
      id = pile.reduce((a, b) => b.p[1] > a.p[1] ? b : a).id;
      controls.add([{ do: "take", hand: "right", thing: id }, { do: "toss", hand: "right", toward: [1.4, 1.1] },
        { do: "rest", hand: "right" }]);
    }
    const piece = w.things.list.find(o => o.id === id)!;
    if (piece.heldBy === "right") held = true;
    else if (held) released = true;
    if (piece.where === "floor") floor = [...piece.p];
    for (const e of w.things.happened) if (e.id === id && e.what === "came_back") {
      assert(released && floor && pickup < 0 && e.on === "Donnie");
      pickup = w.tick;
      launch = Number(piece.data.pathT0);
    }
    if (pickup < 0) continue;
    if (piece.where === "air") {
      expect(w.tick).toBe(launch + 2); // World tick is one past the input processed.
      break;
    }
    assert(piece.where === "man" && piece.owner === "You" && !piece.heldBy);
    assert(piece.q[0] === 0 && piece.q[2] === 0); // flat throughout
    poses.push([...piece.p]);
  }
  expect(controls.skipped).toEqual([]);
  expect(poses).toHaveLength(41);
  expect(poses[0]).toEqual(floor);
  expect(poses.at(-1)).toEqual([0.497, 0.94, 0]);
  const steps = poses.slice(1).map((p, i) => checkSweep(poses[i], p));
  expect(Math.max(...steps)).toBeLessThanOrEqual(HOME_WAY.stepM);
});
