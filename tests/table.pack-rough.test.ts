// THE ROUGH TABLE'S PICTURES ON SHARED SHEETS (the lead's rulings B658, B681 and B727, Dec 5, 2026).
// pipeline/table/pack_rough.mjs reads the two exported rough files and writes packed copies to the paths it is given.
// This file runs the tool on the two committed rough files into a temp folder and checks what stands when no option
// is given (B727): the table merged to its two named shapes with the triangles of their parts, one material with
// three pictures of one size (and a small fourth that keeps each thing's own reflectance), every packed UV inside
// 0 to 1; among the things no see-through sheet, and the see-through materials, the lighter, the keys and the cards
// on their own material, pictures and UVs byte for byte; a second run gives the same bytes. Then the options:
// --keep-shapes (every shape keeps its name and its triangles), --pack-clear (the see-through sheet, the road as it
// was), --keep (a named material stays out of the sheets; a name no file has is an error). No film file is opened:
// the tool refuses one.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const TOOL = resolve(process.cwd(), "pipeline/table/pack_rough.mjs");
const TABLE_IN = resolve(process.cwd(), "public/models/table/table.rough.glb");
const PROPS_IN = resolve(process.cwd(), "public/models/table/table_props.rough.glb");
const FLAT = ["table.felt", "table.the-line", "table.rail.tape"];
const KEPT_MATERIAL = "prop.cards.mat";
/** What stands with no option: these two by name, and every see-through material, stay on their own pictures. */
const KEPT_BY_NAME = ["prop.lighter.mat", "prop.keys.mat"];
const SHARP = ["prop.stack.mat", "prop.roll.mat"];

type Json = Record<string, any>;
interface Glb { gltf: Json; bin: Buffer; bytes: Buffer }
const readGlb = (path: string): Glb => {
  const bytes = readFileSync(path);
  const jsonLength = bytes.readUInt32LE(12);
  return { bytes, gltf: JSON.parse(bytes.toString("utf8", 20, 20 + jsonLength)), bin: bytes.subarray(28 + jsonLength) };
};
const sha = (b: Buffer): string => createHash("sha256").update(b).digest("hex");
/** A float accessor's numbers (the UVs). */
const floats = (g: Glb, accessor: number): number[] => {
  const a = g.gltf.accessors[accessor];
  const view = g.gltf.bufferViews[a.bufferView];
  const width = ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 } as Record<string, number>)[a.type];
  const stride = view.byteStride ?? width * 4;
  const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const out: number[] = [];
  for (let i = 0; i < a.count; i++) for (let k = 0; k < width; k++) out.push(g.bin.readFloatLE(start + i * stride + k * 4));
  return out;
};
const imageBytes = (g: Glb, image: number): Buffer => {
  const view = g.gltf.bufferViews[g.gltf.images[image].bufferView];
  return g.bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
};
/** A PNG's or a JPEG's width and height, from its own header. */
const sizeOf = (b: Buffer): [number, number] => {
  if (b[0] === 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let p = 2; p < b.length; ) {
    const marker = b[p + 1];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) return [b.readUInt16BE(p + 7), b.readUInt16BE(p + 5)];
    p += 2 + b.readUInt16BE(p + 2);
  }
  throw new Error("no size in the picture");
};
/** Each shape of a file: its node's name, its mesh's name, its node's extras, and the triangles of each of its runs. */
const shapesOf = (g: Glb) =>
  (g.gltf.nodes as Json[]).filter((n) => n.mesh !== undefined).map((n) => ({
    node: n.name as string,
    mesh: g.gltf.meshes[n.mesh].name as string,
    extras: n.extras,
    triangles: (g.gltf.meshes[n.mesh].primitives as Json[]).map((p) => g.gltf.accessors[p.indices].count / 3),
    primitives: g.gltf.meshes[n.mesh].primitives as Json[],
  }));
const trianglesOf = (g: Glb): number => shapesOf(g).reduce((s, x) => s + x.triangles.reduce((a, b) => a + b, 0), 0);

const folders: string[] = [];
const runs = new Map<string, { table: Glb; props: Glb }>();
/** One run of the tool into a temp folder of its own; `key` names the run so that a later test can read it again. */
const pack = (key: string, ...options: string[]) => {
  if (!runs.has(key)) {
    const dir = mkdtempSync(join(tmpdir(), "table-pack-rough-"));
    folders.push(dir);
    execFileSync(process.execPath, [TOOL, ...options, TABLE_IN, PROPS_IN, join(dir, "table.glb"), join(dir, "props.glb")], { cwd: process.cwd(), stdio: "pipe" });
    runs.set(key, { table: readGlb(join(dir, "table.glb")), props: readGlb(join(dir, "props.glb")) });
  }
  return runs.get(key)!;
};
afterAll(() => { for (const dir of folders) rmSync(dir, { recursive: true, force: true }); });

