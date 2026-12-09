// PROBE (B4864 (3)): what makes the far sleeve's jump on the hold's strip. Not a rule; removed after the read.
import * as THREE from "three";
import { it } from "vitest";
import { writeFileSync } from "node:fs";
import { basename } from "node:path";
import type { World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { seatThree } from "../src/scenes/men/nightwrists.tool";

const SEED = 1987, SINCE = 19695, OFFS = [0, 4, 8, 12, 16, 20];
const EYE = [-0.00017447177352575166, 1.199265091908991, 0.9001309323302822], AIM = [-0.839178, 1.106493, 0.009041], FOV = 40, W = 480, H = 540;
const BOX = { x0: 296, x1: 360, y0: 264, y1: 280 };
const BONES = ["chest", "shoulder_L", "upper_arm_L", "forearm_L", "hand_L", "shoulder_R", "upper_arm_R", "forearm_R", "hand_R", "head"];

it("the far sleeve by its bones", async () => {
  const out: string[] = [];
  const read = await readTheList();
  const seated = await seatThree("film", true);
  const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const cam = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 50);
  cam.position.set(EYE[0]!, EYE[1]!, EYE[2]!); cam.lookAt(AIM[0]!, AIM[1]!, AIM[2]!); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  const eye = new THREE.Vector3(EYE[0]!, EYE[1]!, EYE[2]!);
  const px = (v: THREE.Vector3): [number, number, number] => { const d = v.distanceTo(eye); const n = v.clone().project(cam); return [(n.x + 1) / 2 * W, (1 - n.y) / 2 * H, d]; };
  const vince = seated.men.Vince;
  const bones: Record<string, THREE.Object3D> = {};
  const meshes: THREE.SkinnedMesh[] = [];
  vince.root.traverse((o) => { if ((o as THREE.Bone).isBone && BONES.includes(o.name)) bones[o.name] ??= o; if ((o as THREE.SkinnedMesh).isSkinnedMesh) meshes.push(o as THREE.SkinnedMesh); });
  out.push(`tree ${basename(process.cwd())}; list ${String(read.said)}; seed ${SEED}; Vince film; camera of the strip (eye, aim, fov ${FOV}, ${W} by ${H}); meshes ${meshes.map((m) => `${m.name} ${m.geometry.attributes.position!.count}`).join(", ")}`);
  const bonePx: Record<number, Record<string, [number, number, number]>> = {};
  const boneAt: Record<number, Record<string, THREE.Vector3>> = {};
  const vertPx: Record<number, Float32Array[]> = {};
  const p = new THREE.Vector3();
  const last = SINCE + OFFS[OFFS.length - 1]!;
  while (world.tick < last && !world.game.over) {
    night.engine.step(1);
    const tick = world.tick;
    let shown: { now?: { name?: string; step?: number } } = {};
    for (const m of ["Sal", "Vince", "Donnie"] as const) { const s = seated.men[m].drawAt(world, tick); if (m === "Vince") shown = s; }
    const off = tick - SINCE;
    if (!OFFS.includes(off)) continue;
    vince.root.updateMatrixWorld(true);
    bonePx[off] = {}; boneAt[off] = {};
    for (const b of BONES) { bones[b]!.getWorldPosition(p); bonePx[off]![b] = px(p); boneAt[off]![b] = p.clone(); }
    vertPx[off] = meshes.map((mesh) => {
      mesh.skeleton.update();
      const n = mesh.geometry.attributes.position!.count; const a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { mesh.getVertexPosition(i, p); p.applyMatrix4(mesh.matrixWorld); const q = px(p); a[i * 3] = q[0]; a[i * 3 + 1] = q[1]; a[i * 3 + 2] = q[2]; }
      return a;
    });
    const s = world.men.Vince;
    out.push(`tick ${tick} (+${off}): action ${s.action} since ${s.actionSince}; drawn ${shown.now?.name ?? "?"} step ${shown.now?.step ?? "?"}`);
  }
  const f = (v: number) => (v >= 0 ? "+" : "") + v.toFixed(2);
  out.push(`\nBONES in the tile, px (x, y) and metres from the eye at +4; then each later tile's move from +4 in px (dx, dy; +y is down) and in mm in the room`);
  for (const b of BONES) {
    const a = bonePx[4]![b]!;
    out.push(` ${b.padEnd(12)} at +4 (${a[0].toFixed(1)}, ${a[1].toFixed(1)}) ${a[2].toFixed(3)} m | ` + [8, 12, 16, 20].map((o) => { const q = bonePx[o]![b]!; return `+${o}: ${f(q[0] - a[0])}, ${f(q[1] - a[1])} px, ${(boneAt[o]![b]!.distanceTo(boneAt[4]![b]!) * 1000).toFixed(2)} mm`; }).join(" | "));
  }
  // the verts: strongest bone, second bone, and their move between +4 and the tile of the chest's greatest move
  const chestDy = [8, 12, 16, 20].map((o) => Math.abs(bonePx[o]!.chest![1] - bonePx[4]!.chest![1]));
  const far = [8, 12, 16, 20][chestDy.indexOf(Math.max(...chestDy))]!;
  out.push(`\nthe chest's greatest move from +4 is at +${far} (${Math.max(...chestDy).toFixed(2)} px); verts' moves below are from +4 to +${far}`);
  type G = { n: number; dy: number[]; dx: number[]; d: number[]; y: number[]; x: number[] };
  const inBox: Record<string, G> = {}, arms: Record<string, G> = {};
  const add = (g: Record<string, G>, k: string, dx: number, dy: number, d: number, x: number, y: number) => { const e = (g[k] ??= { n: 0, dy: [], dx: [], d: [], y: [], x: [] }); e.n++; e.dy.push(dy); e.dx.push(dx); e.d.push(d); e.x.push(x); e.y.push(y); };
  const rowsBox: string[] = [];
  meshes.forEach((mesh, mi) => {
    const si = mesh.geometry.attributes.skinIndex!, sw = mesh.geometry.attributes.skinWeight!;
    const a = vertPx[4]![mi]!, b = vertPx[far]![mi]!;
    for (let i = 0; i < si.count; i++) {
      const ws = [0, 1, 2, 3].map((k) => ({ b: mesh.skeleton.bones[si.getComponent(i, k)]!.name, w: sw.getComponent(i, k) })).filter((e) => e.w > 0.02).sort((u, v) => v.w - u.w);
      const key = ws.length > 1 ? `${ws[0]!.b} ${ws[0]!.w.toFixed(1)} + ${ws[1]!.b}` : `${ws[0]!.b} 1.0`;
      const x = a[i * 3]!, y = a[i * 3 + 1]!, d = a[i * 3 + 2]!, dx = b[i * 3]! - x, dy = b[i * 3 + 1]! - y;
      if (x >= BOX.x0 && x <= BOX.x1 && y >= BOX.y0 && y <= BOX.y1) add(inBox, `${mesh.name} | ${key}`, dx, dy, d, x, y);
      if (mesh.name === "vince_jacket" && /arm|shoulder|hand/.test(ws[0]!.b)) add(arms, `${ws[0]!.b}${ws.length > 1 ? ` + ${ws[1]!.b}` : ""}`, dx, dy, d, x, y);
    }
  });
  const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / Math.max(1, v.length);
  const line = (k: string, e: G) => ` ${k.padEnd(52)} verts ${String(e.n).padStart(5)}; dy mean ${f(mean(e.dy))} (${f(Math.min(...e.dy))} to ${f(Math.max(...e.dy))}) px; dx mean ${f(mean(e.dx))}; from the eye ${Math.min(...e.d).toFixed(2)} to ${Math.max(...e.d).toFixed(2)} m; x ${Math.min(...e.x).toFixed(0)} to ${Math.max(...e.x).toFixed(0)}, y ${Math.min(...e.y).toFixed(0)} to ${Math.max(...e.y).toFixed(0)}`;
  out.push(`\nVERTS IN THE BOX x ${BOX.x0}-${BOX.x1}, y ${BOX.y0}-${BOX.y1} at +4 (hidden ones too: nothing here knows what covers what), by mesh and bones (strongest, its weight, second):`);
  for (const [k, e] of Object.entries(inBox).sort((u, v) => v[1].n - u[1].n).slice(0, 40)) out.push(line(k, e));
  out.push(`\nTHE JACKET'S ARM VERTS, whole picture, by bones:`);
  for (const [k, e] of Object.entries(arms).sort((u, v) => v[1].n - u[1].n).slice(0, 40)) out.push(line(k, e));
  void rowsBox;
  seated.leave();
  writeFileSync(`/tmp/gen/wr/sleeve/print.${basename(process.cwd())}.txt`, out.join("\n") + "\n");
}, 900_000);
