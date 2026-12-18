// THE HELD LINES OF A NIGHT (the lead's B3664 (3), B3709 (4), B3745 (2)): a model, no sample is made.
// A line is HELD when its row is read before its file is decoded (the loader keeps 96 MB of decoded lines; a night
// says more). The player starts it when its decode lands. This runs one whole night through the real loader and the
// real player and says, for every line row, when it was read and when and where in its file it started.
//
// WHAT IS REAL: the night (startNight of src/capture/worldtake.ts, preset night.first, autoplay on, the list read),
// the loader (src/sound/loader.ts), the player (src/sound/player.ts), the game's list (public/audio/manifest.json)
// and the page's own wants each frame, by the page's own helper (src/sound/wants.ts, pageWants: the radio's piece;
// a line of world.talk.coming that is fetched and not decoded; and, B11161, the first line of a play that is set
// off and has said nothing yet, on the same condition). Nothing of it is copied here.
// WHAT IS MADE UP: the clock (one read of the sound's rows a tick, 60 a second; a headset draws 72 to 120 frames a
// second); the audio (FakeAudio: no sample is made; its clock is set to the night's own time at each read, tick /
// tickHz, so a voice that has played to its end is let go by the player as on the page, and the time a voice is
// told to stop at is read; until B3771 the clock stood still and no voice ended by itself); every fetch answers at once (every file is
// fetched before the night, and the loader has decoded all it decodes by itself before tick 0: the best case for a
// line); a decode takes the ms MEASURED for that file on the build machine (decode-ms.json beside this file) times
// a factor. Factor 1 is the build machine; 4 and 10 are made up, for a slower device. A headset's decode: UNKNOWN.
//
// One night feeds one loader and one player for each factor: the night does not read the sound, so it is the same
// night for all of them. The parts of the game come in as arguments, so a tool (under tsx) and a test (under
// vitest) run the same lines: see tests/livesound.heldlines.test.ts and pipeline/sound/heldlines.mjs.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");

/** The measured decode of every shipped file: file -> { ms, length, rate, channels }, with a line for a file not measured. */
export const decodeTimes = (list) => {
  const raw = JSON.parse(readFileSync(join(here, "decode-ms.json"), "utf8")).files;
  const perSecond = {};
  for (const [file, [ms, length, rate]] of Object.entries(raw)) (perSecond[file.split("/")[0]] ??= []).push(ms / (length / rate));
  const middle = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
  const seconds = new Map();
  for (const item of Object.values(list.items ?? {})) for (const p of item.pieces ?? []) seconds.set(p.file, p.seconds);
  const notMeasured = new Set();
  return {
    notMeasured,
    of: (file) => {
      const m = raw[file];
      if (m) return { ms: m[0], length: m[1], rate: m[2], channels: m[3] };
      const s = seconds.get(file);
      if (s === undefined) return null;
      notMeasured.add(file);
      return { ms: s * middle(perSecond[file.split("/")[0]] ?? [2]), length: Math.round(s * 48000), rate: 48000, channels: 1 };
    },
  };
};

/**
 * One night, one loader and player for each factor. `parts`: { startNight, createLoader, createPlayer, FakeAudio,
 * settle, config, clock, pageWants, linesSetOff }. Returns one answer for each factor, in the order given.
 * `pageWants` is src/sound/wants.ts's and `linesSetOff` src/talk/system.ts's: both must be given (a night without
 * them is not the page's night).
 */
