// B965 (1), B926 (2), B989 (4): the push clips a man plays with none of his stacks on the clip's own move (his
// stacks went before it, with the top up: B843 (3)), over whole nights of the page (night.first, the sound's
// list read first). For each such run, step by step: where the right wrist's joint is, how far it went from
// the tick before, and the lowest point of the right hand's pads against the table's top that is under it
// (the felt's level inside the felt's ring, the rail's top over the rail, out to the outer edge at
// TABLE.radius; beyond the edge there is no top). A pad is the vertices skinned most to the last bone of a
// finger of the right hand.
// usage: npx tsx pipeline/look/bench/men_pace/proofs/b965_edge/edge.ts <out stem> <rough|film> <seed...>
// Writes <out stem>.txt.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { startNight } from "../../../../../../src/capture/worldtake";
import type { World } from "../../../../../../src/core/world";
import { readTheList } from "../../../../../../src/sound/testing/listread";
import { PUSH_KINDS } from "../../../../../../src/scenes/men/reach";
import { TABLE } from "../../../../../../src/scenes/table/layout";
import { MEN, seatMen, type Tier } from "../../../../../../tests/men.reach.helpers";

const BAR = 0.06;
const [stem, tier, ...seeds] = process.argv.slice(2);
const seated = await seatMen(tier as Tier);
const PAD = /^(thumb|index|middle|ring|little|pinky)_3_R$/;
const pads: Record<string, { s: THREE.SkinnedMesh; i: number }[]> = {};
for (const who of MEN) {
  const list: { s: THREE.SkinnedMesh; i: number }[] = [];
  seated.men[who].root.traverse((o) => {
    const s = o as THREE.SkinnedMesh;
    if (!s.isSkinnedMesh) return;
    const si = s.geometry.getAttribute("skinIndex");
    const sw = s.geometry.getAttribute("skinWeight");
    for (let i = 0; i < si.count; i++) {
      let b = 0;
      for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, b)) b = c;
      if (PAD.test(s.skeleton.bones[si.getComponent(i, b)]!.name)) list.push({ s, i });
    }
  });
  pads[who] = list;
}
/** The table's top under a point, or null beyond the outer edge. */
const topAt = (x: number, z: number): number | null => {
  const r = Math.hypot(x, z);
  return r < TABLE.feltRadius ? TABLE.feltY : r <= TABLE.radius ? TABLE.feltY + TABLE.railRise : null;
};
const mm = (m: number) => (m * 1000).toFixed(1);
interface Run { who: string; seed: number; since: number; action: string; before: string; clip: string; lines: string[]; mostStep: number; over: number; wristUnder: number; wristDeep: number; padUnder: number; padDeep: number; drawings: number; lastStep: number }
const runs = new Map<string, Run>();
const said: string[] = [`tier ${tier}, night.first to the night's end, seeds ${seeds.join(", ")}; the sound's list read before each night; every tick drawn, both men`];
const v = new THREE.Vector3();
const ends: string[] = [];
for (const seed of seeds.map(Number)) {
  seated.enter();
  await readTheList();
  const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
  const world = (): World => night.engine.world as World;
  const was: Record<string, number[] | null> = {};
  const acted: Record<string, { action: string; since: number; before: string }> = {};
  let n = 0;
  for (; n < 400000 && !world().game.over; n++) {
    night.engine.step(1);
    const w = world();
    for (const who of MEN) {
      const man = seated.men[who];
      const sl = (w.men as unknown as Record<string, { action: string; actionSince: number }>)[who]!;
      const a = acted[who];
      if (!a || a.since !== sl.actionSince) acted[who] = { action: sl.action, since: sl.actionSince, before: a ? a.action : "" };
      const now = man.drawAt(w, w.tick).now as { name: string; step: number; as: string };
      man.root.updateMatrixWorld(true);
      man.bones.find((o) => o.name === "hand_R")!.getWorldPosition(v);
      const at = [v.x, v.y, v.z];
      const p = was[who];
      was[who] = at;
      if (now.as !== "PLAYS" || !seated.reach[who].clips.includes(now.name)) continue;
      if (w.things.list.some((t) => t && t.data && t.data.mvSeat === who && t.data.mvSince === sl.actionSince && PUSH_KINDS.has(t.data.mvKind as never))) continue;
      const key = `${seed}|${who}|${sl.actionSince}`;
      let run = runs.get(key);
      if (!run) {
        run = { who, seed, since: sl.actionSince, action: sl.action, before: acted[who]!.before, clip: now.name, lines: [], mostStep: 0, over: 0, wristUnder: 0, wristDeep: 0, padUnder: 0, padDeep: 0, drawings: 0, lastStep: -1 };
        runs.set(key, run);
      }
      run.drawings++;
      const went = p ? Math.hypot(at[0]! - p[0]!, at[1]! - p[1]!, at[2]! - p[2]!) : 0;
      run.mostStep = Math.max(run.mostStep, went);
      if (went > BAR) run.over++;
      const topW = topAt(at[0]!, at[2]!);
      if (topW !== null && at[1]! < topW) {
        run.wristUnder++;
        run.wristDeep = Math.max(run.wristDeep, topW - at[1]!);
      }
      const seen = new Set<THREE.Skeleton>();
      let low = Infinity;
      let lowUnder = 0;
      let count = 0;
      for (const q of pads[who]!) {
        if (!seen.has(q.s.skeleton)) {
          q.s.skeleton.update();
          seen.add(q.s.skeleton);
        }
        q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
        const top = topAt(v.x, v.z);
        if (top === null) continue;
        low = Math.min(low, v.y - top);
        if (v.y < top) {
          count++;
          lowUnder = Math.max(lowUnder, top - v.y);
        }
      }
      if (count > 0) {
        run.padUnder++;
        run.padDeep = Math.max(run.padDeep, lowUnder);
      }
      if (now.step !== run.lastStep && now.step <= 12) {
        run.lastStep = now.step;
        run.lines.push(`    tick ${w.tick} step ${now.step}: wrist ${mm(Math.hypot(at[0]!, at[2]!))} mm out, ${topW === null ? `beyond the edge, ${mm(at[1]! - TABLE.feltY)} mm over the felt's level` : `${mm(at[1]! - topW)} mm over the top under it`}; went ${mm(went)} mm; pads over the table ${Number.isFinite(low) ? `lowest ${mm(low)} mm over the top, ${count} points under` : "none"}`);
      }
    }
  }
  ends.push(`seed ${seed} ends at tick ${world().tick}`);
  seated.leave();
}
said.push(ends.join("; "));
const list = [...runs.values()];
for (const who of MEN) {
  const mine = list.filter((r) => r.who === who);
  const fromTop = mine.filter((r) => r.before === "top up");
  said.push(`${who}: push clips drawn with none of his stacks on the clip's own move ${mine.length} runs (${mine.reduce((s, r) => s + r.drawings, 0)} drawings); of them after a top up ${fromTop.length}`);
  for (const set of [fromTop, mine.filter((r) => r.before !== "top up")]) {
    if (set.length === 0) continue;
    said.push(`  ${set === fromTop ? "after a top up" : "others (by the action before: " + [...new Set(set.map((r) => `${r.action} after ${r.before || "none"}`))].join("; ") + ")"}: ${set.length} runs; drawings with the wrist's joint under the top ${set.reduce((s, r) => s + r.wristUnder, 0)} (deepest ${mm(Math.max(0, ...set.map((r) => r.wristDeep)))} mm); drawings with a pad's point under the top ${set.reduce((s, r) => s + r.padUnder, 0)} (deepest ${mm(Math.max(0, ...set.map((r) => r.padDeep)))} mm); ticks with a wrist step over 60 mm ${set.reduce((s, r) => s + r.over, 0)} (longest ${mm(Math.max(0, ...set.map((r) => r.mostStep)))} mm)`);
  }
  for (const r of fromTop) {
    said.push(`  seed ${r.seed} tick ${r.since} ${r.clip} ("${r.action}" after "${r.before}"): wrist under the top ${r.wristUnder} drawings (deepest ${mm(r.wristDeep)} mm); a pad under the top ${r.padUnder} of ${r.drawings} drawings (deepest ${mm(r.padDeep)} mm); steps over 60 mm ${r.over} ticks, longest ${mm(r.mostStep)} mm`);
    said.push(...r.lines);
  }
}
writeFileSync(`${stem}.txt`, said.join("\n") + "\n");
console.log(said.join("\n"));
