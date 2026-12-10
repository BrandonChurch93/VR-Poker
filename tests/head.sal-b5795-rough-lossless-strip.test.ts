/**
 * B5795 — Lossless dead-byte strip on `sal-head.rough.glb` (bars from B5789 `ae489e018`).
 *
 * Bars (none eased):
 *   1. Every accessor 0..N-1 (base bufferView + sparse.indices + sparse.values) has
 *      identical decoded byte length and sha256 to build 428e15ea (0 B changed).
 *   2. Every embedded image 0..6 has identical byte length, mimeType, and sha256
 *      to build 428e15ea (0 B changed, 0 pixel change).
 *   3. File size <= 3,341,200 B (forecast ~3,341,140 B, ~56,060 B under 3,397,200 B cap).
 *   4. Zero unreferenced bufferViews and zero BIN gaps > 3 B alignment padding.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const REF_ROUGH_BLOB = "446491058ca6b9be9f76ff84e7997fdb84e8c3fb"; // 428e15ea sal-head.rough.glb
const CUR_ROUGH_PATH = resolve("public/assets/men/sal-head.rough.glb");
const SIZE_CAP = 3_341_200;

interface ParsedGlb {
  size: number;
  json: any;
  bin: Buffer;
}

function parseGlb(buf: Buffer): ParsedGlb {
  const jlen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8"));
  const blen = buf.readUInt32LE(20 + jlen);
  const bin = buf.subarray(28 + jlen, 28 + jlen + blen);
  return { size: buf.length, json, bin };
}

function sha256(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

function sliceBv(g: ParsedGlb, bvIdx: number): Buffer {
  const bv = g.json.bufferViews[bvIdx];
  const off = bv.byteOffset ?? 0;
  return g.bin.subarray(off, off + bv.byteLength);
}

describe("B5795 lossless dead-byte strip on sal-head.rough.glb", () => {
  const refBuf = execFileSync("git", ["cat-file", "blob", REF_ROUGH_BLOB], { maxBuffer: 20 * 1024 * 1024 });
  const curBuf = readFileSync(CUR_ROUGH_PATH);
  const ref = parseGlb(refBuf);
  const cur = parseGlb(curBuf);

  it("Bar 1: every accessor (base + sparse indices/values) is byte-for-byte identical to 428e15ea", () => {
    expect(cur.json.accessors.length).toBe(ref.json.accessors.length);
    for (let i = 0; i < ref.json.accessors.length; i++) {
      const ra = ref.json.accessors[i];
      const ca = cur.json.accessors[i];
      expect(ca.count, `acc[${i}].count`).toBe(ra.count);
      expect(ca.componentType, `acc[${i}].componentType`).toBe(ra.componentType);
      expect(ca.type, `acc[${i}].type`).toBe(ra.type);
      expect(ca.byteOffset ?? 0, `acc[${i}].byteOffset`).toBe(ra.byteOffset ?? 0);
      if (ra.bufferView !== undefined) {
        const rb = sliceBv(ref, ra.bufferView);
        const cb = sliceBv(cur, ca.bufferView);
        expect(cb.length, `acc[${i}] base bv len`).toBe(rb.length);
        expect(sha256(cb), `acc[${i}] base bv sha256`).toBe(sha256(rb));
      }
      if (ra.sparse) {
        expect(ca.sparse.count, `acc[${i}].sparse.count`).toBe(ra.sparse.count);
        const rIdx = sliceBv(ref, ra.sparse.indices.bufferView);
        const cIdx = sliceBv(cur, ca.sparse.indices.bufferView);
        expect(cIdx.length, `acc[${i}] sparse.indices len`).toBe(rIdx.length);
        expect(sha256(cIdx), `acc[${i}] sparse.indices sha256`).toBe(sha256(rIdx));
        const rVal = sliceBv(ref, ra.sparse.values.bufferView);
        const cVal = sliceBv(cur, ca.sparse.values.bufferView);
        expect(cVal.length, `acc[${i}] sparse.values len`).toBe(rVal.length);
        expect(sha256(cVal), `acc[${i}] sparse.values sha256`).toBe(sha256(rVal));
      }
    }
    console.log(`MEASURED B5795 Bar 1: ${cur.json.accessors.length} accessors 100% byte-identical (0 B changed)`);
  });

  it("Bar 2: every embedded image is byte-for-byte identical to 428e15ea", () => {
    expect(cur.json.images.length).toBe(ref.json.images.length);
    for (let i = 0; i < ref.json.images.length; i++) {
      const ri = ref.json.images[i];
      const ci = cur.json.images[i];
      expect(ci.mimeType, `img[${i}].mimeType`).toBe(ri.mimeType);
      const rb = sliceBv(ref, ri.bufferView);
      const cb = sliceBv(cur, ci.bufferView);
      expect(cb.length, `img[${i}] len`).toBe(rb.length);
      expect(sha256(cb), `img[${i}] sha256`).toBe(sha256(rb));
    }
    console.log(`MEASURED B5795 Bar 2: ${cur.json.images.length} images 100% byte-identical (0 B changed)`);
  });

  it("Bar 3: sal-head.rough.glb size <= 3,341,200 B", () => {
    console.log(`MEASURED B5795 Bar 3: size=${cur.size} B (saved ${ref.size - cur.size} B vs 428e15ea ${ref.size} B; cap ${SIZE_CAP} B)`);
    expect(cur.size).toBeLessThanOrEqual(SIZE_CAP);
  });

  it("Bar 4: zero unreferenced bufferViews and zero BIN gaps > 3 B", () => {
    const used = new Set<number>();
    for (const im of cur.json.images ?? []) if (im.bufferView !== undefined) used.add(im.bufferView);
    for (const a of cur.json.accessors ?? []) {
      if (a.bufferView !== undefined) used.add(a.bufferView);
      if (a.sparse) {
        used.add(a.sparse.indices.bufferView);
        used.add(a.sparse.values.bufferView);
      }
    }
    const unref = cur.json.bufferViews.length - used.size;
    const intervals = cur.json.bufferViews
      .map((bv: any) => [bv.byteOffset ?? 0, (bv.byteOffset ?? 0) + bv.byteLength] as [number, number])
      .sort((a: [number, number], b: [number, number]) => a[0] - b[0]);
    let maxGap = 0;
    let cursor = 0;
    for (const [s, e] of intervals) {
      if (s > cursor) maxGap = Math.max(maxGap, s - cursor);
      cursor = Math.max(cursor, e);
    }
    if (cur.bin.length > cursor) maxGap = Math.max(maxGap, cur.bin.length - cursor);
    console.log(`MEASURED B5795 Bar 4: unreferenced_bvs=${unref} max_bin_gap=${maxGap} B (total bvs=${cur.json.bufferViews.length})`);
    expect(unref).toBe(0);
    expect(maxGap).toBeLessThanOrEqual(3);
  });
});
