// The loader (kit/02-SUBJECT.md, Progressive loading): its order, the first-load budget, "is this
// line loaded", and a file that is not there. The site and the decoder are made up
// (src/sound/testing); no file of the repo is read and no clock is waited on.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createLoader, isFirstNightLine, loadRank, statsLine, WANTED_HOLD_SECONDS } from "../src/sound/loader";
import { bookFromManifest, lineSecondsFrom, lineTimingFrom, readManifest, urlOfFile, urlOfProbe } from "../src/sound/manifest";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite, type SiteOptions } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";
import { LINE } from "../src/talk/data";

const make = (options: SiteOptions = {}, decodes: string[] = ["opus", "mp3"], decodedLinesMb?: number) => {
  const site = madeUpSite(options);
  const audio = new FakeAudio();
  audio.decodes.clear();
  for (const d of decodes) audio.decodes.add(d);
  const said: string[] = [];
  // A made clock, in seconds, for how fresh a want is: it moves only when a row moves it.
  const clock = { at: 0 };
  const loader = createLoader({ fetchBytes: site.fetchBytes, decode: (b) => audio.decodeAudioData(b), log: (t) => said.push(t), now: () => clock.at }, { decodedLinesMb, decodedLineBytesPerSecond: audio.sampleRate * 4 });
  return { site, audio, said, loader, clock };
};

/**
 * A made-up line to the site that is held to so many files a second: it carries one file at a time, in
 * the order the files were asked for (the list and the probe pass at once). No clock is waited on:
 * `carry(n)` lets n more files arrive, and `ms()` is the made-up time that has gone by then.
 */
const heldLine = (site: ReturnType<typeof madeUpSite>, filesPerSecond: number) => {
  const onTheWay: { url: string; arrive: () => void }[] = [];
  let carried = 0;
  return {
    fetchBytes(url: string): Promise<ArrayBuffer | null> {
      if (url.endsWith("manifest.json") || url.includes("/probe.")) return site.fetchBytes(url);
      return new Promise((resolve) => onTheWay.push({ url, arrive: () => resolve(site.fetchBytes(url)) }));
    },
    async carry(files: number) {
      for (let i = 0; i < files; i++) {
        carried++;
        onTheWay.shift()?.arrive();
        await settle();
      }
    },
    ms: () => (carried * 1000) / filesPerSecond,
    onTheWay: () => onTheWay.map((f) => f.url.replace("audio/opus/", "").replace(/\.ogg$/, "")),
  };
};

describe("the list of sounds", () => {
  it("gives a file's address in each set from the lead's shape", () => {
    const { manifest } = madeUpSite();
    expect(urlOfProbe(manifest, "first", "audio/manifest.json")).toBe("audio/opus/probe.ogg");
    expect(urlOfProbe(manifest, "second", "audio/manifest.json")).toBe("audio/mp3/probe.mp3");
    expect(urlOfFile(manifest, "first", "voice/A1.01", "audio/manifest.json")).toBe("audio/opus/voice/A1.01.ogg");
    expect(urlOfFile(manifest, "second", "sfx/cards.deal.2", "/game/audio/manifest.json")).toBe("/game/audio/mp3/sfx/cards.deal.2.mp3");
    // A folder written from the repo or from the site means the same folder.
    const fromRepo = { ...manifest, sets: { first: { dir: "public/audio/opus", ext: "ogg", mime: "", probe: "probe" } } };
    expect(urlOfFile(fromRepo, "first", "voice/A1.01", "audio/manifest.json")).toBe("audio/opus/voice/A1.01.ogg");
  });
  it("is read without a throw, whatever came off the wire, and names what it left out", () => {
    for (const bad of [null, 7, "x", [], { sets: 3, items: [] }]) {
      const read = readManifest(bad);
      expect(read.manifest.items).toEqual({});
    }
    const read = readManifest({ version: 1, sets: { first: { dir: "opus", ext: "ogg", probe: "probe" } }, items: { "cards.deal": { kind: "sound", pieces: [{ file: "sfx/a", seconds: 0.4, loop: null }, { seconds: 1 }] }, bad: { kind: "noise", pieces: [] } } });
    expect(read.manifest.items["cards.deal"].pieces.length).toBe(1);
    expect(read.manifest.items.bad).toBeUndefined();
    expect(read.problems.length).toBeGreaterThan(0);
  });
  it("gives a line's length from the measured length stored with its file", () => {
    const { manifest } = madeUpSite({ lineSeconds: 2.25 });
    expect(lineSecondsFrom(manifest)("A1.01")).toBe(2.25);
    expect(lineSecondsFrom(manifest)("cards.deal")).toBeUndefined();
    expect(lineSecondsFrom(manifest)("Z9.99")).toBeUndefined();
  });
  it("ranks a sound's pieces from the softest to the hardest by their measured peak", () => {
    const { manifest } = madeUpSite();
    // The made-up pieces fall 4 dB each: the last is the softest.
    expect(bookFromManifest(manifest).ranked("cards.deal")).toEqual([4, 3, 2, 1, 0]);
  });
});

