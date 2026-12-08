import * as THREE from "three";
import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
describe("grid", () => {
  for (const seed of (process.env.SEEDS ?? "2,1987,3").split(",").map(Number)) {
    it(`seed ${seed}`, async () => {
      const man = await joinFromDisk("rough");
      seatSal(man, config);
      const hands = [man.root.getObjectByName("hand_R")!, man.root.getObjectByName("hand_L")!];
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const world = night.engine.world;
      const prev = [new THREE.Vector3(), new THREE.Vector3()], cur = [new THREE.Vector3(), new THREE.Vector3()];
      let has = false, ticks = 0;
      // By the state alone.
      const walks = new Map<number, { starts: number; off: number; ticks: number; offTicks: number }>();
      let homingTicks = 0, walkStepTicksOffBody = 0, startsInWalk = 0, startsOff = 0;
      let lastSince = -1;
      let prevSlice: Record<string, string> = {};
      // By the drawing.
      let movesOff = 0, movesOffHoming = 0, movesOffPlain = 0, most = 0, mostLine = "", mostPlain = 0, mostPlainLine = "";
      let bodyTicksOff = 0;
      while (!world.game.over) {
        night.engine.step(1);
        ticks++;
        const T = world.tick;
        const s = world.men.Sal as unknown as { action: string; actionSince: number; homing?: { cutAt: number; action: string } | null };
        const h = s.homing ?? null;
        const onBody = (((T - s.actionSince) % k) + k) % k === 0;
        if (!onBody) bodyTicksOff++;
        if (h) {
          homingTicks++;
          let w = walks.get(h.cutAt);
          if (!w) walks.set(h.cutAt, (w = { starts: 0, off: 0, ticks: 0, offTicks: 0 }));
          w.ticks++;
          const onWalk = (((T - h.cutAt) % k) + k) % k === 0;
          if (onWalk && !onBody) { walkStepTicksOffBody++; w.offTicks++; }
          if (s.actionSince !== lastSince && s.actionSince > h.cutAt) {
            startsInWalk++; w.starts++;
            if ((s.actionSince - h.cutAt) % k !== 0) { startsOff++; w.off++; }
          }
        }
        lastSince = s.actionSince;
        man.drawAt(world, T);
        hands.forEach((o, i) => o.getWorldPosition(cur[i]!));
        if (has && !onBody) {
          const mm = Math.max(prev[0]!.distanceTo(cur[0]!), prev[1]!.distanceTo(cur[1]!)) * 1000;
          if (mm > 0.05) {
            movesOff++;
            const line = `tick ${T} "${s.action}" since ${s.actionSince}${h ? ` homing cutAt ${h.cutAt}` : ""} ${mm.toFixed(1)} mm`;
            if (h) { movesOffHoming++; if (mm > most) { most = mm; mostLine = line; } }
            else { movesOffPlain++; if (mm > mostPlain) { mostPlain = mm; mostPlainLine = line; } }
          }
        }
        const nowSlice: Record<string, string> = {};
        for (const [kk, v] of Object.entries(world.men.Sal as unknown as Record<string, unknown>)) nowSlice[kk] = JSON.stringify(v);
        if (process.env.LIST && has && !onBody && !h) {
          const r = prev[0]!.distanceTo(cur[0]!) * 1000, l = prev[1]!.distanceTo(cur[1]!) * 1000;
          if (Math.max(r, l) > 0.05) {
            const ch = Object.keys(nowSlice).filter((kk) => nowSlice[kk] !== prevSlice[kk]).map((kk) => `${kk}: ${(prevSlice[kk] ?? "-").slice(0, 90)} -> ${nowSlice[kk]!.slice(0, 90)}`);
            console.log(`LIST seed ${seed} tick ${T} "${s.action}" since ${s.actionSince} (T-since ${T - s.actionSince}) R ${r.toFixed(1)} L ${l.toFixed(1)} mm | changed: ${ch.join(" ; ")}`);
          }
        }
        prevSlice = nowSlice;
        hands.forEach((_, i) => prev[i]!.copy(cur[i]!));
        has = true;
      }
      const offWalks = [...walks.values()].filter((w) => w.off > 0).length;
      const offTickWalks = [...walks.values()].filter((w) => w.offTicks > 0).length;
      console.log(`GRID seed ${seed}: ${ticks} ticks drawn each; ${bodyTicksOff} ticks not a whole puppet step from his action's start.`);
      console.log(`GRID seed ${seed} STATE: homing named on ${homingTicks} ticks in ${walks.size} walks; actions started inside a walk ${startsInWalk}, of them ${startsOff} not a whole puppet step from the cut (in ${offWalks} walks); ticks on the walk's step grid (from the cut) that are not on his action's grid ${walkStepTicksOffBody} (in ${offTickWalks} walks)`);
      console.log(`GRID seed ${seed} DRAWN: ticks not on his action's grid on which a wrist moved over 0.05 mm: ${movesOff} (${movesOffHoming} with homing named, largest ${most.toFixed(1)} mm: ${mostLine}; ${movesOffPlain} without, largest ${mostPlain.toFixed(1)} mm: ${mostPlainLine})`);
    }, 1200000);
  }
});
