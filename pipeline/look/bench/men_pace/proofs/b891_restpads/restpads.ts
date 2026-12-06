// B890 (4) / B891: where each man's finger pads are when he is at rest, for the table's builder to put each
// pile's spot 20 mm clear of them. One whole night of the page (night.first, the sound's list read first),
// every tick drawn; a drawing is "at rest" when the man's file says it is not playing a clip (`now.as` is not
// "PLAYS") and no going-over from the clip before is laid on it (`now.mix` is not set): the 4 drawn steps
// after a clip ends are counted apart and are not in the boxes. A pad is the vertices skinned most to the last bone of a finger (thumb_3, index_3, middle_3,
// ring_3, little_3 or pinky_3, _R and _L). Room metres: x toward Donnie's seat, z toward the player, y up.
// usage: npx tsx pipeline/look/bench/men_pace/proofs/b891_restpads/restpads.ts <out stem> <rough|film> <seed>
// Writes <out stem>.tsv (a row a man, hand and pad) and <out stem>.txt.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { startNight } from "../../../../../../src/capture/worldtake";
import type { World } from "../../../../../../src/core/world";
import { readTheList } from "../../../../../../src/sound/testing/listread";
import { TABLE } from "../../../../../../src/scenes/table/layout";
import { MEN, seatMen, type Tier } from "../../../../../../tests/men.reach.helpers";

const [stem, tier, seedS] = process.argv.slice(2);
const seed = Number(seedS);
const seated = await seatMen(tier as Tier);
const PAD = /^(thumb|index|middle|ring|little|pinky)_3_(R|L)$/;
interface Box { n: number; x0: number; x1: number; z0: number; z1: number; y0: number; sx: number; sz: number; in: number }
const box = (): Box => ({ n: 0, x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity, y0: Infinity, sx: 0, sz: 0, in: 0 });
const pads: Record<string, { s: THREE.SkinnedMesh; i: number; pad: string }[]> = {};
for (const who of MEN) {
  const list: { s: THREE.SkinnedMesh; i: number; pad: string }[] = [];
  seated.men[who].root.traverse((o) => {
    const s = o as THREE.SkinnedMesh;
    if (!s.isSkinnedMesh) return;
    const si = s.geometry.getAttribute("skinIndex");
    const sw = s.geometry.getAttribute("skinWeight");
    for (let i = 0; i < si.count; i++) {
      let b = 0;
      for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, b)) b = c;
      const name = s.skeleton.bones[si.getComponent(i, b)]!.name;
      if (PAD.test(name)) list.push({ s, i, pad: name });
    }
  });
  pads[who] = list;
}
const boxes = new Map<string, Box>();
const rest: Record<string, { ticks: number; rest: number; going: number; names: Map<string, number> }> = {};
const v = new THREE.Vector3();
seated.enter();
await readTheList();
const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
const world = (): World => night.engine.world as World;
let n = 0;
for (; n < 400000 && !world().game.over; n++) {
  night.engine.step(1);
  const w = world();
  for (const who of MEN) {
    const man = seated.men[who];
    const now = man.drawAt(w, w.tick).now as { name: string; step: number; as: string; mix?: number };
    const r = (rest[who] ??= { ticks: 0, rest: 0, going: 0, names: new Map() });
    r.ticks++;
    if (now.as === "PLAYS") continue;
    if (now.mix !== undefined) {
      r.going++;
      continue;
    }
    r.rest++;
    r.names.set(`${now.as} ${now.name} step ${now.step}`, (r.names.get(`${now.as} ${now.name} step ${now.step}`) ?? 0) + 1);
    man.root.updateMatrixWorld(true);
    const seen = new Set<THREE.Skeleton>();
    for (const q of pads[who]!) {
      if (!seen.has(q.s.skeleton)) {
        q.s.skeleton.update();
        seen.add(q.s.skeleton);
      }
      q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
      for (const key of [`${who}\t${q.pad.slice(-1)}\t${q.pad.slice(0, -4)}`, `${who}\t${q.pad.slice(-1)}\tall five`]) {
        let b = boxes.get(key);
        if (!b) boxes.set(key, (b = box()));
        b.n++;
        b.x0 = Math.min(b.x0, v.x);
        b.x1 = Math.max(b.x1, v.x);
        b.z0 = Math.min(b.z0, v.z);
        b.z1 = Math.max(b.z1, v.z);
        b.y0 = Math.min(b.y0, v.y);
        b.sx += v.x;
        b.sz += v.z;
        if (Math.hypot(v.x, v.z) < TABLE.feltRadius) b.in++;
      }
    }
  }
}
seated.leave();
const f = (x: number): string => x.toFixed(4);
const said: string[] = [`tier ${tier}, night.first seed ${seed} to the night's end (tick ${world().tick}, over ${world().game.over}), the sound's list read; felt's top y ${TABLE.feltY}, felt's radius ${TABLE.feltRadius}, table's outer radius ${TABLE.radius}`];
for (const who of MEN) {
  const r = rest[who]!;
  said.push(`${who}: ${r.ticks} ticks, at rest (no clip playing, no going-over) on ${r.rest}, not playing but in a going-over on ${r.going} (not in the boxes); drawn at rest as: ${[...r.names].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, c]) => `${k} (${c})`).join(", ")}`);
}
const head = "man\thand\tpad\tx_min\tx_max\tz_min\tz_max\tx_mean\tz_mean\tlowest_mm_over_felt\tvertex_readings\tshare_inside_felt_radius";
const lines = [...boxes.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, b]) => `${k}\t${f(b.x0)}\t${f(b.x1)}\t${f(b.z0)}\t${f(b.z1)}\t${f(b.sx / b.n)}\t${f(b.sz / b.n)}\t${((b.y0 - TABLE.feltY) * 1000).toFixed(1)}\t${b.n}\t${(b.in / b.n).toFixed(3)}`);
writeFileSync(`${stem}.tsv`, [head, ...lines].join("\n") + "\n");
said.push(head.replace(/\t/g, " | "), ...lines.filter((l) => l.includes("all five")).map((l) => l.replace(/\t/g, " | ")));
writeFileSync(`${stem}.txt`, said.join("\n") + "\n");
console.log(said.join("\n"));
