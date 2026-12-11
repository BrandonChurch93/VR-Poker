// The hands' builder, by the lead's B6432 (3b): the whole-night read once more with every thing's outline GROWN by
// the largest half-width of the sleeve's ring found by ring.print.mts, in this tool alone. Four nights (hand.whole,
// seeds 1987, 2, 5, 9; 9300 ticks each), both arms, the same things as whole.print.ts (not flat, on the table, in
// neither hand). GROW (metres) is given on the command line: a thing's round outline is read GROW wider and its top
// GROW higher. Three reads in one pass, each tick, each arm, each thing:
//   SOLVED: whole.print.ts's own line: from the wrist straight toward the solved elbow (elbowFor), 520 mm, grown.
//   DRAWN:  the line the page draws the sleeve on (sleeve.ts armAimDrawn with the wrists of the 7 ticks before):
//           the forearm's line to the cloth's elbow at SLEEVE.forearmM, then the upper-arm piece's line, turned at
//           that elbow toward the shoulder, to SLEEVE.endM; grown.
//   DRAWN0: the DRAWN line with nothing grown (the drawn middle line alone).
// A grown outline says the cloth MAY be inside: the sleeve is not round, and its under side is GROW under the line
// only straight below it. Read-only: no src line changed, no step added to the script, no press, nothing drawn.
//   npx tsx /tmp/wp/fo13/cloth.print.ts <GROW in metres> > /tmp/wp/fo13/cloth.<tree>.txt
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import type { HandSide, Pose, Vec3 } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, norm, rot, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { SLEEVE, armAimDrawn, elbowFor } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const GROW = Number(process.argv[2]);
if (!Number.isFinite(GROW) || GROW <= 0 || GROW > 0.3) throw new Error(`GROW in metres, over 0 and at most 0.3: ${process.argv[2]}`);
// A second width, if given, is read in the same pass as SOLVED2 and DRAWN2 (added 12:53 MT after the ring read's reds).
const GROW2 = process.argv[3] === undefined ? 0 : Number(process.argv[3]);
if (!Number.isFinite(GROW2) || GROW2 < 0 || GROW2 > 0.3) throw new Error(`the second GROW in metres, at most 0.3: ${process.argv[3]}`);
const GROW_OF: Record<string, number> = { SOLVED: GROW, DRAWN: GROW, DRAWN0: 0, SOLVED2: GROW2, DRAWN2: GROW2 };
const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const SIDES: HandSide[] = ["left", "right"];
const READS: string[] = GROW2 > 0 ? ["SOLVED", "DRAWN", "DRAWN0", "SOLVED2", "DRAWN2"] : ["SOLVED", "DRAWN", "DRAWN0"];
const mm = (v: number): string => (v * 1000).toFixed(2);
type Run = { ticks: number; first: number; last: number; runs: number; longest: number; deep: number; deepTick: number; deepAlong: number; now: number; prev: number };
const total: Record<string, { ticks: number; nights: number }> = {};
const anyTicks: Record<string, number[]> = {};
console.log(`CLOTH grown by ${mm(GROW)} mm (every thing's radius and top)${GROW2 > 0 ? `, and as SOLVED2 and DRAWN2 by ${mm(GROW2)} mm` : ""}; nights ${SEEDS.join(", ")}; ${TICKS} ticks each`);
for (const seed of SEEDS) {
  const night = startNight({ preset: "hand.whole", seed });
  const world = night.engine.world;
  const rows = new Map<string, Run>();
  const seen = new Set<string>();
  const any: Record<string, number> = {};
  for (const read of READS) any[read] = 0;
  let beforeLeast = Infinity;
  for (let t = 1; t <= TICKS; t++) {
    night.engine.step(1);
    const things = tablePort.all(world).filter((o) => !o.flat && o.where === "table" && world.hands.left.holds !== o.id && world.hands.right.holds !== o.id);
    for (const o of things) seen.add(o.id);
    const wristsBefore = night.wristsBefore();
    beforeLeast = Math.min(beforeLeast, wristsBefore.length);
    const hit: Record<string, boolean> = {};
    for (const side of SIDES) {
      const w = world.hands[side].wrist;
      const line = norm(sub(elbowFor(side, w).elbow, w.p as Vec3));
      const aim = armAimDrawn(side, w, wristsBefore.map((at) => at[side]));
      const inRoom = (pose: Pose, s: number): Vec3 => add(w.p as Vec3, rot(w.q, add(rot(pose.q, [0, 0, s]), pose.p)));
      const solved: Vec3[] = [];
      const drawn: Vec3[] = [];
      const along: number[] = [];
      for (let s = 0; s <= SLEEVE.endM + 1e-9; s += 0.005) {
        along.push(s);
        solved.push(add(w.p as Vec3, scale(line, s)));
        drawn.push(inRoom(s <= SLEEVE.forearmM ? aim.forearm : aim.upper, s));
      }
      for (const o of things) {
        for (const read of READS) {
          const grow = GROW_OF[read]!;
          const pts = read.startsWith("SOLVED") ? solved : drawn;
          const top = o.p[1] + o.halfHeight + grow;
          const r2 = (o.radius + grow) * (o.radius + grow);
          let deep = 0; let at = 0;
          for (let i = 0; i < pts.length; i++) {
            const p = pts[i]!;
            const dx = p[0] - o.p[0]; const dz = p[2] - o.p[2];
            if (dx * dx + dz * dz > r2) continue;
            const under = top - p[1];
            if (under > deep) { deep = under; at = along[i]!; }
          }
          if (deep <= 0) continue;
          hit[read] = true;
          const key = `${read} ${side} ${o.id}`;
          let r = rows.get(key);
          if (!r) { r = { ticks: 0, first: t, last: t, runs: 0, longest: 0, deep: 0, deepTick: 0, deepAlong: 0, now: 0, prev: -9 }; rows.set(key, r); }
          r.ticks++; r.last = t;
          if (r.prev === t - 1) r.now++; else { r.runs++; r.now = 1; }
          r.prev = t;
          if (r.now > r.longest) r.longest = r.now;
          if (deep > r.deep) { r.deep = deep; r.deepTick = t; r.deepAlong = at; }
        }
      }
    }
    for (const read of READS) if (hit[read]) any[read]!++;
  }
  console.log(`CLOTH seed ${seed}: ${TICKS} ticks; ${seen.size} things read; the wrists before given: ${beforeLeast} at the least; ticks with any arm inside any thing: ${READS.map((read) => `${read} ${any[read]}`).join(", ")}`);
  for (const read of READS) (anyTicks[read] ??= []).push(any[read]!);
  for (const [key, r] of [...rows.entries()].sort()) {
    console.log(`CLOTH seed ${seed} ${key}: ${r.ticks} ticks in ${r.runs} runs (ticks ${r.first} to ${r.last}, the longest run ${r.longest}); the most under the grown top ${mm(r.deep)} mm at tick ${r.deepTick}, ${mm(r.deepAlong)} mm from the wrist`);
    const tk = (total[key] ??= { ticks: 0, nights: 0 }); tk.ticks += r.ticks; tk.nights++;
  }
}
for (const read of READS) {
  const keys = Object.keys(total).filter((k) => k.startsWith(`${read} `)).sort();
  console.log(`CLOTH TOTAL ${read}: ticks with any arm inside any thing, by night: ${anyTicks[read]!.join(", ")}; pairs of arm and thing on any tick: ${keys.length}${keys.length ? `: ${keys.map((k) => `${k.slice(read.length + 1)} ${total[k]!.ticks} ticks in ${total[k]!.nights} of ${SEEDS.length} nights`).join("; ")}` : ""}`);
}
