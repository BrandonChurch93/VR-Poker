// THE PAGE'S OWN SOUND, WIRED BY THE NIGHT'S MAKER (B11181, Dec 17, 2026): checks that RUN, not ones that read text.
// The page's one sound (src/sound/index.ts, `sound`) is started the way the page starts it: no part is handed in.
// The browser is made up: a made-up AudioContext stands where the browser's is, and a made-up `fetch` answers
// the list of sounds from the repo and each sound file with a made-up file of the list's own length. The night
// is made by the game's own maker (startNight -> createEngine -> makeSystems in src/core/systems.ts), in live
// play with the stand-in player's moves, and the page's own draw is called once a tick, as the page calls it.
// The checked word times of the voice files are loaded as the page loads them (src/main.ts, loadWordTimes: asked
// of the sound once it has read the list), into the same fresh modules the night's talk is made from, in every run.
// No clock of the wall: the loader's clock stands still.
//   1. THE WIRE. The first time the talk has a play set off whose first line is fetched and not decoded, the
//      page's draw asks the loader for it and it is decoded before the talk says it. With the handing-in line
//      taken out of src/core/systems.ts the line stays not decoded until it is said, and this test fails.
//   2. NOTHING LATE, NOTHING TWICE. The whole night: every voice the page starts has a play row of its own (so
//      no line starts twice, and a line that was asked for ahead and then not said never sounds), no voice
//      starts after its own line's stop row, and a line that was cut does not sound again without a new row.
//      NOT COVERED HERE (MEASURED Dec 17, 2026, seed 2): this night of live play stops no spoken line (0 stop
//      rows of lines, 0 voices cut by the player), so the cut of a spoken line is not met on this path; the
//      receipt prints both counts. tests/talk.wordcut-night.test.ts has the cut (the engine's own stop row on
//      the real loader and player).
//      Test 4 plays a night by the keys to look for one.
//   3. A FILE THE SITE DOES NOT HAVE. The same first line, not on the site: the night goes on, its row is still
//      written, no voice of it ever starts, and nothing of it is decoded.
//   4. THE PLAYER'S OWN KEYS (B11193). The same page, the same maker, and nobody plays for the player: each
//      of his moves is a key of the desktop, read by the page's own reader (src/hands/shortcuts.ts, pokerKeys) and
//      put in the next tick's inputs as src/main.ts does on a keydown; he presses on the first tick the game asks
//      him. The same rules as 2 are held over that night, and each stop row of a line that had a voice sounding
//      finds that voice stopped by the player. The receipt says how many moves the game took from the keys, how
//      many of them while a man was speaking, the stop rows and the cuts. Seed 1987: MEASURED Dec 17, 2026, the
//      keyed nights of seeds 2, 3 and 96 stop no line; this one stops one early in the night.
//   5. A FILE THAT COMES LATE (B11193). The same keyed night, and the file of the line that was stopped in 4
//      comes late, three ways: (a) the made-up site answers for it only a second after that line's stop row in
//      4; (b) the site answers at once and the made-up browser finishes decoding it midway between the line's
//      stop row and the tick the talk told the line would end (MEASURED: with the player's dropping of a waiting
//      line on its stop row taken out, a voice of it starts then and this test fails); (c) the browser
//      finishes decoding it half a second after the line's row in 4, while the line is being said. Whatever
//      the talk does without the file, no voice of that line starts after its row is over or stopped, none
//      without a row, and no more voices than rows. The receipt says what the talk did in each.
//   6. A HELD LINE STOPPED AT A WORD (B11204). The line stopped in 4, its decode ending 10, 20, 30 ... ticks
//      after its row: the voice starts at the file's first sample, that much behind the night. Its stop row
//      comes on the same tick as with the file and the next man's voice starts on the same tick (the game and
//      the other man are not delayed). The held voice is ended with the word IT is saying when the stop is
//      read: by the talk's own rule for a word's end (endOfWordTick) at the voice's own place in its file, and
//      the same fade as in 4. It is not run on to the row's place in the file under the next man.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";

const listBytes = readFileSync("public/audio/manifest.json");
const list = JSON.parse(listBytes.toString("utf8")) as { items: Record<string, { pieces?: { file: string; seconds: number }[] }> };
const seconds = new Map<string, number>();
for (const item of Object.values(list.items ?? {})) for (const p of item.pieces ?? []) seconds.set(p.file, p.seconds);
const tickHz = clockNumbers(config).tickHz;
const enc = new TextEncoder();
const bytesOf = (text: string) => { const b = enc.encode(text); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; };

/** What the made-up browser keeps for a test to read. */
const browser = { asked: [] as string[], missing: null as string | null, late: null as { file: string; what: "fetch" | "decode"; gate: Promise<void>; asked: number } | null, contexts: [] as FakeAudio[], fileOf: new WeakMap<object, string>() };

