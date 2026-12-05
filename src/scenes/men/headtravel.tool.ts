// `npx tsx src/scenes/men/headtravel.tool.ts [--tier rough|film] [--out FILE]`: how far a built man's head
// travels toward the table in each of his performances, read from his body's file (the lead's ruling B607 (2):
// "a named action is drawn as it is named: lean in goes forward, lean back goes back").
//
// The head's place is the node `<man>_head_mount` of the body's file. Toward the table is the man's own +z
// (the body's file faces +z; tests/men.lean.test.ts holds that against his hand in a bet). For every
// performance: the head's place on every puppet step less its place on step 0 of his home performance, along
// that way, in mm; the extreme of it and its step; and the same on the step of every key of
// pipeline/blender/<man>/actions.json, with that key's pose's `lean` less the home pose's, in degrees.
// It measures and writes; it judges nothing.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../../core/config";
import { bodyFile } from "./clipsteps.tool";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..", "..");

export type LeanMan = "vince" | "donnie";
export const LEAN_MEN: readonly LeanMan[] = ["vince", "donnie"];
export const leanActionsFile = (man: string): string => join(repo, "pipeline", "blender", man, "actions.json");
/** Vince's actions.json writes `lean` in degrees, Donnie's in radians. */
const LEAN_TO_DEG: Record<LeanMan, number> = { vince: 1, donnie: 180 / Math.PI };

interface Performance { id?: string; name?: string; keys?: [number, string][]; beats?: [string, number, number][] }
interface ActionsFile { poses: Record<string, { lean?: number }>; performances: Performance[] }

/** The step each key's pose is reached on. Vince's file writes beats (pose, steps to it, steps held), Donnie's the keys' steps. */
export const leanKeysOf = (p: Performance): { step: number; pose: string }[] => {
  if (p.keys) return p.keys.map(([step, pose]) => ({ step, pose }));
  const out: { step: number; pose: string }[] = [];
  let t = 0;
  for (const [pose, move, hold] of p.beats ?? []) {
    t += move;
    out.push({ step: Math.max(0, t - 1), pose });
    t += hold;
  }
  return out;
};

export interface KeyTravel { step: number; pose: string; leanFromHomeDeg: number; travelMm: number }
/** `travelMm` is the head's travel on every step, in order. */
export interface ClipTravel { steps: number; extremeMm: number; extremeStep: number; keys: KeyTravel[]; travelMm: number[] }
export interface ManTravel {
  man: LeanMan;
  file: string;
  /** The home pose's `lean` as the file names it, degrees; and the head's travel toward the table from the file's rest (no pose at all) to the home pose, mm. */
  homeLeanDeg: number;
  restToHomeMm: number;
  /** His acting hand's hold in the last key of his first bet, less home, along the same way, mm: over 0 when +z is toward the table. */
  betHandMm: number;
  clips: Record<string, ClipTravel>;
}

interface Loaded {
  THREE: typeof import("three");
  /** The head's place along +z in the file's rest, before anything is posed, m. */
  restZ: number;
  built: Awaited<ReturnType<typeof joined>>;
  zOf(name: string): number;
  /** The lean the spine is drawn at now, degrees from the file's bind, positive toward the table. */
  leanNow(): number;
}
/** The joints the builders share a pose's lean over, from the lowest up (pipeline/blender/<man>/actions.py). Donnie's hips carry none. */
const SPINE = ["hips", "spine_1", "spine_2", "chest"] as const;
/**
 * How each builder joins a joint's lean, side tilt and twist, as three.js names the order in the file's frame
 * (x his left, y up, z toward the table): Vince's is lean after side after twist, Donnie's twist after lean
 * after side. Read in that order the turn about x is the joint's share of the lean and nothing else.
 */
const SPINE_ORDER: Record<LeanMan, "XZY" | "YXZ"> = { vince: "XZY", donnie: "YXZ" };
const joined = async (man: LeanMan, body: import("three").Group, animations: import("three").AnimationClip[]) =>
  man === "vince"
    ? (await import("../vince/built/man")).joinVince({ config, body, animations })
    : (await import("../donnie/built/man")).joinDonnie({ config, body, animations });

