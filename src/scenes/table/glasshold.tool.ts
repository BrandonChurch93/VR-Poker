// MAKES src/scenes/table/glasshold.vince.json, glasshold.donnie.json AND glasshold.sal.json (glasshold.ts): where
// the hold of the hand that lifts a man's glass stands, in the room. Vince's and Donnie's right hold
// (`body.holds.R`; src/scenes/men/holds.ts, `glassHand`) on every step of every performance of his body's file,
// as fanhold.tool.ts writes the left one; Sal's left hold (`body.holds.L`) on every step of his three sips, with
// its turn (fanhold.sal.json holds its places alone, for every performance), and `lips`: where his sip's rig
// (src/scenes/sal/built/sip.ts) brings the lowest point of the glass's rim, in the axes of his head as drawn
// (world.men.Sal.headDrawn: p and q), millimetres. That one is MEASURED here from his body drawn on the first
// tick of a real night (night.later, seed 1987) on which the glass is whole at his lips.
//
//   npx tsx src/scenes/table/glasshold.tool.ts            writes the three files
//   npx tsx src/scenes/table/glasshold.tool.ts --check    holds the three files against what it makes; exit 1 where one differs
//
// The rough tier's body is read: it has the same bones and the same performances as the film's.
import { readFileSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import { config } from "../../core/config";
import { hyp3 } from "./hyp";
import type { Pose, World } from "../../core/world";
import { seatThree } from "../men/nightwrists.tool";
import { headDrawnOf, headPlanAt, sipLipsWeightOf } from "../sal/built/headdrawn";
import { HOME_PERFORMANCE as SAL_HOME } from "../sal/built/played";
import salGlass from "../sal/built/glass.json";
import { repoPath } from "../sal/built/testing";
import { readTheList } from "../../sound/testing/listread";
import { salSipGlassPose } from "./glass";
import { kindOf, qTurn } from "./kinds";
import { TABLE } from "./layout";

type Man = "Vince" | "Donnie" | "Sal";
const MEN: readonly Man[] = ["Vince", "Donnie", "Sal"];
const SIDE: Record<Man, "L" | "R"> = { Vince: "R", Donnie: "R", Sal: "L" };
const FILES: Record<Man, string> = { Vince: repoPath("src", "scenes", "table", "glasshold.vince.json"), Donnie: repoPath("src", "scenes", "table", "glasshold.donnie.json"), Sal: repoPath("src", "scenes", "table", "glasshold.sal.json") };

const make = async (): Promise<Record<Man, string>> => {
  await readTheList();
  const rough = await seatThree("rough", false);
  const out = {} as Record<Man, string>;
  try {
    for (const man of MEN) {
      const r = rough.men[man] as unknown as { root: THREE.Object3D; body: { holds: { L: THREE.Object3D; R: THREE.Object3D } }; pose(name: string, step: number): void; clips: ReadonlyMap<string, { steps: number }> };
      const hold = r.body.holds[SIDE[man]];
      const p = new THREE.Vector3();
      const q = new THREE.Quaternion();
      let was: THREE.Quaternion | null = null;
      const row = (): number[] => {
        r.root.updateMatrixWorld(true);
        hold.getWorldPosition(p);
        hold.getWorldQuaternion(q);
        // (one side of the turn's two numberings all through, so that rows can be laid on each other)
        if (was && was.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
        was = q.clone();
        const r5 = (v: number): number => Math.round(v * 100000) / 100000;
        return [Math.round(p.x * 10000) / 10, Math.round(p.y * 10000) / 10, Math.round(p.z * 10000) / 10, r5(q.x), r5(q.y), r5(q.z), r5(q.w)];
      };
      const homeName = man === "Sal" ? SAL_HOME : `${man.toLowerCase()}.action.idle-at-the-table.1`;
      if (!r.clips.has(homeName)) throw new Error(`${man}: no performance ${homeName}`);
      r.pose(homeName, 0);
      const home = row();
      const clips: Record<string, number[][]> = {};
      // (Sal's: his sips alone, the performances of his built/glass.json)
      const names = man === "Sal" ? Object.keys(salGlass.performances).sort() : [...r.clips.keys()].sort();
      for (const name of names) {
        const steps = r.clips.get(name)?.steps;
        if (!(steps !== undefined && steps > 0)) throw new Error(`${name}: no count of steps`);
        clips[name] = [];
        for (let s = 0; s < steps; s += 1) {
          r.pose(name, s);
          clips[name]!.push(row());
        }
      }
      r.pose(homeName, 0);
      let lips = "";
      if (man === "Sal") {
        const night = startNight({ preset: "night.later", seed: 1987 });
        const world = night.engine.world as World;
        let at: { name: string; step: number } | null = null;
        for (let i = 0; i < 20000 && !at; i += 1) {
          night.engine.step(1);
          const now = headPlanAt(world.men.Sal, world.tick, config).now;
          if (now.as === "PLAYS" && clips[now.name] && Number.isInteger(now.step) && sipLipsWeightOf(now.name, now.step) === 1) at = now;
        }
        if (!at) throw new Error("Sal: no tick of the night with the glass whole at his lips");
        (r as unknown as { drawAt(world: never, tick: number): unknown }).drawAt(world as never, world.tick);
        const n = row();
        const poseOf = (v: readonly number[]): Pose => ({ p: [v[0]! / 1000, v[1]! / 1000, v[2]! / 1000], q: [v[3]!, v[4]!, v[5]!, v[6]!] });
        const glass = world.things.list.find((t) => t.id === "glass.Sal");
        if (!glass) throw new Error("Sal: no glass of his in the night");
        const grab = (salGlass.performances as Record<string, { grab: number }>)[at.name]!.grab;
        const drawn = salSipGlassPose(poseOf(n), poseOf(clips[at.name]![grab]!), { p: glass.p, q: glass.q }, TABLE.feltY);
        const size = kindOf("glass").size;
        const u = qTurn(drawn.q, [0, 1, 0]);
        const h = [u[0] * u[1], u[1] * u[1] - 1, u[2] * u[1]];
        const hl = hyp3(h[0]!, h[1]!, h[2]!);
        if (!(hl > 1e-6)) throw new Error("Sal: the glass at his lips stands upright");
        const head = headDrawnOf(world as never, world.tick);
        const d = [0, 1, 2].map((c) => drawn.p[c]! + (u[c]! * size[1]) / 2 + (h[c]! / hl) * (size[0] / 2) - head.p[c]!) as [number, number, number];
        const own = qTurn([-head.q[0], -head.q[1], -head.q[2], head.q[3]], d);
        lips = `  "lips": ${JSON.stringify(own.map((v) => Math.round(v * 10000) / 10))},\n  "lipsAt": ${JSON.stringify(`night.later seed 1987 tick ${world.tick}, ${at.name} step ${at.step}`)},\n`;
        r.pose(homeName, 0);
      }
      const what = man === "Sal" ? "left hold (the hand that lifts his glass) on every step of his sips" : "right hold (the hand that lifts his glass) on every step of every performance";
      const head = `{\n  "//": "Made by src/scenes/table/glasshold.tool.ts; not typed by hand. ${man}'s ${what}: x y z in millimetres of the room, then its turn x y z w (src/scenes/table/glasshold.ts).",\n  "home": ${JSON.stringify(home)},\n${lips}  "clips": {\n`;
      out[man] = head + Object.entries(clips).map(([name, rows]) => `    ${JSON.stringify(name)}: ${JSON.stringify(rows)}`).join(",\n") + "\n  }\n}\n";
    }
  } finally {
    rough.leave();
  }
  return out;
};

const main = async (): Promise<void> => {
  const made = await make();
  const check = process.argv.includes("--check");
  let differs = 0;
  for (const man of MEN) {
    if (check) {
      let now = "";
      try { now = readFileSync(FILES[man], "utf8"); } catch { now = ""; }
      const same = now === made[man];
      if (!same) differs += 1;
      console.log(`${man}: ${FILES[man]} ${same ? "is what the tool makes" : "DIFFERS from what the tool makes"}`);
    } else {
      writeFileSync(FILES[man], made[man]);
      const t = JSON.parse(made[man]) as { home: number[]; clips: Record<string, number[][]> };
      console.log(`${man}: wrote ${FILES[man]}, ${made[man].length} bytes, ${Object.keys(t.clips).length} performances; home ${JSON.stringify(t.home)}`);
    }
  }
  if (differs > 0) process.exit(1);
};
void main();