describe("the order of loading", () => {
  it("is the beds, the first night's lines and the game's own sounds, then the rest", () => {
    expect(loadRank("bed.room_tone", "loop")).toEqual({ stage: "button", rank: 0 });
    expect(loadRank("A1.01", "line")).toEqual({ stage: "button", rank: 1 });
    expect(loadRank("cards.deal", "sound").stage).toBe("button");
    expect(loadRank("cards.deal", "sound").rank).toBeGreaterThan(loadRank("A1.01", "line").rank);
    expect(loadRank("radio.apero_hour", "music").stage).toBe("night");
    expect(loadRank("D2.01", "line").stage).toBe("night");
    expect(loadRank("G1.01", "line").rank).toBeGreaterThan(loadRank("D2.01", "line").rank);
    expect(loadRank("menu.pick", "sound").stage).toBe("night");
    expect(isFirstNightLine("A1.01")).toBe(true);
    expect(isFirstNightLine("D2.01")).toBe(false);
  });
  it("asks the site for the files in that order, after the list and the probe", async () => {
    const { site, loader } = make({ sounds: ["cards.deal", "menu.pick", "bed.room_tone"], lines: ["D2.01", "A1.01"] });
    loader.begin();
    await loader.idle();
    const short = site.asked.map((u) => u.replace("audio/opus/", "").replace(/\.ogg$/, ""));
    expect(short.slice(0, 2)).toEqual(["audio/manifest.json", "probe"]);
    const at = (name: string) => short.indexOf(name);
    expect(at("sfx/bed.room_tone.1")).toBeLessThan(at("voice/A1.01"));
    expect(at("voice/A1.01")).toBeLessThan(at("sfx/cards.deal.1"));
    expect(at("sfx/cards.deal.5")).toBeLessThan(at("voice/D2.01"));
    expect(at("voice/D2.01")).toBeLessThan(at("sfx/menu.pick.1"));
  });
  it("fetches nothing but the list and the probe before it is told to begin", async () => {
    const { site, loader } = make();
    const start = await loader.start();
    await settle();
    expect(start.state).toBe("ready");
    expect(site.asked).toEqual(["audio/manifest.json", "audio/opus/probe.ogg"]);
    expect(loader.stats().loaded).toBe(0);
  });
  it("keeps music back until it is wanted, and lets it go again", async () => {
    const { site, loader } = make();
    loader.begin();
    await loader.idle();
    expect(site.asked.some((u) => u.includes("radio."))).toBe(false);
    expect(loader.stats().onShelf).toBe(config.music.radio.length);
    expect(loader.fileState("radio.apero_hour")).toBe("waiting");
    loader.want(["radio.apero_hour"]);
    await loader.idle();
    expect(loader.fileState("radio.apero_hour")).toBe("loaded");
    expect(loader.buffer("radio.apero_hour")?.duration).toBeCloseTo(283, 3);
    loader.release("radio.apero_hour");
    expect(loader.buffer("radio.apero_hour")).toBeUndefined();
    expect(loader.stats().onShelf).toBe(config.music.radio.length);
  });
  it("brings a sound that is asked for before its place in the queue comes to the front: on a line held to 0.35 files a second its asked piece is loaded no later than 14,286 ms from the asking (the lead's B2472 (4))", async () => {
    // What the street's builder measured in the sandbox (his Report 11): at about 0.35 files a second no
    // sound of rank 2 or 3 (cards, chips) was fetched 300 s after the seat. Here: one bed, 40 lines of the
    // first night (rank 1), then the cards and the chips. The third piece of cards.deal is the 44th file.
    const firstNight = [...LINE.keys()].filter(isFirstNightLine).slice(0, 40);
    expect(firstNight.length).toBe(40);
    expect([2, 3]).toContain(loadRank("cards.deal", "sound").rank);
    const site = madeUpSite({ sounds: ["bed.room_tone", "cards.deal", "money.push"], lines: firstNight, music: [] });
    const files = Object.values(site.manifest.items).reduce((n, item) => n + item.pieces.length, 0);
    expect(site.manifest.items["cards.deal"].pieces.length).toBe(5);
    const line = heldLine(site, 0.35);
    const audio = new FakeAudio();
    const loader = createLoader({ fetchBytes: line.fetchBytes, decode: (b) => audio.decodeAudioData(b), log: () => {}, now: () => 0 });
    // THE BAR: the files that are on the way when it is asked for (TUNING.loaderParallel of them) and the
    // file itself, at 0.35 files a second: 5 files, 14,286 ms.
    const bar = Math.ceil(((TUNING.loaderParallel + 1) * 1000) / 0.35);
    expect(TUNING.loaderParallel).toBe(4);
    expect(bar).toBe(14286);
    loader.begin();
    await settle();
    await line.carry(3);
    expect(loader.fileState("cards.deal", 2)).toBe("waiting");
    expect(line.onTheWay().length).toBe(4);
    // A card is dealt: the player asks the loader for the piece it plays, and the piece is not here.
    expect(loader.buffer("cards.deal", 2)).toBeUndefined();
    const asked = line.ms();
    let more = 0;
    while (loader.fileState("cards.deal", 2) !== "loaded" && more < files) {
      await line.carry(1);
      more++;
    }
    // From the asking to the piece being here. Before the mend it waited its place: 117,143 ms.
    expect(Math.round(line.ms() - asked)).toBe(14286);
    expect(line.ms() - asked).toBeLessThanOrEqual(bar);
    expect(loader.buffer("cards.deal", 2)).toBeDefined();
    // The sound's other pieces follow the asked one, a file apart: all five are here 9 files after the
    // asking (25,714 ms), whichever piece the next card plays.
    await line.carry(4);
    expect([0, 1, 2, 3, 4].map((n) => loader.fileState("cards.deal", n))).toEqual(["loaded", "loaded", "loaded", "loaded", "loaded"]);
    expect(Math.round(line.ms() - asked)).toBe(25714);
    // A sound nothing asked for keeps its place, and nothing is lost: every file comes in the end.
    expect(loader.fileState("money.push")).toBe("waiting");
    await line.carry(files);
    await loader.idle();
    expect(loader.stats().loaded).toBe(files);
    expect(loader.stats().waiting).toBe(0);
  });
  it("gives the button its share up to budgets.site.firstLoadMb, and leaves the rest for the night", async () => {
    // Made-up files of 6 MB each: the fifth takes the button's share past the budget.
    const lines = ["A1.01", "A1.02", "A1.06", "B1.01", "B1.03", "B1.04", "C1.01", "C1.03"];
    const { loader } = make({ sounds: [], lines, music: [], padBytes: 6 * 1024 * 1024 });
    loader.begin();
    await loader.buttonReady;
    const atButton = loader.stats();
    await loader.idle();
    const after = loader.stats();
    expect(atButton.buttonMegabytes).toBeGreaterThanOrEqual(config.budgets.site.firstLoadMb);
    // Four are fetched side by side, so the share ends within one such round past the budget.
    expect(after.buttonMegabytes).toBeLessThan(config.budgets.site.firstLoadMb + 4 * 6);
    expect(after.loaded).toBe(lines.length);
    expect(after.megabytes).toBe(lines.length * 6);
  });
});

