import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import script from "../../script/moments.json";
// @ts-expect-error Node build tool
import { packDistAssets } from "../../tools/pack-assets.mjs";

// Use the shipped inputs and keep both builds in memory. In the second
// build, exercise a manifest override without changing the actual list.
const fixture = vi.hoisted(() => ({ root: "farewell-fixture", output: new Map<string, Buffer>(), defer: false }));
vi.mock("node:fs", async original => {
  const fs = await original<typeof import("node:fs")>();
  const input = (p: string | URL) => typeof p === "string" && p.startsWith(fixture.root)
    ? "public" + p.slice(fixture.root.length) : p;
  return {
    ...fs,
    mkdirSync() {},
    existsSync: (p: string) => fs.existsSync(input(p)),
    readFileSync: (p: string | URL, enc?: BufferEncoding) => {
      if (fixture.defer && p === join(fixture.root, "audio/manifest.json")) {
        const manifest = JSON.parse(fs.readFileSync(input(p), "utf8"));
        manifest.items["E9.03"].firstLoad = false;
        return JSON.stringify(manifest);
      }
      return fs.readFileSync(input(p), enc);
    },
    readdirSync: (p: string) => fs.readdirSync(input(p)),
    statSync: (p: string) => fixture.output.has(p) ? { size: fixture.output.get(p)!.length } : fs.statSync(input(p)),
    writeFileSync: (p: string, data: Buffer | string) => {
      if (!p.startsWith(fixture.root)) throw new Error(p);
      fixture.output.set(p, Buffer.from(data));
    },
  };
});

const farewell = script.moments.find(m => m.id === "E9.m02")!.entries.map(e => e.id);
const read = (path: string) => fixture.output.get(join(fixture.root, path))!;
it.each([false, true])("keeps only the ordinary Leave exchange with each welcome (explicit deferral: %s)", defer => {
  fixture.defer = defer;
  const packed = packDistAssets({ distDir: fixture.root, compact: true, commitSha: "fixture" });
  const index = JSON.parse(read(packed.audioIndexRel).toString());
  expect(farewell).toEqual(["E9.03", "E9.04", "E9.05"]);
  expect([index.openingPacks, index.firstLoadPacks]).toEqual([2, 4]);
  for (const [dir, ext] of [["opus", "ogg"], ["mp3", "mp3"]]) {
    const key = (id: string) => "audio/" + dir + "/voice/" + id + "." + ext;
    const group = (id: string) => index.entries[key(id)][0];
    const welcome = group("A1.01");
    expect(group("E9.01")).toBe(group("D1.01"));
    expect(group("E9.01")).not.toBe(welcome);
    for (const id of farewell) {
      const [n, start, length] = index.entries[key(id)];
      if (defer && id === "E9.03") expect(n).toBeGreaterThan(group("G3.07"));
      else expect(n, key(id)).toBe(welcome);
      const slice = read(index.packs[n]).subarray(start, start + length);
      expect(slice.equals(readFileSync(join("public", key(id))))).toBe(true);
    }
  }
});
