import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { addSound, emptyWorld, type World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { firstSpeech } from "../../src/talk/system";
import { faceAt } from "../../src/faces/face";
import { forgetActFiles } from "../../src/faces/acts";
import { gesturesAt } from "../../src/faces/gesture-cue";
import { gestureMouth, installGesturePairs, privatePairsReady } from "../../src/faces/gesture-pulse";
import { clearManifestCache, loadPerformances, type Performances } from "../../src/faces/store";
import { createSound, readManifest } from "../../src/sound";
import { allowedGestures, gestureAliases } from "../../src/sound/gesture-approval";
import { bindPrivateList, privateFaces, privateList, scheduledVoice } from "../../src/sound/gesture-private";
import { readTheList } from "../../src/sound/testing/listread";
import { FakeAudio, FakeBuffer, settle } from "../../src/sound/testing/fake-audio";

const root = process.env.B16991_ROOT;
const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const site = read("public/audio/manifest.json");
const ids = privateFaces.map(a => a.id);
const installed = ids.every(id => site.items[id]);
const prefix = root ? root + "/public/" : "public/";
const list = () => {
  const m = { version: site.version, sets: site.sets, items: {} as typeof site.items, record: { voice: [] as unknown[] } };
  if (root) {
    for (const row of read(root + "/delta.json").add) if (ids.includes(row.id)) {
      m.items[row.id] = row.item[1];
      m.record.voice.push(row.voice[1]);
    }
  } else for (const id of ids) {
    m.items[id] = structuredClone(site.items[id]);
    m.record.voice.push(...site.record.voice.filter((r: { id: string }) => r.id === id));
  }
  return m;
};
afterEach(() => {
  installGesturePairs(); forgetActFiles(); clearManifestCache(); vi.unstubAllGlobals();
});

it("stock approval register remains empty; the absent pair is never eligible", () => {
  const stock = structuredClone(site);
  for (const id of ids) delete stock.items[id];
  const { manifest } = readManifest(stock);
  bindPrivateList(manifest, stock);
  expect(privateList(manifest)).toBeUndefined();
  expect(gestureAliases().size).toBe(0);
  expect(allowedGestures(readManifest(site).manifest)).toEqual([]);
});

async function faces(m: ReturnType<typeof list>, corrupt = false) {
  vi.stubGlobal("fetch", async (url: string) => {
    if (url === "/audio/manifest.json") return Response.json({ ...m, items: { ...site.items, ...m.items } });
    const row = read((url.length > 40 ? prefix : "public/") + url.slice(1));
    if (corrupt && row.id === privateFaces[0]!.alias) row.hz = 60.001;
    return Response.json(row);
  });
  return loadPerformances({ url: "/faces", ids: privateFaces.flatMap(a => [a.id, a.alias]) });
}

function seat() {
  const w = emptyWorld(config, 96, "live");
  w.tick = 100; w.ui.screen = "seated"; w.game.started = true;
  for (const man of ["Sal", "Donnie"] as const)
    w.men[man].headDrawn = { p: [0,1,0], q: [0,0,0,1], halfM: [.1,.1,.1], radiusM: .1, mouth: [.1,1,.2] };
  return w;
}
const sample = (w: World, lines: Performances, man: "Sal" | "Donnie", stepped = true) => {
  const base = faceAt({ man, world: w, tick: w.tick, config });
  const out = gestureMouth(w, w.tick, base, config, lines, stepped);
  return { changed: out !== base, jaw: out.shapes.jawOpen, base, out };
};

async function page(second = false, damage = "") {
  const m = list(), lines = await faces(m, damage === "face");
  const audio = new FakeAudio();
  const paths = new Map<string, string>();
  const sound = createSound({ makeAudio: () => audio, log: () => {},
    async fetchBytes(url) {
      if (url === "audio/manifest.json") return new TextEncoder().encode(JSON.stringify(m)).buffer;
      const path = (url.includes("decode-test") ? "public/" : prefix) + url;
      const data = readFileSync(path);
      if (damage && url.endsWith(damage) && url.includes("F1.10")) data[0] ^= 1;
      paths.set(data.toString("base64"), path);
      return Uint8Array.from(data).buffer;
    },
    async decode(bytes) {
      const path = paths.get(Buffer.from(bytes).toString("base64"))!;
      if (second && path.endsWith(".ogg")) throw Error("second set only");
      if (damage === "cold" && !path.includes("decode-test")) throw Error("unavailable");
      expect(Buffer.from(bytes).equals(readFileSync(path))).toBe(true);
      const pcm = execFileSync("ffmpeg", ["-v","error","-i",path,"-ac","1","-ar","48000","-f","f32le","pipe:1"]);
      const b = new FakeBuffer(1, pcm.length / 4, 48000);
      b.getChannelData(0).set(new Float32Array(Uint8Array.from(pcm).buffer));
      return b;
    },
  });
  expect((await sound.prepare()).set).toBe(second ? "second" : "first");
  expect(sound.sitDown()).toBe(true);
  const loader = sound.parts().loader!;
  await loader.idle(); await settle();
  const w = seat();
  const draw = () => sound.system.draw!(w, { tick: w.tick, shutter: 0, next: null,
    frame: -1, seed: w.seed, tier: "preview", diagnostic: "none", captions: false });
  for (let i = 0; i < 4; i++) { w.tick++; draw(); await loader.idle(); }
  expect(audio.starts.length).toBe(0);
  return { w, sound, audio, lines, draw };
}

describe.runIf(!!root || installed)("two exact B16980 cuts installed", () => {
  beforeAll(async () => { await readTheList(); });
  it("requires both exact voice receipts, no duplicates or cross-row alias", async () => {
    for (const change of ["none", "missing", "duplicate", "gain", "owner", "reuse"]) {
      const m = list(), voices = m.record.voice;
      if (change === "missing") delete m.items["F1.43"];
      if (change === "duplicate") voices.push(voices[0]);
      if (change === "gain") Object.assign(voices[0]!, { gainDb: 1 });
      if (change === "owner") Object.assign(voices[0]!, { speaker: "Vince" });
      if (change === "reuse") m.items["F1.41"] = m.items["F1.10"];
      const { manifest } = readManifest(m);
      bindPrivateList(manifest, m);
      expect(!!await privateList(manifest), change).toBe(change === "none");
    }
  });

  it.each(["first", "second"])("%s: real files start at zero and retire on interruption", async set => {
    const p = await page(set === "second");
    expect(privatePairsReady()).toBe(true);
    for (const [man, id, frames] of [["Sal", "F1.10", 36960], ["Donnie", "F1.43", 30240]] as const) {
      const { w, sound, draw, lines, audio } = p;
      w.tick++;
      if (id === "F1.10") {
        w.game.waitingSince = w.tick - 1;
        w.game.pending = { actor: "Sal", what: "name_pot" };
        w.game.view = { stage: "showdown", showdown: null } as unknown as World["game"]["view"];
      } else w.men.Donnie.witness = { id, since: w.tick };
      const before = JSON.stringify(w);
      draw();
      expect(sound.parts().player!.sounding()).toContain("gesture:" + man);
      expect(JSON.stringify(w)).toBe(before);
      const source = audio.starts.at(-1)!;
      expect(source.started?.offset).toBe(0);
      expect(source.buffer?.length).toBe(frames);
      let changed = 0;
      for (let i = 0; i <= 12; i++) {
        changed += Number(sample(w, lines, man).changed);
        audio.currentTime += 1 / 60;
        w.tick++; draw();
      }
      expect(changed).toBeGreaterThan(0);
      w.talk.started = [{ lineId: "A6.45" } as World["talk"]["started"][number]];
      w.tick++; draw();
      expect(source.stopped).toBeCloseTo(audio.currentTime + .005, 8);
      expect(sound.parts().player!.sounding()).not.toContain("gesture:" + man);
      w.talk.started = []; delete w.men[man].witness; w.game.pending = null; w.game.view = null; w.tick++; draw();
    }
    expect(p.audio.starts).toHaveLength(2);
    p.sound.standUp();
  }, 30000);

  it.each(["face", ".mp3", ".json", "cold"])("fails closed: %s; decoder does not drive the mouth", async damage => {
    const { w, sound, audio, draw, lines } = await page(false, damage);
    w.men.Donnie.witness = { id: "F1.43", since: ++w.tick };
    let changed = 0;
    for (let i = 0; i < 20; i++) {
      draw(); changed += Number(sample(w, lines, "Donnie").changed); w.tick++;
    }
    expect(changed > 0).toBe(damage !== "face");
    expect(audio.starts).toHaveLength(0);
    sound.standUp();
  }, 30000);

  it("real seed 2: cross-seat A6.45 veto, stock face through +12, no speech delay", async () => {
    const lines = await faces(list());
    expect(privatePairsReady()).toBe(true);
    const { engine } = startNight({ preset: "night.first", mode: "live", seed: 2, autoplay: true });
    const w = engine.world;
    engine.step(17759);
    expect(gesturesAt(w, "Donnie", config)).toContainEqual({ id: "F1.43", man: "Donnie", since: w.tick });
    expect(firstSpeech(w)).toEqual([{ lineId: "A6.45", due: 17770 }]);
    for (let n = 0; n <= 12; n++) {
      if (n) engine.step();
      for (const stepped of [true, false]) {
        const { base, out } = sample(w, lines, "Donnie", stepped);
        expect(out).toBe(base);
      }
    }
    expect(w.talk.started.some(l => l.lineId === "A6.45" && l.startTick === 17770)).toBe(true);
  }, 120000);

  it("scheduled A9.22 tail: 160 remaining samples veto both routes, no replay", async () => {
    const { w, draw, audio, lines, sound } = await page();
    const m = readManifest(site).manifest;
    const row = addSound(w, { id: "A9.22", kind: "line", source: "Vince.mouth", offsetTicks: 47, silent: true });
    row.tick -= 5;
    sound.parts().loader!.manifest().items[row.id] = m.items[row.id]!;
    w.men.Donnie.witness = { id: "F1.43", since: ++w.tick };
    expect(scheduledVoice(w, m, 60)).toBe(true);
    for (let n = 0; n <= 14; n++) {
      if (n) expect(scheduledVoice(w, m, 60)).toBe(false);
      draw();
      expect(sample(w, lines, "Donnie").changed).toBe(false);
      w.tick++;
    }
    expect(audio.starts).toHaveLength(0);
    sound.standUp();
  }, 30000);

  it("seed 96: both natural onsets alter mouths without an audio context", async () => {
    const lines = await faces(list());
    const { engine } = startNight({ preset: "night.first", mode: "live", seed: 96, autoplay: true });
    const w = engine.world;
    for (const [t, man, id] of [[14483, "Donnie", "F1.43"], [15202, "Sal", "F1.10"]] as const) {
      engine.step(t - w.tick);
      expect(gesturesAt(w, man, config)).toContainEqual({ id, man, since: t });
      let changed = 0;
      for (let i = 0; i <= 48; i++) {
        changed += Number(sample(w, lines, man).changed);
        engine.step();
      }
      expect(changed, id).toBeGreaterThan(0);
    }
  }, 120000);

  it("later 1:61627 A9.22 has 160 frames left; neither .41 nor .09 is eligible", async () => {
    const lines = await faces(list());
    const m = readManifest(site).manifest;
    const { engine } = startNight({ preset: "night.later", mode: "live", seed: 1, autoplay: true });
    const w = engine.world;
    engine.step(61627 - w.tick);
    const row = [...w.sound.events].reverse().find(r => r.id === "A9.22" && r.action === "play")!;
    expect(Math.round(m.items[row.id]!.pieces[0]!.seconds * 48000) -
      (w.tick - row.tick - 1 + row.offsetTicks) * 800).toBe(160);
    expect(scheduledVoice(w, m, 60)).toBe(true);
    for (const man of ["Sal", "Donnie"] as const) expect(sample(w, lines, man).changed).toBe(false);
    engine.step();
    expect(scheduledVoice(w, m, 60)).toBe(false);
  }, 150000);
});
