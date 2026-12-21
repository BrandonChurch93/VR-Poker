// Same shipped site, normal transfer vs a progressing but slow effects pack.
// Real Opus bytes; simulate the browser's decoder, not an audible recording.
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, symlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, it, vi } from "vitest";
import { packDistAssets } from "../../tools/pack-assets.mjs";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { isPackedAudioReady, prefetchDeferredPacks, resetPackCaches } from "../../src/core/packs";
import type { Stream } from "../../src/core/random";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { manSeed } from "../../src/faces/live";
import { wordlessWanted } from "../../src/faces/wordless";
import { Game } from "../../src/game/game";
import { pokerKeys } from "../../src/hands/shortcuts";
import { createSound, sound } from "../../src/sound";
import type { Manifest } from "../../src/sound/manifest";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
import { linesSetOff } from "../../src/talk/system";

const streams = vi.hoisted(() => new Map<string, Stream[]>());
vi.mock("../../src/core/random", async original => {
  const real = await original<typeof import("../../src/core/random")>();
  return { ...real, createRandom(seed: number) {
    const generator = real.createRandom(seed);
    return { seed, stream(name: string) {
      const s = generator.stream(name), group = streams.get(name) ?? [];
      if (!group.includes(s)) group.push(s);
      streams.set(name, group);
      return s;
    } };
  } };
});

const seed = 16363, hz = config.clock.tickHz;
const hash = () => createHash("sha256");
const digest = (bytes: Uint8Array | string) => hash().update(bytes).digest("hex");
const directory = mkdtempSync(resolve("out/b16363-pack-"));
symlinkSync(resolve("public/audio"), join(directory, "audio"), "dir");
const built = packDistAssets({ distDir: directory, commitSha: "b6a8d2827768", holdForWorker: false });
const read = (name: string) => readFileSync(join(directory, name));
const manifest = read("audio/manifest.json").toString();
const list: Manifest = JSON.parse(manifest);
const index = JSON.parse(read(built.audioIndexRel).toString());
const packs: Buffer[] = index.packs.map(read);
const clip = new Map<string, { id: string; seconds: number; pack: number }>();
const voice = (id: string) => "audio/opus/voice/" + id + ".ogg";
const group = index.entries[voice("D1.01")][0];
const first = index.packs[group], effects = index.packs[group + 1];
const d1 = Object.keys(list.items).filter(id => id.startsWith("D1."));
const a6 = Object.keys(list.items).filter(id => id.startsWith("A6."));
const prefix = ["A2", "D1", "C2", "A6", "A3", "B1", "B7", "A5"]
  .flatMap(block => Object.keys(list.items).filter(id => id.startsWith(block + ".")));
const shipped = new Map<string, { bytes: number; sha256: string }>();
function collect(v: any) {
  if (!v || typeof v !== "object") return;
  if (v.file?.startsWith?.("public/audio/opus/") && v.sha256) shipped.set(v.file.slice(7), v);
  for (const child of Object.values(v)) collect(child);
}
collect(list);
for (const [id, item] of Object.entries(list.items)) for (const p of item.pieces) {
  const path = "audio/opus/" + p.file + ".ogg";
  const [i, at, size] = index.entries[path];
  const data = packs[i].subarray(at, at + size), key = digest(data);
  if (!data.equals(read(path))) throw Error("wrong slice " + path);
  if (i === group) {
    const rec = shipped.get(path);
    if (!rec || rec.bytes !== size || !key.startsWith(rec.sha256)) throw Error("manifest mismatch " + path);
  }
  clip.set(key, { id, seconds: p.seconds, pack: i });
}
clip.set(digest(read("audio/opus/decode-test.ogg")), { id: "probe", seconds: 0.25, pack: 0 });

