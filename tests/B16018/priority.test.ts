// A loader contention boundary, not a claim these events coincided in play.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { createRandom } from "../../src/core/random";
import { isPackedAudioReady, isPurchaseAudioReady, prefetchDeferredPacks, resetPackCaches } from "../../src/core/packs";
import { hisRow, wordlessWanted } from "../../src/faces/wordless";
import { createSound } from "../../src/sound";
import type { Manifest } from "../../src/sound/manifest";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";

it("one resident lane: paid, shuffle, gesture; no preemption or new gesture on leave", async () => {
  const paid = "G3.07", shuffle = "A2.01", sigh = "F1.45", next = "G2.02", mm = "F1.20", bye = "E9.03";
  const { sets, items }: Manifest = JSON.parse(readFileSync("public/audio/manifest.json","utf8"));
  const groups = [["probe"],["E1.01",bye],[shuffle],["cards.deal"],[next,paid],[mm,sigh]];
  const packs = groups.map((_,i) => "packs/"+i+".bin");
  const entries: Record<string,number[]> = {}, names = new Map<string,string>();
  const manifest = { version:1, sets, items:Object.fromEntries(groups.slice(1).flat().map(k => [k,items[k]])) };
  const data = groups.map((ids,i) => {
    let at = 0;
    return Uint8Array.from(Buffer.concat(ids.flatMap(id => (i ? items[id].pieces.map(p => p.file) : [sets.first!.probe])
      .map(file => {
        const path = "audio/opus/"+file+".ogg", b = readFileSync("public/"+path);
        entries[path] = [i,at,b.length]; at += b.length;
        names.set(b.toString("base64"),id);
        return b;
      }))));
  });
  const calls: string[] = [], order: string[] = [];
  vi.stubGlobal("document",{ querySelector:() => ({}) });
  vi.stubGlobal("fetch",async (url:string) => {
    const path = url.replace(/^\.\//,"");
    calls.push(path);
    if (path === "audio/manifest.json") return Response.json(manifest);
    if (path === "packs/manifest.json") return Response.json({ v:1, audioPacks:packs, audioIndex:"index" });
    if (path === "index") return Response.json({ v:1, entries, packs, openingPacks:2, firstLoadPacks:4,
      laterVoicePacks:[4,5], purchaseVoicePacks:[4] });
    if (!packs.includes(path)) throw Error(path);
    return new Response(data[packs.indexOf(path)]);
  });
  let resume!: () => void, release!: () => void, ordinary = 0;
  const gesture = new Promise<void>(done => { resume = done; });
  const effects = new Promise<void>(done => { release = done; });
  const page = createSound({ makeAudio:() => new FakeAudio(), decode:async bytes => {
    const id = names.get(Buffer.from(bytes).toString("base64"))!;
    const raw = execFileSync("ffmpeg",["-v","error","-xerror","-threads","1","-i","pipe:0","-ac","1",
      "-ar","48000","-f","f32le","pipe:1"],{ input:new Uint8Array(bytes), maxBuffer:8*1024*1024 });
    const pcm = new Float32Array(Uint8Array.from(raw).buffer);
    if (id === "cards.deal") { ordinary++; await effects; }
    else if (id !== "probe" && id !== "E1.01") order.push(id);
    if (id === sigh) await gesture;
    return { length:pcm.length, duration:pcm.length/48000, sampleRate:48000,
      numberOfChannels:1, getChannelData:() => pcm };
  } },{ shipped:true });
  try {
    expect((await page.prepare({ deferLoad:true })).state).toBe("ready");
    await prefetchDeferredPacks("./","first-night","first");
    expect(page.sitDown()).toBe(true);
    await settle();
    const loader = page.parts().loader!;
    const w = emptyWorld(config,88,"live");
    const ctx = { config, clock:clockNumbers(), random:createRandom(w.seed) };
    const pour = (man:"Donnie"|"Vince") => {
      w.game.happenings = [{ kind:"drink_poured_for", man, tick:w.tick, hand:1, plainForHands:1 }];
      hisRow(w,man,w.tick+1,ctx,undefined);
      w.game.happenings = [];
    };
    const draw = async () => {
      w.tick++;
      page.system.draw?.(w,{tick:w.tick, seed:w.seed, frame:-1, shutter:0,
        next:null, tier:"rough", diagnostic:"none", captions:true});
      await settle();
    };
    const path = (id:string) => "./audio/opus/voice/"+id+".ogg";
    expect(ordinary).toBe(4);
    expect(loader.stats().buttonDone).toBe(true);
    for (const id of [paid,shuffle,sigh,next,mm,bye]) {
      expect(isPackedAudioReady(path(id))).toBe(true);
      expect(loader.fileState(id)).toBe("waiting");
    }
    expect(isPurchaseAudioReady(path(paid))).toBe(true);
    const before = [...calls];
    w.shop.held = [{ uid:"bought.1", item:"ball", stacks:1 }];
    page.setLinesSetOff(world => world.game.view?.nightOver ? [bye] : [shuffle]);
    page.setSoundsWanted(wordlessWanted);
    pour("Donnie");
    expect(wordlessWanted(w)).toEqual([sigh]);
    await draw(); expect(order).toEqual([paid]);
    await draw(); expect(order).toEqual([paid,shuffle]);
    await draw(); expect(order).toEqual([paid,shuffle,sigh]);
    expect(page.isLineLoaded(sigh)).toBe(false);
    w.shop.held = [...w.shop.held,{ uid:"bought.2", item:"whiskey_bottle", stacks:1 }];
    expect(isPurchaseAudioReady(path(next))).toBe(true);
    await draw();
    expect(loader.fileState(next)).toBe("waiting");
    expect(order).toEqual([paid,shuffle,sigh]);
    resume(); await settle();
    expect([paid,shuffle,sigh].every(page.isLineLoaded)).toBe(true);
    expect(loader.fileState(next)).toBe("waiting");
    pour("Vince");
    expect(wordlessWanted(w)).toContain(mm);
    w.game.view = { nightOver:true, nightNumber:1 } as NonNullable<typeof w.game.view>;
    await draw(); await draw();
    expect(page.isLineLoaded(bye)).toBe(true);
    expect(order).toEqual([paid,shuffle,sigh,bye]);
    expect([mm,next].map(id => loader.fileState(id))).toEqual(["waiting","waiting"]);
    expect(ordinary).toBe(4);
    expect(calls).toEqual(before);
    console.log(JSON.stringify({ order, ordinary, withheld:[next,mm], extraRequests:calls.length-before.length }));
  } finally {
    page.standUp(); resume(); release(); await page.parts().loader?.idle();
    resetPackCaches(); vi.unstubAllGlobals();
  }
});
