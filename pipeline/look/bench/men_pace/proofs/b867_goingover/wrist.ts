// B843 (2), B867 (1): how far each wrist of Vince and Donnie goes between two ticks of a whole night of the page
// (the sound's list read first), by the clip and step that is drawn on the tick it arrives. The bar asked: 60 mm.
// And the drawings with a wrist's or an elbow's joint under the felt's top inside the rail's ring (the bar: 0).
// (proofs/b843_wrist/wrist.ts with the count under the felt and the split by kind of clip added.)
// usage: npx tsx pipeline/look/bench/men_pace/proofs/b867_goingover/wrist.ts <out stem> <rough|film> <seed...>
// Writes <out stem>.tsv (a row a man, hand, clip, step and whether a going-over is mixed in) and <out stem>.txt.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { startNight } from "../../../../../../src/capture/worldtake";
import type { World } from "../../../../../../src/core/world";
import { readTheList } from "../../../../../../src/sound/testing/listread";
import { TABLE } from "../../../../../../src/scenes/table/layout";
import { MEN, seatMen, type Tier } from "../../../../../../tests/men.reach.helpers";

const BAR = 0.06;
const [stem, tier, ...seeds] = process.argv.slice(2);
const seated = await seatMen(tier as Tier);
const v = new THREE.Vector3();
interface Row { n: number; over: number; most: number; at: string; sum: number }
const rows = new Map<string, Row>();
const said: string[] = [`tier ${tier}, night.first to the night's end, seeds ${seeds.join(", ")}; the sound's list read before each night; every tick drawn, both men, both wrists (the bones hand_R and hand_L)`];
const perMan: Record<string, { ticks: number; moved: number; over: number }> = {};
const ringR = TABLE.feltRadius + TABLE.railRise;
const under: Record<string, { n: number; most: number; at: string; by: Map<string, number> }> = {};
let drawings = 0;
for (const seed of seeds.map(Number)) {
  seated.enter();
  await readTheList();
  const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
  const world = (): World => night.engine.world as World;
  const was: Record<string, number[] | null> = {};
  let n = 0;
  for (; n < 400000 && !world().game.over; n++) {
    night.engine.step(1);
    const w = world();
    for (const who of MEN) {
      const man = seated.men[who];
      const now = man.drawAt(w, w.tick).now as { name: string; step: number; as: string; mix?: number; from?: { name: string; step: number } };
      man.root.updateMatrixWorld(true);
      drawings++;
      for (const joint of ["hand_R", "hand_L", "forearm_R", "forearm_L"]) {
        man.bones.find((o) => o.name === joint)!.getWorldPosition(v);
        if (Math.hypot(v.x, v.z) >= ringR || v.y >= TABLE.feltY) continue;
        const u = (under[`${who} ${joint}`] ??= { n: 0, most: 0, at: "", by: new Map() });
        u.n++;
        u.by.set(`${now.name} step ${now.step}${now.mix !== undefined ? " going over" : ""}`, (u.by.get(`${now.name} step ${now.step}${now.mix !== undefined ? " going over" : ""}`) ?? 0) + 1);
        if (TABLE.feltY - v.y > u.most) {
          u.most = TABLE.feltY - v.y;
          u.at = `seed ${seed} tick ${w.tick} ${now.name} step ${now.step}`;
        }
      }
      for (const side of ["R", "L"] as const) {
        man.bones.find((o) => o.name === `hand_${side}`)!.getWorldPosition(v);
        const at = [v.x, v.y, v.z];
        const k = `${who}|${side}`;
        const p = was[k];
        was[k] = at;
        if (!p) continue;
        const d = Math.hypot(at[0]! - p[0]!, at[1]! - p[1]!, at[2]! - p[2]!);
        const pm = (perMan[k] ??= { ticks: 0, moved: 0, over: 0 });
        pm.ticks++;
        if (d > 1e-6) pm.moved++;
        if (d > BAR) pm.over++;
        const key = [who, side, now.name, now.step, now.mix !== undefined ? "going over" : ""].join("\t");
        const r = rows.get(key) ?? { n: 0, over: 0, most: 0, at: "", sum: 0 };
        if (d > 1e-6) {
          r.n++;
          r.sum += d;
        }
        if (d > BAR) r.over++;
        if (d > r.most) {
          r.most = d;
          r.at = `seed ${seed} tick ${w.tick}${now.from ? `, from ${now.from.name} step ${now.from.step}, mix ${now.mix!.toFixed(2)}` : ""}`;
        }
        rows.set(key, r);
      }
    }
  }
  said.push(`seed ${seed}: ${world().game.over ? "over" : "not over"} at tick ${world().tick}`);
}
seated.leave();
const mm = (x: number): string => (x * 1000).toFixed(1);
const list = [...rows.entries()].filter(([, r]) => r.n > 0).sort((a, b) => b[1].most - a[1].most);
for (const k of Object.keys(perMan).sort()) said.push(`${k.replace("|", " hand_")}: ${perMan[k]!.ticks} ticks, the wrist moved on ${perMan[k]!.moved}, over 60 mm on ${perMan[k]!.over}`);
said.push(`drawings (a man on a tick) ${drawings}; with a joint under the felt's top inside the rail's ring (hand_R, hand_L: the wrists; forearm_R, forearm_L: the elbows): ${Object.keys(under).length === 0 ? "0" : ""}`);
for (const k of Object.keys(under).sort()) said.push(`  ${k}: ${under[k]!.n} drawings, deepest ${mm(under[k]!.most)} mm (${under[k]!.at}); by clip and step: ${[...under[k]!.by].map(([c, n]) => `${c} ${n}`).join(", ")}`);
// By the kind of clip the step arrives in: ticks over 60 mm and the most, the clip's own steps and in a going-over.
const kindOf = (name: string): string => (/\.(call|raise|push-a-bet)\./.test(name) ? "push" : /\.sip\./.test(name) ? "sip" : /idle-at-the-table/.test(name) ? "idle" : /\.fold\./.test(name) ? "fold" : /top-up/.test(name) ? "top up" : "all others");
const kinds = new Map<string, { own: number; ownMost: number; go: number; goMost: number }>();
for (const [key, r] of list) {
  const [, , name, , going] = key.split("\t");
  const c = kinds.get(kindOf(name!)) ?? { own: 0, ownMost: 0, go: 0, goMost: 0 };
  if (going) {
    c.go += r.over;
    c.goMost = Math.max(c.goMost, r.most);
  } else {
    c.own += r.over;
    c.ownMost = Math.max(c.ownMost, r.most);
  }
  kinds.set(kindOf(name!), c);
}
said.push("by kind of clip: ticks over 60 mm, most mm: the clip's own steps | in a going-over (the 4 steps after a change)");
for (const k of ["push", "sip", "idle", "fold", "top up", "all others"]) {
  const c = kinds.get(k) ?? { own: 0, ownMost: 0, go: 0, goMost: 0 };
  said.push(`  ${k}: ${c.own}, ${mm(c.ownMost)} | ${c.go}, ${mm(c.goMost)}`);
}
said.push(`ticks over 60 mm in all: ${[...kinds.values()].reduce((a, c) => a + c.own + c.go, 0)}; in a going-over: ${[...kinds.values()].reduce((a, c) => a + c.go, 0)}`);
const overRows = list.filter(([, r]) => r.over > 0);
said.push(`rows (man, hand, clip, step, going over or not) with a step over 60 mm: ${overRows.length} of ${list.length}`);
const clipOf = new Map<string, { over: number; most: number; steps: Set<string> }>();
for (const [key, r] of overRows) {
  const [who, side, name, step] = key.split("\t");
  const c = clipOf.get(`${who} ${side} ${name}`) ?? { over: 0, most: 0, steps: new Set<string>() };
  c.over += r.over;
  c.most = Math.max(c.most, r.most);
  c.steps.add(step!);
  clipOf.set(`${who} ${side} ${name}`, c);
}
said.push("by clip, worst first: man hand clip: most mm; ticks over 60 mm; the steps they arrive on");
for (const [k, c] of [...clipOf.entries()].sort((a, b) => b[1].most - a[1].most)) said.push(`  ${k}: ${mm(c.most)}; ${c.over}; steps ${[...c.steps].map(Number).sort((a, b) => a - b).join(",")}`);
writeFileSync(`${stem}.tsv`, ["man\thand\tclip\tstep\tgoing_over\tticks_moved\tticks_over_60mm\tmost_mm\tmean_mm\tmost_at", ...list.map(([key, r]) => `${key}\t${r.n}\t${r.over}\t${mm(r.most)}\t${mm(r.sum / r.n)}\t${r.at}`)].join("\n") + "\n");
writeFileSync(`${stem}.txt`, said.join("\n") + "\n");
console.log(said.join("\n"));
