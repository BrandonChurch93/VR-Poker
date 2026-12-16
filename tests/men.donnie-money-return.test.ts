// B8993. Six late returns in night.first seed 3. Recreate the actual stamps
// and clocks, including the two-stack actions. A late touch is not a reason
// to cut off the wrist's way home when the next performance begins.
import * as THREE from "three";
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { PUSH_STEPS, REACH } from "../src/scenes/men/reach";
import { makeThing } from "../src/scenes/table/things";
import { seatMen } from "./men.reach.helpers";

const rows = [
  [72676, 72768, "push a bet", 0, 2, 0.445125, 0.821, 0.332649, "drum the rail"],
  [76936, 77036, "raise",      0, 2, 0.449723, 0.797, 0.329841, "drum the rail"],
  [77712, 77796, "call",       0, 1, 0.445758, 0.785, 0.329589, "idle"],
  [79140, 79224, "push a bet", 1, 2, 0.448151, 0.779, 0.333746, "fix his hair"],
  [81804, 81888, "ante",       1, 1, 0.446871, 0.767, 0.330972, "fix his hair"],
  [83768, 83844, "call",       1, 1, 0.446726, 0.755, 0.329274, "fix his hair"],
] as const;

for (const tier of ["rough", "film"] as const) it(tier + ": the free wrist finishes all six late pushes before idle", async () => {
  const seat = await seatMen(tier);
  try {
    const m = seat.men.Donnie, wrist = m.root.getObjectByName("hand_R")!;
    const k = config.clock.tickHz / config.clock.puppetStepHz;
    for (const stepped of [true, false]) {
      Object.assign(m, { stepped });
      for (const [since, end, action, variant, count, x, y, z, next] of rows) {
        const w = emptyWorld(config, 3);
        const s = w.men.Donnie;
        Object.assign(s, { action, variant, actionSince: since, actionUntil: end });
        for (let i = 0; i < count; i++) makeThing(w.things, "stack", [x, y - i * REACH.stackM, z], {
          data: { mvSeat: "Donnie", mvKind: action === "push a bet" ? "bet" : action, mvSince: since,
            mvFirst: since, mvUntil: end, mvAction: action, mvVariant: variant, mvNth: i, mvOf: count,
            mvTx: x, mvTy: y, mvTz: z, mvFx: x, mvFy: y - i * REACH.stackM, mvFz: z },
        });
        const clip = "donnie.action." + (action === "call" || action === "raise" ? action : "push-a-bet") + "." + (variant + 1);
        const late = seat.reach.Donnie.lateOf(clip, [x, y, z])!;
        expect(late.late).toBeGreaterThan(late.tail);
        const release = since + (PUSH_STEPS[clip]![0]![1] + late.late) * k;
        const sample = (t: number) => {
          w.tick = t;
          const shown = m.drawAt(w, t);
          if (t < end) expect(shown.now.name).toBe(clip);
          return wrist.getWorldPosition(new THREE.Vector3());
        };
        const sought = sample(end - 1);
        let p = sample(release);
        const start = p.clone();
        const poses = [p];
        for (let t = release + 1; t <= end + k; t++) {
          if (t === end) {
            const before = { action, variant, since, span: end - since, line: null, lineSince: 0 };
            Object.assign(s, { action: next, actionSince: end, actionUntil: end + 100,
              before, befores: [before], beforesLong: [before] });
          }
          const q = sample(t);
          expect(q.distanceTo(p), clip + " at " + t).toBeLessThanOrEqual(REACH.stepMostM);
          if ((t - since) % k) expect(q.distanceTo(p), clip + " held step at " + t).toBeLessThan(1e-6);
          if (poses.length >= k) expect(q.distanceTo(poses[poses.length - k]!), clip + " four ticks at " + t).toBeLessThanOrEqual(REACH.stepMostM);
          poses.push(q);
          if (t === end - 1) expect(q.distanceTo(sought)).toBeLessThan(1e-6);
          p = q;
        }
        expect(start.distanceTo(sought)).toBeGreaterThan(REACH.stepMostM);
      }
    }
  } finally { seat.leave(); }
}, 60000);
