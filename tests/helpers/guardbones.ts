// Capture just the steps enclosing the real table interaction. Run the two
// bodies through them independently: a numerical target alone isn't a touch.
import { expect, test } from "vitest";
import { Vector3 } from "three";
import type { World } from "../../src/core/world";
import { leftCashPoseAt } from "../../src/scenes/men/cashhold";
import { linePoseAt, type LinePose } from "../../src/scenes/men/lineplay";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";

export function guardBones(id: string, k: number, man: "Vince" | "Donnie" = "Vince", layer: "line" | "cash" = "line") {
  const side = layer === "cash" ? "L" : "R";
  const sample: World[] = [];
  let last = -Infinity;
  let before: World | undefined;
  return {
    step(w: World, p: LinePose | null) {
      if (p) last = w.tick;
      if (w.tick % k !== 0) return;
      if (w.tick <= last + 2 * k) {
        if (!sample.length && before) sample.push(before);
        sample.push(structuredClone(w));
      } else if (!sample.length) before = structuredClone(w);
    },
    check() {
      for (const tier of ["rough", "film"] as const) test(id + " lands on the table target and can be sought, " + tier, async () => {
        const seated = await seatThree(tier, true);
        try {
          const m = seated.men[man];
          const at = (name: string) => m.root.getObjectByName(name)!.getWorldPosition(new Vector3());
          let peak = 0, miss = 0, hits = 0, peakTick = 0;
          let prev: Vector3 | undefined, hit: { w: World; tip: Vector3 } | undefined;
          const moves = new Set<string>();
          for (const w of sample) {
            const p = layer === "cash" ? leftCashPoseAt(w, man, w.tick, k) : linePoseAt(w, man, w.tick, k);
            const { order } = m.drawAt(w, w.tick) as { order: string[] };
            const wrist = at("hand_" + side);
            const delta = prev ? wrist.distanceTo(prev) : 0;
            if (delta > peak) { peak = delta; peakTick = w.tick; }
            prev = wrist;
            moves.add([w.men[man].action, p?.id ?? "-", order.includes(layer) ? layer : "-"].join(":"));
            if (p?.id !== id || p.R.share !== 1) continue;
            expect(order).toContain(layer);
            if (layer === "cash") expect(order).not.toContain("line");
            const tip = at("index_3_" + side);
            miss = Math.max(miss, tip.distanceTo(new Vector3(...p.R.at)));
            if (!hit) hit = { w, tip };
            hits++;
          }
          console.log("MEASURED", id, tier, "touch steps", hits, "miss mm", miss * 1000, "largest step mm", peak * 1000, "at", peakTick, [...moves].join(" "));
          expect(hits).toBeGreaterThan(0);
          expect(miss).toBeLessThan(0.003);
          expect(peak).toBeLessThanOrEqual(0.060);
          const { w, tip } = hit!;
          m.drawAt(w, w.tick);
          expect(at("index_3_" + side).distanceTo(tip)).toBeLessThan(0.00001);
          if (layer === "cash") {
            const occupied = structuredClone(w);
            occupied.men[man].cards = "held";
            expect(leftCashPoseAt(occupied, man, w.tick, k)).toBeNull();
            expect((m.drawAt(occupied, w.tick) as { order: string[] }).order).not.toContain("cash");
          }
          // A poker job or another man's unrelated alarm owns the arm.
          const interrupted = structuredClone(w);
          interrupted.men[man].args = ["use.camera.shot." + man.toLowerCase()];
          expect(linePoseAt(interrupted, man, w.tick, k, true)).toBeNull();
          interrupted.men[man].action = "call";
          expect(linePoseAt(interrupted, man, w.tick, k)).toBeNull();
        } finally { seated.leave(); }
      }, 180000);
    },
  };
}
