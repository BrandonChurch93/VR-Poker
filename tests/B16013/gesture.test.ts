// B15970 hand 1, move at 6199. Model occupied decode slots, not a replay
// or a claim that the recorded hand lost audio. Only the device graph is fake.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { isPackedAudioReady, prefetchDeferredPacks, resetPackCaches } from "../../src/core/packs";
import { beginDeferredFaces, clearManifestCache, deferFaces, isFaceLineReady,
  loadFaceIndex, loadPerformances } from "../../src/faces/store";
import { hisRow, wordlessWanted } from "../../src/faces/wordless";
import { talkJoin } from "../../src/talk/system";
import { createSound } from "../../src/sound";
import type { Manifest } from "../../src/sound/manifest";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";

afterEach(() => {
  deferFaces(false); clearManifestCache(); resetPackCaches(); vi.unstubAllGlobals(); vi.restoreAllMocks();
});
const id = "F1.29", early = "E1.01", fx = "cards.deal";
const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");
const json = (name: string) => JSON.parse(readFileSync(name + ".json", "utf8"));
const { sets, items }: Manifest = json("public/audio/manifest");
const manifest = { version: 1, sets, items: Object.fromEntries(
  [early, "A2.01", fx, id].map(k => [k, items[k]])) };
// Reduced opening, full later Opus packs in tools/pack-assets order.
const leads = new Map(json("script/moments").moments.map((m: {id:string; entries:{id:string}[]}) =>
  [m.id, m.entries[0]?.id]));
const purchases = new Set(json("script/shop_events").events
  .filter((r: {moment:string; event:string}) => r.moment && /^(buy\.|use\.[^.]+\.catch\.)/.test(r.event))
  .map((r: {moment:string}) => leads.get(r.moment)));
const files = (key: string) => items[key].pieces.map(p => p.file);
const later = (paid: boolean) => Object.keys(items).filter(k => items[k].kind === "line" &&
  items[k].firstLoad !== false && !/^([ABC]|D[145]\.|E[1239]\.)/.test(k) && purchases.has(k) === paid)
  .flatMap(files).sort((a,b) => (a+".ogg").localeCompare(b+".ogg"));
const packs = ["probe","welcome","first","effects","audio-4.9d7c64c0","audio-5.b5a218a3"].map(k => "packs/"+k+".bin");
const entries: Record<string, number[]> = {};
const names = new Map<string,string>();
const data = [[sets.first!.probe], files(early), files("A2.01"), files(fx), later(true), later(false)]
  .map((group,i) => {
    let at = 0;
    return Uint8Array.from(Buffer.concat(group.map(file => {
      const key = "audio/opus/"+file+".ogg", b = readFileSync("public/"+key);
      entries[key] = [i, at, b.length]; at += b.length;
      names.set(sha(b),file);
      return b;
    })));
  });
