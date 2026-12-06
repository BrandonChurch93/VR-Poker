import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

function readImageDims(glbPath: string): Array<{ name: string; width: number; height: number; levels: number; mb: number }> {
  const buf = fs.readFileSync(glbPath);
  const jlen = buf.readUInt32LE(12);
  const g = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8"));
  const blen = buf.readUInt32LE(20 + jlen);
  const bin = buf.subarray(28 + jlen, 28 + jlen + blen);
  const out: Array<{ name: string; width: number; height: number; levels: number; mb: number }> = [];
  for (const img of g.images ?? []) {
    const bv = g.bufferViews[img.bufferView];
    const off = bv.byteOffset ?? 0;
    const raw = bin.subarray(off, off + bv.byteLength);
    let width = 0;
    let height = 0;
    if (raw[0] === 0x89 && raw[1] === 0x50) {
      width = raw.readUInt32BE(16);
      height = raw.readUInt32BE(20);
    } else if (raw[0] === 0xff && raw[1] === 0xd8) {
      let i = 2;
      while (i < raw.length - 8) {
        if (raw[i] !== 0xff) { i++; continue; }
        const m = raw[i + 1];
        if (m === 0xc0 || m === 0xc2) {
          height = raw.readUInt16BE(i + 5);
          width = raw.readUInt16BE(i + 7);
          break;
        }
        i += 2 + raw.readUInt16BE(i + 2);
      }
    }
    const levels = Math.floor(Math.log2(Math.max(1, width, height))) + 1;
    const mb = +(width * height * 4 * (4 / 3) / (1024 * 1024)).toFixed(2);
    out.push({ name: img.name ?? "", width, height, levels, mb });
  }
  return out;
}

describe("B1671 (2): Sal rough head albedo card row (1024x1024, 11 levels, 5.33 MB; film keeps 2048)", () => {
  it("sal-head.rough.glb carries sal_mended_albedo_rough at 1024x1024 (11 levels, 5.33 MB) and sal-head.film.glb keeps 2048x2048", () => {
    const roughPath = path.resolve("public/assets/men/sal-head.rough.glb");
    const filmPath = path.resolve("public/assets/men/sal-head.film.glb");
    const roughImgs = readImageDims(roughPath);
    const filmImgs = readImageDims(filmPath);
    const rAlb = roughImgs.find((i) => i.name === "sal_mended_albedo_rough");
    const fAlb = filmImgs.find((i) => i.name.includes("albedo"));
    console.log("MEASURED B1671 (2) rough albedo:", rAlb, "| film albedo:", fAlb);
    expect(rAlb).toBeDefined();
    expect(rAlb!.width).toBe(1024);
    expect(rAlb!.height).toBe(1024);
    expect(rAlb!.levels).toBe(11);
    expect(rAlb!.mb).toBe(5.33);
    expect(fAlb).toBeDefined();
    expect(fAlb!.width).toBe(2048);
    expect(fAlb!.height).toBe(2048);
  });
});