const load = async (man: LeanMan, file: string): Promise<Loaded> => {
  const THREE = await import("three");
  // The repo's own reader of a .glb in Node (it stands in for the browser's picture decoder, which the film file's textures ask for).
  const g = await (await import("../sal/built/testing")).parseGlb(file);
  const v = new THREE.Vector3();
  const z = (root: import("three").Object3D, name: string): number => {
    const o = root.getObjectByName(name);
    if (!o) throw new Error(`${man}: the body's file holds no node named ${name}`);
    root.updateMatrixWorld(true);
    return o.getWorldPosition(v).z;
  };
  const restZ = z(g.scene, `${man}_head_mount`);
  // The spine's joints as the file binds them, before anything is posed: each one's turn in the file's own frame.
  g.scene.updateMatrixWorld(true);
  const bind = new Map<string, import("three").Quaternion>();
  for (const name of SPINE) {
    const o = g.scene.getObjectByName(name);
    if (o) bind.set(name, o.getWorldQuaternion(new THREE.Quaternion()));
  }
  const built = await joined(man, g.scene, g.animations);
  const order = SPINE_ORDER[man];
  const leanNow = (): number => {
    built.root.updateMatrixWorld(true);
    const frame = built.root.getWorldQuaternion(new THREE.Quaternion()).invert();
    let before = new THREE.Quaternion();
    let sum = 0;
    for (const name of SPINE) {
      const o = built.root.getObjectByName(name);
      const was = bind.get(name);
      if (!o || !was) continue;
      // The joint's turn from its bind, in the body's frame; less the turn of the joint below it: its own share.
      const turned = frame.clone().multiply(o.getWorldQuaternion(new THREE.Quaternion())).multiply(was.clone().invert());
      const own = turned.clone().multiply(before.clone().invert());
      sum += new THREE.Euler().setFromQuaternion(own, order).x;
      before = turned;
    }
    return (sum * 180) / Math.PI;
  };
  return { THREE, restZ, built, zOf: (name) => z(built.root, name), leanNow };
};

/** The performance whose step 0 is the rest the men are drawn in between their actions (the pose `home`). */
export const restClip = (man: LeanMan): string => `${man}.action.idle-at-the-table.1`;

/** One joint in the rest: its place (m) and its turn (a quaternion), in the body's own frame, each rounded to 1e-6. */
export type RestJoint = [x: number, y: number, z: number, qx: number, qy: number, qz: number, qw: number];

/** Every bone, the head's mount and the two holds of a body file on one step of one performance (the rest by default). */
export const restOf = async (man: LeanMan, file: string = bodyFile(man, "rough"), clip: string = restClip(man), step = 0): Promise<Record<string, RestJoint>> => {
  const { THREE, built } = await load(man, file);
  built.pose(clip, step);
  built.root.updateMatrixWorld(true);
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const r = (n: number): number => Math.round(n * 1e6) / 1e6;
  const out: Record<string, RestJoint> = {};
  built.root.traverse((o) => {
    if (!o.name || !((o as import("three").Bone).isBone || /_(head_mount|hold_[LR])$/.test(o.name))) return;
    o.getWorldPosition(p);
    o.getWorldQuaternion(q);
    out[o.name] = [r(p.x), r(p.y), r(p.z), r(q.x), r(q.y), r(q.z), r(q.w)];
  });
  return out;
};

