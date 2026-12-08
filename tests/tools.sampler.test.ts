// The sound samplers (kit/12-SOUND.md, section 9; kit/addenda/009, section 6): what is in each, in which
// order, under which name. Nothing here sleeps, reads the time or asks the network; no video is made.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { OWN, planOf, nameOf, timelineOf, shippedPath, whyOf, cardsOf, soundOf, levelOf, levelWords, shareFrames, settledTimelineOf, WHY_GOES_ON, heldCardOf, takeNamed, cardsListOf, namedPlanOf, onANote, takeShown, remadePlanOf, remadeCardFaultsOf, NO_DESCRIPTION, NO_DESCRIPTION_WORDS, NO_DESCRIPTION_FIELD, describesNoSound, toolsWordsOf, remadeChecksOf, cardLineFaultsOf, cardLineFaultWords, BLIND_HEAD } from "../tools/sampler.mjs";
// @ts-expect-error plain JavaScript helper
import { RADIO, RADIO_M57, REMADE, REMADE_NAME, REMADE_PIECES, SAMPLER_NUMBERS, numberFaults, nextFreeNumber, samplerNumberOf, csvRows, heldRowsOf, heldCostsOf, heldWordsOf } from "../tools/lib/samplers.mjs";
// @ts-expect-error plain JavaScript helper command
import { exportName } from "../tools/keep.mjs";
// @ts-expect-error plain JavaScript helper command
import { RATE, MEASURES, FROM, integratedLufs, truePeakDb } from "../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper
import { PEAK_MARGIN_DB, nextTrimDb, holdPeak, drawCardsWhole, nextCardOf, runOnFile, RUN_ON_HEAD } from "../tools/lib/cardvideo.mjs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const json = (...p: string[]) => JSON.parse(readFileSync(join(repo, ...p), "utf8"));
const cfg = json("config", "showcase.json");
const sounds = json("sound", "sounds.json");
const manifest = json("public", "audio", "manifest.json");

// A small list of its own, so the rules are tested apart from tonight's sounds.
const tinySounds = {
  groups: { beds: "Always there", cards: "Cards and money", shop: "The buy menu" },
  sounds: [
    { id: "bed.hum", group: "beds", kind: "loop", sounds_like: "a hum" },
    { id: "cards.deal", group: "cards", kind: "perf", sounds_like: "a card dealt" },
    { id: "chip.one", group: "cards", kind: "one", sounds_like: "one chip set down" },
    { id: "cards.lost", group: "cards", kind: "one", sounds_like: "a sound that was not kept" },
    { id: "shop.bell", group: "shop", kind: "one", sounds_like: "a bell" },
  ],
};
const piece = (id: string, index: number, seconds: number, loop: null | { start: number; end: number } = null) => ({ file: `sfx/${id}`, seconds, loop, peakDb: -6, index, id, take: 1 });
const tinyManifest = {
  sets: { first: { dir: "opus", ext: "ogg" }, second: { dir: "mp3", ext: "mp3" } },
  items: {
    "bed.hum": { kind: "loop", pieces: [piece("bed.hum", 0, 3, { start: 0.5, end: 2.5 })] },
    "cards.deal": { kind: "sound", pieces: [piece("cards.deal.2", 1, 0.5), piece("cards.deal.1", 0, 0.4), piece("cards.deal.3", 2, 0.6)] },
    "chip.one": { kind: "sound", pieces: [piece("chip.one.1", 0, 0.3), piece("chip.one.2", 1, 0.3)] },
    "A1.02": { kind: "line", pieces: [piece("A1.02", 0, 1.4)] },
  },
  listenFirst: [
    { row: "chip.one", id: "chip.one.2", order: "a piece flagged by a measure", why: ["its length"] },
    { row: "cards.deal", id: "cards.deal.3", ids: ["cards.deal.3", "cards.deal.1"], order: "one line a row", why: ["cards.deal.3: three", "cards.deal.1: one"] },
    { row: "bed.hum", id: "bed.hum", order: "one line a row", why: ["all of it"] },
  ],
};

describe("the samplers: what is in each and in which order", () => {
  it("one sampler for each group with a kept sound, numbered in the order of the groups", () => {
    const plan = planOf(tinySounds, tinyManifest);
    expect(plan.map((g: any) => [g.nn, g.key, g.name, g.label])).toEqual([[1, "beds", "Beds", "Always there"], [2, "cards", "Cards", "Cards and money"]]);
  });

  it("those to listen to first come first, in the list's order; then the rest by row and piece", () => {
    const cards = planOf(tinySounds, tinyManifest).find((g: any) => g.key === "cards");
    expect(cards.items.map((i: any) => i.id)).toEqual(["chip.one.2", "cards.deal.3", "cards.deal.1", "cards.deal.2", "chip.one.1"]);
    expect(cards.items.map((i: any) => i.n)).toEqual([1, 2, 3, 4, 5]);
    expect(cards.items.map((i: any) => i.listenFirst?.place ?? null)).toEqual([1, 2, 2, null, null]);
    expect(cards.items[0].listenFirst).toEqual({ n: 1, of: 3, place: 1, places: 3, order: "a piece flagged by a measure", why: ["its length"] });
    // An entry of several pieces: each card carries its own line of the tool's words.
    expect(cards.items[1].listenFirst.why).toEqual(["three"]);
    expect(cards.items[2].listenFirst.why).toEqual(["one"]);
    expect(whyOf({ why: ["x: a", "y: b", "of the row"] }, "z")).toEqual(["x: a", "y: b", "of the row"]);
  });

  it("the file played is the shipped one of the first set; a loop plays its stretch once", () => {
    const plan = planOf(tinySounds, tinyManifest);
    expect(shippedPath(tinyManifest, tinyManifest.items["chip.one"].pieces[0])).toBe("public/audio/opus/sfx/chip.one.1.ogg");
    expect(plan[0].items[0]).toMatchObject({ id: "bed.hum", file: "public/audio/opus/sfx/bed.hum.ogg", seconds: 2, loop: { start: 0.5, end: 2.5 } });
    expect(plan[1].items.every((i: any) => i.file === `public/audio/opus/sfx/${i.id}.ogg`)).toBe(true);
  });

  it("nothing that does not ship is in a sampler: a row without an item, a line, a group with nothing kept", () => {
    const ids = planOf(tinySounds, tinyManifest).flatMap((g: any) => g.items.map((i: any) => i.id));
    expect(ids).not.toContain("cards.lost");
    expect(ids).not.toContain("A1.02");
    expect(ids.some((id: string) => id.startsWith("shop."))).toBe(false);
    expect(ids.length).toBe(6);
  });

  it("the names are those of export.files.soundSampler", () => {
    const plan = planOf(tinySounds, tinyManifest);
    expect(cfg.export.files.soundSampler).toBe("VR Poker - Sound Sampler <NN> - <Group> - <Resolution>");
    expect(nameOf(cfg, plan[0])).toBe(`VR Poker - Sound Sampler 01 - Beds - ${cfg.formats.preview.width}x${cfg.formats.preview.height}`);
    expect(nameOf(cfg, plan[1])).toBe(`VR Poker - Sound Sampler 02 - Cards - ${cfg.formats.preview.width}x${cfg.formats.preview.height}`);
  });
});

describe("the samplers of the sounds that ship today", () => {
  const plan = planOf(sounds, manifest);
  const shippedOf = (group: string) => sounds.sounds.filter((s: any) => s.group === group).flatMap((s: any) => (manifest.items[s.id]?.pieces ?? []).map((p: any) => p.id));

  it("every group with a kept sound has one, in the order of sound/sounds.json, and no other", () => {
    const withKept = Object.keys(sounds.groups).filter((k) => shippedOf(k).length > 0);
    expect(plan.map((g: any) => g.key)).toEqual(withKept);
    // The numbers are the ones written in tools/lib/samplers.mjs (Decision B166), not a group's place in a list.
    expect(plan.map((g: any) => g.nn)).toEqual(withKept.map((k) => (SAMPLER_NUMBERS as any)[k]));
    for (const g of plan) expect(nameOf(cfg, g)).toMatch(/^VR Poker - Sound Sampler \d\d - [A-Z][a-z]+ - \d+x\d+$/);
    expect(new Set(plan.map((g: any) => nameOf(cfg, g))).size).toBe(plan.length);
  });

  it("every shipped sound of a group is in its sampler once, and nothing that is not shipped", () => {
    for (const g of plan) {
      const ids = g.items.map((i: any) => i.id);
      expect([...ids].sort()).toEqual(shippedOf(g.key).sort());
      expect(new Set(ids).size).toBe(ids.length);
    }
    // Every sound of the list that is not a line or music is in one sampler, and in one only.
    const all = plan.flatMap((g: any) => g.items.map((i: any) => i.id));
    const listed = Object.values(manifest.items).filter((it: any) => it.kind !== "line" && it.kind !== "music").flatMap((it: any) => it.pieces.map((p: any) => p.id));
    expect([...all].sort()).toEqual([...listed].sort());
    for (const g of plan) for (const i of g.items) expect(existsSync(join(repo, ...i.file.split("/"))), i.file).toBe(true);
  });

  it("those the list names to listen to first are the head of each sampler, in the list's order", () => {
    const place = new Map<string, number>();
    manifest.listenFirst.forEach((e: any, n: number) => {
      for (const id of e.ids ?? [e.id]) if (!place.has(id)) place.set(id, n + 1);
    });
    for (const g of plan) {
      const firsts = g.items.filter((i: any) => i.listenFirst);
      expect(g.items.slice(0, firsts.length)).toEqual(firsts);
      expect(g.items.filter((i: any) => place.has(i.id)).length).toBe(firsts.length);
      const places = firsts.map((i: any) => i.listenFirst.place);
      expect(places).toEqual(firsts.map((i: any) => place.get(i.id)));
      expect(places).toEqual([...places].sort((a: number, b: number) => a - b));
      for (const i of firsts) expect(i.listenFirst.why.length).toBeGreaterThan(0);
    }
    // Every sound the list names is on a card somewhere (the list names voice lines too: they are not sounds of a group).
    const lines = new Set(Object.entries(manifest.items).filter(([, it]: any) => it.kind === "line" || it.kind === "music").flatMap(([, it]: any) => it.pieces.map((p: any) => p.id)));
    expect(plan.flatMap((g: any) => g.items).filter((i: any) => i.listenFirst).length).toBe([...place.keys()].filter((id) => !lines.has(id)).length);
  });
});

