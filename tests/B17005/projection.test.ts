import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { allowedGestures, gestureAliases } from "../../src/sound/gesture-approval";
import { bindPrivateList, privateAudio, privateFaces, privateList } from "../../src/sound/gesture-private";
import { readManifest } from "../../src/sound/manifest";

const tool = "../../tools/lib/play-site.mjs";
const { playerAudioList } = await import(tool);
const source = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const ids = privateFaces.map(a => a.id);
const digest = (v: unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex");
const receipt = (raw: typeof source, id: string) => raw.record.voice.find((v: { id: string }) => v.id === id);
const bytes = (url: string) => Uint8Array.from(readFileSync("public/audio/" + url)).buffer;

function project(raw: typeof source) {
  const dir = mkdtempSync(join(tmpdir(), "voice-projection-"));
  try {
    mkdirSync(join(dir, "audio"));
    const path = join(dir, "audio/manifest.json");
    const text = JSON.stringify(raw);
    writeFileSync(path, text);
    let full;
    try {
      full = playerAudioList(dir, readManifest);
    } catch (error) {
      expect(readFileSync(path, "utf8")).toBe(text);
      throw error;
    }
    expect(digest(full)).toBe(digest(raw));
    const compact = JSON.parse(readFileSync(path, "utf8"));
    expect(compact).not.toHaveProperty("record");
    expect(compact).not.toHaveProperty("listenFirst");
    return compact;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function bind(raw: typeof source) {
  const { manifest } = readManifest(raw);
  bindPrivateList(manifest, raw);
  expect(allowedGestures(manifest)).toEqual([]);
  expect(gestureAliases().size).toBe(0);
  return manifest;
}

it("does not add a receipt or approval to a stock list", () => {
  const raw = structuredClone(source);
  for (const id of ids) delete raw.items[id];
  raw.record.voice = raw.record.voice.filter((v: { id: string }) => !ids.includes(v.id as typeof ids[number]));
  const compact = project(raw);
  expect(compact).not.toHaveProperty("privatePair");
  expect(privateList(bind(compact))).toBeUndefined();
});

describe.runIf(ids.some(id => source.items[id]))("installed development pair", () => {
  it("preserves only two validated row hashes in addition to the normal player fields", () => {
    const compact = project(source);
    const { record, listenFirst, ...player } = source;
    const expected = ids.map(id => digest([source.items[id], receipt(source, id)]));
    expect(compact.privatePair).toEqual(expected);
    expect(digest(compact)).toEqual(digest({ ...player, privatePair: expected }));
  });

  it.each(["first", "second"] as const)("full and compact admit the same real %s assets and timing", async set => {
    for (const raw of [source, project(source)]) {
      const manifest = bind(raw);
      expect(await privateList(manifest)).toBe(true);
      const dir = raw.sets[set];
      const resident = new Map<string, ArrayBuffer>(privateFaces.map(a =>
        [a.id, bytes(dir.dir + "/voice/" + a.alias + "." + dir.ext)]));
      const get = (id: string) => resident.get(id);
      const result = await privateAudio(manifest, set, "", get, async url => bytes(url));
      expect(result?.cuts.map(a => a.id)).toEqual(ids);
      for (const a of privateFaces) expect(result?.windows[a.alias]?.endFrame).toBe(a.endFrame);
      for (const timing of [false, true]) {
        const bad = await privateAudio(manifest, set, "", get, async url => {
          const data = bytes(url);
          if (url.endsWith(".json") === timing) new Uint8Array(data)[0] ^= 1;
          return data;
        });
        expect(bad).toBeUndefined();
      }
    }
  });

  it("refuses bad receipts before replacement and at full-list admission", async () => {
    for (const edit of ["missing", "duplicate", "owner", "sets", "mixed", "reuse", "partial"]) {
      const raw = structuredClone(source);
      const v = receipt(raw, "F1.43");
      if (edit === "missing") delete raw.record;
      if (edit === "duplicate") raw.record.voice.push({ piece: "F1.43" });
      if (edit === "owner") v.speaker = "Sal";
      if (edit === "sets") raw.sets.first.dir = "other";
      if (edit === "mixed") raw.privatePair = project(source).privatePair;
      if (edit === "reuse") raw.items["F1.41"] = raw.items["F1.10"];
      if (edit === "partial") delete raw.items["F1.10"];
      expect(() => project(raw), edit).toThrow(/Incomplete player release/);
      expect(await privateList(bind(raw)), edit).not.toBe(true);
    }
  });

  it("rejects missing, mixed, reordered, extra or stale compact evidence and alias reuse", async () => {
    const base = project(source);
    for (const edit of ["missing", "mixed", "swap", "extra", "gain", "timing", "sets", "reuse", "raw-only"]) {
      const raw = structuredClone(base);
      if (edit === "missing") delete raw.privatePair;
      if (edit === "mixed") raw.record = source.record;
      if (edit === "swap") raw.privatePair.reverse();
      if (edit === "extra") raw.privatePair.push(raw.privatePair[0]);
      if (edit === "gain") raw.items["F1.43"].pieces[0].lufs += 1;
      if (edit === "timing") raw.items["F1.10"].timing.sound.from += .001;
      if (edit === "sets") raw.sets.second.dir = "other";
      if (edit === "reuse") raw.items["F1.41"] = raw.items["F1.10"];
      if (edit === "raw-only") raw.items["F1.10"].pieces[0].source = "wrong";
      expect(await privateList(bind(raw)), edit).not.toBe(true);
    }
  });
});
