// PROBE (the lead's B5372 (4), Dec 9, 2026): a forecast, no build, no file of the game changed, no night run.
// For every push clip of Vince's and Donnie's files and every grab of it: the FILE's wrist on the steps after the
// let go, the reach's own floor over the felt on each step (as reach.ts's floorAt has it), and the arithmetic of
// a form in which what is DRAWN goes in equal straight steps. Not a rule; removed after the read.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { expect, test } from "vitest";
import { config } from "../src/core/config";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { PUSH_STEPS, REACH, sharesAt } from "../src/scenes/men/reach";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { TABLE } from "../src/scenes/table/layout";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { MEN, seatMen, type Man } from "./men.reach.helpers";

const TIER = "rough" as const;
const PAD = /^(thumb|index|middle|ring|little|pinky)_3_R$/;
const OUT = process.env.F4_OUT ?? "/tmp/gen/wr/follow4/out.txt";
const N = 6;

test("the follow's fourth forecast", async () => {
  const seated = await seatMen(TIER);
  const file = (man: string): string => repoPath("public", "assets", "men", `${man}-body.${TIER}.glb`);
  type Body = { root: THREE.Object3D; bones: THREE.Object3D[]; clips: Map<string, { steps: number }>; pose(n: string, s: number): void };
  const vb = await parseGlb(file("vince"));
  const v2 = joinVince({ config, body: vb.scene, animations: vb.animations, tier: TIER } as never) as unknown as Body;
  seatVince(v2 as never, config);
  const db = await parseGlb(file("donnie"));
  const d2 = joinDonnie({ config, body: db.scene, animations: db.animations } as never) as unknown as Body;
  seatDonnie(d2 as never, config);
  const second: Record<Man, Body> = { Vince: v2, Donnie: d2 };
  const out: string[] = [];
  const mm = (x: number) => (x * 1000).toFixed(3);
  const p1 = (p: THREE.Vector3) => `[${(p.x * 1000).toFixed(2)},${(p.y * 1000).toFixed(2)},${(p.z * 1000).toFixed(2)}]`;
  out.push(`tier ${TIER}; TABLE.feltY ${mm(TABLE.feltY)} mm, feltRadius ${mm(TABLE.feltRadius)}, REACH.railM ${mm(REACH.railM)}, wristOverM ${mm(REACH.wristOverM)}, clearM ${mm(REACH.clearM)}, stillM ${mm(REACH.stillM)}, easeSteps ${REACH.easeSteps}; n at most ${N}`);
  const a = new THREE.Vector3();
  for (const who of MEN) {
    const b = second[who];
    const hand = b.bones.find((o) => o.name === "hand_R")!;
    const pads: { s: THREE.SkinnedMesh; i: number }[] = [];
    b.root.traverse((o) => {
      const s = o as THREE.SkinnedMesh;
      if (!s.isSkinnedMesh) return;
      const si = s.geometry.getAttribute("skinIndex");
      const sw = s.geometry.getAttribute("skinWeight");
      for (let i = 0; i < si.count; i++) {
        let most = 0;
        for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, most)) most = c;
        if (PAD.test(s.skeleton.bones[si.getComponent(i, most)]?.name ?? "")) pads.push({ s, i });
      }
    });
    out.push(`\n== ${who}: pads' vertices ${pads.length}; push clips ${[...b.clips.keys()].filter((n) => PUSH_STEPS[n]).sort().join(", ")}`);
    for (const name of [...b.clips.keys()].filter((n) => PUSH_STEPS[n]).sort()) {
      const steps = b.clips.get(name)!.steps;
      const pairs = PUSH_STEPS[name]!;
      const track = { steps, pairs };
      const grabs = seated.reach[who].grabsOf(name);
      const wrist: THREE.Vector3[] = [];
      const low: number[] = [];
      const mats: THREE.Matrix4[] = [];
      for (let s = 0; s < steps; s++) {
        b.pose(name, s);
        b.root.updateMatrixWorld(true);
        const seen = new Set<THREE.Skeleton>();
        let lowest = Infinity;
        for (const p of pads) {
          if (!seen.has(p.s.skeleton)) { p.s.skeleton.update(); seen.add(p.s.skeleton); }
          p.s.getVertexPosition(p.i, a).applyMatrix4(p.s.matrixWorld);
          lowest = Math.min(lowest, a.y);
        }
        const w = hand.getWorldPosition(new THREE.Vector3());
        wrist.push(w);
        mats.push(hand.matrixWorld.clone());
        low.push(lowest - w.y);
      }
      /** The reach's own floor for the wrist on a step (floorAt with the grab's grip of that step, the reach's share to the money 0). Null: off the table. */
      const leastAt = (s: number): number | null => {
        const g = grabs[sharesAt(track, s).pair];
        const grip = g ? a.copy(g.grip as THREE.Vector3).applyMatrix4(mats[s]!) : a.copy(wrist[s]!);
        if (Math.hypot(grip.x, grip.z) >= TABLE.feltRadius + REACH.railM) return null;
        return TABLE.feltY + Math.max(REACH.wristOverM, REACH.clearM - low[s]!);
      };
      out.push(`\n-- ${name}: ${steps} steps, pairs ${JSON.stringify(pairs)}`);
      for (let last = 0; last < pairs.length; last++) {
        const letGo = pairs[last]![1];
        const until = Math.min(steps - 1, pairs[pairs.length - 1]![1] + REACH.easeSteps);
        const most = Math.min(N, until - letGo);
        const far = (i: number): number => wrist[letGo + i]!.distanceTo(wrist[letGo + i - 1]!);
        const fs: string[] = [];
        for (let i = 1; i <= most; i++) fs.push(mm(far(i)));
        if (!(most >= 3 && (far(1) < REACH.stillM || far(2) < REACH.stillM))) {
          out.push(`  grab ${last} (let go ${letGo}): file steps after ${fs.join(", ")}: the clip's wrist does not stand on the first two (or fewer than 3 steps): the form does nothing`);
          continue;
        }
        let n = 3;
        while (n < most && far(n + 1) >= REACH.stillM) n++;
        // What is drawn today (modelled): the file's wrist with the reach's share of the lift over the felt.
        const at: THREE.Vector3[] = [];
        const least: (number | null)[] = [];
        const abs: number[] = [];
        for (let i = 0; i <= n; i++) {
          const s = letGo + i;
          const l = leastAt(s);
          const sh = sharesAt(track, s).abs;
          least.push(l); abs.push(sh);
          const p = wrist[s]!.clone();
          if (l !== null && p.y < l) p.y += (l - p.y) * sh;
          at.push(p);
        }
        const chord = (P: THREE.Vector3[]) => P.slice(1).map((p, i) => p.distanceTo(P[i]!));
        const L = chord(at).reduce((x, y) => x + y, 0);
        // n straight steps of one length c along the way through at[0..n]: from each point the first place further on at c.
        const walk = (c: number): THREE.Vector3[] | null => {
          const W = [at[0]!.clone()];
          let seg = 0; let t = 0;
          for (let j = 1; j < n; j++) {
            const P = W[j - 1]!;
            let found = false;
            for (; seg < n; seg++, t = 0) {
              const A = at[seg]!, B = at[seg + 1]!;
              if (B.distanceTo(P) < c) continue;
              // |A + u (B - A) - P| = c, the root at or after t
              const d = B.clone().sub(A), e = A.clone().sub(P);
              const qa = d.dot(d), qb = 2 * d.dot(e), qc = e.dot(e) - c * c;
              const disc = Math.max(0, qb * qb - 4 * qa * qc);
              const u = qa > 0 ? (-qb + Math.sqrt(disc)) / (2 * qa) : 1;
              t = Math.min(1, Math.max(t, u));
              W.push(A.clone().lerp(B, t));
              found = true;
              break;
            }
            if (!found) return null;
          }
          W.push(at[n]!.clone());
          return W;
        };
        let lo = 0, hi = L / n;
        for (let k = 0; k < 60; k++) {
          const c = (lo + hi) / 2;
          const W = walk(c);
          if (!W || W[n]!.distanceTo(W[n - 1]!) < c) hi = c; else lo = c;
        }
        const W = walk(lo)!;
        const row = (P: THREE.Vector3[]) => chord(P).map(mm).join(", ");
        out.push(`  grab ${last} (let go ${letGo}), n ${n}: file steps after ${fs.join(", ")}`);
        out.push(`     reach's share on the steps ${abs.map((x) => x.toFixed(3)).join(", ")}; low (pads' lowest less wrist) ${Array.from({ length: n + 1 }, (_, i) => mm(low[letGo + i]!)).join(", ")}`);
        out.push(`     floor for the wrist of each step's own pose ${least.map((l) => (l === null ? "off" : mm(l))).join(", ")}; file wrist height ${Array.from({ length: n + 1 }, (_, i) => mm(wrist[letGo + i]!.y)).join(", ")}`);
        out.push(`     DRAWN today (file with the share of the lift): steps ${row(at)} sum ${mm(L)}; places ${at.map(p1).join(" ")}`);
        out.push(`     FORM, all ${n} straight steps equal: ${row(W)} (c ${mm(lo)}); heights ${W.map((p) => mm(p.y)).join(", ")}`);
        const under = W.map((p, j) => (least[j] === null ? 0 : Math.max(0, (least[j] as number) - p.y)));
        out.push(`     the form's wrist UNDER the floor of the step's own pose by ${under.map(mm).join(", ")} mm; ahead of today's by ${W.map((p, j) => mm(p.distanceTo(at[j]!))).join(", ")}`);
        const Wf = W.map((p, j) => { const q = p.clone(); if (least[j] !== null && q.y < (least[j] as number)) q.y = least[j] as number; return q; });
        out.push(`     the same with each step's own floor laid on after: steps ${row(Wf)}`);
        if (pairs.length > 1 && last < pairs.length - 1) out.push(`     (the next grab's touch is step ${pairs[last + 1]![0]}: ${pairs[last + 1]![0] - letGo} after this let go)`);
      }
    }
  }
  writeFileSync(OUT, out.join("\n") + "\n");
  expect(out.length).toBeGreaterThan(3);
});
