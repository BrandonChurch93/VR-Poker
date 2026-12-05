// ONE SET OF SHEETS FOR BOTH HANDS (ruling B1043, 3; the packer's ledger B1019, place 1). The rough tier's two hand
// files carry the same sheets; the page gives the right hand the left's (src/hands/built.ts, shareHandSheets) so the
// card holds one set. That holds only while the bytes are the same: this test holds them the same, and holds the
// rule that a picture that differs is not shared.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { shareHandSheets } from "../src/hands/built";

const SHEETS = ["rough_sheet_colour", "rough_sheet_normal", "rough_sheet_orm", "rough_sheet_shine", "rough_sheet_shine_colour"];

/** The pictures inside a GLB: name, bytes' sha256, and the size the PNG's own header gives. */
const picturesOf = (file: string): Map<string, { sha: string; bytes: number; width: number; height: number }> => {
  const buf = readFileSync(file);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8")) as { images?: { name?: string; bufferView: number }[]; bufferViews: { byteOffset?: number; byteLength: number }[] };
  const bin = buf.subarray(20 + jsonLen + 8);
  const out = new Map<string, { sha: string; bytes: number; width: number; height: number }>();
  for (const im of json.images ?? []) {
    const v = json.bufferViews[im.bufferView]!;
    const bytes = bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength);
    out.set(im.name ?? "", { sha: createHash("sha256").update(bytes).digest("hex"), bytes: bytes.length, width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) });
  }
  return out;
};

const tex = (name: string, width = 1280, height = 768): THREE.Texture => {
  const t = new THREE.Texture({ width, height } as unknown as HTMLImageElement);
  t.name = name;
  t.flipY = false;
  return t;
};
/** A hand as the loader gives it: a hand's shape and its shadow's on one material, and (the left) the watch's dial. */
const hand = (dial: boolean): { root: THREE.Group; mat: THREE.MeshPhysicalMaterial; dial?: THREE.MeshStandardMaterial } => {
  const root = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({ map: tex("rough_sheet_colour"), normalMap: tex("rough_sheet_normal"), specularIntensityMap: tex("rough_sheet_shine", 4, 4), specularColorMap: tex("rough_sheet_shine_colour", 4, 4) });
  mat.name = "hand_rough";
  // the loader gives rough and metal one picture in two slots
  mat.roughnessMap = mat.metalnessMap = tex("rough_sheet_orm");
  root.add(new THREE.Mesh(new THREE.BufferGeometry(), mat), new THREE.Mesh(new THREE.BufferGeometry(), mat));
  if (!dial) return { root, mat };
  const face = new THREE.MeshStandardMaterial({ map: tex("watch_dial", 512, 512) });
  face.name = "watch_dial";
  root.add(new THREE.Mesh(new THREE.BufferGeometry(), face));
  return { root, mat, dial: face };
};

describe("one set of sheets for both hands on the rough tier (B1043, 3)", () => {
  it("the left and right rough files carry the same bytes for each sheet", () => {
    const left = picturesOf("public/models/hands/left-hand.rough.glb"), right = picturesOf("public/models/hands/right-hand.rough.glb");
    const rows: string[] = [];
    for (const name of SHEETS) {
      const a = left.get(name), b = right.get(name);
      expect(a, `left: ${name}`).toBeDefined();
      expect(b, `right: ${name}`).toBeDefined();
      expect(b!.sha, `${name}: the right file's bytes are the left's`).toBe(a!.sha);
      rows.push(`${name} ${a!.width}x${a!.height} ${a!.bytes} B ${a!.sha.slice(0, 16)}`);
    }
    console.log(`[sheets] the same in both rough files: ${rows.join("; ")}`);
  });

  it("the right hand takes the left's five pictures, its own are let go, and the left's are untouched", () => {
    const left = hand(true), right = hand(false);
    const own = [right.mat.map!, right.mat.normalMap!, right.mat.roughnessMap!, right.mat.specularIntensityMap!, right.mat.specularColorMap!];
    const gone = new Set<THREE.Texture>();
    for (const t of own) t.addEventListener("dispose", () => gone.add(t));
    const leftGone: string[] = [];
    for (const t of [left.mat.map!, left.mat.normalMap!, left.mat.roughnessMap!, left.dial!.map!]) t.addEventListener("dispose", () => leftGone.push(t.name));
    // six slots hold five pictures: rough and metal are one
    expect(shareHandSheets(left.root, right.root)).toBe(6);
    expect(right.mat.map).toBe(left.mat.map);
    expect(right.mat.normalMap).toBe(left.mat.normalMap);
    expect(right.mat.roughnessMap).toBe(left.mat.roughnessMap);
    expect(right.mat.metalnessMap).toBe(left.mat.metalnessMap);
    expect(right.mat.specularIntensityMap).toBe(left.mat.specularIntensityMap);
    expect(right.mat.specularColorMap).toBe(left.mat.specularColorMap);
    expect(gone.size, "the right hand's own five pictures were let go").toBe(5);
    expect(leftGone, "none of the left's").toEqual([]);
    // a second call finds nothing left to share
    expect(shareHandSheets(left.root, right.root)).toBe(0);
  });

  it("a picture that differs in name, size or a setting, or a material by another name, is not shared", () => {
    const left = hand(true);
    const named = hand(false);
    named.mat.map!.name = "another_colour";
    expect(shareHandSheets(left.root, named.root)).toBe(5);
    expect(named.mat.map).not.toBe(left.mat.map);
    const sized = hand(false);
    sized.mat.normalMap = tex("rough_sheet_normal", 1024, 768);
    expect(shareHandSheets(left.root, sized.root)).toBe(5);
    expect(sized.mat.normalMap).not.toBe(left.mat.normalMap);
    const set = hand(false);
    set.mat.map!.colorSpace = THREE.SRGBColorSpace;
    expect(shareHandSheets(left.root, set.root)).toBe(5);
    expect(set.mat.map).not.toBe(left.mat.map);
    const other = hand(false);
    other.mat.name = "hand_other";
    expect(shareHandSheets(left.root, other.root)).toBe(0);
    const nameless = hand(false);
    nameless.mat.map!.name = "";
    left.mat.map!.name = "";
    expect(shareHandSheets(left.root, nameless.root)).toBe(5);
    expect(nameless.mat.map).not.toBe(left.mat.map);
  });
});