beforeAll(() => {
  vi.stubGlobal(
    "AudioContext",
    class extends FakeAudio {
      constructor(_options?: object) {
        super();
        browser.contexts.push(this);
      }
      // Each decoded buffer remembers the file it came from (a made-up file carries its own name).
      async decodeAudioData(bytes: ArrayBuffer) {
        const file = new TextDecoder().decode(new Uint8Array(bytes)).split(" ")[4];
        // A file the browser is slow to decode: the decode ends only when the night opens the gate.
        if (browser.late?.what === "decode" && file === browser.late.file) { browser.late.asked++; await browser.late.gate; }
        const buffer = await super.decodeAudioData(bytes);
        browser.fileOf.set(buffer as unknown as object, file);
        return buffer;
      }
    },
  );
  vi.stubGlobal("performance", { now: () => 0 });
  vi.stubGlobal("fetch", async (input: unknown) => {
    const url = String(input);
    browser.asked.push(url);
    const answer = (status: number, bytes: ArrayBuffer | null) => ({ ok: status === 200, status, headers: { get: () => "application/octet-stream" }, arrayBuffer: async () => bytes as ArrayBuffer, json: async () => { throw new Error("no json"); }, text: async () => "" });
    if (url.endsWith("audio/manifest.json")) return answer(200, listBytes.buffer.slice(listBytes.byteOffset, listBytes.byteOffset + listBytes.byteLength) as ArrayBuffer);
    const m = /audio\/(opus|mp3)\/(.*)\.(ogg|mp3)$/.exec(url);
    if (!m || m[2] === browser.missing) return answer(404, null);
    // A file that comes late: the site's answer waits until the night opens the gate.
    if (browser.late?.what === "fetch" && m[2] === browser.late.file) { browser.late.asked++; await browser.late.gate; }
    return answer(200, bytesOf(`FAKE opus ${seconds.get(m[2]) ?? 0.1} 1 ${m[2]}`));
  });
});
afterAll(() => vi.unstubAllGlobals());

type Row = { id: string; tick: number; stop: boolean; atWord: boolean };
/** The player's key for what the game asks of him (src/copy.ts, pokerKeys): ante, bet or raise, stand pat, show, stake the keys. */
const KEY: Record<string, string> = { ante: "a", turn: "b", draw: "d", show: "s", stake_keys: "y" };
/** One night of live play on the page's own sound, to `end` ticks; `missing`: a file the site does not have. */
const pageNight = async (end: number, missing: string | null, o: { seed?: number; byKeys?: boolean; late?: { file: string; what: "fetch" | "decode"; fromTick: number } } = {}) => {
  const byKeys = o.byKeys === true;
  let openGate: (() => void) | null = null;
  browser.late = o.late ? { file: o.late.file, what: o.late.what, gate: new Promise<void>((done) => { openGate = done; }), asked: 0 } : null;
  let openedAt: number | null = null;
  /** The lines the talk started, as the world told them: the tick, the tick it ends, and whether it started with no file. */
  const said: { id: string; man: string; tick: number; end: number; setOff: number | null; notLoaded: boolean }[] = [];
  vi.resetModules();
  browser.asked = [];
  browser.contexts = [];
  browser.missing = missing;
  const { sound, system } = await import("../src/sound");
  const { startNight } = await import("../src/capture/worldtake");
  const { linesSetOff } = await import("../src/talk/system");
  const start = await sound.prepare();
  expect(start.state, JSON.stringify(start)).toBe("ready");
  // The page's own loading of the word times (src/main.ts, loadWordTimes), in this run's own modules.
  const { wordTimesList } = await import("../src/capture/wordtimes");
  const { useWordlessStarts } = await import("../src/faces/laugh-sound");
  const { useWordTimes, wordTimesOf, endOfWordTick } = await import("../src/talk/captions");
  const { LINE } = await import("../src/talk/data");
  const timesList = wordTimesList(LINE.keys(), (lineId: string) => sound.lineTiming(lineId));
  const wordRows = useWordTimes(timesList);
  useWordlessStarts(timesList);
  expect(wordRows.kept, "the word times were not loaded").toBeGreaterThan(0);
  // The loading's own decodes, to their end.
  for (let i = 0, last = -1; i < 400; i++) {
    await settle(20);
    const now = sound.stats().loader?.decodedLineMegabytes ?? 0;
    if (now === last && i > 5) break;
    last = now;
  }
  expect(sound.sitDown()).toBe(true);
  expect(browser.contexts.length).toBe(1);
  const audio = browser.contexts[0];
  const night = startNight({ preset: "night.first", seed: o.seed ?? 2, mode: "live", autoplay: !byKeys, ...(byKeys ? { byHands: true } : {}) } as Parameters<typeof startNight>[0]);
  expect(night.engine.world.mode).not.toBe("capture");
  // By the keys: a keydown of the page is priced against the world as it stands and read with the next tick's inputs.
  const { pokerKeys } = await import("../src/hands/shortcuts");
  const { stillInputs } = await import("../src/core/world");
  const keys = pokerKeys();
  const queued: string[] = [];
  if (byKeys) night.setSource({ name: "keys", at: (tick) => { const inputs = stillInputs(tick, config); inputs.presses.push(...queued.splice(0)); return inputs; } });
  let askedOf = "";
  let sent: { step: number; what: string; tick: number } | null = null;
  /** The moves the game took from a key: the tick, what was asked, and the lines speaking on that tick. */
  const keyed: { tick: number; what: string; speaking: string[] }[] = [];
  const rows: Row[] = [];
  const starts: { id: string; tick: number; source: FakeAudio["starts"][number] }[] = [];
  /** The lines the talk named (a play set off, nothing said yet): the tick first named in a run, and the last. */
  const named = new Map<string, { id: string; from: number; to: number }>();
  const runs: { id: string; from: number; to: number }[] = [];
  let found: { id: string; tick: number } | null = null;
  let loadedAt: number | null = null;
  let seenRows = 0;
  let seenStarts = 0;
  let ended = end;
  for (let t = 0; t < end; t++) {
    if (byKeys) {
      const before = night.engine.world;
      const p = before.game.pending;
      const name = p ? `${before.game.stepNumber}:${p.what}` : "";
      if (p && p.actor === "You" && name !== askedOf && KEY[p.what]) {
        const press = keys.press(before, KEY[p.what]);
        if (press) { queued.push(press); askedOf = name; sent = { step: before.game.stepNumber, what: p.what, tick: before.tick }; }
      }
    }
    night.engine.step(1);
    const w = night.engine.world;
    if (sent && w.game.stepNumber !== sent.step) {
      keyed.push({ tick: w.tick, what: sent.what, speaking: (w.talk.speaking ?? []).filter((l) => l.cutTick === null || l.cutTick >= w.tick - 1).map((l) => l.lineId) });
      sent = null;
    }
    if (w.game.over) { ended = w.tick; break; }
    for (const l of w.talk.started ?? []) said.push({ id: l.lineId, man: l.speaker, tick: w.tick, end: l.endTick, setOff: l.setOffTick ?? null, notLoaded: l.notLoaded === true });
    if (o.late && openedAt === null && w.tick >= o.late.fromTick) { openedAt = w.tick; openGate!(); }
    for (; seenRows < w.sound.events.length; seenRows++) {
      const e = w.sound.events[seenRows];
      if (e.kind === "line" && (e.action === "play" || e.action === "stop")) rows.push({ id: e.id, tick: e.tick, stop: e.action === "stop", atWord: (e as { atWord?: boolean }).atWord === true });
    }
    const ids = linesSetOff(w);
    for (const id of ids) {
      const r = named.get(id);
      if (r && r.to === w.tick - 1) r.to = w.tick;
      else { const n = { id, from: w.tick, to: w.tick }; named.set(id, n); runs.push(n); }
    }
    // What the page could not have had already: a named line of the list that is not decoded on this tick.
    if (!found) {
      const id = ids.find((x) => !sound.isLineLoaded(x) && sound.lineSeconds(x) !== undefined);
      if (id) found = { id, tick: w.tick };
    }
    // The made-up context's clock is the night's own: one tick, one tick of sound. The page's own draw of live play
    // (a live frame's number is -1).
    audio.currentTime = w.tick / tickHz;
    system.draw?.(w, { tick: w.tick, shutter: 0, next: null, frame: -1 } as never);
    await settle();
    if (found && loadedAt === null && sound.isLineLoaded(found.id)) loadedAt = w.tick;
    for (; seenStarts < audio.starts.length; seenStarts++) {
      const file = browser.fileOf.get(audio.starts[seenStarts].buffer as unknown as object);
      if (file?.startsWith("voice/")) starts.push({ id: file.slice(6), tick: w.tick, source: audio.starts[seenStarts] });
    }
  }
  if (openGate) (openGate as () => void)();
  /** The talk's own rule: for a line at `place` ticks from its start, the tick (from its start) at which the word being said has ended. */
  const wordsEnd = (id: string, place: number) => endOfWordTick(id, 0, Number.MAX_SAFE_INTEGER, place, wordTimesOf(id));
  return { ended, wordRows, wordsOf: (id: string) => wordTimesOf(id), timingOf: (id: string) => sound.lineTiming(id), wordsEnd, keyed, said, openedAt, lateAsked: browser.late?.asked ?? 0, rows, starts, runs, found, loadedAt, asked: [...browser.asked], statsLine: sound.statsLine(), isLoaded: (id: string) => sound.isLineLoaded(id) };
};

