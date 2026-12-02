// The mixer follows the page (the manager's call M40; the lead's ruling B101).
// (a) A row with no place: the two ways it is played, and who asks for which.
// (b) A placed row: the one gain that brings a tone straight ahead to the page's figure, and the trim of each
//     fixed place that stood more than 1.0 dB from the page after it.
// The page's numbers are STATED (measured by the owner of src/sound/ on the real live player); the mixer's are
// measured here. Nobody in the build can hear: these are levels of one tone, read by a script.
// Nothing here sleeps, reads the time or asks the network.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { RATE, OWN, NO_PLACE, placeOf, placedDbOf, renderMix } from "../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper command
import { mixTake, mixerRoomOf, LIVE_ROOM, SOUND_TUNING, bedIdsOf, classOf, gainDbOf, isTape, speakerBand, tapeAboveRadioDbOf } from "../tools/mix.mjs";
// @ts-expect-error plain JavaScript helper command
import { PAGE, BOUNDS, mixerAt, tableOf, toneOf } from "../tools/places.mjs";
import { TUNING as PLAYER_TUNING } from "../src/sound/tuning";
import { liveLevelOf } from "../src/sound/player";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const tickHz: number = cfg.clock.tickHz;
const REF = PLAYER_TUNING.pannerRefDistanceM;
const energy = (x: ArrayLike<number>, from = 0, to = x.length) => {
  let e = 0;
  for (let i = from; i < to; i++) e += x[i] * x[i];
  return e;
};
const db = (ratio: number) => 10 * Math.log10(ratio);
type Row = { n: number; place: string; at: number[]; page: { both: number }; mixer: { left: number; right: number; both: number }; pageLessMixerDb: number; placedDb: number };
type Trim = { place: string; at: number[]; db: number };

describe("a row with no place (M40 (a), B101)", () => {
  // One tone, 1 s, as the only row, dry, 0 dB from the level rule; the one program gain taken out.
  const tone = toneOf();
  const from = Math.round(0.25 * RATE);
  const to = Math.round(0.75 * RATE);
  const own = energy(tone, from, to);
  const play = (extra: Record<string, unknown>) => {
    const m = renderMix({ events: [{ tick: 0, id: "tone", kind: "sound" }], ticks: tickHz, tickHz, mix: cfg.mix, load: () => tone, reverb: false, gainOf: () => 0, ...extra });
    const g2 = m.programGain * m.programGain;
    return { left: db(energy(m.left, from, to) / g2 / own), right: db(energy(m.right, from, to) / g2 / own), both: db((energy(m.left, from, to) + energy(m.right, from, to)) / g2 / own), stats: m.stats };
  };
  it("is played in the middle at 0.7071 a side when the caller says nothing: the two ears together hold the file's own level", () => {
    // B101: a sampler and a dry file of test talking take the place away themselves; each file keeps the kit's level.
    expect(placeOf(null, [0, 0, 0])).toMatchObject({ left: Math.SQRT1_2, right: Math.SQRT1_2, distanceM: null, fall: 1 });
    const m = play({});
    expect(m.left).toBeCloseTo(-3.01, 2);
    expect(m.right).toBeCloseTo(-3.01, 2);
    expect(m.both).toBeCloseTo(0, 2);
    expect(m.stats.place.noPlace).toMatchObject({ how: "middle", rows: 1 });
    expect(m.stats.place.noPlace.foldUnderThePage).toBeUndefined();
  });
  it('is played at 1 a side when the caller says "page": what the page gives a sound with no place, 0.00 in each ear and +3.01 in the two together', () => {
    // The page's own figures for a sound with no place (STATED, B90): 0.00 | 0.00 | +3.01.
    expect(placeOf(null, [0, 0, 0], null, "page")).toMatchObject({ left: 1, right: 1, distanceM: null, fall: 1 });
    const m = play({ noPlace: "page" });
    expect(m.left).toBeCloseTo(0, 2);
    expect(m.right).toBeCloseTo(0, 2);
    expect(m.both).toBeCloseTo(3.01, 2);
    expect(m.stats.place.noPlace).toMatchObject({ how: "page", rows: 1 });
    // The record says what the fold costs against the page's two channels, with the number.
    expect(m.stats.place.noPlace.foldUnderThePage.db).toBe(NO_PLACE.foldUnderThePage.db);
    expect(NO_PLACE.foldUnderThePage.db).toBeLessThan(0);
    expect(NO_PLACE.foldUnderThePage.db).toBeGreaterThan(-0.5);
    expect(NO_PLACE.foldUnderThePage.words).toContain("MEASURED");
  });
  it("refuses any third way", () => {
    expect(() => placeOf(null, [0, 0, 0], null, "left")).toThrow(/"middle" or "page"/);
    expect(() => play({ noPlace: "left" })).toThrow(/"middle" or "page"/);
  });
  it('only the take is played as the page plays it: mixTake hands "page"', () => {
    const take = { format: "vr-poker-take", clock: { tickHz }, ticks: tickHz, events: [] };
    const m = mixTake(take, cfg, { reverb: false });
    expect(m.stats.place.noPlace.how).toBe("page");
    expect(m.stats.place.noPlace.rows).toBe(0);
  });
  it.skipIf(!LIVE_ROOM)("leaves the room's tail of a click with no place where it was: mix.roomTailBelowDryDb under the click's own samples, either way", () => {
    const middle = mixerRoomOf({ mix: cfg.mix, listener: PAGE.head });
    const page = mixerRoomOf({ mix: cfg.mix, listener: PAGE.head, noPlace: "page" });
    // The room is fed before the place, so the tail is the same; only the dry click at the ears rises, by 3.01 dB.
    for (const r of [middle, page]) expect(Math.abs(r.tailOverDryDb + cfg.mix.roomTailBelowDryDb)).toBeLessThanOrEqual(0.02);
    expect(page.tailDb).toEqual(middle.tailDb);
    expect(page.dryDb.left - middle.dryDb.left).toBeCloseTo(3.01, 2);
    expect(page.dryDb.right - middle.dryDb.right).toBeCloseTo(3.01, 2);
  });
});

