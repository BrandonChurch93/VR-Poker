// THE BUILT HEAD'S LARGEST TURN BETWEEN TWO DRAWN STEPS (the lead's ruling B667 (b), Dec 5, 2026: "the largest
// turn of each built head (Sal, Vince, Donnie) between two drawn steps, in radians, with its seed and tick,
// and which test holds it today. If no test holds it, write one; propose the bar with today's number beside
// it").
//
// Before this file nothing held it: tests/faces.look.night.test.ts holds the look's own share of the head's
// turn per tick, and tests/men.lookstand.test.ts counts the stand-in's large head steps; neither reads the
// built man's head as it is drawn. Here the three built men (rough tier, the files in public/assets/men/) are
// drawn on every puppet step of three whole nights, and the head is the body's mount node after `drawAt`: the
// action's pose, the going-over at a change of action, the faces' turn of the neck and head and the
// shoulders' share, all together. The turn is the angle between the mount's facing on one drawn step and on
// the next.
//
// THE BARS (the lead's ruling B698 (3), Dec 5, 2026): Vince's and Donnie's built heads are held at 0.30 rad
// a drawn step and fail over it; Sal's number is reported and does not fail (his largest are his sips cut to
// the idle by a line, his scene's own to mend). A drawn step is 4 ticks (60 ticks a second, 15 drawn steps).
// MEASURED, seeds 2 / 1987 / 3, radians: on the commit that added this file (8d322b05) Sal 0.3650 / 0.5457 /
// 0.5381, Vince 0.2548 / 0.2516 / 0.2518, Donnie 0.2461 / 0.2480 / 0.2629. The merge commit 0c520711 (the
// join's tip 5a52e082 into agent/rough-bodies) moved Donnie's seed 1987 from 0.2480 to 0.2581 and Sal's seed
// 3 to 0.3650: the join's laugh rows are said through the talk now, so the men's picks of the night fall
// on other ticks; nothing in the men's files moved it. The commit of the sips' ease (the look eased out
// over the reach, B706 (1)) moved Vince's seeds 2 and 1987 to 0.2658, on a sip's reach. The commit of the
// going-over that lays the gap of the change on the new clip's steps (src/scenes/men/mix.ts, B843 (2) and
// B867 (1), said to the lead at 10:13 AM MT before it was written) moved them back to 0.2548 (tick 65,728)
// and 0.2516 (tick 37,608), the numbers of 8d322b05; the other four did not move. TODAY pins the two held
// men (the lead's ruling B734 (2)); the bar stays 0.30 rad.
//
// THE PINS' WIDTH (the lead's rulings B1213 (2) and B1267 (1), Dec 5, 2026): the bar 0.30 rad is asserted first
// and stays as it is; each pin is "within 0.002 rad of the pinned number" (it was 0.00006). The pins are taken
// again on the heads' merge 4 (agent/tripo-heads-in-game 2a4d43b1, its own men's files; silent lengths, the test
// reads no list), MEASURED, old -> new: Vince seed 2 0.2548 -> 0.2518 (tick 65,728), seed 1987 0.2516 -> 0.2487
// (tick 37,608), seed 3 0.2518 -> 0.2487 (tick 92,852); Donnie seed 2 0.2461 -> 0.2460 (tick 44,756), seed 1987
// 0.2581 -> 0.2557 (tick 37,152), seed 3 0.2629 -> 0.2607 (tick 5,944). The ticks are the old ones. Five of the
// six moved by more than the width (0.0022 to 0.0031 rad), with no pose changed: the heads of merge 4 moved them.
// UNKNOWN which of the heads' files or the faces' code. A pose moves the largest turn by 0.0079 rad and more
// (MEASURED on the men's 4682421d: Vince seed 1987 -0.0147, seed 3 -0.0079).
//
// THE WIDTH IS 0.005 rad (the lead's ruling B1268 (3), Dec 5, 2026, 8:11 PM MT), where it was 0.002: between the
// most a tree's heads have moved a largest turn with no pose changed, 0.0031 rad (MEASURED on merge 4, the row
// above), and the least a changed pose has moved one, 0.0079 rad (MEASURED on the men's 4682421d, the row above).
// THE PINS ON THE JOINED TREE (B1268 (2)): read on the joiner's 54efb254 (his batch 2c8815af with the heads'
// merge 5 2972d7f6; silent lengths, the test reads no list; 8:22 to 8:25 PM MT), MEASURED: the six read as on
// merge 4 to four places, on the same ticks and in the same actions (Vince 0.2518 idle, 0.2487 idle, 0.2487
// idle; Donnie 0.2460 lean back, a cut, 0.2557 idle, 0.2607 fix his hair), so no pin moves here. That tree holds
// agent/rough-bodies up to 2d0589f9 and none of its later commits; a tree that holds the men's re-posed sips
// (4682421d) reads other pins for Vince.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk, lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";

