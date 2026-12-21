import { afterAll, beforeAll, expect, it } from "vitest";
import { config } from "../../src/core/config";
import { Quaternion, Vector3 } from "three";
import type { Pose } from "../../src/core/world";
import { forgetActFiles } from "../../src/faces/acts";
import { bodyActClock } from "../../src/faces/body-act";
import { gesturesAt } from "../../src/faces/gesture-cue";
import { headOf } from "../../src/faces/head";
import { parseGlb } from "../../src/scenes/sal/built/testing";
import { carriedGlassOf, GLASS_ID } from "../../src/scenes/table/glasshold";
import { salSipGlassPose } from "../../src/scenes/table/glass";
import { TABLE } from "../../src/scenes/table/layout";
import { joinVince, seatVince } from "../../src/scenes/vince/built/man";
import { ownDrawnAt, SIPS } from "../../src/scenes/vince/built/played";
import { bench, k, load, start } from "./bench";
import { observe, pickSample } from "./pilot";

beforeAll(load);
afterAll(forgetActFiles);
for (const tier of ["rough", "film"] as const) {
  it(`${tier}: native built prop relative to its parent and three sip plays`, async () => {
    const prefix = (process.env.B16910_ROOT ?? ".") + "/public/assets/men/vince-";
    const [b, h] = await Promise.all(["body", "head"].map(part => parseGlb(prefix + part + "." + tier + ".glb")));
    const head = headOf("Vince", tier, h!.scene);
    const man = joinVince({ config, tier, head, body: b!.scene, animations: b!.animations });
    seatVince(man, config);
    try {
      const pick = head.own!;
      const w = bench("idle");
      for (const stepped of [true, false]) {
        man.stepped = stepped;
        const sample = observe(w), marks = [];
        let prev = pick.node.position.clone(), max = 0, edge = -1, bite = 0;
        for (let t = start; t < start + 104; t++) {
          w.tick = t;
          const shown = man.drawAt(w, t);
          const a = bodyActClock(w, "Vince", t, config);
          expect(pick.node.parent === pick.home && pick.node.visible).toBe(true);
          const d = prev.distanceTo(pick.node.position);
          if (a?.since === t) {
            expect(gesturesAt(w, "Vince", config)).toContainEqual({ man: "Vince", id: "F1.28", since: t });
            edge = d;
          }
          if (a) max = Math.max(max, d);
          const current = shown.face!.shapes.vince_toothpickBite!;
          bite = Math.max(bite, current);
          const mark = sample(w, pickSample(man, shown));
          if (mark) marks.push(mark);
          prev = pick.node.position.clone();
        }
        console.info({ tier, stepped, edge, max, bite });
        expect(edge).toBe(0);
        expect(max).toBeGreaterThan(0);
        expect(marks).toEqual([{ mark: "blocked", tick: start + 33, active: false }]);
      }
      for (const variant of [0, 1, 2]) {
        const sip = bench("sip", variant);
        const g = sip.things.list.find(x => x.id === GLASS_ID.Vince)!;
        const name = `vince.action.sip.${variant + 1}`;
        const row = SIPS[name]!;
        expect(man.sips.get(name)).toMatchObject(row);
        const hold = man.body.holds.R!;
        const pose = (): Pose => ({
          p: hold.getWorldPosition(new Vector3()).toArray(),
          q: hold.getWorldQuaternion(new Quaternion()).toArray(),
        });
        man.pose(name, row.grab);
        const grab = pose();
        let maxMm = 0;
        for (let step = row.grab; step <= row.back; step++) {
          sip.tick = start + step * k;
          const actual = man.drawAt(sip, sip.tick).drawn;
          expect([actual.name, actual.step]).toEqual([name, step]);
          expect(ownDrawnAt(sip.men.Vince, sip.tick, k)).toMatchObject({ name, step });
          const carried = carriedGlassOf(sip, g, sip.tick, k);
          expect(!!carried).toBe(step > row.grab && step < row.back);
          if (carried) {
            const drawn = salSipGlassPose(pose(), grab, g, TABLE.feltY);
            maxMm = Math.max(maxMm, 1000 * new Vector3(...drawn.p).distanceTo(new Vector3(...carried.p)));
          }
        }
        console.info({ tier, name, maxMm });
        expect(maxMm).toBeLessThan(2);
      }
    } finally { man.dispose(); }
  }, 30000);
}
