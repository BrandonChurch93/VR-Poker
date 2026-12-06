// `npx tsx pipeline/look/bench/men_pace/clear.ts [--tier rough|film] [--out FILE] [--every N]`: what a built
// man's body stands clear of, or passes through, at his farthest back frame and at his farthest forward frame
// (the lead's ruling B614 (4), Dec 5, 2026: "Measure at each man's farthest back frame the back and shoulders
// against his chair's back and the head against whatever stands behind it ... The same at the farthest forward
// frame: chest and arms against the rail and the table's things").
//
// The man's body file is posed (src/scenes/<man>/built/man.ts) and seated as the game seats him. Every vertex
// of his body is carried to the room by its bones. The frames: over every step of every performance of his
// file, the one with the head's mount farthest back and the one with it farthest toward the table.
// What stands around him is read from the built table and room (public/models/table/table.<tier>.glb,
// public/models/room/room.<tier>.glb): triangles, in the room's own metres. A vertex is measured three ways:
//   swept    the straight way from its place in the rest to its place in the frame crosses a surface: the
//            vertex is THROUGH it; how deep is the way left after the crossing, mm.
//   gap      for the back frame, the way from the vertex straight back to the first surface, mm; for the
//            forward frame, the way from the vertex straight down to the first surface, mm.
//   under    for the forward frame: the vertex lies below the first surface met looking straight down from
//            1 m above it (the thing's top at that place), by that many mm. A hand in a lap under the table
//            reads as under; the bone named beside the number says what it is.
//   inside   for the forward frame: an odd count of surfaces straight below the vertex (it is in a solid).
//            The table's meshes are open surfaces (the rail, the felt, the body are separate), so this count
//            is a hint and no more: a hand below the rail's top reads as inside.
// The table's loose things (the glass, the piles, the cards) are not in those files and are NOT measured here.
// It measures and writes; it judges nothing.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { parseGlb } from "../../../../src/scenes/sal/built/testing";
import { config } from "../../../../src/core/config";
import { bodyFile } from "../../../../src/scenes/men/clipsteps.tool";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..", "..", "..");
type Man = "vince" | "donnie";
const MEN: readonly Man[] = ["vince", "donnie"];

/** The triangles of the named top nodes of a .glb, in the file's own space. No picture of the file is read. */
const trianglesOf = (file: string): Map<string, Float32Array> => {
  const b = readFileSync(file);
  const jsonLength = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + jsonLength).toString("utf8")) as {
    scenes: { nodes: number[] }[];
    nodes: { name?: string; mesh?: number; children?: number[]; matrix?: number[]; translation?: number[]; rotation?: number[]; scale?: number[] }[];
    meshes: { primitives: { attributes: { POSITION: number }; indices?: number; mode?: number }[] }[];
    accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }[];
    bufferViews: { byteOffset?: number; byteLength: number; byteStride?: number }[];
  };
  const bin = b.subarray(20 + jsonLength + 8);
  const read = (index: number): { get(i: number, k: number): number; count: number } => {
    const a = j.accessors[index]!;
    const view = j.bufferViews[a.bufferView]!;
    const size = a.type === "VEC3" ? 3 : 1;
    const bytes = a.componentType === 5126 || a.componentType === 5125 ? 4 : a.componentType === 5123 ? 2 : 1;
    const stride = view.byteStride ?? size * bytes;
    const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const get = (i: number, k: number): number => {
      const at = start + i * stride + k * bytes;
      return a.componentType === 5126 ? bin.readFloatLE(at) : a.componentType === 5125 ? bin.readUInt32LE(at) : a.componentType === 5123 ? bin.readUInt16LE(at) : bin.readUInt8(at);
    };
    return { get, count: a.count };
  };
  const out = new Map<string, number[]>();
  const v = new THREE.Vector3();
  const walk = (index: number, parent: THREE.Matrix4, top: string | null): void => {
    const n = j.nodes[index]!;
    const m = new THREE.Matrix4();
    if (n.matrix) m.fromArray(n.matrix);
    else m.compose(new THREE.Vector3(...((n.translation ?? [0, 0, 0]) as [number, number, number])), new THREE.Quaternion(...((n.rotation ?? [0, 0, 0, 1]) as [number, number, number, number])), new THREE.Vector3(...((n.scale ?? [1, 1, 1]) as [number, number, number])));
    const world = parent.clone().multiply(m);
    const name = top ?? n.name ?? `node ${index}`;
    if (n.mesh !== undefined) {
      const list = out.get(name) ?? [];
      out.set(name, list);
      for (const p of j.meshes[n.mesh]!.primitives) {
        if (p.mode !== undefined && p.mode !== 4) continue;
        const pos = read(p.attributes.POSITION);
        const idx = p.indices !== undefined ? read(p.indices) : null;
        const count = idx ? idx.count : pos.count;
        for (let i = 0; i < count; i++) {
          const k = idx ? idx.get(i, 0) : i;
          v.set(pos.get(k, 0), pos.get(k, 1), pos.get(k, 2)).applyMatrix4(world);
          list.push(v.x, v.y, v.z);
        }
      }
    }
    for (const c of n.children ?? []) walk(c, world, name);
  };
  for (const r of j.scenes[0]!.nodes) walk(r, new THREE.Matrix4(), null);
  return new Map([...out].map(([k, list]) => [k, new Float32Array(list)]));
};

