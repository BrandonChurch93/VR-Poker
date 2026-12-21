// Reverse handoff, not Play into static. Kit 13 §5 and addendum 012 §3.3:
// the radio comes back once; its static is not the cassette's hiss.
// Observe actual shop/room/sound rows and shipped level policy, not decoded audio.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { beforeAll, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import { stillInputs, type SoundEvent } from "../../src/core/world";
import { usePress } from "../../src/shop/gags";
import { liveLevelOf } from "../../src/sound/player";
import { RADIO_KEY, STATIC_KEY } from "../../src/sound/system";
import { readTheList } from "../../src/sound/testing/listread";
import { TUNING } from "../../src/sound/tuning";

const seed = 1987, hz = config.clock.tickHz, speech = "G3.19";
const list = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")).items;
beforeAll(async () => { await readTheList(); });

for (const key of ["stop", "eject"] as const) {
  it(key + " during a word: one normal radio return, no static or speech restart", () => {
    // Stock card and use presses as in boombox-replies; no invented events,
    // clock jumps, forced dialogue, queue edits, audio stubs or full night.
    const { systems } = makeSystems();
    const engine = createEngine({ seed, mode: "capture", preset: "night.first", config, systems, autoplay: true });
    const w = engine.world, log: SoundEvent[] = [];
    let press = "";
    engine.setSource({ name: "scripted", at: t => ({ ...stillInputs(t, config), presses: press ? [press] : [] }) });
    const step = (name = "") => {
      const tick = w.tick;
      press = name;
      engine.step(1);
      for (const row of w.sound.events) if (row.tick === tick) log.push(row);
      return tick;
    };
    const until = (done: () => boolean, limit: number) => {
      while (!done() && limit-- > 0) step();
      assert(done(), JSON.stringify({ key, tick: w.tick, lines: w.talk.speaking, deck: w.shop.boomboxPlaying }));
    };
    until(() => w.game.view?.stage === "before_draw", 15000);
    const buy = step("shop.buy:boombox");
    until(() => w.shop.bought.some(b => b.item === "boombox"), 2000);
    for (let i = 0; i < 30; i++) step();
    const prior = w.room.radio.pieceId, queue = w.room.radioQueue;
    const next = queue.order[queue.index + 1];
    assert(prior && next && prior !== next);
    const play = step(usePress({ item: "boombox", kind: "play" }));
    assert(w.shop.boomboxPlaying);
    const speaking = () => w.talk.speaking.find(l => l.lineId === speech);
    until(() => !!speaking(), 2400);
    const line = speaking()!, timing = list[speech].timing;
    assert(timing.passed && !line.notLoaded && line.startTick >= play);
    const word = timing.words.find((v: { w: string }) => v.w === "made");
    assert(word);
    const at = line.startTick + Math.round((word.start + word.end) * hz / 2);
    until(() => w.tick === at, line.endTick - w.tick);
    assert(w.shop.boomboxPlaying && w.room.radio.pieceId === null && speaking() === line);
    const stop = step(usePress({ item: "boombox", kind: key }));
    assert(!w.shop.boomboxPlaying && w.shop.tapeDoorOpen === (key === "eject"));
    while (w.tick < line.endTick) {
      assert(speaking() === line && !w.shop.boomboxPlaying);
      step();
    }
    assert.equal(line.cutTick, null);
    assert.equal(w.room.radio.pieceId, next);
    const rows = log.filter(r => r.tick >= play);
    assert.deepEqual(rows.filter(r => r.key === STATIC_KEY || r.id === STATIC_KEY), []);
    const voice = rows.filter(r => r.id === speech);
    assert(voice.length === 1 && voice[0].action === "play" && !voice[0].silent && voice[0].tick === line.startTick);
    const radio = rows.filter(r => r.key === RADIO_KEY ||
      (r.kind === "music" && config.music.radio.some(p => p.id === r.id)));
    assert.deepEqual(radio.map(r => [r.action, r.id]), [["stop", prior], ["play", next]]);
    const song = radio[1];
    assert(song.tick > stop && song.key === RADIO_KEY && song.source === "radio" &&
      song.offsetTicks === 0 && song.gain === 1 && song.rate === 1 && !song.loop);
    assert((stop - line.startTick) / hz >= word.start && (song.tick - line.startTick) / hz < word.end);
    const level = (row: SoundEvent) => liveLevelOf(row, list[row.id].pieces[0], config.mix);
    const v = level(voice[0]), r = level(song);
    assert(!v.missing && !r.missing && v.targetLufs === config.mix.voiceLufs &&
      r.targetLufs === config.mix.voiceLufs - config.mix.radioBelowVoiceDb);
    const tails = ["boombox.tape", "boombox.hiss"].map((k, i) => {
      const pair = rows.filter(row => row.key === k);
      const id = i ? "tape.hiss" : config.music.tape.id;
      assert.deepEqual(pair.map(x => [x.tick, x.action, x.id]), [[play, "play", id], [stop, "stop", id]]);
      const fade = pair[1].fadeTicks;
      assert.equal(fade, Math.max(1, Math.round(TUNING.stopFadeSeconds * hz)));
      // B3593 de-click tails are intentional. A gain envelope intersecting
      // the next row isn't evidence of audible content or a second Play.
      return { id, fade, end: stop + fade, intersectionTicks: Math.max(0, stop + fade - song.tick) };
    });
    console.log(JSON.stringify({ seed, key, buy, play, prior, speech, from: line.startTick, to: line.endTick,
      word, stop, tails, next, back: song.tick, radioGain: song.gain, targets: [v.targetLufs, r.targetLufs],
      radioPlays: radio.length - 1, staticRows: 0, voiceRows: voice.length }));
  }, 90_000);
}
