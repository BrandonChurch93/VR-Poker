import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import { seatSal, type DrawOptions } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.SEED ?? 2);
const STOP = Number(process.env.STOP ?? 1e9);
const NAMED = new Set((process.env.NAMED ?? "6587,8642,30730,30731,30733,30734").split(",").map(Number));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;
describe("hold", () => {
  it("between whole steps", async () => {
    await readTheList();
    const names = ["full", "noLaugh", "noBreath", "noShoulders", "noShare", "bare"].filter((n) => !ONLY || ONLY.has(n));
    const men = await Promise.all(names.map(() => joinFromDisk("rough", { stepped: process.env.STEPPED !== "0" })));
    for (const m of men) seatSal(m, config);
    const holdOf = (m: any): THREE.Object3D => m.body?.holds?.L ?? m.root.getObjectByName("hand_L");
    console.log(`stepped ${men[0]!.stepped}; hold object: ${(men[0] as any).body?.holds?.L ? "body.holds.L" : "hand_L"}`);
    const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const world = night.engine.world;
    const was = names.map(() => new THREE.Vector3());
    const now = new THREE.Vector3();
    const stat = names.map(() => ({ over5: 0, mid: 0, under1: 0, still: 0, most: 0, at: "", by: new Map<string, number>(), onStepOver5: 0 }));
    let has = false, ticks = 0, off = 0;
    while (!world.game.over && world.tick <= STOP) {
      night.engine.step(1);
      ticks++;
      const s = world.men.Sal;
      const offStep = (world.tick - s.actionSince) % k !== 0;
      if (offStep) off++;
      let face: any = null;
      const named: string[] = [];
      for (let i = 0; i < names.length; i++) {
        const n = names[i]!;
        let o: DrawOptions = {};
        if (n === "noLaugh") o = { laughOver: false };
        else if (n === "noBreath") o = { face: { ...face, breath: { ...face.breath, chest: 0 } } };
        else if (n === "noShoulders") o = { face: { ...face, shoulders: { yaw: 0 } } };
        else if (n === "noShare") o = { sipGuardByShare: false };
        else if (n === "bare") o = { laughOver: false, face: { ...face, breath: { ...face.breath, chest: 0 }, shoulders: { yaw: 0 } } };
        const shown = men[i]!.drawAt(world, world.tick, o);
        if (n === "full") face = shown.face;
        holdOf(men[i]).getWorldPosition(now);
        if (has) {
          const mm = now.distanceTo(was[i]!) * 1000;
          const st = stat[i]!;
          if (offStep) {
            if (mm > 5) { st.over5++; st.by.set(s.action, (st.by.get(s.action) ?? 0) + 1); }
            else if (mm >= 1) st.mid++;
            else if (mm > 1e-6) st.under1++;
            else st.still++;
            if (mm > st.most) { st.most = mm; st.at = `tick ${world.tick} "${s.action}"#${s.variant} since ${s.actionSince}`; }
          } else if (mm > 5) st.onStepOver5++;
          if (NAMED.has(world.tick)) named.push(`${n} ${mm.toFixed(2)}`);
        }
        was[i]!.copy(now);
      }
      if (named.length) console.log(`NAMED tick ${world.tick} "${s.action}" since ${s.actionSince} line ${s.lineId ?? "-"} breath ${face.breath.chest.toFixed(3)}x${face.breath.depth.toFixed(2)} shoulders ${face.shoulders.yaw.toFixed(4)} face.tick ${face.tick} step ${face.step}: ${named.join("; ")}`);
      has = true;
    }
    console.log(`TICKS seed ${SEED}: ${ticks} read to tick ${world.tick}, ${off} of them not a whole step from his action's start`);
    for (let i = 0; i < names.length; i++) {
      const st = stat[i]!;
      console.log(`PART ${names[i]}: off-step ticks with the left hold over 5 mm ${st.over5}; 1 to 5 mm ${st.mid}; under 1 mm ${st.under1}; still ${st.still}; largest ${st.most.toFixed(2)} mm at ${st.at}; by action ${[...st.by].sort((a, b) => b[1] - a[1]).map(([a, c]) => `${a} ${c}`).join(", ")}; (whole-step ticks over 5 mm ${st.onStepOver5})`);
    }
    for (const m of men) m.dispose();
    expect(ticks).toBeGreaterThan(0);
  }, 1_500_000);
});