describe("a placed row (M40 (b))", () => {
  it("gets one gain, the same in both ears, and a trim only at a fixed place that has one", () => {
    expect(placedDbOf(null)).toBe(0);
    expect(placedDbOf([3, 1, -4])).toBe(OWN.placedDb);
    for (const t of OWN.placeTrims as Trim[]) {
      expect(placedDbOf(t.at)).toBeCloseTo(OWN.placedDb + t.db, 9);
      // A trim holds at its place only: a step beyond its reach, and the row has the one gain alone.
      expect(placedDbOf([t.at[0] + OWN.placeReachM / 2, t.at[1], t.at[2]])).toBeCloseTo(OWN.placedDb + t.db, 9);
      expect(placedDbOf([t.at[0] + OWN.placeReachM * 2, t.at[1], t.at[2]])).toBe(OWN.placedDb);
    }
  });
  it("brings a tone straight ahead, at Sal's mouth, to the page's figure for the two ears together, within 0.05 dB", () => {
    const sal = PAGE.places[0];
    expect(sal.place).toBe("Sal's mouth");
    const bare = mixerAt(sal, { cfg, placedDb: () => 0 });
    // Equal power straight ahead: 3.01 dB under the tone in each ear, the tone's own level in the two together.
    expect(bare.left).toBeCloseTo(-3.01, 2);
    expect(bare.both).toBeCloseTo(0, 2);
    const m = mixerAt(sal, { cfg });
    expect(m.placedDb).toBe(OWN.placedDb);
    expect(Math.abs(sal.page.both - m.both)).toBeLessThanOrEqual(0.05);
    // Left and right alike: the split between the ears is as it was.
    expect(m.left - bare.left).toBeCloseTo(OWN.placedDb, 6);
    expect(m.right - bare.right).toBeCloseTo(OWN.placedDb, 6);
  });
  it("keeps the split between the ears equal power at every place: the gain moves both ears by the same amount", () => {
    for (const p of PAGE.places) {
      const bare = mixerAt(p, { cfg, placedDb: () => 0 });
      const m = mixerAt(p, { cfg });
      expect(m.left - bare.left, p.place).toBeCloseTo(m.placedDb, 6);
      expect(m.right - bare.right, p.place).toBeCloseTo(m.placedDb, 6);
      const flat = Math.hypot(p.at[0] - PAGE.head[0], p.at[2] - PAGE.head[2]);
      const where = placeOf(p.at, PAGE.head, REF);
      expect(where.left ** 2 + where.right ** 2, p.place).toBeCloseTo(1, 9);
      expect(where.right > where.left, p.place).toBe(flat > 1e-9 && p.at[0] > PAGE.head[0]);
    }
  });
  it("reads each of the nine places within M40 (b)'s bounds of the page: 0.5 dB where it has a trim, 1.0 dB where it has none", () => {
    const rows = tableOf({ cfg }) as Row[];
    expect(rows.map((r) => r.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const trimmed = (r: Row) => (OWN.placeTrims as Trim[]).some((t) => Math.hypot(r.at[0] - t.at[0], r.at[1] - t.at[1], r.at[2] - t.at[2]) <= OWN.placeReachM);
    console.log(`The nine places, both ears together, MEASURED (the page's figures are STATED): ${rows.map((r) => `${r.n} ${r.place}: page ${r.page.both.toFixed(2)}, mixer ${r.mixer.both.toFixed(2)}, page less mixer ${r.pageLessMixerDb.toFixed(2)} dB${trimmed(r) ? " (trimmed)" : ""}`).join("; ")}.`);
    for (const r of rows) expect(Math.abs(r.pageLessMixerDb), `${r.place}: the page less the mixer`).toBeLessThanOrEqual(trimmed(r) ? BOUNDS.withATrimDb : BOUNDS.trimBeyondDb);
  });
  it("has a trim only where the place stood more than 1.0 dB from the page with the one gain alone, and each trim is at a place of the page's column", () => {
    const alone = tableOf({ cfg, placedDb: (at: number[] | null) => (at ? OWN.placedDb : 0) }) as Row[];
    const trims = OWN.placeTrims as Trim[];
    for (const t of trims) expect(alone.some((r) => Math.hypot(r.at[0] - t.at[0], r.at[1] - t.at[1], r.at[2] - t.at[2]) <= OWN.placeReachM), t.place).toBe(true);
    for (const r of alone) {
      const has = trims.some((t) => Math.hypot(r.at[0] - t.at[0], r.at[1] - t.at[1], r.at[2] - t.at[2]) <= OWN.placeReachM);
      expect(has, `${r.place}: ${r.pageLessMixerDb.toFixed(2)} dB with the one gain alone`).toBe(Math.abs(r.pageLessMixerDb) > BOUNDS.trimBeyondDb);
    }
  });
  it("lays the gain on after the room is fed: the room's tail of a placed click does not move with it", () => {
    if (!LIVE_ROOM) return;
    const at = PAGE.places[5].at; // the fan: a place with a trim
    const here = mixerRoomOf({ mix: cfg.mix, at, listener: PAGE.head });
    const none = mixerRoomOf({ mix: cfg.mix, listener: PAGE.head });
    expect(here.tailDb).toEqual(none.tailDb);
    expect(Math.abs(here.tailOverDryDb + cfg.mix.roomTailBelowDryDb)).toBeLessThanOrEqual(0.02);
  });
  it("writes the gain in the record: the one number, the trims, and each placed row's own gain", () => {
    const tone = toneOf();
    const fan = (OWN.placeTrims as Trim[]).find((t) => t.place === "the fan")!;
    const m = renderMix({ events: [{ tick: 0, id: "a", at: [0, 1.2, -1] }, { tick: 0, id: "b", at: fan.at }, { tick: 0, id: "c" }], ticks: tickHz, tickHz, mix: cfg.mix, load: () => tone, reverb: false, gainOf: () => 0, referenceDistanceM: REF });
    expect(m.stats.place.placed.placedDb).toBe(OWN.placedDb);
    expect(m.stats.place.placed.trims).toEqual((OWN.placeTrims as Trim[]).map((t) => ({ place: t.place, db: t.db })));
    const by = Object.fromEntries(m.played.map((p: { id: string; placedDb?: number }) => [p.id, p.placedDb]));
    expect(by.a).toBe(OWN.placedDb);
    expect(by.b).toBeCloseTo(OWN.placedDb + fan.db, 2);
    expect(by.c).toBeUndefined();
  });
});

describe("the tape over the radio (B107: the mixer follows the page)", () => {
  const tapeRow = { tick: 0, id: "tape.donnie", kind: "music", at: [-0.99, 0.98, -0.89], source: "thing:boombox" };
  const song = { tick: 0, id: "radio.niles_blues", kind: "music", at: [-0.99, 0.98, -0.89], source: "radio" };
  // One piece for both rows, with its loudness listed before and after a band, so that only the rule differs.
  const piece = { lufs: -22, lufsAfterBand: -22, peakDb: -3, listed: true, measure: "integrated, gated (BS.1770)" };
  const live = (row: { id: string; kind: string; source: string }) => liveLevelOf(row as Parameters<typeof liveLevelOf>[0], piece, cfg.mix);
  it("reads the number from the page's own table and names a tape by the page's own rule", () => {
    expect(SOUND_TUNING.tapeAboveRadioDb).toBe(PLAYER_TUNING.tapeAboveRadioDb);
    expect(PLAYER_TUNING.tapeAboveRadioDb).toBeGreaterThan(0);
    expect(isTape({ id: "tape.donnie", source: null })).toBe(true);
    expect(isTape({ id: "radio.niles_blues", source: "thing:boombox" })).toBe(true);
    expect(isTape({ id: "radio.niles_blues", source: "radio" })).toBe(false);
    expect(isTape({ id: "radio.niles_blues", source: null })).toBe(false);
    expect(tapeAboveRadioDbOf(tapeRow, "radio")).toBe(PLAYER_TUNING.tapeAboveRadioDb);
    expect(tapeAboveRadioDbOf(song, "radio")).toBe(0);
    // tape.hiss is a plain sound on the page (B60): it gets nothing, though its name says tape.
    expect(tapeAboveRadioDbOf({ id: "tape.hiss", source: null }, "sound")).toBe(0);
    // What the page itself gives the two rows: the tape stands the page's number over the song. If the page's
    // rule moves, this line fails and the mixer's must move with it.
    expect(live(tapeRow).gainDb - live(song).gainDb).toBeCloseTo(tapeAboveRadioDbOf(tapeRow, classOf(tapeRow, bedIdsOf())), 9);
  });
  it("plays the tape that much over the radio's level in the mix, and says so in the record; a song and a mix that is not told get nothing", () => {
    const tone = toneOf();
    const base = { ticks: tickHz, tickHz, mix: cfg.mix, load: () => tone, listener: () => PAGE.head, reverb: false, listed: () => piece, gainOf: gainDbOf, classOfRow: classOf, speakerBand, referenceDistanceM: REF };
    const levelOf = (row: { id: string }, extra: Record<string, unknown>) => renderMix({ ...base, events: [row], ...extra }).stats.levels[`music|${row.id}|0`];
    const tapeTold = levelOf(tapeRow, { aboveDb: tapeAboveRadioDbOf });
    const tapeNotTold = levelOf(tapeRow, {});
    const songTold = levelOf(song, { aboveDb: tapeAboveRadioDbOf });
    expect(tapeTold.gainDb - tapeNotTold.gainDb).toBeCloseTo(PLAYER_TUNING.tapeAboveRadioDb, 2);
    expect(tapeTold.aboveItsClassDb).toBe(PLAYER_TUNING.tapeAboveRadioDb);
    expect(tapeNotTold.aboveItsClassDb).toBeUndefined();
    expect(songTold.aboveItsClassDb).toBeUndefined();
    // The same answers as the page's own rule gives the two rows.
    expect(tapeTold.gainDb).toBeCloseTo(live(tapeRow).gainDb, 2);
    expect(tapeTold.targetLufs).toBeCloseTo(live(tapeRow).targetLufs as number, 9);
    expect(songTold.gainDb).toBeCloseTo(live(song).gainDb, 2);
    // And in the samples: the tape's row alone, before the one gain, stands that much higher.
    const told = renderMix({ ...base, events: [tapeRow], aboveDb: tapeAboveRadioDbOf });
    const notTold = renderMix({ ...base, events: [tapeRow] });
    const from = Math.round(0.25 * RATE);
    const to = Math.round(0.75 * RATE);
    const both = (m: { left: Float32Array; right: Float32Array; programGain: number }) => (energy(m.left, from, to) + energy(m.right, from, to)) / (m.programGain * m.programGain);
    expect(db(both(told) / both(notTold))).toBeCloseTo(PLAYER_TUNING.tapeAboveRadioDb, 2);
  });
  it("is handed by mixTake, as the take is played as the page plays it, and not by a caller that says no (the radio sampler)", () => {
    const take = { format: "vr-poker-take", clock: { tickHz }, ticks: tickHz, events: [] };
    expect(mixTake(take, cfg, { reverb: false }).tape).toMatchObject({ overTheRadio: true, aboveRadioDb: PLAYER_TUNING.tapeAboveRadioDb });
    expect(mixTake(take, cfg, { reverb: false, tape: false }).tape).toMatchObject({ overTheRadio: false, aboveRadioDb: 0 });
    const sampler = readFileSync(join(repo, "tools", "radiosampler.mjs"), "utf8");
    expect(sampler).toContain("mixTake(log, cfg, { tape: false })");
  });
});