const END = 60 * 60 * 30; // more ticks than the night has: the night is run to its end
let whole: Promise<Awaited<ReturnType<typeof pageNight>>> | null = null;
const theNight = () => (whole ??= pageNight(END, null));

test("1. the wire: a play's first line that is fetched and not decoded is decoded by the page's own draw before the talk says it", async () => {
  const n = await theNight();
  const said = n.found ? (n.rows.find((r) => !r.stop && r.id === n.found!.id && r.tick >= n.found!.tick)?.tick ?? null) : null;
  console.log(`RECEIPT 1 page wire: seed 2, live play, ${n.ended} ticks; the first set-off line found not decoded: ${n.found ? `${n.found.id} at tick ${n.found.tick}` : "none"}; decoded by tick ${n.loadedAt}; said at tick ${said}; files asked of the made-up site ${n.asked.length}; ${n.statsLine.slice(0, 160)}`);
  expect(n.found, "no play was set off with its first line fetched and not decoded in the ticks run").not.toBeNull();
  expect(said, "the line was not said in the ticks run").not.toBeNull();
  expect(n.loadedAt, "the page's draw did not bring the line in").not.toBeNull();
  // Decoded before the tick it is said, and at once: on the draw of the tick it was first named, or the next.
  expect(n.loadedAt as number).toBeLessThan(said as number);
  expect((n.loadedAt as number) - n.found!.tick).toBeLessThanOrEqual(1);
}, 900_000);

