import { afterAll, expect, it, vi } from "vitest";
import { resolve } from "node:path";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { forgetActFiles, giveActFile } from "../../src/faces/acts";
import { readPerformance } from "../../src/faces/performance";
import { loadPerformance } from "../../src/faces/store";
import { getFacesPack } from "../../src/core/packs";
import { readManifest } from "../../src/sound/manifest";
import { allowedGestures, gestureAliases } from "../../src/sound/gesture-approval";
import { liveGestures } from "../../src/sound/wordless";
import { verifyGesture } from "../B16829/inventory";
// @ts-expect-error offline PCM verifier
import { gesturePcm } from "../../tools/lib/gesture-pcm.mjs";
import { alias, base, delta, face, fixture, grant, json, sha } from "./packet";

vi.mock("../../src/core/packs", async importOriginal => ({
  ...await importOriginal<typeof import("../../src/core/packs")>(), getFacesPack: vi.fn(),
}));
const { root, close, catalog } = fixture();
afterAll(() => { close(); forgetActFiles(); });
const { manifest, problems } = readManifest(catalog);
const baked = json(base + face);
it("adds a listen-first record privately, no authority", () => {
  expect(problems).toEqual([]);
  expect(delta.listenFirst.why.join(" ")).toContain("listening unknown");
  expect(allowedGestures(manifest)).toEqual([]);
  expect(gestureAliases().size).toBe(0);
  expect(liveGestures(manifest,config,()=>true)).toBeUndefined();
  expect(allowedGestures(manifest,[grant])).toEqual([grant]);
  expect(allowedGestures(manifest,[grant,grant])).toEqual([]);
});
it("binds raw to exact levelled PCM, not the other way round", () => {
  const piece = delta.item.pieces[0];
  const verify = (p = piece,v = delta.voice) => gesturePcm(grant,p,v,resolve(root),config.mix.truePeakMaxDb);
  const pcm = verify();
  expect(pcm.soundSha).not.toBe(grant.cut);
  expect(baked.made.sound).toBe(pcm.soundSha.slice(0,16));
  expect(() => verify({...piece,file:"voice/F1.42."+pcm.soundSha})).toThrow();
  expect(() => verify(piece,{...delta.voice,gainDb:-.3})).toThrow();
  expect(baked.timing.sha).toBe(sha(base+delta.voice.files.opus.timing).slice(0,16));
  expect(baked.timing.sha).not.toBe(sha("audio/voice/cuts/F1.42.json").slice(0,16));
});
it("B16919 inventory rejects the levelled path", () => {
  expect(() => verifyGesture(root,grant)).toThrow(/levelled/);
});
it("B16919 actual pack reader rejects the levelled bake, independently of metadata", async () => {
  expect(readPerformance(baked)?.id).toBe(alias);
  const pack = vi.mocked(getFacesPack);
  pack.mockResolvedValue({ rows:{ [alias]:baked } } as unknown as Awaited<ReturnType<typeof getFacesPack>>);
  expect(await loadPerformance("/faces",alias)).toBeNull();
  expect(pack).toHaveBeenCalled();
  // Counterfactual ONLY: isolate the exact reader predicate; never persist this false stamp.
  const control = {...baked,made:{...baked.made,sound:grant.cut.slice(0,16)}};
  pack.mockResolvedValue({ rows:{ [alias]:control } } as unknown as Awaited<ReturnType<typeof getFacesPack>>);
  expect((await loadPerformance("/faces",alias))?.id).toBe(alias);
});
it("offers only the fresh direct hit once under an explicit in-memory selection", () => {
  giveActFile(readPerformance(json("public/faces/F1.42.json"))!);
  const point: [number,number,number] = [.2,1.01,-.4];
  for (const mode of ["fresh","old","cold","mute","speech","other"]) {
    const g = liveGestures(manifest,config,()=>mode !== "cold",[grant])!;
    const w = emptyWorld(config,16933,"live");
    w.tick = 400;
    w.ui.screen = "seated";
    w.game.started = true;
    const s = w.men.Donnie;
    s.headDrawn = { p:point, q:[0,0,0,1], halfM:[.1,.1,.1], radiusM:.1, mouth:point };
    expect(g.read(w,true)).toBeUndefined();
    s.startledAt = mode === "old" ? 350 : 400;
    if (mode === "speech") s.lineId = "F1.29";
    w.things.happened = [{what:"hit",on:mode === "other" ? "Sal" : "Donnie",id:"die",speed:2,at:point}];
    g.step(w);
    w.tick++;
    const row = g.read(w,mode !== "mute");
    if (mode === "fresh") {
      expect(row).toMatchObject({id:"F1.42",tick:400,source:"Donnie.mouth"});
      expect(g.matchesFile(row!,"voice/"+alias)).toBe(true);
    } else expect(row,mode).toBeUndefined();
    expect(g.read(w,true)).toBeUndefined();
  }
});
