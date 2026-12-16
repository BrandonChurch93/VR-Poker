// WHERE VINCE'S AND DONNIE'S OWN THINGS ARE, WRITTEN EACH PUPPET STEP (the lead's B8064, Dec 15, 2026:
// ManState.own { toothpick?, chain?, jacket? } in room metres, "absent where not present"). src/scenes/men/own.ts.
//
// Vince's built body has a toothpick and a jacket and no chain; Donnie's a chain and a jacket and no toothpick.
// Read here: the tables beside their files, that the slice holds the points on every puppet step of a night and
// only changes them on a step, that the points move with the body (a lean back carries the jacket), and how far
// the point on the drawn body of each tier stands from the written one. Ticks only.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import donnieOwn from "../src/scenes/donnie/built/own.json";
import donnieSeconds from "../src/scenes/donnie/built/seconds.json";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import type { Own, OwnName, OwnTable } from "../src/scenes/men/own";
import vinceOwn from "../src/scenes/vince/built/own.json";
import vinceSeconds from "../src/scenes/vince/built/seconds.json";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const TABLES = { Vince: vinceOwn as unknown as OwnTable, Donnie: donnieOwn as unknown as OwnTable } as const;
const STEPS = {
  Vince: (vinceSeconds as unknown as { steps: Record<string, number> }).steps,
  Donnie: (donnieSeconds as unknown as { steps: Record<string, number> }).steps,
} as const;
const HAS: Record<"Vince" | "Donnie", OwnName[]> = { Vince: ["toothpick", "jacket"], Donnie: ["chain", "jacket"] };
const ownOf = (s: ManState): Own | undefined => (s as ManState & { own?: Own }).own;
const dist = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
/** How far the drawn point may stand from the written one, metres: the look's turn of his head and chest, his breath and his face are drawn and not in the table. */
const DRAWN_WITHIN_M = { toothpick: 0.17, chain: 0.025, jacket: 0.035 } as const;

