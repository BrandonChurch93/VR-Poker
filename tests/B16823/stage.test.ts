import { afterEach, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fetchPackedAudio, resetPackCaches } from "../../src/core/packs";
import { actFileOf, forgetActFiles } from "../../src/faces/acts";
import { loadPerformance } from "../../src/faces/store";
import { readManifest } from "../../src/sound/manifest";
import { allowedGestures, matches } from "../../src/sound/gesture-approval";
import { verifyGesture } from "../B16829/inventory";
// @ts-expect-error Node shipping tool
import { writeManifest } from "../../pipeline/sound/lib/ship.mjs";
// @ts-expect-error Node build tool
import { packDistAssets } from "../../tools/pack-assets.mjs";
// @ts-expect-error Node build tool
import { embeddedMembers } from "../../tools/lib/embedded-packs.mjs";
// @ts-expect-error Node mix tool
import { levelLufs, MEASURES } from "../../tools/lib/mixer.mjs";

const id = "F1.43";
const sha = (p: string) => createHash("sha256").update(readFileSync(p)).digest("hex");
const json = (p: string) => JSON.parse(readFileSync(p, "utf8"));
// Keep the CLI's real refusal of already-shipped rows. Give its ROOT an
// isolated, pre-gesture manifest and index, even if all real rows shipped.
function workspace() {
  mkdirSync("out/work", { recursive: true });
  const root = mkdtempSync("out/work/B16823-root-");
  const local = (file: string) => {
    const dest = join(root, file);
    mkdirSync(dirname(dest), { recursive: true });
    return dest;
  };
  for (const file of ["pipeline/sound/gesture-ship.mjs", "pipeline/faces/faces.mjs"])
    copyFileSync(file, local(file));
  for (const file of ["pipeline/sound/lib", "pipeline/sound/facefields.mjs", "pipeline/faces/lib",
    "pipeline/blender", "tools/lib", "config/showcase.json", "script/lines.json", "audio/FORMAT.json",
    ...["phoneme_to_viseme", "moods", "style", "wordless", "row_moods", "own_words"].map(n => "pipeline/faces/" + n + ".json")])
    symlinkSync(resolve(file), local(file));
  const index = json("public/faces/index.json");
  const acts = new Set(Object.keys(index.rows).filter(key => index.rows[key].silent));
  expect(acts.size).toBe(22);
  index.rows = Object.fromEntries(Object.entries(index.rows).filter(([key]) => !/^F1\.\d\d\.[0-9a-f]{64}$/.test(key)));
  writeFileSync(local("public/faces/index.json"), JSON.stringify(index));
  const { note, record } = json("public/audio/manifest.json");
  const voice = record.voice.filter((r: {id: string}) => !acts.has(r.id));
  expect(voice).toHaveLength(635);
  writeManifest(local("public/audio/manifest.json"), { note, ...record, voice });
  const folder = join(root, "out/work");
  mkdirSync(folder, { recursive: true });
  return { root, cut: join(folder, "mock.wav"), meta: join(folder, "mock.json"), out: join(folder, "stage") };
}
const run = (root: string, cut: string, out: string, digest: string) => {
  return spawnSync(process.execPath,
    ["pipeline/sound/gesture-ship.mjs", "--cut", resolve(cut), "--out", resolve(out), "--id", id, "--sha256", digest],
    { cwd: root, encoding: "utf8", timeout: 45000 });
};

afterEach(() => { resetPackCaches(); forgetActFiles(); vi.unstubAllGlobals(); });

