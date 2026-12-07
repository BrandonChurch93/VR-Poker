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
// and 0.2516 (tick 37,608), the numbers of 8d322b05; the other four did not move. The commit of Vince's
// re-posed sips (sip.1 51 drawn steps where it was 36, sip.2 54 where it was 40; the lead's B1147 (3) and
// B1196 (3)) moved three, all downward, old -> new: Vince seed 1987 0.2516 -> 0.2369 (tick 27,896, on a sip:
// the old largest is no longer drawn, and the largest now falls in a clip that commit re-posed), Vince seed 3
// 0.2518 -> 0.2439 (tick 96,412, idle), Donnie seed 3 0.2629 -> 0.2619 (tick 5,944, fix his hair); the last
// two because the men's action starts fall on other ticks. Vince's seed 2 and Donnie's seeds 2 and 1987 did
// not move. TODAY pins the two held men (the lead's ruling B734 (2)); the bar stays 0.30 rad.
//
// THE PINS' WIDTH (the lead's ruling B1213 (2), Dec 5, 2026): the bar 0.30 rad is asserted first and stays as it
// is; each pin was "within 0.002 rad of the pinned number" (0.005 now, below), so that a head's file does not fail
// a pin and a pose does. Both measures, MEASURED: a head's file moves the largest turn by under 0.001 rad
// (Donnie's head of the
// heads' branch d892edf0, made from Brandon's file, against the head before it on ac647ab8, the same men's files
// 4682421d: +0.0008 / +0.0003 / +0.0007 rad on seeds 2 / 1987 / 3; Vince's and Sal's 0.0000); a pose moves it by
// 0.01 rad and more (4682421d's re-posed sips: Vince seed 1987 -0.0147, seed 3 -0.0079; the sips' ease before it
// +0.0110 and +0.0142). The pins are taken on the heads' newest tip of that minute, d892edf0 merged with these
// men's files (silent lengths; the test reads no list), old -> new: Vince seed 2 0.2548 -> 0.2548, seed 1987
// 0.2369 -> 0.2369 (tick 27,896; pinned by 4682421d, where his largest turn now falls on a sip), seed 3 0.2439 ->
// 0.2439; Donnie seed 2 0.2461 -> 0.2469 (tick 44,756), seed 1987 0.2581 -> 0.2584 (tick 37,152), seed 3 0.2619
// -> 0.2626 (tick 5,944). With the heads before (the old heads on fd6285a4; ac647ab8) Donnie reads the old three,
// inside the width.
//
// THE PINS ON THE JOINED TREE, AND THE WIDTH 0.005 (the lead's rulings B1268 (3) and B1276 (1) and (3), Dec 5,
// 2026). The six are read again on a scratch merge, never pushed, of the joiner's 54efb254 (merge 5's heads, Sal's
// newest scene) with the pins' commit ea0dbaac and these men's files (aceca511), 8:51 to 8:55 PM MT, silent
// lengths (the test reads no list), old pin -> read: Vince seed 2 0.2548 -> 0.2518 (tick 65,728, idle), seed 1987
// 0.2369 -> 0.2341 (tick 104,140, idle), seed 3 0.2439 -> 0.2411 (tick 96,412, idle); Donnie seed 2 0.2469 ->
// 0.2460 (tick 44,756, lean back, a cut), seed 1987 0.2584 -> 0.2557 (tick 37,152, idle), seed 3 0.2626 -> 0.2597
// (tick 5,944, fix his hair). WHAT MOVED THEM, MEASURED on 54efb254 by putting one file back at a time: Sal's
// pinned eye point in src/scenes/sal/built/places.json ([-0.0014, 1.2809, -0.6562] -> [-0.0013, 1.2779, -0.6395],
// 17.0 mm; the two men look at it) moves Vince's three by -0.0028 / -0.0027 / -0.0028 rad and Donnie's by -0.0010
// / -0.0028 / -0.0029; a man's own head file moves his by 0.0002 to 0.0009 (the look is aimed from his eyes'
// midpoint). The width is 0.005 rad for that: between the most a tree's heads and Sal's point have moved a largest
// turn with no pose changed, 0.0031 rad (MEASURED on merge 4 against the pins before it), and the least a changed
// pose has moved one, 0.0079 rad (MEASURED on the men's 4682421d, above). On agent/rough-bodies alone
// (the heads and Sal's places before them) the six read the old pins, 0.0009 to 0.0030 rad from these: inside the
// width. The pins of ea0dbaac (Vince 0.2518 / 0.2487 / 0.2487, Donnie 0.2460 / 0.2557 / 0.2607) are the joined
// tree's with these men's files only up to 2d0589f9; with aceca511's they read the six below, so in a merge of the
// two this file is taken whole.
//
// DONNIE'S PIN OF SEED 1987, RE-PINNED (the lead's ruling B1581 (1), Dec 6, 2026): 0.2557 -> 0.2382 rad. MEASURED
// on agent/rough-bodies at 220c8373 (the body's laugh by the row's beats), silent lengths: his largest turn of
// the night is 0.2382 rad at tick 6,156; the turn of 0.2557 at tick 37,152 (idle) is no longer the largest.
// 220c8373 moved it (the cause STATED): a laugh row's body laugh now begins on its first beat and runs to its last, so the men's
// actions and the looks drawn after them fall on other ticks of the same night (the game's and the talk's
// chains are the same). The bar stays 0.30 rad. With the looks' commit e099d8e3 after it the same night reads
// 0.2360 at tick 50,200 (idle, line D2.35), inside this pin's width; that commit moves three more of the six
// (Vince seed 1987 0.2415, seed 3 0.2518; Donnie seed 3 0.2359), which are not re-pinned here: the lead rules.
//
// THE THREE PINS THE LOOKS' COMMIT MOVED, RE-PINNED (the lead's ruling B1586 (2), Dec 6, 2026: each to today's
// value only where the bar the pin stands under still holds; old pin, new value and the bar for each). MEASURED
// on agent/rough-bodies at 04fda8b8, silent lengths (this file reads no list). e099d8e3 moved them (the cause
// STATED): on a man's own row his look is now on the one the row is said to, and a look past 90 degrees is held,
// so the looks of a night begin on other ticks and from other points than before; the largest turn of a night
// is another look's. The bar stays 0.30 rad and holds for each:
//   Vince seed 1987: old pin 0.2341, new value 0.2415 rad at tick 87,092 (idle), bar 0.30 rad.
//   Vince seed 3: old pin 0.2411, new value 0.2518 rad at tick 92,852 (idle), bar 0.30 rad.
//   Donnie seed 3: old pin 0.2597, new value 0.2359 rad at tick 56,228 (idle, line D3.30), bar 0.30 rad.
//
// DONNIE'S PIN OF SEED 2, RE-PINNED ON THE MERGE OF THE HEADS' MERGE 27 (the lead's rulings B1774 (2) and B1775 (3)
// and (4), Dec 6, 2026): 0.246 -> 0.2657 rad. MEASURED 1:22 to 1:25 PM MT on the merge of 83797695
// (agent/tripo-heads-in-game) into agent/rough-bodies at 2e4cedee, silent lengths (this file reads no list), with
// the heads of 80470bfa (Donnie's blobs ef5ea05b27 rough, 44f8e93c04 film). Two things move the six on that merge:
//   the merge itself, the faces' line not yet carried: Vince 0.2518 / 0.2340 / 0.2487 and Donnie 0.2460 / 0.2332 /
//     0.2503 on seeds 2 / 1987 / 3, of which Vince seed 1987 (pin 0.2415) and Donnie seed 3 (pin 0.2359) stood
//     outside the width;
//   the faces' owner's line carried into Sal's puppet (the look at a man's own line is held 1.2 s by his tempo at
//     the least, 3868d8ba): Vince 0.2518 / 0.2420 / 0.2487 and Donnie 0.2657 / 0.2355 / 0.2354. Five of the six
//     stand inside the width of their pins and are left as they are; Donnie's of seed 2 is now 0.2657 rad at tick
//     48,356 (show his cards, line A9.11) where 0.2460 at tick 44,756 (lean back, a cut) stood.
// The bar stays 0.30 rad and holds for each of the six.
//
// DONNIE'S THREE PINS ON THE SIDE BRANCH agent/men-glass-holds-farwrists ALONE (the lead's B1766 (3) and B1780 (2),
// Dec 6, 2026; the holds' builder's pins by B1444 (3)(ii); they rule nowhere else and are merged nowhere without the
// lead's word). MEASURED on 505f9922 against its parent 7feb965b, silent lengths, 4:55 PM MT, old -> new: seed 2
// 0.2657 (tick 48,356) -> 0.2460 (tick 48,356, show his cards, line A9.11); seed 1987 0.2355 (tick 64,932, idle) ->
// 0.2482 (tick 109,720, idle); seed 3 0.2354 (tick 75,040, idle) -> 0.2841 (tick 37,964, lean back, a cut), the
// nearest of the six to the bar, 0.0159 rad under it. Vince's three read as before (0.2518 / 0.2420 / 0.2487).
// The cause: 505f9922 changes Donnie's three sips and nothing else of the night (they reach over 11 steps and are
// 46, 46 and 48 steps long where they were 36, 34 and 38). STATED from src/scenes/men/known.ts, businessGate: a
// business he picks himself begins only if its longest performance ends before his next known action can begin,
// so fewer of the longer sips begin; MEASURED on walked nights with the sound's list read, seeds 2 / 1987 / 3: his
// sips begun 15 -> 9, 26 -> 23, 21 -> 15, the first action start that differs a sip of his that is not begun, and
// no line's tick, no night's length and no action start of Sal's or Vince's moved. The bar stays 0.30 rad.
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
/** How far from its pin a held man's largest turn may read, radians (B1213 (2); 0.005 by B1268 (3)). */
const PIN_WIDTH_RAD = 0.005;
/** What the two held men read today, radians, seeds 2 / 1987 / 3 (B734 (2)). */
const TODAY: Record<"Vince" | "Donnie", Record<number, number>> = {
  Vince: { 2: 0.2518, 1987: 0.2415, 3: 0.2518 },
  Donnie: { 2: 0.246, 1987: 0.2482, 3: 0.2841 },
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
