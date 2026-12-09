// SCRATCH, NOT COMMITTED TO THE LINE (a read before the build of kit/notes/shop/PRINT-PICTURE-BARS.md, no build):
// (3) does the press "lamp.chain" in a night's script put the lamp out, and how the level goes by ticks;
// and what a print's thing carries: its id, its data, the tick it is first in the room against the snap's tick,
// and the world's rows of prints beside the things, after 8 shots. No src line is changed; this file is copied
// into tests/, run and taken out.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";

const HZ = config.clock.tickHz;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const EVERY = Math.round(config.shop.cameraRechargeSeconds * HZ) + 30;

describe("SCRATCH PRINT, NO BAR: the lamp's press and a print's thing", () => {
  it("prints", () => {
    const script: { tick: number; presses: string[] }[] = [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: 300, presses: ["lamp.chain"] }];
    for (let i = 0; i < 8; i++) script.push({ tick: 600 + i * EVERY, presses: [SNAP] });
    const n = startNight({ preset: "night.later", script });
    const w = n.engine.world;
    const seen = new Map<string, number>();
    const lamp: string[] = []; let last = "";
    while (w.tick < 600 + 8 * EVERY + 60) {
      n.engine.step(1);
      const t = w.tick;
      const l = w.room.lamp;
      const row = `on ${l.on} level ${l.level.toFixed(3)} pulls ${l.pulls} changedAt ${l.changedAt}`;
      if (row !== last && (t <= 300 + 4 || t % 20 === 0 || l.level === 0 || l.level === 1)) { lamp.push(`tick ${t}: ${row}`); last = row; }
      for (const th of w.things.list) if (th && th.kind === "print" && th.where !== "away" && !seen.has(th.id)) { seen.set(th.id, t); console.log(`PRINT a print's thing first in the room at tick ${t}: id ${th.id}, where ${th.where}, data ${JSON.stringify(th.data ?? null)}, owner ${th.owner}; the world's rows then: ${w.shop.prints.map((p) => `${p.id} tick ${p.tick} developedAt ${p.developedAt}`).join("; ")}; flashTick ${w.shop.flashTick}`); }
      if ((t - 600) % EVERY === 0 && t >= 600 && t <= 600 + 7 * EVERY) console.log(`PRINT at the state of tick ${t} (a snap pressed on tick ${t}): rows ${w.shop.prints.map((p) => `${p.id}@${p.tick}`).join(" ")}; print things in the room ${w.things.list.filter((th) => th && th.kind === "print" && th.where !== "away").map((th) => th.id).join(" ")}`);
    }
    console.log(`PRINT the lamp (lamp.chain pressed on tick 300):\n  ${lamp.slice(0, 40).join("\n  ")}`);
    console.log(`PRINT at the end, tick ${w.tick}: rows ${w.shop.prints.map((p) => `${p.id}@${p.tick}`).join(" ")}; print things in the room ${w.things.list.filter((th) => th && th.kind === "print" && th.where !== "away").map((th) => `${th.id}(${th.where})`).join(" ")}; away ${w.things.list.filter((th) => th && th.kind === "print" && th.where === "away").map((th) => th.id).join(" ") || "none in the list"}`);
    expect(true).toBe(true);
  }, 120_000);
});
