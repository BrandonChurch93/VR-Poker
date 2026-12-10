import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { LANDING, TABLE, footprintOf, gapBetween, kindOf, landingQ, whyNotFree, freeGridPlaceNear, blockersOf } from "../src/scenes/table";
import type { Thing } from "../src/core/world";
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const mm = (v: number) => (v * 1000).toFixed(1);
it("print free", () => {
  const play = startNight({ preset: "night.later", script: [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: 600, presses: [SNAP] }] });
  const w = play.engine.world;
  let print: Thing | undefined;
  for (let i = 0; i < 700 && !(print && print.where !== "away"); i++) {
    play.engine.step(1);
    print = w.things.list.find((t) => t.kind === "print" && typeof t.data?.made === "string");
  }
  const camera = w.things.list.find((t) => t.id === print!.data.from)!;
  console.log(`FREE tick ${w.tick}: the print where the paper stood at (${mm(print!.p[0])}, ${mm(print!.p[2])}), underside ${mm(print!.p[1] - 0.00025 - TABLE.feltY)} mm over the felt; the camera at (${mm(camera.p[0])}, ${mm(camera.p[2])}); felt's radius ${mm(TABLE.feltRadius)}; LANDING.clearM ${mm(LANDING.clearM)}`);
  const q = landingQ(Math.PI / 2);
  const ghost = (x: number, z: number): Thing => ({ ...print!, p: [x, TABLE.feltY + 0.00025, z], q, data: { ...print!.data } });
  for (let d = 0; d <= 160; d += 10) {
    const x = print!.p[0] + d / 1000;
    console.log(`FREE ${d} mm further out along the slot's way, middle at (${mm(x)}, ${mm(print!.p[2])}): ${whyNotFree(w.things.list, ghost(x, print!.p[2])) ?? "free"}`);
  }
  for (const dz of [-150, -100, -50, 50, 100, 150]) {
    const x = print!.p[0] + 0.008;
    console.log(`FREE 8 mm out and ${dz} mm to the side, middle at (${mm(x)}, ${mm(print!.p[2] + dz / 1000)}): ${whyNotFree(w.things.list, ghost(x, print!.p[2] + dz / 1000)) ?? "free"}`);
  }
  const near = w.things.list.filter((g) => g !== print && g.where === "table" && Math.hypot(g.p[0] - print!.p[0], g.p[2] - print!.p[2]) < 0.25);
  const g0 = ghost(print!.p[0] + 0.008, print!.p[2]);
  for (const g of near) console.log(`FREE a thing within 250 mm: ${g.id} (${g.kind}) at (${mm(g.p[0])}, ${mm(g.p[2])}), top ${mm(g.p[1] + kindOf(g.kind).size[1] / 2 - TABLE.feltY)} mm over the felt, its outline ${mm(gapBetween(footprintOf(g0), footprintOf(g)))} mm from the print's 8 mm out of where the paper stood`);
  const bl = blockersOf(w.things.list, false, new Set([print!.id]));
  const what = new Map<string, number>();
  for (const b of bl) what.set(String((b as { what?: string }).what).replace(/[0-9.]+/g, "#"), (what.get(String((b as { what?: string }).what).replace(/[0-9.]+/g, "#")) ?? 0) + 1);
  console.log(`FREE blockers by name: ${[...what.entries()].map(([k, v]) => `${k} x${v}`).join("; ")}`);
  for (const b of bl) { const g = gapBetween(footprintOf(g0), b.poly); if (g < 0.06) console.log(`FREE a blocker within 60 mm of the print 8 mm out: ${(b as { what?: string }).what}, gap ${mm(g)} mm`); }
  const free = freeGridPlaceNear(w.things.list, print!, q, [print!.p[0] + 0.008, print!.p[2]]);
  console.log(`FREE the search's place: ${free ? `(${mm(free[0])}, ${mm(free[1])})` : "none"}`);
}, 120000);