/** The furthest any joint of `now` stands from the same joint of `was`: in place (mm) and in turn (degrees), with the joints' names. */
export const restApart = (was: Record<string, RestJoint>, now: Record<string, RestJoint>): { joints: number; missing: string[]; mm: number; mmAt: string; deg: number; degAt: string } => {
  let mm = 0;
  let mmAt = "";
  let deg = 0;
  let degAt = "";
  const missing: string[] = [];
  for (const [name, a] of Object.entries(was)) {
    const b = now[name];
    if (!b) {
      missing.push(name);
      continue;
    }
    const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1000;
    // The turn between the two, from the chord between the quaternions (q and -q are one turn): exactly 0 where
    // the numbers are the same, which the angle from their dot is not once they are rounded.
    const chord = Math.min(Math.hypot(a[3] - b[3], a[4] - b[4], a[5] - b[5], a[6] - b[6]), Math.hypot(a[3] + b[3], a[4] + b[4], a[5] + b[5], a[6] + b[6]));
    const turn = (4 * Math.asin(Math.min(1, chord / 2)) * 180) / Math.PI;
    if (d > mm) [mm, mmAt] = [d, name];
    if (turn > deg) [deg, degAt] = [turn, name];
  }
  for (const name of Object.keys(now)) if (!was[name]) missing.push(name);
  return { joints: Object.keys(was).length, missing, mm, mmAt, deg, degAt };
};

export interface PoseLean {
  pose: string;
  /** The pose's `lean` in actions.json, in degrees. */
  numberDeg: number;
  /** The lean the spine is drawn at on a step that holds the pose, degrees from upright (the file's bind), positive toward the table; null where no performance holds the pose. */
  drawnDeg: number | null;
  /** The performance and step it was read on. */
  clip: string | null;
  step: number;
}

/** Every pose of a man's actions.json: its number and the lean his body's file draws it at. */
export const drawnLeans = async (man: LeanMan, file: string = bodyFile(man, "rough"), actions: string = leanActionsFile(man)): Promise<PoseLean[]> => {
  const acts = JSON.parse(readFileSync(actions, "utf8")) as ActionsFile;
  const { built, leanNow } = await load(man, file);
  const where = new Map<string, { clip: string; step: number }>();
  for (const p of acts.performances) {
    const name = p.id ?? p.name;
    if (!name || !built.clips.has(name)) continue;
    for (const key of leanKeysOf(p)) if (!where.has(key.pose) && key.step < built.clips.get(name)!.steps) where.set(key.pose, { clip: name, step: key.step });
  }
  const r = (n: number): number => Math.round(n * 1e4) / 1e4;
  return Object.entries(acts.poses).map(([pose, spec]) => {
    const at = where.get(pose);
    if (at) built.pose(at.clip, at.step);
    return { pose, numberDeg: r((spec.lean ?? 0) * LEAN_TO_DEG[man]), drawnDeg: at ? r(leanNow()) : null, clip: at?.clip ?? null, step: at?.step ?? 0 };
  });
};

