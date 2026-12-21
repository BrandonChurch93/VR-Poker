// First transport loss, not an undecodable file and not a waiting resident slice.
// Stub only site responses, clock and device. All compressed data is shipped;
// cache actual FFmpeg PCM by content across the cases, including the radio.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { resetPackCaches } from "../../src/core/packs";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { beginDeferredFaces, clearManifestCache, deferFaces, isFaceLineReady,
  loadFaceIndex, loadPerformances } from "../../src/faces/store";
import { hisRow, wordlessWanted } from "../../src/faces/wordless";
import { createSound, pageWants } from "../../src/sound";
import type { Manifest } from "../../src/sound/manifest";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { talkJoin } from "../../src/talk/system";

const id = "F1.20", other = "G3.07", radio = "radio.niles_blues", early = "E1.01";
const json = (file:string) => JSON.parse(readFileSync("public/"+file+".json","utf8"));
const { sets,items }: Manifest = json("audio/manifest");
const hash = (bytes:Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const pcm = new Map<string,Float32Array>();
const cases = ["direct","none","capture","stood","nightOver","reset","serial","cap","live"] as const;
afterEach(() => {
  vi.restoreAllMocks(); deferFaces(false); clearManifestCache(); resetPackCaches(); vi.unstubAllGlobals();
});

async function check(mode:typeof cases[number]) {
  let ms = 0, open!: () => void;
  const hold = new Promise<void>(done => { open = done; });
  vi.spyOn(performance,"now").mockImplementation(() => ms);
  const ids = [early,radio,id,...(mode === "serial" ? [other] : [])];
  const manifest = { version:1, sets, items:Object.fromEntries(ids.map(k => [k,items[k]])) };
  // Compact checked index: a primary voice failure tries a distinct fallback
  // after the real MP3 probe. One clip per relevant pack in this reduced site.
  const packs:string[] = [], data:Uint8Array[] = [], files:string[] = [];
  const entries:Record<string,number[]> = {}, names = new Map<string,string>();
  for (const set of [sets.first!,sets.second!]) {
    for (const k of ["probe",...ids]) {
      if (set === sets.second && (k === early || k === radio)) continue;
      const file = k === "probe" ? set.probe : items[k].pieces[0].file;
      const key = "audio/"+set.dir+"/"+file+"."+set.ext;
      const bytes = Uint8Array.from(readFileSync("public/"+key));
      entries[key] = [packs.length,0,bytes.length];
      files.push(k); names.set(hash(bytes),k);
      packs.push("packs/"+set.dir+"-"+k+".bin"); data.push(bytes);
    }
  }
  const index = json("faces/index"), rows = { [early]:index.rows[early], [id]:index.rows[id] };
  const requests:string[] = [], unexpected:string[] = [];
  const attempts: [string,number][] = [];
  let running = 0, most = 0;
  vi.stubGlobal("document",{ querySelector:() => ({}) });
  vi.stubGlobal("fetch",async (url:string) => {
    const path = url.replace(/^\.\//,"");
    requests.push(path);
    if (path === "audio/manifest.json") return Response.json(manifest);
    if (path === "packs/manifest.json") return Response.json({ v:1,compact:true,audioPacks:packs,
      audioIndex:"index",faces:"early.json",facesLater:"later.json" });
    if (path === "index") return Response.json({ v:1,packs,entries });
    if (path === "early.json") return Response.json({ v:1,index:{...index,rows},
      rows:{[early]:json("faces/"+early)},sidecars:{["audio/opus/voice/"+id+".json"]:json("audio/opus/voice/"+id)} });
    if (path === "later.json") return Response.json({ v:1,rows:{[id]:json("faces/"+id)},sidecars:{} });
    const i = packs.indexOf(path);
    if (i < 0) { unexpected.push(path); throw Error(path); }
    if (files[i] === id || files[i] === other) {
      attempts.push([path,ms]);
      if (ms === 0 || mode === "cap") return new Response(null,{status:503});
      running++; most = Math.max(most,running);
      try {
        if (files[i] === other) await hold;
        return new Response(data[i]);
      } finally { running--; }
    }
    return new Response(data[i]);
  });
  const audio = new FakeAudio(), voices = new Set<unknown>();
  const page = createSound({ makeAudio:() => audio, now:() => ms/1000, decode:async bytes => {
    const input = new Uint8Array(bytes), key = hash(input);
    if (!names.has(key)) throw Error("not a shipped input");
    if (!pcm.has(key)) {
      const raw = execFileSync("ffmpeg",["-v","error","-xerror","-threads","1","-i","pipe:0",
        "-ac","1","-ar","48000","-f","f32le","pipe:1"],{ input,maxBuffer:40*1024*1024 });
      pcm.set(key,new Float32Array(Uint8Array.from(raw).buffer));
    }
    const samples = pcm.get(key)!;
    const buffer = { duration:samples.length/48000,length:samples.length,sampleRate:48000,
      numberOfChannels:1,getChannelData:() => samples };
    if (names.get(key) === id) voices.add(buffer);
    return buffer;
  } },{ shipped:true });
  const times = (set:string,k = id) => attempts.filter(([p]) => p === "packs/"+set+"-"+k+".bin").map(([,t]) => t);
  try {
    expect(await page.prepare({deferLoad:true})).toMatchObject({state:"ready",set:"first"});
    deferFaces(true);
    await loadFaceIndex("./faces");
    const store = await loadPerformances({url:"./faces",ids:[early,id]});
    await beginDeferredFaces();
    expect(store.get(id)).toMatchObject({id,man:"Vince",silent:false,seconds:0.86});
    page.setExtraLineReady(isFaceLineReady);
    expect(page.sitDown()).toBe(true);
    const loader = page.parts().loader!;
    page.want([radio]);
    await settle(600); await loader.idle();
    expect(loader.fileState(radio)).toBe("loaded");
    expect(loader.stats()).toMatchObject({buttonDone:true,failedAsks:mode === "serial" ? 2:1,undecodable:0});
    expect(times("opus")).toEqual([0,0]);
    expect(times("mp3")).toEqual([0,0]);
    expect(loader.fileState(id)).toBe("waiting");
    const before = requests.length;
    const want = vi.spyOn(loader,"want"), demand = vi.spyOn(loader,"demand");
    const w = emptyWorld(config,17,mode === "capture" ? "capture":"live");
    const ctx = { config,clock:clockNumbers(),random:createRandom(w.seed) };
    talkJoin({lineReady:page.lineReady,lineSeconds:page.lineSeconds}).system.init(w,ctx);
    const reader = vi.fn(wordlessWanted);
    page.setSoundsWanted(reader);
    w.room.radio.pieceId = radio;
    Object.assign(w.room.radioQueue,{order:[radio],index:0,endsAt:9208});
    w.men.Vince.nextBusinessAt = Number.MAX_SAFE_INTEGER;
    const step = () => {
      const row = hisRow(w,"Vince",w.tick+1,ctx,undefined);
      w.game.happenings = []; ++w.tick;
      return row;
    };
    const draw = async () => {
      page.system.draw?.(w,{ tick:w.tick,seed:w.seed,frame:-1,shutter:0,next:null,
        tier:"rough",diagnostic:"none",captions:true });
      await settle(300);
    };
    // Prove the stock budget separately. Exhaust it by legitimate requests
    // before the cue, then show a live gesture cannot grant another attempt.
    if (mode === "cap") {
      for (const at of [999,1000,4999,5000]) {
        ms = at; await loader.demand(id); await settle();
        expect(loader.stats().failedAsks).toBe(at<1000 ? 1 : at<5000 ? 2 : 3);
      }
      expect(loader.fileState(id)).toBe("failed");
    }
    w.tick = mode === "cap" ? 600 : 30;
    const first = w.tick+51;
    if (mode !== "none") w.game.happenings = [{kind:"drink_poured_for",man:"Vince",tick:w.tick,hand:1,plainForHands:1}];
    expect(step()).toBeUndefined();
    expect(wordlessWanted(w)).toEqual(mode === "none" ? []:[id]);
    expect(pageWants(w,{config,clock:ctx.clock,fileState:loader.fileState,soundsWanted:wordlessWanted})).toEqual([]);
    if (mode === "stood") page.standUp();
    if (mode === "nightOver") w.game.view = {nightOver:true} as NonNullable<typeof w.game.view>;
    if (mode === "reset") resetPackCaches();
    let busy:Promise<void>|undefined;
    while (w.tick <= first) {
      ms = Math.floor(w.tick*1000/ctx.clock.tickHz);
      audio.advance(1/ctx.clock.tickHz);
      if (ms === 1000 && mode === "direct") await loader.demand(id);
      if (ms === 1000 && mode === "serial") {
        busy = loader.demand(other); await settle();
        expect(running).toBe(1);
      }
      await draw();
      if (ms < 1000 || (mode === "serial" && ms <= 1100)) expect(times("opus")).toEqual([0,0]);
      if (mode === "serial" && ms === 1100) {
        expect(loader.fileState(id)).toBe("waiting");
        open(); await busy; await settle();
      }
      if (w.tick === first) break;
      expect(step()).toBeUndefined();
    }
    const state = loader.fileState(id), row = step();
    await draw();
    if (mode === "none") expect(w.sound.events).toEqual([]);
    else {
      expect(row).toMatchObject({lineId:id,startTick:first+1});
      expect(w.sound.events).toMatchObject([{id,tick:first,action:"play",key:"wordless:Vince"}]);
    }
    expect(unexpected).toEqual([]);
    expect(reader).toHaveBeenCalledTimes(mode === "capture" ? 0:52);
    expect(want).not.toHaveBeenCalled();
    expect(demand).toHaveBeenCalledTimes(mode === "cap" ? 4 : mode === "direct" || mode === "serial" ? 1:0);
    const result = { state, opus:times("opus"), mp3:times("mp3"), decodes:voices.size,
      starts:audio.starts.filter(s => voices.has(s.buffer)).length, silent:!!w.sound.events[0]?.silent,
      requests:requests.length-before, failed:loader.stats().failedAsks };
    console.log(JSON.stringify({mode,first,most,result,other:times("opus",other)}));
    const success = ["direct","serial","live"].includes(mode);
    const cap = mode === "cap";
    expect(most).toBeLessThanOrEqual(1);
    if (mode === "serial") expect(times("opus",other)).toEqual([0,0,1000]);
    expect(result).toEqual({
      state:success ? "loaded":cap ? "failed":"waiting",
      opus:cap ? [0,0,1000,5000]:success ? [0,0,mode === "serial" ? 1100:1000]:[0,0],
      mp3:cap ? [0,0,1000,5000]:[0,0],
      decodes:success ? 1:0,starts:success ? 1:0,
      // Exhaustion is terminal: lineReady is false for waiting only. A failed
      // file is skipped by the player, not stamped silent by the face system.
      silent:!success && !cap && mode !== "none" && mode !== "capture",
      requests:cap ? 4:mode === "serial" ? 2:success ? 1:0,
      failed:cap ? 3:mode === "serial" ? 2:1,
    });
  } finally {
    open(); page.standUp(); await settle(); await page.parts().loader?.idle();
  }
}
for (const mode of cases) it("idle after lost F1.20, radio loaded: "+mode,() => check(mode));