type Mode = "normal" | "slow" | "partial" | "priority" | "tiny";
async function open(mode: Mode) {
  const audio = new FakeAudio(), calls: string[] = [], decoded: [number, string][] = [];
  const ids = new Map<unknown, string>(), pending = new Map<number, (() => void)[]>();
  const transfers = new Map<string, { c: ReadableStreamDefaultController<Uint8Array>; sent: number }>();
  let now = 0, closing = false, active = 0, peak = 0;
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    const path = url.replace(/^\.\//, "");
    calls.push(path);
    if ((path === effects && mode !== "normal") || (path === first && mode === "partial")) {
      return new Response(new ReadableStream<Uint8Array>({ start(c) {
        c.enqueue(packs[index.packs.indexOf(path)].subarray(0, 1));
        transfers.set(path, { c, sent: 1 });
      } }));
    }
    if (!["audio/manifest.json", "packs/manifest.json", built.audioIndexRel, ...index.packs].includes(path))
      return new Response(null, { status: 404 });
    return new Response(read(path));
  });
  function finish(path: string) {
    const t = transfers.get(path);
    if (!t) return;
    t.c.enqueue(packs[index.packs.indexOf(path)].subarray(t.sent));
    t.c.close();
    transfers.delete(path);
  }
  const page = createSound({ makeAudio: () => audio, now: () => audio.currentTime,
    decode: async bytes => {
      const p = clip.get(digest(new Uint8Array(bytes)));
      if (!p) throw Error("unexpected decoder input");
      if (p.pack === group && !closing) {
        decoded.push([now, p.id]);
        if (mode === "slow") {
          peak = Math.max(peak, ++active);
          await new Promise<void>(go => pending.set(now + 2, [...pending.get(now + 2) ?? [], go]));
          active--;
        }
      }
      const b = audio.createBuffer(1, Math.round(p.seconds * audio.sampleRate), audio.sampleRate);
      ids.set(b, p.id);
      return b;
    } }, { shipped: true, decodedLinesMb: mode === "tiny" ? 1 : undefined });
  expect((await page.prepare({ deferLoad: true })).state).toBe("ready");
  const warm = prefetchDeferredPacks("./", "first-night", "first");
  await settle();
  expect(page.sitDown()).toBe(true);
  await page.buttonReady();
  const loader = page.parts().loader!;
  if (mode === "normal") { await warm; await loader.idle(); }
  else await settle(3000);
  const before = [...calls];
  return { page, audio, loader, ids, decoded, calls, before, finish, peak: () => peak,
    async advance(tick: number) {
      now = tick;
      if (tick % (hz * 5) === 0) for (const [path, t] of transfers)
        t.c.enqueue(packs[index.packs.indexOf(path)].subarray(t.sent, ++t.sent));
      if (!pending.has(now)) return;
      for (const done of pending.get(now)!) done();
      pending.delete(now);
      await settle();
    },
    async close() {
      closing = true;
      page.standUp();
      for (const callbacks of pending.values()) for (const go of callbacks) go();
      for (const path of transfers.keys()) finish(path);
      await warm;
      await loader.idle();
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
      resetPackCaches();
    } };
}
const frame = (tick: number) => ({ tick, seed, frame: -1, shutter: 0, next: null,
  tier: "rough" as const, diagnostic: "none" as const, captions: true });

async function play(mode: "normal" | "slow") {
  const site = await open(mode);
  const { page, loader, audio, ids, decoded } = site;
  try {
    const ready = (rows: string[]) => rows.filter(id => loader.isLineLoaded(id)).length;
    const checks: Record<string, number[]> = {};
    let tick = 0;
    vi.spyOn(sound, "lineReady").mockImplementation(id => {
      const block = id.split(".")[0];
      if ((block === "A6" || block === "D1") && !checks[block])
        checks[block] = [tick, ready(d1), ready(a6)];
      return page.lineReady(id);
    });
    page.setLinesSetOff(linesSetOff);
    page.setSoundsWanted(wordlessWanted);
    streams.clear();
    const table = startNight({ mode: "live", preset: "night.first", seed, byHands: true, autoplay: false, captions: true });
    const w = table.engine.world, keys = pokerKeys();
    let ante = -1, firstAll = -1, cursor = 0, draw = 0;
    const lines: string[] = [], starts: string[] = [], captions = new Set<string>();
    const states = { game: hash(), hands: hash(), talk: hash(), captions: hash(), inputs: hash() };
    table.setSource({ name: "scripted", at(at) {
      const input = stillInputs(at, config);
      if (ante < 0 && w.game.pending?.actor === "You" && w.game.pending.what === "ante") {
        const press = keys.press(w, "a");
        if (!press) throw Error("ante not available");
        ante = at;
        input.presses.push(press);
      }
      return input;
    } });
    while (w.tick < 5400) {
      const span = [2, 1, 4, 3][draw++ % 4];
      for (let i = 0; i < span; i++) {
        tick = w.tick;
        table.engine.step(1);
        await site.advance(w.tick);
        states.game.update(JSON.stringify(w.game));
        states.hands.update(JSON.stringify(w.hands));
        states.talk.update(JSON.stringify(w.talk));
        states.captions.update(JSON.stringify(w.ui.captions));
        states.inputs.update(JSON.stringify(table.engine.lastInputs));
        for (const l of w.talk.started) lines.push([l.lineId, l.startTick, l.endTick, l.notLoaded ? "silent" : "ready"].join(":"));
        for (const c of w.ui.captions) if (/^(D1|A6)\./.test(c.lineId))
          captions.add([c.lineId, c.fromTick, c.toTick].join(":"));
      }
      audio.advance(span / hz);
      page.system.draw!(w, frame(w.tick));
      await settle(60);
      if (firstAll < 0 && ready(d1) === d1.length && ready(a6) === a6.length) firstAll = w.tick;
      for (; cursor < audio.starts.length; cursor++) {
        const s = audio.starts[cursor], id = ids.get(s.buffer);
        if (id && list.items[id]?.kind === "line") starts.push([id, w.tick, s.started!.offset].join(":"));
      }
    }
    const rng = Object.fromEntries([...streams].sort(([a], [b]) => a.localeCompare(b))
      .map(([name, group]) => [name, group.map(s => s.save())]));
    const result = { ante, lines, starts, captions: [...captions],
      states: Object.fromEntries(Object.entries(states).map(([k,h]) => [k,h.digest("hex")])),
      events: digest(JSON.stringify(table.set.game.night()!.events)), sound: digest(JSON.stringify(w.sound.events)),
      rng: digest(JSON.stringify(rng)), seats: digest(JSON.stringify(w.game.view!.seats)), pot: w.game.view!.potDollars };
    const stats = loader.stats(), rows = decoded.map(([,id]) => id);
    console.log(JSON.stringify({ mode, checks, firstAll, selected: Object.fromEntries(Object.entries(rng)
      .filter(([name]) => /^(deal|pace|player|talk|man\.)/.test(name))), streams: streams.size,
      before: site.before, calls: site.calls, decoded: rows.length, peak: site.peak(), order: digest(rows.join(",")),
      span: [decoded[0], decoded.at(-1)], pcm: stats.decodedLineMegabytes, ...result }));
    expect.soft(ante).toBeGreaterThan(0);
    expect.soft([...streams.keys()]).toEqual(expect.arrayContaining(["deal", "pace", "man.Sal", "man.Donnie", "man.Vince", "talk"]));
    expect.soft(stats.decodedLineMegabytes).toBeLessThanOrEqual(96);
    expect.soft(new Set(site.calls).size).toEqual(site.calls.length);
    expect.soft(firstAll).toBeGreaterThanOrEqual(0);
    expect.soft(firstAll).toBeLessThan(ante);
    expect.soft(checks.D1?.slice(1)).toEqual([60,35]);
    expect.soft(lines.some(l => l.startsWith("D1."))).toBe(true);
    if (mode === "normal") expect.soft(decoded.every(([at]) => at === 0)).toBe(true);
    else {
      expect.soft(rows).toEqual(prefix);
      expect.soft(site.peak()).toBe(1);
      expect.soft(site.calls.filter(url => !site.before.includes(url)).every(url =>
        Object.entries(index.entries).some(([key, v]) => key.includes("/music/") && index.packs[(v as number[])[0]] === url))).toBe(true);
    }
    return result;
  } finally { await site.close(); }
}