describe("is this line loaded", () => {
  it("is never yes before the line's file is decoded", async () => {
    const { site, loader } = make({ sounds: [], music: [] });
    const letGo = site.hold("audio/opus/voice/A1.02.ogg");
    expect(loader.isLineLoaded("A1.02")).toBe(false);
    loader.begin();
    await settle();
    // The others have arrived; this one is still on the way.
    expect(loader.isLineLoaded("A1.01")).toBe(true);
    expect(loader.fileState("A1.02")).toBe("waiting");
    expect(loader.isLineLoaded("A1.02")).toBe(false);
    expect(loader.lineReady("A1.02")).toBe(false);
    expect(loader.buffer("A1.02")).toBeUndefined();
    // Its length is known all the same: from the list, not from the file.
    expect(loader.lineSeconds("A1.02")).toBe(1.5);
    letGo();
    await loader.idle();
    expect(loader.isLineLoaded("A1.02")).toBe(true);
    expect(loader.lineReady("A1.02")).toBe(true);
    expect(loader.buffer("A1.02")).toBeDefined();
  });
  it("keeps the decoded lines inside their budget: the rest stay as they came and are decoded when wanted", async () => {
    // Each line of 1.5 s is 288,000 bytes decoded (48 kHz, one channel, 4 bytes a sample): room for two.
    const { audio, loader, clock } = make({ sounds: [], music: [] }, undefined, 0.56);
    loader.begin();
    await loader.idle();
    // The order of loading is the order of need: the first two are decoded, the third is kept as it came.
    expect(["A1.01", "A1.02", "D2.01"].map((id) => loader.fileState(id))).toEqual(["loaded", "loaded", "fetched"]);
    expect(loader.isLineLoaded("D2.01")).toBe(false);
    expect(loader.buffer("D2.01")).toBeUndefined();
    expect(loader.lineReady("D2.01")).toBe(true);
    expect(loader.stats().fetched).toBe(1);
    expect(loader.stats().decodedLineMegabytes).toBeCloseTo((2 * 288000) / (1024 * 1024), 9);
    const before = audio.decoded;
    // The first line is played; then the talk comes to the third.
    expect(loader.buffer("A1.01")).toBeDefined();
    loader.want(["D2.01"]);
    loader.want(["D2.01"]);
    expect(loader.isLineLoaded("D2.01")).toBe(false);
    await loader.idle();
    expect(loader.isLineLoaded("D2.01")).toBe(true);
    // Asked twice, decoded once. The line already played was let go, not the one still to come.
    expect(audio.decoded).toBe(before + 1);
    expect(["A1.01", "A1.02", "D2.01"].map((id) => loader.fileState(id))).toEqual(["fetched", "loaded", "loaded"]);
    expect(loader.stats().decodedLineMegabytes).toBeLessThanOrEqual(0.56);
    // A line that was let go comes back from the bytes the loader kept: the site is not asked again.
    const asked = loader.stats().megabytes;
    // D2.01 was wanted and has not played. 10 s on it has not been wanted again, and its want holds it no more.
    clock.at += WANTED_HOLD_SECONDS;
    loader.want(["A1.01"]);
    await loader.idle();
    expect(loader.isLineLoaded("A1.01")).toBe(true);
    expect(loader.stats().megabytes).toBe(asked);
    // With no played line left to let go, the line last in the order of loading goes first.
    expect(["A1.01", "A1.02", "D2.01"].map((id) => loader.fileState(id))).toEqual(["loaded", "loaded", "fetched"]);
  });
  it("lets go no line that is wanted and not yet played while its want is fresh: two wanted at once both stand, one not wanted again for 10 s is let go, a played one at once (the lead's B2359 (7), B2384 (2))", async () => {
    // Room for one line: 0.28125 MB is 294,912 bytes, and a line of 1.5 s is 288,000 bytes decoded.
    const budget = 0.28125 * 1024 * 1024;
    const { audio, loader, clock } = make({ sounds: [], music: [] }, undefined, 0.28125);
    const states = () => ["A1.01", "A1.02", "D2.01"].map((id) => loader.fileState(id));
    const decodedBytes = () => Math.round(loader.stats().decodedLineMegabytes * 1024 * 1024);
    expect(budget).toBe(294912);
    loader.begin();
    await loader.idle();
    expect(states()).toEqual(["loaded", "fetched", "fetched"]);

    // Two lines are wanted at once: the page waits on both, or the talk comes to both.
    loader.want(["A1.02", "D2.01"]);
    await loader.idle();
    // Both stand. The line nothing wants was let go for them; the second of the two did not push the first out.
    expect(states()).toEqual(["fetched", "loaded", "loaded"]);
    // The most the decoded lines stand over their budget: the bytes of the lines wanted in the last 10 s
    // and not yet played, less the budget. Here two lines: 576,000 less 294,912 is 281,088 bytes.
    expect(decodedBytes()).toBe(576000);
    expect(decodedBytes() - budget).toBe(281088);
    const decodes = audio.decoded;

    // 9.9 s on, one of the two is wanted again (the page wants its pending lines on every poll). Nothing is
    // let go and nothing is decoded again: the other's want is 9.9 s old and still holds it.
    clock.at = 9.9;
    loader.want(["A1.02"]);
    await loader.idle();
    expect(states()).toEqual(["fetched", "loaded", "loaded"]);
    expect(audio.decoded).toBe(decodes);

    // 10 s after its one want D2.01 has not been wanted again and has not played: it is let go like any
    // other line, here when the game next plays a sound (the player asks the loader for its buffer).
    clock.at = 10;
    expect(loader.buffer("cards.deal")).toBeUndefined();
    expect(states()).toEqual(["fetched", "loaded", "fetched"]);
    // A1.02, wanted again at 9.9 s, stands, and the decoded lines are inside their budget again.
    expect(decodedBytes()).toBe(288000);
    expect(decodedBytes()).toBeLessThanOrEqual(budget);

    // A want lets a stale line go as well, with nothing new to decode: both wanted at 10 s, then only
    // D2.01 again at 19 s; at 20 s A1.02's want is 10 s old.
    loader.want(["A1.02", "D2.01"]);
    await loader.idle();
    expect(states()).toEqual(["fetched", "loaded", "loaded"]);
    clock.at = 19;
    loader.want(["D2.01"]);
    clock.at = 20;
    loader.want([]);
    expect(states()).toEqual(["fetched", "fetched", "loaded"]);

    // Playing a line takes it out at once: D2.01, wanted 1 s ago, is played; the next line that needs the
    // room gets it from D2.01, the played one, and stands itself.
    expect(loader.buffer("D2.01")).toBeDefined();
    loader.want(["A1.01"]);
    await loader.idle();
    expect(states()).toEqual(["loaded", "fetched", "fetched"]);
    expect(decodedBytes()).toBe(288000);
    // The 10 s are the lead's number, held in one place.
    expect(WANTED_HOLD_SECONDS).toBe(10);
  });
  it("is no for a line the list does not hold; such a line may be called and plays silent", async () => {
    const { loader } = make();
    loader.begin();
    await loader.idle();
    expect(loader.isLineLoaded("B1.01")).toBe(false);
    expect(loader.lineReady("B1.01")).toBe(true);
    expect(loader.lineSeconds("B1.01")).toBeUndefined();
    // A sound is not a line.
    expect(loader.isLineLoaded("cards.deal")).toBe(false);
  });
});

