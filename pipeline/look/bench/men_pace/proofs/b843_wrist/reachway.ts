// B843 (2): the push clips WITH THE REACH (920940b7): how far the right wrist goes from one puppet step to the
// next when the hand is brought to a stack on his first pile, lying low (its middle 3 mm over the felt) and
// high (183 mm over, the highest MEASURED on Dec 5), and how many more steps the clip would need for no step
// over 60 mm on the same way. No going-over, no breath.
// usage: npx tsx pipeline/look/bench/men_pace/proofs/b843_wrist/reachway.ts <out stem> <rough|film>
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { PUSH_STEPS } from "../../../../../../src/scenes/men/reach";
import { TABLE } from "../../../../../../src/scenes/table/layout";
import { MEN, seatMen, type Tier } from "../../../../../../tests/men.reach.helpers";

const BAR = 0.06;
const [stem, tier] = process.argv.slice(2);
const seated = await seatMen(tier as Tier);
seated.leave();
const v = new THREE.Vector3();
const out: string[] = ["man\tclip\tstack_over_felt_mm\tsteps\ttouch_steps\tsteps_over_60mm\tmost_mm\tmost_at_step\tway_in_to_first_touch_mm\tsteps_in_now\tsteps_in_for_60mm\tmore_steps_for_60mm\truns"];
for (const who of MEN) {
  const man = seated.men[who] as unknown as { clips: Map<string, { steps: number }>; pose(name: string, step: number): void; root: THREE.Object3D; bones: THREE.Object3D[] };
  const reach = seated.reach[who];
  const bone = man.bones.find((o) => o.name === "hand_R")!;
  for (const name of reach.clips) {
    for (const over of [0.003, 0.183]) {
      const steps = man.clips.get(name)!.steps;
      const spot = reach.piles[0]!;
      const world = { things: { list: [{ id: "stack.test", kind: "stack", p: [spot[0], TABLE.feltY + over, spot[1]], data: { mvSeat: who, mvSince: 1000, mvKind: "bet", mvNth: 0, mvOf: 1, mvFx: spot[0], mvFy: TABLE.feltY + over, mvFz: spot[1] } }] } };
      const at: number[][] = [];
      for (let s = 0; s < steps; s++) {
        man.pose(name, s);
        man.root.updateMatrixWorld(true);
        reach.apply(world as never, { actionSince: 1000 } as never, { name, step: s, as: "PLAYS" } as never);
        man.root.updateMatrixWorld(true);
        bone.getWorldPosition(v);
        at.push([v.x, v.y, v.z]);
      }
      const d = at.slice(1).map((p, i) => Math.hypot(p[0]! - at[i]![0]!, p[1]! - at[i]![1]!, p[2]! - at[i]![2]!));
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
      const touch = PUSH_STEPS[name]![0]![0];
      const wayIn = d.slice(0, touch).reduce((a, b) => a + b, 0);
      out.push([who, name, over * 1000, steps, PUSH_STEPS[name]!.map((p) => p.join("-")).join(","), d.filter((x) => x > BAR).length, (most * 1000).toFixed(1), d.indexOf(most) + 1, (wayIn * 1000).toFixed(0), touch, Math.ceil(wayIn / BAR), extra, runs.join(" | ")].join("\t"));
    }
  }
}
writeFileSync(`${stem}.tsv`, out.join("\n") + "\n");
console.log(out.join("\n"));
