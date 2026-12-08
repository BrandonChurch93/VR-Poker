import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx } from "../src/core/world";
import { system as tableSystem } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

const LABEL = process.env.COUNT_LABEL ?? "x";
const TARGETS = (process.env.OWN_AT ?? "").split(",").filter(Boolean).map((x) => { const [a, b, c] = x.split(":"); return { seed: Number(a), tick: Number(b), hand: c as "R" | "L" }; });
const TRACE = process.env.TRACE ? process.env.TRACE.split(":").map(Number) : null;
describe("count", () => {
  for (const seed of (process.env.SEEDS ?? "2,1987,3").split(",").map(Number)) {
    it(`seed ${seed}`, async () => {
      const man = await joinFromDisk("rough");
      seatSal(man, config);
      const plainMan = await joinFromDisk("rough");
      seatSal(plainMan, config);
      const handR = man.root.getObjectByName("hand_R")!;
      const handL = man.root.getObjectByName("hand_L")!;
      if (process.env.LIST_READ) await readTheList();
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const world = night.engine.world;
      const pR = new THREE.Vector3(), pL = new THREE.Vector3(), cR = new THREE.Vector3(), cL = new THREE.Vector3();
      let has = false;
      let lastAction = "", lastSince = -1;
      let cutSipAt = -1e9; let cutSips = 0;
      let sipStartsInside = 0, secondCutsInside = 0, startsInside = 0;
      const lines: string[] = [];
      const acts: string[] = [];
      const sipTicks: number[] = [];
      const sipSteps: string[] = [];
      let over = 0, overR = 0, overL = 0, overInWalk = 0, steps = 0;
      let worst = { mm: 0, line: "" };
      while (!world.game.over) {
        night.engine.step(k);
        const s = world.men.Sal;
        if (s.action !== lastAction || s.actionSince !== lastSince) {
          const sinceCut = (s.actionSince - cutSipAt) / k;
          if (sinceCut < 40 && sinceCut > 0) {
            startsInside++;
            if (s.action === "sip") sipStartsInside++;
            if (s.cut && s.cutOf?.action === "sip") secondCutsInside++;
          }
          if (s.cut && s.cutOf?.action === "sip") { cutSips++; cutSipAt = s.actionSince; }
          if (s.action === "sip" && s.before?.action === "idle") { const age = (s.actionSince - s.before.since) / k; if (age < 9) console.log(`SIPSTART ${LABEL} seed ${seed} tick ${s.actionSince} idle ${age} steps old after ${s.befores[1] ? `"${s.befores[1].action}"#${s.befores[1].variant}` : "-"} cut=${s.cut}`); }
          if (s.action === "sip") console.log(`SIPANY ${LABEL} seed ${seed} tick ${s.actionSince} cut=${s.cut} before=${s.before?.action ?? "-"}`);
          acts.push(`${s.actionSince} ${s.action}#${s.variant} cut=${s.cut} before=${s.before?.action ?? "-"}@${s.before?.since ?? "-"}`);
          if (s.action === "sip") sipTicks.push(s.actionSince);
          lastAction = s.action; lastSince = s.actionSince;
        }
        const shown = man.drawAt(world, world.tick);
        handR.getWorldPosition(cR); handL.getWorldPosition(cL);
        steps++;
        if (has) {
          const mmR = pR.distanceTo(cR) * 1000, mmL = pL.distanceTo(cL) * 1000;
          if (process.env.WRISTS) { const [ws, wa, wb] = process.env.WRISTS.split(":").map(Number); if (ws === seed && world.tick >= wa! && world.tick <= wb!) console.log(`WRIST ${LABEL} seed ${seed} tick ${world.tick} "${s.action}"#${s.variant} since ${s.actionSince} step ${(world.tick - s.actionSince) / k} shown ${shown.now.name}@${shown.now.step ?? "?"} ${shown.now.as} cut=${s.cut} before=${s.before ? `${s.before.action}@${s.before.since}` : "-"} befores=[${s.befores.map((b) => `${b.action}@${b.since}`).join(",")}] R (${cR.x.toFixed(3)}, ${cR.y.toFixed(3)}, ${cR.z.toFixed(3)}) moved ${mmR.toFixed(1)} mm | L (${cL.x.toFixed(3)}, ${cL.y.toFixed(3)}, ${cL.z.toFixed(3)}) moved ${mmL.toFixed(1)} mm`); }
          if (s.action === "sip" && (world.tick - s.actionSince) / k <= 9) sipSteps.push(`${s.actionSince} step ${(world.tick - s.actionSince) / k} R ${mmR.toFixed(1)} L ${mmL.toFixed(1)}`);
          const inWalk = (world.tick - cutSipAt) / k < 40;
          for (const [h, mm] of [["R", mmR], ["L", mmL]] as const) {
            if (mm > 60) {
              over++; if (h === "R") overR++; else overL++; if (inWalk) overInWalk++;
              const line = `seed ${seed} tick ${world.tick} ${h} ${mm.toFixed(1)} mm action "${s.action}"#${s.variant} since ${s.actionSince} cut=${s.cut} cutOf=${s.cutOf?.action ?? "-"} shown ${shown.now.name}@${shown.now.step} ${shown.now.as} stepsAfterCutSip=${Math.round((world.tick - cutSipAt) / k)}`;
              lines.push(line);
              if (world.tick === s.actionSince) console.log(`START0 ${LABEL} ${line} | before=${s.before ? `${s.before.action}#${s.before.variant}@${s.before.since} ran ${(s.actionSince - s.before.since) / k} steps` : "-"} | befores=[${s.befores.map((b) => `${b.action}#${b.variant}@${b.since}`).join(", ")}]`);
              if (mm > worst.mm) worst = { mm, line };
            }
          }
        }
        if (TRACE && TRACE[0] === seed && world.tick >= TRACE[1]! && world.tick <= TRACE[2]!) {
          const st = world.men.Sal as unknown as Record<string, any>;
          const ew = emptyWorld(config, 2);
          tableSystem.init(ew, { config, random: createRandom(config.seed), clock: clockNumbers() } as Ctx);
          Object.assign(ew.men.Sal as any, JSON.parse(JSON.stringify(st)));
          const a = new THREE.Vector3(), b2 = new THREE.Vector3();
          const hh = plainMan.root.getObjectByName("hand_L")!;
          ew.tick = world.tick - k; plainMan.drawAt(ew, world.tick - k); hh.getWorldPosition(a);
          ew.tick = world.tick; plainMan.drawAt(ew, world.tick); hh.getWorldPosition(b2);
          console.log(`TRACE tick ${world.tick} ${s.action}#${s.variant} step ${(world.tick - s.actionSince) / k} L ${pL.distanceTo(cL) * 1000 | 0}.${(pL.distanceTo(cL) * 10000 | 0) % 10} pos ${cL.x.toFixed(3)},${cL.y.toFixed(3)},${cL.z.toFixed(3)} | empty world, same Sal: L ${(a.distanceTo(b2) * 1000).toFixed(1)} pos ${b2.x.toFixed(3)},${b2.y.toFixed(3)},${b2.z.toFixed(3)}`);
          if (world.tick === TRACE[2]) writeFileSync(`/tmp/state_${world.tick}.json`, JSON.stringify(st));
        }
        if (process.env.DUMP) { const [ds, dl] = process.env.DUMP.split(":"); const dt = dl!.split(",").map(Number); if (Number(ds) === seed) { if (dt.includes(world.tick)) writeFileSync(`/tmp/world_${seed}_${world.tick}.json`, JSON.stringify(world)); if (world.tick > Math.max(...dt)) break; } }
        if (process.env.STOP && world.tick > Number(process.env.STOP)) break;
        if (TRACE && TRACE[0] === seed && world.tick > TRACE[2]!) break;
        const autoT: { seed: number; tick: number; hand: "R" | "L" }[] = [];
        if (process.env.AUTO_OWN && has && (world.tick - cutSipAt) / k < 64) {
          if (pR.distanceTo(cR) * 1000 > 60) autoT.push({ seed, tick: world.tick, hand: "R" });
          if (pL.distanceTo(cL) * 1000 > 60) autoT.push({ seed, tick: world.tick, hand: "L" });
        }
        for (const t of [...TARGETS, ...autoT]) {
          if (t.seed !== seed || t.tick !== world.tick) continue;
          const st = world.men.Sal as unknown as Record<string, any>;
          const keep = { cut: st.cut, cutOf: st.cutOf, before: st.before, befores: st.befores, homing: st.homing };
          const bf: any[] = [];
          for (const b of (st.befores ?? []) as any[]) { if (b.action === "sip") break; bf.push(b); }
          Object.assign(st, { cut: false, cutOf: null, before: bf[0] ?? null, befores: bf, homing: null });
          const T = world.tick;
          const hh = plainMan.root.getObjectByName(t.hand === "R" ? "hand_R" : "hand_L")!;
          const a = new THREE.Vector3(), b2 = new THREE.Vector3();
          world.tick = T - k; plainMan.drawAt(world, T - k); hh.getWorldPosition(a);
          world.tick = T; plainMan.drawAt(world, T); hh.getWorldPosition(b2);
          Object.assign(st, keep);
          const mmNow = (t.hand === "R" ? pR.distanceTo(cR) : pL.distanceTo(cL)) * 1000;
          const ownLine = `${mmNow > a.distanceTo(b2) * 1000 + 60 ? "OVER " : ""}OWN seed ${seed} tick ${T} ${t.hand}: drawn ${mmNow.toFixed(1)} mm, the same state without the cut sip ${(a.distanceTo(b2) * 1000).toFixed(1)} mm, action "${st.action}"#${st.variant} since ${st.actionSince} (step ${(T - st.actionSince) / k}), befores kept ${bf.length}; cutOf ${keep.cutOf ? `${keep.cutOf.action}#${keep.cutOf.variant} since ${keep.cutOf.since}, cut at its step ${(st.actionSince - keep.cutOf.since) / k}` : "-"}; homing ${keep.homing ? `since ${keep.homing.since} cutAt ${keep.homing.cutAt}` : "none"}`;
          console.log(ownLine); lines.push(ownLine);
        }
        pR.copy(cR); pL.copy(cL); has = true;
      }
      const sum = `SUMMARY ${LABEL} seed ${seed}: drawn steps ${steps}, end tick ${world.tick}, wrist steps over 60 mm ${over} (R ${overR}, L ${overL}; within 40 steps of a cut sip ${overInWalk}), cut sips ${cutSips}, starts under 40 steps after a cut sip ${startsInside} (a new sip ${sipStartsInside}, a second cut sip ${secondCutsInside}); worst ${worst.line}`;
      console.log(sum);
      writeFileSync(`/tmp/acts_${LABEL}_${seed}.txt`, acts.join("\n") + "\n");
      writeFileSync(`/tmp/sipsteps_${LABEL}_${seed}.txt`, sipSteps.join("\n") + "\n");
      writeFileSync(`/tmp/count_${LABEL}_${seed}.txt`, [sum, ...lines].join("\n") + "\n");
      man.dispose();
      expect(steps).toBeGreaterThan(0);
    }, 900_000);
  }
});
