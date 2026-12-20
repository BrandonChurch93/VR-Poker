import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { shapeNames } from "../../src/core/config";
import { tierGlbPaths } from "../../src/core/prefetch";
import { headFile } from "../../src/faces/head";
import { MEN, shippedHeadUrl } from "../../src/faces/names";
import { readHeadGlb } from "../faces.sheet-reader";
// @ts-expect-error plain build-time module
import { HEADS, loadAll, runChecks } from "../../pipeline/faces/faces.mjs";
// @ts-expect-error plain build-time module
import { prepareHead } from "../../pipeline/faces/lib/score.mjs";
// @ts-expect-error plain build-time module
import { parseHead } from "../../pipeline/faces/lib/glb.mjs";
// @ts-expect-error plain build-time module
import { findMouth, measurePose } from "../../pipeline/faces/lib/mouth.mjs";

const film = {
  Sal: "public/assets/men/sal-head.film.glb",
  Vince: "public/assets/men/vince-head.film.glb",
  Donnie: "public/assets/men/donnie-head.film.glb",
};

describe("Tripo film meshes used by faces check", () => {
  it("uses the three shipped paths, also under --look-from, without changing bake presets", () => {
    const all = loadAll({ needDict: false });
    const other = loadAll({ needDict: false, lookFrom: resolve(".") });
    expect(HEADS).toEqual(film);
    expect(all.heads).toEqual(film);
    const bake = JSON.parse(readFileSync("pipeline/faces/records/bake.json", "utf8"));
    for (const man of MEN) {
      expect(headFile(shippedHeadUrl("public/", man), "film")).toBe(film[man]);
      expect(tierGlbPaths("film", "public/")).toContain(film[man]);
      expect(other.heads[man]).toBe(resolve(film[man]));
      expect(all.presets[man]).toMatchObject(bake.presets[man]);
      expect(other.presets[man]).toEqual(all.presets[man]);
    }
  });

  it.each(MEN)("%s: prepares real shapes and reads upper teeth, not gums or the lower row", man => {
    const p = prepareHead(HEADS[man]);
    const { head, mouth } = p;
    expect([...p.names]).toEqual(expect.arrayContaining(shapeNames(man)));
    expect(p.chin).toBeGreaterThanOrEqual(0);
    expect(p.chinAt.jawOpenDropsItMm).toBeGreaterThan(0);
    expect(Number.isFinite(p.openGap) && p.openGap > 0).toBe(true);
    expect(mouth.upper.length).toBeGreaterThan(0);
    expect(mouth.lower.length).toBeGreaterThan(0);
    expect(mouth.upperTeeth.length).toBeGreaterThan(0);

    // Independent reader: the two integrated rows use _PART 1; Donnie's
    // teeth_upper is a sibling with its own sparse, differently ordered deltas.
    const meshes = readHeadGlb(film[man]);
    const face = meshes.get("head")!;
    const split = man === "Donnie";
    const teeth = split ? meshes.get("teeth_upper")! : face;
    const offset = split ? face.base.length / 3 : 0;
    expect(head.upperTeethStart).toBe(split ? offset : undefined);
    const probe = mouth.upperTeeth as number[];
    for (const i of probe) {
      const j = i - offset;
      expect(j).toBeGreaterThanOrEqual(0);
      expect(j).toBeLessThan(teeth.base.length / 3);
      if (!split) expect(teeth.part![j]).toBe(1);
      // Compare relative to a face vertex: the independent reader applies the
      // shared root translation, while the scorer stays in head coordinates.
      for (let k = 0; k < 3; k++) {
        expect(head.positions[3 * i + k] - head.positions[k]).toBeCloseTo(teeth.base[3 * j + k]! - face.base[k]!, 6);
      }
    }
    if (split) {
      expect(teeth.targets.size).toBeGreaterThan(0);
      for (const [name, delta] of teeth.targets)
        expect(head.shapes.get(name).subarray(offset * 3)).toEqual(delta);
      expect(head.shapes.get("jawOpen").subarray(offset * 3).every((v: number) => v === 0)).toBe(true);
    }
    const ff = measurePose(head, mouth, { viseme_FF: 1 });
    const low = Math.min(...probe.map(i => {
      const y = (i - offset) * 3 + 1;
      return teeth.base[y]! + (teeth.targets.get("viseme_FF")?.[y] ?? 0);
    }));
    expect(ff.raw.teethLow).toBeCloseTo(low, 6);
    expect(ff.lipUnderTeeth).toBeCloseTo(Math.max(0, low - ff.raw.lowerHigh), 6);
  });

  it("reports missing and mismatched heads rather than falling back to another man", () => {
    const all = loadAll({ needDict: false });
    const absent = "out/work/no-such-checkout/vince-head.film.glb";
    const { lines } = runChecks(all, { heads: { Sal: film.Donnie, Vince: absent } });
    expect(lines).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: expect.stringContaining("Sal's head"), state: "FAIL", detail: expect.stringContaining("sal_cigarClench") }),
      expect.objectContaining({ name: expect.stringContaining("Vince's head"), state: "NOT RUN", detail: expect.stringContaining(absent) }),
      expect.objectContaining({ name: expect.stringContaining("Donnie's head"), state: "NOT RUN", detail: expect.stringContaining("no head is named for Donnie") }),
    ]));
    expect(() => prepareHead("config/showcase.json")).toThrow("config/showcase.json: not a binary glTF");
  });
});