describe("a file that is not there", () => {
  it("is 'not loaded', logged once, and the rest is loaded", async () => {
    const { loader, said } = make({ without: ["audio/opus/voice/A1.02.ogg", "audio/opus/sfx/cards.deal.3.ogg"] });
    loader.begin();
    await loader.idle();
    expect(loader.fileState("A1.02")).toBe("missing");
    expect(loader.isLineLoaded("A1.02")).toBe(false);
    // The talk may still call it: it plays silent with its caption, for the length the list gives,
    // so the night is the same night with or without the file.
    expect(loader.lineReady("A1.02")).toBe(true);
    expect(loader.lineSeconds("A1.02")).toBe(1.5);
    expect(loader.fileState("cards.deal", 2)).toBe("missing");
    expect(loader.fileState("cards.deal", 1)).toBe("loaded");
    expect(said.filter((t) => t.includes("voice/A1.02")).length).toBe(1);
    expect(said.filter((t) => t.includes("cards.deal.3")).length).toBe(1);
    const stats = loader.stats();
    expect(stats.missing).toBe(2);
    expect(stats.loaded).toBe(stats.files - 2 - stats.onShelf);
    expect(statsLine(stats, loader.started())).toContain("2 not on the site");
  });
  it("is logged once however often it is asked for", async () => {
    const { loader, said } = make({ music: ["radio.apero_hour"], without: ["audio/opus/music/radio.apero_hour.ogg"] });
    loader.begin();
    await loader.idle();
    for (let i = 0; i < 5; i++) {
      loader.want(["radio.apero_hour"]);
      await loader.idle();
    }
    expect(loader.fileState("radio.apero_hour")).toBe("missing");
    expect(said.filter((t) => t.includes("radio.apero_hour")).length).toBe(1);
  });
  it("that does not decode is logged once too, and the game goes on", async () => {
    const site = madeUpSite({ sounds: ["cards.deal"], lines: ["A1.01"], music: [] });
    site.files["audio/opus/voice/A1.01.ogg"] = "not sound at all";
    const audio = new FakeAudio();
    const said: string[] = [];
    const loader = createLoader({ fetchBytes: site.fetchBytes, decode: (b) => audio.decodeAudioData(b), log: (t) => said.push(t) });
    loader.begin();
    await loader.idle();
    expect(loader.fileState("A1.01")).toBe("undecodable");
    expect(loader.isLineLoaded("A1.01")).toBe(false);
    expect(loader.fileState("cards.deal", 0)).toBe("loaded");
    expect(said.length).toBe(1);
  });
});

