// A reading tool of table_builder_twenty's, no bar (the lead's B5686 (1)): night.later, a camera bought on tick
// 30 and one snap; on the tick the print is in the room, at the camera's own place, for the slot turned each 45
// degrees: the camera's box, the paper's outline as it stands out of the slot, and one print's length beyond
// it, each against every thing on the table but the camera and its print. Reads alone: nothing is moved.
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { TABLE, blockersOf, footprintOf, gapBetween, kindOf } from "../src/scenes/table";
import type { Thing } from "../src/core/world";
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const CLEAR = 0.003;
const mm = (v: number) => (v * 1000).toFixed(1);
type P = [number, number];
const rect = (c: P, dir: P, halfAlong: number, halfAcross: number): P[] => {
  const n: P = [-dir[1], dir[0]];
  return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [c[0] + dir[0] * halfAlong * a! + n[0] * halfAcross * b!, c[1] + dir[1] * halfAlong * a! + n[1] * halfAcross * b!] as P);
};
it.each([600, 1200, 2400])("slot turn, snap %i", (snap) => {
  const play = startNight({ preset: "night.later", script: [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: snap, presses: [SNAP] }] });
  const w = play.engine.world;
  let print: Thing | undefined;
  for (let i = 0; i < snap + 100 && !(print && print.where !== "away"); i++) {
    play.engine.step(1);
    print = w.things.list.find((t) => t.kind === "print" && typeof t.data?.made === "string");
  }
  const cam = w.things.list.find((t) => t.id === print!.data.from)!;
  const cs = kindOf("camera").size, ps = kindOf("print").size;
  const out = Math.hypot(print!.p[0] - cam.p[0], print!.p[2] - cam.p[2]);
  const under = print!.p[1] - ps[1] / 2;
  const others = w.things.list.filter((t) => t && t !== print && t !== cam && t.where === "table");
  const kept = blockersOf(w.things.list, false, new Set([print!.id, cam.id])).filter((b) => !others.some((t) => t.id === (b as { what?: string }).what));
  console.log(`SLOT tick ${w.tick}: the camera at (${mm(cam.p[0])}, ${mm(cam.p[2])}), its box ${mm(cs[0])} by ${mm(cs[2])} mm; the paper's middle ${mm(out)} mm from the camera's, its underside ${mm(under - TABLE.feltY)} mm over the felt, ${mm(ps[2])} long, ${mm(ps[0])} wide; ${others.length} other things on the table; the felt's edge ${mm(TABLE.feltRadius)} mm from the middle`);
  const read = (poly: P[], lowest: number) => {
    let near = "none", gap = Infinity, nearHigh = "none", gapHigh = Infinity;
    for (const t of others) {
      const g = gapBetween(poly, footprintOf(t));
      if (g < gap) { gap = g; near = t.id; }
      if (t.p[1] + kindOf(t.kind).size[1] / 2 > lowest - CLEAR && g < gapHigh) { gapHigh = g; nearHigh = t.id; }
    }
    let keptNear = "none", keptGap = Infinity;
    for (const b of kept) { const g = gapBetween(poly, b.poly); if (g < keptGap) { keptGap = g; keptNear = String((b as { what?: string }).what); } }
    const off = Math.max(...poly.map((c) => Math.hypot(c[0], c[1]))) - TABLE.feltRadius;
    return { gap, near, gapHigh, nearHigh, keptGap, keptNear, off };
  };
  const say = (name: string, r: ReturnType<typeof read>, usesHigh: boolean) => {
    const g = usesHigh ? r.gapHigh : r.gap, id = usesHigh ? r.nearHigh : r.near;
    const free = g >= CLEAR && r.off <= 0;
    return `${name} ${free ? "YES" : "NO"} (nearest ${id} ${mm(g)} mm${usesHigh && r.near !== r.nearHigh ? `; nearest of any height ${r.near} ${mm(r.gap)} mm` : ""}${r.off > 0 ? `; a corner ${mm(r.off)} mm off the felt` : ""}${r.keptGap < CLEAR ? `; in a kept place: ${r.keptNear} ${mm(r.keptGap)} mm` : ""})`;
  };
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    const dir: P = [Math.cos(a), Math.sin(a)];
    const c: P = [cam.p[0], cam.p[2]];
    const box = read(rect(c, dir, cs[2] / 2, cs[0] / 2), TABLE.feltY);
    const paper = read(rect([c[0] + dir[0] * out, c[1] + dir[1] * out], dir, ps[2] / 2, ps[0] / 2), under);
    const beyond = read(rect([c[0] + dir[0] * (out + ps[2]), c[1] + dir[1] * (out + ps[2])], dir, ps[2] / 2, ps[0] / 2), TABLE.feltY);
    console.log(`SLOT tick ${w.tick}, the slot toward (${dir[0].toFixed(2)}, ${dir[1].toFixed(2)}), ${k * 45} degrees from where it lies, turning from +x toward the player: ${say("the box", box, false)}; ${say("the paper", paper, true)}; ${say("one length beyond", beyond, false)}`);
  }
}, 120000);
