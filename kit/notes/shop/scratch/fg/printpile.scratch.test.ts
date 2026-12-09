// SCRATCH, NOT COMMITTED TO THE LINE (the lead's B5162 (6)): where the prints and the player's glass stand, one
// night (preset night.later, the camera bought first and shot seven times at rest). Copied into tests/ as
// zz.printpile.scratch.test.ts, run and taken out. No src line is changed.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { kindOf } from "../src/scenes/table/kinds";

const HZ = config.clock.tickHz;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const EVERY = Math.round(config.shop.cameraRechargeSeconds * HZ) + 30;
describe("SCRATCH PRINT", () => {
  it("the pile and the glass", () => {
    const script: { tick: number; presses: string[] }[] = [{ tick: 30, presses: ["shop.buy:camera"] }];
    for (let i = 0; i <= config.shop.printsKept; i++) script.push({ tick: 600 + i * EVERY, presses: [SNAP] });
    const n = startNight({ preset: "night.later", script });
    const w = n.engine.world;
    const g0 = w.things.list.find((t) => t.id === "glass.You");
    console.log("START glass.You", g0?.where, g0?.p.map((x) => x.toFixed(4)).join(" "), "kind size", g0 ? kindOf(g0.kind).size : null, "print size", kindOf("print").size, "camera size", kindOf("camera").size);
    const seen = new Set<string>();
    while (w.tick < 600 + 7 * EVERY + 600) {
      n.engine.step(1);
      const cam = w.things.list.find((t) => t.data?.item === "camera" && t.where !== "away");
      if (cam && !seen.has("cam")) { seen.add("cam"); console.log(`tick ${w.tick} camera first in the room ${cam.where} ${cam.p.map((x) => x.toFixed(4)).join(" ")}`); }
      for (const t of w.things.list) {
        if (t.kind !== "print" || t.where === "away") continue;
        const g = w.things.list.find((o) => o.id === "glass.You");
        if (!seen.has(t.id)) { seen.add(t.id); console.log(`tick ${w.tick} ${t.id} made ${t.where} p ${t.p.map((x) => x.toFixed(4)).join(" ")}; gap to glass.You ${g ? (gapBetween(footprintOf(t), footprintOf(g)) * 1000).toFixed(2) : "?"} mm; glass ${g?.where} ${g?.p.map((x) => x.toFixed(4)).join(" ")}; camera ${cam?.where} ${cam?.p.map((x) => x.toFixed(4)).join(" ")}`); }
      }
    }
    const g = w.things.list.find((o) => o.id === "glass.You")!;
    const prints = w.things.list.filter((t) => t.kind === "print" && t.where !== "away");
    console.log("END glass.You", g.where, g.p.map((x) => x.toFixed(4)).join(" "), "footprint", JSON.stringify(footprintOf(g).map((c) => c.map((x) => Number(x.toFixed(4))))));
    for (const t of prints) console.log("END", t.id, t.where, t.p.map((x) => x.toFixed(4)).join(" "), "footprint", JSON.stringify(footprintOf(t).map((c) => c.map((x) => Number(x.toFixed(4))))), "gap to glass mm", (gapBetween(footprintOf(t), footprintOf(g)) * 1000).toFixed(2));
    expect(prints.length).toBeGreaterThan(0);
  }, 600_000);
});