/** A sheet's material: one material whose three pictures are three files of one size, the size it says it has. */
const expectSheet = (g: Glb, name: string, blend: boolean) => {
  const m = (g.gltf.materials as Json[]).find((x) => x.name === name)!;
  expect(m, name).toBeDefined();
  const textures = [m.pbrMetallicRoughness.baseColorTexture.index, m.normalTexture.index, m.pbrMetallicRoughness.metallicRoughnessTexture.index];
  const images = textures.map((t: number) => g.gltf.textures[t].source as number);
  expect(new Set(images).size, `${name}: three pictures`).toBe(3);
  for (const i of images) expect(sizeOf(imageBytes(g, i)), `${name}: ${g.gltf.images[i].name}`).toEqual(m.extras.size);
  expect(m.alphaMode ?? "OPAQUE").toBe(blend ? "BLEND" : "OPAQUE");
  // The rough-metal picture also carries the specular strength (alpha) and the clearcoat (red).
  expect(m.extensions.KHR_materials_specular.specularTexture.index).toBe(textures[2]);
  // B681: each thing's own reflectance is kept in a fourth, small picture (where the sheet's things differ in it):
  // read at its nearest pixel, and no more than a 16th of the sheet's pixels.
  const own = m.extensions.KHR_materials_specular.specularColorTexture;
  if (own) {
    const texture = g.gltf.textures[own.index];
    expect(images, `${name}: the specular picture is a fourth picture`).not.toContain(texture.source);
    expect([g.gltf.samplers[texture.sampler].magFilter, g.gltf.samplers[texture.sampler].minFilter], `${name}: the specular picture is read at its nearest pixel`).toEqual([9728, 9728]);
    const [w, h] = sizeOf(imageBytes(g, texture.source));
    expect(w * h * 16, `${name}: the specular picture is small`).toBeLessThanOrEqual(m.extras.size[0] * m.extras.size[1] * 1.1);
  }
  if (m.extensions.KHR_materials_clearcoat) expect(m.extensions.KHR_materials_clearcoat.clearcoatTexture.index).toBe(textures[2]);
  const sampler = g.gltf.samplers[g.gltf.textures[textures[0]].sampler];
  expect([sampler.wrapS, sampler.wrapT], `${name}: the sheet does not repeat`).toEqual([33071, 33071]);
  return (g.gltf.materials as Json[]).indexOf(m);
};
/** Every UV of every run on a sheet lies inside 0 to 1. */
const expectUvsInside = (g: Glb, sheetMaterials: number[]) => {
  let checked = 0;
  for (const s of shapesOf(g)) for (const p of s.primitives) {
    if (!sheetMaterials.includes(p.material)) continue;
    const uv = floats(g, p.attributes.TEXCOORD_0);
    const least = uv.reduce((a, b) => Math.min(a, b), Infinity), greatest = uv.reduce((a, b) => Math.max(a, b), -Infinity);
    expect(least, `${s.node}: least UV`).toBeGreaterThanOrEqual(0);
    expect(greatest, `${s.node}: greatest UV`).toBeLessThanOrEqual(1);
    checked += uv.length / 2;
  }
  expect(checked).toBeGreaterThan(0);
};

/** A material as it reads with its pictures named by their bytes, not by their place in the file. */
const materialByBytes = (g: Glb, name: string) => {
  const m = (g.gltf.materials as Json[]).find((x) => x.name === name);
  if (!m) return undefined;
  const swap = (v: any): any => {
    if (Array.isArray(v)) return v.map(swap);
    if (v && typeof v === "object") {
      const out: Json = {};
      for (const [k, x] of Object.entries(v)) out[k] = k === "index" && typeof x === "number" ? sha(imageBytes(g, g.gltf.textures[x].source)) : swap(x);
      return out;
    }
    return v;
  };
  return swap(m);
};
/** The UVs of every run that uses the named material, shape by shape. */
const uvsOf = (g: Glb, name: string) => {
  const index = (g.gltf.materials as Json[]).findIndex((x) => x.name === name);
  return shapesOf(g).flatMap((s) => s.primitives.filter((p) => p.material === index).map((p) => ({ node: s.node, uv: sha(Buffer.from(new Float32Array(floats(g, p.attributes.TEXCOORD_0)).buffer)) })));
};
/** A material left out of the sheets: its numbers, its three pictures and its runs' UVs are the input's. */
const expectKept = (out: Glb, input: Glb, name: string) => {
  expect(materialByBytes(out, name), `${name}: the material and its pictures`).toEqual(materialByBytes(input, name));
  expect(uvsOf(out, name).length, `${name}: it has runs`).toBeGreaterThan(0);
  expect(uvsOf(out, name), `${name}: its UVs`).toEqual(uvsOf(input, name));
};