describe("the samplers: the cards' times and the levels", () => {
  const plan = planOf(tinySounds, tinyManifest);
  const fps = cfg.formats.preview.fps;

  it("every card and every start is on a whole frame; no sound runs past its card", () => {
    const t = timelineOf(plan[1].items, fps);
    let frame = Math.round(OWN.openSeconds * fps);
    for (const i of t.items) {
      expect(i.cardFrame).toBe(frame);
      expect(i.startFrame).toBe(frame + Math.round(OWN.leadSeconds * fps));
      expect(i.startSeconds).toBeCloseTo(i.startFrame / fps, 4);
      expect((i.startFrame - i.cardFrame) / fps + i.seconds).toBeLessThanOrEqual(i.cardFrames / fps);
      expect(i.cardFrames).toBeGreaterThanOrEqual(Math.round((i.listenFirst ? OWN.listenFirstCardMinSeconds : OWN.cardMinSeconds) * fps));
      frame += i.cardFrames;
    }
    expect(t.frames).toBe(frame);
    const cards = cardsOf(plan[1], t, "x");
    expect(cards.length).toBe(plan[1].items.length + 1);
    expect(cards[1].title).toBe("chip.one.2");
    expect(cards[1].badge).toBe("LISTEN FIRST  1 of 3");
    expect(cards[1].blocks[0].text).toBe("one chip set down");
    expect(cards[1].blocks[1].text).toContain("its length");
    expect(cards[4].badge).toBe("");
  });

  it("one gain for the whole video: the differences between the sounds are kept, and a bed is set by the mix", () => {
    const tone = (db: number, seconds: number) => {
      const x = new Float32Array(Math.round(seconds * RATE));
      const a = 10 ** (db / 20);
      for (let n = 0; n < x.length; n++) x[n] = a * Math.sin((2 * Math.PI * 440 * n) / RATE);
      return x;
    };
    const level: Record<string, number> = { "chip.one.2": -30, "cards.deal.3": -20, "cards.deal.1": -26, "cards.deal.2": -40, "chip.one.1": -20 };
    const longer = plan[1].items.map((i: any) => ({ ...i, seconds: 1 }));
    const t = timelineOf(longer, fps);
    const s = soundOf(t, cfg, { fps, bedIds: new Set(), read: (file: string) => tone(level[file.split("/").pop()!.replace(".ogg", "")], 1) });
    expect(s.left.length).toBe((t.frames / fps) * RATE);
    const by = Object.fromEntries(s.pieces.map((p: any) => [p.id, p]));
    for (const p of s.pieces) expect(p.class).toBe("sound");
    expect(by["cards.deal.3"].inVideo.lufs - by["chip.one.2"].inVideo.lufs).toBeCloseTo(10, 1);
    expect(by["cards.deal.3"].inVideo.lufs - by["cards.deal.2"].inVideo.lufs).toBeCloseTo(20, 1);
    expect(by["cards.deal.3"].inVideo.lufs - by["chip.one.1"].inVideo.lufs).toBeCloseTo(0, 1);
    // No place: the mix gives each channel the sound at equal power, 3.01 dB under the file, then the one gain.
    expect(by["cards.deal.3"].inVideo.truePeakDb - by["cards.deal.3"].file.truePeakDb).toBeCloseTo(s.stats.programGainDb - 3.01, 1);
    expect(truePeakDb([s.left, s.right])).toBeLessThanOrEqual(cfg.mix.truePeakMaxDb);
    if (!s.stats.heldByPeak) expect(integratedLufs([s.left, s.right])).toBeCloseTo(cfg.mix.programLufs, 1);
    // A bed: the mix sets it mix.bedsBelowVoiceDb under the voices' level before the one gain.
    const bed = soundOf(timelineOf(plan[0].items, fps), cfg, { fps, bedIds: new Set(["bed.hum"]), read: () => tone(-12, 3) });
    expect(bed.pieces[0].class).toBe("bed");
    expect(bed.pieces[0].decodedSeconds).toBe(2);
    expect(bed.stats.levels["sound|bed.hum|0"].targetLufs).toBe(cfg.mix.voiceLufs - cfg.mix.bedsBelowVoiceDb);
    expect(bed.pieces[0].classMeasure).toBe(MEASURES.gated);
  });

  it("a bed is levelled by the list's loudness of its piece, as in the take's mix; a list's number that is not of the sound as played is left out and named", () => {
    const tone = (db: number, seconds: number) => {
      const x = new Float32Array(Math.round(seconds * RATE));
      const a = 10 ** (db / 20);
      for (let n = 0; n < x.length; n++) x[n] = a * Math.sin((2 * Math.PI * 440 * n) / RATE);
      return x;
    };
    const target = cfg.mix.voiceLufs - cfg.mix.bedsBelowVoiceDb;
    // The plan carries what the list says of each piece: its loudness, its peak and how the loudness was measured.
    const listedPlan = planOf(tinySounds, { ...tinyManifest, items: { ...tinyManifest.items, "bed.hum": { kind: "loop", pieces: [{ ...tinyManifest.items["bed.hum"].pieces[0], lufs: -15.5, measure: MEASURES.gated }] } } });
    expect(listedPlan[0].items[0].listed).toEqual({ lufs: -15.5, peakDb: -6, measure: MEASURES.gated });
    expect(plan[0].items[0].listed).toEqual({ peakDb: -6 });
    const play = (says: object | null) => {
      const items = plan[0].items.map((i: any) => ({ ...i, ...(says ? { listed: says } : {}) }));
      return soundOf(timelineOf(items, fps), cfg, { fps, bedIds: new Set(["bed.hum"]), read: () => tone(-12, 3) });
    };
    // With no loudness on the list the sound is measured here, as before.
    const measured = play(null);
    const level = measured.stats.levels["sound|bed.hum|0"];
    expect(level.lufsFrom).toBe(FROM.measured);
    expect(measured.pieces[0].classLufsFrom).toBe(FROM.measured);
    expect(measured.listNotUsed).toEqual([]);
    const own: number = level.fileLufs;
    expect(level.gainDb).toBeCloseTo(target - own, 1);
    // The list's loudness sets the level: a list that says 1 dB more gives 1 dB less gain.
    const byList = play({ lufs: own + 1, measure: MEASURES.gated });
    expect(byList.stats.levels["sound|bed.hum|0"]).toMatchObject({ lufsFrom: FROM.listed, fileLufs: own + 1 });
    expect(byList.stats.levels["sound|bed.hum|0"].gainDb).toBeCloseTo(target - own - 1, 1);
    expect(byList.pieces[0].classLufsFrom).toBe(FROM.listed);
    expect(byList.listNotUsed).toEqual([]);
    // Just inside the bound the list's number is still used (`own` is read to a hundredth, so 0.1 dB inside);
    // beyond it, it is not, and the record names the row and both numbers.
    expect(play({ lufs: own + OWN.listApartMaxDb - 0.1 }).listNotUsed).toEqual([]);
    expect(play({ lufs: own - OWN.listApartMaxDb + 0.1 }).listNotUsed).toEqual([]);
    expect(play({ lufs: own - OWN.listApartMaxDb - 0.1 }).listNotUsed).toHaveLength(1);
    const apart = play({ lufs: own + 3.13, measure: MEASURES.gated });
    expect(apart.stats.levels["sound|bed.hum|0"].lufsFrom).toBe(FROM.measured);
    expect(apart.stats.levels["sound|bed.hum|0"].gainDb).toBeCloseTo(target - own, 1);
    expect(apart.listNotUsed).toHaveLength(1);
    expect(apart.listNotUsed[0]).toMatchObject({ id: "bed.hum", listLufs: own + 3.13, maxDb: OWN.listApartMaxDb });
    expect(apart.listNotUsed[0].apartDb).toBeCloseTo(3.13, 1);
    expect(apart.listNotUsed[0].why).toContain("MEASURED");
    // The bound is M31's, and it is this command's own number, said in OWN.
    expect(OWN.listApartMaxDb).toBe(1.5);
    // A plain sound has no level to set: whatever the list says of its loudness changes nothing and is not named.
    const plain = soundOf(timelineOf(plan[0].items.map((i: any) => ({ ...i, listed: { lufs: 0 } })), fps), cfg, { fps, bedIds: new Set(), read: () => tone(-12, 3) });
    expect(plain.pieces[0].class).toBe("sound");
    expect(plain.listNotUsed).toEqual([]);
    expect(plain.stats.levels["sound|bed.hum|0"].gainDb).toBe(0);
  });

  it("the opening card and the record say what was reached: the loudness, the gain, held by the peak, the beds", () => {
    const held = levelOf({ lufs: -32.06, truePeakDb: -1.01, programGainDb: 10.47, heldByPeak: true }, [{ class: "bed" }, { class: "bed" }, { class: "sound" }], cfg.mix);
    expect(held).toMatchObject({ shortOfProgramDb: Number((cfg.mix.programLufs + 32.06).toFixed(2)), beds: 2, bedGameLufs: cfg.mix.voiceLufs - cfg.mix.bedsBelowVoiceDb, bedsAboveGameDb: 10.47 });
    const words = levelWords(held);
    expect(words).toContain("-32.06 LUFS, true peak -1.01 dB");
    expect(words).toContain("+10.47 dB");
    expect(words).toContain(`held by the peak of its loudest sound, so the video is ${held.shortOfProgramDb.toFixed(2)} dB under the ${cfg.mix.programLufs} LUFS`);
    expect(words).toContain(`The 2 beds in it play 10.47 dB above the level the game's own mix sets a bed (${held.bedGameLufs} LUFS)`);
    const reached = levelOf({ lufs: cfg.mix.programLufs, truePeakDb: -6, programGainDb: 2, heldByPeak: false }, [{ class: "sound" }], cfg.mix);
    expect(reached).toMatchObject({ shortOfProgramDb: 0, beds: 0, bedsAboveGameDb: null });
    expect(levelWords(reached)).toContain(`It reaches the ${cfg.mix.programLufs} LUFS`);
    expect(levelWords(reached)).not.toContain("bed");
    const plan1 = planOf(tinySounds, tinyManifest)[1];
    const cards = cardsOf(plan1, timelineOf(plan1.items, fps), "x", held);
    expect(cards[0].blocks.some((b: any) => b.text === words)).toBe(true);
    // --mark leads the block of the levels and adds no block of its own; with no level it stands alone.
    const marked = cardsOf(plan1, timelineOf(plan1.items, fps), "x", held, "made before M36's room");
    expect(marked[0].blocks).toHaveLength(cards[0].blocks.length);
    expect(marked[0].blocks.some((b: any) => b.text === `Mark: made before M36's room. ${words}`)).toBe(true);
    const bare = cardsOf(plan1, timelineOf(plan1.items, fps), "x", null, "a mark");
    expect(bare[0].blocks.at(-1).text).toBe("Mark: a mark.");
    expect(cardsOf(plan1, timelineOf(plan1.items, fps), "x")[0].blocks.some((b: any) => /^Mark:/.test(b.text))).toBe(false);
  });
});