describe("the list's timing of a voice line, handed through as the list carries it", () => {
  const raw = () => JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as { items: Record<string, { kind: string; timing?: { passed: boolean; state: string; by: string; sound: { from: number; to: number }; firstWordAfterSound: number; words: { w: string; start: number; end: number }[] } }> };
  it("gives every line of the shipped list its timing, the same numbers as the list's", () => {
    const list = raw();
    const { manifest, problems } = readManifest(list);
    const lines = Object.entries(list.items).filter(([, item]) => item.kind === "line");
    expect(lines.length).toBeGreaterThan(0);
    let withTiming = 0;
    let words = 0;
    for (const [id, item] of lines) {
      const got = lineTimingFrom(manifest)(id);
      if (!item.timing) {
        expect(got).toBeUndefined();
        continue;
      }
      withTiming++;
      words += item.timing.words.length;
      // The join's loader hands a line's `wordlessStart` through (its 8ab11413, B856 (6)). On the join the field is
      // named outright: where the list's row carries `timing.wordlessStart`, the loader's result must carry it with
      // the list's own numbers; where the row has none, six fields and no seventh (the lead's mail B1125 (1),
      // Dec 5, 2026). The sound's branch keeps its both-trees form (9414b9ef) until it holds 8ab11413.
      const ws = (item.timing as { wordlessStart?: { start: number; end: number; heard: string } }).wordlessStart;
      const handed = Boolean(ws);
      expect(got).toEqual({ passed: item.timing.passed, state: item.timing.state, by: item.timing.by, sound: item.timing.sound, firstWordAfterSound: item.timing.firstWordAfterSound, words: item.timing.words, ...(handed && ws ? { wordlessStart: { start: ws.start, end: ws.end, heard: ws.heard } } : {}) });
    }
    expect(problems.filter((p) => p.includes("timing") || p.includes("word"))).toEqual([]);
    console.log(`The list's timing: ${lines.length} lines on the list, ${withTiming} with a timing, ${words} words, ${lines.filter(([, i]) => i.timing?.passed === false).length} not passed.`);
  });
  it("gives no timing to a sound, to a line the list has none for, or to a timing that cannot be read", () => {
    const item = (timing: unknown) => ({ kind: "line", pieces: [{ file: "voice/A1.01", seconds: 1 }], ...(timing === undefined ? {} : { timing }) });
    const { manifest, problems } = readManifest({ version: 1, sets: { first: { dir: "opus", ext: "ogg", probe: "probe" } }, items: { "A1.01": item(undefined), "A1.02": item("soon"), "A1.03": item({ passed: true, words: [{ w: "Ante", start: 0.1, end: 0.3 }, { w: "up", start: 0.5 }] }), "cards.deal": { kind: "sound", pieces: [{ file: "sfx/cards.deal.1", seconds: 0.2 }], timing: { passed: true } } } });
    expect(lineTimingFrom(manifest)("A1.01")).toBeUndefined();
    expect(lineTimingFrom(manifest)("A1.02")).toBeUndefined();
    expect(lineTimingFrom(manifest)("cards.deal")).toBeUndefined();
    expect(lineTimingFrom(manifest)("Z9.99")).toBeUndefined();
    expect(lineTimingFrom(manifest)("A1.03")).toEqual({ passed: true, state: "", by: "", sound: null, firstWordAfterSound: null, words: [{ w: "Ante", start: 0.1, end: 0.3 }] });
    expect(problems).toContain("A1.02: a timing that cannot be read; the line has none");
    expect(problems).toContain("A1.03: a word without its text or its times is left out");
  });
});
