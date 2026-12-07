// VINCE'S AND DONNIE'S WRISTS OVER WHOLE NIGHTS (the lead's B2065 (3), B2092 (2), B2113 (6), B2153 (3), B2183, Dec 6,
// 2026): in three nights read with the sound's list (night.first, seeds 2, 1987 and 3), rough files, neither wrist of
// Vince or of Donnie goes further than 60 mm from one tick to the next. The bar is the men's own pace (WRIST_PACE_M,
// src/scenes/men/drawn.ts), said here and not tuned toward. Sal's wrists are read by his own scene's rows and are
// not counted here.
//
// What it reads: the night as the engine alone plays it (autoplay) WITH THE LIST READ (B810: this row reads the
// list, so its ticks are the page's and not those of the rows that read silent lengths), Vince and Donnie drawn by
// their scenes' own `drawAt` on EVERY TICK, each with his head joined and the reach of his right hand made and its
// giver registered with the table (what src/scenes/vince and src/scenes/donnie do on the page). On each tick the
// bones hand_L and hand_R in the room; a wrist's step is its way from one tick to the next (the bar the lead set
// for a hand's way: B843 (2), B890 (3), src/scenes/men/reach.ts `stepMostM`).
// NOT what it reads: the way over four ticks. MEASURED on this file's first writing (Dec 6, 2026, 11:41 and 11:52 PM
// MT, the mend in): a reader that draws only every fourth tick counts 283 steps over 60 mm in the three nights, every
// one the first puppet step of a money clip (push-a-bet, call or raise, "step 0 -> 1", 67.0 to 109.1 mm). Read tick
// by tick at seed 2 ticks 3,540 to 3,548 (Vince, ante, push-a-bet.3): the wrist goes 0.3 mm on the action's first
// tick, 48.8 mm on its second (the clip still on step 0) and 48.7 mm on its fifth (step 1): two steps of the reach's
// way in within four ticks, each under the bar. Named to the lead; not this row's bar.
//
// MEASURED on c51ac0e8 before the mend (the reader of every tick, list read; public/assets/men/vince-body.rough.glb
// 7f999dd3, vince-head.rough.glb 68d887f7, donnie-body.rough.glb 1d932e15, donnie-head.rough.glb f0d99bea): 4 ticks
// over the bar.
//   Vince R at the cut sip.1 step 10 -> lean-back.1 step 0, seed 2 tick 71,388 (the night's last): 65.3 mm.
//   Donnie R sip.3 step 0 -> 1, seed 1987 tick 6,064: 61.0 mm (the file's own step 46.9 mm).
//   Vince L show-his-cards.1 steps 0 -> 1 and 1 -> 2, seed 3 ticks 87,492 and 87,496: 61.2 and 61.4 mm.
// On each the look's turn of the shoulders came on top of a step the clip or the going-over's lay-out had under
// the bar. THE MEND: that turn paced after a change of action (src/scenes/men/drawn.ts, `shouldersBandAt`; the
// first describe below holds its numbers).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import type { Face } from "../src/faces/types";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { OVER_MOST_STEPS, SHOULDERS_BAND_MOST_RAD, SHOULDERS_FREE_RAD, SHOULDERS_PACE_RAD, shouldersBandAt, WRIST_AIM_M, WRIST_PACE_M } from "../src/scenes/men/drawn";
import { registerReach } from "../src/scenes/men/reach";
import { lookPaced } from "../src/scenes/men/sip";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const RAD = Math.PI / 180;
const BAR_MM = WRIST_PACE_M * 1000;
const SEEDS = [2, 1987, 3] as const;
type Man = "Vince" | "Donnie";
type Side = "L" | "R";
const MEN: readonly Man[] = ["Vince", "Donnie"];
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);