/** The rules of test 2 read off a night: what was said, what sounded, what was stopped. Prints the receipt. */
const ledger = (n: Awaited<ReturnType<typeof pageNight>>, label: string) => {
  const plays = n.rows.filter((r) => !r.stop).map((r) => ({ ...r, used: false }));
  const stops = n.rows.filter((r) => r.stop);
  const noRow: string[] = [];
  const afterStop: string[] = [];
  const afterEnd: string[] = [];
  /** Each voice with the man who says it and the seconds of the made-up context it sounds over. */
  const spans: { id: string; man: string; tick: number; from: number; to: number; offset: number }[] = [];
  let mostLag = 0;
  for (const s of n.starts) {
    const row = plays.find((r) => !r.used && r.id === s.id && r.tick <= s.tick);
    if (!row) { noRow.push(`${s.id} @${s.tick}`); continue; }
    row.used = true;
    mostLag = Math.max(mostLag, s.tick - row.tick);
    // The line as the world told it on its row's tick: a voice of it never starts on or after the tick it ends.
    const told = n.said.find((x) => x.id === s.id && x.tick >= row.tick && x.tick <= row.tick + 1);
    const src = s.source;
    const natural = src.started!.when + src.buffer!.duration - src.started!.offset;
    if (told) spans.push({ id: s.id, man: told.man, tick: s.tick, from: src.started!.when, offset: src.started!.offset, to: src.stopped === null ? natural : Math.min(natural, src.stopped) });
    if (told && s.tick >= told.end) afterEnd.push(`${s.id} @${s.tick} (ends ${told.end})`);
    // Its line's stop row written from its play row on, and before the voice started.
    if (stops.some((x) => x.id === s.id && x.tick >= row.tick && x.tick < s.tick)) afterStop.push(`${s.id} @${s.tick}`);
  }
  // One man, one voice: no voice of a man starts while an earlier voice of the same man still sounds (a line that
  // was held and then stopped at a word's end must not run on under his next line). The night's grain is one
  // tick: a file's last part of a tick under the same man's next line is counted apart and is not held against it.
  const sameMan: string[] = [];
  const pairs: string[] = [], soundTogether: string[] = [], wordsTogether: string[] = [], pairsNotKnown: string[] = [];
  let underATick = 0;
  const grain = 1 / tickHz;
  for (let i = 0; i < spans.length; i++) for (let j = i + 1; j < spans.length; j++) {
    const [x, y] = [spans[i], spans[j]];
    if (x.man !== y.man || !(y.from < x.to - 1e-9 && x.from < y.to - 1e-9)) continue;
    if (!(y.from < x.to - grain && x.from < y.to - grain)) underATick++;
    else sameMan.push(`${x.man}: ${x.id} @${x.tick} to ${(x.to * tickHz).toFixed(1)} and ${y.id} @${y.tick}`);
    // THE SAME PAIR BY WHAT SOUNDS AND WHAT IS SAID (the lead's B11204): two files of one man can lie over each
    // other in their silent ends alone. By the list's checked times of each file: where the earlier voice's sound
    // ends and its last word ends (or where it was stopped, if sooner), and where the later voice's sound and
    // first word begin. A pair with no checked times for either file is named apart: nothing is said of it.
    const [tx, ty] = [n.timingOf(x.id), n.timingOf(y.id)];
    const [wx, wy] = [n.wordsOf(x.id), n.wordsOf(y.id)];
    const soundTo = tx?.sound ? Math.min(x.to, x.from + tx.sound.to - x.offset) : null;
    const soundFrom = ty?.sound ? y.from + Math.max(0, ty.sound.from - y.offset) : null;
    const wordTo = wx?.length ? Math.min(x.to, x.from + wx[wx.length - 1].end - x.offset) : null;
    const wordFrom = wy?.length ? y.from + Math.max(0, wy[0].start - y.offset) : null;
    const t = (seconds: number | null) => (seconds === null ? "not known" : (seconds * tickHz).toFixed(2));
    const said = `${x.man}: ${x.id} @${x.tick} file to ${t(x.to)}, sound to ${t(soundTo)}, last word to ${t(wordTo)}; ${y.id} file from ${t(y.from)}, sound from ${t(soundFrom)}, first word from ${t(wordFrom)}; files together ${((x.to - y.from) * tickHz).toFixed(2)} ticks`;
    pairs.push(said);
    if (soundTo === null || soundFrom === null || wordTo === null || wordFrom === null) pairsNotKnown.push(said);
    if (soundTo !== null && soundFrom !== null && soundFrom < soundTo - 1e-9) soundTogether.push(said);
    if (wordTo !== null && wordFrom !== null && wordFrom < wordTo - 1e-9) wordsTogether.push(said);
  }
  if (pairs.length) console.log(`${label} one man's files lying over each other, in ticks of the night: ${pairs.length}; by the list's checked sound ends the two SOUND together ${soundTogether.length}; by its checked words the two are SAID together ${wordsTogether.length}; no checked times for one of the two ${pairsNotKnown.length}\n  ${pairs.join("\n  ")}`);
  // Every voice start of the night under one digest: printed, not pinned. Two trees give the same digest for the
  // same night where no voice start has moved (the lead's B11204: "no voice start may slide in a normal on-time session").
  const startsDigest = createHash("sha256").update(n.starts.map((s) => `${s.id}@${s.tick}+${s.source.started!.offset}`).join("\n")).digest("hex").slice(0, 16);
  // And every voice's stop (the time the player stopped it at, or none where it ran out), the same way.
  const stopsDigest = createHash("sha256").update(n.starts.map((s) => `${s.id}@${s.tick}:${s.source.stopped ?? "ran out"}`).join("\n")).digest("hex").slice(0, 16);
  // The voices the player stopped with some of their file still to play (a cut), read off the made-up context.
  const cuts = n.starts.filter((s) => s.source.stopped !== null && s.source.stopped < s.source.started!.when + s.source.buffer!.duration - s.source.started!.offset - 1e-9);
  // Each cut against the line's own checked word times: where the voice is in its file when its stop row is read
  // (the tick after the row's), and the tick its level begins to fall. Printed, not pinned.
  const cutsByWords = cuts.map((c) => {
    const row = [...plays].reverse().find((r) => r.id === c.id && r.tick <= c.tick);
    const stop = stops.find((r) => r.id === c.id && r.tick >= c.tick);
    if (!row || !stop) return `${c.id}: no row`;
    const place = stop.tick + 1 - c.tick + c.source.started!.offset * tickHz;
    const rest = n.wordsOf(c.id) ? n.wordsEnd(c.id, place) - place : null;
    return `${c.id}: play row @${row.tick}, voice from @${c.tick} (${c.tick - row.tick - 1} ticks behind); stop row @${stop.tick}${stop.atWord ? " atWord" : ""}, read @${stop.tick + 1} with the voice ${place.toFixed(1)} ticks into its file: ${wordAt(n.wordsOf(c.id), place / tickHz)}; rest of that word ${rest === null ? "no checked times" : rest.toFixed(1)} ticks; stopped at tick ${((c.source.stopped as number) * tickHz).toFixed(1)}, ${((c.source.stopped as number) * tickHz - stop.tick - 1).toFixed(1)} ticks after the read`;
  });
  if (cutsByWords.length) console.log(`${label} the cuts by the line's own word times: ${cutsByWords.join(" | ")}`);
  // After a cut, no voice of the same line without a later play row of its own (the rule above), and none within the cut's own tick.
  const againAfterCut = cuts.filter((c) => n.starts.some((s) => s !== c && s.id === c.id && s.tick > c.tick && !plays.some((p) => p.id === c.id && p.tick > c.tick && p.tick <= s.tick)));
  // The runs of naming that ended with no play row of the line (the play was dropped, or its first line changed).
  const notSaid = n.runs.filter((r) => r.to < n.ended - 3 && !plays.some((p) => p.id === r.id && p.tick >= r.to && p.tick <= r.to + 2));
  const staleOfNotSaid = notSaid.filter((r) => n.starts.some((s) => s.id === r.id && s.tick > r.from && !plays.some((p) => p.id === r.id && p.tick > r.from && p.tick <= s.tick)));
  console.log(`${label} ${n.ended} ticks: play rows of lines ${plays.length}; voices started ${n.starts.length}; voices with no play row of their own ${noRow.length}; stop rows of lines ${stops.length} [${stops.map((x) => `${x.id} @${x.tick}${x.atWord ? " atWord" : ""}`).join("; ")}]; voices of one man sounding together for a tick or more ${sameMan.length} [${sameMan.slice(0, 6).join("; ")}], for less than a tick ${underATick}; voices told by the world ${spans.length}; voices started after their line's stop row ${afterStop.length}; voices started on or after their line's end ${afterEnd.length}; lines the talk started with no file loaded ${n.said.filter((x) => x.notLoaded).length}; runs of naming ${n.runs.length}, ended with the line not said ${notSaid.length} [${notSaid.map((r) => `${r.id} ${r.from}..${r.to}`).join("; ")}], of those a voice sounded ${staleOfNotSaid.length}; voices cut with some of their file left ${cuts.length} [${cuts.map((c) => `${c.id} started @${c.tick}, stopped at ${(c.source.stopped as number).toFixed(3)} s`).join("; ")}], of those the line sounded again with no new row ${againAfterCut.length}; the most ticks from a play row to its voice ${mostLag}; every voice start (line, tick, place in its file) under one sha256 ${startsDigest}; every voice stop (line, start tick, the time it was stopped at) under one sha256 ${stopsDigest}`);
  return { plays, stops, noRow, afterStop, afterEnd, sameMan, soundTogether, wordsTogether, pairsNotKnown, spans, cuts, againAfterCut, notSaid, staleOfNotSaid };
};