const decoded = new Map<string,Float32Array>();
async function check(mode: "direct"|"none"|"missing"|"capture"|"exit"|"live") {
  expect([data[4].length,sha(data[4]).slice(0,8)]).toEqual([709139,"9d7c64c0"]);
  expect([data[5].length,sha(data[5])]).toEqual([4900840,"b5a218a32f8e789dafa08c67e52560480c592da744a4d9d5cea3a24094ee6759"]);
  let open!: () => void;
  const barrier = new Promise<void>(done => { open = done; });
  const index = json("public/faces/index"), rows = { [early]: index.rows[early], [id]: index.rows[id] };
  const sidecars = { ["audio/opus/voice/"+id+".json"]: json("public/audio/opus/voice/"+id) };
  const requests: string[] = [], blocked: string[] = [];
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    const path = url.replace(/^\.\//,"");
    requests.push(path);
    if (path === "audio/manifest.json") return Response.json(manifest);
    if (path === "packs/manifest.json") return Response.json({ v:1, compact:true, faces:"early.json",
      facesLater:"late.json", audioIndex:"index", audioPacks:packs });
    if (path === "early.json") return Response.json({ v:1, index:{ ...index,rows },
      rows:{ [early]:json("public/faces/"+early) }, sidecars });
    if (path === "late.json") return Response.json({ v:1, rows:{ [id]:json("public/faces/"+id) }, sidecars:{} });
    if (path === "index") return Response.json({ v:1, entries, packs, openingPacks:2,
      firstLoadPacks:4, laterVoicePacks:[4,5], purchaseVoicePacks:[4] });
    if (path === packs[5] && mode === "missing") await barrier;
    if (!packs.includes(path)) throw Error(path);
    return new Response(data[packs.indexOf(path)]);
  });
  const audio = new FakeAudio(), voices = new Set<unknown>();
  const page = createSound({ makeAudio: () => audio, decode: async bytes => {
    const input = new Uint8Array(bytes), hash = sha(input), name = names.get(hash)!;
    let pcm = decoded.get(hash);
    if (!pcm) {
      const raw = execFileSync("ffmpeg", ["-v","error","-xerror","-threads","1","-i","pipe:0",
        "-ac","1","-ar","48000","-f","f32le","pipe:1"], { input, maxBuffer: 8*1024*1024 });
      pcm = new Float32Array(Uint8Array.from(raw).buffer);
      decoded.set(hash,pcm);
    }
    const buffer = { duration:pcm.length/48000, length:pcm.length, sampleRate:48000,
      numberOfChannels:1, getChannelData:() => pcm };
    if (name.startsWith("sfx/cards.deal.")) { blocked.push(name); await barrier; }
    if (name === "voice/"+id) {
      if (pcm.length !== 48480) throw Error("unexpected F1.29 PCM");
      voices.add(buffer);
    }
    return buffer;
  } }, { shipped:true });
  expect((await page.prepare({ deferLoad:true })).state).toBe("ready");
  const warm = prefetchDeferredPacks("./","first-night","first");
  const loader = page.parts().loader!;
  const resident = vi.spyOn(loader,"readFarewell");
  const w = emptyWorld(config,17,mode === "capture" ? "capture" : "live");
  const ctx = { config, clock:clockNumbers(), random:createRandom(w.seed) };
  const reader = vi.fn(wordlessWanted);
  page.setSoundsWanted(reader);
  page.setExtraLineReady(isFaceLineReady);
  talkJoin({ lineReady:page.lineReady, lineSeconds:page.lineSeconds }).system.init(w,ctx);
  w.men.Vince.nextBusinessAt = Number.MAX_SAFE_INTEGER;
  const step = () => {
    const row = hisRow(w,"Vince",w.tick+1,ctx,undefined);
    w.game.happenings = []; ++w.tick;
    return row;
  };
  const draw = async () => {
    audio.advance(1/ctx.clock.tickHz);
    page.system.draw?.(w,{ tick:w.tick, seed:w.seed, frame:-1, shutter:0, next:null,
      tier:"rough", diagnostic:"none", captions:true });
    await settle();
  };
  try {
    deferFaces(true);
    await loadFaceIndex("./faces");
    const store = await loadPerformances({ url:"./faces", ids:[early,id] });
    await beginDeferredFaces();
    expect(store.get(id)).toMatchObject({ id, man:"Vince", silent:false, seconds:1.01 });
    expect(isFaceLineReady(id)).toBe(true);
    expect(page.sitDown()).toBe(true);
    await settle();
    expect(loader.stats().buttonDone).toBe(true);
    expect(new Set(blocked).size).toBe(4);
    expect(requests.filter(p => p.endsWith(".bin")).sort()).toEqual([...packs].sort());
    expect(isPackedAudioReady("./audio/opus/voice/F1.29.ogg")).toBe(mode !== "missing");
    expect(loader.fileState(id)).toBe("waiting");
    const before = [...requests];
    w.tick = 6199;
    if (mode !== "none") w.game.happenings = [{ kind:"move", seat:"Vince", round:"after_draw",
      move:"raise", stacks:4, dollars:40, lastRaiseAllowed:false, allIn:false, raisedWhose:"You",
      foldedWhenCheckWasFree:false, stacksSlidBack:0, why:{code:"strong_raises",words:"he holds a strong hand and raises"},
      tick:6199, hand:1 }];
    expect(step()).toBeUndefined();
    expect(wordlessWanted(w)).toEqual(mode === "none" ? [] : [id]);
    if (mode === "exit") page.standUp();
    if (mode === "direct") { loader.readFarewell([id]); await settle(); }
    while (w.tick <= 6250) {
      const ready = page.isLineLoaded(id), count = resident.mock.calls.length;
      await draw();
      if (ready) expect(resident.mock.calls.length).toBe(count);
      if (w.tick === 6250) break;
      expect(step()).toBeUndefined();
    }
    const state = loader.fileState(id);
    const row = step();
    await draw();
    expect(reader).toHaveBeenCalledTimes(mode === "capture" ? 0 : 52);
    expect(requests).toEqual(before);
    expect(blocked).toHaveLength(4);
    if (mode === "none") expect(w.sound.events).toEqual([]);
    else {
      expect(row).toMatchObject({ lineId:id, startTick:6251 });
      expect(w.sound.events).toMatchObject([{ tick:6250, action:"play", source:"Vince.mouth", key:"wordless:Vince", id }]);
    }
    const result = { state, silent:!!w.sound.events[0]?.silent, decodes:voices.size,
      starts:audio.starts.filter(s => voices.has(s.buffer)).length };
    console.log(JSON.stringify({mode, result, blocked, extraTransfers:requests.length-before.length,
      reads:reader.mock.calls.length, resident:resident.mock.calls.length}));
    const plays = mode === "direct" || mode === "live";
    expect(result).toEqual({ state:plays ? "loaded":"waiting", silent:mode === "missing" || mode === "exit",
      decodes:plays ? 1:0, starts:plays ? 1:0 });
  } finally {
    page.standUp(); open(); await warm; await loader.idle();
  }
}
for (const mode of ["direct","none","missing","capture","exit","live"] as const)
  it("Vince raises, four ordinary effect decodes held: "+mode, () => check(mode));
