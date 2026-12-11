// The hands' builder, by the lead's B6422 (2): the CONTROL of whole.print.ts. One night (hand.whole, seed 1987,
// 9300 ticks), the same reading loop line for line, and ONE made-up thing that is not in the world: on the ticks
// of PLANTED and on no other it is put into the list the port gives, BEFORE the tool's own filter, with its
// middle on the right arm's solved middle line PLANT_ALONG_M from the wrist, PLANT_RADIUS_M round, its top
// PLANT_HALF_M over that point. The tool then reads it as it reads the other things and prints the ticks it found
// against the ticks planted. The plant is laid by the same solve the tool reads (sleeve.ts elbowFor): the control
// shows that the list's filter, the inner test and the tool's counting see a case; it does not show that the
// solved line is the drawn sleeve's. Read-only: no src line changed, no step added to the script, no press.
//   npx tsx /tmp/wp/fo12/whole.plant.print.ts > /tmp/wp/fo12/whole.plant.<tree>.txt
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import type { HandSide, Vec3 } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, norm, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import type { ThingShape } from "/home/user/workspace/VR-Poker/src/hands/port";
import { SLEEVE, elbowFor } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const SEED = 1987;
const TICKS = 9300;
const SIDES: HandSide[] = ["left", "right"];
const PLANT_ID = "planted.control";
const PLANT_SIDE: HandSide = "right";
const PLANT_ALONG_M = 0.1;
const PLANT_RADIUS_M = 0.01;
const PLANT_HALF_M = 0.02;
/** The planted ticks: 1000 to 1099 (100), 4000 to 4009 (10) and 7777 (1): 111 ticks in 3 runs. */
const PLANTED = new Set<number>();
for (let t = 1000; t <= 1099; t++) PLANTED.add(t);
for (let t = 4000; t <= 4009; t++) PLANTED.add(t);
PLANTED.add(7777);
const mm = (v: number): string => (v * 1000).toFixed(2);
type Run = { ticks: number; first: number; last: number; runs: number; longest: number; deep: number; deepTick: number; least: number; now: number; prev: number; found: number[] };
const night = startNight({ preset: "hand.whole", seed: SEED });
const world = night.engine.world;
const rows = new Map<string, Run>();
const seen = new Map<string, string>();
let laid = 0;
for (let t = 1; t <= TICKS; t++) {
  night.engine.step(1);
  const given: ThingShape[] = [...tablePort.all(world)];
  if (PLANTED.has(t)) {
    const w = world.hands[PLANT_SIDE].wrist;
    const at = add(w.p as Vec3, scale(norm(sub(elbowFor(PLANT_SIDE, w).elbow, w.p as Vec3)), PLANT_ALONG_M));
    given.push({ id: PLANT_ID, kind: "planted", p: at, q: [0, 0, 0, 1], radius: PLANT_RADIUS_M, halfHeight: PLANT_HALF_M, flat: false, where: "table" });
    laid++;
  }
  const things = given.filter((o) => !o.flat && o.where === "table" && world.hands.left.holds !== o.id && world.hands.right.holds !== o.id);
  for (const o of things) if (!seen.has(o.id)) seen.set(o.id, o.kind);
  for (const side of SIDES) {
    const w = world.hands[side].wrist;
    const solved = elbowFor(side, w);
    const line = norm(sub(solved.elbow, w.p as Vec3));
    for (const o of things) {
      const top = o.p[1] + o.halfHeight;
      let deep = 0;
      for (let s = 0; s <= SLEEVE.endM + 1e-9; s += 0.005) {
        const p = add(w.p as Vec3, scale(line, s));
        if (Math.hypot(p[0] - o.p[0], p[2] - o.p[2]) > o.radius) continue;
        const under = top - p[1];
        if (under > deep) deep = under;
      }
      if (deep <= 0) continue;
      const key = `${side} ${o.id}`;
      let r = rows.get(key);
      if (!r) { r = { ticks: 0, first: t, last: t, runs: 0, longest: 0, deep: 0, deepTick: 0, least: Infinity, now: 0, prev: -9, found: [] }; rows.set(key, r); }
      r.ticks++; r.last = t; r.found.push(t);
      if (r.prev === t - 1) r.now++; else { r.runs++; r.now = 1; }
      r.prev = t;
      if (r.now > r.longest) r.longest = r.now;
      if (deep > r.deep) { r.deep = deep; r.deepTick = t; }
      if (deep < r.least) r.least = deep;
    }
  }
}
const spans = (ticks: number[]): string => {
  const out: string[] = [];
  for (let i = 0; i < ticks.length; ) {
    let j = i;
    while (j + 1 < ticks.length && ticks[j + 1] === ticks[j]! + 1) j++;
    out.push(i === j ? `${ticks[i]}` : `${ticks[i]} to ${ticks[j]}`);
    i = j + 1;
  }
  return out.length ? out.join(", ") : "none";
};
const planted = [...PLANTED].sort((a, b) => a - b);
console.log(`CONTROL seed ${SEED}: ${TICKS} ticks; things read (not flat, on the table, in neither hand): ${seen.size}: ${[...seen.keys()].sort().join(", ")}`);
console.log(`CONTROL planted: ${PLANT_ID} on the ${PLANT_SIDE} arm's line, ${mm(PLANT_ALONG_M)} mm from the wrist, radius ${mm(PLANT_RADIUS_M)} mm, top ${mm(PLANT_HALF_M)} mm over the line's point; laid on ${laid} ticks: ${spans(planted)}`);
for (const [key, r] of [...rows.entries()].sort()) {
  console.log(`CONTROL ${key}: the line inside its outline under its top on ${r.ticks} ticks in ${r.runs} runs (ticks ${r.first} to ${r.last}, the longest run ${r.longest} ticks); under the top ${mm(r.least)} mm at the least, ${mm(r.deep)} mm at the most (tick ${r.deepTick}); found on: ${spans(r.found)}`);
}
const got = rows.get(`${PLANT_SIDE} ${PLANT_ID}`)?.found ?? [];
const gotSet = new Set(got);
const missing = planted.filter((t) => !gotSet.has(t));
const extra = got.filter((t) => !PLANTED.has(t));
console.log(`CONTROL FOUND AGAINST PLANTED (${PLANT_SIDE} arm): planted ${planted.length} ticks, found ${got.length}; planted and not found ${missing.length}: ${spans(missing)}; found and not planted ${extra.length}: ${spans(extra)}`);
const others = [...rows.keys()].filter((k) => k !== `${PLANT_SIDE} ${PLANT_ID}`).sort();
console.log(`CONTROL OTHER PAIRS with the line inside on any tick: ${others.length}${others.length ? `: ${others.join("; ")}` : ""}`);
