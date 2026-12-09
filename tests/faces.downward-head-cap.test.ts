// B1771 (3) (Dec 6, 2026): Cap the head's share of a downward look so the head's whole pitch
// (the body's pose with our head turn) is no more than 25.0 degrees below level at any tick
// for Sal, Vince, or Donnie; the eyes take what is left up to their own limit.
// Opens the page (headless Chromium), so the file is in the `browser` list of vite.config.ts.
import { beforeAll, describe, expect, it } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import { HEAD_NUMBERS_STATED, lookAtTick, MAX_DOWN_HEAD_PITCH_DEG } from "../src/faces/live";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { worldWith } from "./faces.helpers";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

describe("B1771 (3) / B1811 (4): downward head pitch cap (30.0 deg whole pitch)", () => {
  beforeAll(async () => {
    await readTheList();
  });
  it("caps bodyDownPitch + head.pitch at 30.0 deg and hands the remainder to the eyes", () => {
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
    const world = worldWith(1988, "Sal", null, 1020);
    world.men.Sal.lookPoint = target;
    world.men.Sal.lookFromPoint = target;
    world.men.Sal.lookSince = 0;

    const look = lookAtTick(world, "Sal", 1020, config, seat, HEAD_NUMBERS_STATED);
    const wholeDeg = bodyDeg + look.head.pitch * DEG;
    expect(MAX_DOWN_HEAD_PITCH_DEG).toBe(30.0);
    expect(wholeDeg).toBeCloseTo(30.0, 2);
    expect(wholeDeg).toBeLessThanOrEqual(MAX_DOWN_HEAD_PITCH_DEG + 1e-3);
    const maxEyeDownDeg = HEAD_NUMBERS_STATED.eyeTurnDegrees.down * config.faces.live.eyeUse;
    expect(look.eyes.left.pitch * DEG).toBeCloseTo(Math.min(43.84 - look.head.pitch * DEG, maxEyeDownDeg), 1);
  });

  it("B1815 (3): eases Sal downward head pitch cap to <= -2.0 deg at laugh peak jawOpen 0.55 (and lifts look with head)", () => {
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
    const world = worldWith(1988, "Sal", null, 1020);
    world.men.Sal.lookPoint = target;
    world.men.Sal.lookFromPoint = target;
    world.men.Sal.lookSince = 0;

    // 1. Not laughing: full 30.0 deg downward cap
    const noLaugh = faceAt({ man: "Sal", world, tick: 1020, config, seat });
    expect(bodyDeg + noLaugh.head.pitch * DEG).toBeCloseTo(30.0, 2);

    // 2. Laughing at peak jawOpen (0.55) while looking at cards: whole pitch <= -2.0 deg (2.0 deg above level)
    world.men.Sal.action = "laugh";
    world.men.Sal.actionSince = 960;
    world.men.Sal.actionUntil = 1140;
    const peakSound = {
      seconds: 3.0,
      bursts: [[0.5, 1.5]] as readonly (readonly [number, number])[],
      level30: Array(90).fill(-10),
    };
    world.talk.speaking = [{
      id: "sal.laugh.test",
      lineId: "sal.laugh.1",
      speaker: "Sal",
      startTick: 960,
      endTick: 1140,
      cutTick: null,
      text: "",
      kind: "sound",
    }] as any;
    const peakLaugh = faceAt({
      man: "Sal",
      world,
      tick: 1020,
      config,
      seat,
      laughSound: peakSound,
      body: { laugh: { since: 960, until: 1140, open: 1 } },
    });
    // B5133 (4) (m404 carried laugh): Sal laugh peak jawOpen lowered 0.24 -> 0.22 (peak check 0.23 -> 0.22).
    expect(peakLaugh.shapes.jawOpen ?? 0).toBeGreaterThanOrEqual(0.22);
    const peakWholeDeg = bodyDeg + peakLaugh.head.pitch * DEG;
    expect(peakWholeDeg).toBeLessThanOrEqual(-2.0 + 1e-2);
    expect(peakWholeDeg).toBeCloseTo(-2.0, 1);
    // Look lifts with the head (eye pitch is not forced further downward beyond the pre-lift card-look eye angle)
    expect(peakLaugh.eyes.left.pitch).toBeCloseTo(noLaugh.eyes.left.pitch, 3);
  });

  it("no tick of night.first seed 1988 (unit, all 1200 ticks) exceeds 30.0 deg for Sal, Vince, or Donnie", () => {
    const take = makeWorldTake({ preset: "night.first", seed: 1988, config });
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      const f0 = frameOf(man, config).f;
      const eyes = plainSeatedHead(man, config);
      for (const bodyDeg of [0, 11.48]) {
        const b = bodyDeg * RAD;
        const forward: [number, number, number] = [f0[0] * Math.cos(b), -Math.sin(b), f0[2] * Math.cos(b)];
        const up: [number, number, number] = [f0[0] * Math.sin(b), Math.cos(b), f0[2] * Math.sin(b)];
        const seat = { eyes, forward, up };
        let maxDeg = -999;
        for (let t = 0; t < take.ticks; t++) {
          const w = worldAt(take, t);
          const face = faceAt({ man, world: w, tick: t, config, seat, stepped: true });
          const whole = bodyDeg + face.head.pitch * DEG;
          if (whole > maxDeg) maxDeg = whole;
        }
        expect(maxDeg, `${man} bodyDeg=${bodyDeg} max whole downward pitch ${maxDeg.toFixed(2)} deg`).toBeLessThanOrEqual(
          MAX_DOWN_HEAD_PITCH_DEG + 1e-3,
        );
      }
    }
  });

  it(
    "on the rendered page (night.first seed 1988), tick 1020 and sampled frames stay <= 30.0 deg for Sal, Vince, and Donnie",
    async () => {
      const { page, close } = await openPage({
        width: 320,
        height: 180,
        tier: "rough",
        seed: 1988,
        query: { preset: "night.first" },
      });
      try {
        const res = await page.evaluate(async () => {
          /* eslint-disable @typescript-eslint/no-explicit-any */
          const api = (window as any).vrPoker;
          await api.ready;
          const tk = await api.makeTake({ preset: "night.first", seed: 1988, captions: false });
          await api.loadTake(tk.text);
          let scene = (window as any).vrPokerWorld?.lights?.group;
          while (scene && scene.parent) scene = scene.parent;
          const mounts: Record<string, any> = {};
          scene.traverse((o: any) => {
            if (o.name === "sal_head_mount") mounts.Sal = o;
            if (o.name === "vince_head_mount") mounts.Vince = o;
            if (o.name === "donnie_head_mount") mounts.Donnie = o;
          });
          const pitchDeg = (obj: any) => {
            obj.updateWorldMatrix(true, false);
            const e = obj.matrixWorld.elements;
            return (Math.atan2(-e[9], Math.hypot(e[8], e[10])) * 180) / Math.PI;
          };
          const frames = Array.from(new Set([0, 324, 448, 498, 510, 548, ...Array.from({ length: 25 }, (_, i) => i * 25)])).sort(
            (a, b) => a - b,
          );
          const max: Record<string, { deg: number; frame: number; tick: number }> = {
            Sal: { deg: -999, frame: -1, tick: -1 },
            Vince: { deg: -999, frame: -1, tick: -1 },
            Donnie: { deg: -999, frame: -1, tick: -1 },
          };
          let salAt1020 = -999;
          for (const f of frames) {
            await api.frame(f);
            const tick = api.state?.tick ?? api.lastTick ?? f * 2;
            for (const man of ["Sal", "Vince", "Donnie"] as const) {
              const d = pitchDeg(mounts[man]);
              if (d > max[man].deg) max[man] = { deg: d, frame: f, tick };
              if (f === 510 && man === "Sal") salAt1020 = d;
            }
          }
          return { max, salAt1020 };
        });

        console.log("MEASURED B1771 (3) page night.first seed 1988:", JSON.stringify(res));
        for (const man of ["Sal", "Vince", "Donnie"] as const) {
          expect(
            res.max[man].deg,
            `${man} max downward head pitch ${res.max[man].deg.toFixed(2)} deg at tick ${res.max[man].tick} > ${MAX_DOWN_HEAD_PITCH_DEG}`,
          ).toBeLessThanOrEqual(MAX_DOWN_HEAD_PITCH_DEG + 0.05);
        }
      } finally {
        await close();
      }
    },
    60_000,
  );
});
