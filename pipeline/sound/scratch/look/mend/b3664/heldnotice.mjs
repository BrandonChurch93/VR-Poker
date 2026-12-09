#!/usr/bin/env node
// node heldlines.mjs [--seeds 1987,2,3] [--factors 1,4,10]
// B3664 (3): how many lines of a night are held (called before their file is decoded) and start late, and by how
// many ms at the most. Numbers only; nothing of the tree is written and no mend is made.
// WHAT IS REAL: the night (startNight of src/capture/worldtake.ts, preset night.first, autoplay on, the list read:
// the made-up player's night, as sound:nightguard runs it), the loader (src/sound/loader.ts), the player
// (src/sound/player.ts), the game's list (public/audio/manifest.json) and the page's own two wants each frame
// (the radio's piece, and a line of world.talk.coming that is fetched and not decoded: src/sound/index.ts, draw).
// WHAT IS MADE UP: the clock (one read of the sound's rows a tick, 60 a second; a headset draws 72 to 120 frames a
// second); the audio (FakeAudio: no sample is made); every fetch answers at once (the best line there is: every
// file is fetched before the night, and the loader has decoded all it decodes by itself before tick 0); a decode
// takes the ms MEASURED for that file in the build's headless browser on this machine (decode-ms.json), times a
// factor. Factor 1 is this machine; 4 and 10 are made up, for a slower device. A headset's own decode: UNKNOWN.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const root = "/home/user/workspace/VR-Poker";
const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const seeds = flag("seeds", "1987,2,3").split(",").map(Number);
const factors = flag("factors", "1,4,10").split(",").map(Number);
const { register } = await import(`${root}/node_modules/tsx/dist/esm/api/index.mjs`);
register();
const imp = (p) => import(pathToFileURL(`${root}/${p}`).href);
const { readTheList } = await imp("src/sound/testing/listread.ts");
const read = await readTheList();
const { startNight } = await imp("src/capture/worldtake.ts");
const { createLoader } = await imp("src/sound/loader.ts");
const { createPlayer } = await imp("src/sound/player.ts");
const { FakeAudio, settle } = await imp("src/sound/testing/fake-audio.ts");
const { config, clockNumbers } = await imp("src/core/config.ts");
const { TUNING } = await imp("src/sound/tuning.ts");
const { radioAt } = await imp("src/sound/radio.ts");
const clock = clockNumbers(config);
const TICK_MS = 1000 / clock.tickHz;
const listBytes = readFileSync(`${root}/public/audio/manifest.json`);
const list = JSON.parse(listBytes.toString("utf8"));
const decodeMs = JSON.parse(readFileSync("/tmp/look/mend/b3664/decode-ms.json", "utf8"));
const enc = new TextEncoder();
const bytesOf = (text) => {
  const b = enc.encode(text);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
};

