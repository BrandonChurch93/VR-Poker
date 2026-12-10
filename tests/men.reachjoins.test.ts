// THE RIGHT WRIST THROUGH A REACH, THE SAME ON THE TWO JOINS (the lead's ruling B5189, Dec 9, 2026, on the prints
// of B5158 (3) (h): "(A) ONE TEST commit with the two rows: seed 1987, ticks 51,880 to 51,960, Donnie's right
// wrist the same on the two joins; seed 3, ticks 52,300 to 52,380, Vince's right wrist the same on the two joins.
// A row that cannot be seen red is not kept ... The hold itself only on my word after a red row").
//
// WHAT IS HELD. A built man is joined twice on the same night (rough tier, the files in public/assets/men/, the
// sound's list read first so that the night is the page's, B4861 (2)): once in steps (`stepped: true`, his face
// and body on the drawn step) and once smooth (`stepped: false`). Each is seated and his reach is made as the
// game makes it (`reachDonnie` / `reachVince` after the seat; the reach of the join in steps alone is registered
// with the table's steps, and taken out at the row's end). Both are drawn on EVERY tick of the window on the
// same world. The right wrist is the bone hand_R in the room, as in tests/men.wrists60.test.ts. The row holds
// that the bone stands at the same place on the two joins on every tick of the window, to 0.001 mm, and that a
// reach is on in the window (a share told on at least one tick), so that the row does not read an empty window.
//
// WHY THESE WINDOWS (MEASURED on 8fc1c990, prints and counts, not proofs: branch agent/men-glass-holds-prints,
// commits 1c68b962, b89ced50 and 54d9f8fd, prints/reach-donnie-8fc1c990/, prints/reach-vince-8fc1c990/ and
// prints/reach-wrist-8fc1c990/wrist.P.txt). On the reach's way in, the read of the shoulders' yaw at the look's
// tick before (src/scenes/donnie/built/man.ts line 635, its else branch; src/scenes/vince/built/man.ts line
// 627) answers apart between the two joins on one ante each: Donnie seed 1987 ticks 51,908 to 51,927 (the read's
// tick 51,907: -0.008103 in steps, -0.008618 smooth, 0.000515 rad), Vince seed 3 ticks 52,328 to 52,347 (the
// read's tick 52,327: 0.023093 against 0.026398, 0.003305 rad). In those windows the right HOLD
// (`body.holds.R`) read apart between the joins on 16 ticks each, most 0.1281 mm (Donnie, tick 51,908) and
// 0.9167 mm (Vince, tick 52,328); the left 0. The hold's distance is printed here beside the wrist's.
//
// WHICH OF THE TWO JOINS THE PAGE DRAWS (the lead's B5199 (3): one read from the code, no build; STATED, read on
// 8fc1c990 and the same lines on the joined tip 9752b6f9): the SMOOTH one. src/core/systems.ts takes each man's
// `system` from src/scenes/donnie/index.ts and src/scenes/vince/index.ts (line 20 of each), which mount
// `builtDonnie()` and `builtVince()` with no options; src/scenes/donnie/built/index.ts line 41 and
// src/scenes/vince/built/index.ts line 42 begin `let stepped = false`, the loader joins with it and every frame
// the drawer sets `man.stepped = stepped` (lines 95 and 92). `setDonnieStepped` is called by one test alone
// (tests/scene.donnie.loading.test.ts line 80) and `setVinceStepped` by nothing under src or tests. So on these
// ticks the page draws the wrist this file calls smooth; the join in steps is what tests and tools draw when
// they ask for it. Not measured on a page.
//
// RED TODAY, and meant to be (MEASURED on 41430786: 2 failed of 2; Donnie's right wrist apart on 16 ticks, most
// 0.1227 mm at tick 51,908; Vince's on 16 ticks, most 0.7881 mm at tick 52,328; a reach on on 53 ticks of each
// window). No hold is written and no mend is opened (the lead's B5204 (2)): the rows stand NOT MET by number.
// No cause is named here beyond the read above; the film tier and other nights are UNKNOWN.
//
// READ AGAIN (the lead's B5749 (1); words only, no bar and no row moved). "RED TODAY" above is of 41430786.
// MEASURED Dec 10, 2026, 1:28 AM MT on c999a1d6 (the line scratch/men_builder-b5552-merge), this file alone:
// 2 passed of 2, 30 s. Donnie, seed 1987, ticks 51,880 to 51,960: his right wrist apart between the joins by
// more than 0.001 mm on 0 of 81 ticks, most 0.0000 mm, his right hold apart on 0 ticks, a reach on on 53 ticks.
// Vince, seed 3, ticks 52,300 to 52,380: the same, 0 of 81 ticks, 0.0000 mm, the hold on 0, a reach on on 53.
// So on that tree the two rows are green. Which commit made it so: UNKNOWN by run. The rough tier alone, as
// the rows read it; the film tier and other nights stay UNKNOWN; not measured on a page.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { registerReach } from "../src/scenes/men/reach";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

