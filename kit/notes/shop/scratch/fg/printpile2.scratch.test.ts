// SCRATCH, NOT COMMITTED TO THE LINE (B5162 (6), the print of Mail 178 (C) made wider): where the camera's prints
// come to rest against every other thing on the table, over presets and seeds. Copied into tests/ as
// zz.printpile2.scratch.test.ts, run and taken out. No src line is changed.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";

const HZ = config.clock.tickHz;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const EVERY = Math.round(config.shop.cameraRechargeSeconds * HZ) + 30;
const f = (p: readonly number[]): string => p.map((x) => x.toFixed(4)).join(" ");
const NIGHTS: [string, number][] = [["night.later", 1987], ["night.later", 2], ["night.first", 1987], ["night.first", 2], ["hand.deal", 1987], ["hand.whole", 1987]];
describe("SCRATCH PRINT, NO BAR", () => {
  it("the prints at rest against every other thing on the table", () => {
    for (const [preset, seed] of NIGHTS) {
      let told = "";
      try {
        const script: { tick: number; presses: string[] }[] = [{ tick: 30, presses: ["shop.buy:camera"] }];
        for (let i = 0; i < 3; i++) script.push({ tick: 600 + i * EVERY, presses: [SNAP] });
        const n = startNight({ preset, seed, script } as never);
        const w = n.engine.world;
        const start = w.tick;
        while (w.tick < start + 600 + 3 * EVERY + 300) n.engine.step(1);
        const list = w.things.list.filter((t) => t && t.where !== "away");
        const cam = list.find((t) => t.data?.item === "camera");
        const prints = list.filter((t) => t.kind === "print");
        const lines: string[] = [];
        for (const t of prints) {
          const on = list.filter((o) => o !== t && o.kind !== "print" && o.where === t.where && !(gapBetween(footprintOf(t), footprintOf(o)) > 0));
          lines.push(`${t.id} ${t.where} ${f(t.p)} outline on: ${on.map((o) => `${o.id} (${o.kind}, ${f(o.p)})`).join("; ") || "nothing"}`);
        }
        told = `started at tick ${start}, read at ${w.tick}; over ${w.game.over}; camera ${cam ? `${cam.where} ${f(cam.p)}` : "not in the room"}; prints ${prints.length}: ${lines.join(" | ") || "none"}`;
      } catch (e) { told = `THREW ${(e as Error).message.slice(0, 200)}`; }
      console.log(`PRINT ${preset} seed ${seed}: ${told}`);
    }
    expect(true).toBe(true);
  }, 600_000);
});