describe("Vince's and Donnie's own things", () => {
  it("the tables hold every performance of each file, step for step, for the things the man has and no other", () => {
    for (const man of ["Vince", "Donnie"] as const) {
      const t = TABLES[man];
      expect(t.points).toEqual(HAS[man]);
      expect(Object.keys(t.fixed).sort()).toEqual([...HAS[man]].sort());
      expect(t.home).toHaveLength(HAS[man].length * 3);
      for (const [name, steps] of Object.entries(STEPS[man])) {
        expect(t.clips[name], name).toHaveLength(steps);
        for (const row of t.clips[name]!) expect(row).toHaveLength(HAS[man].length * 3);
      }
      // In the room, at his seat, above the table's top and below his crown.
      const seatX = man === "Vince" ? -1 : 1;
      for (const rows of Object.values(t.clips)) for (const row of rows) for (let i = 0; i < row.length; i += 3) {
        expect(Math.sign(row[i]!)).toBe(seatX);
        expect(row[i + 1]!).toBeGreaterThan(700);
        expect(row[i + 1]!).toBeLessThan(1500);
      }
    }
    expect(TABLES.Vince.fixed.toothpick!.bone).toBe("head");
    expect(TABLES.Vince.fixed.jacket!.bone).toBe("chest");
    expect(TABLES.Donnie.fixed.chain!.bone).toBe("chest");
  });

  it("a night: both men's points are in their slices from the first tick, change only on a puppet step, move with the body, and Sal has none", async () => {
    await readTheList();
    const AT = 60;
    // A ball that bounces off Vince calls for recoil. The dart now has
    // its own catch, checked both by men.catches and in the drawn test below.
    const recoil = "use.ball.hit.vince";
    const play = (withThing: boolean) => {
      const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: false, script: withThing ? [{ tick: AT, moves: [{ do: "thing", name: recoil, man: "Vince" }] }] : [] } as never);
      const world = night.engine.world as World;
      const start = world.tick;
      const travel = { Vince: 0, Donnie: 0 }, far = { Vince: 0, Donnie: 0 };
      const last: Record<string, string> = {};
      const first: Record<string, Own> = {};
      let offStep = 0, leanFar = 0;
      for (let n = 0; n < 4000; n += 1) {
        if (n > 0) night.engine.step(1);
        expect(ownOf(world.men.Sal!)).toBeUndefined();
        for (const man of ["Vince", "Donnie"] as const) {
          const s = world.men[man]!;
          const own = ownOf(s)!;
          expect(Object.keys(own).sort(), `${man} tick ${world.tick}`).toEqual([...HAS[man]].sort());
          for (const p of HAS[man]) for (const v of own[p]!) expect(Number.isFinite(v)).toBe(true);
          const sig = JSON.stringify(own);
          if (last[man] !== undefined && sig !== last[man]) {
            if (world.tick % k !== 0) offStep += 1;
            travel[man] += 1;
          }
          last[man] = sig;
          first[man] ??= JSON.parse(sig) as Own;
          far[man] = Math.max(far[man], dist(own.jacket!, first[man]!.jacket!));
          if (man === "Vince" && s.action === "lean back" && world.tick - start < AT + 120) {
            expect(s.args[0]).toBe(recoil);
            expect(s.actionSince - start).toBeGreaterThanOrEqual(AT);
            leanFar = Math.max(leanFar, dist(own.jacket!, first[man]!.jacket!));
          }
        }
      }
      return { travel, far, offStep, leanFar };
    };
    const none = play(false), hit = play(true);
    expect(none.offStep).toBe(0);
    expect(hit.offStep).toBe(0);
    for (const man of ["Vince", "Donnie"] as const) {
      // They are not parked: they change on hundreds of steps and travel centimetres.
      expect(none.travel[man], man).toBeGreaterThan(20);
      expect(none.far[man], man).toBeGreaterThan(0.02);
    }
    // His lean carries his jacket's front away in the first two seconds, where the night without the hit has no lean.
    expect(none.leanFar).toBe(0);
    expect(hit.leanFar).toBeGreaterThan(0.03);
    console.log(`MEASURED (night.first, seed 1987, 4000 ticks): steps on which own changed Vince ${none.travel.Vince}, Donnie ${none.travel.Donnie}; jacket's furthest from its first place Vince ${(none.far.Vince * 1000).toFixed(0)} mm, Donnie ${(none.far.Donnie * 1000).toFixed(0)} mm; in the lean back after ${recoil} Vince's jacket ${(hit.leanFar * 1000).toFixed(0)} mm`);
  }, 120_000);

  for (const tier of ["rough", "film"] as const) {
    it(`the drawn body of the ${tier} tier: the point on the bone stands within the bound of the written one on every puppet step of 6000 ticks`, async () => {
      await readTheList();
      const seated = await seatThree(tier, false);
      try {
        const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: false, script: [{ tick: 60, moves: [{ do: "thing", name: "use.darts.hit.vince", man: "Vince" }] }, { tick: 400, moves: [{ do: "thing", name: "hands.slap.donnie", man: "Donnie" }] }] } as never);
        const world = night.engine.world as World;
        const most: Record<string, number> = {}, sum: Record<string, number> = {};
        let reads = 0;
        const bones: Record<string, THREE.Object3D> = {};
        for (const man of ["Vince", "Donnie"] as const) for (const p of HAS[man]) {
          const want = TABLES[man].fixed[p]!.bone;
          seated.men[man].root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === want) bones[`${man}.${p}`] ??= o; });
          expect(bones[`${man}.${p}`], `${man}.${p}`).toBeDefined();
        }
        const v = new THREE.Vector3();
        for (let n = 0; n < 6000; n += 1) {
          night.engine.step(1);
          if (world.tick % k !== 0) continue;
          reads += 1;
          for (const man of ["Vince", "Donnie"] as const) {
            seated.men[man].drawAt(world, world.tick);
            seated.men[man].root.updateMatrixWorld(true);
            const own = ownOf(world.men[man]!)!;
            for (const p of HAS[man]) {
              const key = `${man}.${p}`;
              bones[key]!.localToWorld(v.set(...TABLES[man].fixed[p]!.at));
              const d = dist(v.toArray(), own[p]!);
              most[key] = Math.max(most[key] ?? 0, d);
              sum[key] = (sum[key] ?? 0) + d;
            }
          }
        }
        expect(reads).toBe(1500);
        for (const [key, d] of Object.entries(most)) expect(d, key).toBeLessThanOrEqual(DRAWN_WITHIN_M[key.split(".")[1] as OwnName]);
        console.log(`MEASURED (${tier} tier, night.first seed 1987, 1500 puppet steps, the drawn bone's point from the written one, most / mean mm): ${Object.keys(most).map((key) => `${key} ${(most[key]! * 1000).toFixed(1)} / ${((sum[key]! / reads) * 1000).toFixed(1)}`).join("; ")}`);
      } finally {
        seated.leave();
      }
    }, 300_000);
  }
});