export const heldNight = async (parts, seed, factors) => {
  const { startNight, createLoader, createPlayer, FakeAudio, settle, config, clock, pageWants, linesSetOff } = parts;
  // B11430, a NEGATIVE CONTROL asked for by name and by nothing else: `olderTwoWants: true` runs the same night with
  // the page's helper and no reader of the plays set off, which is the two wants the page had before B11161 (the
  // radio's piece; a line of world.talk.coming). It is not the page's night and no row of a test may pass by it.
  const olderTwoWants = parts.olderTwoWants === true;
  // B11507: the faces' reader of the wordless sounds the men wait to make (src/faces/wordless.ts, `wordlessWanted`),
  // handed in as the page's is (src/core/systems.ts). None given, or the control above: that want is not made.
  const soundsWanted = olderTwoWants || typeof parts.soundsWanted !== "function" ? null : parts.soundsWanted;
  if (typeof pageWants !== "function") throw new Error("heldNight: parts.pageWants is not given (src/sound/wants.ts)");
  if (typeof linesSetOff !== "function") throw new Error("heldNight: parts.linesSetOff is not given (src/talk/system.ts)");
  const TICK_MS = 1000 / clock.tickHz;
  const listBytes = readFileSync(join(root, "public/audio/manifest.json"));
  const list = JSON.parse(listBytes.toString("utf8"));
  const times = decodeTimes(list);
  const enc = new TextEncoder();
  const bytesOf = (text) => {
    const b = enc.encode(text);
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  };
  const rigs = [];
  for (const factor of factors) {
    const audio = new FakeAudio();
    const rig = { factor, audio, vnow: 0, pending: [], fileOfBuffer: new WeakMap(), decodes: 0, unknownFiles: new Set(), rows: [], starts: [], seenStarts: 0, mostMb: 0, speaking: [], made: [], madeOfBuffer: new WeakMap(), speakingLetGo: 0, mostOutsideMb: 0, mostAliveMb: 0 };
    const fetchBytes = async (url) => {
      if (url.endsWith("manifest.json")) return listBytes.buffer.slice(listBytes.byteOffset, listBytes.byteOffset + listBytes.byteLength);
      const file = url.replace(/^.*audio\/(opus|mp3)\//, "").replace(/\.(ogg|mp3)$/, "");
      const d = times.of(file);
      if (!d) {
        if (!file.includes("decode-test")) rig.unknownFiles.add(file);
        return bytesOf(`FAKE opus 0.1 1 ${file}`);
      }
      return bytesOf(`FAKE opus ${d.length / d.rate} ${d.channels} ${file}`);
    };
    const decode = (bytes) => {
      const file = new TextDecoder().decode(new Uint8Array(bytes)).split(" ")[4];
      const ms = (times.of(file)?.ms ?? 1) * factor;
      rig.decodes++;
      return new Promise((resolve, reject) => rig.pending.push({ due: rig.vnow + ms, run: () =>
            audio.decodeAudioData(bytes).then((b) => {
              rig.fileOfBuffer.set(b, file);
              // One record for each decode of a voice file; `used` when a voice starts on its samples.
              const made = { file, used: false, atMs: rig.vnow };
              if (file.startsWith("voice/")) rig.made.push(made);
              rig.madeOfBuffer.set(b, made);
              resolve(b);
            }, reject),
        }),
      );
    };
    /** Runs every decode that lands by `to`, each at its own time, so that a decode started by another's landing starts then. */
    rig.pass = async (to) => {
      for (;;) {
        let k = -1;
        for (let i = 0; i < rig.pending.length; i++) if (rig.pending[i].due <= to && (k < 0 || rig.pending[i].due < rig.pending[k].due)) k = i;
        if (k < 0) break;
        const [ev] = rig.pending.splice(k, 1);
        rig.vnow = ev.due;
        ev.run();
        await settle(30);
        // The most decoded line bytes alive, read after every decode that lands (the loader lets lines go there).
        rig.mostMb = Math.max(rig.mostMb, rig.loader.stats().decodedLineMegabytes);
      }
      rig.vnow = to;
    };
    // The page's own options (src/sound/index.ts): a line is decoded at the context's rate in one channel, 4 bytes a sample.
    rig.loader = createLoader({ fetchBytes, decode, log: () => {}, now: () => rig.vnow / 1000 }, { decodedLineBytesPerSecond: audio.sampleRate * 1 * 4 });
    rig.loader.begin();
    await settle();
    // Before the night: everything the loader loads by itself is in.
    while (rig.pending.length) {
      await rig.pass(Math.min(...rig.pending.map((p) => p.due)));
      await settle();
    }
    rig.loadMs = rig.vnow;
    rig.before = rig.loader.stats();
    rig.mostMbBefore = rig.mostMb;
    rig.mostMb = rig.before.decodedLineMegabytes;
    // The decodes before the night are the loading's own: the night's count starts here.
    rig.madeBefore = rig.made;
    rig.made = [];
    rig.player = createPlayer({ audio, loader: rig.loader, config, clock, guard: false });
    await rig.player.resume();
    rig.t0 = rig.vnow;
    rigs.push(rig);
  }
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const LIMIT = 60 * 60 * 90;
  let t = 0;
  let seen = 0;
  let endedAt = null;
  let after = 0;
  // The tick a line was first seen in world.talk.coming (the talk has answered with it; it starts on a later tick).
  const comingSeen = new Map();
  while (t < LIMIT && after < 120) {
    night.engine.step(1);
    t++;
    const w = night.engine.world;
    if (w.game.over) {
      if (endedAt === null) endedAt = t;
      after++;
    }
    const ev = w.sound.events;
    const fresh = [];
    for (; seen < ev.length; seen++) {
      const e = ev[seen];
      if (e.kind === "line" && (e.action === "play" || e.action === "stop")) fresh.push(e);
    }
    // The talk's own word on the lines that started this tick: the row (moment) each belongs to.
    const moments = new Map();
    for (const line of w.talk.coming ?? []) if (!comingSeen.has(`${line.lineId}@${line.startTick}`)) comingSeen.set(`${line.lineId}@${line.startTick}`, w.tick);
    for (const line of w.talk.started ?? []) moments.set(line.lineId, { momentId: line.momentId, endTick: line.endTick, what: line.what, noticeTicks: comingSeen.has(`${line.lineId}@${line.startTick}`) ? line.startTick - comingSeen.get(`${line.lineId}@${line.startTick}`) : 0 });
    for (const rig of rigs) {
      // The page's draw (src/sound/index.ts): its wants, by the page's own helper.
      const wanted = pageWants(w, { fileState: (id) => rig.loader.fileState(id), clock, config, linesSetOff: olderTwoWants ? null : linesSetOff, soundsWanted });
      if (wanted.length) rig.loader.want(wanted);
      for (const e of fresh) {
        if (e.action === "stop") {
          rig.rows.push({ stop: true, tick: e.tick, readAt: w.tick, id: e.id, key: e.key });
          continue;
        }
        const d = times.of(`voice/${e.id}`);
        const m = moments.get(e.id) ?? null;
        rig.rows.push({ tick: e.tick, readAt: w.tick, id: e.id, key: e.key, offsetTicks: e.offsetTicks, state: rig.loader.fileState(e.id), seconds: d ? d.length / d.rate : null, decodeMs: d ? d.ms * rig.factor : null, momentId: m ? m.momentId : null, endTick: m ? m.endTick : null, noticeTicks: m ? m.noticeTicks : null });
      }
      rig.audio.currentTime = t / clock.tickHz;
      rig.player.sync(w);
      for (; rig.seenStarts < rig.audio.starts.length; rig.seenStarts++) {
        const s = rig.audio.starts[rig.seenStarts];
        const file = rig.fileOfBuffer.get(s.buffer);
        const made = rig.madeOfBuffer.get(s.buffer);
        if (made) made.used = true;
        if (file && file.startsWith("voice/")) {
          rig.starts.push({ id: file.slice(6), atTick: w.tick, offset: s.started.offset, when: s.started.when, source: s, used: false });
          rig.speaking.push({ id: file.slice(6), source: s, ends: s.started.when + s.buffer.duration - s.started.offset, bytes: s.buffer.length * s.buffer.numberOfChannels * 4, letGo: false });
        }
      }
      // SPEAKING AND LET GO (the lead's B3783 (3)(a)): a voice keeps its own decoded samples until it ends. A line
      // the loader has let go while its voice still speaks is alive outside the loader's count of decoded bytes.
      const at = rig.audio.currentTime;
      rig.speaking = rig.speaking.filter((v) => at < v.ends && (v.source.stopped === null || at < v.source.stopped));
      let outside = 0;
      for (const v of rig.speaking) {
        if (rig.loader.fileState(v.id) === "loaded") continue;
        if (!v.letGo) {
          v.letGo = true;
          rig.speakingLetGo++;
        }
        outside += v.bytes;
      }
      rig.mostOutsideMb = Math.max(rig.mostOutsideMb, outside / (1024 * 1024));
      rig.mostAliveMb = Math.max(rig.mostAliveMb, rig.loader.stats().decodedLineMegabytes + outside / (1024 * 1024));
      await rig.pass(rig.t0 + t * TICK_MS);
    }
  }
  return rigs.map((rig) => {
    const lines = rig.rows.filter((r) => !r.stop);
    // Each line row and the start that is its own: the first start of its id, not used yet, at or after its read.
    for (const r of lines) {
      const s = rig.starts.find((x) => !x.used && x.id === r.id && x.atTick >= r.readAt);
      if (s) {
        s.used = true;
        r.startedAt = s.atTick;
        r.heldTicks = s.atTick - r.readAt;
        // Seconds of the file not played, counted from the row's own start in it.
        r.intoSeconds = s.offset - r.offsetTicks / clock.tickHz;
        r.lagMs = r.heldTicks * TICK_MS;
        // The audio's time it started at, and the time the player told it to stop at (null: it played to its end).
        r.when = s.when;
        r.stopAt = s.source.stopped;
      } else r.startedAt = null;
    }
    return { seed, factor: rig.factor, wants: olderTwoWants ? "the older two" : "the page's", nightDecodes: rig.made.length, forNothing: rig.made.filter((m) => !m.used).map((m) => m.file.slice(6)), mostMb: rig.mostMb, speakingLetGo: rig.speakingLetGo, mostOutsideMb: rig.mostOutsideMb, mostAliveMb: rig.mostAliveMb, mostMbBeforeTheNight: rig.mostMbBefore, ticks: t, endedAt, loadMs: rig.loadMs, before: rig.before, after: rig.loader.stats(), stats: rig.player.stats(), decodes: rig.decodes, unknownFiles: [...rig.unknownFiles], notMeasured: [...times.notMeasured], rows: rig.rows, lines, held: lines.filter((r) => r.startedAt !== null && r.heldTicks > 0), never: lines.filter((r) => r.startedAt === null), startsNotMatched: rig.starts.filter((s) => !s.used).length };
  });
};

/**
 * The held lines of one run that are a LATER LINE OF A ROW of the talk: the same momentId as a line before them,
 * the lines of one saying of the row, each no more than 20 s of ticks after the one before it. A row of play "who"
 * said by one man and then by another inside 20 s counts as one saying here.
 */
export const laterLines = (r, tickHz) => {
  const lines = r.lines;
  const under = [];
  for (const h of r.held) {
    if (!h.momentId) continue;
    const i = lines.findIndex((x) => x.readAt === h.readAt && x.id === h.id);
    let first = null;
    let last = h;
    for (let k = i - 1; k >= 0; k--) {
      const x = lines[k];
      if (x.momentId !== h.momentId) continue;
      if (last.tick - x.tick > 20 * tickHz) break;
      first = x;
      last = x;
    }
    if (first) under.push({ id: h.id, tick: h.tick, momentId: h.momentId, heldTicks: h.heldTicks, ticksAfterFirst: h.tick - first.tick, decodeMs: h.decodeMs, noticeTicks: h.noticeTicks ?? 0 });
  }
  return under;
};

/** The game's parts for `heldNight`, under tsx (a tool). A test imports them itself. */
export const partsUnderTsx = async () => {
  const { pathToFileURL } = await import("node:url");
  const { register } = await import(pathToFileURL(join(root, "node_modules/tsx/dist/esm/api/index.mjs")).href);
  register();
  const imp = (p) => import(pathToFileURL(join(root, p)).href);
  const { readTheList } = await imp("src/sound/testing/listread.ts");
  const read = await readTheList();
  const { startNight } = await imp("src/capture/worldtake.ts");
  const { createLoader } = await imp("src/sound/loader.ts");
  const { createPlayer } = await imp("src/sound/player.ts");
  const { FakeAudio, settle } = await imp("src/sound/testing/fake-audio.ts");
  const { config, clockNumbers } = await imp("src/core/config.ts");
  const { TUNING } = await imp("src/sound/tuning.ts");
  const { pageWants } = await imp("src/sound/wants.ts");
  const { linesSetOff } = await imp("src/talk/system.ts");
  return { read, startNight, createLoader, createPlayer, FakeAudio, settle, config, clock: clockNumbers(config), TUNING, pageWants, linesSetOff };
};
