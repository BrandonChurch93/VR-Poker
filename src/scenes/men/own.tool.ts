// MAKES built/own.json FOR VINCE AND DONNIE (own.ts): where his toothpick, his chain and the front of his jacket
// are on every step of every performance of his body's file.
//
//   npx tsx src/scenes/men/own.tool.ts            writes src/scenes/vince/built/own.json and donnie's
//   npx tsx src/scenes/men/own.tool.ts --check    holds the two files against what it makes; exit 1 where one differs
//
// The fixed points are read off the film tier's shapes at the home pose and kept with the bone they ride:
//   toothpick  the middle of the toothpick's shape, on his head's bone
//   chain      the lowest corner of the chain's shape (where it hangs), on his chest's bone
//   jacket     of the jacket's corners that the chest's bone carries by more than half, the one furthest toward
//              the table's middle in the upper half of them (the front edge at his chest), on his chest's bone
// The rough tier has the same bones and the same performances; its body is posed for the table.
import { readFileSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { seatThree } from "./nightwrists.tool";
import type { OwnName, OwnTable } from "./own";
import { repoPath } from "../sal/built/testing";
import { readTheList } from "../../sound/testing/listread";

type Man = "Vince" | "Donnie";
const WANT: Record<Man, { name: OwnName; shape: RegExp; bone: string; pick: "middle" | "lowest" | "front" }[]> = {
  Vince: [
    { name: "toothpick", shape: /^toothpick$/, bone: "head", pick: "middle" },
    { name: "jacket", shape: /^vince_jacket$/, bone: "chest", pick: "front" },
  ],
  Donnie: [
    { name: "chain", shape: /^donnie_chain$/, bone: "chest", pick: "lowest" },
    { name: "jacket", shape: /^donnie_jacket_body$/, bone: "chest", pick: "front" },
  ],
};
const FILES: Record<Man, string> = { Vince: repoPath("src", "scenes", "vince", "built", "own.json"), Donnie: repoPath("src", "scenes", "donnie", "built", "own.json") };

const boneOf = (root: THREE.Object3D, name: string): THREE.Object3D => {
  let found: THREE.Object3D | null = null;
  root.traverse((o) => { if (!found && (o as THREE.Bone).isBone && o.name === name) found = o; });
  if (!found) throw new Error(`no bone ${name}`);
  return found;
};

/** A shape's corners in the room at the pose it stands in; `carried` is the share the bone carries of each (1 for a shape that is not skinned). */
const cornersOf = (mesh: THREE.Mesh, bone: string): { at: THREE.Vector3; carried: number }[] => {
  const pos = mesh.geometry.attributes.position!;
  const skinned = (mesh as THREE.SkinnedMesh).isSkinnedMesh === true ? (mesh as THREE.SkinnedMesh) : null;
  const out: { at: THREE.Vector3; carried: number }[] = [];
  for (let i = 0; i < pos.count; i += 1) {
    const v = new THREE.Vector3().fromBufferAttribute(pos, i);
    let carried = 1;
    if (skinned) {
      skinned.applyBoneTransform(i, v);
      carried = 0;
      const idx = skinned.geometry.attributes.skinIndex!, w = skinned.geometry.attributes.skinWeight!;
      for (let j = 0; j < 4; j += 1) if (skinned.skeleton.bones[idx.getComponent(i, j)]?.name === bone) carried += w.getComponent(i, j);
    }
    out.push({ at: v.applyMatrix4(mesh.matrixWorld), carried });
  }
  return out;
};

const fixedOf = (root: THREE.Object3D, want: (typeof WANT)[Man][number]): { bone: string; at: [number, number, number]; from: string } => {
  let mesh: THREE.Mesh | null = null;
  root.traverse((o) => { if (!mesh && (o as THREE.Mesh).isMesh && want.shape.test(o.name)) mesh = o as THREE.Mesh; });
  if (!mesh) throw new Error(`no shape ${want.shape}`);
  const corners = cornersOf(mesh, want.bone);
  let at: THREE.Vector3;
  if (want.pick === "middle") at = new THREE.Box3().setFromPoints(corners.map((c) => c.at)).getCenter(new THREE.Vector3());
  else if (want.pick === "lowest") at = corners.reduce((a, b) => (b.at.y < a.at.y ? b : a)).at.clone();
  else {
    const mine = corners.filter((c) => c.carried > 0.5);
    if (mine.length < 10) throw new Error(`${want.shape}: ${mine.length} corners on ${want.bone}`);
    const ys = mine.map((c) => c.at.y).sort((a, b) => a - b);
    const mid = ys[Math.floor(ys.length / 2)]!;
    // Toward the table's middle (x 0, z 0), level.
    at = mine.filter((c) => c.at.y >= mid).reduce((a, b) => (Math.hypot(b.at.x, b.at.z) < Math.hypot(a.at.x, a.at.z) ? b : a)).at.clone();
  }
  const bone = boneOf(root, want.bone);
  const local = bone.worldToLocal(at.clone());
  return { bone: want.bone, at: [Number(local.x.toFixed(5)), Number(local.y.toFixed(5)), Number(local.z.toFixed(5))], from: `${(mesh as THREE.Mesh).name}, ${want.pick}` };
};

const make = async (): Promise<Record<Man, string>> => {
  await readTheList();
  const film = await seatThree("film", false), rough = await seatThree("rough", false);
  const out = {} as Record<Man, string>;
  try {
    for (const man of ["Vince", "Donnie"] as const) {
      const f = film.men[man] as unknown as { root: THREE.Object3D; pose(name: string, step: number): void };
      f.pose("", 0);
      f.root.updateMatrixWorld(true);
      const fixed: OwnTable["fixed"] = {};
      for (const want of WANT[man]) fixed[want.name] = fixedOf(f.root, want);
      const r = rough.men[man] as unknown as { root: THREE.Object3D; pose(name: string, step: number): void; clips: ReadonlyMap<string, { steps: number }> };
      const points = WANT[man].map((w) => w.name);
      const bones = points.map((p) => boneOf(r.root, fixed[p]!.bone));
      const at = points.map((p) => new THREE.Vector3(...fixed[p]!.at));
      const row = (): number[] => {
        r.root.updateMatrixWorld(true);
        const nums: number[] = [];
        points.forEach((_, i) => {
          const v = bones[i]!.localToWorld(at[i]!.clone());
          nums.push(Math.round(v.x * 10000) / 10, Math.round(v.y * 10000) / 10, Math.round(v.z * 10000) / 10);
        });
        return nums;
      };
      r.pose("", 0);
      const home = row();
      const clips: Record<string, number[][]> = {};
      for (const name of [...r.clips.keys()].sort()) {
        const steps = (r.clips.get(name) as { steps: number }).steps;
        if (!(steps > 0)) throw new Error(`${name}: no count of steps`);
        clips[name] = [];
        for (let s = 0; s < steps; s += 1) {
          r.pose(name, s);
          clips[name]!.push(row());
        }
      }
      r.pose("", 0);
      const head = `{\n  "//": "Made by src/scenes/men/own.tool.ts; not typed by hand. ${man}'s own things on every step of every performance: x y z of each of points, millimetres of the room (src/scenes/men/own.ts).",\n  "points": ${JSON.stringify(points)},\n  "fixed": ${JSON.stringify(fixed)},\n  "home": ${JSON.stringify(home)},\n  "clips": {\n`;
      out[man] = head + Object.entries(clips).map(([name, rows]) => `    ${JSON.stringify(name)}: ${JSON.stringify(rows)}`).join(",\n") + "\n  }\n}\n";
    }
  } finally {
    film.leave();
    rough.leave();
  }
  return out;
};

const main = async (): Promise<void> => {
  const made = await make();
  const check = process.argv.includes("--check");
  let differs = 0;
  for (const man of ["Vince", "Donnie"] as const) {
    if (check) {
      let now = "";
      try { now = readFileSync(FILES[man], "utf8"); } catch { now = ""; }
      const same = now === made[man];
      if (!same) differs += 1;
      console.log(`${man}: ${FILES[man]} ${same ? "is what the tool makes" : "DIFFERS from what the tool makes"}`);
    } else {
      writeFileSync(FILES[man], made[man]);
      const t = JSON.parse(made[man]) as OwnTable;
      console.log(`${man}: wrote ${FILES[man]}, ${made[man].length} bytes, ${Object.keys(t.clips).length} performances, points ${t.points.join(", ")}; fixed ${JSON.stringify(t.fixed)}; home ${JSON.stringify(t.home)}`);
    }
  }
  if (differs > 0) process.exit(1);
};
void main();
