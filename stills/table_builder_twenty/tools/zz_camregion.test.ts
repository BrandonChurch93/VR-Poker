// A reading tool of table_builder_twenty's, no bar (the lead's B5671): night.later, a camera bought on tick 30;
// on the first tick the camera lies on the table in no hand and on no way: what stands in the region the hands'
// builder names for the reach (the camera's middle at x 175 to 250 mm, z 295 mm or more, to the felt's edge), by
// kind, and in the wider region the camera's box would cover with its middle there. Reads alone: nothing moved.
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { TABLE, blockersOf, footprintOf, gapBetween, kindOf } from "../src/scenes/table";
import type { Thing } from "../src/core/world";
const mm = (v: number) => (v * 1000).toFixed(1);
type P = [number, number];
it.each([1, 2, 3, 5, 8])("camera region, seed %i", (seed) => {
  const play = startNight({ preset: "night.later", seed, script: [{ tick: 30, presses: ["shop.buy:camera"] }] });
  const w = play.engine.world;
  let cam: Thing | undefined;
  let down = -1;
  for (let i = 0; i < 900 && down < 0; i++) {
    play.engine.step(1);
    cam = w.things.list.find((t) => t && t.kind === "camera" && typeof t.data?.bought === "string");
    if (cam && cam.where === "table" && cam.heldBy === null && cam.data.path !== true) down = w.tick;
  }
  if (!cam || down < 0) { console.log(`REGION seed ${seed}: no camera on the table in 900 ticks`); return; }
  const cs = kindOf("camera").size;
  const half = Math.max(cs[0], cs[2]) / 2;
  const edge = TABLE.feltRadius;
  const inner: P[] = [[0.175, 0.295], [0.25, 0.295], [0.25, edge], [0.175, edge]];
  const outer: P[] = [[0.175 - half, 0.295 - half], [0.25 + half, 0.295 - half], [0.25 + half, edge], [0.175 - half, edge]];
  console.log(`REGION seed ${seed}: the camera ${cam.id} lies on the table first on tick ${down} at (${mm(cam.p[0])}, ${mm(cam.p[2])}), owner ${String(cam.owner)}; frame: mm from the table's middle, x to the player's right, z toward the player; the felt's edge ${mm(edge)} mm; the region of the middle x 175 to 250, z 295 to the edge; the wider region is that with ${mm(half)} mm (half the box's longer side) on three sides`);
  const say = (name: string, poly: P[]) => {
    const by = new Map<string, string[]>();
    for (const t of w.things.list) {
      if (!t || t === cam || t.where !== "table") continue;
      if (gapBetween(poly, footprintOf(t)) > 1e-6) continue;
      const key = `${t.kind}, owner ${String(t.owner)}, spot ${String(t.data?.spot ?? "none")}`;
      by.set(key, [...(by.get(key) ?? []), `${t.id} (${mm(t.p[0])}, ${mm(t.p[2])}) top ${mm(t.p[1] + kindOf(t.kind).size[1] / 2 - TABLE.feltY)}`]);
    }
    const kept = blockersOf(w.things.list, false, new Set([cam!.id])).filter((b) => !w.things.list.some((t) => t && t.id === (b as { what?: string }).what) && gapBetween(poly, b.poly) <= 1e-6).map((b) => String((b as { what?: string }).what));
    console.log(`REGION seed ${seed}, ${name}: ${by.size === 0 ? "no thing" : [...by.entries()].map(([k, v]) => `[${k}] x${v.length}: ${v.slice(0, 4).join("; ")}${v.length > 4 ? "; ..." : ""}`).join(" | ")}. Kept places that reach into it: ${kept.length ? kept.join("; ") : "none"}`);
  };
  say("the region of the middle", inner);
  say("the wider region", outer);
  const corner = Math.hypot(0.25 + cs[0] / 2, 0.295 + cs[2] / 2);
  console.log(`REGION seed ${seed}: a box with its middle at (250, 295) and its long side across has its far corner ${mm(corner)} mm from the table's middle; at (175, 295) ${mm(Math.hypot(0.175 + cs[0] / 2, 0.295 + cs[2] / 2))} mm; at (145, 300) ${mm(Math.hypot(0.145 + cs[0] / 2, 0.3 + cs[2] / 2))} mm`);
}, 120000);
