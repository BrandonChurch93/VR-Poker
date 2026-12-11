// A reading probe, not a test of the repo: seed 14 stepped to tick 6,062 as tests/table.keysask.test.ts steps it
// (its own lines for the night and the copy of the keys). Added: on every world tick from 6,000 to 6,060 the
// search of keys_lost is asked afresh on a new copy (keysLost, the same call as on the asked tick) and its
// answer printed, with the nearest thing to the keys' outline at the usual place. Nothing of src is changed.
import { describe, expect, it } from "vitest";
import type { Thing, ThingsSlice } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { keysLost, takenPoint } from "../src/scenes/table/keysend";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";

const DEALER = config.game.dealer as ManName;
const USUAL: [number, number] = [-0.08298, -0.45951];
const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(1) : "none");
const listWith = (things: ThingsSlice, copy: Thing): ThingsSlice => ({ ...things, list: things.list.map((t) => (t && t.kind === "keys" ? copy : t)), made: { ...things.made }, happened: [] });

describe("zz once", () => {
  it("seed 14, ticks 6,000 to 6,060: the answer of an ask made afresh on each tick", async () => {
    await readTheList();
    const n = startNight({ preset: "night.first", seed: 14, mode: "capture", autoplay: true });
    const world = n.engine.world;
    const point = takenPoint(DEALER);
    let last = "";
    for (let i = 0; i < 400_000 && !world.game.over && world.tick < 6062; i++) {
      n.engine.step(1);
      if (world.tick < 6000 || world.tick > 6060) continue;
      const things = world.things;
      const real = things.list.find((t) => t && t.kind === "keys")!;
      const data = { ...real.data, spot: "pot", toX: real.p[0], toZ: real.p[2] } as Thing["data"];
      for (const key of ["path", "letGo", "takeX", "takeZ"]) delete data[key];
      const copy = { ...real, p: [...real.p], q: [...real.q], data, owner: null, where: "table", heldBy: null } as Thing;
      const t0 = performance.now();
      keysLost(listWith(things, copy), DEALER);
      const ms = performance.now() - t0;
      const got = typeof copy.data.takeX === "number" && typeof copy.data.takeZ === "number" ? ([copy.data.takeX, copy.data.takeZ] as [number, number]) : null;
      const own = footprintOf({ ...copy, p: [USUAL[0], copy.p[1], USUAL[1]] } as Thing);
      let near = Infinity, nearId = "", nearHow = "";
      for (const t of things.list) {
        if (!t || t.kind === "keys" || t.where === "away" || t.where === "man") continue;
        const g = gapBetween(own, footprintOf(t));
        if (g < near) { near = g; nearId = t.id; nearHow = `${t.where}${t.data.path === true ? ", on a path" : ""}${t.heldBy ? ", held" : ""}, spot ${String(t.data.spot)}`; }
      }
      const said = got ? `(${mm(got[0])}, ${mm(got[1])}), ${mm(Math.hypot(got[0] - point[0], got[1] - point[1]))} mm from his point` : "none";
      const line = `${said}; nearest to the keys' outline at the usual place: ${nearId} ${mm(near)} mm (${nearHow})`;
      console.log(`ZZK world tick ${world.tick} (table tick ${world.tick - 1}) ask ${ms.toFixed(3)} ms${line === last ? ": as the tick before" : `: ${line}`}`);
      last = line;
    }
    expect(world.tick).toBeGreaterThanOrEqual(6060);
  }, 60000);
});
