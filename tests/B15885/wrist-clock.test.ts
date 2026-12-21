import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { syncFencedSound } from "../../src/capture/fencedsound";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { createSound, type Manifest } from "../../src/sound/index";
import { FakeAudio, FakeGain, fakeFile, settle } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
import { madeUpSite } from "../../src/sound/testing/night";
import { helpSheetAt } from "../../src/ui/help";

const welcome = "E1.01", click = "watch.button";
const view = { tier: "rough", diagnostic: "none", captions: true } as const;
const list: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));

// The night reads the entire shipped list. Isolate playback of the two rows
// under observation; preserve each real take's level, duration and file name.
async function receiver() {
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: ["bed.room_tone", click], lines: [welcome], music: [] });
  for (const id of [click, welcome]) {
    const item = site.manifest.items[id] = list.items[id];
    for (const p of item.pieces) for (const set of Object.values(site.manifest.sets)) {
      site.files["audio/" + set.dir + "/" + p.file + "." + set.ext] =
        fakeFile(set.dir, p.seconds, id === welcome ? 1 : 2);
    }
  }
  site.files["audio/manifest.json"] = JSON.stringify(site.manifest);
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes }, { shipped: true });
  expect((await sound.prepare()).state).toBe("ready");
  const loader = sound.parts().loader!;
  await loader.idle();
  loader.want([welcome]);
  await loader.demand(welcome);
  await loader.idle();
  const clips = [welcome, click].flatMap(id => list.items[id].pieces.map((piece, index) => {
    const buffer = loader.buffer(id, index);
    expect(buffer?.duration).toBeCloseTo(piece.seconds, 4);
    return { id, index, buffer };
  }));
  return { audio, sound, clips };
}

async function route(sparse: boolean) {
  const { audio, sound, clips } = await receiver();
  const night = startNight({ mode: "live", preset: "night.first", byHands: true, autoplay: false, seed: 1987, captions: true });
  const { engine } = night, w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(aim, from) });
  night.setSource(mouse);
  for (const [tick, code] of [[8, "KeyW"], [32, "KeyH"], [208, "KeyH"]] as const) {
    mouse.push(tick, { type: "key", code, down: true });
    mouse.push(tick + 2, { type: "key", code, down: false });
  }
  expect(sound.sitDown()).toBe(true);
  await settle();
  const transitions: { tick: number; open: boolean }[] = [];
  const starts: { id: string; piece: number; tick: number; at: number; end: number; suppressed: boolean }[] = [];
  const frames: { tick: number; at: number; sheet: boolean; caption: string[] }[] = [];
  const events = () => w.sound.events.filter(e => e.action === "play" && (e.id === welcome || e.id === click));
  const draw = () => sound.system.draw!(w, { ...view, frame: -1, seed: w.seed, tick: w.tick, shutter: 0, next: null });
  // In both arms input is fixed in ticks. In the second arm the audio device
  // runs on through long callbacks; no new picture is submitted for ticks 20–120.
  for (let i = 0; i < (sparse ? 90 : 360); i++) {
    const dt = sparse ? 0.4 : 1 / config.clock.tickHz;
    audio.advance(dt);
    const open = w.ui.helpOpen;
    const followed = engine.follow(dt * 1000);
    if (open !== w.ui.helpOpen) transitions.push({ tick: w.ui.helpSince, open: w.ui.helpOpen });
    const suppressed = sparse && w.tick >= 20 && w.tick <= 120;
    const old = audio.starts.length;
    if (suppressed) syncFencedSound({ world: w, systems: [sound.system] }, followed, view);
    else {
      draw();
      frames.push({ tick: w.tick, at: audio.currentTime, sheet: !!helpSheetAt(w, config), caption: w.ui.captions.map(c => c.lineId) });
    }
    for (const source of audio.starts.slice(old)) {
      const clip = clips.find(c => c.buffer === source.buffer);
      if (!clip) continue;
      expect(source.reaches(audio.destination)).toBe(true);
      expect((source.outputs[0] as FakeGain).gain.value).toBeGreaterThan(0);
      expect(source.started).toEqual({ when: audio.currentTime, offset: 0 });
      starts.push({ id: clip.id, piece: clip.index, tick: w.tick, at: audio.currentTime,
        end: audio.currentTime + clip.buffer!.duration / source.playbackRate.value, suppressed });
    }
  }
  const rows = events().map(e => ({ tick: e.tick, id: e.id, take: e.take }));
  const firstSheet = frames.find(f => f.sheet);
  console.log(JSON.stringify({ sparse, rows, transitions, starts, firstSheet, last: frames.at(-1) }));
  expect(w.tick).toBe(360);
  expect(w.hands.autoplay).toBe(false);
  expect(transitions.map(t => t.open)).toEqual([true, false]);
  expect(rows.map(r => r.id)).toEqual([welcome, click, click]);
  expect(rows.slice(1).map(r => r.tick)).toEqual(transitions.map(t => t.tick));
  expect(starts.map(s => s.id)).toEqual(rows.map(r => r.id));
  expect(starts[1].suppressed).toBe(sparse);
  expect(starts[1].at < starts[0].end).toBe(!sparse);
  expect(firstSheet?.caption).toContain(welcome);
  expect(frames.at(-1)?.sheet).toBe(false);
  for (const [i, s] of starts.entries()) {
    expect(s.tick - rows[i].tick).toBeGreaterThanOrEqual(1);
    expect(s.tick - rows[i].tick).toBeLessThanOrEqual(sparse ? 4 : 1);
    expect(s.end).toBeGreaterThan(s.at);
  }
  draw();
  const sources = audio.starts.filter(s => clips.some(c => c.buffer === s.buffer));
  expect(sources).toHaveLength(3);
  for (const [i, s] of sources.entries()) {
    if (s.stopped !== null) expect(s.stopped + 1e-6).toBeGreaterThanOrEqual(starts[i].end);
  }
  sound.standUp();
  return { rows, transitions, pieces: starts.map(s => s.piece), game: JSON.stringify(w.game.view) };
}

it("first-night W H and H again: one complete click per wrist contact across the greeting's audio end", async () => {
  console.log((await readTheList()).said);
  const normal = await route(false);
  expect(await route(true)).toEqual(normal);
});
