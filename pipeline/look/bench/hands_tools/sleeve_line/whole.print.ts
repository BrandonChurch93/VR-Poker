// The hands' builder: the sleeve's middle line against the things that stand on the felt, through the PLAYER'S
// OWN SCRIPT (preset hand.whole, the night tests/hands.arm.test.ts line 85 reads), not through a take I add.
// Seeds 1987, 2, 5, 9; 9300 ticks each; both arms. Each tick, each arm: the line from the world's wrist toward
// the elbow (sleeve.ts elbowFor), SLEEVE.endM long, in steps of 5 mm, against each thing the table's port says is
// on the table, is not flat and is in neither hand: is any point of the line inside the thing's round outline
// and under its top? Read-only: no src line changed, no step added to the script, no press.
// The line is the SOLVED sleeve's, not the drawn (eased) one; the sleeve's half width is NOT read; a thing's
// outline is its round one as the port gives it (a thing lying on its side is read as if it stood).
//   npx tsx /tmp/wp/fo9/whole.print.ts > /tmp/wp/fo9/whole.<tree>.txt
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import type { HandSide, Vec3 } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, norm, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { SLEEVE, elbowFor } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const SIDES: HandSide[] = ["left", "right"];
const mm = (v: number): string => (v * 1000).toFixed(2);
type Run = { ticks: number; first: number; last: number; runs: number; longest: number; deep: number; deepTick: number; deepAlong: number; lifted: number; now: number; prev: number };
const total: Record<string, { ticks: number; nights: number }> = {};
for (const seed of SEEDS) {
  const night = startNight({ preset: "hand.whole", seed });
  const world = night.engine.world;
  const rows = new Map<string, Run>();
  const seen = new Map<string, string>();
  let wristTicks = 0;
  for (let t = 1; t <= TICKS; t++) {
    night.engine.step(1);
    const things = tablePort.all(world).filter((o) => !o.flat && o.where === "table" && world.hands.left.holds !== o.id && world.hands.right.holds !== o.id);
    for (const o of things) if (!seen.has(o.id)) seen.set(o.id, o.kind);
    for (const side of SIDES) {
      const w = world.hands[side].wrist;
      const solved = elbowFor(side, w);
      const line = norm(sub(solved.elbow, w.p as Vec3));
      if (side === "right") wristTicks++;
      for (const o of things) {
        const top = o.p[1] + o.halfHeight;
        let deep = 0; let along = 0;
        for (let s = 0; s <= SLEEVE.endM + 1e-9; s += 0.005) {
          const p = add(w.p as Vec3, scale(line, s));
          if (Math.hypot(p[0] - o.p[0], p[2] - o.p[2]) > o.radius) continue;
          const under = top - p[1];
          if (under > deep) { deep = under; along = s; }
        }
        if (deep <= 0) continue;
        const key = `${side} ${o.id}`;
        let r = rows.get(key);
        if (!r) { r = { ticks: 0, first: t, last: t, runs: 0, longest: 0, deep: 0, deepTick: 0, deepAlong: 0, lifted: 1, now: 0, prev: -9 }; rows.set(key, r); }
        r.ticks++; r.last = t;
        if (r.prev === t - 1) r.now++; else { r.runs++; r.now = 1; }
        r.prev = t;
        if (r.now > r.longest) r.longest = r.now;
        if (deep > r.deep) { r.deep = deep; r.deepTick = t; r.deepAlong = along; r.lifted = solved.lifted; }
      }
    }
  }
  console.log(`WHOLE seed ${seed}: ${TICKS} ticks; things read (not flat, on the table, in neither hand): ${[...seen.keys()].sort().join(", ")}`);
  if (rows.size === 0) console.log(`WHOLE seed ${seed}: no arm's line inside any thing on any tick`);
  for (const [key, r] of [...rows.entries()].sort()) {
    console.log(`WHOLE seed ${seed} ${key}: the line inside its outline under its top on ${r.ticks} ticks in ${r.runs} runs (ticks ${r.first} to ${r.last}, the longest run ${r.longest} ticks); the most under the top ${mm(r.deep)} mm on tick ${r.deepTick}, ${mm(r.deepAlong)} mm from the wrist, lifted ${r.lifted.toFixed(2)}`);
    const tk = (total[key] ??= { ticks: 0, nights: 0 }); tk.ticks += r.ticks; tk.nights++;
  }
  if (wristTicks !== TICKS) console.log(`WHOLE seed ${seed}: read ${wristTicks} ticks, not ${TICKS}`);
}
const keys = Object.keys(total).sort();
console.log(`WHOLE TOTAL: ${SEEDS.length} nights of ${TICKS} ticks; arm and thing pairs with the line inside on any tick: ${keys.length}${keys.length ? `: ${keys.map((k) => `${k} ${total[k]!.ticks} ticks in ${total[k]!.nights} nights`).join("; ")}` : ""}`);
