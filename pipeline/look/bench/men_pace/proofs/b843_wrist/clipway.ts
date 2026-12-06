// B843 (2): each clip's own poses (no reach, no going-over, no breath): how far each wrist goes from one puppet
// step to the next, and how many more steps a clip would need for no step over 60 mm on the same way.
// A run of steps over 60 mm of length L mm in n steps needs ceil(L / 60) steps: `more` = the sum over a clip's runs.
// usage: npx tsx pipeline/look/bench/men_pace/proofs/b843_wrist/clipway.ts <out stem> <rough|film>
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { MEN, seatMen, type Tier } from "../../../../../../tests/men.reach.helpers";

const BAR = 0.06;
const [stem, tier] = process.argv.slice(2);
const seated = await seatMen(tier as Tier);
seated.leave();
const v = new THREE.Vector3();
const out: string[] = ["man\thand\tclip\tsteps\tsteps_over_60mm\tmost_mm\tmost_at_step\tway_mm\tmore_steps_for_60mm\truns"];
const sums: string[] = [`tier ${tier}; each clip's own poses, a row a man, hand and clip; 60 mm a puppet step is 0.9 m/s`];
for (const who of MEN) {
  const man = seated.men[who] as unknown as { clips: Map<string, { steps: number }>; pose(name: string, step: number): void; root: THREE.Object3D; bones: THREE.Object3D[] };
  for (const side of ["R", "L"] as const) {
    const bone = man.bones.find((o) => o.name === `hand_${side}`)!;
    let clipsOver = 0;
    let more = 0;
    let n = 0;
    for (const name of [...man.clips.keys()].sort()) {
      const steps = man.clips.get(name)!.steps;
      const at: number[][] = [];
      for (let s = 0; s < steps; s++) {
        man.pose(name, s);
        man.root.updateMatrixWorld(true);
        bone.getWorldPosition(v);
        at.push([v.x, v.y, v.z]);
      }
      const d = at.slice(1).map((p, i) => Math.hypot(p[0]! - at[i]![0]!, p[1]! - at[i]![1]!, p[2]! - at[i]![2]!));
      const over = d.filter((x) => x > BAR).length;
      const most = Math.max(0, ...d);
      const runs: string[] = [];
      let extra = 0;
      for (let i = 0; i < d.length; i++) {
        if (d[i]! <= BAR) continue;
        let j = i;
        let len = 0;
        while (j < d.length && d[j]! > BAR) len += d[j++]!;
        const need = Math.ceil(len / BAR);
        extra += need - (j - i);
        runs.push(`steps ${i + 1}-${j}: ${(len * 1000).toFixed(0)} mm in ${j - i}, needs ${need}`);
        i = j;
      }
      n++;
      if (over) clipsOver++;
      more += extra;
      out.push([who, side, name, steps, over, (most * 1000).toFixed(1), d.indexOf(most) + 1, (d.reduce((a, b) => a + b, 0) * 1000).toFixed(0), extra, runs.join(" | ")].join("\t"));
    }
    sums.push(`${who} hand_${side}: ${clipsOver} of ${n} clips have a step over 60 mm in their own poses; ${more} puppet steps more in all for none`);
  }
}
const rows = out.slice(1).map((l) => l.split("\t")).filter((c) => Number(c[4]) > 0).sort((a, b) => Number(b[5]) - Number(a[5]));
sums.push("clips with a step over 60 mm, worst first: man hand clip: steps; steps over; most mm at step; more steps for 60; runs");
for (const c of rows) sums.push(`  ${c[0]} ${c[1]} ${c[2]}: ${c[3]}; ${c[4]}; ${c[5]} at ${c[6]}; +${c[8]}; ${c[9]}`);
writeFileSync(`${stem}.tsv`, out.join("\n") + "\n");
writeFileSync(`${stem}.txt`, sums.join("\n") + "\n");
console.log(sums.join("\n"));