const run = async (seed, factor) => {
  const audio = new FakeAudio();
  let vnow = 0; // ms on the made-up clock
  const pending = [];
  const fileOfBuffer = new WeakMap();
  let decodes = 0;
  const unknownFiles = new Set();
  const fetchBytes = async (url) => {
    if (url.endsWith("manifest.json")) return listBytes.buffer.slice(listBytes.byteOffset, listBytes.byteOffset + listBytes.byteLength);
    const file = url.replace(/^.*audio\/(opus|mp3)\//, "").replace(/\.(ogg|mp3)$/, "");
    const d = decodeMs[file];
    if (!d) {
      if (!file.includes("decode-test")) unknownFiles.add(file);
      return bytesOf(`FAKE opus 0.1 1 ${file}`);
    }
    return bytesOf(`FAKE opus ${d.length / d.rate} ${d.channels} ${file}`);
  };
  const decode = (bytes) => {
    const file = new TextDecoder().decode(new Uint8Array(bytes)).split(" ")[4];
    const ms = (decodeMs[file]?.ms ?? 1) * factor;
    decodes++;
    return new Promise((resolve, reject) => pending.push({ due: vnow + ms, run: () => audio.decodeAudioData(bytes).then((b) => (fileOfBuffer.set(b, file), resolve(b)), reject) }));
  };
  /** Runs every decode that lands by `to`, each at its own time, so that a decode started by another's landing starts then. */
  const pass = async (to) => {
    for (;;) {
      let k = -1;
      for (let i = 0; i < pending.length; i++) if (pending[i].due <= to && (k < 0 || pending[i].due < pending[k].due)) k = i;
      if (k < 0) break;
      const [ev] = pending.splice(k, 1);
      vnow = ev.due;
      ev.run();
      await settle(30);
    }
    vnow = to;
  };
  // The page's own options (src/sound/index.ts): a line is decoded at the context's rate in one channel, 4 bytes a sample.
  const loader = createLoader({ fetchBytes, decode, log: () => {}, now: () => vnow / 1000 }, { decodedLineBytesPerSecond: audio.sampleRate * 1 * 4 });
  loader.begin();
  await settle();
  // Before the night: everything the loader loads by itself is in (the best case for the line).
  while (pending.length) {
    await pass(Math.min(...pending.map((p) => p.due)));
    await settle();
  }
  const loadMs = vnow;
  const before = loader.stats();
  const player = createPlayer({ audio, loader, config, clock, guard: false });
  await player.resume();
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = () => night.engine.world;
  const rows = [];
  const comingOf = new Map();
  const starts = [];
  let seen = 0;
  let seenStarts = audio.starts.length;
  let t = 0;
  const t0 = vnow;
  const ahead = Math.round(TUNING.musicAheadSeconds * clock.tickHz);
  const LIMIT = 60 * 60 * 90;
  let endedAt = null;
  let after = 0;
  while (t < LIMIT && after < 120) {
    night.engine.step(1);
    t++;
    const w = world();
    if (w.game.over) {
      if (endedAt === null) endedAt = t;
      after++;
    }
    // The page's draw (src/sound/index.ts), its two wants, copied.
    const now = w.room.radio.pieceId;
    const queue = w.room.radioQueue;
    const soon = queue?.order.length ? (queue.endsAt - w.tick <= ahead ? (queue.order[queue.index + 1] ?? null) : null) : radioAt(w.seed, w.tick + ahead, clock, config).pieceId;
    const wanted = [now, soon].filter((id) => id !== null && loader.fileState(id) === "waiting");
    for (const line of w.talk.coming ?? []) if (loader.fileState(line.lineId) === "fetched") wanted.push(line.lineId);
    // B3709 (4), the notice: the tick a line first stood in world.talk.coming, and the last tick it stood there.
    for (const line of w.talk.coming ?? []) { const c = comingOf.get(line.lineId); if (c && c.last >= w.tick - 1) c.last = w.tick; else comingOf.set(line.lineId, { first: w.tick, last: w.tick, startTick: line.startTick }); }
    if (wanted.length) loader.want(wanted);
    const ev = w.sound.events;
    for (; seen < ev.length; seen++) {
      const e = ev[seen];
      if (e.action === "play" && e.kind === "line") rows.push({ n: rows.length, tick: e.tick, readAt: w.tick, notice: (() => { const c = comingOf.get(e.id); return c && c.last >= w.tick - 1 ? w.tick - c.first : null; })(), id: e.id, key: e.key, offsetTicks: e.offsetTicks, state: loader.fileState(e.id), seconds: decodeMs[`voice/${e.id}`]?.seconds ?? null, decodeMs: (decodeMs[`voice/${e.id}`]?.ms ?? null) });
    }
    player.sync(w);
    for (; seenStarts < audio.starts.length; seenStarts++) {
      const s = audio.starts[seenStarts];
      const file = fileOfBuffer.get(s.buffer);
      if (file && file.startsWith("voice/")) starts.push({ id: file.slice(6), atTick: w.tick, when: s.started.when, offset: s.started.offset, used: false });
    }
    await pass(t0 + t * TICK_MS);
  }
  // Each line row and the start that is its own: the first start of its id, not used yet, at or after its read.
  for (const r of rows) {
    const s = starts.find((x) => !x.used && x.id === r.id && x.atTick >= r.readAt);
    if (s) {
      s.used = true;
      r.startedAt = s.atTick;
      r.heldTicks = s.atTick - r.readAt;
      r.intoMs = Math.round((s.offset - (r.offsetTicks / clock.tickHz)) * 1000);
    } else r.startedAt = null;
  }
  const stats = player.stats();
  {
    const mb = (id) => ((decodeMs[`voice/${id}`]?.length ?? 0) * 4) / 1048576;
    const ids = [...new Set(rows.map((r) => r.id))];
    const firstState = new Map();
    for (const r of rows) if (!firstState.has(r.id)) firstState.set(r.id, r.state);
    const out0 = ids.filter((id) => firstState.get(id) === "fetched");
    const sum = (a) => a.reduce((x, id) => x + mb(id), 0);
    console.log(`NOTICE seed ${seed} x${factor}: ticks on which world.talk.coming held a line after the talk's step: ids seen ${comingOf.size}. Line rows ${rows.length}; different lines ${ids.length}, ${sum(ids).toFixed(1)} MB decoded; of them not decoded when first read ${out0.length}, ${sum(out0).toFixed(1)} MB; rows of a line said before in the night and held again: ${rows.filter((r) => r.state === "fetched").length - out0.length}`);
  }
  return { seed, factor, ticks: t, endedAt, loadMs, before, after: loader.stats(), stats, decodes, unknownFiles: [...unknownFiles], rows, startsNotMatched: starts.filter((s) => !s.used).length };
};

const out = [];
for (const seed of seeds) {
  for (const factor of factors) {
    const r = await run(seed, factor);
    const lines = r.rows;
    const onTime = lines.filter((x) => x.startedAt !== null && x.heldTicks === 0);
    const held = lines.filter((x) => x.startedAt !== null && x.heldTicks > 0);
    const never = lines.filter((x) => x.startedAt === null);
    const worst = held.reduce((a, b) => (!a || b.intoMs > a.intoMs ? b : a), null);
    const n = (f) => held.filter(f).length;
    const byState = (s) => lines.filter((x) => x.state === s).length;
    console.log(`seed ${seed}, decode x${factor}: the night ${r.ticks} ticks (${(r.ticks / clock.tickHz / 60).toFixed(1)} min; over at ${r.endedAt}); before tick 0 the loader held ${r.before.loaded} files decoded, ${r.before.fetched} lines fetched and not decoded, ${r.before.decodedLineMegabytes.toFixed(1)} MB of decoded lines (its own loading took ${(r.loadMs / 1000).toFixed(1)} s of decode on the made-up clock).`);
    console.log(`  line rows ${lines.length}: decoded when read ${byState("loaded")}, fetched and not decoded when read ${byState("fetched")}, other ${lines.length - byState("loaded") - byState("fetched")}. Started on their read ${onTime.length}; HELD and started late ${held.length}; never started ${never.length}${never.length ? ` (${never.slice(0, 6).map((x) => `${x.id}@${x.tick} ${x.state}`).join(", ")})` : ""}.`);
    console.log(`  the held: into the file (ms not played) most ${worst ? `${worst.intoMs} ms (${worst.id}, tick ${worst.tick}, held ${worst.heldTicks} ticks, its decode ${(worst.decodeMs * factor).toFixed(0)} ms, its file ${worst.seconds} s)` : "none"}; median ${held.length ? held.map((x) => x.intoMs).sort((a, b) => a - b)[held.length >> 1] : 0} ms; over 50 ms: ${n((x) => x.intoMs > 50)}, over 100 ms: ${n((x) => x.intoMs > 100)}, over 250 ms: ${n((x) => x.intoMs > 250)}. Player: ${JSON.stringify({ started: r.stats.started, late: r.stats.late, notLoaded: r.stats.notLoaded, waitingForFile: r.stats.waitingForFile, unknown: r.stats.unknown })}; decodes asked ${r.decodes}; files with no measured decode ${r.unknownFiles.length}; voice starts with no row ${r.startsNotMatched}.`);
    out.push({ ...r, rows: undefined, lines: lines.length, notices: lines.map((x) => ({ id: x.id, tick: x.tick, notice: x.notice, held: x.startedAt !== null && x.heldTicks > 0, state: x.state })), held: held.map((x) => ({ id: x.id, tick: x.tick, heldTicks: x.heldTicks, intoMs: x.intoMs, notice: x.notice, offsetTicks: x.offsetTicks, state: x.state, seconds: x.seconds })), never: never.map((x) => ({ id: x.id, tick: x.tick, state: x.state })) });
  }
}
writeFileSync(flag("out", "/tmp/look/mend/b3664/heldlines.json"), JSON.stringify(out, null, 1));
process.exit(0);