test("2. nothing late and nothing twice, the whole night: every voice has a play row of its own, none starts after its line's stop row, and a line asked for ahead and not said never sounds", async () => {
  const n = await theNight();
  const { noRow, afterStop, afterEnd, sameMan, soundTogether, wordsTogether, againAfterCut, notSaid, staleOfNotSaid } = ledger(n, "RECEIPT 2 seed 2, live play,");
  expect(afterEnd).toEqual([]);
  expect(sameMan).toEqual([]);
  // Where two files of one man lie over each other for less than a tick: by the list's checked times nothing of
  // the two sounds together and no two words are said together (it is the earlier file's silent end).
  expect(soundTogether).toEqual([]);
  expect(wordsTogether).toEqual([]);
  expect(noRow).toEqual([]);
  expect(afterStop).toEqual([]);
  expect(staleOfNotSaid).toEqual([]);
  // The night run holds what this test is about: lines said, and a line asked for ahead and then not said.
  expect(againAfterCut).toEqual([]);
  expect(notSaid.length).toBeGreaterThan(0);
  expect(n.starts.length).toBeGreaterThan(0);
}, 900_000);

test("3. a file the site does not have: the line's row is written all the same, no voice of it starts, nothing of it is decoded, and the night goes on", async () => {
  const a = await theNight();
  const id = a.found!.id;
  const saidWith = a.rows.find((r) => !r.stop && r.id === id && r.tick >= a.found!.tick)!.tick;
  const n = await pageNight(saidWith + 1500, `voice/${id}`);
  const row = n.rows.find((r) => !r.stop && r.id === id);
  const voices = n.starts.filter((s) => s.id === id);
  const askedIt = n.asked.filter((u) => u.includes(`/voice/${id}.`)).length;
  const sameBefore = JSON.stringify(n.rows.filter((r) => r.tick < saidWith)) === JSON.stringify(a.rows.filter((r) => r.tick < saidWith));
  console.log(`RECEIPT 3 seed 2, live play, voice/${id} not on the made-up site (asked ${askedIt} times): its play row at tick ${row?.tick ?? "none"} (with the file: ${saidWith}); voices of it started ${voices.length}; decoded ${n.isLoaded(id)}; line rows before that tick the same as with the file ${sameBefore}; play rows after it ${n.rows.filter((r) => !r.stop && r.tick > saidWith).length}; voices started in all ${n.starts.length}`);
  expect(askedIt).toBeGreaterThan(0);
  expect(row, "the line's row was not written").toBeDefined();
  expect(voices).toEqual([]);
  expect(n.isLoaded(id)).toBe(false);
  // The night goes on: lines are said after it.
  expect(n.rows.filter((r) => !r.stop && r.tick > saidWith).length).toBeGreaterThan(0);
  // No voice at all without a row of its own, here too.
  const plays = n.rows.filter((r) => !r.stop).map((r) => ({ ...r, used: false }));
  for (const s of n.starts) {
    const own = plays.find((r) => !r.used && r.id === s.id && r.tick <= s.tick);
    expect(own, `${s.id} @${s.tick} has no play row of its own`).toBeDefined();
    own!.used = true;
  }
}, 900_000);