it.each([false, true])("offline mock only: both encoded byte ranges and pulse loading, short=%s", async short => {
  // Test fixture ONLY. Decode a shipped Donnie sample to exercise codecs;
  // it is not the requested gesture and must never become an asset.
  const { root, cut, meta, out } = workspace();
  execFileSync("ffmpeg", ["-v", "error", "-i", "public/audio/opus/voice/F1.45.ogg",
    ...(short ? ["-t", "0.36"] : []),
    "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", cut]);
  const source = json("public/audio/opus/voice/F1.45.json");
  const mock = { id, kind: "sound", speaker: "Donnie", model: source.model, piece: "rest9",
    voice_id: source.voice_id, text_sent: "[mock] Test.", seconds: short ? .36 : source.seconds, characters: [], words: null };
  const digest = sha(cut), alias = id + "." + digest;
  console.log("Disposable fixture, not a new take:", root, digest);
  writeFileSync(meta, JSON.stringify(mock));
  const inputs = [cut, meta, "public/faces/" + id + ".json", "public/faces/index.json", "public/audio/manifest.json"];
  const before = inputs.map(sha);
  const cmd = run(root, cut, out, digest);
  expect(cmd.status, cmd.stderr || String(cmd.error)).toBe(0);
  expect(inputs.map(sha)).toEqual(before);
  const receipt = json(join(out, "receipt.json"));
  verifyGesture(out, receipt.proposal);
  for (const [f, h] of Object.entries(receipt.output)) expect(sha(join(out, f))).toBe(h);
  const dist = join(out, "public"), at = (s: string) => join(dist, s);
  const { manifest, problems } = readManifest(json(at("audio/manifest.json")));
  const entry = manifest.items[id]!;
  expect(problems).toEqual([]);
  expect(matches(manifest, receipt.proposal)).toBe(true);
  expect(allowedGestures(manifest, [receipt.proposal])).toEqual([receipt.proposal]);
  expect(allowedGestures(manifest, [])).toEqual([]);
  expect(entry.timing).toMatchObject({ passed: true, words: [] });
  expect(entry.pieces[0]!.file).toBe("voice/" + alias);
  const faces = json(at("faces/index.json")).rows;
  expect(faces[id]).toEqual(json("public/faces/index.json").rows[id]);
  expect(faces[alias]).toMatchObject({ silent: false, man: "Donnie", seconds: entry.pieces[0]!.seconds });
  expect(existsSync(at("faces/" + id + ".json"))).toBe(false);
  // Complete the staged delta with the unchanged face files; only the new
  // audio and its sidecars are in this disposable compact bundle.
  cpSync("public/faces", at("faces"), { recursive: true, force: false,
    filter: file => !file.endsWith("index.json") && !/\.[0-9a-f]{64}\.json$/.test(file) });
  for (const [codec, ext] of [["opus", "ogg"], ["mp3", "mp3"]]) {
    const probe = "audio/" + codec + "/decode-test." + ext;
    copyFileSync("public/" + probe, at(probe));
  }
  const report = packDistAssets({ distDir: dist, commitSha: "b16823mock", compact: true });
  const members = embeddedMembers(dist, true);
  expect(report.packedTimingCount).toBe(2);
  expect(report.packedSidecarCount).toBe(2);
  const requested: string[] = [];
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    const file = url.replace(/^\.\//, "");
    requested.push(file);
    return file.startsWith("packs/") ? new Response(new Uint8Array(readFileSync(at(file)))) : new Response("", { status: 404 });
  });
  expect((await loadPerformance("./faces", id, { manifest }))?.silent).toBe(true);
  const silent = actFileOf(id);
  expect(silent?.silent).toBe(true);
  for (const set of ["first", "second"] as const) {
    const choice = manifest.sets[set]!;
    const base = "audio/" + choice.dir + "/voice/" + alias;
    const media = base + "." + choice.ext;
    const facts = json(at("audio/manifest.json")).record.voice.find((r: { id: string }) => r.id === id).files[choice.dir];
    expect(facts.readBack.pass).toBe(true);
    expect(Number.isFinite(facts.lufs)).toBe(true);
    if (short) {
      const raw = execFileSync("ffmpeg", ["-v", "error", "-i", at(media), "-f", "f32le", "-ac", "1", "-ar", "48000", "-"]);
      const decoded = new Float32Array(Uint8Array.from(raw).buffer);
      expect(decoded.length).toBe(17280);
      const measured = levelLufs([decoded], 48000);
      expect(measured.measure).toBe(MEASURES.whole);
      expect(facts.measure).toBe(measured.measure);
      expect(facts.lufs).toBe(Math.round(measured.lufs * 10) / 10);
      console.log(choice.dir, "B46 LUFS", measured.lufs, "listed", facts.lufs);
    }
    for (const file of [media, base + ".json"]) {
      expect(members.some((m: {file: string}) => m.file === file)).toBe(true);
      const packed = await fetchPackedAudio("./" + file);
      expect(packed && Buffer.from(packed).equals(readFileSync(at(file)))).toBe(true);
    }
    const fields = json(at(base + ".json"));
    expect(fields.timing.cut).toBe(digest.slice(0, 16));
    expect(fields.wordTimes).toEqual([]);
    // Scope the lookup alias to the face reader, not the game's audio manifest.
    const view = { ...manifest, items: { ...manifest.items, [alias]: entry } };
    const loaded = await loadPerformance("./faces", alias, { manifest: view, set });
    expect(loaded).toMatchObject({ id: alias, man: "Donnie", silent: false, timing: { from: "pulses" },
      sound: { level30: fields.level30, bursts: fields.bursts } });
    expect(actFileOf(id)).toBe(silent);
    console.log(choice.dir, "bytes", readFileSync(at(media)).length, "pulse frames", loaded!.frames,
      "bursts", fields.bursts, "level30 samples", fields.level30.length);
  }
  expect(requested.every(f => f.startsWith("packs/"))).toBe(true);
  console.log("Verified compact members", members.length, "receipt", receipt);
}, 60000);

it("rejects stale identity, speaker, voice, words and model before staging", () => {
  const { root, cut, meta, out } = workspace();
  writeFileSync(cut, "not audio");
  const digest = sha(cut), source = json("public/audio/opus/voice/F1.45.json");
  const fixture = { id, speaker: "Donnie", kind: "sound", piece: "rest9", words: null,
    characters: [], model: source.model, voice_id: source.voice_id, text_sent: "mock" };
  for (const [error, bad] of Object.entries({ "wrong model": { model: "invalid" }, "wrong speaker": { speaker: "Sal" },
    "wrong voice": { voice_id: "incorrect" }, "spoken characters": { characters: [{ c: "a" }] },
    "cut digest mismatch": {} })) {
    writeFileSync(meta, JSON.stringify({ ...fixture, ...bad }));
    const r = run(root, cut, out, error === "cut digest mismatch" ? "0".repeat(64) : digest);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain(error);
    expect(existsSync(out)).toBe(false);
  }
}, 60000);