describe("pipeline/table/pack_rough.mjs", () => {
  const tableIn = readGlb(TABLE_IN), propsIn = readGlb(PROPS_IN);
  const oldMaterials = propsIn.gltf.materials as Json[];
  const seeThrough = oldMaterials.filter((m) => m.alphaMode === "BLEND").map((m) => m.name as string);
  /** The material each run of the things is on, run by run, set against the rule it should follow. */
  const expectRuns = (props: Glb, rule: (old: Json) => string) => {
    shapesOf(propsIn).forEach((s, i) => s.primitives.forEach((p, k) => {
      const now = props.gltf.materials[shapesOf(props)[i].primitives[k].material].name;
      expect(now, `${s.node} run ${k}`).toBe(rule(oldMaterials[p.material]));
    }));
  };

  it("with no option the table is two shapes, what casts a shadow and what lies flat, on one material with three pictures", () => {
    const { table } = pack("default");
    const sum = (flat: boolean) => shapesOf(tableIn).filter((s) => FLAT.includes(s.node) === flat).reduce((n, s) => n + s.triangles[0], 0);
    expect(shapesOf(table).map(({ node, mesh, triangles }) => ({ node, mesh, triangles }))).toEqual([
      { node: "table.cast", mesh: "table.cast", triangles: [sum(false)] },
      { node: "table.flat", mesh: "table.flat", triangles: [sum(true)] },
    ]);
    const [cast, flat] = shapesOf(table);
    expect(cast.extras.castShadow).toBe(true);
    expect(flat.extras.castShadow).toBe(false);
    expect((flat.extras.runs as Json[]).map((r) => r.name).sort()).toEqual([...FLAT].sort());
    for (const s of [cast, flat]) expect((s.extras.runs as Json[]).reduce((n, r) => n + r.count, 0)).toBe(s.triangles[0] * 3);
    expect(trianglesOf(table)).toBe(trianglesOf(tableIn));
    expect((table.gltf.materials as Json[]).map((m) => m.name)).toEqual(["table.sheet.table"]);
    // Three pictures of the sheet's size and the small one that keeps each thing's own reflectance (B681).
    expect(table.gltf.images.length).toBe(4);
    expect((table.gltf.materials as Json[])[0].extensions.KHR_materials_specular.specularColorTexture, "the table's things differ in reflectance: the small picture is there").toBeDefined();
    expectUvsInside(table, [expectSheet(table, "table.sheet.table", false)]);
    // The input repeats its pictures (UVs outside 0 to 1), so the check above is of something the tool did.
    const before = shapesOf(tableIn).flatMap((s) => s.primitives.flatMap((p) => floats(tableIn, p.attributes.TEXCOORD_0)));
    expect(Math.max(...before)).toBeGreaterThan(1);
  });

  it("with no option the things have no see-through sheet: see-through, lighter, keys and cards stay on their own pictures", () => {
    const { props } = pack("default");
    expect(shapesOf(props).map(({ node, mesh, extras, triangles }) => ({ node, mesh, extras, triangles }))).toEqual(shapesOf(propsIn).map(({ node, mesh, extras, triangles }) => ({ node, mesh, extras, triangles })));
    // The input has what the rule is about: see-through materials, the two named ones, the stacks and the rolls.
    expect(seeThrough.length).toBeGreaterThan(0);
    for (const name of [...KEPT_BY_NAME, ...SHARP]) expect(oldMaterials.map((m) => m.name), name).toContain(name);
    const kept = [...seeThrough, ...KEPT_BY_NAME, KEPT_MATERIAL];
    const names = (props.gltf.materials as Json[]).map((m) => m.name as string);
    expect(names).not.toContain("table.sheet.clear");
    expect([...names].sort()).toEqual(["table.sheet.solid", "table.sheet.sharp", ...kept].sort());
    expect((props.gltf.materials as Json[]).filter((m) => m.alphaMode === "BLEND").map((m) => m.name).sort(), "what is see-through is what was").toEqual([...seeThrough].sort());
    const solid = expectSheet(props, "table.sheet.solid", false), sharp = expectSheet(props, "table.sheet.sharp", false);
    expectUvsInside(props, [solid, sharp]);
    expectRuns(props, (old) => (kept.includes(old.name) ? old.name : SHARP.includes(old.name) ? "table.sheet.sharp" : "table.sheet.solid"));
    for (const name of kept) expectKept(props, propsIn, name);
  });

  it("the same input gives the same bytes on a second run", () => {
    const first = pack("default"), second = pack("default again");
    expect(sha(second.table.bytes)).toBe(sha(first.table.bytes));
    expect(sha(second.props.bytes)).toBe(sha(first.props.bytes));
  });

  it("--keep-shapes: every shape of the table keeps its name and its triangles; the things are not touched by it", () => {
    const { table, props } = pack("shapes", "--keep-shapes");
    expect(shapesOf(table).map(({ node, mesh, triangles }) => ({ node, mesh, triangles }))).toEqual(shapesOf(tableIn).map(({ node, mesh, triangles }) => ({ node, mesh, triangles })));
    expect((table.gltf.materials as Json[]).map((m) => m.name)).toEqual(["table.sheet.table"]);
    expectUvsInside(table, [expectSheet(table, "table.sheet.table", false)]);
    expect(sha(props.bytes)).toBe(sha(pack("default").props.bytes));
  });

  it("--pack-clear --keep none: the see-through things are on a sheet of their own (the road as it was); the cards keep theirs", () => {
    const { props } = pack("clear", "--pack-clear", "--keep", "none");
    expect((props.gltf.materials as Json[]).map((m) => m.name).sort()).toEqual(["table.sheet.solid", "table.sheet.clear", "table.sheet.sharp", KEPT_MATERIAL].sort());
    const solid = expectSheet(props, "table.sheet.solid", false), clear = expectSheet(props, "table.sheet.clear", true), sharp = expectSheet(props, "table.sheet.sharp", false);
    expectUvsInside(props, [solid, clear, sharp]);
    expectRuns(props, (old) => (old.name === KEPT_MATERIAL ? KEPT_MATERIAL : SHARP.includes(old.name) ? "table.sheet.sharp" : old.alphaMode === "BLEND" ? "table.sheet.clear" : "table.sheet.solid"));
    expectKept(props, propsIn, KEPT_MATERIAL);
  });

  it("--keep: the named material stays out of the sheets and takes the place of the two kept by name; an unknown name is an error", () => {
    // A solid material that no rule keeps and that is not on the sharp sheet.
    const other = oldMaterials.map((m) => m.name as string).find((name) => !seeThrough.includes(name) && ![...KEPT_BY_NAME, ...SHARP, KEPT_MATERIAL].includes(name))!;
    expect(other).toBeDefined();
    const { props } = pack("keep", "--keep", other);
    expectKept(props, propsIn, other);
    for (const name of seeThrough) expectKept(props, propsIn, name);
    expectRuns(props, (old) => ([other, ...seeThrough, KEPT_MATERIAL].includes(old.name) ? old.name : SHARP.includes(old.name) ? "table.sheet.sharp" : "table.sheet.solid"));
    const dir = mkdtempSync(join(tmpdir(), "table-pack-rough-"));
    folders.push(dir);
    const unknown = spawnSync(process.execPath, [TOOL, "--keep", "prop.no-such.mat", TABLE_IN, PROPS_IN, join(dir, "a.glb"), join(dir, "b.glb")], { encoding: "utf8" });
    expect(unknown.status).not.toBe(0);
    expect(unknown.stderr).toMatch(/prop\.no-such\.mat/);
  });

  it("refuses a film file, and an output that is one of its inputs", () => {
    const dir = mkdtempSync(join(tmpdir(), "table-pack-rough-"));
    folders.push(dir);
    const film = spawnSync(process.execPath, [TOOL, "--keep-shapes", TABLE_IN.replace(".rough.", ".film."), PROPS_IN, join(dir, "a.glb"), join(dir, "b.glb")], { encoding: "utf8" });
    expect(film.status).not.toBe(0);
    expect(film.stderr).toMatch(/film/);
    const over = spawnSync(process.execPath, [TOOL, "--keep-shapes", TABLE_IN, PROPS_IN, TABLE_IN, join(dir, "b.glb")], { encoding: "utf8" });
    expect(over.status).not.toBe(0);
    expect(sha(readFileSync(TABLE_IN))).toBe(sha(tableIn.bytes));
  });
});
