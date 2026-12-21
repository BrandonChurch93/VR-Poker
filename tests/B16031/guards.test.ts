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

const id = "F1.20", shuffle = "A2.01", under = "F1.27", sigh = "F1.45", radio = "radio.niles_blues", early = "E1.01";
const json = (file:string) => JSON.parse(readFileSync("public/"+file+".json","utf8"));
const { sets,items }: Manifest = json("audio/manifest");
const hash = (bytes:Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const pcm = new Map<string,Float32Array>();
const cases = ["coming","setOff","activeExpiry","underCut","held","cap","nonF1"] as const;
afterEach(() => {
  vi.restoreAllMocks(); deferFaces(false); clearManifestCache(); resetPackCaches(); vi.unstubAllGlobals();
});

async function check(mode:typeof cases[number]) {
  let ms = 0, open!: () => void;
  const hold = new Promise<void>(done => { open = done; });
  vi.spyOn(performance,"now").mockImplementation(() => ms);
  const failed = [id,...(mode === "underCut" ? [under,sigh] : [shuffle])];
  const ids = [early,radio,...failed];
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
    if (failed.includes(files[i])) {
      attempts.push([path,ms]);
      if (ms === 0 || mode === "cap") return new Response(null,{status:503});
      running++; most = Math.max(most,running);
      try {
        if (mode === "held") await hold;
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
    expect(loader.stats()).toMatchObject({buttonDone:true,failedAsks:failed.length,undecodable:0});
    expect(times("opus")).toEqual([0,0]);
    expect(times("mp3")).toEqual([0,0]);
    expect(loader.fileState(id)).toBe("waiting");
    const before = requests.length;
    const want = vi.spyOn(loader,"want"), demand = vi.spyOn(loader,"demand");
    const w = emptyWorld(config,17,"live");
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
    for (const k of failed) expect(loader.fileState(k)).toBe("waiting");
    const line = {lineId:shuffle,speaker:"Sal" as const,what:"line" as const,startTick:100,
      endTick:242,cutTick:null,momentId:null};
    w.tick = 59;
    const pour = (man:"Vince"|"Donnie") => {
      w.game.happenings = [{kind:"drink_poured_for",man,tick:w.tick,hand:1,plainForHands:1}];
    };
    const frames = async (at:number,n=1) => {
      ms = at;
      for(let i=0;i<n;i++) await draw();
    };
    const quiet = () => {
      expect(requests.slice(before)).toEqual([]);
      expect(want).not.toHaveBeenCalled();
      expect(demand).not.toHaveBeenCalled();
    };
    if (mode === "underCut") {
      // D2.m02 is interrupted. Vince's held breath still has an ID, but the
      // line it needed has gone. A different man's new gesture may recover.
      const story = {...line,lineId:"D2.29",speaker:"Donnie" as const,momentId:"D2.m02",startTick:59,endTick:335};
      w.talk.started = [story]; w.talk.speaking = [story];
      expect(step()).toBeUndefined();
      expect(wordlessWanted(w)).toEqual([under]);
      await frames(1000);
      w.talk.started = []; w.talk.speaking = [];
      expect(step()).toBeUndefined();
      expect(wordlessWanted(w)).toEqual([under]);
      await frames(1016,3); quiet();
      pour("Donnie");
      hisRow(w,"Donnie",w.tick+1,ctx,undefined);
      w.game.happenings = []; ++w.tick;
      expect(wordlessWanted(w)).toEqual([under,sigh]);
      await frames(1033);
      expect(requests.slice(before)).toEqual(["packs/opus-"+sigh+".bin"]);
      expect(times("opus",under)).toEqual([0,0]);
      expect(loader.fileState(under)).toBe("waiting");
    } else if (mode === "nonF1") {
      // Deliberately invalid reader at the boundary: a failed speech ID
      // cannot be made eligible by presenting it as a waiting gesture.
      page.setSoundsWanted(() => [shuffle]);
      await frames(1000,3); quiet();
      expect(loader.fileState(shuffle)).toBe("waiting");
    } else {
      pour("Vince"); expect(step()).toBeUndefined();
      expect(wordlessWanted(w)).toEqual([id]);
      if (mode === "coming" || mode === "setOff") {
        if (mode === "coming") w.talk.coming = [line];
        else page.setLinesSetOff(() => [shuffle]);
        await frames(1000,3); quiet();
        w.talk.coming = []; page.setLinesSetOff(null);
        expect(step()).toBeUndefined();
        await frames(1016);
        expect(requests.slice(before)).toEqual(["packs/opus-"+id+".bin"]);
        expect(loader.fileState(shuffle)).toBe("waiting");
      } else if (mode === "activeExpiry") {
        w.talk.started = [{...line,startTick:60,endTick:520}];
        await frames(1000); quiet();
        w.talk.speaking = w.talk.started; w.talk.started = [];
        while (w.tick < 501) {
          expect(step()).toBeUndefined();
          await frames(Math.floor(w.tick*1000/60));
        }
        expect(wordlessWanted(w)).toEqual([id]);
        expect(step()).toBeUndefined();
        expect(wordlessWanted(w)).toEqual([]);
        w.talk.speaking = [];
        await frames(9000,3); quiet();
        expect(w.sound.events).toEqual([]);
      } else if (mode === "held") {
        await frames(1000,4);
        expect(running).toBe(1);
        while (w.tick < 510) {
          step();
          await frames(Math.floor(w.tick*1000/60));
        }
        expect(wordlessWanted(w)).toEqual([]);
        expect(w.sound.events).toMatchObject([{id,tick:110,silent:true}]);
        expect(running).toBe(1);
        open(); await settle(600); await loader.idle();
        await frames(8600,4);
        expect(requests.slice(before)).toEqual(["packs/opus-"+id+".bin"]);
        expect(w.sound.events).toMatchObject([{id,tick:110,silent:true}]);
        expect(audio.starts.filter(s => voices.has(s.buffer))).toEqual([]);
      } else {
        // Repeated draws of a still-current want. Transport clock advances
        // independently of the game; no explicit demand and no timer.
        for (const at of [999,1000,4999,5000,12000]) {
          await frames(at,3);
          expect(loader.stats().failedAsks).toBe(failed.length+(at<1000 ? 0 : at<5000 ? 1 : 2));
        }
        for (const set of ["opus","mp3"]) expect(times(set)).toEqual([0,0,1000,5000]);
        expect(loader.fileState(id)).toBe("failed");
        expect(requests.slice(before)).toHaveLength(4);
      }
      expect(times("opus",shuffle)).toEqual([0,0]);
    }
    expect(most).toBeLessThanOrEqual(1);
    expect(unexpected).toEqual([]);
    expect(want).not.toHaveBeenCalled();
    expect(demand).not.toHaveBeenCalled();
    console.log(JSON.stringify({guard:mode,after:requests.slice(before),most,readerCalls:reader.mock.calls.length,
      events:w.sound.events.map(e=>[e.id,e.tick,e.silent]),starts:audio.starts.filter(s=>voices.has(s.buffer)).length}));
  } finally {
    open(); page.standUp(); await settle(); await page.parts().loader?.idle();
  }
}
for (const mode of cases) it("B16031 guard: "+mode,() => check(mode));
