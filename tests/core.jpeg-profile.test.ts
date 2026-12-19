import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { jpegProfile, textureBytes } from "../src/core/jpeg-profile";
import { tierGlbPaths } from "../src/core/prefetch";
import type { GLTFParser } from "three/examples/jsm/loaders/GLTFLoader.js";

const profile = "c56e1685d888f5edb92fe07f2750f387f8fe8e91b32ff8fb0b56bfbbb9458353";

function* images() {
  for (const tier of ["rough", "film"] as const) for (const path of tierGlbPaths(tier, "public/")) {
    const file = readFileSync(path);
    const end = 20 + file.readUInt32LE(12);
    const json = JSON.parse(file.toString("utf8", 20, end));
    for (const image of json.images ?? []) {
      if (image.mimeType !== "image/jpeg") continue;
      const view = json.bufferViews[image.bufferView];
      const at = end + 8 + (view.byteOffset ?? 0);
      yield file.subarray(at, at + view.byteLength);
    }
  }
}

it("49 measured views change only the ICC sequence number; all 75 ordinary JPEGs keep their original buffer", async () => {
  let changed = 0, ordinary = 0;
  for (const source of images()) {
    const input = Uint8Array.from(source).buffer;
    const result = await textureBytes(input);
    expect(Buffer.from(input).equals(source)).toBe(true);
    const at = source.indexOf("ICC_PROFILE\0");
    if (at < 0) {
      expect(result).toBe(input);
      ordinary++;
      continue;
    }
    expect(source.readUInt16BE(at - 2)).toBe(496);
    expect(source.readUInt16BE(at - 4)).toBe(0xffe2);
    expect(source.readUInt16BE(at + 12)).toBe(0x0001);
    expect(createHash("sha256").update(source.subarray(at + 14, at + 494)).digest("hex")).toBe(profile);
    const expected = Buffer.from(source);
    expected[at + 12] = 1;
    expect(Buffer.from(result).equals(expected)).toBe(true);
    expect(await textureBytes(result)).toBe(result);
    changed++;
  }
  expect({ changed, ordinary }).toEqual({ changed: 49, ordinary: 75 });
});

it("leaves other profiles, bad headers, multipart, damaged scans and truncated input alone", async () => {
  const source = [...images()].find(b => b.includes("ICC_PROFILE\0"))!;
  const at = source.indexOf("ICC_PROFILE\0");
  for (const offset of [0, 4, at - 3, at - 2, at - 1, at, at + 12, at + 13, at + 55, source.length - 10, source.length - 1]) {
    const copy = Uint8Array.from(source);
    copy[offset] ^= 1;
    expect(await textureBytes(copy.buffer)).toBe(copy.buffer);
  }
  for (const size of [0, 1, 2, at + 1, at + 220, source.length - 1]) {
    const copy = Uint8Array.from(source.subarray(0, size));
    expect(await textureBytes(copy.buffer)).toBe(copy.buffer);
  }
});

it("only intercepts embedded JPEG views, leaving the parser's backing bytes intact", async () => {
  const source = [...images()].find(b => b.includes("ICC_PROFILE\0"))!;
  const input = Uint8Array.from(source).buffer;
  const loader = jpegProfile({
    json: { images: [{ mimeType: "image/png", bufferView: 1 }, { mimeType: "image/jpeg", bufferView: 2 }, { mimeType: "image/jpeg", uri: "external.jpg" }] },
    loadBufferView: async (i: number) => { expect(i).toBe(2); return input; },
  } as GLTFParser);
  expect(loader.loadBufferView!(0)).toBeNull();
  expect(loader.loadBufferView!(1)).toBeNull();
  expect(await loader.loadBufferView!(2)).not.toBe(input);
  expect(Buffer.from(input).equals(source)).toBe(true);
});
