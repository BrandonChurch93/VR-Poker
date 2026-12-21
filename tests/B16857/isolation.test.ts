// No production acceptance. The real page, loader, player and visibility
// manager are driven with a disposable site and a fake native audio clock.
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { addSound, emptyWorld, type World } from "../../src/core/world";
import { forgetActFiles, giveActFile } from "../../src/faces/acts";
import { installGesturePairs } from "../../src/faces/gesture-pulse";
import { readPerformance } from "../../src/faces/performance";
import { createSound } from "../../src/sound/index";
import { FakeAudio, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite, SET_FILES } from "../../src/sound/testing/night";
import { liveGestures } from "../../src/sound/wordless";

const fixture = vi.hoisted(() => ({ id: "F1.07", cut: "a".repeat(64), man: "Sal", role: "wordless" } as const));
vi.mock("../../src/sound/gesture-approval", async original => {
  const real = await original<typeof import("../../src/sound/gesture-approval")>();
  return { ...real, gestureAliases: () => real.gestureAliases([fixture]),
    allowedGestures: (list: Parameters<typeof real.allowedGestures>[0]) => real.allowedGestures(list, [fixture]) };
});
afterEach(() => { installGesturePairs(); forgetActFiles(); });

const alias = (id: string) => id + "." + fixture.cut;
const testSite = () => {
  const site = madeUpSite({ lines: ["F1.36", "F1.43", fixture.id, "A1.01", "A1.02"], sounds: [], music: [] });
  for (const id of ["F1.36", "F1.43", fixture.id]) {
    const item = site.manifest.items[id], p = item.pieces[0];
    p.file = "voice/" + alias(id);
    p.peakDb = -5;
    item.timing = { passed: true, state: "no words", words: [], firstWordAfterSound: null,
      sound: { from: .01, to: 1.1 }, by: "test" };
    for (const { dir, ext } of Object.values(SET_FILES))
      site.files["audio/" + dir + "/" + p.file + "." + ext] = site.files["audio/" + dir + "/voice/" + id + "." + ext];
  }
  // A stale ordinary row pointing at another man's private stem.
  site.manifest.items["A1.02"].pieces[0].file = "voice/" + alias("F1.43");
  site.files["audio/manifest.json"] = JSON.stringify(site.manifest);
  return site;
};

const night = (seed = 57) => {
  const w = emptyWorld(config, seed, "live");
  w.game.started = true;
  w.ui.screen = "seated";
  w.tick = 399;
  for (const [i, man] of (["Sal", "Donnie", "Vince"] as const).entries())
    w.men[man].headDrawn = { p: [i, 1, 0], q: [0, 0, 0, 1], halfM: [.1, .1, .1], radiusM: .1, mouth: [i, 1, .2] };
  return w;
};

async function page() {
  const site = testSite(), audio = new FakeAudio();
  const id = fixture.id;
  const act = readPerformance(JSON.parse(readFileSync("public/faces/" + id + ".json", "utf8")))!;
  giveActFile(act);
  installGesturePairs(new Map([[id, act], [alias(id), { ...act, id: alias(id), silent: false,
    timing: { from: "pulses", checked: false }, seconds: 1.5 }]]));
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes });
  expect((await sound.prepare()).state).toBe("ready");
  expect(sound.sitDown()).toBe(true);
  sound.want(Object.keys(site.manifest.items));
  await sound.parts().loader!.idle();
  await settle();
  for (const key of Object.keys(site.manifest.items)) expect(sound.isLineLoaded(key), key).toBe(true);
  const draw = (w: World) => sound.system.draw!(w, { tick: w.tick, shutter: 0, next: null,
    frame: -1, seed: w.seed, tier: "preview", diagnostic: "none", captions: false });
  const w = night();
  draw(w);
  return { sound, audio, w, draw };
}

it("the real default gate ignores staged but unapproved digests", async () => {
  const real = await vi.importActual<typeof import("../../src/sound/gesture-approval")>("../../src/sound/gesture-approval");
  const list = testSite().manifest;
  for (const id of ["F1.36", "F1.43"]) {
    expect(real.gestureAliases().get(id)).not.toBe(alias(id));
    expect(real.allowedGestures(list).some(a => a.id === id)).toBe(false);
  }
});