const solid = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
/** A mesh to cast at, of the triangles that have a corner within `within` m (level) of `near`. */
const meshOf = (name: string, tris: Float32Array, near: THREE.Vector3, within: number): THREE.Mesh | null => {
  const keep: number[] = [];
  for (let i = 0; i + 8 < tris.length; i += 9) {
    let close = false;
    for (let k = 0; k < 9; k += 3) if (Math.hypot(tris[i + k]! - near.x, tris[i + k + 2]! - near.z) <= within) close = true;
    if (close) for (let k = 0; k < 9; k++) keep.push(tris[i + k]!);
  }
  if (keep.length === 0) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(keep), 3));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, solid);
  m.name = name;
  m.updateMatrixWorld(true);
  return m;
};
const boxMesh = (name: string, at: [number, number, number], size: [number, number, number]): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), solid);
  m.position.set(...at);
  m.name = name;
  m.updateMatrixWorld(true);
  return m;
};

const BACK_BONES = /^(hips|spine_\d|chest|shoulder_[LR]|upper_arm_[LR]|neck)$/;
const HEAD_BONES = /^(head|neck)$/;
const FRONT_BONES = /^(spine_\d|chest|shoulder_[LR]|upper_arm_[LR]|forearm_[LR]|hand_[LR]|(index|middle|ring|little|pinky|thumb)_\d_[LR])$/;

interface Vert { mesh: THREE.Mesh; index: number; bone: string }
interface Worst { count: number; deepestMm: number; at: string }
interface Measured {
  frame: { clip: string; step: number; headMm: number };
  against: Record<string, { verts: number; through: Worst; inside?: Worst; under?: Worst; leastGapMm: number | null; leastGapAt: string; restLeastGapMm: number | null; restLeastGapAt: string }>;
}

