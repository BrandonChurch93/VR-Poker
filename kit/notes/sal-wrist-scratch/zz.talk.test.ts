// SCRATCH, never committed: the talk around one tick, and his left hold drawn with this tick's talk and with the tick before's.
import * as THREE from "three";
import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import { seatSal } from "../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
const K = config.clock.tickHz / config.clock.puppetStepHz;
describe("talk", () => {
  const seed = Number(process.env.SEED ?? 1987), from = Number(process.env.FROM ?? 110_108), to = Number(process.env.TO ?? 110_126);
  it(`seed ${seed}`, async () => {
    await readTheList();
    const man = await joinFromDisk("rough", { stepped: false });
    seatSal(man, config);
    const unreg = registerSalHandSteps(man, config);
    const left = man.body.holds.L as THREE.Object3D;
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const t0 = Date.now();
    while (world.tick < from - 1) night.engine.step(1);
    console.log(`TALK reached tick ${world.tick} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    const talkNow = (): typeof world.talk => ({ ...world.talk, started: structuredClone(world.talk.started), speaking: structuredClone(world.talk.speaking), coming: structuredClone(world.talk.coming) });
    const row = (l: { lineId: string; speaker: string; what: string; startTick: number; endTick: number; cutTick: number | null }) => `${l.speaker}:${l.lineId}:${l.what}:${l.startTick}-${l.endTick}${l.cutTick === null ? "" : ` cut ${l.cutTick}`}`;
    let talkWas = talkNow();
    const at = new THREE.Vector3(), was = new THREE.Vector3();
    let has = false;
    const out: string[] = [];
    while (world.tick < to) {
      night.engine.step(1);
      const s = world.men.Sal;
      man.drawAt(world, world.tick);
      left.getWorldPosition(at);
      const now = at.clone();
      const mm = has ? now.distanceTo(was) * 1000 : NaN;
      man.drawAt({ ...world, talk: talkWas }, world.tick);
      left.getWorldPosition(at);
      const then = has ? at.distanceTo(was) * 1000 : NaN;
      const f = s as unknown as Record<string, unknown>;
      out.push(
        `TALK tick ${world.tick} ${s.action}#${s.variant} since ${s.actionSince}, ${sinceBodyStep(world.tick, s.actionSince, K)} after his step; hold ${mm.toFixed(4)} mm, with the talk before ${then.toFixed(4)} mm; ` +
          `Sal line ${String(s.lineId)} last ${String(s.lastLineId)} since ${String(f.lineSince)} until ${String(f.lineUntil)} face ${String(f.faceLineId)}/${String(f.faceLineSince)}/${String(f.faceLineUntil)}; ` +
          `speaking [${world.talk.speaking.map(row).join(" | ")}] started [${world.talk.started.map(row).join(" | ")}] coming [${world.talk.coming.map(row).join(" | ")}] said ${world.talk.said}; ` +
          `Vince ${world.men.Vince.action} line ${String(world.men.Vince.lineId)}; Donnie ${world.men.Donnie.action} line ${String(world.men.Donnie.lineId)}`,
      );
      was.copy(now);
      talkWas = talkNow();
      has = true;
    }
    console.log(out.join("\n"));
    unreg();
    man.dispose();
  }, 900_000);
});