it("real packed first night: complete option pools and same play with slow effects", async () => {
  console.log((await readTheList()).said);
  for (const man of ["Donnie", "Sal", "Vince"] as const) manSeed(seed, man);
  console.log({ seed, files: built.packedOggCount, first, bytes: packs[group].length, effects, prefix: prefix.length });
  expect(prefix).toHaveLength(150);
  expect(index.entries[voice("A6.08")][0]).toBe(group);
  const normal = await play("normal"), slow = await play("slow");
  expect(slow).toEqual(normal);
}, 140000);

it.each(["partial", "tiny", "priority"] as const)("boundaries: %s", async mode => {
  const site = await open(mode);
  const { page, loader, decoded, audio } = site;
  const w = emptyWorld(config, seed, "live");
  w.game.view = new Game({ seed, nightNumber: 1 }).view();
  const gestures: string[] = [];
  page.setSoundsWanted(() => gestures);
  const draw = async () => {
    w.tick += 4;
    await site.advance(w.tick);
    audio.advance(4 / hz);
    page.system.draw!(w, frame(w.tick));
    await settle();
  };
  try {
    expect(isPackedAudioReady(voice("D1.01"))).toBe(mode !== "partial");
    for (let i = 0; i < 45; i++) await draw();
    if (mode === "priority") {
      expect.soft(decoded.length).toBeGreaterThan(0);
      const count = decoded.length;
      w.shop.bought = [{ uid: "first", item: "ball", tick: w.tick }];
      // A different waiting gesture, if local, takes the turn before background.
      gestures.push("D1.r01");
      await draw();
      expect.soft(loader.fileState("G3.07")).toBe("loaded");
      expect.soft(decoded).toHaveLength(count);
      w.shop.bought = [];
      await draw();
      expect.soft(decoded.at(-1)?.[1]).toBe("D1.r01");
      gestures.length = 0;
    } else expect(decoded).toHaveLength(0);
    if (mode === "partial") {
      site.finish(first);
      await settle();
      expect(isPackedAudioReady(voice("D1.01"))).toBe(true);
      for (let i = 0; i < 10; i++) await draw();
      expect.soft(decoded.length).toBeGreaterThan(0);
      expect(decoded.length).toBeLessThan(d1.length);
    }
    const count = decoded.length;
    console.log({ mode, count, pcm: loader.stats().decodedLineMegabytes });
    page.standUp();
    for (let i = 0; i < 12; i++) await draw();
    expect(decoded).toHaveLength(count);
    expect(new Set(site.calls).size).toEqual(site.calls.length);
  } finally { await site.close(); }
}, 30000);
