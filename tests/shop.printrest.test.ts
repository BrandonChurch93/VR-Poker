// WHERE THE CAMERA'S PRINTS COME TO REST (the lead's B5192 (4), Dec 9, 2026): "the camera bought in a played
// night; each print at rest outside the outline of glass.You".
//
// The shop names a print in world.shop.made and the table makes the thing (`makeMade`, src/scenes/table/bought.ts:
// beside the camera, off the end of its longest side that is nearer the player). This row is the shop's: it plays
// the whole night through every system (startNight), buys the camera, shoots it as the camera's row of
// tests/shop.made.test.ts does (the same script: the buy at tick 30, the first shot at tick 600, a shot every
// recharge and 30 ticks, shop.printsKept and one shots) and reads each print the night keeps where it lies, by the
// table's own measure (footprintOf and gapBetween, src/scenes/table/landing.ts), against the player's own glass.
//
// FOUND by a print of the shop's builder, 10:08 AM MT, Dec 9, 2026, on the joiner's 4c7230e3 (night.later; the same
// in night.first and hand.deal, seeds 1987 and 2): the camera rests where it is served, 0.2100 0.7875 0.1300; each
// print is made at 0.2100 0.7855 0.2555 and rests on the felt with its outline (x 0.166 to 0.254, z 0.202 to 0.309)
// 20.8 mm inside the outline of glass.You (0.2380 0.7825 0.3280, 78 mm across), which does not move.
// The mend is the table's (the first table's builder's trial, agent/blender-table-trial-madeplace). Prints may lie
// one on another (the lead's B5192 (4)): the pile is not read here.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";

const HZ = config.clock.tickHz;
const use = (action: Record<string, unknown>): string => `shop.use:${JSON.stringify(action)}`;
const xyz = (p: readonly number[]): string => p.map((n) => n.toFixed(4)).join(" ");
const mm = (m: number): string => (m * 1000).toFixed(1);

describe("where the camera's prints come to rest", () => {
  it("the camera bought in a played night and shot until its prints kept are full and one more: each print the night keeps lies at rest on the table outside the outline of glass.You", () => {
    // The script of the camera's row of tests/shop.made.test.ts, to the tick.
    const every = Math.round(config.shop.cameraRechargeSeconds * HZ) + 30;
    const shots = config.shop.printsKept + 1;
    const script = [{ tick: 30, presses: ["shop.buy:camera"] }];
    for (let i = 0; i < shots; i++) script.push({ tick: 600 + i * every, presses: [use({ item: "camera", kind: "snap", centerMan: null })] });
    const night = startNight({ preset: "night.later", script });
    const w = night.engine.world;
    const glassAtStart = w.things.list.find((t) => t && t.id === "glass.You");
    expect(glassAtStart, "the player's own glass is in the room when the night starts").toBeTruthy();
    const glassWas = xyz(glassAtStart!.p);
    const inRoom = (): Thing[] => w.things.list.filter((t) => !!t && t.where !== "away");
    const printsOf = (): Thing[] => inRoom().filter((t) => t.kind === "print" && typeof t.data?.made === "string");
    const stands = (): string => printsOf().map((t) => `${t.id} ${t.where} ${xyz(t.p)}`).join("|");
    // As long as that row plays, then one period of the shots more for the last print to come to rest.
    night.engine.step(600 + shots * every + 60);
    let before = stands();
    let stillFor = 0;
    for (let i = 0; i < every && stillFor < HZ; i++) {
      night.engine.step(1);
      const now = stands();
      stillFor = now === before ? stillFor + 1 : 0;
      before = now;
    }
    const camera = inRoom().find((t) => t.data?.item === "camera");
    const glass = inRoom().find((t) => t.id === "glass.You");
    const prints = printsOf();
    const others = inRoom().filter((t) => t.kind !== "print" && t.where === "table");
    const rows = prints.map((t) => {
      const toGlass = glass ? gapBetween(footprintOf(t), footprintOf(glass)) : NaN;
      let least = Infinity;
      let leastOf = "";
      for (const o of others) {
        const gap = gapBetween(footprintOf(t), footprintOf(o));
        if (gap < least) { least = gap; leastOf = `${o.id} (${o.kind})`; }
      }
      const outline = footprintOf(t);
      const xs = outline.map((c) => c[0]);
      const zs = outline.map((c) => c[1]);
      return { id: t.id, where: t.where, p: xyz(t.p), toGlass, least, leastOf, outline: `x ${Math.min(...xs).toFixed(3)} to ${Math.max(...xs).toFixed(3)}, z ${Math.min(...zs).toFixed(3)} to ${Math.max(...zs).toFixed(3)}` };
    });
    const leastToGlass = rows.reduce((a, r) => Math.min(a, r.toGlass), Infinity);
    const told =
      `tick ${w.tick}; the camera ${camera ? `${camera.where} ${xyz(camera.p)}` : "not in the room"}; glass.You ${glass ? `${glass.where} ${xyz(glass.p)}` : "not in the room"} (at the start ${glassWas}); ` +
      `${prints.length} prints kept, still for ${stillFor} ticks; the least gap from a print's outline to glass.You's ${mm(leastToGlass)} mm; ` +
      rows.map((r) => `${r.id} ${r.where} ${r.p} (${r.outline}): ${mm(r.toGlass)} mm to glass.You, ${mm(r.least)} mm to the nearest thing on the table that is not a print, ${r.leastOf}`).join("; ");
    console.log(`MEASURED ${told}`);
    // The guards: the row reads what it says it reads.
    expect(camera, told).toBeTruthy();
    expect(camera!.where, told).toBe("table");
    expect(glass, told).toBeTruthy();
    expect(glass!.where, told).toBe("table");
    expect(prints, told).toHaveLength(config.shop.printsKept);
    expect(w.shop.prints, told).toHaveLength(config.shop.printsKept);
    expect(stillFor, told).toBe(HZ);
    for (const r of rows) expect(r.where, told).toBe("table");
    // The bar: each print at rest outside the outline of glass.You.
    for (const r of rows) expect(r.toGlass, `${r.id}: ${told}`).toBeGreaterThan(0);
  });
});