/** Reads one man's body file. Loads three.js and the man's scene: only called by the tool and its test. */
export const headTravel = async (man: LeanMan, file: string = bodyFile(man, "rough"), actions: string = leanActionsFile(man)): Promise<ManTravel> => {
  const acts = JSON.parse(readFileSync(actions, "utf8")) as ActionsFile;
  const { restZ, built, zOf: zNow } = await load(man, file);
  const zOf = (_root: unknown, name: string): number => zNow(name);
  const home = restClip(man);
  built.pose(home, 0);
  const homeZ = zOf(built.root, `${man}_head_mount`);
  const homeHandZ = zOf(built.root, `${man}_hold_R`);
  const toDeg = LEAN_TO_DEG[man];
  const leanOf = (pose: string): number => (acts.poses[pose]?.lean ?? 0) * toDeg;
  const homeLeanDeg = leanOf("home");
  const mm = (n: number): number => Math.round(n * 1e4) / 10;
  const clips: Record<string, ClipTravel> = {};
  let betHandMm = 0;
  for (const p of acts.performances) {
    const name = p.id ?? p.name;
    if (!name) continue;
    const clip = built.clips.get(name);
    if (!clip) throw new Error(`${man}: actions.json names ${name} and the body's file holds no such performance`);
    const travel: number[] = [];
    for (let step = 0; step < clip.steps; step++) {
      built.pose(name, step);
      travel.push(mm(zOf(built.root, `${man}_head_mount`) - homeZ));
    }
    let extremeStep = 0;
    travel.forEach((t, i) => {
      if (Math.abs(t) > Math.abs(travel[extremeStep]!)) extremeStep = i;
    });
    const keys = leanKeysOf(p).map((key) => ({ step: key.step, pose: key.pose, leanFromHomeDeg: Math.round((leanOf(key.pose) - homeLeanDeg) * 100) / 100, travelMm: travel[Math.min(key.step, clip.steps - 1)]! }));
    clips[name] = { steps: clip.steps, extremeMm: travel[extremeStep]!, extremeStep, keys, travelMm: travel };
    if (name === `${man}.action.push-a-bet.1`) {
      const pushed = keys.filter((key) => key.pose !== "home").pop();
      built.pose(name, pushed ? pushed.step : 0);
      betHandMm = mm(zOf(built.root, `${man}_hold_R`) - homeHandZ);
    }
  }
  return { man, file, homeLeanDeg: Math.round(homeLeanDeg * 100) / 100, restToHomeMm: mm(homeZ - restZ), betHandMm, clips };
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const arg = (name: string, d: string): string => {
    const i = process.argv.indexOf(`--${name}`);
    return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : d;
  };
  const tier = arg("tier", "rough") as "rough" | "film";
  const out = arg("out", "");
  const rest = arg("rest", "");
  if (rest) {
    const all: Record<string, Record<string, Record<string, RestJoint>>> = {};
    for (const man of LEAN_MEN) {
      all[man] = {};
      for (const t of ["rough", "film"] as const) all[man]![t] = await restOf(man, bodyFile(man, t));
      console.log(`${man}: the rest of ${Object.keys(all[man]!.rough!).length} joints (rough) and ${Object.keys(all[man]!.film!).length} (film) read`);
    }
    writeFileSync(rest, `${JSON.stringify({ about: "Every bone, the head's mount and the two holds of Vince's and Donnie's body files on step 0 of their rest: place (m) and turn (quaternion) in the body's own frame. Made by src/scenes/men/headtravel.tool.ts --rest; nothing here is a judgement.", men: all })}\n`);
    process.exit(0);
  }
  const all: Record<string, ManTravel> = {};
  const poses: Record<string, PoseLean[]> = {};
  for (const man of LEAN_MEN) {
    const t = await headTravel(man, bodyFile(man, tier));
    all[man] = t;
    const leans = await drawnLeans(man, bodyFile(man, tier));
    poses[man] = leans;
    const homeLean = leans.find((l) => l.pose === "home")!;
    console.log(`${man} (${tier}): the lean each pose is drawn at, degrees toward the table (number in the pose file; drawn; drawn from the rest; number from home's):`);
    for (const l of leans) console.log(`  ${l.pose}: ${l.numberDeg}; ${l.drawnDeg ?? "in no performance"}; ${l.drawnDeg === null ? "-" : Math.round((l.drawnDeg - homeLean.drawnDeg!) * 1e3) / 1e3}; ${Math.round((l.numberDeg - homeLean.numberDeg) * 1e3) / 1e3}`);
    console.log(`${man} (${tier}): home lean ${t.homeLeanDeg} deg as named; the head from the file's rest to home ${t.restToHomeMm} mm toward the table; the hand in a bet ${t.betHandMm} mm`);
    for (const [name, c] of Object.entries(t.clips)) console.log(`  ${name}: extreme ${c.extremeMm} mm at step ${c.extremeStep} of ${c.steps}; keys ${c.keys.map((key) => `${key.pose}@${key.step} lean ${key.leanFromHomeDeg} -> ${key.travelMm}`).join(", ")}`);
  }
  if (out) writeFileSync(out, `${JSON.stringify({ about: "The head's travel toward the table in every performance of Vince's and Donnie's body files, mm from the home pose. Made by src/scenes/men/headtravel.tool.ts; nothing here is a judgement.", tier, men: all, poses }, null, 1)}\n`);
}
