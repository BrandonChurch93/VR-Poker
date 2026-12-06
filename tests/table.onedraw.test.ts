// ON THE ROUGH TIER A SEE-THROUGH THING IS ONE DRAW, AND SO IS THE RANKING CARD (the lead's B1295 (2), Dec 5,
// 2026: the table's draws back toward its share of the rough frame, step (a)).
//
// three.js draws a see-through, two-sided thing twice: its back faces, then its front faces. MEASURED before,
// rough 1280x720, hand.before-draw frame 33 (pipeline/look/bench/whole_game_join1/drawlines.mjs): the glasses,
// the whiskey, the bottle and the ashtray's glass 2 draws each, the ranking card 2 (its box and its face); the
// table 34 draws where its share is 20.
//
// Here, with no browser and nothing rendered: the table is built from its own files on each tier
// (public/models/table/, read from this machine's disk), picture T is laid and drawn once, and for every shape
// shown the draws three.js would make for it in the main pass are counted from its material as three.js
// decides them (WebGLRenderer: a material that is `transparent`, `DoubleSide` and not `forceSinglePass` is
// drawn twice; a material that is not `visible` is not drawn).
//   - rough: no shape of the table is drawn twice; each see-through shape is written twice in one shape, the
//     first copy marked 0 and the second 1, every corner and every triangle of the file kept; its program
//     throws away the front faces of the first copy and the back faces of the second, so the back faces are
//     still drawn before the front faces;
//   - film: the same shapes are drawn twice, as before (its thin shadows are cast from both sides);
//   - rough: the ranking card's box draws nothing of its own and its 12 triangles are in the face's shape, where
//     the box is; they read one dot of the face's picture that is paper of about the box's colour;
//   - the whiskey of a carried glass (a shape written once each draw) keeps the two draws on both tiers.
// It fails on the code before (23e9e936): rough, "every glass" is drawn twice.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { setPictureT, system } from "../src/scenes/table";
import { ONE_DRAW_ATTR, PROP_GLB_NAME, bothSidesInOneDraw, bothSidesInOneShape, buildTable, disposeTable, drawnTwice } from "../src/scenes/table/draw";
import { KINDS } from "../src/scenes/table/kinds";

const TIERS = ["film", "rough"] as const;
type Tier = (typeof TIERS)[number];
const FRAME: FrameInfo = { diagnostic: "none" } as FrameInfo;
/** The see-through shapes of the table at rest, by name: three of a kind's own, the ashtray's glass. */
const SEE_THROUGH = ["every glass", "every liquid", "every whiskey_bottle", "tablethingashtray_1"];
/** The kind each is made from, in the props' file. */
const KIND_OF: Record<string, string> = { "every glass": "glass", "every liquid": "liquid", "every whiskey_bottle": "whiskey_bottle" };

const parseGlbFromDisk = async (relPath: string): Promise<{ scene: THREE.Group }> => {
  const buf = readFileSync(resolve(process.cwd(), relPath));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return new Promise((res, rej) => new GLTFLoader().parse(ab, "", (gltf) => res({ scene: gltf.scene }), rej));
};
const mountRealGlbLoader = (): void => {
  vi.stubGlobal("window", {});
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url: string) => {
    const set = url.includes(".film.glb") ? "film" : "rough";
    return parseGlbFromDisk(`public/models/table/${url.includes("table_props.") ? "table_props" : "table"}.${set}.glb`) as never;
  });
};
const built = async (tier: Tier): Promise<THREE.Object3D> => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const stage = { scene, root, tier, standIn: (id: string, object: THREE.Object3D) => markStandIn(id, object) } as Stage;
  const world = emptyWorld(config, 1987);
  setPictureT(world.things);
  await buildTable(stage, { clock: clockNumbers(), config } as Ctx);
  system.draw?.(world, FRAME);
  return stage.root.getObjectByName("table")!;
};
const shown = (obj: THREE.Object3D): boolean => {
  for (let cur: THREE.Object3D | null = obj; cur; cur = cur.parent) if (!cur.visible) return false;
  return !((obj as THREE.InstancedMesh).isInstancedMesh && (obj as THREE.InstancedMesh).count <= 0);
};
const meshesShown = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => {
    if (o instanceof THREE.Mesh && shown(o)) out.push(o);
  });
  return out;
};
/** The draws three.js makes for a shape in the main pass, from its materials. */
const mainDraws = (mesh: THREE.Mesh): number => [mesh.material].flat().reduce((sum, m) => sum + (m.visible ? (drawnTwice(m) ? 2 : 1) : 0), 0);
const trianglesOf = (g: THREE.BufferGeometry): number => (g.getIndex() ? g.getIndex()!.count : g.getAttribute("position").count) / 3;

afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("on the rough tier a see-through thing and the ranking card are one draw each (B1295 2)", () => {
  it("picture T built from the table's files: rough draws no shape twice, film draws the see-through shapes twice as before", async () => {
    mountRealGlbLoader();
    const said: string[] = [];
    const total: Record<Tier, number> = { film: 0, rough: 0 };
    for (const tier of TIERS) {
      const table = await built(tier);
      const meshes = meshesShown(table);
      const byName = new Map(meshes.map((m) => [m.name, m]));
      for (const name of SEE_THROUGH) expect(byName.has(name), `[${tier}] ${name} is shown`).toBe(true);
      const twice = meshes.filter((m) => [m.material].flat().some((one) => drawnTwice(one))).map((m) => m.name).sort();
      const clear = meshes.filter((m) => [m.material].flat().some((one) => one.transparent)).map((m) => m.name).sort();
      expect(clear, `[${tier}] the see-through shapes shown`).toEqual([...SEE_THROUGH].sort());
      expect(twice, `[${tier}] the shapes three.js draws twice`).toEqual(tier === "film" ? [...SEE_THROUGH].sort() : []);
      for (const name of SEE_THROUGH) expect(mainDraws(byName.get(name)!), `[${tier}] the draws of ${name}`).toBe(tier === "film" ? 2 : 1);
      total[tier] = meshes.reduce((sum, m) => sum + mainDraws(m), 0);
      said.push(`${tier}: ${meshes.length} shapes shown, ${total[tier]} draws in the main pass (${SEE_THROUGH.map((n) => `${n} ${mainDraws(byName.get(n)!)}`).join(", ")}, ranking_card ${mainDraws(byName.get("ranking_card")!)} + its face ${mainDraws(byName.get("ranking_card face")!)})`);

      // The whiskey of a carried glass: its own shape, written once each draw; two draws on both tiers.
      let carried: THREE.Mesh | undefined;
      table.traverse((o) => {
        if (o instanceof THREE.Mesh && o.name === "carried liquid") carried = o;
      });
      expect(carried, `[${tier}] the carried whiskey's shape`).toBeTruthy();
      expect(carried!.geometry.getAttribute(ONE_DRAW_ATTR), `[${tier}] the carried whiskey's shape carries no mark`).toBeUndefined();
      expect(drawnTwice(carried!.material as THREE.Material), `[${tier}] the carried whiskey is drawn back faces first, then front`).toBe(true);
      expect(carried!.material === byName.get("every liquid")!.material, `[${tier}] the carried whiskey wears the table's liquid's own material`).toBe(tier === "film");
      disposeTable();
    }
    console.log(`MEASURED picture T built from the table's files, no browser: ${said.join("; ")}`);
    // What the one draw saves at rest: one for each see-through shape, one for the ranking card.
    const filmExtra = SEE_THROUGH.length;
    expect(total.rough).toBeLessThanOrEqual(total.film - filmExtra - 1);
  });

  it("rough: each see-through shape is the file's shape written twice, marked 0 then 1, and its program keeps the back faces of the first and the front faces of the second", async () => {
    mountRealGlbLoader();
    const file = await parseGlbFromDisk("public/models/table/table_props.rough.glb");
    const norm = (s: string): string => s.replace(/\./g, "");
    const inFile = (name: string): THREE.Mesh => {
      let found: THREE.Mesh | undefined;
      file.scene.traverse((o) => {
        if (!found && o instanceof THREE.Mesh && norm(o.name) === norm(name)) found = o;
      });
      expect(found, `${name} in the props' file`).toBeTruthy();
      return found!;
    };
    const table = await built("rough");
    const meshes = meshesShown(table);
    const said: string[] = [];
    for (const name of SEE_THROUGH) {
      const mesh = meshes.find((m) => m.name === name)!;
      const g = mesh.geometry;
      const from = inFile(KIND_OF[name] ? PROP_GLB_NAME[KIND_OF[name]] : name).geometry;
      const n = from.getAttribute("position").count;
      const mark = g.getAttribute(ONE_DRAW_ATTR);
      expect(mark, `${name} carries the mark`).toBeTruthy();
      expect(g.getAttribute("position").count, `${name}: the file's corners twice`).toBe(n * 2);
      expect(trianglesOf(g), `${name}: the file's triangles twice`).toBe(trianglesOf(from) * 2);
      let wrong = 0;
      const p = g.getAttribute("position");
      const fp = from.getAttribute("position");
      for (let i = 0; i < n; i++) {
        if (mark.getX(i) !== 0 || mark.getX(n + i) !== 1) wrong++;
        for (let c = 0; c < 3; c++) if (p.getComponent(i, c) !== fp.getComponent(i, c) || p.getComponent(n + i, c) !== fp.getComponent(i, c)) wrong++;
      }
      expect(wrong, `${name}: corners not the file's, or marked wrongly`).toBe(0);
      // The triangles: the first half is the file's order, the second the same on the second copy of the corners.
      const index = g.getIndex()!;
      const half = index.count / 2;
      const fi = from.getIndex();
      let wrongOrder = 0;
      for (let i = 0; i < half; i++) {
        const v = fi ? fi.getX(i) : i;
        if (index.getX(i) !== v || index.getX(half + i) !== n + v) wrongOrder++;
      }
      expect(wrongOrder, `${name}: triangles out of the file's order`).toBe(0);
      // Every other thing the file's corners carry is carried twice too.
      for (const key of Object.keys(from.attributes)) expect(g.getAttribute(key)?.count, `${name}: ${key}`).toBe(n * 2);

      const material = mesh.material as THREE.Material;
      expect(material.transparent && material.side === THREE.DoubleSide && material.forceSinglePass, `${name}: see-through, two-sided, one pass`).toBe(true);
      const lib = THREE.ShaderLib.physical;
      const shader = { uniforms: THREE.UniformsUtils.clone(lib.uniforms), vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader, defines: {} };
      material.onBeforeCompile(shader as never, null as never);
      expect(shader.vertexShader, `${name}: the mark is handed on`).toContain(`vTableOneDrawSide = ${ONE_DRAW_ATTR};`);
      expect(shader.fragmentShader, `${name}: the first copy keeps its back faces, the second its front faces`).toContain("if ( ( vTableOneDrawSide < 0.5 ) == gl_FrontFacing ) discard;");
      // The back faces are lit as three.js lights them in its own back draw (FLIP_SIDED): the corner's normal and
      // bitangent turned over for the first copy, and no turning at each dot.
      expect(shader.vertexShader, `${name}: the first copy's normal is turned over`).toContain(`#include <defaultnormal_vertex>\n\tif ( ${ONE_DRAW_ATTR} < 0.5 ) transformedNormal = - transformedNormal;`);
      expect(shader.vertexShader, `${name}: the first copy's bitangent is turned over`).toContain(`if ( ${ONE_DRAW_ATTR} < 0.5 ) vBitangent = - vBitangent;`);
      expect(shader.fragmentShader, `${name}: no turning at each dot`).toContain("float faceDirection = 1.0;");
      expect(shader.fragmentShader, `${name}: three.js's own turning is gone`).not.toContain("float faceDirection = gl_FrontFacing");
      expect(shader.fragmentShader, `${name}: three.js's own lines are written out`).not.toContain("#include <normal_fragment_begin>");
      expect(material.customProgramCacheKey().endsWith("/both-sides-in-one-draw-2"), `${name}: a program of its own`).toBe(true);
      said.push(`${name} ${trianglesOf(from)} triangles in the file, ${trianglesOf(g)} in the one draw`);
    }
    console.log(`MEASURED rough: ${said.join("; ")}`);
  });

  it("the shape written twice and the program's line, on a plain shape", () => {
    const plain = new THREE.BoxGeometry(1, 2, 3);
    const twice = bothSidesInOneShape(plain);
    expect(twice.getAttribute("position").count).toBe(48);
    expect(trianglesOf(twice)).toBe(24);
    expect(Array.from(twice.getAttribute(ONE_DRAW_ATTR).array)).toEqual([...Array(24).fill(0), ...Array(24).fill(1)]);
    expect(Array.from(twice.getIndex()!.array).slice(36)).toEqual(Array.from(plain.getIndex()!.array).map((v) => v + 24));
    // A shape with no list of triangles of its own gets one, in its corners' order.
    const loose = bothSidesInOneShape(plain.toNonIndexed());
    expect(Array.from(loose.getIndex()!.array)).toEqual([...Array(36).keys(), ...Array.from({ length: 36 }, (_, i) => 36 + i)]);
    const mat = new THREE.MeshStandardMaterial({ transparent: true, side: THREE.DoubleSide });
    expect(drawnTwice(mat)).toBe(true);
    bothSidesInOneDraw(mat);
    expect(drawnTwice(mat)).toBe(false);
    // A program with no `void main() {` is refused by name, not drawn wrongly.
    expect(() => mat.onBeforeCompile({ uniforms: {}, vertexShader: "", fragmentShader: "" } as never, null as never)).toThrow(/void main/);
    plain.dispose();
    twice.dispose();
    loose.dispose();
    mat.dispose();
  });

  it("rough: the ranking card's box is in its face's draw, where the box is, in paper of about the box's colour; film: two shapes as before", async () => {
    mountRealGlbLoader();
    const said: string[] = [];
    for (const tier of TIERS) {
      const table = await built(tier);
      const meshes = meshesShown(table);
      const box = meshes.find((m) => m.name === "ranking_card")!;
      const face = meshes.find((m) => m.name === "ranking_card face")!;
      expect(face.parent, `[${tier}] the face hangs on the box`).toBe(box);
      expect(mainDraws(box) + mainDraws(face), `[${tier}] the ranking card's draws`).toBe(tier === "film" ? 2 : 1);
      expect((face.material as THREE.Material).side, `[${tier}] the face is drawn on its outer side only (B881)`).toBe(THREE.FrontSide);
      const dot = face.geometry.userData.boxDot as { uv: [number, number]; offOf255: number; faceTriangles: number; boxTriangles: number } | undefined;
      if (tier === "film") {
        expect(dot, "[film] the face's shape carries no box").toBeUndefined();
        expect((box.material as THREE.Material).visible).toBe(true);
        said.push(`film: box ${trianglesOf(box.geometry)} + face ${trianglesOf(face.geometry)} triangles, 2 draws`);
        disposeTable();
        continue;
      }
      expect((box.material as THREE.Material).visible, "[rough] the box's own material draws nothing").toBe(false);
      expect(dot, "[rough] the box in the face's shape").toBeTruthy();
      expect([dot!.faceTriangles, dot!.boxTriangles]).toEqual([8, 12]);
      expect(trianglesOf(face.geometry)).toBe(20);
      // The picture's dot the box reads is paper of about the box's colour: within 12 of 255 a channel, on average.
      expect(dot!.offOf255, "[rough] how far the dot is from the box's colour, of 255, the mean of the three channels").toBeLessThanOrEqual(12);
      // The box's corners, taken from the face's frame to the card's, are the corners of the card's own box.
      const p = face.geometry.getAttribute("position");
      const uv = face.geometry.getAttribute("uv");
      const firstBox = p.count - 24;
      const lo = new THREE.Vector3(Infinity, Infinity, Infinity);
      const hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
      face.updateMatrix();
      for (let i = firstBox; i < p.count; i++) {
        const v = new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(face.matrix);
        lo.min(v);
        hi.max(v);
        expect([uv.getX(i), uv.getY(i)]).toEqual([Math.fround(dot!.uv[0]), Math.fround(dot!.uv[1])]);
      }
      const size = KINDS.ranking_card.size;
      const want = [size[0] / 2, Math.max(size[1], 0.001) / 2, size[2] / 2];
      for (let c = 0; c < 3; c++) {
        expect(hi.getComponent(c)).toBeCloseTo(want[c], 6);
        expect(lo.getComponent(c)).toBeCloseTo(-want[c], 6);
      }
      // Each of the box's triangles faces out of the box, as the face's own material draws the outer side only.
      const index = face.geometry.getIndex()!;
      let inward = 0;
      for (let t = index.count / 3 - 12; t < index.count / 3; t++) {
        const [a, b, c] = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(p, index.getX(t * 3 + k)).applyMatrix4(face.matrix));
        const out = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
        const mid = new THREE.Vector3().add(a).add(b).add(c).divideScalar(3);
        if (out.dot(mid) <= 0) inward++;
      }
      expect(inward, "[rough] triangles of the box that face into it").toBe(0);
      said.push(`rough: face 8 + box 12 triangles in 1 draw; the box reads the picture's dot at uv [${dot!.uv.map((v) => v.toFixed(4)).join(", ")}], ${dot!.offOf255.toFixed(1)} of 255 from the box's colour a channel`);
      disposeTable();
    }
    console.log(`MEASURED the ranking card: ${said.join("; ")}`);
  });
});
