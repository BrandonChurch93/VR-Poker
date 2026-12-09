// SCRATCH PROBE, never committed to a line (the lead's B5273 (3)): the wrist's step joined smooth on the ticks about the 16,
// the first tick after them too, the file (a hooked scratch copy of aa3c5c76's) beside the trial (a hooked scratch copy of
// the trial's file), and the sizes said in px from the seat BY SUM (no picture is drawn). A count, not a proof.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
import { registerReach } from "../src/scenes/men/reach";
import { joinDonnie, reachDonnie, seatDonnie } from "./zz.donniemanP";
import { joinDonnie as joinTrial, reachDonnie as reachTrial, seatDonnie as seatTrial } from "./zz.donnieman635";

const OUT = "/tmp/scratch/p11/stepw.donnie.R.txt";
const SEED = 1987, FROM = 51880, TO = 51944, AFTER = 51924;
type Man = { stepped: boolean; drawAt: (w: never, t: number) => unknown; root: THREE.Object3D };
const mm = (m: number): string => (m * 1000).toFixed(4);

describe("B5273 (3): the wrist's step about the 16 ticks, Donnie", () => {
  it("prints it", async () => {
    const read = await readTheList();
    const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const held = new Map<string, unknown>();
    const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
    const offs: (() => void)[] = [];
    const make = async (stepped: boolean, trial: boolean): Promise<Man> => {
      const b = await parseGlb(repoPath("public", "assets", "men", "donnie-body.rough.glb"));
      const h = await parseGlb(repoPath("public", "assets", "men", "donnie-head.rough.glb"));
      const o = { config, body: b.scene, animations: b.animations, tier: "rough", head: headOf("Donnie", "rough", h.scene), lines, stepped } as never;
      const m = trial ? joinTrial(o) : joinDonnie(o);
      if (trial) seatTrial(m as never, config); else seatDonnie(m as never, config);
      const reach = trial ? reachTrial(m as never, config) : reachDonnie(m as never, config);
      if (!reach) throw new Error("his reach was not made");
      if (stepped) offs.push(registerReach(reach));
      return m as unknown as Man;
    };
    const men = { steps: await make(true, false), smooth: await make(false, false), trial: await make(false, true) };
    const hand = (m: Man): THREE.Object3D => { let f: THREE.Object3D | null = null; m.root.traverse((o) => { if (!f && (o as THREE.Bone).isBone && o.name === "hand_R") f = o; }); if (!f) throw new Error("no hand_R"); return f; };
    const hands = { steps: hand(men.steps), smooth: hand(men.smooth), trial: hand(men.trial) };
    const w = night.engine.world as World;
    while (w.tick < FROM && !w.game.over) night.engine.step(Math.min(500, FROM - w.tick));
    expect(w.tick).toBe(FROM);
    const at = { steps: new THREE.Vector3(), smooth: new THREE.Vector3(), trial: new THREE.Vector3() };
    const was = { steps: new THREE.Vector3(), smooth: new THREE.Vector3(), trial: new THREE.Vector3() };
    const out: string[] = [`STEP WINDOW Donnie seed ${SEED} | ticks ${FROM} to ${TO}, the men drawn from tick ${FROM} on every tick | rough | LISTREAD ${read.said}`];
    let has = false, afterRow = "", mostMore = 0, mostMoreAt = -1, mostFile = 0, mostFileAt = -1, mostTrial = 0, mostTrialAt = -1;
    const view = gameViews["room.v1"]!;
    const eye = new THREE.Vector3(...view.from), aim = new THREE.Vector3(...view.aim).sub(eye).normalize();
    const t = Math.tan((eyesFovDegrees(config, 16 / 9) * Math.PI) / 360);
    let sums = "";
    for (; w.tick <= TO && !w.game.over; night.engine.step(1)) {
      for (const j of ["steps", "smooth", "trial"] as const) { men[j].drawAt(w as never, w.tick); men[j].root.updateMatrixWorld(true); hands[j].getWorldPosition(at[j]); }
      if (has) {
        const sf = at.smooth.distanceTo(was.smooth), st = at.trial.distanceTo(was.trial), ss = at.steps.distanceTo(was.steps);
        if (sf > 1e-9 || st > 1e-9 || w.tick === AFTER) {
          const row = `tick ${w.tick} | ${String((w.men.Donnie as unknown as { action: string }).action)} | the wrist's step onto this tick, mm: the file smooth ${mm(sf)}, the trial smooth ${mm(st)} (${st >= sf ? "+" : "-"}${mm(Math.abs(st - sf))}), the join in steps ${mm(ss)} | the wrist apart, mm: steps-smooth ${mm(at.steps.distanceTo(at.smooth))}, steps-trial ${mm(at.steps.distanceTo(at.trial))}`;
          out.push(row);
          if (w.tick === AFTER) afterRow = row;
        }
        if (st - sf > mostMore) { mostMore = st - sf; mostMoreAt = w.tick; }
        if (sf > mostFile) { mostFile = sf; mostFileAt = w.tick; }
        if (st > mostTrial) { mostTrial = st; mostTrialAt = w.tick; }
      }
      if (w.tick === AFTER) {
        const d = at.trial.clone().sub(eye), far = d.length(), z = d.dot(aim);
        const px = (h: number, depth: number): number => h / (2 * depth * t);
        sums = `PX BY SUM (no picture drawn) | the seat's eye (the view room.v1's place) ${view.from.map((v) => v.toFixed(3)).join(" ")} | upright angle ${eyesFovDegrees(config, 16 / 9)} degrees | his right wrist at tick ${w.tick}: ${far.toFixed(4)} m from the eye, ${z.toFixed(4)} m deep along that view's aim | px a mm there: 720 high ${(px(720, z) / 1000).toFixed(4)} by depth (${(px(720, far) / 1000).toFixed(4)} looked at straight), 1080 high ${(px(1080, z) / 1000).toFixed(4)} (${(px(1080, far) / 1000).toFixed(4)}), 2160 high ${(px(2160, z) / 1000).toFixed(4)} (${(px(2160, far) / 1000).toFixed(4)})`;
        out.push(sums);
        out.push(`PXK ${px(720, z) / 1000} ${px(1080, z) / 1000} ${px(2160, z) / 1000}`);
      }
      for (const j of ["steps", "smooth", "trial"] as const) was[j].copy(at[j]);
      has = true;
    }
    for (const off of offs) off();
    out.push(`IN THE WINDOW | the largest wrist step joined smooth: the file ${mm(mostFile)} mm (tick ${mostFileAt}), the trial ${mm(mostTrial)} mm (tick ${mostTrialAt}) | the trial's step over the file's at most by ${mm(mostMore)} mm (tick ${mostMoreAt})`);
    expect(afterRow).not.toBe("");
    expect(sums).not.toBe("");
    for (const l of out) console.log(l);
    writeFileSync(OUT, out.join("\n") + "\n");
  }, 300_000);
});
