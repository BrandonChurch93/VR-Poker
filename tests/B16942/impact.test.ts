// Real private packet, not a playable approval. No file or digest is repaired by the reader.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { getFacesPack } from "../../src/core/packs";
import { forgetActFiles, giveActFile } from "../../src/faces/acts";
import { gesturePairReady, installGesturePairs } from "../../src/faces/gesture-pulse";
import { readLaughSound } from "../../src/faces/laugh-sound";
import { readPerformance } from "../../src/faces/performance";
import { loadPerformance } from "../../src/faces/store";
import { allowedGestures, gestureAliases } from "../../src/sound/gesture-approval";
import { readManifest } from "../../src/sound/manifest";
import { alias, delta, face, fixture, grant, json, sha } from "../B16933/packet";
// @ts-expect-error Build-side byte verifier, not a browser import.
import { gesturePcm } from "../../tools/lib/gesture-pcm.mjs";

vi.mock("../../src/core/packs", async original => ({
  ...await original<typeof import("../../src/core/packs")>(), getFacesPack: vi.fn(), needsPacks: async () => false,
}));
const { root, close, catalog } = fixture();
afterAll(close);
afterEach(() => { vi.unstubAllGlobals(); installGesturePairs(); forgetActFiles(); });
const { manifest } = readManifest(catalog);
const baked = json(join(root, face));
const side = (codec: string) => "audio/" + codec + "/voice/" + alias + ".json";
const sidecar = (codec: string) => json(join(root, "public", side(codec)));

it("binds the unmodified stage to both WAVs and the enriched timing bytes", () => {
  const piece = delta.item.pieces[0];
  expect(delta.voice.gainDb).toBe(-.4);
  const checked = gesturePcm(grant, piece, delta.voice, root, config.mix.truePeakMaxDb);
  expect(sha(checked.rawPath)).toBe(grant.cut);
  expect(sha(checked.pcmPath)).toBe(checked.soundSha);
  expect(checked.soundSha).not.toBe(grant.cut);
  expect(baked.made).toMatchObject({ route: "pulses", pcmSha256: checked.soundSha, sound: checked.soundSha.slice(0, 16) });
  const timing = sha(join(root, "public", side("opus")));
  expect(sha(join(root, "public", side("mp3")))).toBe(timing);
  expect(baked.timing).toMatchObject({ from: "pulses", sha: timing.slice(0, 16), file: "public/" + side("opus") });
});

it("rejects the old unmarked bake, a raw repin and a changed PCM tail on the actual row", async () => {
  const stamp = baked.made.pcmSha256 as string;
  for (const made of [
    { ...baked.made, pcmSha256: undefined },
    { ...baked.made, sound: grant.cut.slice(0, 16) },
    { ...baked.made, pcmSha256: stamp.slice(0, -1) + "b" },
  ]) {
    vi.mocked(getFacesPack).mockResolvedValue({ v: 1, rows: { [alias]: { ...baked, made } }, index: null, sidecars: {} });
    expect(await loadPerformance("/faces", alias)).toBeNull();
  }
});

it.each(["packed", "loose"])("%s: reads the staged pulse without a grant or audio lookup; inspects either codec explicitly", async route => {
  const packed = route === "packed";
  vi.mocked(getFacesPack).mockResolvedValue(packed ? {
    v: 1, rows: { [alias]: baked }, index: null, sidecars: { [side("opus")]: sidecar("opus"), [side("mp3")]: sidecar("mp3") },
  } : null);
  const requests: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => {
    requests.push(url);
    return new Response(readFileSync(join(root, "public", url), "utf8"));
  });
  const pulse = await loadPerformance("/faces", alias);
  expect(pulse).toMatchObject({ id: alias, man: "Donnie", silent: false, frames: 39, words: [] });
  expect(pulse!.sound).toBeUndefined();
  const path = "/faces/" + alias + ".json";
  expect(requests).toEqual(packed ? [] : [path]);
  for (const [set, codec] of [["first", "opus"], ["second", "mp3"]] as const) {
    const inspected = await loadPerformance("/faces", alias, { manifest, set });
    const expected = readLaughSound(sidecar(codec));
    expect(expected?.bursts.length).toBeGreaterThan(0);
    expect(inspected?.sound).toEqual(expected);
  }
  expect(requests).toEqual(packed ? [] : [path, path, "/" + side("opus"), path, "/" + side("mp3")]);
  expect(allowedGestures(manifest)).toEqual([]);
  expect(gestureAliases().size).toBe(0);
  const act = readPerformance(json("public/faces/" + grant.id + ".json"));
  expect(act).toMatchObject({ id: grant.id, man: "Donnie", silent: true });
  giveActFile(act);
  installGesturePairs(new Map([[grant.id, act], [alias, pulse]]));
  expect(gesturePairReady(grant.id)).toBe(false);
});
