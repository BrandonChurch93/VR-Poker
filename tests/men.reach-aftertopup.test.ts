// A PUSH BEGUN AS A CUT OVER HIS TOP UP DRAWS THE HAND'S WAY HOME WHOLE (the lead's B1949 (2), B1989 (2), (3) and
// B2010 (4), Dec 6, 2026: "A cut is a fault and is mended"; "its row on the case itself").
//
// The case: a push clip with none of his stacks on its move (they went with the top up before it), come into
// from his top-up clip (src/scenes/men/reach.ts, `afterTopUp`). The hand's way in to the first touch then takes
// more steps than the clip's own (`late`), and as many of the clip's steps after the touch are left out.
//
// What it reads: Vince and Donnie, rough, each with his reach made; EVERY push clip of his, come into from EVERY
// step of EVERY top-up clip of his; for each such case with a late touch, the clip's step the reach has drawn
// on each step of the performance (`drawnOf`), and the right wrist (the bone hand_R) of the file's own pose on
// those steps, read on a second man with no reach.
//
// Held, with no number tuned (B843 (2)):
//  1. the performance's last step draws the clip's last step: the hand is home when the action after begins;
//  2. the clip's steps drawn never go back;
//  3. from the first touch on, the wrist's way between two steps drawn after one another is no longer than
//     `REACH.stepMostM` (the reach's own most a step, 60 mm), or than the clip's own longest step after its
//     first touch where the file itself goes further.
//
// Seen failing first on 9a8240ed (the merge of next19 ac150967 into agent/rough-bodies, b777b5cc, and its pins)
// without the mend, MEASURED there: Vince 234 cases, 179 with a late touch, 63 not home on the last step (the
// furthest 12.6 mm, vince.action.call.1 from his top up's steps 14 and 15); Donnie 189 cases, 181 late, 125 not
// home (the furthest 206.9 mm, donnie.action.call.2 from his top up's step 5); no step back and none over the
// most on either. With the mend: 0 not home on both. On 6dd87155 the nights held two such cuts, list read: Donnie's right wrist went home in one
// tick, 207.3 mm at seed 1987 tick 38888 (donnie.action.call.2) and 141.4 mm at seed 3 tick 86216
// (donnie.action.raise.2).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { freshWorld, seatThree, type Man, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { REACH } from "../src/scenes/men/reach";

const TOP_UP: Record<"Vince" | "Donnie", string> = { Vince: "vince.action.top-up-his-money", Donnie: "donnie.action.top-up-his-money" };

describe("a push with no stack on its move, begun as a cut over his top up (B1949 (2), B2010 (4))", () => {
  let withReach: SeatedMen | null = null;
  let bare: SeatedMen | null = null;
  for (const m of ["Vince", "Donnie"] as const) {
    it(`${m}, rough: every push clip from every step of every top-up clip: the way home is drawn whole and no step of it is longer than the reach's most or the clip's own`, async () => {
      withReach ??= await seatThree("rough");
      bare ??= await seatThree("rough", false);
      const reach = withReach.reaches[m as Man]!;
      const world = freshWorld(2);
      const none = { things: { list: [] } } as never;
      const s = world.men[m];
      const p = new THREE.Vector3();
      const wristOf = new Map<string, THREE.Vector3[]>();
      const wrists = (clip: string): THREE.Vector3[] => {
        let w = wristOf.get(clip);
        if (!w) {
          w = [];
          for (let c = 0; c < bare!.steps[clip]!; c++) {
            bare!.men[m as Man].drawAt(world, 0, { play: { name: clip, step: c } });
            bare!.men[m as Man].root.updateMatrixWorld(true);
            bare!.bones[m as Man].R.getWorldPosition(p);
            w.push(p.clone());
          }
          wristOf.set(clip, w);
        }
        return w;
      };
      const topUps = Object.keys(withReach.steps).filter((n) => n.startsWith(TOP_UP[m])).sort();
      expect(topUps.length, `${m}: top-up clips in his file`).toBeGreaterThan(0);
      expect(reach.clips.length, `${m}: push clips`).toBeGreaterThan(0);
      let cases = 0, late = 0;
      const notHome: string[] = [], back: string[] = [], far: string[] = [];
      let worstLeft = 0, worstLeftAt = "", worstStep = 0, worstStepAt = "";
      for (const clip of reach.clips) {
        const n = withReach.steps[clip]!;
        const first = reach.lateOf(clip, null)!.first;
        const w = wrists(clip);
        let own = 0;
        for (let c = first + 1; c < n; c++) own = Math.max(own, w[c]!.distanceTo(w[c - 1]!));
        const most = Math.max(REACH.stepMostM, own) + 1e-6;
        for (const topUp of topUps) {
          for (let b = 0; b < withReach.steps[topUp]!; b++) {
            cases++;
            const came = { step: 0, before: { name: topUp, step: b, as: "PLAYS" } } as never;
            const seq: number[] = [];
            for (let step = 0; step < n; step++) seq.push(reach.drawnOf(none, s, { name: clip, step, as: "PLAYS" as const }, () => came).step);
            if (seq.every((c, i) => c === i)) continue;
            late++;
            const say = `${clip} from ${topUp} step ${b}`;
            const left = w[seq[n - 1]!]!.distanceTo(w[n - 1]!) * 1000;
            if (seq[n - 1] !== n - 1) notHome.push(`${say}: the last step draws the clip's step ${seq[n - 1]} of ${n - 1}, ${left.toFixed(1)} mm from home`);
            if (left > worstLeft) { worstLeft = left; worstLeftAt = say; }
            for (let i = 1; i < n; i++) {
              if (seq[i]! < seq[i - 1]!) back.push(`${say}: step ${i} draws ${seq[i]} after ${seq[i - 1]}`);
              if (seq[i - 1]! < first) continue;
              const d = w[seq[i]!]!.distanceTo(w[seq[i - 1]!]!);
              if (d * 1000 > worstStep) { worstStep = d * 1000; worstStepAt = `${say}, the clip's steps ${seq[i - 1]} -> ${seq[i]}`; }
              if (d > most) far.push(`${say}: the clip's steps ${seq[i - 1]} -> ${seq[i]}, ${(d * 1000).toFixed(1)} mm (the most ${(most * 1000).toFixed(1)})`);
            }
          }
        }
      }
      console.log(
        `MEASURED ${m} rough: ${reach.clips.length} push clips x ${topUps.length} top-up clips, ${cases} cases, ${late} with a late touch; ` +
        `not home on the last step: ${notHome.length} (the furthest ${worstLeft.toFixed(1)} mm, ${worstLeftAt || "none"}); steps going back: ${back.length}; ` +
        `steps after the touch over the most: ${far.length}; the longest step after the touch ${worstStep.toFixed(1)} mm (${worstStepAt || "none"})`,
      );
      for (const line of notHome.slice(0, 3)) console.log(`  NOT HOME ${line}`);
      for (const line of far.slice(0, 3)) console.log(`  FAR ${line}`);
      expect(late, `${m}: cases with a late touch (the row reads nothing without one)`).toBeGreaterThan(0);
      expect(back).toEqual([]);
      expect(notHome).toEqual([]);
      expect(far).toEqual([]);
    }, 120_000);
  }
});