/** The bar: metres between the right wrist's places on the two joins, the same tick (0.001 mm). */
const SAME_M = 1e-6;
const CASES = [
  { name: "Donnie", seed: 1987, from: 51880, to: 51960 },
  { name: "Vince", seed: 3, from: 52300, to: 52380 },
] as const;
type Case = (typeof CASES)[number];

interface Shown { reached?: { share: number } | null }
interface Man { stepped: boolean; drawAt(world: World, tick: number): Shown; root: THREE.Object3D; body: { holds: { R: THREE.Object3D } } }
const mm = (m: number): string => (m * 1000).toFixed(4);

const wristOf = (man: Man, who: string): THREE.Object3D => {
  let found: THREE.Object3D | null = null;
  man.root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === "hand_R") found = o; });
  if (!found) throw new Error(`${who}: no bone hand_R`);
  return found;
};

const read = async (c: Case): Promise<{ ticks: number; on: number; apart: string[]; most: number; at: number; holdApart: number; holdMost: number; holdAt: number }> => {
  const night = startNight({ preset: "night.first", seed: c.seed, mode: "capture", autoplay: true });
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const offs: (() => void)[] = [];
  const make = async (stepped: boolean): Promise<Man> => {
    const f = c.name.toLowerCase();
    const b = await parseGlb(repoPath("public", "assets", "men", `${f}-body.rough.glb`));
    const h = await parseGlb(repoPath("public", "assets", "men", `${f}-head.rough.glb`));
    const o = { config, body: b.scene, animations: b.animations, tier: "rough", head: headOf(c.name, "rough", h.scene), lines, stepped } as never;
    if (c.name === "Donnie") {
      const m = joinDonnie(o);
      seatDonnie(m, config);
      const r = reachDonnie(m, config);
      if (!r) throw new Error("Donnie: no reach");
      if (stepped) offs.push(registerReach(r));
      return m as unknown as Man;
    }
    const m = joinVince(o);
    seatVince(m, config);
    const r = reachVince(m, config);
    if (!r) throw new Error("Vince: no reach");
    if (stepped) offs.push(registerReach(r));
    return m as unknown as Man;
  };
  try {
    const men = { steps: await make(true), smooth: await make(false) };
    expect(men.steps.stepped).toBe(true);
    expect(men.smooth.stepped).toBe(false);
    const wrist = { steps: wristOf(men.steps, c.name), smooth: wristOf(men.smooth, c.name) };
    const w = night.engine.world as World;
    while (w.tick < c.from && !w.game.over) night.engine.step(Math.min(500, c.from - w.tick));
    expect(w.tick).toBe(c.from);
    const at = { steps: new THREE.Vector3(), smooth: new THREE.Vector3() }, hold = { steps: new THREE.Vector3(), smooth: new THREE.Vector3() };
    const apart: string[] = [];
    let ticks = 0, on = 0, most = 0, mostAt = -1, holdApart = 0, holdMost = 0, holdAt = -1;
    for (; w.tick <= c.to && !w.game.over; night.engine.step(1)) {
      ticks += 1;
      let told = false;
      for (const j of ["steps", "smooth"] as const) {
        const shown = men[j].drawAt(w, w.tick);
        if (shown.reached) told = true;
        men[j].root.updateMatrixWorld(true);
        wrist[j].getWorldPosition(at[j]);
        men[j].body.holds.R.getWorldPosition(hold[j]);
      }
      if (told) on += 1;
      const d = at.steps.distanceTo(at.smooth), dh = hold.steps.distanceTo(hold.smooth);
      if (d > most) { most = d; mostAt = w.tick; }
      if (dh > SAME_M) { holdApart += 1; if (dh > holdMost) { holdMost = dh; holdAt = w.tick; } }
      if (d > SAME_M) apart.push(`${c.name} seed ${c.seed} tick ${w.tick}: ${mm(d)} mm`);
    }
    return { ticks, on, apart, most, at: mostAt, holdApart, holdMost, holdAt };
  } finally {
    for (const off of offs) off();
  }
};

// The page's nights (the lead's B4861 (2)): the sound's list is read before any night of this file is played.
beforeAll(async () => { const said = await readTheList(); console.log(`LISTREAD ${said.said}`); });

describe("the right wrist through a reach, joined in steps and joined smooth on the same night (B5189)", () => {
  for (const c of CASES) {
    it(`${c.name}, seed ${c.seed}, ticks ${c.from} to ${c.to}: his right wrist stands at the same place on the two joins, and a reach is on`, async () => {
      const r = await read(c);
      console.log(`MEASURED ${c.name} seed ${c.seed}, ticks ${c.from} to ${c.to}: ${r.ticks} ticks, a reach on (a share told) on ${r.on}; his right wrist (hand_R) apart between the joins by more than ${mm(SAME_M)} mm on ${r.apart.length} ticks, most ${mm(r.most)} mm at tick ${r.at}; his right hold apart on ${r.holdApart} ticks${r.holdApart ? `, most ${mm(r.holdMost)} mm at tick ${r.holdAt}` : ""}`);
      expect(r.ticks).toBe(c.to - c.from + 1);
      expect(r.on).toBeGreaterThan(0);
      expect(r.apart).toEqual([]);
    }, 300_000);
  }
});