const SEEDS = [2, 1987, 3] as const;
type Man = "Sal" | "Vince" | "Donnie";
const MEN: readonly Man[] = ["Sal", "Vince", "Donnie"];
/** The bar for each head, radians a drawn step (B698 (3)). Sal's is reported against 0.60 and does not fail. */
const MOST_RAD: Record<Man, number> = { Sal: 0.6, Vince: 0.3, Donnie: 0.3 };
const HELD: readonly Man[] = ["Vince", "Donnie"];
/** How far from its pin a held man's largest turn may read, radians (B1268 (3); it was 0.002, B1213 (2)). */
const PIN_WIDTH_RAD = 0.005;
/** What the two held men read today, radians, seeds 2 / 1987 / 3 (B734 (2)). */
const TODAY: Record<"Vince" | "Donnie", Record<number, number>> = {
  Vince: { 2: 0.2518, 1987: 0.2487, 3: 0.2487 },
  Donnie: { 2: 0.246, 1987: 0.2557, 3: 0.2607 },
};

const k = config.clock.tickHz / config.clock.puppetStepHz;
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);

interface Drawn { drawAt(world: World, tick: number): unknown; root: THREE.Object3D; body: { mount: THREE.Object3D } }
const men = async (): Promise<Record<Man, Drawn>> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const sal = await joinFromDisk("rough");
  seatSal(sal, config);
  const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never);
  seatDonnie(donnie, config);
  return { Sal: sal as unknown as Drawn, Vince: vince as unknown as Drawn, Donnie: donnie as unknown as Drawn };
};

interface Most { rad: number; tick: number; action: string; cut: boolean; line: string | null }
const night = (seed: number, drawn: Record<Man, Drawn>): Record<Man, Most> => {
  const played = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const q = new THREE.Quaternion();
  const prev = {} as Record<Man, THREE.Quaternion | null>;
  const most = {} as Record<Man, Most>;
  for (const m of MEN) { prev[m] = null; most[m] = { rad: 0, tick: -1, action: "", cut: false, line: null }; }
  for (;;) {
    const w = played.engine.world as World;
    if (w.game.over || w.tick >= 200000) break;
    played.engine.step(1);
    if (w.tick % k !== 0) continue;
    for (const m of MEN) {
      const man = drawn[m];
      man.drawAt(w, w.tick);
      man.root.updateMatrixWorld(true);
      man.body.mount.getWorldQuaternion(q);
      const p = prev[m];
      if (p === null) { prev[m] = q.clone(); continue; }
      const rad = p.angleTo(q);
      if (rad > most[m].rad) { const s = w.men[m]; most[m] = { rad, tick: w.tick, action: s.action, cut: s.cut, line: s.lineId ?? null }; }
      p.copy(q);
    }
  }
  return most;
};

describe("the built heads: the largest turn between two drawn steps over whole nights of seeds 2, 1987 and 3 (B667 (b))", () => {
  it("a drawn step is 4 ticks", () => {
    expect(k).toBe(4);
  });

  it("Vince's and Donnie's built heads turn no further than 0.30 rad in one drawn step; Sal's largest is reported against 0.60 and does not fail", async () => {
    const drawn = await men();
    const over: string[] = [];
    const moved: string[] = [];
    for (const seed of SEEDS) {
      const most = night(seed, drawn);
      for (const m of MEN) {
        const r = most[m];
        const held = HELD.includes(m);
        console.log(`MEASURED seed ${seed} ${m}: largest head turn in one drawn step ${r.rad.toFixed(4)} rad at tick ${r.tick} (${r.action}${r.cut ? ", a cut" : ""}${r.line ? `, line ${r.line}` : ""}); ${held ? "bar" : "reported against"} ${MOST_RAD[m]}`);
        if (held && r.rad > MOST_RAD[m]) over.push(`seed ${seed} ${m}: ${r.rad.toFixed(4)} rad at tick ${r.tick}`);
        if (held && Math.abs(r.rad - TODAY[m as "Vince" | "Donnie"][seed]!) > PIN_WIDTH_RAD) moved.push(`seed ${seed} ${m}: ${r.rad.toFixed(4)} rad at tick ${r.tick}, pinned ${TODAY[m as "Vince" | "Donnie"][seed]}`);
      }
    }
    expect(over).toEqual([]);
    expect(moved).toEqual([]);
  }, 900_000);
});
