// B1959 (3): Sal's head step at a laugh's first steps (and across the laugh) is no more than 0.30 rad
// in one drawn step (4 ticks), as for Vince and Donnie, with the laugh's peak pose untouched.
// Seen failing first on:
// - night.first seed 3 tick 76548 (D2.38): 0.3720..0.3836 rad > 0.30 rad;
// - D1.r03 starting from a +0.349 rad (+20 deg) downward look (reproducing b707 seed 2 tick 9252): > 0.30 rad.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { worldWith } from "./faces.helpers";

const BAR_RAD = 0.30;
const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

describe("B1959 (3): Sal's head step in a laugh stays <= 0.30 rad per drawn step (4 ticks) with peak pose untouched", () => {
  beforeAll(async () => {
    await readTheList();
  });
  it("night.first seed 3 (D2.38, ticks 76532..76640): Sal's built head turns <= 0.30 rad in any drawn step", async () => {
    const sal = await joinFromDisk("rough");
    seatSal(sal, config);
    const played = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
    let w = played.engine.world as World;
    let prevQ: THREE.Quaternion | null = null;
    let maxRad = 0;
    let maxTick = -1;
    while (w.tick <= 76640) {
      played.engine.step(1);
      w = played.engine.world as World;
      if (w.tick >= 76532 && w.tick % 4 === 0) {
        sal.drawAt(w, w.tick);
        sal.root.updateMatrixWorld(true);
        const q = new THREE.Quaternion();
        sal.body.mount.getWorldQuaternion(q);
        if (prevQ) {
          const stepRad = prevQ.angleTo(q);
          if (stepRad > maxRad) {
            maxRad = stepRad;
            maxTick = w.tick;
          }
        }
        prevQ = q.clone();
      }
    }
    console.log(`MEASURED B1959 (3) seed 3 D2.38: max step ${maxRad.toFixed(4)} rad at tick ${maxTick} (bar ${BAR_RAD})`);
    expect(maxRad, `seed 3 D2.38 max step ${maxRad.toFixed(4)} rad at tick ${maxTick}`).toBeLessThanOrEqual(BAR_RAD);
  }, 60_000);

  it("burst-at-start laugh from downward look (reproducing seed 2 tick 9252 snap): <= 0.30 rad per drawn step and peak cap -2.0 deg untouched", () => {
    const burstAtStart = {
      seconds: 3.0,
      bursts: [[0.0, 1.5]] as readonly (readonly [number, number])[],
      level30: Array(90).fill(-10),
    };
    const bodyDeg = 11.48;
    const bodyRad = bodyDeg * RAD;
    const seat = {
      eyes: [0, 1.25, -0.77] as [number, number, number],
      forward: [0, -Math.sin(bodyRad), Math.cos(bodyRad)] as [number, number, number],
      up: [0, Math.cos(bodyRad), Math.sin(bodyRad)] as [number, number, number],
    };
    const lookRad = 43.84 * RAD;
    const fx = seat.forward[0], fy = seat.forward[1], fz = seat.forward[2];
    const ux = seat.up[0], uy = seat.up[1], uz = seat.up[2];
    const target: [number, number, number] = [
      seat.eyes[0] + Math.cos(lookRad) * fx - Math.sin(lookRad) * ux,
      seat.eyes[1] + Math.cos(lookRad) * fy - Math.sin(lookRad) * uy,
      seat.eyes[2] + Math.cos(lookRad) * fz - Math.sin(lookRad) * uz,
    ];
    const since = 9252;
    const until = since + 180;
    const world = worldWith(2, "Sal", null, since - 4);
    world.men.Sal.lookPoint = target;
    world.men.Sal.lookFromPoint = target;
    world.men.Sal.lookSince = 0;

    let prevPitch: number | null = null;
    let maxStep = 0;
    let maxStepTick = -1;
    const settled: Array<{ tick: number; jaw: number; wholeDeg: number }> = [];

    for (let t = since - 4; t <= since + 60; t += 4) {
      const laughing = t >= since;
      world.men.Sal.action = laughing ? "laugh" : "idle";
      world.men.Sal.actionSince = laughing ? since : 0;
      world.men.Sal.actionUntil = laughing ? until : 0;
      world.talk.speaking = laughing
        ? [{ id: "d1r03", lineId: "D1.r03", speaker: "Sal", startTick: since, endTick: until, cutTick: null, text: "", kind: "cue" } as never]
        : [];
      const face = faceAt({
        man: "Sal",
        world,
        tick: t,
        config,
        seat,
        laughSound: laughing ? burstAtStart : null,
        body: laughing ? { laugh: { since, until, open: 1 } } : undefined,
      });
      if (prevPitch !== null) {
        const d = Math.abs(face.head.pitch - prevPitch);
        if (d > maxStep) {
          maxStep = d;
          maxStepTick = t;
        }
      }
      prevPitch = face.head.pitch;
      if (t >= since + 20) {
        settled.push({
          tick: t,
          jaw: face.shapes.jawOpen ?? 0,
          wholeDeg: bodyDeg + face.head.pitch * DEG,
        });
      }
    }
    // B4785 (1): follow the face's own peak (>= 0.95 of the row's own greatest jawOpen; no jaw number hardcoded);
    // fail explicitly when no tick matches rather than reporting a 999 sentinel.
    const maxJaw = settled.reduce((m, s) => (s.jaw > m ? s.jaw : m), 0);
    const peakTicks = maxJaw > 0 ? settled.filter((s) => s.jaw >= 0.95 * maxJaw) : [];
    expect(
      peakTicks.length,
      `burst-at-start: no tick matched peak jaw filter (>= 0.95 * maxJaw ${maxJaw.toFixed(4)}) in t >= since + 20`,
    ).toBeGreaterThan(0);
    const peakWholeDeg = peakTicks.reduce((m, s) => (s.wholeDeg < m ? s.wholeDeg : m), Infinity);
    console.log(
      `MEASURED B1959 (3) burst-at-start from downward look: max step ${maxStep.toFixed(4)} rad at tick ${maxStepTick} (bar ${BAR_RAD}), maxJaw ${maxJaw.toFixed(4)} (${peakTicks.length} peak ticks >= 0.95*maxJaw), peak whole pitch ${peakWholeDeg.toFixed(2)} deg`,
    );
    expect(maxStep, `burst-at-start max pitch step ${maxStep.toFixed(4)} rad at tick ${maxStepTick}`).toBeLessThanOrEqual(BAR_RAD);
    expect(peakWholeDeg, `burst-at-start peak whole pitch ${peakWholeDeg.toFixed(2)} deg`).toBeLessThanOrEqual(-2.0 + 0.05);
  });
});
