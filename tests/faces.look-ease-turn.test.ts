// B2177 (1): THE LOOK'S EASE LENGTHENS WITH THE TURN'S SIZE.
// Before this mend, lookShares() in src/faces/live.ts used a fixed L.headSeconds (0.5 s) regardless of how far
// the head turned. On a wide look (Vince from You to Sal at seed 3 tick 81,204, ~83 deg), the head's built
// mount stepped 0.2798 rad in a single 4-tick drawn step at tick 81,228 (over Vince's 0.24 rad pin).
//
// Row 1 reproduces seed 3 tick 81,228 on the built Vince (when merged with c51ac0e8, Vince's look goes You ->
// Sal at tick 81,204) and asserts his head's drawn step stays under 0.24 rad.
// Row 2 tests wide look swings directly on lookAtTick + built Vince so the bar holds on any branch.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import { faceAt, HEAD_NUMBERS_STATED, lookAtTick } from "../src/faces";
import type { FaceWorld, Seat } from "../src/faces";
import { headOf } from "../src/faces/head";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";

const PIN_RAD = 0.24;
const STEP_TICKS = config.clock.tickHz / config.clock.puppetStepHz;

describe("B2177 (1): the look's ease lengthens with the turn so no drawn head step stands over 0.24 rad", () => {
  beforeAll(async () => {
    await readTheList();
  });
  it("seed 3 tick 81,228: Vince's built head step around tick 81,204..81,252 stays under 0.24 rad", async () => {
    const held = new Map<string, unknown>();
    const lines = {
      get: (id: string | null | undefined) => {
        if (!id) return null;
        if (!held.has(id)) held.set(id, lineOnDisk(id));
        return (held.get(id) ?? null) as never;
      },
    };
    const vb = await parseGlb(repoPath("public", "assets", "men", "vince-body.rough.glb"));
    const vh = await parseGlb(repoPath("public", "assets", "men", "vince-head.rough.glb"));
    const vince = joinVince({
      config,
      body: vb.scene,
      animations: vb.animations,
      tier: "rough",
      head: headOf("Vince", "rough", vh.scene),
      lines,
    } as never);
    seatVince(vince, config);

    const played = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
    const q = new THREE.Quaternion();
    let prev: THREE.Quaternion | null = null;
    let maxRad = 0;
    let maxTick = -1;
    let tick81228Rad = 0;

    for (;;) {
      const w = played.engine.world as World;
      if (w.tick > 81260 || w.game.over) break;
      played.engine.step(1);
      if (w.tick >= 81196 && w.tick % STEP_TICKS === 0) {
        vince.drawAt(w, w.tick);
        vince.root.updateMatrixWorld(true);
        vince.body.mount.getWorldQuaternion(q);
        if (prev !== null) {
          const rad = prev.angleTo(q);
          if (rad > maxRad) {
            maxRad = rad;
            maxTick = w.tick;
          }
          if (w.tick === 81228) tick81228Rad = rad;
        }
        prev = q.clone();
      }
    }

    console.log(
      `MEASURED B2177 (1) seed 3 Vince (ticks 81,196..81,260): tick 81,228 = ${tick81228Rad.toFixed(4)} rad, max = ${maxRad.toFixed(4)} rad at tick ${maxTick} (bar < ${PIN_RAD})`,
    );
    expect(tick81228Rad).toBeLessThan(PIN_RAD);
    expect(maxRad).toBeLessThan(PIN_RAD);
  }, 120_000);

  it("wide look turns (You <-> Sal, Vince <-> Donnie) keep every 4-tick head+shoulders step under 0.24 rad", () => {
    const cases: Array<{ man: "Sal" | "Vince" | "Donnie"; from: Vec3; to: Vec3 }> = [
      { man: "Vince", from: [0, 1.2, 0.9], to: [0, 1.27, -0.59] },
      { man: "Vince", from: [0, 1.27, -0.59], to: [0, 1.2, 0.9] },
      { man: "Donnie", from: [0, 1.2, 0.9], to: [0, 1.27, -0.59] },
      { man: "Sal", from: [-0.86, 1.32, 0], to: [0.86, 1.3, 0] },
    ];
    for (const tc of cases) {
      const fr = frameOf(tc.man, config);
      const seat: Seat = { eyes: plainSeatedHead(tc.man, config) as Vec3, forward: fr.f as Vec3, up: [0, 1, 0], eyeHalfM: 0.033 };
      let prevYaw: number | null = null;
      let maxStep = 0;
      for (let since = 0; since <= 96; since += STEP_TICKS) {
        const w = {
          seed: 3,
          men: {
            [tc.man]: {
              lookAt: "Sal",
              lookSince: 1000,
              lookFromPoint: tc.from,
              lookFromEyes: tc.from,
              lookFromShoulders: tc.from,
              lookPoint: tc.to,
              tells: [],
            },
          },
          talk: { current: null, speaking: [] },
        } as unknown as FaceWorld;
        const look = lookAtTick(w, tc.man, 1000 + since, config, seat, HEAD_NUMBERS_STATED);
        const totYaw = look.head.yaw + look.shoulders.yaw;
        if (prevYaw !== null) maxStep = Math.max(maxStep, Math.abs(totYaw - prevYaw));
        prevYaw = totYaw;
      }
      expect(maxStep, `${tc.man} wide look max 4-tick yaw step`).toBeLessThan(PIN_RAD);
    }
  });
});
