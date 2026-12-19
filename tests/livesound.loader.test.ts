// The loader (kit/02-SUBJECT.md, Progressive loading): its order, the first-load budget, "is this
// line loaded", and a file that is not there. The site and the decoder are made up
// (src/sound/testing); no file of the repo is read and no clock is waited on.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createLoader, isFirstNightLine, loadRank, PLAYED_AHEAD, PLAYED_BY_A_LOOSE_THING, PLAYED_BY_THE_SHOP_ALONE, statsLine, WANTED_HOLD_SECONDS } from "../src/sound/loader";
import { bookFromManifest, lineSecondsFrom, lineTimingFrom, readManifest, urlOfFile, urlOfProbe } from "../src/sound/manifest";
import { FakeAudio, fakeFile, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite, type SiteOptions } from "../src/sound/testing/night";
// @ts-expect-error a plain script of node, with no types of its own
import { gameRows, playedTable, readTree } from "../src/sound/testing/played.mjs";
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
const heldLine = (site: Pick<ReturnType<typeof madeUpSite>, "fetchBytes">, filesPerSecond: number) => {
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
    onTheWay: () => onTheWay.map((f) => f.url.replace(/^audio\/(opus|mp3)\//, "").replace(/\.(ogg|mp3)$/, "")),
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
  it("is the beds, the played sounds of the game's own, the first night's lines and the game's other sounds, then the rest", () => {
    expect(loadRank("bed.room_tone", "loop")).toEqual({ stage: "button", rank: 0 });
    expect(loadRank("A1.01", "line")).toEqual({ stage: "button", rank: 1 });
    expect(loadRank("cards.deal", "sound").stage).toBe("button");
    expect(loadRank("cards.deal", "sound").rank).toBeGreaterThan(loadRank("A1.01", "line").rank);
    // The rank keeps its number; a played sound goes ahead of the lines by `ahead` (the lead's B2484 (2)).
    expect(loadRank("cards.deal", "sound").ahead).toBe(true);
    // A sound of rank 2 that nothing plays yet. Until Dec 15, 2026 this row named glass.down_felt, which a man's sip
    // plays since (MARK_SOUNDS of src/sound/system.ts) and which so goes ahead; a peanut's shell cracked takes its place.
    expect(loadRank("peanut.crack", "sound")).toEqual({ stage: "button", rank: 2 });
    expect(loadRank("glass.down_felt", "sound")).toEqual({ stage: "button", rank: 2, ahead: true });
    expect(loadRank("radio.apero_hour", "music").stage).toBe("night");
    expect(loadRank("D2.01", "line").stage).toBe("night");
    expect(loadRank("G1.01", "line").rank).toBeGreaterThan(loadRank("D2.01", "line").rank);
    expect(loadRank("menu.pick", "sound").stage).toBe("night");
    expect(isFirstNightLine("A1.01")).toBe(true);
    expect(isFirstNightLine("D2.01")).toBe(false);
    for (const id of ["E3.02", "E3.04", "E3.07"]) {
      expect(isFirstNightLine(id), id).toBe(false);
      expect(loadRank(id, "line"), id).toEqual({ stage: "button", rank: 1 });
    }
  });
  it.each(["first", "second"] as const)("reads the packed replies before any wait on the effects (%s set)", async set => {
    // Hold four independent jobs. A slow effects pack used to block every slice of
    // the opening pack, even though those bytes arrived with the greeting.
    const replies = ["E1.02", "E2.05", "D4.02", "D5.08a"];
    const lines = ["D5.01", "A2.01", ...[...replies].reverse(), "E1.01"];
    const site = madeUpSite({ lines, sounds: ["cards.deal"], music: [], afterFirstLoad: ["D5.01"] });
    const line = heldLine(site, 1);
    const audio = new FakeAudio();
    if (set === "second") audio.decodes.delete("opus");
    const loader = createLoader(
      { fetchBytes: line.fetchBytes, decode: b => audio.decodeAudioData(b), now: () => 0 },
      { packedOpening: chosen => chosen === set },
    );
    loader.begin();
    await settle();
    expect(loader.stats().buttonDone).toBe(false);
    expect(line.onTheWay()).toEqual(["voice/E1.01", "voice/E1.02", "voice/E2.05", "voice/D4.02"]);
    await line.carry(1);
    expect(loader.stats().buttonDone).toBe(true);
    expect(line.onTheWay()).toEqual(replies.map(id => "voice/" + id));
    await line.carry(replies.length);
    for (const id of replies) expect(loader.isLineLoaded(id), id).toBe(true);
    expect(line.onTheWay()).toEqual([1, 2, 3, 4].map(i => "sfx/cards.deal." + i));
    await line.carry(5);
    expect(line.onTheWay()).toEqual(["voice/A2.01", "voice/D5.01"]);
    await line.carry(2);
    await loader.idle();
  });
  it("gets every Lou reply right after the introduction without holding Sit down for a reply", async () => {
    const replies = ["D4.02", "D4.03", "D4.05"];
    const lines = ["D2.01", "A2.01", ...replies, "E1.20", "E1.01"];
    const line = heldLine(madeUpSite({ lines, sounds: [], music: [] }), 1);
    const audio = new FakeAudio();
    const loader = createLoader({ fetchBytes: line.fetchBytes, decode: b => audio.decodeAudioData(b), now: () => 0 });
    loader.begin();
    await settle();
    expect(loader.stats().buttonDone).toBe(false);
    expect(line.onTheWay().slice(0, 2)).toEqual(["voice/E1.01", "voice/E1.20"]);
    await line.carry(1);
    expect(loader.stats().buttonDone).toBe(true);
    await loader.buttonReady;
    expect(line.onTheWay()).toEqual(["voice/E1.20", ...replies.map(id => "voice/" + id)]);
    for (const id of replies) {
      expect(isFirstNightLine(id), id).toBe(true);
      expect(loader.fileState(id), id).toBe("waiting");
    }
    await line.carry(4);
    for (const id of replies) expect(loader.isLineLoaded(id), id).toBe(true);
    expect(line.onTheWay()).toEqual(["voice/A2.01", "voice/D2.01"]);
    await line.carry(2);
    await loader.idle();
  });
  it("asks the site for the files in that order, after the list and the probe", async () => {
    const { site, loader } = make({ sounds: ["cards.deal", "menu.pick", "bed.room_tone"], lines: ["D2.01", "A1.01"] });
    loader.begin();
    await loader.idle();
    const short = site.asked.map((u) => u.replace("audio/opus/", "").replace(/\.ogg$/, ""));
    expect(short.slice(0, 2)).toEqual(["audio/manifest.json", "probe"]);
    const at = (name: string) => short.indexOf(name);
    // Since the lead's B2484 (2) the cards, which a line of the code plays, go ahead of the first night's lines.
    expect(at("sfx/bed.room_tone.1")).toBeLessThan(at("sfx/cards.deal.1"));
    // THE OLD ORDER (until the lead's B2946 (2), landed by B3032): the cards' five files ahead of A1.01,
    //   expect(at("sfx/cards.deal.5")).toBeLessThan(at("voice/A1.01"))
    // THE NEW ORDER: A1.01 is a line of the night's opening (E1.01, E3.*, A1.*), which is the button's share
    // with the beds and goes ahead of the played sounds; the cards still go ahead of every other line.
    expect(at("voice/A1.01")).toBeLessThan(at("sfx/cards.deal.1"));
    expect(at("sfx/cards.deal.5")).toBeLessThan(at("voice/D2.01"));
    expect(at("voice/A1.01")).toBeLessThan(at("voice/D2.01"));
    expect(at("voice/D2.01")).toBeLessThan(at("sfx/menu.pick.1"));
  });
  it("puts the game's own sounds that a line of the code plays ahead of the first night's lines, and leaves the sounds nothing plays yet behind them (the lead's B2484 (2))", async () => {
    // A sound has no other to take its place: one that is due before its file is asked for is not heard.
    // A line has: the talk picks another (kit/02-SUBJECT.md, Progressive loading).
    const { site, loader } = make({ sounds: ["glass.clink", "catch.palm", "beads.click", "street.car_pass", "cards.deal", "menu.pick", "bed.room_tone"], lines: ["D2.01", "A1.01"], music: [] });
    loader.begin();
    await loader.idle();
    const short = site.asked.map((u) => u.replace("audio/opus/", "").replace(/\.ogg$/, ""));
    // THE OLD ORDER (until the lead's B2946 (2), landed by B3032): the bed, the played sounds (cards.deal 1
    // to 5, beads.click 1 to 4, street.car_pass 1 and 2), then "voice/A1.01", then the sounds nothing plays.
    // THE NEW ORDER: "voice/A1.01", a line of the night's opening, stands right after the bed and ahead of
    // the played sounds; nothing else moved.
    expect(short.slice(2)).toEqual([
      "sfx/bed.room_tone.1",
      // A line of the night's opening (E1.01, E3.*, A1.*): the button's share, with the beds.
      "voice/A1.01",
      // Played by a line of the code, of rank 2 and then of rank 3.
      ...[1, 2, 3, 4, 5].map((n) => `sfx/cards.deal.${n}`),
      ...[1, 2, 3, 4].map((n) => `sfx/beads.click.${n}`),
      ...[1, 2].map((n) => `sfx/street.car_pass.${n}`),
      // They keep their place after the first night's lines: glass.clink, which only a loose glass plays where it meets
      // another (PLAYED_BY_A_LOOSE_THING; until Dec 15, 2026 nothing played it), and catch.palm, which only a thing
      // bought from the shop plays (PLAYED_BY_THE_SHOP_ALONE).
      ...[1, 2, 3].map((n) => `sfx/glass.clink.${n}`),
      ...[1, 2].map((n) => `sfx/catch.palm.${n}`),
      "voice/D2.01",
      ...site.asked.filter((u) => u.includes("menu.pick")).map((u) => u.replace("audio/opus/", "").replace(/\.ogg$/, "")),
    ]);
    expect(short.filter((u) => u.includes("menu.pick")).length).toBeGreaterThan(0);
    // The ranks keep their numbers: what goes ahead is said beside them.
    expect(loadRank("cards.deal", "sound")).toEqual({ stage: "button", rank: 2, ahead: true });
    expect(loadRank("street.car_pass", "sound")).toEqual({ stage: "button", rank: 3, ahead: true });
    expect(loadRank("glass.clink", "sound")).toEqual({ stage: "button", rank: 2 });
    expect(loadRank("catch.palm", "sound")).toEqual({ stage: "button", rank: 3 });
  });
  it("holds as going ahead every sound of rank 2 or 3 that a line of the code plays, and beside them only the street's three (the lead's B2484 (2))", () => {
    // "Plays today" is not read here from the code: src/sound/plan.json holds an entry for every row of the
    // game's own that no line of the code plays, and src/sound/testing/played.mjs --check holds it to the code.
    const rows = (JSON.parse(readFileSync("sound/sounds.json", "utf8")) as { sounds: { id: string; group: string; order: number }[] }).sounds;
    const planned = new Set((JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] }).entries.map((e) => e.id));
    const own = rows.filter((r) => r.group !== "shop" && r.order >= 2);
    expect(own.length).toBe(83); // 82 until the lead's B4285 (3), Dec 8, 2026: the row table.fingertap
    const played = own.filter((r) => !planned.has(r.id)).map((r) => r.id);
    expect(played.length).toBeGreaterThan(0);
    // Six of them are played by a thing bought from the shop and by nothing else (Dec 15, 2026; seven until peanut.land
    // was played by a peanut that lands, too): they left the
    // plan and keep their place after the first night's lines (PLAYED_BY_THE_SHOP_ALONE). The list is held to the
    // code: every line that plays one of them is a hook under src/shop/, and no other played row is so.
    const table = playedTable(gameRows(), readTree()).rows as { id: string; plays: { file: string }[] }[];
    const shopAlone = table.filter((r) => r.plays.length && r.plays.every((p) => p.file.startsWith("src/shop/"))).map((r) => r.id);
    expect([...shopAlone].sort()).toEqual([...PLAYED_BY_THE_SHOP_ALONE].sort());
    for (const id of PLAYED_BY_THE_SHOP_ALONE) {
      expect(planned.has(id), id).toBe(false);
      expect(PLAYED_AHEAD, id).not.toContain(id);
      expect(loadRank(id, "sound").ahead, id).toBeUndefined();
    }
    // Twenty more are played where a loose thing lands, is taken or is worked (THING_SOUNDS, peanut.bowl and the lighter's wheel of src/sound/things.ts) and by no other line of
    // the game's own; the shop's hooks may play one beside it (peanut.land). They wait on the player letting a thing go,
    // so they left the plan and keep their place too (PLAYED_BY_A_LOOSE_THING); asked for, one goes to the front. The
    // list is held to the code: every line that plays one of them is in src/sound/things.ts or a hook under src/shop/.
    // Two more since later that day: a peanut on a man's head or jacket (peanut.head, peanut.leather), played by
    // src/sound/peanut.ts and its caller src/sound/peanutman.ts, which read the same rows of the table's.
    const ofAThing = ["src/sound/things.ts", "src/sound/peanut.ts", "src/sound/peanutman.ts"];
    const looseThing = table.filter((r) => r.plays.some((p) => ofAThing.includes(p.file)) && r.plays.every((p) => ofAThing.includes(p.file) || p.file.startsWith("src/shop/"))).map((r) => r.id);
    expect([...looseThing].sort()).toEqual([...PLAYED_BY_A_LOOSE_THING].sort());
    expect(PLAYED_BY_A_LOOSE_THING.length).toBe(42); // 41 until the ash left the men's marks and the player's cigar pressed out in the ashtray played it alone (cigar.ash; stepCigarOut; the lead's B8468, Dec 16, 2026), 40 until the shop said the lighter missed in the blast (lighter.miss; Dec 16, 2026), 37 until the shop said the cigar cut and lit and the lighter's lid (cigar.cut, cigar.light, lighter.open; stepActivities), 31 until the tables said the breaks, the cap, the shell and the short pour (glass.smash, bottle.smash, beer.smash, beer.cap, peanut.crack, pour.short; stepActivities), 29 until the table said the pour (pour.glug, pour.overflow; stepActivities), 28 until the chair as the player gets up (stepLeft), 19 until the lighter's wheel (stepLighter), 20 until a peanut on a man, 22 until the lighter's flame and lid shut, 24 until the pour, the ranking card and the dice shaken, Dec 15, 2026
    for (const id of PLAYED_BY_A_LOOSE_THING) {
      expect(planned.has(id), id).toBe(false);
      expect(PLAYED_AHEAD, id).not.toContain(id);
      expect(PLAYED_BY_THE_SHOP_ALONE, id).not.toContain(id);
      expect(loadRank(id, "sound").ahead, id).toBeUndefined();
    }
    for (const id of played.filter((x) => !PLAYED_BY_THE_SHOP_ALONE.includes(x) && !PLAYED_BY_A_LOOSE_THING.includes(x))) expect(PLAYED_AHEAD, id).toContain(id);
    // The street's three are the room's by the lead's B234 and are played on the street's builder's branch
    // (653b3870), which is not in this tree yet: they go ahead by name. Once his code is here they are
    // "played" above and this line still holds.
    const beside = PLAYED_AHEAD.filter((id) => !played.includes(id));
    for (const id of beside) expect(["street.car_pass", "street.horn_far", "street.siren_pass"], id).toContain(id);
    for (const id of ["street.car_pass", "street.horn_far", "street.siren_pass"]) expect(PLAYED_AHEAD, id).toContain(id);
    expect(new Set(PLAYED_AHEAD).size).toBe(PLAYED_AHEAD.length);
    for (const id of PLAYED_AHEAD) {
      expect([2, 3], id).toContain(loadRank(id, "sound").rank);
      expect(loadRank(id, "sound").ahead, id).toBe(true);
    }
  });
  it("asks for every played effect of rank 2 or 3 after the ten opening lines and before other dialogue, at up to 311,429 ms on a line held to 0.35 files a second", async () => {
    // The list as it ships (public/audio/manifest.json), with made bytes of each file's own length.
    const text = readFileSync("public/audio/manifest.json", "utf8");
    const list = JSON.parse(text) as { sets: { first: { probe: string } }; items: Record<string, { kind: string; pieces: { file: string; seconds: number }[] }> };
    const byFile = new Map<string, { kind: string; seconds: number }>();
    for (const item of Object.values(list.items)) for (const p of item.pieces) byFile.set(p.file, { kind: item.kind, seconds: p.seconds });
    const site = {
      fetchBytes: async (url: string): Promise<ArrayBuffer | null> => {
        if (url.endsWith("manifest.json")) return new TextEncoder().encode(text).buffer as ArrayBuffer;
        const name = url.replace(/^audio\/[^/]+\//, "").replace(/\.[a-z0-9]+$/, "");
        if (name === list.sets.first.probe) return fakeFile("opus", 0.25, 1);
        const f = byFile.get(name);
        return f ? fakeFile("opus", f.seconds, f.kind === "line" ? 1 : 2) : null;
      },
    };
    const line = heldLine(site, 0.35);
    const order: string[] = [];
    const askedMs = new Map<string, number>();
    const audio = new FakeAudio();
    const loader = createLoader(
      {
        fetchBytes: (url) => {
          const name = url.replace(/^audio\/[^/]+\//, "").replace(/\.[a-z0-9]+$/, "");
          // The list and the set's probe pass at once; every file of the list goes by the held line.
          if (!byFile.has(name)) return site.fetchBytes(url);
          order.push(name);
          askedMs.set(name, line.ms());
          return line.fetchBytes(url);
        },
        decode: (b) => audio.decodeAudioData(b),
        log: () => {},
        now: () => 0,
      },
      { decodedLineBytesPerSecond: audio.sampleRate * 4 },
    );
    loader.begin();
    await settle();
    const inQueue = [...byFile.values()].filter((f) => f.kind !== "music").length;
    for (let i = 0; i < inQueue; i++) await line.carry(1);
    await loader.idle();
    expect(order.length).toBe(inQueue);
    const ahead = PLAYED_AHEAD.flatMap((id) => list.items[id].pieces.map((p) => p.file));
    const beds = Object.entries(list.items).filter(([id, item]) => loadRank(id, item.kind).rank === 0).flatMap(([, item]) => item.pieces).length;
    // 44 until the table played money.drop (four files; src/scenes/table/moneydrop.ts, the lead's B3724 (3)).
    // 49 since the lead's B4285 (3), Dec 8, 2026: the join's 48 and the one file of table.fingertap.
    // 59 since Dec 15, 2026: the ten files of the four sounds the men's marks now play (cigar.ash 3,
    // money.jacket 2, money.handle 3, keys.handle 2; MARK_SOUNDS of src/sound/system.ts).
    // 66 since later that day: the seven files of the two sounds at a point of a man's action (chair.creak 4,
    // cigar.draw 3; the same table).
    // 78 since the three cloths (cloth.wool, cloth.leather, cloth.satin, four files each; the same table).
    // 82 since the glass set down after a sip (glass.down_felt, four files; the same table).
    // 88 since a man's cards picked up and his roll laid down (cards.pickup 3, money.roll 3; the same table).
    // 91 since the watch's own button (watch.button, three files; src/sound/watch.ts).
    // 94 since a man's palm on the table as he laughs (table.slap, three files; MARK_SOUNDS).
    // 95 since the shuffle hand over hand (cards.overhand, one file; stepShuffle of src/sound/system.ts).
    // 98 since the player's sleeve on the felt (felt.brush, three files; stepBrush of src/sound/brush.ts).
    // 95 since the ash left the men's marks (cigar.ash, three files; the lead's B8468, Dec 16, 2026: a loose thing's now).
    expect([beds, ahead.length]).toEqual([8, 95]);
    const place = (file: string) => order.indexOf(file) + 1;
    const last = ahead.reduce((a, b) => (place(a) > place(b) ? a : b));
    // The time of the last of them, from the first file's asking, at 0.35 files a second from the first file
    // on. Before the mend: 1,702,857 ms (its place was 600 of 906).
    // THE OLD ORDER (until the lead's B2946 (2), landed by B3032): the 8 beds, the 44 played files, then
    // the first line: the last played file was the 52nd, asked for 137,143 ms after the first file, and
    // the first line the 53rd.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(137143); expect(place(last)).toBe(52);
    //   expect(place(order.find((f) => f.startsWith("voice/")) as string)).toBe(53);
    // THE NEW ORDER: the 8 beds, the nine lines of the night's opening on this list (E1.01, three of E3,
    // five of A1), the 44 played files, then every other line: the last played file is the 61st, nine
    // files and 25,714 ms later than it was, and the first line is the 9th file.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(162857); expect(place(last)).toBe(61);
    //   and the first line that is not of the opening was the 62nd.
    // WITH money.drop PLAYED (four files more ahead of the lines): the last played file is the 65th, asked
    // for 174,286 ms after the first file, 11,429 ms later; every line but the nine waits those four files.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(174286); expect(place(last)).toBe(65);
    //   and the first line that is not of the opening was the 66th.
    // SINCE THE TAP (the lead's B4285 (3), Dec 8, 2026): one played file more, table.fingertap's, so the last
    // played file is the 66th, asked for 177,143 ms after the first file, 2,857 ms later.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(177143); expect(place(last)).toBe(66);
    //   and the first line that is not of the opening was the 67th.
    // SINCE THE FOUR MARK SOUNDS (Dec 15, 2026): ten played files more, so the last played file is the
    // 76th, asked for 205,714 ms after the first file, 28,571 ms later; every line but the nine waits those ten.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(205714); expect(place(last)).toBe(76);
    //   and the first line that is not of the opening was the 77th.
    // SINCE THE TWO AT A POINT OF AN ACTION (Dec 15, 2026; chair.creak, cigar.draw): seven played files more, so the
    // last played file is the 83rd, asked for 225,714 ms after the first file, 20,000 ms later; every line but the
    // nine waits those seven.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(225714); expect(place(last)).toBe(83);
    //   and the first line that is not of the opening was the 84th.
    // SINCE THE THREE CLOTHS (Dec 15, 2026): twelve played files more, of the list's order 3, so last: the last
    // played file is the 95th, asked for 260,000 ms after the first file, 34,286 ms later; every line but the nine
    // waits those twelve.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(260000); expect(place(last)).toBe(95);
    //   and the first line that is not of the opening was the 96th.
    // SINCE THE GLASS SET DOWN (Dec 15, 2026; glass.down_felt): four played files more, so the last played file is
    // the 99th, asked for 271,429 ms after the first file, 11,429 ms later; every line but the nine waits those four.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(271429); expect(place(last)).toBe(99);
    //   and the first line that is not of the opening was the 100th.
    // SINCE THE CARDS PICKED UP AND THE ROLL (Dec 15, 2026; cards.pickup, money.roll): six played files more, so the
    // last played file is the 105th, asked for 288,571 ms after the first file, 17,143 ms later.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(288571); expect(place(last)).toBe(105);
    //   and the first line that is not of the opening was the 106th.
    // SINCE THE WATCH'S BUTTON (Dec 15, 2026; watch.button): three played files more, so the last played file is the
    // 108th, asked for 297,143 ms after the first file, 8,571 ms later.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(297143); expect(place(last)).toBe(108);
    //   and the first line that is not of the opening was the 109th.
    // SINCE THE PALM ON THE TABLE (Dec 15, 2026; table.slap, of order 3): three played files more, so the last played
    // file is the 111th, asked for 305,714 ms after the first file, 8,571 ms later.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(305714); expect(place(last)).toBe(111);
    //   and the first line that is not of the opening was the 112th.
    // SINCE THE SHUFFLE HAND OVER HAND (Dec 15, 2026; cards.overhand, of order 3): one played file more, so the last
    // played file is the 112th, asked for 308,571 ms after the first file, 2,857 ms later.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(308571); expect(place(last)).toBe(112);
    //   and the first line that is not of the opening was the 113th.
    // SINCE THE SLEEVE ON THE FELT (Dec 15, 2026; felt.brush, of order 3): three played files more, so the last played
    // file is the 115th, asked for 317,143 ms after the first file, 8,571 ms later.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(317143); expect(place(last)).toBe(115);
    //   and the first line that is not of the opening was the 116th.
    // SINCE THE ASH LEFT THE MEN'S MARKS (the lead's B8468, Dec 16, 2026; cigar.ash is a loose thing's now and does not
    // go ahead): three played files fewer, so the last played file is the 112th, asked for 308,571 ms after the first
    // file, 8,571 ms sooner; every line but the nine waits three files less.
    // B12310: the after-bust greeting adds one file, not the rest of B12.
    expect(Math.round(askedMs.get(last) as number)).toBe(311429);
    expect(place(last)).toBe(113);
    const opening = order.slice(beds, beds + 10);
    expect([...opening].sort()).toEqual([
      "A1.01", "A1.02", "A1.06", "A1.10", "A1.11", "B12.22", "E1.01", "E3.02", "E3.04", "E3.07",
    ].map(id => "voice/" + id));
    expect(place(order.find((f) => f.startsWith("voice/")) as string)).toBe(9);
    // The first line that is not of the opening comes after the last played file.
    expect(place(order.find((f) => f.startsWith("voice/") && !opening.includes(f)) as string)).toBe(114);
    // What the street's builder measured on the page in the sandbox (his Report 12): 239 audio requests by
    // the seat, 79 s after the page was opened, and 16 to 24 files a minute after it; his four files were
    // asked for 996 to 1,009 s after the page was opened. Here they are the 57th to the 60th file (the 44th
    // to the 47th before the nine lines of the opening went ahead of them, the lead's B2946 (2); the 53rd to
    // the 56th before money.drop's four files went ahead of them), and every played sound's file is inside
    // the 239, the list and the probe counted with them.
    // The 64th to the 67th since Dec 15, 2026 (57th to 60th until then): chair.creak and cigar.draw are of the list's
    // order 2 (rank 2), so their seven files stand with the cards' and the money's, ahead of the 22 files of rank 3
    // (the neon, the street, the lamp, the beads, the tap, the four mark sounds), which each come seven places later.
    // The 68th to the 71st since the glass set down: glass.down_felt is of order 2 as well, four files more at rank 2.
    // The 71st to the 74th since the cards picked up: cards.pickup is of order 2, three files more at rank 2.
    // The 74th to the 77th since the watch's own button: watch.button is of order 2, three files more at rank 2.
    // Unmoved by the palm on the table: table.slap is of order 3 and its three files come after these.
    // Unmoved by the shuffle hand over hand as well: cards.overhand (order 3, one file) stands at rank 3 in the list's
    // own order, right after these: the 78th.
    // Each one place later since B12310.
    expect(place("sfx/cards.overhand")).toBe(79);
    expect(["sfx/street.car_pass.1", "sfx/street.car_pass.2", "sfx/street.horn_far", "sfx/street.siren_pass"].map(place)).toEqual([75, 76, 77, 78]);
    expect(place(last) + 2).toBeLessThanOrEqual(239);
    // Nothing is lost: every file of the list but the music's comes in the end.
    expect(loader.stats().waiting).toBe(0);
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
    // sound of rank 2 or 3 (cards, chips) was fetched 300 s after the seat. Since the lead's B2484 (2) the
    // cards and the chips go ahead of the lines; this row is of a sound that still waits behind them, which
    // nothing plays yet: a peanut's shell cracked (until Dec 15, 2026 this row's sound was glass.down_felt, a glass
    // set down on the felt, which a man's sip plays since and which so goes ahead; the row is the same but for
    // the name). Here: one bed, 40 lines of the first night (rank 1), then the peanut and the slap. The third
    // piece of peanut.crack is the 44th file.
    const firstNight = [...LINE.keys()].filter(isFirstNightLine).slice(0, 40);
    expect(firstNight.length).toBe(40);
    expect(loadRank("peanut.crack", "sound")).toEqual({ stage: "button", rank: 2 });
    const site = madeUpSite({ sounds: ["bed.room_tone", "peanut.crack", "hit.slap"], lines: firstNight, music: [] });
    const files = Object.values(site.manifest.items).reduce((n, item) => n + item.pieces.length, 0);
    expect(site.manifest.items["peanut.crack"].pieces.length).toBe(4);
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
    expect(loader.fileState("peanut.crack", 2)).toBe("waiting");
    expect(line.onTheWay().length).toBe(4);
    // The shell is cracked: the player asks the loader for the piece it plays, and the piece is not here.
    expect(loader.buffer("peanut.crack", 2)).toBeUndefined();
    const asked = line.ms();
    let more = 0;
    while (loader.fileState("peanut.crack", 2) !== "loaded" && more < files) {
      await line.carry(1);
      more++;
    }
    // From the asking to the piece being here. Before the mend of B2472 (4) a sound at this place waited its
    // turn: 117,143 ms (measured then on the third piece of cards.deal, the 44th file as this one is).
    expect(Math.round(line.ms() - asked)).toBe(14286);
    expect(line.ms() - asked).toBeLessThanOrEqual(bar);
    expect(loader.buffer("peanut.crack", 2)).toBeDefined();
    // The sound's other pieces follow the asked one, a file apart: all four are here 8 files after the
    // asking (22,857 ms), whichever piece the next shell plays.
    await line.carry(3);
    expect([0, 1, 2, 3].map((n) => loader.fileState("peanut.crack", n))).toEqual(["loaded", "loaded", "loaded", "loaded"]);
    expect(Math.round(line.ms() - asked)).toBe(22857);
    // A sound nothing asked for keeps its place, and nothing is lost: every file comes in the end.
    expect(loader.fileState("hit.slap")).toBe("waiting");
    await line.carry(files);
    await loader.idle();
    expect(loader.stats().loaded).toBe(files);
    expect(loader.stats().waiting).toBe(0);
  });
  it("gives the button its share up to budgets.site.firstLoadMb, and leaves the rest for the night", async () => {
    // Made-up files of 6 MB each: the fifth takes the button's share past the budget.
    // THE OLD ORDER (until the lead's B2946 (2), landed by B3032): every line of the first night was the
    // button's, and this row's eight were "A1.01", "A1.02", "A1.06", "B1.01", "B1.03", "B1.04", "C1.01",
    // "C1.03": the share ran past the budget at the fifth.
    // THE NEW ORDER: of the lines only the night's opening (E1.01, E3.*, A1.*) is the button's. Of the old
    // eight that is three files, 18 MB, under the budget of 25 (held below); so that the budget is still
    // met by a share that runs past it, this row's eight are now all of the opening.
    const lines = ["A1.01", "A1.02", "A1.06", "A1.10", "A1.11", "E1.01", "E3.02", "E3.04"];
    const old = make({ sounds: [], lines: ["A1.01", "A1.02", "A1.06", "B1.01", "B1.03", "B1.04", "C1.01", "C1.03"], music: [], padBytes: 6 * 1024 * 1024 });
    old.loader.begin();
    await old.loader.buttonReady;
    await old.loader.idle();
    expect([old.loader.stats().buttonMegabytes, old.loader.stats().megabytes]).toEqual([18, 48]);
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

describe("the button's share and a line's decode (the lead's B3654 A; B2309 (3))", () => {
  /** A made-up site of one bed and the night's first line; the decode of the line is held until `release`. */
  const heldDecode = () => {
    const site = madeUpSite({ sounds: ["bed.room_tone"], lines: ["E1.01"], music: [], lineSeconds: 7.77 });
    const audio = new FakeAudio();
    let release: () => void = () => {};
    const gate = new Promise<void>((r) => (release = r));
    const isTheLine = (b: ArrayBuffer) => new TextDecoder().decode(new Uint8Array(b)).split(" ")[2] === "7.77";
    const loader = createLoader(
      {
        fetchBytes: site.fetchBytes,
        decode: async (b) => {
          if (isTheLine(b)) await gate;
          return audio.decodeAudioData(b);
        },
        log: () => {},
        now: () => 0,
      },
      { decodedLineBytesPerSecond: audio.sampleRate * 4 },
    );
    return { loader, release: () => release() };
  };

  it("counts a line toward the button's share when its file is fetched: a decode that never comes back does not hold buttonReady(), and the decode goes on behind it", async () => {
    const { loader, release } = heldDecode();
    let came = false;
    void loader.buttonReady.then(() => (came = true));
    loader.begin();
    await settle();
    // The bed is decoded, the line is fetched, and its decode has not come back.
    expect(loader.fileState("bed.room_tone")).toBe("loaded");
    expect(loader.fileState("E1.01")).toBe("fetched");
    // The share is in all the same: the wait for the decode is the button's own, inside its bound
    // (waitForButtonLines of src/ui/page/button-decode.ts, 2,000 ms), and not the share's, which has none.
    expect(came).toBe(true);
    // The decode was not dropped: when it comes back the line is loaded, with no second fetch and no second decode asked.
    release();
    await settle();
    expect(loader.fileState("E1.01")).toBe("loaded");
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
