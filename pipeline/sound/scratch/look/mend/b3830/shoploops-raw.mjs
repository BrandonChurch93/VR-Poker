#!/usr/bin/env node
// node shoploops.mjs [--out FILE.tsv]
// B3593 (2): the shop's loops through the real player with the least fade in: for each of the shop's 125 gags,
// each list loop that is no bed: its play rows, stop rows, voices started, the most alive at once, and how many
// are still alive at the gag's last tick. Run in the checked-out tree; nothing of the tree is written.
// REAL: the gag's night (startNight, presetOfGag, as tests/livesound.looprows plays it), src/sound/loader.ts,
// src/sound/player.ts (guard off), the tree's list. MADE UP: the audio (FakeAudio: no sample is made; its clock is
// moved on one tick a tick), every fetch and decode answers at once, each file at its length MEASURED by
// decodetimes.mjs (a file that tool did not read: 0.1 s, counted).
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const root = "/home/user/workspace/VR-Poker";
const flag = (name, otherwise) => { const i = process.argv.indexOf(`--${name}`); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise; };
const { register } = await import(`${root}/node_modules/tsx/dist/esm/api/index.mjs`);
register();
const imp = (p) => import(pathToFileURL(`${root}/${p}`).href);
const { startNight } = await imp("src/capture/worldtake.ts");
const { createLoader } = await imp("src/sound/loader.ts");
const { createPlayer } = await imp("src/sound/player.ts");
const { FakeAudio, settle } = await imp("src/sound/testing/fake-audio.ts");
const { config, clockNumbers } = await imp("src/core/config.ts");
const { TUNING } = await imp("src/sound/tuning.ts");
const { gagNames, presetOfGag, SHOP_GAGS } = await imp("src/shop/gags.ts");
const { BED_IDS, SOUND } = await imp("src/sound/book.ts");
const clock = clockNumbers(config);
const hz = clock.tickHz;
const listBytes = readFileSync(`${root}/public/audio/manifest.json`);
const decodeMs = JSON.parse(readFileSync("/tmp/look/mend/b3664/decode-ms.json", "utf8"));
const enc = new TextEncoder();
const bytesOf = (text) => { const b = enc.encode(text); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const isShopLoop = (id) => SOUND.get(id)?.loop === true && !BED_IDS.has(id);
const lines = [];
const totals = { gags: 0, withLoop: 0, aliveAtLast: 0, endingAfterLast: 0, notLoaded: 0, late: 0, unknownFiles: new Set(), moreThanOne: 0, fadeZeroStops: 0, stopRows: 0, playRows: 0, voices: 0 };
for (const name of gagNames()) {
  if (process.env.ONLY_GAG && name !== process.env.ONLY_GAG) continue;
  const gag = SHOP_GAGS[name];
  const audio = new FakeAudio();
  const fileOfBuffer = new WeakMap();
  const fetchBytes = async (url) => {
    if (url.endsWith("manifest.json")) return listBytes.buffer.slice(listBytes.byteOffset, listBytes.byteOffset + listBytes.byteLength);
    const file = url.replace(/^.*audio\/(opus|mp3)\//, "").replace(/\.(ogg|mp3)$/, "");
    const d = decodeMs[file];
    if (!d) { if (!file.includes("decode-test")) totals.unknownFiles.add(file); return bytesOf(`FAKE opus 0.1 1 ${file}`); }
    return bytesOf(`FAKE opus ${d.length / d.rate} ${d.channels} ${file}`);
  };
  const decode = (bytes) => { const file = new TextDecoder().decode(new Uint8Array(bytes)).split(" ")[4]; return audio.decodeAudioData(bytes).then((b) => (fileOfBuffer.set(b, file), b)); };
  const loader = createLoader({ fetchBytes, decode, log: () => {}, now: () => audio.currentTime }, { decodedLineBytesPerSecond: audio.sampleRate * 1 * 4 });
  loader.begin();
  for (let i = 0; i < 40; i++) await settle();
  const player = createPlayer({ audio, loader, config, clock, guard: false });
  await player.resume();
  const night = startNight({ preset: presetOfGag(name) });
  const ticks = Math.round(gag.seconds * hz);
  const most = new Map();
  const idOf = (src) => { const f = fileOfBuffer.get(src.buffer); return f ? f.replace(/^sfx\//, "").replace(/\.\d+$/, "") : null; };
  const aliveAt = (src, T) => src.started && src.started.when <= T + 1e-9 && (src.stopped === null || src.stopped > T + 1e-9) && (src.loop || src.started.when + (src.buffer.duration - src.started.offset) > T + 1e-9);
  for (let t = 0; t < ticks; t++) {
    night.engine.step(1);
    audio.advance(1 / hz);
    player.sync(night.engine.world);
    if (t % 8 === 7) await settle();
    const count = new Map();
    for (const src of audio.starts) { const id = idOf(src); if (id && isShopLoop(id) && aliveAt(src, audio.currentTime)) count.set(id, (count.get(id) ?? 0) + 1); }
    for (const [id, n] of count) most.set(id, Math.max(most.get(id) ?? 0, n));
  }
  await settle();
  const T = audio.currentTime;
  const events = night.engine.world.sound.events;
  const ids = [...new Set(events.filter((e) => e.action === "play" && isShopLoop(e.id)).map((e) => e.id))];
  const stats = player.stats();
  totals.gags++;
  totals.notLoaded += stats.notLoaded; totals.late += stats.late;
  if (ids.length) totals.withLoop++;
  for (const id of ids) {
    const plays = events.filter((e) => e.action === "play" && e.id === id);
    const keys = [...new Set(plays.map((e) => e.key))];
    const stops = events.filter((e) => e.action === "stop" && keys.includes(e.key));
    const srcs = audio.starts.filter((s) => idOf(s) === id);
    const alive = srcs.filter((s) => aliveAt(s, T)).length;
    const lastEnd = Math.max(...srcs.map((s) => (s.stopped === null ? Infinity : s.stopped)));
    const afterMs = lastEnd === Infinity ? Infinity : Math.round((lastEnd - T) * 1000);
    if (process.env.ONLY_GAG) console.error(`RAW ${name} ${id}: the last voice's end ${lastEnd} s; the clock at the last tick ${T} s; end minus clock ${lastEnd - T} s; alive by the tool's own count (aliveAt) ${alive}; ${ticks} ticks of 1/${hz} summed one by one`);
    const lastStop = stops.length ? Math.max(...stops.map((e) => e.tick)) : null;
    const m = most.get(id) ?? 0;
    totals.playRows += plays.length; totals.stopRows += stops.length; totals.voices += srcs.length;
    totals.fadeZeroStops += stops.filter((e) => e.fadeTicks === 0).length;
    totals.aliveAtLast += alive;
    if (afterMs > 0) totals.endingAfterLast++;
    if (m > 1) totals.moreThanOne++;
    lines.push([name, `${gag.seconds} s`, id, `play rows ${plays.length}`, `stop rows ${stops.length}`, `voices started ${srcs.length}`, `most alive ${m}`, `first play tick ${Math.min(...plays.map((e) => e.tick))}`, `last stop tick ${lastStop}`, `the gag's last tick ${ticks}`, `stop rows' fadeTicks ${[...new Set(stops.map((e) => e.fadeTicks))].join(",")}`, `the last voice ends ${afterMs === Infinity ? "never (no stop reached it)" : afterMs > 0 ? `${afterMs} ms after the last tick's time` : `${-afterMs} ms before the last tick's time`}`, `still alive at the last tick: ${alive}`, `notLoaded ${stats.notLoaded} late ${stats.late}`].join("\t"));
  }
}
const head = `B3593 (2): ${totals.gags} gags; ${totals.withLoop} use a shop loop; rows of a gag and a loop: ${lines.length}; play rows ${totals.playRows}, stop rows ${totals.stopRows} (${totals.fadeZeroStops} of them with fadeTicks 0), voices started ${totals.voices}; rows with more than 1 alive at once: ${totals.moreThanOne}; STILL ALIVE AT THE GAG'S LAST TICK, all gags: ${totals.aliveAtLast}; rows whose last voice ends after the last tick's time: ${totals.endingAfterLast}; notLoaded ${totals.notLoaded}, late ${totals.late}; files given 0.1 s for want of a measured length: ${totals.unknownFiles.size} ${[...totals.unknownFiles].slice(0, 6).join(" ")}; TUNING.stopFadeSeconds ${TUNING.stopFadeSeconds}`;
console.log(head);
for (const l of lines) console.log(l);
if (flag("out", null)) writeFileSync(flag("out", null), [head, ...lines].join("\n") + "\n");
process.exit(0);