describe("the peak limit is held on the finished file's sound, not on what is handed to the coder", () => {
  it("takes nothing off while the peak read back holds, and the overshoot with a margin when it does not", () => {
    expect(nextTrimDb(0, -1.0, -1)).toBe(0);
    expect(nextTrimDb(0, -1.3, -1)).toBe(0);
    expect(nextTrimDb(0, -0.96, -1)).toBeCloseTo(0.04 + PEAK_MARGIN_DB, 9);
    // A second overshoot is added to what was already taken.
    expect(nextTrimDb(0.14, -0.99, -1)).toBeCloseTo(0.14 + 0.01 + PEAK_MARGIN_DB, 9);
  });

  it("lowers the one gain of the whole sound until the peak read back after the coder is at or under the limit", () => {
    const dir = mkdtempSync(join(tmpdir(), "vrp-peak-"));
    try {
      const a = new Float32Array(RATE);
      const amp = Math.pow(10, -1.01 / 20);
      for (let i = 0; i < a.length; i++) a[i] = amp * Math.sin((2 * Math.PI * 440 * i) / RATE);
      const louder = Math.pow(10, 0.05 / 20);
      let trim = 0;
      const coded = () => {
        const g = louder * Math.pow(10, -trim / 20);
        const c = a.map((v) => v * g);
        return [c, c.slice()];
      };
      // Follow the rule by hand with the same coder: the trim the helper settles on must be this one.
      const first = truePeakDb(coded());
      expect(first).toBeGreaterThan(-1);
      const want = nextTrimDb(0, first, -1);
      const tries: number[] = [];
      const held = holdPeak({
        left: a, right: a.slice(), maxDb: -1, wav: join(dir, "t.wav"),
        coded: () => {
          trim = tries.length === 0 ? 0 : want;
          tries.push(trim);
          return coded();
        },
      });
      expect(held.tries.length).toBe(2);
      expect(held.trimDb).toBeCloseTo(want, 3);
      expect(held.tries[0].readBackTruePeakDb).toBeGreaterThan(-1);
      expect(held.readBack.truePeakDb).toBeLessThanOrEqual(-1);
      // Nothing but one gain: the sound it settled on is the sound it was given, times one number.
      const g = Math.pow(10, -held.trimDb / 20);
      for (const i of [0, 1000, 20000, 47999]) expect(held.left[i]).toBeCloseTo(a[i] * g, 4);
      // A sound whose peak holds is left as it is, in one try.
      const quiet = a.map((v) => v * 0.5);
      const same = holdPeak({ left: quiet, right: quiet.slice(), maxDb: -1, wav: join(dir, "q.wav"), coded: () => [quiet, quiet] });
      expect(same.trimDb).toBe(0);
      expect(same.tries.length).toBe(1);
      expect(same.left).toBe(quiet);
      // A coder that never holds is a failure said aloud, not a file.
      expect(() => holdPeak({ left: a, right: a, maxDb: -1, wav: join(dir, "n.wav"), coded: () => [a.map(() => 1), a.map(() => 1)], most: 3 })).toThrow(/still/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

// The lead's B145 (Dec 2, 2026): "a long note gets its room or runs on to a second card; no word of a note is
// dropped; a test that fails when a note is cut". The render of join 28 cut four notes (Beds 001, Cards 003,
// Drinks 001 and 002): each card ended "... (the rest is in the record)".
describe("a long note is never cut: it runs on to a next card (the lead's B145)", () => {
  const { width, height, fps } = cfg.formats.preview;
  const wordsOf = (text: string) => text.split(/\s+/).filter(Boolean);
  const longNote = Array.from({ length: 520 }, (_, i) => `word${i}`).join(" ");
  /** The second tiny group, its first sound with the note `why`. */
  const withNote = (why: string[]) => {
    const g = planOf(tinySounds, tinyManifest)[1];
    return { ...g, items: g.items.map((item: any, i: number) => (i === 0 ? { ...item, listenFirst: { ...item.listenFirst, why } } : item)) };
  };

  it("the tool's words are the block that runs on, and the next card says whose words it carries on", () => {
    const g = planOf(tinySounds, tinyManifest)[1];
    const cards = cardsOf(g, timelineOf(g.items, fps), "x");
    expect(cards[1].blocks[1]).toMatchObject({ runOn: true, runOnHead: WHY_GOES_ON });
    // No other block of a sampler runs on: the opening card and a sound's own line are one card's.
    expect(cards[0].blocks.some((b: any) => b.runOn)).toBe(false);
    expect(cards[1].blocks[0].runOn).toBeUndefined();
    const next = nextCardOf(cards[1], cards[1].blocks[1], "the rest", runOnFile(cards[1].out, 2));
    expect(next.out).toBe(cards[1].out.replace(/\.png$/, ".2.png"));
    expect(next).toMatchObject({ header: cards[1].header, counter: cards[1].counter, badge: cards[1].badge, title: cards[1].title, footer: cards[1].footer });
    expect(next.blocks).toEqual([{ style: "dim", text: WHY_GOES_ON }, { ...cards[1].blocks[1], text: "the rest" }]);
    expect(nextCardOf({ out: "a.png" }, { style: "small", runOn: true }, "x", "a.2.png").blocks[0].text).toBe(RUN_ON_HEAD);
  });

  it("the cards after the first take what the first could not hold, in order, until nothing is left", () => {
    const hold = 5; // the words of a running block that one card of this made-up drawer holds
    const draw = (spec: any) => ({
      fonts: {},
      cards: spec.cards.map((c: any) => {
        const i = c.blocks.findIndex((b: any) => b.runOn);
        const w = i < 0 ? [] : wordsOf(c.blocks[i].text);
        return w.length <= hold ? { out: c.out, shortened: false } : { out: c.out, shortened: false, runOn: [{ block: i, shown: w.slice(0, hold).join(" "), rest: w.slice(hold).join(" ") }] };
      }),
    });
    const spec = {
      width, height,
      cards: [
        { out: "a/001.png", title: "one", blocks: [{ style: "body", text: "x" }, { style: "small", runOn: true, text: "1 2 3 4 5 6 7 8 9 10 11 12" }] },
        { out: "a/002.png", title: "two", blocks: [{ style: "small", runOn: true, text: "1 2 3" }] },
      ],
    };
    const got = drawCardsWhole(spec, "a/cards.json", { draw });
    expect(got.cards[0].parts).toEqual(["a/001.png", "a/001.2.png", "a/001.3.png"]);
    expect(got.cards[0].ranOn).toEqual({ block: 1, texts: ["1 2 3 4 5", "6 7 8 9 10", "11 12"] });
    expect(got.cards[1]).toEqual({ out: "a/002.png", shortened: false, parts: ["a/002.png"], ranOn: null });
    // Words that never fit are a failure said aloud, not a cut card.
    expect(() => drawCardsWhole(spec, "a/cards.json", { draw, most: 2 })).toThrow(/still do not fit/);
  });

  it("a sound with more cards is up for the least time of each of them; its time is shared among them to the frame", () => {
    const items = planOf(tinySounds, tinyManifest)[1].items;
    const least = Math.round(OWN.listenFirstCardMinSeconds * fps);
    const one = timelineOf(items, fps);
    expect(timelineOf(items, fps, OWN, items.map(() => 1))).toEqual(one);
    const three = timelineOf(items, fps, OWN, items.map((_: any, i: number) => (i === 0 ? 3 : 1)));
    expect(one.items[0].cards).toBeUndefined();
    expect(three.items[0].cards).toBe(3);
    expect(three.items[0].cardFrames).toBe(3 * least);
    // The sound itself starts where it did; every later sound starts later by what the first card's time grew.
    expect(three.items[0].startFrame).toBe(one.items[0].startFrame);
    const more = three.items[0].cardFrames - one.items[0].cardFrames;
    expect(more).toBeGreaterThan(0);
    for (let i = 1; i < items.length; i++) expect(three.items[i].startFrame - one.items[i].startFrame).toBe(more);
    expect(three.frames - one.frames).toBe(more);
    expect(shareFrames(135, 1)).toEqual([135]);
    expect(shareFrames(271, 3)).toEqual([90, 90, 91]);
    for (const [frames, cards] of [[405, 3], [1000, 7], [9, 2]]) expect(shareFrames(frames, cards).reduce((a: number, b: number) => a + b, 0)).toBe(frames);
  });

  it("drawn by the real card drawer: every word of a long note is on the sound's cards, in order, and no card is shortened", () => {
    const dir = mkdtempSync(join(tmpdir(), "vrp-cards-"));
    try {
      const group = withNote([longNote, "a second paragraph of the note, which ends it"]);
      const { timeline, counts } = settledTimelineOf(group, { width, height, fps, dir });
      const cards = cardsOf(group, timeline, dir);
      const drawn = drawCardsWhole({ width, height, cards }, join(dir, "cards.json"));
      const first = drawn.cards[1];
      expect(first.shortened).toBe(false);
      expect(first.parts.length).toBeGreaterThan(1);
      expect(counts[0]).toBe(first.parts.length);
      for (const file of first.parts) expect(existsSync(file), file).toBe(true);
      expect(wordsOf(first.ranOn.texts.join(" "))).toEqual(wordsOf(cards[1].blocks[1].text));
      expect(timeline.items[0].cardFrames).toBe(counts[0] * Math.round(OWN.listenFirstCardMinSeconds * fps));
      // Every other card is one card, and none is shortened.
      expect(drawn.cards.every((c: any) => !c.shortened)).toBe(true);
      expect(drawn.cards.filter((c: any) => c.parts.length > 1)).toHaveLength(1);
      // The same note on a card that may not run on is cut, and the drawer says so: that is what the
      // sampler's check `cardsWhole` fails on.
      const cut = drawCardsWhole({ width, height, cards: [{ ...cards[1], out: join(dir, "cut.png"), blocks: cards[1].blocks.map((b: any) => ({ ...b, runOn: false })) }] }, join(dir, "cut.json"));
      expect(cut.cards[0].shortened).toBe(true);
      expect(cut.cards[0].parts).toHaveLength(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);

  it("the samplers of the sounds that ship today: no card is shortened and every note is whole on its cards", () => {
    const dir = mkdtempSync(join(tmpdir(), "vrp-cards-"));
    try {
      // The opening card as full as a render makes it: held by the peak, with beds, and the mark of the render of join 28.
      const level = levelOf({ lufs: -19.79, truePeakDb: -1.18, programGainDb: 23.27, heldByPeak: true }, [{ class: "bed" }, { class: "bed" }, { class: "sound" }], cfg.mix);
      const mark = "The sound of this video is the mixer's: one gain, held by the peak limit. The page's guard is not in it";
      let notes = 0;
      for (const group of planOf(sounds, manifest)) {
        const work = join(dir, group.key);
        const { timeline, counts } = settledTimelineOf(group, { width, height, fps, dir: work });
        const cards = cardsOf(group, timeline, work, level, mark);
        const drawn = drawCardsWhole({ width, height, dry: true, cards }, join(work, "cards.json")); // laid out as ever; no picture is written
        expect(drawn.cards.slice(1).map((c: any) => c.parts.length), group.key).toEqual(counts);
        drawn.cards.forEach((c: any, i: number) => {
          expect(c.shortened, `${group.key}: ${cards[i].title}`).toBe(false);
          const why = cards[i].blocks.findIndex((b: any) => b.runOn);
          if (why < 0) return;
          notes += 1;
          if (c.ranOn) expect(wordsOf(c.ranOn.texts.join(" ")), `${group.key}: ${cards[i].title}`).toEqual(wordsOf(cards[i].blocks[why].text));
          else expect(c.parts).toHaveLength(1);
        });
      }
      expect(notes).toBe(planOf(sounds, manifest).reduce((n: number, g: any) => n + g.items.filter((i: any) => i.listenFirst).length, 0));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 120_000);
});


describe("the samplers' numbers, written once (Decision B166)", () => {
  const res = `${cfg.formats.preview.width}x${cfg.formats.preview.height}`;
  // The eight names Brandon has, and the ninth. Typed here on purpose: a delivered name never changes.
  const delivered = [
    "VR Poker - Sound Sampler 01 - Beds - 1280x720",
    "VR Poker - Sound Sampler 02 - Cards - 1280x720",
    "VR Poker - Sound Sampler 03 - Drinks - 1280x720",
    "VR Poker - Sound Sampler 04 - Fire - 1280x720",
    "VR Poker - Sound Sampler 05 - Small - 1280x720",
    "VR Poker - Sound Sampler 06 - Room - 1280x720",
    "VR Poker - Sound Sampler 07 - Hands - 1280x720",
    "VR Poker - Sound Sampler 08 - The Radio - 1280x720",
  ];
  const ninth = "VR Poker - Sound Sampler 09 - Shop - 1280x720";
  const radioName = () => exportName(cfg, { key: "radioSampler", nn: samplerNumberOf(RADIO), resolution: res });

  it("holds the eight delivered names and the ninth, with the sounds that ship today", () => {
    const names = [...planOf(sounds, manifest).map((g: any) => nameOf(cfg, g)), radioName()].sort();
    expect(names).toEqual([...delivered, ninth].sort());
    expect(new Set(names).size).toBe(9);
  });

  it("gives a group the same number whichever other groups have kept sounds", () => {
    // The fault of before: with the shop's sounds on the list the shop took 08 and the radio moved to 09.
    const only = (keys: string[]) => ({ ...manifest, items: Object.fromEntries(Object.entries(manifest.items).filter(([id]) => keys.includes(sounds.sounds.find((x: any) => x.id === id)?.group))) });
    expect(planOf(sounds, only(["shop"])).map((g: any) => nameOf(cfg, g))).toEqual([ninth]);
    expect(planOf(sounds, only(["hands", "fire"])).map((g: any) => nameOf(cfg, g))).toEqual([delivered[3], delivered[6]]);
    expect(radioName()).toBe(delivered[7]);
  });

  it("fails when a new group would take a number: it has none until one is written for it", () => {
    const more = { groups: { ...tinySounds.groups, boat: "On the water" }, sounds: [...tinySounds.sounds, { id: "boat.horn", group: "boat", kind: "one", sounds_like: "a horn" }] };
    const list = { ...tinyManifest, items: { ...tinyManifest.items, "boat.horn": { kind: "sound", pieces: [piece("boat.horn", 0, 1)] } } };
    expect(() => planOf(more, list)).toThrow(/"boat" has no number yet.*next free one, 12/);
    expect(() => samplerNumberOf("boat")).toThrow(/no number yet/);
    // Written at the end with the next free number, it has it; the eleven stay as they are.
    const withBoat = { ...SAMPLER_NUMBERS, boat: nextFreeNumber() };
    expect(planOf(more, list, withBoat).map((g: any) => [g.key, g.nn])).toEqual([["beds", 1], ["cards", 2], ["boat", 12]]);
  });

  it("fails when two samplers would share a number, and when a number is not a whole number from 1 to 99", () => {
    expect(numberFaults()).toEqual([]);
    expect(numberFaults({ ...SAMPLER_NUMBERS, boat: 8 })).toEqual(["boat and the radio both have the number 8; a number is given once."]);
    expect(() => samplerNumberOf("beds", { ...SAMPLER_NUMBERS, boat: 8 })).toThrow(/both have the number 8/);
    expect(numberFaults({ beds: 0 }).length).toBe(1);
    expect(numberFaults({ beds: 1.5 }).length).toBe(1);
    expect(Object.isFrozen(SAMPLER_NUMBERS)).toBe(true);
    // 10 and 11 are the two films made again after Review stop 2 (kit/addenda/012, section 3.5): lines added at the end, none changed.
    expect(SAMPLER_NUMBERS).toEqual({ beds: 1, cards: 2, drinks: 3, fire: 4, small: 5, room: 6, hands: 7, "the radio": 8, shop: 9, "the radio, with M57": 10, "remade pieces": 11 });
    expect(Object.entries(SAMPLER_NUMBERS).slice(0, 9)).toEqual([["beds", 1], ["cards", 2], ["drinks", 3], ["fire", 4], ["small", 5], ["room", 6], ["hands", 7], ["the radio", 8], ["shop", 9]]);
    expect([samplerNumberOf(RADIO_M57), samplerNumberOf(REMADE)]).toEqual([10, 11]);
  });
});

describe("the rows of a group with no kept file (M48): found by the tool, named on one silent card", () => {
  const ledger = [
    "time_mt,row_id,kind,model,seconds_or_characters,planned_credits,credits_charged,running_total,account_remaining,note",
    '"Dec 2, 2026, 10:00:00 AM MT",cards.lost,sound,m,3,34,33,33,1000,"take 1 of 1; format x; kept cards.lost.take1.wav; check not passed: one sound, no hole; more, with a comma"',
    '"Dec 2, 2026, 10:01:00 AM MT",cards.deal,sound,m,3,34,33,66,967,"take 1 of 1; kept cards.deal.take1.wav"',
    '"Dec 2, 2026, 10:02:00 AM MT",cards.lost,sound,m,3,34,33,99,934,"remake of take 1 of 1: failed check, one sound, no hole; kept cards.lost.take1.remake.wav; check not passed: one sound, no hole; ""quoted"" words"',
    "",
  ].join("\n");

  it("finds a held row: a row of the group with no piece in the list of what ships", () => {
    expect(heldRowsOf(tinySounds, tinyManifest, "cards")).toEqual([{ id: "cards.lost", kind: "one", soundsLike: "a sound that was not kept" }]);
    expect(heldRowsOf(tinySounds, tinyManifest, "beds")).toEqual([]);
    // A row whose item has an empty list of pieces is held too.
    expect(heldRowsOf(tinySounds, { ...tinyManifest, items: { ...tinyManifest.items, "bed.hum": { kind: "loop", pieces: [] } } }, "beds").map((r: any) => r.id)).toEqual(["bed.hum"]);
    const plan = planOf(tinySounds, tinyManifest);
    expect(plan.map((g: any) => [g.key, g.held.map((r: any) => r.id)])).toEqual([["beds", []], ["cards", ["cards.lost"]]]);
  });

  it("reads what a held row cost and which check it failed from the ledger's text", () => {
    expect(csvRows('a,"b, c",d\n"e ""f""",g\n')).toEqual([["a", "b, c", "d"], ['e "f"', "g"]]);
    const costs = heldCostsOf(ledger, ["cards.lost", "nobody"]);
    expect(costs.get("cards.lost")).toEqual({ calls: 2, takes: 1, remakes: 1, thirds: 0, thirdsFailed: 0, creditsCharged: 66, failed: 2, checksNotPassed: ["one sound, no hole"], lines: [2, 4] });
    expect(costs.get("nobody")!.calls).toBe(0);
    expect(() => heldCostsOf("a,b\n1,2\n", ["x"])).toThrow(/no column/);
  });

  it("writes the row's words from the ledger alone: waiting, the check, the cost", () => {
    const row = { id: "cards.lost", kind: "one", soundsLike: "a sound that was not kept" };
    const cost = heldCostsOf(ledger, ["cards.lost"]).get("cards.lost")!;
    expect(heldWordsOf(row, cost)).toBe('cards.lost: waiting. Every take and its one remake failed the check "one sound, no hole" (1 take, 1 remake). Cost: 66 credits charged, for 2 calls.');
    // The sentence is not written where the ledger does not say it: here one call of two passed.
    expect(heldWordsOf(row, { ...cost, failed: 1 })).toBe('cards.lost: waiting. 1 of its 2 calls failed a check ("one sound, no hole") (1 take, 1 remake). Cost: 66 credits charged, for 2 calls.');
    expect(heldWordsOf(row, { ...cost, calls: 0 })).toMatch(/waiting\. No file of it ships\. The ledger \(audio\/LEDGER\.csv\) has no call for it/);
    expect(heldWordsOf(row, null)).toMatch(/waiting.*UNKNOWN/);
  });

  it("draws one card for them, at the end, with every row named, and says so on the opening card", () => {
    const group = planOf(tinySounds, tinyManifest).find((g: any) => g.key === "cards");
    const card = heldCardOf(group, "/tmp/x", heldCostsOf(ledger, ["cards.lost"]));
    const text = card.blocks.map((b: any) => b.text).join("\n");
    expect(card.out).toBe("/tmp/x/held.png");
    expect(card.counter).toBe("1 waiting");
    expect(card.title).toBe("Waiting: 1 row is not in this sampler");
    expect(text).toContain("This card is silent.");
    expect(text).toContain('cards.lost: waiting. Every take and its one remake failed the check "one sound, no hole"');
    expect(text).toContain("66 credits charged");
    expect(text).toContain("Meant to sound like: a sound that was not kept");
    expect(card.footer).toContain("audio/LEDGER.csv");
    // No word of it may be cut: every block runs on.
    expect(card.blocks.length).toBe(2);
    expect(card.blocks[1].runOn).toBe(true);
    const tl = timelineOf(group.items, 30);
    const cards = cardsOf(group, tl, "/tmp/x");
    expect(cards.length).toBe(1 + group.items.length); // the held card is not among the sounds' cards
    expect(cards[0].blocks[0].text).toContain("One row of this group has no kept file and is not played: the last card names it.");
    // A group with no held row says nothing of it.
    const beds = planOf(tinySounds, tinyManifest).find((g: any) => g.key === "beds");
    expect(cardsOf(beds, timelineOf(beds.items, 30), "/tmp/x")[0].blocks[0].text).not.toContain("no kept file");
  });

  // Until the lead's B3654 B (Dec 8, 2026) rocket.launch was the shop's second held row; its piece now ships as a
  // cut of its third take (tests/sound.thirdhold), so the row has a file and is no longer held.
  it("with the sounds that ship today: the shop's one held row, read from the ledger, and none in the seven delivered groups", () => {
    const plan = planOf(sounds, manifest);
    const held = Object.fromEntries(plan.map((g: any) => [g.key, g.held.map((r: any) => r.id)]));
    expect(held).toEqual({ beds: [], cards: [], drinks: [], fire: [], small: [], room: [], hands: [], shop: ["tape.load"] });
    const text = readFileSync(join(repo, "audio", "LEDGER.csv"), "utf8");
    const costs = heldCostsOf(text, held.shop);
    // The numbers are the ledger's own: what this test holds is that they add up from its lines.
    for (const id of held.shop) {
      const c = costs.get(id)!;
      const lines = csvRows(text).filter((r: string[]) => r[1] === id);
      expect(c.calls).toBe(lines.length);
      expect(c.calls).toBeGreaterThan(0);
      expect(c.creditsCharged).toBe(lines.reduce((a: number, r: string[]) => a + Number(r[6]), 0));
      expect(c.takes + c.remakes + c.thirds).toBe(c.calls); // a third take on the lead's word is its own count (B3628: rocket.launch has one)
      expect(heldWordsOf({ id }, c)).toContain(`${id}: waiting. Every take and its one remake failed the check "one sound, no hole"`);
    }
  });

  it("names the bought take on a card's foot where the list names one, and only there", () => {
    expect(takeNamed("camera.shot.take1.remake.wav")).toBe(true);
    expect(takeNamed("camera.shot.take2.wav")).toBe(true);
    expect(takeNamed("coins.single.piece3.wav")).toBe(false);
    expect(takeNamed(undefined)).toBe(false);
    const shop = planOf(sounds, manifest).find((g: any) => g.key === "shop");
    const tl = timelineOf(shop.items, 30);
    const foot = (id: string) => cardsOf(shop, tl, "/tmp/x").find((c: any) => c.title === id).footer;
    expect(foot("camera.shot.1")).toMatch(/^public\/audio\/opus\/sfx\/camera\.shot\.1\.ogg {2}\| .* \| {2}bought take: camera\.shot\.take1\.remake\.wav$/);
    expect(foot("camera.shot.2")).toMatch(/bought take: camera\.shot\.take2\.wav$/);
    expect(foot("coins.single.3")).not.toContain("bought take");
  });
});

describe("the list of a video's cards, as text beside its record", () => {
  it("has one line a card in the order played, with the numbers of the record, and the silent card last", () => {
    const record = {
      name: "VR Poker - Sound Sampler 09 - Shop - 1280x720.mp4", format: { seconds: 20 },
      order: [
        { n: 1, id: "a.1", file: "public/audio/opus/sfx/a.1.ogg", cardFromSeconds: 3, cardSeconds: 4.5, startSeconds: 3.5, seconds: 0.9, loop: null, listenFirst: { n: 1, of: 1 } },
        { n: 2, id: "b.1", file: "public/audio/opus/sfx/b.1.ogg", cardFromSeconds: 7.5, cardSeconds: 4.5, startSeconds: 8, seconds: 3, loop: null, listenFirst: null, takeFile: "b.take1.remake.wav" },
      ],
      held: { rows: [{ id: "c" }, { id: "d" }], card: { cards: ["held.png"], fromSeconds: 12, seconds: 8 } },
    };
    const lines = cardsListOf(record).split("\n");
    expect(lines[0]).toBe(record.name);
    expect(lines[1]).toContain("4 cards, 2 sounds, 20 s");
    expect(lines.slice(3, 8)).toEqual([
      "opening |    0.00 |    3.00 |       - |       - | no sound | - | what this video is, the mark, the levels",
      "  1 of 2 |    3.00 |    4.50 |    3.50 |    0.90 | a.1 | public/audio/opus/sfx/a.1.ogg | listen first 1 of 1",
      "  2 of 2 |    7.50 |    4.50 |    8.00 |    3.00 | b.1 | public/audio/opus/sfx/b.1.ogg | bought take: b.take1.remake.wav",
      "waiting |   12.00 |    8.00 |       - |       - | no sound | - | silent; names the rows with no kept file: c, d",
      "end |   20.00",
    ]);
    // A video with no held row has no such line.
    expect(cardsListOf({ ...record, held: undefined })).not.toContain("waiting");
  });
});

describe("the sampler of the seven cut pieces, by name (kit/addenda/013, section 3.6; M59, M61 to M63)", () => {
  it("is named Sound Sampler 11 - Remade Pieces and holds the seven named pieces, each once, in the order named", () => {
    const g = namedPlanOf(sounds, manifest);
    expect(nameOf(cfg, g)).toBe("VR Poker - Sound Sampler 11 - Remade Pieces - 1280x720");
    expect([g.nn, g.key, g.name, g.named]).toEqual([11, REMADE, REMADE_NAME, true]);
    expect(g.items.map((i: any) => i.id)).toEqual(["cigar.ash.1", "cigar.ash.2", "cigar.ash.3", "watch.button.1", "watch.button.2", "watch.button.3", "peanut.ashtray.1"]);
    expect(g.items.map((i: any) => i.n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    // The list is written once, and piece 2 of peanut.ashtray is not in it.
    // Only the ash's cards show the blind tool's words (kit/addenda/013, section 3.1; the lead, Dec 2, 2026, 3:19 PM MT).
    expect(REMADE_PIECES).toEqual([{ row: "cigar.ash", pieces: [1, 2, 3], blindWords: true }, { row: "watch.button", pieces: [1, 2, 3], blindWords: true }, { row: "peanut.ashtray", pieces: [1], blindWords: true }]);
    expect(g.names).toEqual(REMADE_PIECES.map((w: any) => ({ row: w.row, pieces: w.pieces })));
    // Each is the file that ships, and none is marked "listen first" here.
    for (const i of g.items) {
      expect(existsSync(join(repo, i.file))).toBe(true);
      expect(i.listenFirst).toBeNull();
    }
    expect(g.held).toEqual([]);
    // It is not one of the groups' samplers, and takes no number of theirs.
    expect(planOf(sounds, manifest).map((x: any) => x.nn)).not.toContain(11);
  });

  it("stops on a named piece that does not ship, and on a piece named twice", () => {
    expect(() => namedPlanOf(tinySounds, tinyManifest, [{ row: "chip.one", pieces: [1, 3] }])).toThrow(/chip\.one has no piece 3 in the list of what ships \(it has 2\)/);
    expect(() => namedPlanOf(tinySounds, tinyManifest, [{ row: "cards.lost", pieces: [1] }])).toThrow(/cards\.lost has no kept sound/);
    expect(() => namedPlanOf(tinySounds, tinyManifest, [{ row: "no.such", pieces: [1] }])).toThrow(/no\.such is not a row of sound\/sounds\.json/);
    expect(() => namedPlanOf(tinySounds, tinyManifest, [{ row: "chip.one", pieces: [2, 2] }])).toThrow(/names a piece twice/);
    // The order is the list's own, not the row's.
    const g = namedPlanOf(tinySounds, tinyManifest, [{ row: "cards.deal", pieces: [3, 1] }, { row: "chip.one", pieces: [2] }]);
    expect(g.items.map((i: any) => i.id)).toEqual(["cards.deal.3", "cards.deal.1", "chip.one.2"]);
  });

  it("every card's foot names the file the piece was made from, and the opening card says what the film is", () => {
    const withTakes = { ...tinyManifest, record: { sfx: [{ id: "chip.one.1", take_file: "chip.one.piece1.note.wav" }, { id: "chip.one.2", take_file: "chip.one.piece2.wav" }] } };
    const g = namedPlanOf(tinySounds, withTakes, [{ row: "chip.one", pieces: [1, 2] }]);
    const tl = timelineOf(g.items, 30);
    const cards = cardsOf(g, tl, "/tmp/x");
    const foot = (id: string) => cards.find((c: any) => c.title === id).footer;
    expect(foot("chip.one.1")).toMatch(/bought take: chip\.one\.piece1\.note\.wav$/);
    expect(foot("chip.one.2")).toMatch(/bought take: chip\.one\.piece2\.wav$/);
    const opening = JSON.stringify(cards[0]);
    expect(opening).toContain("2 sounds of the game, each played once: the pieces named (kit/addenda/012, M56).");
    expect(opening).toContain("at its foot the file it was made from");
    expect(opening).not.toContain("Why first");
    // On a group's own sampler a piece's own file is not named on the foot, as before.
    const cardsGroup = planOf(tinySounds, withTakes).find((x: any) => x.key === "cards");
    expect(takeShown(cardsGroup.items.find((i: any) => i.id === "chip.one.2"), cardsGroup)).toBe(false);
    expect(takeShown(g.items[1], g)).toBe(true);
    // A piece with no named file has no such words, and the check of the feet would fail on it.
    const bare = namedPlanOf(tinySounds, tinyManifest, [{ row: "chip.one", pieces: [1] }]);
    expect(takeShown(bare.items[0], bare)).toBe(false);
  });

  // MADE-UP RECORDS: a piece with a line, one without, a line too long. Nothing here is tonight's list.
  const LINE = "Cut from a longer take (chip.one.piece1.note.wav, 0.11 to 0.44 s of 1.00 s), after one high-pass filter over the whole take (second order, 300 Hz, Q 0.707). A made-up line of a test, 013.";
  const LINE_TWO = "Cut from a longer take (chip.one.piece2.note.remake.wav, 0.21 to 0.278 s of 0.48 s). A made-up line.";
  const LINE_DEAL = "Cut from a longer take (an old file). A made-up line.";
  const WORDS = "Someone shushing.";
  const entry = (id: string, cardLine: unknown, words: unknown = undefined, take = `${id}.note.wav`) => ({ id, take_file: take, ...(cardLine === undefined ? {} : { cardLine }), ...(words === undefined ? {} : { wordCut: { described: { words } } }) });
  const withRecord = (sfx: any[]) => ({ ...tinyManifest, record: { sfx } });
  const three = [{ row: "chip.one", pieces: [2, 1], blindWords: true }, { row: "cards.deal", pieces: [1] }];
  const whole = () => withRecord([entry("chip.one.1", LINE, WORDS), entry("chip.one.2", LINE_TWO, "No audio was provided."), entry("cards.deal.1", LINE_DEAL, "not shown: its row has no mark", "cards.deal.piece1.wav")]);
  const { width, height, fps } = cfg.formats.preview;
  const inTmp = <T,>(run: (dir: string) => T): T => {
    const dir = mkdtempSync(join(tmpdir(), "vrp-remade-"));
    try { return run(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
  };

  it("plays the pieces named, by name and in the list's order, each with the line of its record; no finder by the take's name", () => {
    const g = remadePlanOf(tinySounds, whole(), three);
    expect(nameOf(cfg, g)).toBe("VR Poker - Sound Sampler 11 - Remade Pieces - 1280x720");
    expect([g.named, g.remade, g.asked]).toEqual([true, true, undefined]);
    expect(g.items.map((i: any) => i.id)).toEqual(["chip.one.2", "chip.one.1", "cards.deal.1"]);
    expect(g.items.map((i: any) => i.cardLine)).toEqual([LINE_TWO, LINE, LINE_DEAL]);
    // The blind tool's words: only on the cards of a row marked for them, read from the record.
    expect(g.items.map((i: any) => i.blindWords)).toEqual(["No audio was provided.", WORDS, undefined]);
    // A named piece is played whatever its take's name is: cards.deal.1 is not from a take bought on a note.
    expect(onANote(g.items[2].takeFile)).toBe(false);
    // A piece whose take is bought on a note and that is not named is not played.
    const more = withRecord([...whole().record.sfx, entry("cards.deal.3", "a line", undefined, "cards.deal.piece3.note.wav")]);
    expect(remadePlanOf(tinySounds, more, three).items.map((i: any) => i.id)).toEqual(["chip.one.2", "chip.one.1", "cards.deal.1"]);
    // The card: the record's line is a block of its own, the buyer's words and no other; the tool's words under their head.
    const cards = cardsOf(g, timelineOf(g.items, fps), "/tmp/x");
    expect(cards[2].title).toBe("chip.one.1");
    expect(cards[2].blocks.map((b: any) => b.text)).toEqual(["one chip set down", LINE, `${BLIND_HEAD}${WORDS}`]);
    expect(cards[2].blocks[1].runOn).toBeUndefined();
    expect(cards[3].blocks.map((b: any) => b.text)).toEqual(["a card dealt", LINE_DEAL]);
    expect(BLIND_HEAD).toBe("A tool's words on this cut, not a hearing: ");
    // The opening card says what the film is, and nothing of a take bought again.
    const opening = JSON.stringify(cards[0]);
    expect(opening).toContain("3 sounds of the game, each played once: the cut pieces of M61 to M63, by name (kit/addenda/013, section 3.6).");
    expect(opening).toContain("the line of its record, and at its foot the file it was made from");
    expect(opening).not.toMatch(/bought again|not played|M56/);
  });

  it("a piece with no line stops the tool: it names the piece, writes no line of its own and makes nothing", () => {
    const without = (id: string, line: unknown) => withRecord(whole().record.sfx.map((x: any) => (x.id === id ? entry(id, line, WORDS) : x)));
    for (const line of [undefined, "", "   ", 7, null]) expect(() => remadePlanOf(tinySounds, without("chip.one.1", line), three), String(line)).toThrow(/^chip\.one\.1: no line for the card \(`cardLine`\) in its entry of record\.sfx .* nothing was made\.$/);
    // Every piece without one is named, in the order played.
    const two = withRecord([entry("chip.one.1", undefined, WORDS), entry("chip.one.2", LINE_TWO, WORDS)]);
    expect(() => remadePlanOf(tinySounds, two, three)).toThrow(/^chip\.one\.1, cards\.deal\.1: no line for the card \(`cardLine`\) in their entries/);
    // No record at all: the same.
    expect(() => remadePlanOf(tinySounds, tinyManifest, three)).toThrow(/^chip\.one\.2, chip\.one\.1, cards\.deal\.1: no line for the card/);
    // A row marked for the blind tool's words: a piece without them stops the tool the same way; an unmarked row needs none.
    const noWords = withRecord([entry("chip.one.1", LINE), entry("chip.one.2", LINE_TWO, " "), entry("cards.deal.1", LINE_DEAL)]);
    expect(() => remadePlanOf(tinySounds, noWords, three)).toThrow(/^chip\.one\.2, chip\.one\.1: no words of the blind tool on the cut \(`wordCut\.described\.words`\).* nothing was made\.$/);
    expect(remadePlanOf(tinySounds, noWords, [{ row: "chip.one", pieces: [1] }, { row: "cards.deal", pieces: [1] }]).items.map((i: any) => i.blindWords)).toEqual([undefined, undefined]);
  });

  it("drawn by the real card drawer: a line that fits is on its card whole, character for character; a line too long stops the tool, which names the piece and how many characters fit", () => {
    inTmp((dir) => {
      const g = remadePlanOf(tinySounds, whole(), three);
      expect(remadeCardFaultsOf(g, { width, height, fps, dir })).toEqual([]);
      // The line as drawn is told back by the drawer and is the record's.
      const tl = timelineOf(g.items, fps);
      const drawn = drawCardsWhole({ width, height, dry: true, cards: cardsOf(g, tl, dir).slice(1) }, join(dir, "cards.json"));
      expect(drawn.cards.map((c: any) => c.told.map((t: any) => t.text))).toEqual([[LINE_TWO, `${BLIND_HEAD}No audio was provided.`], [LINE, `${BLIND_HEAD}${WORDS}`], [LINE_DEAL]]);
      expect(drawn.cards.every((c: any) => !c.shortened && c.parts.length === 1)).toBe(true);
      // A line too long: the tool does not shorten it in what it hands the drawer, and stops.
      const long = Array.from({ length: 260 }, (_, n) => `word${n}`).join(" ");
      const tooLong = remadePlanOf(tinySounds, withRecord(whole().record.sfx.map((x: any) => (x.id === "chip.one.1" ? entry(x.id, long, WORDS) : x))), three);
      expect(cardsOf(tooLong, timelineOf(tooLong.items, fps), dir)[2].blocks[1].text).toBe(long);
      const faults = remadeCardFaultsOf(tooLong, { width, height, fps, dir });
      expect(faults.map((f: any) => [f.id, f.what, f.characters])).toEqual([["chip.one.1", "line", long.length]]);
      expect(faults[0].fits).toBeGreaterThan(0);
      expect(faults[0].fits).toBeLessThan(long.length);
      expect(cardLineFaultWords(faults)).toMatch(new RegExp(`^chip\\.one\\.1: the line of its record \\(${long.length} characters\\) does not stand whole on its card: ${faults[0].fits} characters of it fit`));
      // The blind tool's words too long: the same, named as the tool's words.
      const wordy = remadePlanOf(tinySounds, withRecord(whole().record.sfx.map((x: any) => (x.id === "chip.one.2" ? entry(x.id, LINE_TWO, long) : x))), three);
      expect(remadeCardFaultsOf(wordy, { width, height, fps, dir }).map((f: any) => [f.id, f.what])).toContainEqual(["chip.one.2", "tool's words"]);
    });
  });

  it("the checks: every piece is one of the seven by name, every card shows its line whole, and the line is the record's character for character", () => {
    inTmp((dir) => {
      const record = whole();
      const g = remadePlanOf(tinySounds, record, three);
      const tl = timelineOf(g.items, fps);
      const drawn = drawCardsWhole({ width, height, dry: true, cards: cardsOf(g, tl, dir).slice(1) }, join(dir, "cards.json")).cards;
      const all = { everyPieceOneOfTheSeven: true, everyCardLineWhole: true, everyCardLineTheRecords: true, everyToolsWordsTheRecords: true };
      expect(remadeChecksOf(tl.items, drawn, record, three)).toEqual(all);
      // A piece played that is not one of those named.
      expect(remadeChecksOf(tl.items, drawn, record, [three[0]])).toEqual({ ...all, everyPieceOneOfTheSeven: false });
      // Against tonight's seven none of these made-up pieces is one.
      expect(remadeChecksOf(tl.items, drawn, record).everyPieceOneOfTheSeven).toBe(false);
      // The record's line differs from the card's by one character.
      const moved = withRecord(record.record.sfx.map((x: any) => (x.id === "chip.one.1" ? { ...x, cardLine: LINE.replace("0.11", "0.12") } : x)));
      expect(remadeChecksOf(tl.items, drawn, moved, three)).toEqual({ ...all, everyCardLineTheRecords: false });
      // The record's words of the tool differ from the card's.
      const said = withRecord(record.record.sfx.map((x: any) => (x.id === "chip.one.2" ? entry(x.id, LINE_TWO, "A person speaking.") : x)));
      expect(remadeChecksOf(tl.items, drawn, said, three)).toEqual({ ...all, everyToolsWordsTheRecords: false });
      // A card that was shortened, a card on two pictures, a line drawn with a word missing: not whole.
      const withCard = (i: number, change: (c: any) => any) => drawn.map((c: any, k: number) => (k === i ? change({ ...c, told: c.told.map((t: any) => ({ ...t })) }) : c));
      expect(remadeChecksOf(tl.items, withCard(1, (c) => ({ ...c, shortened: true })), record, three).everyCardLineWhole).toBe(false);
      expect(remadeChecksOf(tl.items, withCard(1, (c) => ({ ...c, parts: [...c.parts, "next.png"] })), record, three).everyCardLineWhole).toBe(false);
      const cut = withCard(1, (c) => { c.told[0].text = `${LINE.slice(0, 40)} ... (the rest is in the record)`; return c; });
      expect(remadeChecksOf(tl.items, cut, record, three)).toEqual({ ...all, everyCardLineWhole: false, everyCardLineTheRecords: false });
      expect(cardLineFaultsOf(tl.items, cut).map((f: any) => [f.id, f.fits])).toEqual([["chip.one.1", 40]]);
      // With no row marked for the tool's words there is no such check.
      const plain = [{ row: "chip.one", pieces: [2, 1] }, { row: "cards.deal", pieces: [1] }];
      const gp = remadePlanOf(tinySounds, record, plain);
      const tp = timelineOf(gp.items, fps);
      const dp = drawCardsWhole({ width, height, dry: true, cards: cardsOf(gp, tp, dir).slice(1) }, join(dir, "plain.json")).cards;
      expect(remadeChecksOf(tp.items, dp, record, plain)).toEqual({ everyPieceOneOfTheSeven: true, everyCardLineWhole: true, everyCardLineTheRecords: true });
    });
  });

  it("the seven of tonight's rows, with made-up lines as long as a card is asked to hold: every card holds its line whole; with no line the tool stops and names all seven", () => {
    // The lines are made up here, so this holds whatever the list of what ships says tonight.
    const ids = REMADE_PIECES.flatMap((w: any) => w.pieces.map((n: number) => `${w.row}.${n}`));
    const line = (id: string) => `Cut from a longer take (${id.replace(/\.(\d)$/, ".piece$1")}.note.remake.wav, 0.230 to 0.610 s of 1.00 s), after one high-pass filter over the whole take (second order, 300 Hz, Q 0.707). kit/addenda/013, section 3.1 (M61). Made up.`;
    const words = "I cannot hear any audio. Please provide or attach the recording so I can tell you what is heard.";
    const others = manifest.record.sfx.filter((x: any) => !ids.includes(x.id));
    const madeUp = (withLine: boolean) => ({ ...manifest, record: { ...manifest.record, sfx: [...others, ...ids.map((id: string) => ({ id, take_file: `${id}.note.wav`, ...(withLine ? { cardLine: line(id) } : {}), wordCut: { described: { words } } }))] } });
    expect(() => remadePlanOf(sounds, madeUp(false))).toThrow(new RegExp(`^${ids.join(", ").replace(/\./g, "\\.")}: no line for the card`));
    const g = remadePlanOf(sounds, madeUp(true));
    expect(g.items.map((i: any) => i.id)).toEqual(ids);
    expect(g.items.map((i: any) => typeof i.blindWords)).toEqual(["string", "string", "string", "string", "string", "string", "string"]);
    // M76: of the seven, the one id held in the tool's list shows the manager's sentence, not the answer.
    expect(g.items.filter((i: any) => i.noDescription).map((i: any) => i.id)).toEqual(["watch.button.2"]);
    expect(Math.min(...g.items.map((i: any) => i.cardLine.length))).toBeGreaterThanOrEqual(200);
    inTmp((dir) => {
      expect(remadeCardFaultsOf(g, { width, height, fps, dir })).toEqual([]);
      const tl = timelineOf(g.items, fps);
      const drawn = drawCardsWhole({ width, height, dry: true, cards: cardsOf(g, tl, dir).slice(1) }, join(dir, "cards.json")).cards;
      expect(remadeChecksOf(tl.items, drawn, madeUp(true))).toEqual({ everyPieceOneOfTheSeven: true, everyCardLineWhole: true, everyCardLineTheRecords: true, everyToolsWordsTheRecords: true });
      expect(drawn.map((c: any) => c.told[1].text)).toEqual(ids.map((id: string) => (id === "watch.button.2" ? NO_DESCRIPTION_WORDS : `${BLIND_HEAD}${words}`)));
    });
  });

  it("M76: an answer of the blind tool that describes no sound is not printed; the card says so in the manager's words, and which answers those are is the record's mark or the tool's list, never read off the words", () => {
    // The manager's sentence, word for word (his call M76, Dec 2, 2026, 3:38 PM MT, through the lead's mail of 3:43 PM MT).
    expect(NO_DESCRIPTION_WORDS).toBe("The listening tool gave no description of this piece.");
    // Until the buyer's field is on its branch: one list beside the cards' code. Today watch.button.2 alone.
    expect(NO_DESCRIPTION).toEqual(["watch.button.2"]);
    expect(NO_DESCRIPTION_FIELD).toBe("describesNoSound");
    const described = (words: string, mark?: boolean) => ({ wordCut: { described: { words, ...(mark === undefined ? {} : { describesNoSound: mark }) } } });
    // The list, where the record has no mark. The words are never read: "Silence." on another id prints as the tool's words.
    expect(describesNoSound("watch.button.2", described("Silence."))).toBe(true);
    expect(describesNoSound("watch.button.2", described("A person speaking."))).toBe(true);
    expect(describesNoSound("watch.button.1", described("Silence."))).toBe(false);
    expect(describesNoSound("cigar.ash.1", described("No audio was provided."))).toBe(false);
    // The record's mark wins over the list, both ways.
    expect(describesNoSound("watch.button.2", described("A small click.", false))).toBe(false);
    expect(describesNoSound("cigar.ash.1", described("No audio was provided.", true))).toBe(true);
    // On the card: his sentence alone, no head and no answer; the answer stays on the piece for the record.
    const held = ["chip.one.2"];
    const g = remadePlanOf(tinySounds, whole(), three, { noDescription: held });
    expect(g.items.map((i: any) => [i.id, i.blindWords, i.noDescription])).toEqual([["chip.one.2", "No audio was provided.", true], ["chip.one.1", WORDS, undefined], ["cards.deal.1", undefined, undefined]]);
    expect(g.items.map((i: any) => (typeof i.blindWords === "string" ? toolsWordsOf(i) : null))).toEqual([NO_DESCRIPTION_WORDS, `${BLIND_HEAD}${WORDS}`, null]);
    inTmp((dir) => {
      const tl = timelineOf(g.items, fps);
      const cards = cardsOf(g, tl, dir);
      expect(cards[1].blocks.map((b: any) => b.text)).toEqual(["one chip set down", LINE_TWO, NO_DESCRIPTION_WORDS]);
      expect(JSON.stringify(cards[1])).not.toContain("No audio was provided.");
      const drawn = drawCardsWhole({ width, height, dry: true, cards: cards.slice(1) }, join(dir, "cards.json")).cards;
      expect(drawn.map((c: any) => c.told.map((t: any) => t.text))).toEqual([[LINE_TWO, NO_DESCRIPTION_WORDS], [LINE, `${BLIND_HEAD}${WORDS}`], [LINE_DEAL]]);
      expect(cardLineFaultsOf(tl.items, drawn)).toEqual([]);
      // The check holds the card to the record and the mark: the answer printed where it describes no sound is false.
      expect(remadeChecksOf(tl.items, drawn, whole(), three, held).everyToolsWordsTheRecords).toBe(true);
      expect(remadeChecksOf(tl.items, drawn, whole(), three, []).everyToolsWordsTheRecords).toBe(false);
      const marked = withRecord(whole().record.sfx.map((x: any) => (x.id === "chip.one.2" ? { ...x, wordCut: { described: { ...x.wordCut.described, describesNoSound: true } } } : x)));
      expect(remadeChecksOf(tl.items, drawn, marked, three, []).everyToolsWordsTheRecords).toBe(true);
      expect(remadePlanOf(tinySounds, marked, three, { noDescription: [] }).items[0].noDescription).toBe(true);
    });
  });

  it("knows a take bought on a note by its name, and nothing else as one", () => {
    expect(onANote("cigar.ash.piece1.note.wav")).toBe(true);
    expect(onANote("cigar.ash.piece1.note.remake.wav")).toBe(true);
    expect(onANote("cigar.ash.piece1.wav")).toBe(false);
    expect(onANote("camera.shot.take1.remake.wav")).toBe(false);
    expect(onANote("note.wav.ogg")).toBe(false);
    expect(onANote(undefined)).toBe(false);
  });
});