/** Where a moment of a line's file lies among its checked words: in a word, between two, before the first, after the last. */
const wordAt = (words: readonly { w: string; start: number; end: number }[] | null, seconds: number): string => {
  if (!words) return "the line has no checked word times";
  const s = seconds.toFixed(3);
  for (let i = 0; i < words.length; i++) {
    const x = words[i];
    if (seconds < x.start - 1e-9) return i === 0 ? `${s} s is before the first word` : `${s} s is between word ${i} "${words[i - 1].w}" (ends ${words[i - 1].end}) and word ${i + 1} "${x.w}" (starts ${x.start})`;
    if (seconds <= x.end + 1e-9) return `${s} s is in word ${i + 1} of ${words.length} "${x.w}" (${x.start} to ${x.end})${Math.abs(seconds - x.end) < 1 / tickHz ? ", within a tick of its end" : ""}`;
  }
  return `${s} s is after the last word (ends ${words[words.length - 1].end})`;
};
/** For a stop row whose voice was sounding: the word times of the line, where the row falls in the talk's count and in the voice, and who cut in. */
const cutReceipt = (n: Awaited<ReturnType<typeof pageNight>>, x: { stop: Row; voice?: Awaited<ReturnType<typeof pageNight>>["starts"][number] }): string => {
  const v = x.voice!;
  const told = [...n.said].reverse().find((t) => t.id === x.stop.id && t.tick <= x.stop.tick);
  const words = n.wordsOf(x.stop.id);
  const next = n.said.filter((t) => t.id !== x.stop.id && t.tick >= x.stop.tick && t.tick <= x.stop.tick + 1);
  const inVoice = (tick: number) => tick / tickHz - v.source.started!.when + v.source.started!.offset;
  return `${x.stop.id} stop row @${x.stop.tick}${x.stop.atWord ? " atWord" : ""}; told by the talk @${told?.tick} to ${told?.end}; its voice from tick ${v.tick} (context ${v.source.started!.when.toFixed(3)} s, from ${v.source.started!.offset.toFixed(3)} s of the file); checked words ${words ? words.map((w) => `"${w.w}" ${w.start}-${w.end}`).join(" ") : "none"}; by the talk's count (ticks from its start) the row is at ${told ? wordAt(words, (x.stop.tick - told.tick) / tickHz) : "?"}; in the voice the row's tick is at ${wordAt(words, inVoice(x.stop.tick))}; the voice was stopped at ${v.source.stopped === null ? "never" : `tick ${((v.source.stopped as number) * tickHz).toFixed(1)}, where ${wordAt(words, inVoice((v.source.stopped as number) * tickHz))}`}; lines started on the row's tick or the next [${next.map((t) => `${t.id} ${t.man} @${t.tick}, set off @${t.setOff}`).join("; ")}]; the last key before the row ${n.keyed.filter((k) => k.tick <= x.stop.tick).map((k) => `${k.what} @${k.tick}`).pop() ?? "none"}`;
};
const KEYS_SEED = 1987;
let keyed: Promise<Awaited<ReturnType<typeof pageNight>>> | null = null;
const theKeyedNight = () => (keyed ??= pageNight(END, null, { seed: KEYS_SEED, byKeys: true }));
/** The stop rows of lines whose voice was sounding on the row's tick, each with that voice. */
const stoppedSounding = (n: Awaited<ReturnType<typeof pageNight>>) =>
  n.rows.filter((r) => r.stop).map((x) => ({ stop: x, voice: [...n.starts].reverse().find((v) => v.id === x.id && v.tick <= x.tick && v.source.started!.when + v.source.buffer!.duration - v.source.started!.offset > x.tick / tickHz) })).filter((x) => x.voice);

test("4. the player's own keys: the rules of 2 hold over a night he plays himself, and a stop row of a line that is sounding stops its voice", async () => {
  const n = await theKeyedNight();
  const { noRow, afterStop, afterEnd, sameMan, soundTogether, wordsTogether, cuts, againAfterCut, staleOfNotSaid } = ledger(n, `RECEIPT 4 seed ${KEYS_SEED}, live play by the player's keys,`);
  const whileSpeaking = n.keyed.filter((k) => k.speaking.length > 0);
  const sounding = stoppedSounding(n);
  const notStopped = sounding.filter((x) => x.voice!.source.stopped === null);
  const byWhat = new Map<string, number>();
  for (const k of n.keyed) byWhat.set(k.what, (byWhat.get(k.what) ?? 0) + 1);
  console.log(`RECEIPT 4b the keys: moves the game took from a key ${n.keyed.length} (${[...byWhat].map(([k, v]) => `${k} ${v}`).join(", ")}); of them while a man was speaking ${whileSpeaking.length} [${whileSpeaking.slice(0, 12).map((k) => `${k.what} @${k.tick} over ${k.speaking.join("+")}`).join("; ")}]; stop rows of lines with a voice sounding ${sounding.length}, of those not stopped ${notStopped.length}`);
  console.log(`RECEIPT 4c word times kept ${n.wordRows.kept} of ${n.wordRows.rows} rows. ${sounding.map((x) => cutReceipt(n, x)).join(" || ")}`);
  // The night holds what this test is about: moves by the keys, one of them over a man's line, a line stopped while it sounded.
  expect(n.keyed.length, "the game took no move from the keys").toBeGreaterThan(0);
  expect(whileSpeaking.length, "no key was taken while a man was speaking").toBeGreaterThan(0);
  expect(sounding.length, "no line was stopped while its voice sounded").toBeGreaterThan(0);
  expect(cuts.length, "the player cut no voice").toBeGreaterThan(0);
  expect(noRow).toEqual([]);
  expect(afterStop).toEqual([]);
  expect(afterEnd).toEqual([]);
  expect(sameMan).toEqual([]);
  // Where two files of one man lie over each other for less than a tick: by the list's checked times nothing of
  // the two sounds together and no two words are said together (it is the earlier file's silent end).
  expect(soundTogether).toEqual([]);
  expect(wordsTogether).toEqual([]);
  expect(staleOfNotSaid).toEqual([]);
  expect(againAfterCut).toEqual([]);
  expect(notStopped.map((x) => `${x.stop.id} @${x.stop.tick}`)).toEqual([]);
}, 900_000);

