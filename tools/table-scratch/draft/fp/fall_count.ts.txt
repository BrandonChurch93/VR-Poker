// THINGS THAT FALL BY THEMSELVES THROUGH A STANDING THING: THE COUNT (the lead's B1439, 4; B1529, 4; B1588, 3).
// A count, no mend, and no bar: the falling thing stays NOT MET by name until its own pass.
// A die and a stack are dropped on, thrown at and lobbed onto each standing thing of the night's first tick;
// each throw is read tick by tick: how deep the thrown thing lay in the standing thing (the lesser of the
// overlap of their outlines seen from above and the height they share), where it came to rest, and how far
// the standing thing moved. The last line, FALL, gives the counts.
// This file is not a test of the battery and is not under tests/: run it with fall_count.sh beside it, which
// copies it to tests/zz.fall-count.test.ts (the imports below are written for that place), runs it alone and
// takes the copy away. The numbers are read in Node, not in a headset.
import { it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type ThingsSlice } from "../src/core/world";
import { TABLE, footprintOf, gapBetween, halfOf, hasKind, isFlat, letFly, makeThing, qLying, system, thingById } from "../src/scenes/table";
type Flat = [number, number];
const clock = clockNumbers();
const makeWorld = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); tick++; };
  for (let i = 0; i < 10; i++) step();
  return { things: world.things, step };
};
const overlapOf = (a: Flat[], b: Flat[]): number => {
  let least = Infinity;
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!; const q = poly[(i + 1) % poly.length]!;
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (len < 1e-12) continue;
      const n: Flat = [(q[1] - p[1]) / len, -(q[0] - p[0]) / len];
      const span = (pts: Flat[]): [number, number] => { let lo = Infinity; let hi = -Infinity; for (const c of pts) { const d = c[0] * n[0] + c[1] * n[1]; lo = Math.min(lo, d); hi = Math.max(hi, d); } return [lo, hi]; };
      const [alo, ahi] = span(a); const [blo, bhi] = span(b);
      const over = Math.min(ahi, bhi) - Math.max(alo, blo);
      if (over <= 0) return 0;
      least = Math.min(least, over);
    }
  }
  return least === Infinity ? 0 : least;
};
/** How deep two things are in one another, mm: the lesser of their outlines' overlap and the height they share. */
const deepOf = (a: Thing, b: Thing): number => {
  const shared = Math.min(a.p[1] + halfOf(a), b.p[1] + halfOf(b)) - Math.max(a.p[1] - halfOf(a), b.p[1] - halfOf(b));
  if (shared <= 0) return 0;
  return Math.min(shared, overlapOf(footprintOf(a) as Flat[], footprintOf(b) as Flat[])) * 1000;
};
it("zz fall", () => {
  const first = makeWorld();
  const targets = first.things.list.filter((g) => hasKind(g.kind) && g.where === "table" && g.heldBy === null && !isFlat(g) && Math.hypot(g.p[0], g.p[2]) < TABLE.feltRadius).map((g) => g.id);
  const rows: string[] = [];
  let worst = { mm: 0, what: "" };
  const count = { runs: 0, through: 0, restIn: 0 };
  for (const id of targets) {
    for (const kind of ["die", "stack"]) {
      for (const how of ["dropped from 0.15 m over its top", "thrown at 1.5 m/s from 0.30 m away, level with its middle", "lobbed at 1.0 m/s from 0.20 m away, 0.10 m over its top"]) {
        const { things, step } = makeWorld();
        const g = thingById(things, id)!;
        const start: [number, number, number] = [g.p[0], g.p[1], g.p[2]];
        const far = Math.hypot(g.p[0], g.p[2]) || 1;
        // From the table's middle side of it, so the thrown thing starts over the felt.
        const ux = -g.p[0] / far; const uz = -g.p[2] / far;
        const t = makeThing(things, kind, [0, 0, 0], { id: `${kind}.thrown` });
        const top = g.p[1] + halfOf(g);
        let p: [number, number, number]; let v: [number, number, number];
        if (how.startsWith("dropped")) { p = [g.p[0], top + 0.15, g.p[2]]; v = [0, 0, 0]; }
        else if (how.startsWith("thrown")) { p = [g.p[0] + ux * 0.3, Math.max(g.p[1], TABLE.feltY + 0.03), g.p[2] + uz * 0.3]; v = [-ux * 1.5, 0.6, -uz * 1.5]; }
        else { p = [g.p[0] + ux * 0.2, top + 0.1, g.p[2] + uz * 0.2]; v = [-ux * 1.0, 0, -uz * 1.0]; }
        t.p = p; t.q = qLying(0.3); t.where = "air";
        letFly(t, v);
        let deep = 0; let deepTick = -1; let ticks = 0; let anyDeep = 0; let anyWho = "";
        for (; ticks < 600; ticks++) {
          step();
          const d = deepOf(t, g);
          if (d > deep) { deep = d; deepTick = ticks; }
          for (const o of things.list) {
            if (o === t || o === g || !hasKind(o.kind) || o.where !== "table" || o.heldBy !== null || isFlat(o)) continue;
            if (Math.hypot(o.p[0] - t.p[0], o.p[2] - t.p[2]) > 0.3) continue;
            const e = deepOf(t, o);
            if (e > anyDeep) { anyDeep = e; anyWho = o.id; }
          }
          if (t.asleep && ticks > 5) break;
        }
        const restDeep = deepOf(t, g);
        const gapMm = gapBetween(footprintOf(t), footprintOf(g)) * 1000;
        const movedMm = Math.hypot(g.p[0] - start[0], g.p[1] - start[1], g.p[2] - start[2]) * 1000;
        count.runs++;
        if (deep > 0.01) count.through++;
        if (restDeep > 0.01) count.restIn++;
        if (deep > worst.mm) worst = { mm: deep, what: `${kind} ${how} at ${id}` };
        rows.push(`${id} (${g.kind}) | ${kind} ${how} | deepest in it ${deep.toFixed(2)} mm (tick ${deepTick}) | at rest ${t.asleep ? "yes" : "NO"} after ${ticks} ticks, where ${t.where}, on ${String(t.data.on)}, at (${t.p[0].toFixed(3)}, ${t.p[2].toFixed(3)}), underside ${((t.p[1] - halfOf(t) - TABLE.feltY) * 1000).toFixed(1)} mm over the felt, outline ${gapMm.toFixed(1)} mm from its outline, in it at rest ${restDeep.toFixed(2)} mm | it moved ${movedMm.toFixed(2)} mm | deepest in another standing thing ${anyDeep.toFixed(2)} mm${anyWho ? ` (${anyWho})` : ""}`);
      }
    }
  }
  console.log(`FALL ${targets.length} standing things, ${count.runs} throws: in ${count.through} the thrown thing was in the standing thing over 0.01 mm on some tick; in ${count.restIn} it lay in it at rest; the deepest ${worst.mm.toFixed(2)} mm (${worst.what})\n${rows.join("\n")}`);
}, 300000);