// Mutate only an in-memory GLB header. Never write to the shipped asset.
function brokenRow(fault: string) {
  const buf = readFileSync(film.Donnie);
  const end = 20 + buf.readUInt32LE(12);
  const glb = JSON.parse(buf.subarray(20, end).toString("utf8"));
  const upper = glb.nodes.findIndex((n: { name: string }) => n.name === "teeth_upper");
  const row = glb.nodes[upper];
  const mesh = glb.meshes[row.mesh];
  const parent = glb.nodes.find((n: { children?: number[] }) => n.children?.includes(upper));
  switch (fault) {
    case "missing": row.name = "absent"; break;
    case "invalid": delete mesh.primitives[0].attributes.POSITION; break;
    case "swapped": row.mesh = glb.nodes.find((n: { name: string }) => n.name === "teeth_lower").mesh; break;
    case "detached": parent.children = parent.children.filter((i: number) => i !== upper); break;
    case "translated": row.translation = [0, 1, 0]; break;
    case "misnamed morph": mesh.extras.targetNames[0] = "nonexistent"; break;
    default: throw new Error(fault);
  }
  const json = Buffer.from(JSON.stringify(glb));
  const fixture = Buffer.concat([buf.subarray(0, 20), json, Buffer.alloc((4 - json.length % 4) % 4, 32), buf.subarray(end)]);
  fixture.writeUInt32LE(fixture.length, 8);
  fixture.writeUInt32LE(fixture.length - 20 - (buf.length - end), 12);
  return parseHead(fixture, "fixture.glb");
}

describe("a broken split row cannot be replaced with nearby gums", () => {
  it.each([
    ["missing", "one named upper row"],
    ["invalid", "invalid VEC3 accessor"],
    ["swapped", "its own upper-teeth mesh"],
    ["detached", "not attached beside the head"],
    ["translated", "untransformed siblings"],
    ["misnamed morph", "invalid named morph targets"],
  ])("rejects a %s teeth_upper with the file and reason", (fault, reason) => {
    expect(() => brokenRow(fault)).toThrow(new RegExp("fixture\\.glb: teeth_upper: .*" + reason));
  });

  it("fails when the row has no eligible middle tooth instead of scoring null as zero", () => {
    const { head } = prepareHead(film.Donnie);
    for (let i = head.upperTeethStart; i < head.points; i++) head.positions[3 * i] += 1;
    expect(() => findMouth(head)).toThrow("teeth_upper: no eligible upper teeth");
  });
});
