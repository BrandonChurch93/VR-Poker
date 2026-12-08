import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import { seatSal, type DrawOptions } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.SEED ?? 2);
const STOP = Number(process.env.STOP ?? 1e9);
const NAMED = new Set((process.env.NAMED ?? "8640,8641,8642,8643,53624,53625,53626,53627").split(",").map(Number));
describe("parts", () => {
  it("between whole steps, by parts", async () => {
    await readTheList();
    const names = ["full", "bare", "bareShapes", "bareHead", "bareAll", "bareNoGlass", "bareNoSip", "fullNoGlass", "fullNoSip"];
    const men = await Promise.all(names.map(() => joinFromDisk("rough", { stepped: false })));
    for (const m of men) seatSal(m, config);
    const holdOf = (m: any): THREE.Object3D => m.body.holds.L;
    const chestOf = (m: any): THREE.Object3D | null => m.root.getObjectByName("chest") ?? m.root.getObjectByName("spine_03") ?? null;
    const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const world = night.engine.world;
    const was = names.map(() => new THREE.Vector3());
    const chestWas = new THREE.Vector3(), chestNow = new THREE.Vector3();
    const now = new THREE.Vector3();
    const stat = names.map(() => ({ over5: 0, mid: 0, under1: 0, still: 0, most: 0, at: "", by: new Map<string, number>(), byAll: new Map<string, number>(), did: new Map<string, number>() }));
    // of the ticks "bare" moved on: which of the others moved too
    const cross = names.map(() => 0);
    const bareTop: { mm: number; s: string }[] = [];
    let has = false, ticks = 0, off = 0;
    let face: any = null, kept: any = null, breathWas = 0;
    const G = globalThis as any;
    while (!world.game.over && world.tick <= STOP) {
      night.engine.step(1);
      ticks++;
      const s = world.men.Sal;
      const offStep = (world.tick - s.actionSince) % k !== 0;
      if (offStep) off++;
      const mmOf: number[] = [];
      const dids: string[] = [];
      let chestMm = 0;
      for (let i = 0; i < names.length; i++) {
        const n = names[i]!;
        let o: DrawOptions = {};
        G.__zzOff = new Set<string>();
        const b0 = (f: any) => ({ ...f, breath: { ...f.breath, chest: 0 }, shoulders: { yaw: 0 } });
        const k0 = kept ?? face;
        if (n === "bare") o = { laughOver: false, face: b0(face) };
        else if (n === "bareShapes") o = { laughOver: false, face: b0({ ...face, shapes: k0.shapes }) };
        else if (n === "bareHead") o = { laughOver: false, face: b0({ ...face, head: k0.head, eyes: k0.eyes }) };
        else if (n === "bareAll") o = { laughOver: false, face: b0(offStep ? k0 : face) };
        else if (n === "bareNoGlass") { o = { laughOver: false, face: b0(face) }; G.__zzOff = new Set(["glass"]); }
        else if (n === "bareNoSip") { o = { laughOver: false, face: b0(face) }; G.__zzOff = new Set(["sip"]); }
        else if (n === "fullNoGlass") G.__zzOff = new Set(["glass"]);
        else if (n === "fullNoSip") G.__zzOff = new Set(["sip"]);
        const shown = men[i]!.drawAt(world, world.tick, o);
        const did = G.__zzDid as { sip: boolean; glass: boolean; glassAsked: boolean };
        const didS = `${did.sip ? "sip" : "-"}/${did.glassAsked ? (did.glass ? "glass moved him" : "glass asked") : "-"}`;
        dids.push(didS);
        if (n === "full") {
          face = shown.face;
          if (!offStep) kept = shown.face;
          const c = chestOf(men[i]);
          if (c) { c.getWorldPosition(chestNow); chestMm = chestNow.distanceTo(chestWas) * 1000; chestWas.copy(chestNow); }
        }
        holdOf(men[i]).getWorldPosition(now);
        const mm = has ? now.distanceTo(was[i]!) * 1000 : 0;
        mmOf.push(mm);
        if (has) {
          const st = stat[i]!;
          if (offStep) {
            if (mm > 5) { st.over5++; st.by.set(s.action, (st.by.get(s.action) ?? 0) + 1); }
            else if (mm >= 1) st.mid++;
            else if (mm > 1e-6) st.under1++;
            else st.still++;
            if (mm > 1e-6) { st.byAll.set(s.action, (st.byAll.get(s.action) ?? 0) + 1); st.did.set(didS, (st.did.get(didS) ?? 0) + 1); }
            if (mm > st.most) { st.most = mm; st.at = `tick ${world.tick} "${s.action}"#${s.variant} since ${s.actionSince}`; }
          }
        }
        was[i]!.copy(now);
      }
      G.__zzOff = new Set<string>();
      if (has && offStep && mmOf[1]! > 1e-6) {
        for (let i = 0; i < names.length; i++) if (mmOf[i]! > 1e-6) cross[i]!++;
        bareTop.push({ mm: mmOf[1]!, s: `tick ${world.tick} "${s.action}" since ${s.actionSince} (+${world.tick - s.actionSince}) line ${s.lineId ?? "-"}: ${names.map((n, i) => `${n} ${mmOf[i]!.toFixed(2)}`).join("; ")}; did(bare) ${dids[1]}` });
      }
      const br = face.breath.chest * face.breath.depth;
      if (NAMED.has(world.tick)) console.log(`NAMED tick ${world.tick} "${s.action}" since ${s.actionSince} (+${world.tick - s.actionSince}, ${offStep ? "off-step" : "whole step"}) line ${s.lineId ?? "-"} breath ${br.toFixed(4)} (the tick before ${breathWas.toFixed(4)}) shoulders ${face.shoulders.yaw.toFixed(4)} chest moved ${chestMm.toFixed(3)} mm: ${names.map((n, i) => `${n} ${mmOf[i]!.toFixed(2)} [${dids[i]}]`).join("; ")}`);
      breathWas = br;
      has = true;
    }
    console.log(`TICKS seed ${SEED}: ${ticks} read to tick ${world.tick}, ${off} off-step`);
    for (let i = 0; i < names.length; i++) {
      const st = stat[i]!;
      const f = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1]).map(([a, n]) => `${a} ${n}`).join(", ");
      console.log(`PART ${names[i]}: off-step ticks with the left hold over 5 mm ${st.over5}; 1 to 5 mm ${st.mid}; under 1 mm ${st.under1}; still ${st.still}; largest ${st.most.toFixed(2)} mm at ${st.at}; over 5 by action ${f(st.by)}; moved by action ${f(st.byAll)}; moved by what was done ${f(st.did)}`);
    }
    console.log(`CROSS of the off-step ticks "bare" moved on, the ones each other moved on too: ${names.map((n, i) => `${n} ${cross[i]}`).join("; ")}`);
    bareTop.sort((a, b) => b.mm - a.mm);
    for (const t of bareTop.slice(0, 24)) console.log(`BARETOP ${t.s}`);
    for (const m of men) m.dispose();
    expect(ticks).toBeGreaterThan(0);
  }, 2_400_000);
});
