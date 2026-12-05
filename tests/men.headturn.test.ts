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
// THE BARS ARE PROPOSED, not ruled. MEASURED on the commit that adds this file, seeds 2 / 1987 / 3, radians:
// see TODAY below. Sal's are his sips cut to the idle by a line (the glass comes down in one step); Vince's
// and Donnie's are no cut.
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
/** The proposed bar for each head, radians a puppet step. */
const MOST_RAD: Record<Man, number> = { Sal: 0.6, Vince: 0.3, Donnie: 0.3 };
/** What was MEASURED on the commit that adds this file: the largest turn on each night, radians. The test holds today's numbers to these within 0.0005, so a commit that moves one says so. */
const TODAY: Record<Man, Record<(typeof SEEDS)[number], number>> = {
  Sal: { 2: 0.365, 1987: 0.5457, 3: 0.5381 },
  Vince: { 2: 0.2548, 1987: 0.2516, 3: 0.2518 },
  Donnie: { 2: 0.2461, 1987: 0.248, 3: 0.2629 },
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
  it("no built head turns further in one puppet step than its bar (proposed: Sal 0.60, Vince 0.30, Donnie 0.30 rad), and today's largest are the ones written here", async () => {
    const drawn = await men();
    for (const seed of SEEDS) {
      const most = night(seed, drawn);
      for (const m of MEN) {
        const r = most[m];
        console.log(`MEASURED seed ${seed} ${m}: largest head turn in one puppet step ${r.rad.toFixed(4)} rad at tick ${r.tick} (${r.action}${r.cut ? ", a cut" : ""}${r.line ? `, line ${r.line}` : ""}); bar ${MOST_RAD[m]}`);
        expect(r.rad, `seed ${seed} ${m} at tick ${r.tick}`).toBeLessThanOrEqual(MOST_RAD[m]);
        expect(Math.abs(r.rad - TODAY[m][seed]), `seed ${seed} ${m}: today's largest was ${TODAY[m][seed]}, is ${r.rad.toFixed(4)} at tick ${r.tick}`).toBeLessThan(0.0005);
      }
    }
  }, 900_000);
});
