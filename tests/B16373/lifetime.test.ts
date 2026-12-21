// Real pack cache, live sound, player and seat watcher. The wire, page events,
// wall clock and codec are fixtures, not a native browser or a played night.
import { afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import * as packs from "../../src/core/packs";
import { emptyWorld } from "../../src/core/world";
import { createSound } from "../../src/sound";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { LINE } from "../../src/talk/data";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

// A2.02 is NOT in the script. Keep the red fixture's unranked item in
// place as a negative control; the next eligible row here is D1.01.
const head = "A2.01", next = "D1.01", unranked = "A2.02";
const voice = (id: string) => "audio/opus/voice/" + id + ".ogg";
const gate = () => {
  let open!: () => void;
  const waiting = new Promise<void>(resolve => { open = resolve; });
  return { open, waiting };
};
afterEach(() => {
  packs.resetPackCaches();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function seated(lines = [head, unranked, next], split = false) {
  const site = madeUpSite({ sounds: ["cards.deal"], music: [], lines, lineSeconds: 0.5 });
  const doc = Object.assign(new EventTarget(), { hidden: false, querySelector: () => ({}) });
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", Object.assign(new EventTarget(), { location: { href: "https://fixture.invalid/" } }));
  const files = ["packs/probe", "packs/tail", "packs/head", "packs/effects"];
  const entries: Record<string, number[]> = {};
  const bins = files.map(() => [] as number[]);
  for (const [path, data] of Object.entries(site.files)) {
    if (!path.startsWith("audio/opus/") || typeof data === "string") continue;
    const i = path.includes("probe") ? 0 : path.includes("sfx/") ? 3 : path === voice(head) ? 2 : 1;
    entries[path] = [i, bins[i].length, data.byteLength];
    bins[i].push(...new Uint8Array(data));
  }
  const calls: string[] = [], effects = gate(), missing = gate(), decode = gate();
  vi.stubGlobal("fetch", async (url: string) => {
    const path = url.replace(/^.*?(?=(?:packs|audio)\/)/, "");
    calls.push(path);
    if (path === "audio/manifest.json") return Response.json(site.manifest);
    if (path === "packs/manifest.json") return Response.json({ v: 1, audioPacks: files, audioIndex: "packs/index",
      faces: "packs/faces", facesLater: "packs/later", sizes: {}, compact: true });
    if (path === "packs/index") return Response.json({ v: 1, packs: files, entries, firstLoadPacks: 4, openingPacks: 1 });
    const i = files.indexOf(path);
    if (i < 0) return new Response(null, { status: 404 });
    if (i === 3) await effects.waiting;
    if (i === 2 && split) await missing.waiting;
    return new Response(Uint8Array.from(bins[i]));
  });
  const audio = new FakeAudio();
  let now = 0, requests = 0, active = 0, peak = 0;
  const page = createSound({ makeAudio: () => audio, now: () => now, decode: async bytes => {
    const line = new TextDecoder().decode(bytes).split(" ")[2] === "0.5";
    if (line) {
      peak = Math.max(peak, ++active);
      if (++requests === 1) await decode.waiting;
      active--;
    }
    return audio.decodeAudioData(bytes);
  } });
  expect((await page.prepare()).state).toBe("ready");
  const loader = page.parts().loader!;
  // Warm both split bins independently of the four effects jobs. Use the
  // page reader's own base so readiness is checked against the same cache.
  const warm = packs.prefetchDeferredPacks(import.meta.env.BASE_URL || "./", 2);
  await settle(500);
  expect(packs.isPackedAudioReady(voice(next))).toBe(true);
  expect(packs.isPackedAudioReady(voice(head))).toBe(!split);
  expect(calls.filter(c => c === files[3])).toHaveLength(1);
  const before = calls.slice();
  let w = emptyWorld(config, 16373, "live");
  let leave = () => {};
  function sit() {
    w = emptyWorld(config, 16373, "live");
    expect(page.sitDown()).toBe(true);
    leave = watchSeatVisibility(() => true, page.visibility);
  }
  const stand = () => { leave(); page.standUp(); };
  sit();
  await settle();
  const draw = async (time: number, cue = false) => {
    now = time;
    w.tick++;
    if (cue) w.sound.events.push({ tick: w.tick, id: head, kind: "line", action: "play", take: 0, key: "line:Sal",
      source: "Sal.mouth", at: [0, 1.2, -0.6], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0 });
    page.system.draw?.(w, { tick: w.tick, seed: w.seed, frame: -1, shutter: 0, next: null,
      tier: "rough", diagnostic: "none", captions: true });
    await settle();
  };
  const hide = async (hidden: boolean, time: number) => {
    now = time;
    doc.hidden = hidden;
    doc.dispatchEvent(new Event("visibilitychange"));
    await settle();
    expect(audio.state).toBe(hidden ? "suspended" : "running");
  };
  const close = async () => {
    stand();
    missing.open();
    decode.open();
    effects.open();
    await warm;
    await loader.idle();
    expect(new Set(calls).size).toBe(calls.length);
    expect(calls).toEqual(before);
    expect(peak).toBe(1);
  };
  return { page, loader, audio, draw, hide, stand, sit, close, decode, missing, before, calls,
    count: () => requests, peak: () => peak };
}

it("a desktop hide with zero draws cannot earn the one-second start", async () => {
  const h = await seated();
  await h.draw(0);
  await h.hide(true, 0);
  await h.hide(false, 90);
  await h.draw(90);
  const first = h.count();
  await h.draw(90.999);
  const early = h.count();
  await h.draw(91);
  console.log("90s no draws: return, +.999, +1", [first, early, h.count()], h.calls);
  expect([first, early, h.count()]).toEqual([0, 0, 1]);
  await h.close();
});

it("hidden draws cannot start or re-arm a slice", async () => {
  const h = await seated();
  await h.draw(0);
  await h.hide(true, 0.5);
  await h.draw(2);
  await h.draw(3);
  await h.hide(false, 5);
  await h.draw(5);
  expect(h.count()).toBe(0);
  await h.draw(6);
  expect(h.count()).toBe(1);
  await h.close();
});

it("one held slice joins a real cue, survives hide, cannot restart the old cue after stand / new Sit", async () => {
  const h = await seated();
  await h.draw(0);
  await h.draw(1);
  expect(h.loader.fileState(head)).toBe("fetched");
  await h.draw(1.01, true);
  expect(h.page.stats().player?.waitingForFile).toBe(1);
  await h.hide(true, 1.02);
  await h.hide(false, 61);
  await h.draw(61);
  h.stand();
  h.sit();
  await h.draw(62);
  expect(h.count()).toBe(1);
  h.decode.open();
  await settle();
  expect(h.page.isLineLoaded(head)).toBe(true);
  await h.draw(62.999);
  expect([h.count(), h.audio.starts.length]).toEqual([1, 0]);
  await h.draw(63);
  expect([h.count(), h.audio.starts.length]).toEqual([2, 0]);
  await h.draw(63.01, true);
  expect(h.audio.starts).toHaveLength(1);
  expect(h.audio.starts[0].started?.offset).toBe(0);
  expect(h.calls).toEqual(h.before);
  console.log("reseat: fresh starts, peak", h.audio.starts.length, h.peak());
  await h.close();
});

it("a former generation cannot claim replacement slices, replay, or refill after late decode", async () => {
  const old = await seated();
  await old.draw(0);
  await old.draw(1);
  await old.draw(1.1, true);
  expect(old.page.stats().player?.waitingForFile).toBe(1);
  const born = packs.packsGeneration();
  packs.resetPackCaches();
  expect(packs.packsGeneration()).toBe(born + 1);
  const fresh = await seated();
  old.decode.open();
  await settle();
  const read = vi.spyOn(packs, "fetchPackedAudio");
  old.page.want([next]);
  await old.loader.demand(next);
  await old.draw(4);
  await old.draw(6);
  expect(read).not.toHaveBeenCalled();
  expect(old.page.isLineLoaded(head)).toBe(false);
  expect([old.count(), old.audio.starts.length, fresh.count()]).toEqual([1, 0, 0]);
  await old.close();
  expect(read).not.toHaveBeenCalled();
  await fresh.draw(0);
  await fresh.draw(1);
  expect(fresh.count()).toBe(1);
  expect(read).toHaveBeenCalledTimes(1);
  fresh.decode.open();
  await settle();
  expect(fresh.page.isLineLoaded(head)).toBe(true);
  expect(old.page.isLineLoaded(head)).toBe(false);
  console.log("replacement: old starts, new reads", old.audio.starts.length, read.mock.calls.length);
  await fresh.close();
});

it("does not skip a missing split head even while later slices are complete", async () => {
  const h = await seated(undefined, true);
  expect(LINE.has(unranked)).toBe(false);
  expect(packs.isPackedAudioReady(voice(unranked))).toBe(true);
  for (const t of [0, 1, 2, 3]) await h.draw(t);
  expect([h.count(), h.loader.fileState(next)]).toEqual([0, "waiting"]);
  h.missing.open();
  await settle();
  expect(h.count()).toBe(0);
  await h.draw(4);
  expect([h.loader.fileState(head), h.loader.fileState(next)]).toEqual(["fetched", "waiting"]);
  h.decode.open();
  await settle();
  await h.draw(4.1);
  expect(h.page.isLineLoaded(next)).toBe(true);
  expect(h.loader.fileState(unranked)).toBe("waiting");
  console.log("split after 2 draws", [head, next, unranked].map(id => [id, h.loader.fileState(id)]));
  await h.close();
  expect(h.page.isLineLoaded(unranked)).toBe(true);
});

it("384 is per loader, not per seat; more work waits for ordinary capacity", async () => {
  // The shipped eligible set is smaller. Only for the bound, supply extra
  // fixture ids with A2 rank through the lookup, never a changed game script.
  const lookup = LINE.get.bind(LINE);
  const row = lookup(head)!;
  const extra = Array.from({ length: 400 }, (_, i) => "fixture." + i);
  vi.spyOn(LINE, "get").mockImplementation(id => id.startsWith("fixture.") ? { ...row, id } : lookup(id));
  const h = await seated([head, next, ...extra]);
  h.decode.open();
  for (let seat = 0; seat < 2; seat++) {
    if (seat) { h.stand(); h.sit(); }
    const start = 10 * seat;
    await h.draw(start);
    for (let i = 0; i < 200; i++) await h.draw(start + 1 + i / 60);
    expect(h.count()).toBe(seat ? 384 : 200);
  }
  h.stand();
  h.sit();
  await h.draw(20);
  await h.draw(21);
  expect([h.count(), h.peak(), h.audio.starts.length]).toEqual([384, 1, 0]);
  console.log("across three seats: speculative, peak", h.count(), h.peak());
  await h.close();
  expect(h.count()).toBe(402);
});