describe("the look's turn of the shoulders paced after a change of action (B2092 (2), B2183)", () => {
  it("the band: a quarter of a degree a step through a going-over's most steps, a degree and a half a step after", () => {
    expect(shouldersBandAt(0)).toBe(0);
    expect(shouldersBandAt(1)).toBeCloseTo(0.25 * RAD, 12);
    expect(shouldersBandAt(OVER_MOST_STEPS)).toBeCloseTo(OVER_MOST_STEPS * SHOULDERS_PACE_RAD, 12);
    expect(shouldersBandAt(OVER_MOST_STEPS + 2)).toBeCloseTo(OVER_MOST_STEPS * SHOULDERS_PACE_RAD + 2 * SHOULDERS_FREE_RAD, 12);
    for (let i = 1; i < 60; i++) expect(shouldersBandAt(i + 1)).toBeGreaterThan(shouldersBandAt(i));
    // A quarter of a degree of the shoulders is less of the wrist's way than the lay-out leaves under the bar, at
    // the 6.6 mm a degree MEASURED at seed 2 tick 71,388 (this file's header).
    expect((SHOULDERS_PACE_RAD / RAD) * 6.6).toBeLessThan((WRIST_PACE_M - WRIST_AIM_M) * 1000);
  });

  it("no pace is read from the step on which the band is twice the most the faces' reader turns the shoulders", () => {
    const most = (config as unknown as { faces: { live: { shoulderMaxDegrees: number } } }).faces.live.shoulderMaxDegrees;
    expect(SHOULDERS_BAND_MOST_RAD).toBeGreaterThanOrEqual(2 * most * RAD - 1e-12);
  });

  it("the head takes what the shoulders leave: the look's whole turn is the reader's", () => {
    const face = { head: { yaw: 0.2, pitch: 0.05, roll: 0.01 }, shoulders: { yaw: 0.1 } } as unknown as Face;
    // Inside the band: the same object.
    expect(lookPaced(face, 0.08, 0.05)).toBe(face);
    // The same object too where `before + (yaw - before)` misses the yaw by a unit in the last place (0.0342 +
    // (0.013 - 0.0342) is 0.012999999999999998): asked by the holds' builder, Dec 7, 2026, who tells an untouched
    // face by it. MEASURED on 43bf70ba: this line failed (a new object was handed back).
    const odd = { head: { yaw: 0.2, pitch: 0.05, roll: 0.01 }, shoulders: { yaw: 0.013 } } as unknown as Face;
    expect(lookPaced(odd, 0.0342, 9)).toBe(odd);
    // Outside it: the shoulders stand on the band's edge, the head has the rest, nothing else moves.
    const held = lookPaced(face, 0, 0.03);
    expect(held.shoulders.yaw).toBeCloseTo(0.03, 12);
    expect(held.head.yaw + held.shoulders.yaw).toBeCloseTo(0.3, 12);
    expect(held.head.pitch).toBe(0.05);
    const back = lookPaced(face, 0.3, 0.03);
    expect(back.shoulders.yaw).toBeCloseTo(0.27, 12);
    expect(back.head.yaw + back.shoulders.yaw).toBeCloseTo(0.3, 12);
  });
});

interface Drawer { root: THREE.Object3D; drawAt(world: World, tick: number): { now?: { name?: string; step?: number } } }
const seat = async (): Promise<{ men: Record<Man, Drawer>; bones: Record<Man, Record<Side, THREE.Object3D>>; leave(): void }> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never);
  seatDonnie(donnie, config);
  const rv = reachVince(vince, config), rd = reachDonnie(donnie, config);
  if (!rv || !rd) throw new Error("a man's reach was not made");
  const off = [registerReach(rv), registerReach(rd)];
  const men = { Vince: vince as unknown as Drawer, Donnie: donnie as unknown as Drawer };
  const bones = {} as Record<Man, Record<Side, THREE.Object3D>>;
  for (const m of MEN) {
    const found: Partial<Record<Side, THREE.Object3D>> = {};
    men[m].root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === "hand_R") found.R = o; else if ((o as THREE.Bone).isBone && o.name === "hand_L") found.L = o; });
    if (!found.L || !found.R) throw new Error(`${m}: no bone hand_L or hand_R`);
    bones[m] = found as Record<Side, THREE.Object3D>;
  }
  return { men, bones, leave: () => off.forEach((f) => f()) };
};

describe("Vince's and Donnie's wrists go no further than 60 mm in one tick of a whole night (B2092 (2))", () => {
  let seated: Awaited<ReturnType<typeof seat>> | undefined;
  it.each(SEEDS)("the night of seed %i read with the list, rough files: no tick over the bar", async (seed) => {
    const read = await readTheList();
    seated ??= await seat();
    const over: string[] = [];
    const p = new THREE.Vector3();
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    const was: Record<Man, Partial<Record<Side, THREE.Vector3>>> = { Vince: {}, Donnie: {} };
    const drew: Partial<Record<Man, string>> = {};
    const most: Record<string, { mm: number; at: string }> = {};
    while (!world.game.over && world.tick < 400_000) {
      night.engine.step(1);
      for (const m of MEN) {
        const shown = seated.men[m].drawAt(world, world.tick);
        seated.men[m].root.updateMatrixWorld(true);
        const s = world.men[m];
        const now = `${shown.now?.name ?? "?"} step ${shown.now?.step ?? "?"}`;
        for (const side of ["L", "R"] as const) {
          seated.bones[m][side].getWorldPosition(p);
          const before = was[m][side];
          if (!before) { was[m][side] = p.clone(); continue; }
          const mm = p.distanceTo(before) * 1000;
          const at = `seed ${seed} tick ${world.tick}, ${s.action}${s.cut ? ", a cut" : ""}: ${drew[m] ?? "?"} -> ${now}`;
          const row = (most[`${m} ${side}`] ??= { mm: 0, at: "" });
          if (mm > row.mm) { row.mm = mm; row.at = at; }
          if (mm > BAR_MM) over.push(`${m} ${side} ${mm.toFixed(1)} mm, ${at}`);
          before.copy(p);
        }
        drew[m] = now;
      }
    }
    expect(world.game.over, `seed ${seed}: the night is played to its end`).toBe(true);
    console.log(`MEASURED seed ${seed}, list read (${String(read.said).slice(0, 60)}): last tick ${world.tick}; the longest step of ${Object.entries(most).map(([key, r]) => `${key} ${r.mm.toFixed(1)} mm (${r.at})`).join("; ")}`);
    for (const row of over) console.log(`OVER ${row}`);
    expect(over, `ticks with a wrist over ${BAR_MM} mm`).toEqual([]);
  }, 600_000);
});