const measure = async (man: Man, tier: "rough" | "film", every: number, pick: { back?: string; forward?: string }) => {
  const g = await parseGlb(bodyFile(man, tier));
  const built =
    man === "vince"
      ? await (async () => { const m = await import("../../../../src/scenes/vince/built/man"); const x = m.joinVince({ config, body: g.scene, animations: g.animations }); m.seatVince(x, config); return x; })()
      : await (async () => { const m = await import("../../../../src/scenes/donnie/built/man"); const x = m.joinDonnie({ config, body: g.scene, animations: g.animations }); m.seatDonnie(x, config); return x; })();
  const root = built.root;
  root.updateMatrixWorld(true);
  const mount = root.getObjectByName(`${man}_head_mount`)!;
  const seat = root.getWorldPosition(new THREE.Vector3());
  const forward = root.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
  const back = forward.clone().negate();
  const down = new THREE.Vector3(0, -1, 0);
  const home = `${man}.action.idle-at-the-table.1`;

  // The body's vertices and the bone that carries each most.
  const verts: Vert[] = [];
  const meshes: string[] = [];
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!(m as THREE.Mesh).isMesh) return;
    const pos = m.geometry.getAttribute("position");
    meshes.push(`${m.name} (${pos.count}${m.isSkinnedMesh ? ", skinned" : ""}${m.visible ? "" : ", not drawn"})`);
    if (m.isSkinnedMesh) {
      const si = m.geometry.getAttribute("skinIndex");
      const sw = m.geometry.getAttribute("skinWeight");
      for (let i = 0; i < pos.count; i += every) {
        let best = 0;
        for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k;
        verts.push({ mesh: m, index: i, bone: m.skeleton.bones[si.getComponent(i, best)]!.name });
      }
    } else {
      let carrier: THREE.Object3D | null = m;
      while (carrier && !(carrier as THREE.Bone).isBone && !/_head_mount$/.test(carrier.name)) carrier = carrier.parent;
      const bone = carrier ? (/_head_mount$/.test(carrier.name) ? "head" : carrier.name) : "none";
      for (let i = 0; i < pos.count; i += every) verts.push({ mesh: m, index: i, bone });
    }
  });
  const place = (out: Float32Array): void => {
    root.updateMatrixWorld(true);
    const seen = new Set<THREE.Skeleton>();
    const p = new THREE.Vector3();
    verts.forEach((vt, n) => {
      const m = vt.mesh as THREE.SkinnedMesh;
      if (m.isSkinnedMesh) {
        if (!seen.has(m.skeleton)) { m.skeleton.update(); seen.add(m.skeleton); }
        m.getVertexPosition(vt.index, p);
      } else p.fromBufferAttribute(m.geometry.getAttribute("position"), vt.index);
      p.applyMatrix4(m.matrixWorld);
      out[n * 3] = p.x; out[n * 3 + 1] = p.y; out[n * 3 + 2] = p.z;
    });
  };
  const headAt = (): number => mount.getWorldPosition(new THREE.Vector3()).sub(seat).dot(forward);

  built.pose(home, 0);
  root.updateMatrixWorld(true);
  const homeHead = headAt();
  const rest = new Float32Array(verts.length * 3);
  place(rest);

  // The farthest frames, over every step of every performance of the file.
  let far = { back: { clip: home, step: 0, mm: 0 }, forward: { clip: home, step: 0, mm: 0 } };
  for (const [name, clip] of built.clips) {
    for (let step = 0; step < clip.steps; step++) {
      built.pose(name, step);
      root.updateMatrixWorld(true);
      const mm = (headAt() - homeHead) * 1000;
      if (mm < far.back.mm) far.back = { clip: name, step, mm };
      if (mm > far.forward.mm) far.forward = { clip: name, step, mm };
    }
  }
  for (const side of ["back", "forward"] as const) {
    const named = pick[side];
    if (!named) continue;
    const [clip, step] = named.split(":");
    built.pose(clip!, Number(step));
    root.updateMatrixWorld(true);
    far[side] = { clip: clip!, step: Number(step), mm: (headAt() - homeHead) * 1000 };
  }

  // What stands around him.
  const table = trianglesOf(join(repo, "public", "models", "table", `table.${tier}.glb`));
  const room = trianglesOf(join(repo, "public", "models", "room", `room.${tier}.glb`));
  const around = (names: [Map<string, Float32Array>, string][], within: number): THREE.Mesh[] => names.map(([from, n]) => (from.has(n) ? meshOf(n, from.get(n)!, seat, within) : null)).filter((m): m is THREE.Mesh => m !== null);
  const behind = around([[table, "table.chairs"], [room, "room.walls"], [room, "room.kegs"], [room, "room.crates"], [room, "room.shelf"], [room, "room.door"]], 1.2);
  const before = around([[table, "table.rail"], [table, "table.felt"], [table, "table.table"], [table, "table.chairs"]], 1.2);

  const ray = new THREE.Raycaster();
  const a = new THREE.Vector3();
  const c = new THREE.Vector3();
  const d = new THREE.Vector3();
  const up1 = new THREE.Vector3();
  const run = (frame: { clip: string; step: number; mm: number }, groups: Record<string, RegExp>, things: THREE.Mesh[], way: THREE.Vector3, parity: boolean): Measured => {
    built.pose(frame.clip, frame.step);
    const posed = new Float32Array(verts.length * 3);
    place(posed);
    const against: Measured["against"] = {};
    for (const [group, bones] of Object.entries(groups)) {
      for (const thing of things) {
        const through: Worst = { count: 0, deepestMm: 0, at: "" };
        const inside: Worst = { count: 0, deepestMm: 0, at: "" };
        const under: Worst = { count: 0, deepestMm: 0, at: "" };
        let least: number | null = null, leastAt = "", restLeast: number | null = null, restLeastAt = "", n = 0;
        verts.forEach((vt, i) => {
          if (!bones.test(vt.bone)) return;
          n += 1;
          a.set(rest[i * 3]!, rest[i * 3 + 1]!, rest[i * 3 + 2]!);
          c.set(posed[i * 3]!, posed[i * 3 + 1]!, posed[i * 3 + 2]!);
          const length = a.distanceTo(c);
          let isThrough = false;
          if (length > 1e-6) {
            ray.set(a, d.copy(c).sub(a).divideScalar(length));
            ray.near = 0; ray.far = length;
            const hits = ray.intersectObject(thing, false);
            if (hits.length > 0) {
              isThrough = true;
              through.count += 1;
              const deep = (length - hits[0]!.distance) * 1000;
              if (deep > through.deepestMm) { through.deepestMm = deep; through.at = vt.bone; }
            }
          }
          ray.near = 0; ray.far = 1.5;
          ray.set(c, way);
          const hits = ray.intersectObject(thing, false);
          if (parity && hits.length % 2 === 1) {
            inside.count += 1;
            if (hits[0]!.distance * 1000 > inside.deepestMm) { inside.deepestMm = hits[0]!.distance * 1000; inside.at = vt.bone; }
          } else if (!isThrough && hits.length > 0 && (least === null || hits[0]!.distance * 1000 < least)) { least = hits[0]!.distance * 1000; leastAt = vt.bone; }
          if (parity) {
            // under: the first surface met looking straight down from 1 m above the vertex is the thing's top
            // there; a vertex below that top is under it by the difference. This does not use the way from the
            // rest (a hand that goes up and over the rail has a straight way through it and is still above it).
            ray.near = 0; ray.far = 1.4;
            ray.set(up1.set(c.x, c.y + 1, c.z), way);
            const top = ray.intersectObject(thing, false);
            if (top.length > 0 && top[0]!.point.y - c.y > 1e-5) {
              under.count += 1;
              const deep = (top[0]!.point.y - c.y) * 1000;
              if (deep > under.deepestMm) { under.deepestMm = deep; under.at = vt.bone; }
            }
            ray.near = 0; ray.far = 1.5;
          }
          ray.set(a, way);
          const atRest = ray.intersectObject(thing, false);
          if (atRest.length > 0 && !(parity && atRest.length % 2 === 1) && (restLeast === null || atRest[0]!.distance * 1000 < restLeast)) { restLeast = atRest[0]!.distance * 1000; restLeastAt = vt.bone; }
        });
        against[`${group} | ${thing.name}`] = { verts: n, through, ...(parity ? { inside, under } : {}), leastGapMm: least, leastGapAt: leastAt, restLeastGapMm: restLeast, restLeastGapAt: restLeastAt };
      }
    }
    return { frame: { clip: frame.clip, step: frame.step, headMm: Math.round(frame.mm * 10) / 10 }, against };
  };
  const backMeasured = run(far.back, { "back and shoulders": BACK_BONES, head: HEAD_BONES }, behind, back, false);
  const forwardMeasured = run(far.forward, { "chest and arms": FRONT_BONES }, before, down, true);
  return { man, tier, file: bodyFile(man, tier), seat: seat.toArray(), forward: forward.toArray(), meshes, verts: verts.length, behind: behind.map((m) => `${m.name} (${m.geometry.getAttribute("position").count / 3} triangles within 1.2 m)`), before: before.map((m) => `${m.name} (${m.geometry.getAttribute("position").count / 3})`), back: backMeasured, forwardFrame: forwardMeasured };
};