test("5. a file that comes late (fetched late, decoded late, decoded while its line is said): no voice of the line starts after its row is over or stopped, and none twice", async () => {
  const a = await theKeyedNight();
  const first = stoppedSounding(a)[0];
  expect(first, "the keyed night stopped no sounding line").toBeDefined();
  const id = first.stop.id;
  const rowWith = a.rows.find((r) => r.id === id && !r.stop && r.tick <= first.stop.tick)!.tick;
  const afterStopRow = first.stop.tick + tickHz;
  const midLine = rowWith + Math.round(tickHz / 2);
  expect(midLine).toBeLessThan(first.stop.tick);
  // Midway between the line's stop row and the end the talk told for it when it started.
  const toldEnd = a.said.find((x) => x.id === id && x.tick >= rowWith && x.tick <= rowWith + 1)!.end;
  const stoppedNotOver = Math.floor((first.stop.tick + toldEnd) / 2);
  expect(stoppedNotOver).toBeGreaterThan(first.stop.tick);
  expect(stoppedNotOver).toBeLessThan(toldEnd);
  const ways: { name: string; what: "fetch" | "decode"; fromTick: number }[] = [
    { name: "a. fetched a second after its stop row", what: "fetch", fromTick: afterStopRow },
    { name: "b. decoded after its stop row and before its told end", what: "decode", fromTick: stoppedNotOver },
    { name: "c. decoded half a second into its line", what: "decode", fromTick: midLine },
  ];
  for (const way of ways) {
    const n = await pageNight(afterStopRow + 1500, null, { seed: KEYS_SEED, byKeys: true, late: { file: `voice/${id}`, what: way.what, fromTick: way.fromTick } });
    const { noRow, afterStop, afterEnd, sameMan, soundTogether, wordsTogether, againAfterCut } = ledger(n, `RECEIPT 5 ${way.name}: seed ${KEYS_SEED}, by the keys,`);
    const rowsOfIt = n.rows.filter((r) => r.id === id);
    const saidOfIt = n.said.filter((x) => x.id === id);
    const voices = n.starts.filter((s) => s.id === id);
    const sameBefore = (t: number) => JSON.stringify(n.rows.filter((r) => r.tick < t)) === JSON.stringify(a.rows.filter((r) => r.tick < t));
    console.log(`RECEIPT 5 ${way.name}, voice/${id}: the made-up ${way.what} was asked ${n.lateAsked} times and let through at tick ${n.openedAt}; in the night with the file its row was at ${rowWith} and its stop row at ${first.stop.tick}; here its rows [${rowsOfIt.map((r) => `${r.stop ? "stop" : "play"} @${r.tick}`).join(", ")}]; told by the talk [${saidOfIt.map((x) => `@${x.tick} to ${x.end}${x.notLoaded ? " notLoaded" : ""}`).join(", ")}]; the voices that started from its row to a second after its stop row [${n.starts.filter((v) => v.tick >= rowWith && v.tick <= afterStopRow).map((v) => `${v.id} @${v.tick}${v.source.stopped === null ? "" : ` stopped at tick ${((v.source.stopped as number) * tickHz).toFixed(1)}`}`).join(", ")}]; voices of it [${voices.map((v) => `@${v.tick} from ${v.source.started!.offset.toFixed(3)} s of the file${v.source.stopped === null ? "" : `, stopped at tick ${((v.source.stopped as number) * tickHz).toFixed(1)}`}`).join(", ")}]; decoded at the end ${n.isLoaded(id)}; line rows the same as with the file before its row there ${sameBefore(rowWith)}, before tick ${way.fromTick} ${sameBefore(way.fromTick)}, to the end ${sameBefore(n.ended + 1)}; play rows after tick ${way.fromTick} ${n.rows.filter((r) => !r.stop && r.tick > way.fromTick).length}; moves by the keys ${n.keyed.length}`);
    const cutsHere = stoppedSounding(n);
    console.log(`RECEIPT 5 ${way.name}, the cut: ${cutsHere.length ? cutsHere.map((x) => cutReceipt(n, x)).join(" || ") : "no line was stopped while its voice sounded"}`);
    expect(n.lateAsked, `${way.name}: the made-up ${way.what} was never asked for the file`).toBeGreaterThan(0);
    expect(n.openedAt, way.name).not.toBeNull();
    expect(noRow, way.name).toEqual([]);
    expect(afterStop, way.name).toEqual([]);
    expect(afterEnd, way.name).toEqual([]);
    expect(sameMan, way.name).toEqual([]);
    expect(soundTogether, way.name).toEqual([]);
    expect(wordsTogether, way.name).toEqual([]);
    expect(againAfterCut, way.name).toEqual([]);
    // No more voices of it than rows of it: no line twice.
    expect(voices.length, way.name).toBeLessThanOrEqual(rowsOfIt.filter((r) => !r.stop).length);
    // The night goes on after the file has come.
    expect(n.rows.filter((r) => !r.stop && r.tick > way.fromTick).length, way.name).toBeGreaterThan(0);
  }
}, 900_000);