it("a logged set or stop cannot borrow the key of an attached gesture", async () => {
  const { audio, sound, w, draw } = await page();
  w.men.Sal.witness = { id: "F1.07", since: ++w.tick };
  draw(w);
  const src = audio.starts[0];
  const panner = audio.made.find(n => n instanceof FakePanner && src.reaches(n)) as FakePanner;
  for (const action of ["set", "stop"] as const) {
    addSound(w, { id: "A1.01", action, kind: "line", key: "gesture:Sal", source: "Vince.mouth", at: [2, 1, .2] });
    w.tick++;
    draw(w);
    expect(src.reaches(audio.destination)).toBe(true);
    expect(panner.at).toEqual([0, 1, .2]);
  }
  sound.standUp();
});

it("a warmed file cannot replay a missed opportunity on the same seat", async () => {
  const { w, sound, draw, audio } = await page();
  const loader = sound.parts().loader!;
  const ready = vi.spyOn(loader, "isLineLoaded").mockReturnValue(false);
  w.men.Sal.witness = { id: "F1.07", since: ++w.tick };
  draw(w);
  expect(ready).toHaveBeenCalledWith("F1.07");
  ready.mockRestore();
  draw(w);
  w.tick++;
  draw(w);
  expect(audio.starts).toHaveLength(0);
  w.men.Sal.witness = { id: "F1.07", since: ++w.tick };
  draw(w);
  expect(audio.starts).toHaveLength(1);
  sound.standUp();
});

it.each(["F1.36", "F1.43", "F1.07", "A1.02"])("an ordinary foreign speaker cannot play private bytes via %s", async id => {
  const { audio, sound, w, draw } = await page();
  addSound(w, { id, kind: "line", key: "line:Vince", source: "Vince.mouth", at: [2, 1, .2] });
  w.tick++;
  draw(w);
  expect(audio.starts).toHaveLength(0);
  addSound(w, { id: "A1.01", kind: "line", key: "line:Sal", source: "Sal.mouth", at: [0, 1, .2] });
  w.tick++;
  draw(w);
  expect(audio.starts).toHaveLength(1);
  sound.standUp();
});

it("keeps one owner through a native hide/return race and a new seat at equal ticks", async () => {
  const { audio, sound, w, draw } = await page();
  w.men.Sal.witness = { id: "F1.07", since: ++w.tick };
  draw(w);
  expect(audio.starts).toHaveLength(1);
  const src = audio.starts[0];
  const panner = audio.made.find(n => n instanceof FakePanner && src.reaches(n)) as FakePanner;
  expect(panner.at).toEqual([0, 1, .2]);
  w.men.Sal.headDrawn!.mouth = [.25, 1, .25];
  w.tick++;
  draw(w);
  expect(panner.at).toEqual([.25, 1, .25]);
  let resume!: () => void;
  const native = audio.suspend.bind(audio);
  vi.spyOn(audio, "suspend").mockImplementationOnce(() => new Promise<void>(r => { resume = r; }).then(native));
  const hide = sound.visibility(true);
  expect(src.reaches(audio.destination)).toBe(false);
  const back = sound.visibility(false);
  resume();
  await Promise.all([hide, back]);
  draw(w);
  expect(audio.starts).toHaveLength(1);
  sound.standUp();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const next = night(58);
  next.tick = 400;
  next.men.Sal.witness = { id: "F1.07", since: next.tick };
  draw(next);
  expect(audio.starts).toHaveLength(1);
  next.men.Sal.witness = { id: "F1.07", since: ++next.tick };
  draw(next);
  expect(audio.starts).toHaveLength(2);
  sound.standUp();
  expect(audio.starts.every(n => !n.reaches(audio.destination))).toBe(true);
});

it("a one-step shop reply between draws permanently retires the previous owner", () => {
  const w = night(), { manifest } = testSite(), cancel = vi.fn();
  const act = readPerformance(JSON.parse(readFileSync("public/faces/F1.07.json", "utf8")))!;
  giveActFile(act);
  const g = liveGestures(manifest, config, () => true)!;
  g.read(w, true);
  w.men.Sal.witness = { id: "F1.07", since: ++w.tick };
  const row = g.read(w, true)!;
  expect(row.id).toBe("F1.07");
  g.attach(row, cancel);
  w.talk.started = [{ speaker: "Vince", what: "line", lineId: "C2.04", momentId: null,
    startTick: w.tick, endTick: w.tick + 1, cutTick: null, notLoaded: true }];
  g.step(w);
  w.talk.started = [];
  w.tick++;
  g.step(w);
  w.tick++;
  expect(cancel).not.toHaveBeenCalled();
  expect(g.read(w, true)).toBeUndefined();
  expect(cancel).toHaveBeenCalledOnce();
  expect(g.read(w, true)).toBeUndefined();
});
