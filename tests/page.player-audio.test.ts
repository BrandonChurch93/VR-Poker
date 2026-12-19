import { linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readManifest, urlOfProbe } from "../src/sound/manifest";
// @ts-expect-error Node release tool.
import { playerAudioList } from "../tools/lib/play-site.mjs";
// @ts-expect-error Node host checker.
import { soundRow } from "../tools/hostcheck.mjs";

const roots: string[] = [];
const raw = readFileSync("public/audio/manifest.json", "utf8");
const fixture = (text: string) => {
  const dir = mkdtempSync(join(tmpdir(), "vrp-player-audio-"));
  roots.push(dir);
  mkdirSync(join(dir, "audio"));
  const path = join(dir, "audio/manifest.json");
  const original = join(dir, "source.json");
  writeFileSync(original, text);
  linkSync(original, path);
  return { dir, path, original };
};
afterEach(() => {
  while (roots.length) rmSync(roots.pop()!, { recursive: true, force: true });
});

describe("the player sound list", () => {
  it("keeps both decoders, every piece and the exact line timings without editing a linked source", () => {
    const { dir, path, original } = fixture(raw);
    const full = playerAudioList(dir, readManifest);
    expect(readFileSync(original, "utf8")).toBe(raw);
    expect(statSync(path).ino).not.toBe(statSync(original).ino);
    const text = readFileSync(path, "utf8");
    const served = JSON.parse(text);
    const { record, listenFirst, ...expected } = JSON.parse(raw);
    expect(text).toBe(JSON.stringify(expected));
    expect(full.record).toEqual(record);
    expect(full.listenFirst).toEqual(listenFirst);
    const before = readManifest(full);
    expect(before.problems).toEqual([]);
    const after = readManifest(served);
    expect(after).toEqual(before);
    expect(urlOfProbe(after.manifest, "first", "audio/manifest.json")).toBe("audio/opus/decode-test.ogg");
    expect(urlOfProbe(after.manifest, "second", "audio/manifest.json")).toBe("audio/mp3/decode-test.mp3");

    const files = readdirSync("public/audio", { recursive: true }).map((file) => ({ file: "audio/" + file }));
    expect(soundRow(served, files, { strict: true }).pass).toBe(true);
    expect(soundRow(full, files, { strict: true }).pass).toBe(true);
    const timing = files.find(({ file }) => file.startsWith("audio/mp3/voice/") && file.endsWith(".json"))!;
    expect(soundRow(full, files.filter((f) => f !== timing), { strict: true })).toMatchObject({
      pass: false, missing: [timing.file],
    });
  });

  it("keeps new runtime fields even when the page reader does not know them yet", () => {
    const { dir, path } = fixture(JSON.stringify({ ...JSON.parse(raw), newField: { record: false } }));
    playerAudioList(dir, readManifest);
    expect(JSON.parse(readFileSync(path, "utf8")).newField).toEqual({ record: false });
  });

  it.each(["bad JSON", "missing set", "empty items", "invalid piece"])("refuses %s before replacing the list", (fault) => {
    const list = JSON.parse(raw);
    if (fault === "missing set") delete list.sets.second;
    if (fault === "empty items") list.items = {};
    if (fault === "invalid piece") list.items.broken = { kind: "line", pieces: [{ file: "voice/broken", seconds: 0 }] };
    const text = fault === "bad JSON" ? "{" : JSON.stringify(list);
    const { dir, path, original } = fixture(text);
    expect(() => playerAudioList(dir, readManifest)).toThrow();
    expect(statSync(path).ino).toBe(statSync(original).ino);
    expect(readFileSync(path, "utf8")).toBe(text);
  });
});