test("6. a held line stopped at a word ends with the word its own voice is saying, and does not run on under the next man", async () => {
  const a = await theKeyedNight();
  const first = stoppedSounding(a)[0];
  expect(first, "the keyed night stopped no sounding line").toBeDefined();
  expect(first.stop.atWord, "the stop row is not marked as a cut at a word's end").toBe(true);
  const id = first.stop.id;
  expect(a.wordsOf(id), "the line has no checked word times").not.toBeNull();
  const rowWith = a.rows.find((r) => r.id === id && !r.stop && r.tick <= first.stop.tick)!.tick;
  const stopTick = first.stop.tick;
  const stoppedAt = (v: (typeof a.starts)[number]) => (v.source.stopped as number) * tickHz;
  // The fade of a stopped voice as the night with the file has it: ticks from the tick the stop row is read to the voice's stop.
  const fade = stoppedAt(first.voice!) - (stopTick + 1);
  const nextWith = a.starts.find((v) => v.id !== id && v.tick >= stopTick && v.tick <= stopTick + 2);
  expect(nextWith, "no other voice starts at the stop row in the night with the file").toBeDefined();
  const out: string[] = [];
  const wrong: string[] = [];
  let inAWord = 0;
  let betweenWords = 0;
  for (let hold = 10; rowWith + hold < stopTick - 1; hold += 10) {
    const n = await pageNight(stopTick + 2 * tickHz, null, { seed: KEYS_SEED, byKeys: true, late: { file: `voice/${id}`, what: "decode", fromTick: rowWith + hold } });
    const l = ledger(n, `RECEIPT 6 held ${hold}: seed ${KEYS_SEED}, by the keys,`);
    const cut = stoppedSounding(n).find((x) => x.stop.id === id);
    const sameRows = JSON.stringify(n.rows) === JSON.stringify(a.rows.filter((r) => r.tick <= n.rows.reduce((m, r) => Math.max(m, r.tick), 0)));
    const next = n.starts.find((v) => v.id === nextWith!.id && v.tick >= stopTick);
    expect(cut, `held ${hold}: no stop row found the held voice sounding`).toBeDefined();
    const v = cut!.voice!;
    const behind = v.tick - first.voice!.tick;
    // Where the voice is in its line when the stop row is read (the tick after the row's), in ticks from its first sample.
    const place = Math.round((cut!.stop.tick + 1 - v.tick) + v.source.started!.offset * tickHz);
    const rest = n.wordsEnd(id, place) - place;
    const ends = stoppedAt(v);
    const want = cut!.stop.tick + 1 + rest + fade;
    if (rest > 0) inAWord++;
    else betweenWords++;
    const underNext = next ? Math.max(0, ends - fade - next.tick) : 0;
    out.push(`held ${hold} (the voice ${behind} ticks behind): stop row @${cut!.stop.tick}${cut!.stop.atWord ? " atWord" : ""}, rows the same as with the file ${sameRows}; ${next?.id} starts @${next?.tick} (with the file @${nextWith!.tick}); the voice is at ${wordAt(n.wordsOf(id), place / tickHz)}; rest of that word ${rest} ticks; voice stopped at tick ${ends.toFixed(1)}, by the rule ${want.toFixed(1)}; before its fade it sounds ${underNext.toFixed(1)} ticks under ${next?.id}`);
    if (Math.abs(ends - want) > 1e-6) wrong.push(`held ${hold}: stopped at tick ${ends.toFixed(1)}, the word it is saying ends by ${want.toFixed(1)}`);
    expect(cut!.stop.tick, `held ${hold}: the stop row moved`).toBe(stopTick);
    expect(sameRows, `held ${hold}: the night's line rows are not those of the night with the file`).toBe(true);
    expect(next?.tick, `held ${hold}: the next man's voice moved`).toBe(nextWith!.tick);
    // No voice but the held one moves: every other voice starts on the tick, and at the place in its file, of the night with the file.
    const others = (x: typeof a) => x.starts.filter((s) => s.id !== id && s.tick < n.ended - 2).map((s) => `${s.id}@${s.tick}+${s.source.started!.offset}`);
    expect(others(n), `held ${hold}: a voice other than the held one started on another tick, or elsewhere in its file`).toEqual(others(a));
    expect(l.noRow, `held ${hold}`).toEqual([]);
    expect(l.afterStop, `held ${hold}`).toEqual([]);
    expect(l.afterEnd, `held ${hold}`).toEqual([]);
    expect(l.sameMan, `held ${hold}`).toEqual([]);
    expect(l.soundTogether, `held ${hold}`).toEqual([]);
    expect(l.wordsTogether, `held ${hold}`).toEqual([]);
    expect(v.source.started!.offset, `held ${hold}: the held voice did not start at the file's first sample`).toBe(0);
  }
  console.log(`RECEIPT 6b ${id}, the fade as with the file ${fade.toFixed(1)} ticks; holds tried ${out.length}, the voice in a word ${inAWord}, between words ${betweenWords}; not ended by the rule ${wrong.length}\n  ${out.join("\n  ")}`);
  // The holds tried cover both: the voice in the middle of a word, and the voice between two words.
  expect(inAWord).toBeGreaterThan(0);
  expect(betweenWords).toBeGreaterThan(0);
  expect(wrong).toEqual([]);
}, 900_000);