const arg = (name: string, dflt: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : dflt;
};
const tier = arg("tier", "rough") as "rough" | "film";
const out = arg("out", "");
const every = Number(arg("every", "1"));
const all: Record<string, Awaited<ReturnType<typeof measure>>> = {};
const f1 = (n: number | null): string => (n === null ? "none within 1.5 m" : `${n.toFixed(1)} mm`);
for (const man of MEN) {
  const m = await measure(man, tier, every, { back: arg(`${man}-back`, ""), forward: arg(`${man}-forward`, "") });
  all[man] = m;
  console.log(`${man} (${tier}): ${m.verts} vertices of ${m.meshes.join("; ")}`);
  console.log(`  behind him: ${m.behind.join(", ") || "nothing read"}; before him: ${m.before.join(", ") || "nothing read"}`);
  for (const [what, side] of [["farthest back", m.back], ["farthest forward", m.forwardFrame]] as const) {
    console.log(`  ${what}: ${side.frame.clip} step ${side.frame.step}, head ${side.frame.headMm} mm toward the table from the rest`);
    for (const [name, r] of Object.entries(side.against)) {
      console.log(`    ${name}: ${r.verts} vertices; through ${r.through.count}${r.through.count ? ` (deepest ${r.through.deepestMm.toFixed(1)} mm, ${r.through.at})` : ""}${r.inside ? `; inside ${r.inside.count}${r.inside.count ? ` (${r.inside.deepestMm.toFixed(1)} mm under, ${r.inside.at})` : ""}` : ""}${r.under ? `; under its top ${r.under.count}${r.under.count ? ` (deepest ${r.under.deepestMm.toFixed(1)} mm, ${r.under.at})` : ""}` : ""}; least gap ${f1(r.leastGapMm)}${r.leastGapAt ? ` (${r.leastGapAt})` : ""}; in the rest ${f1(r.restLeastGapMm)}${r.restLeastGapAt ? ` (${r.restLeastGapAt})` : ""}`);
    }
  }
}
if (out) writeFileSync(out, `${JSON.stringify({ about: "What Vince's and Donnie's built bodies stand clear of or pass through at their farthest back and farthest forward frames. Made by pipeline/look/bench/men_pace/clear.ts; nothing here is a judgement.", tier, men: all }, null, 1)}\n`);
