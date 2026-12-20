import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { Mesh, Triangle, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { applyFace, headFile, headOf, type Head } from "../../src/faces/head";
import { PARTS, shippedHeadUrl } from "../../src/faces/names";
import type { Face } from "../../src/faces/types";
import { facet, Tree, type Facet } from "./crossings";

export const sources = ["upper", "lower", "tongue", "left", "right"] as const;
export type Source = typeof sources[number];
const targets = ["skin", "lining"] as const;
type Surface = Source | typeof targets[number];

interface Primitive {
  mesh: Mesh;
  points: Vector3[];
  indices: ArrayLike<number>;
  material: string;
}

/** Remove only texture dependencies in memory. Retain material names, all
 * transforms, indices, the binary buffer and every independent morph table. */
async function readScene(bytes: Buffer) {
  if (bytes.toString("ascii", 0, 4) !== "glTF" || bytes.readUInt32LE(8) !== bytes.length)
    throw new Error("Invalid binary glTF");
  const offset = 20 + bytes.readUInt32LE(12);
  const glb = JSON.parse(bytes.toString("utf8", 20, offset));
  if (glb.buffers.length !== 1 || glb.buffers[0].uri) throw new Error("Expected embedded geometry");
  glb.images = [];
  glb.textures = [];
  glb.materials = glb.materials.map(({ name }: { name: string }) => ({ name }));
  const json = Buffer.from(JSON.stringify(glb));
  const padded = (json.length + 3) & ~3;
  const data = Buffer.concat([bytes.subarray(0, 20), json, Buffer.alloc(padded - json.length, 32), bytes.subarray(offset)]);
  data.writeUInt32LE(data.length, 8);
  data.writeUInt32LE(padded, 12);
  const loaded = await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer, "");

  function primitive(name: string, pattern: RegExp): Primitive {
    const nodes = loaded.scene.getObjectsByProperty("name", name);
    const mesh = nodes[0] as Mesh;
    if (nodes.length !== 1 || !mesh?.isMesh || Array.isArray(mesh.material)) throw new Error("Expected one mesh: " + name);
    const material = mesh.material.name;
    const def = glb.meshes[glb.nodes.find((n: { name: string }) => n.name === name)?.mesh];
    const expected = def?.name?.split(".")[0] === name && pattern.test(material);
    if (!expected || def.primitives.length !== 1 || (def.primitives[0].mode ?? 4) !== 4)
      throw new Error("Unexpected mesh/material: " + name + "/" + material);
    const points = Array.from({ length: mesh.geometry.getAttribute("position").count }, () => new Vector3());
    const indices = mesh.geometry.index?.array;
    if (!indices || indices.length % 3 || !indices.length) throw new Error("Missing triangles: " + name);
    const names: string[] = def.extras?.targetNames ?? [];
    if ((def.primitives[0].targets?.length ?? 0) !== names.length ||
        names.some((k, i) => !k || mesh.morphTargetDictionary?.[k] !== i))
      throw new Error("Invalid named targets: " + name);
    return { mesh, points, indices, material };
  }
  return { scene: loaded.scene, primitive };
}

export async function loadContactHead(man: Head["man"], set: Head["set"]) {
  const file = headFile(shippedHeadUrl("public/", man), set);
  const bytes = readFileSync(file);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const { scene, primitive } = await readScene(bytes);
  const split = man === "Donnie";
  const skin = primitive(PARTS.head, split ? /^donnie_clay_face$/ : /^clay_head\b/);
  const left = primitive(PARTS.eyeLeft, /clay_eye/);
  const right = primitive(PARTS.eyeRight, /clay_eye/);
  const parts = [skin, left, right];
  const head = headOf(man, set, scene);
  const labels = skin.mesh.geometry.getAttribute("_part");
  if (!labels || labels.count !== skin.points.length) throw new Error("Missing head _PART");
  const groups: Record<Surface, Facet[]> = { skin: [], lining: [], upper: [], lower: [], tongue: [], left: [], right: [] };
  const omitted: Record<string, number> = {};
  const declared = skin.mesh.userData.partNumbers;
  for (const [id, part] of ["skin", "teeth_upper", "teeth_lower", "tongue", "gums", "mouth_interior"].entries()) {
    if (declared && declared[part] !== id) throw new Error("Unknown head label: " + part);
  }
  function append(p: Primitive, fixed?: Source) {
    for (let i = 0; i < p.indices.length; i += 3) {
      const ids = [p.indices[i], p.indices[i + 1], p.indices[i + 2]];
      if (ids.some(j => !p.points[j])) throw new Error("Invalid index in " + p.mesh.name);
      let group: Surface | undefined = fixed;
      if (!group) {
        const key = [...new Set(ids.map(j => labels.getX(j)))].sort().join("/");
        // src/faces/CONTRACT.md §8. Never identify teeth by a central gum's
        // location or infer a tongue/gum boundary on a mixed triangle.
        switch (key) {
          case "0": group = "skin"; break;
          case "1": group = "upper"; break;
          case "2": group = "lower"; break;
          case "3": group = "tongue"; break;
          case "0/5": case "5": group = "lining"; break;
          default: omitted[key] = (omitted[key] ?? 0) + 1; continue;
        }
      }
      const [a, b, c] = ids.map(j => p.points[j]);
      groups[group].push(facet(new Triangle(a, b, c), i / 3));
    }
  }
  append(skin);
  append(left, "left");
  append(right, "right");
  if (split) {
    if (groups.upper.length || groups.lower.length) throw new Error("Unexpected integrated Donnie teeth");
    for (const row of ["upper", "lower"] as const) {
      const p = primitive("teeth_" + row, /^donnie_clay_teeth$/);
      const names = Object.keys(p.mesh.morphTargetDictionary ?? {});
      if (p.mesh.parent !== skin.mesh.parent || !names.length ||
          names.some(k => !Object.hasOwn(skin.mesh.morphTargetDictionary!, k)))
        throw new Error("Expected independently morphing sibling: " + p.mesh.name);
      parts.push(p);
      append(p, row);
    }
  }
  function update() {
    scene.updateMatrixWorld(true);
    for (const { mesh, points } of parts) {
      for (let j = 0; j < points.length; j++) {
        const v = mesh.getVertexPosition(j, points[j]).applyMatrix4(mesh.matrixWorld);
        if (!Number.isFinite(v.x + v.y + v.z)) throw new Error("Nonfinite geometry: " + mesh.name);
      }
    }
  }
  update();
  const trees = {} as Record<Surface, Tree>;
  for (const k of [...sources, ...targets]) {
    for (const f of groups[k]) f.box.setFromPoints([f.tri.a, f.tri.b, f.tri.c]);
    trees[k] = new Tree(groups[k]);
  }
  function pose(face: Face) {
    applyFace(head, face);
    update();
    for (const tree of Object.values(trees)) tree.refit();
  }
  const geometry = {
    file, sha256,
    materials: Object.fromEntries(parts.map(p => [p.mesh.name, p.material])),
    triangles: Object.fromEntries(Object.entries(trees).map(([k, t]) => [k, t.count])),
    omittedByPart: omitted,
  };
  return { head, pose, geometry, trees, skin, parts };
}
