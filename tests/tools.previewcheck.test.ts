// The checks of the preview of one whole hand (tools/previewcheck.mjs), in the kit's words:
// "frames equal length times rate; H.264 with AAC; plays on a phone; captions on; the mixed sound of its take"
// (kit/09-QA-GAUNTLET.md), "one whole hand with banter and several gags" (kit/08-BUILD-ORDER.md, Phase 7).
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { previewLines, clipRecordOf, gagsPlayedOf, lastLine, NAMES, PASS, FAIL, NONE } from "../tools/lib/previewcheck-plan.mjs";

const cfg = { formats: { preview: { width: 1280, height: 720, fps: 30 } } };
const file = (over: Record<string, unknown> = {}) => ({
  format: "mov,mp4,m4a,3gp,3g2,mj2",
  seconds: 126,
  video: { codec: "h264", profile: "High", level: 31, width: 1280, height: 720, pixFmt: "yuv420p", fps: 30, frames: 3780 },
  audio: { codec: "aac", profile: "LC", rate: 48000, channels: 2 },
  audioSeconds: 126.02,
  ...over,
});
const clip = (over: Record<string, unknown> = {}) => ({
  what: "clip",
  take: { preset: "hand.whole", seed: 1987, sha256: "0ddfa64a3d0c", ticks: 7560, tickHz: 60 },
  tier: "preview",
  captions: true,
  words: "shown whole",
  captionsRead: { pageFirst: true, pageLast: true, take: true, plates: { frames: 2000 } },
  from: 0,
  frames: 3780,
  fps: 30,
  seconds: 126,
  sound: { mixedFrom: "the source files", played: 255, skipped: [], stats: { seconds: 126, silent: false } },
  ...over,
});
const take = (over: Record<string, unknown> = {}) => ({ takeSha256: "0ddfa64a3d0c", faults: [], handEndedAt: 7242, tickHz: 60, lines: 41, gags: [{ name: "a" }, { name: "b" }, { name: "c" }], ...over });
const states = (lines: { state: string }[]) => lines.map((l) => l.state);
const named = (lines: { name: string; state: string; words: string }[], start: string) => lines.find((l) => l.name.startsWith(start))!;

describe("the preview of one whole hand, checked by the kit's words", () => {
  it("passes every line a tool can measure and never passes the phone", () => {
    const lines = previewLines({ file: file(), record: clip(), take: take(), cfg });
    expect(lines.map((l: { name: string }) => l.name)).toEqual([
      "frames equal length times rate",
      "H.264 with AAC",
      "plays on a phone",
      "captions on",
      "the mixed sound of its take",
      "one whole hand with banter and several gags",
      "made at the preview tier and at `formats.preview`; 2 to 4 minutes",
    ]);
    expect(lines.map((l: { name: string }) => l.name)).toEqual(NAMES);
    expect(states(lines)).toEqual([PASS, PASS, NONE, PASS, PASS, PASS, PASS]);
    expect(lastLine(lines)).toBe("Preview check: FAIL, 1 of 7 lines not passed: 0 FAIL, 1 NOT MEASURED.");
  });
  it("finds the clip's record inside a kept and fitted file's record", () => {
    const kept = { what: "keep", sourceRecord: { what: "fit", soundCopied: true, sourceRecord: clip() } };
    expect(clipRecordOf(kept).what).toBe("clip");
    expect(states(previewLines({ file: file(), record: kept, take: take(), cfg }))).toEqual([PASS, PASS, NONE, PASS, PASS, PASS, PASS]);
    const recoded = { what: "keep", sourceRecord: { what: "fit", soundCopied: false, sourceRecord: clip() } };
    expect(named(previewLines({ file: file(), record: recoded, take: take(), cfg }), "the mixed sound").state).toBe(FAIL);
    expect(clipRecordOf({ what: "keep" })).toBe(null);
  });
  it("fails a file with no record: nothing says what it is of", () => {
    const lines = previewLines({ file: file(), record: null, take: null, cfg });
    expect(states(lines)).toEqual([FAIL, PASS, NONE, FAIL, FAIL, FAIL, FAIL]);
  });
  it("fails frames that are not length times rate, or not the whole take", () => {
    const short = file({ video: { ...file().video, frames: 3779 } });
    expect(named(previewLines({ file: short, record: clip(), take: take(), cfg }), "frames").words).toMatch(/3779 frames, the clip drew 3780/);
    expect(named(previewLines({ file: file({ video: { ...file().video, frames: 60 } }), record: clip({ frames: 60, seconds: 2 }), take: take(), cfg }), "frames").words).toMatch(/not the whole take/);
  });
  it("fails what a phone's player cannot read, and the other codecs", () => {
    const hi = previewLines({ file: file({ video: { ...file().video, pixFmt: "yuv444p", profile: "High 4:4:4 Predictive" } }), record: clip(), take: take(), cfg });
    expect(named(hi, "plays on a phone").state).toBe(FAIL);
    const vp9 = previewLines({ file: file({ video: { ...file().video, codec: "vp9" }, audio: { codec: "opus", rate: 48000, channels: 2 } }), record: clip(), take: take(), cfg });
    expect(named(vp9, "H.264 with AAC").state).toBe(FAIL);
    expect(named(vp9, "plays on a phone").state).toBe(FAIL);
  });
  it("fails captions that are off, in the page, in the take or in the frames", () => {
    for (const captionsRead of [{ pageFirst: false, pageLast: true, take: true, plates: { frames: 9 } }, { pageFirst: true, pageLast: true, take: false, plates: { frames: 9 } }, { pageFirst: true, pageLast: true, take: true, plates: { frames: 0 } }])
      expect(named(previewLines({ file: file(), record: clip({ captionsRead }), take: take(), cfg }), "captions on").state).toBe(FAIL);
    expect(named(previewLines({ file: file(), record: clip({ captions: false, words: "not shown whole" }), take: take(), cfg }), "captions on").words).toMatch(/not shown whole/);
  });
  it("fails a sound that is not the whole mix of its take", () => {
    const sound = (over: Record<string, unknown>) => ({ ...clip().sound, ...over });
    expect(named(previewLines({ file: file({ audio: null }), record: clip(), take: take(), cfg }), "the mixed sound").state).toBe(FAIL);
    expect(named(previewLines({ file: file(), record: clip({ sound: sound({ skipped: ["x"] }) }), take: take(), cfg }), "the mixed sound").words).toMatch(/1 sounds of the take were skipped/);
    expect(named(previewLines({ file: file(), record: clip({ sound: sound({ stats: { seconds: 114, silent: false } }) }), take: take(), cfg }), "the mixed sound").words).toMatch(/the mix is 114 s, the take 126 s/);
    expect(named(previewLines({ file: file({ audioSeconds: 100 }), record: clip(), take: take(), cfg }), "the mixed sound").state).toBe(FAIL);
  });
  it("fails a hand with no gag, a take that is not the clip's, and a take with faults", () => {
    expect(named(previewLines({ file: file(), record: clip(), take: null, cfg }), "one whole hand").words).toMatch(/alone holds no gag/);
    expect(named(previewLines({ file: file(), record: clip(), take: take({ takeSha256: "other" }), cfg }), "one whole hand").state).toBe(FAIL);
    expect(named(previewLines({ file: file(), record: clip(), take: take({ faults: ["0 gags played whole; several is 3 or more"] }), cfg }), "one whole hand").words).toMatch(/0 gags/);
  });
  it("reads several as three or more, and wants the hand's end and a said line inside the take", () => {
    expect(named(previewLines({ file: file(), record: clip(), take: take({ gags: [{ name: "a" }, { name: "b" }] }), cfg }), "one whole hand").words).toMatch(/2 gags in the take/);
    expect(named(previewLines({ file: file(), record: clip(), take: take({ handEndedAt: 7600 }), cfg }), "one whole hand").words).toMatch(/does not end inside the take/);
    expect(named(previewLines({ file: file(), record: clip(), take: take({ lines: 0 }), cfg }), "one whole hand").words).toMatch(/no banter/);
    expect(named(previewLines({ file: file({ video: { ...file().video, fps: 60, frames: 7560 } }), record: clip({ fps: 60, frames: 7560 }), take: take(), cfg }), "made at").words).toMatch(/60 frames a second, not 30/);
  });
  // The record of tools/phase7take.mjs (real player hands): the shape of out/work/p7c/a/phase7.take.json.record.json.
  const hands = (over: Record<string, unknown> = {}) => ({
    takeSha256: "0ddfa64a3d0c", faults: [], handEndedAt: 7246, tickHz: 60, lines: 40,
    bought: ["extinguisher"],
    events: ["lighter.flick", "peanut.eat", "buy.card", "buy.extinguisher", "use.extinguisher.blast.sal"],
    gags: { lighter: { hand: "right", raised: true }, peanut: { hand: "right", bowl: "peanut_bowl", eatenTick: 593, raised: true }, item: null },
    item: { hand: "right", man: "sal", closings: [{ tick: 7700 }, { tick: 7800 }], thing: "bought.1" },
    ...over,
  });
  const whole = (t: unknown) => named(previewLines({ file: file(), record: clip(), take: t, cfg }), "one whole hand");
  it("reads the named gags of a take by real player hands, each by the event the shop raised", () => {
    expect(gagsPlayedOf(hands())).toEqual({ names: ["lighter.flick", "peanut.eat", "use.extinguisher.blast.sal"], faults: [] });
    expect(whole(hands()).state).toBe(PASS);
    expect(whole(hands()).words).toMatch(/3 gags played whole \(lighter\.flick, peanut\.eat, use\.extinguisher\.blast\.sal\); 40 lines said/);
    // The list of tools/wholehand.mjs reads as before, and a buy alone is no gag.
    expect(gagsPlayedOf(take())).toEqual({ names: ["a", "b", "c"], faults: [] });
    expect(gagsPlayedOf(hands({ events: ["lighter.flick", "peanut.eat", "buy.card", "buy.extinguisher"] })).names).toEqual(["lighter.flick", "peanut.eat"]);
  });
  it("still fails gags that are absent, not raised or not tried", () => {
    expect(whole(take({ gags: undefined })).words).toMatch(/holds no gags/);
    expect(whole(take({ gags: [] })).words).toMatch(/0 gags in the take/);
    expect(whole(hands({ gags: { lighter: null, peanut: null, item: null }, item: null, events: [], bought: [] })).words).toMatch(/0 gags in the take/);
    // The blast did not land: two gags are not several.
    expect(whole(hands({ events: ["lighter.flick", "peanut.eat", "buy.card", "buy.extinguisher"] })).words).toMatch(/2 gags in the take/);
    // The peanut was not eaten.
    const uneaten = hands({ events: ["lighter.flick", "buy.card", "buy.extinguisher", "use.extinguisher.blast.sal"], gags: { lighter: { raised: true }, peanut: { raised: false }, item: null } });
    expect(whole(uneaten).state).toBe(FAIL);
    expect(whole(uneaten).words).toMatch(/2 gags in the take/);
    // A take's own faults fail the line whatever its gags say.
    expect(whole(hands({ faults: ["required real-hand gag peanut.eat was not raised organically"] })).words).toMatch(/not raised organically/);
  });
  it("fails bad data in either shape rather than count it", () => {
    expect(whole(take({ gags: "lighter, peanut, extinguisher" })).state).toBe(FAIL);
    expect(whole(take({ gags: 3 })).state).toBe(FAIL);
    expect(whole(take({ gags: [{ name: "a" }, { name: "b" }, {}] })).words).toMatch(/gag row 2 of the take's record has no name/);
    expect(whole(take({ gags: [{ name: "a" }, { name: "b" }, null] })).state).toBe(FAIL);
    expect(whole(take({ gags: [{ name: "a" }, { name: "a" }, { name: "a" }] })).words).toMatch(/named twice/);
    expect(whole(take({ gags: [{ name: "a" }, { name: "b" }, { name: "c" }], events: ["a", "b"] })).words).toMatch(/gag c: its event was not raised/);
    expect(whole(take({ events: "a,b,c" })).words).toMatch(/not a list of names/);
    // The hands' shape: a row that says raised without its event, a row with no word of it, no events at all.
    expect(whole(hands({ events: ["peanut.eat", "buy.extinguisher", "use.extinguisher.blast.sal"] })).words).toMatch(/"lighter" says raised true, and lighter\.flick is not among the events/);
    expect(whole(hands({ gags: { lighter: { raised: false }, peanut: { raised: true }, item: null } })).words).toMatch(/"lighter" says raised false, and lighter\.flick is among the events/);
    expect(whole(hands({ gags: { lighter: { hand: "right" }, peanut: { raised: true }, item: null } })).words).toMatch(/"lighter" does not say whether its event was raised/);
    expect(whole(hands({ gags: { lighter: true, peanut: { raised: true }, item: null } })).state).toBe(FAIL);
    expect(whole(hands({ events: undefined })).words).toMatch(/no list of the events the shop raised/);
    expect(whole(hands({ gags: { lighter: { raised: true }, peanut: { raised: true }, darts: { raised: true } } })).words).toMatch(/"darts" is not one this check reads/);
    // The bought thing: used with no closing of the hand, with no list of what was bought, with work that is not work.
    expect(whole(hands({ item: { closings: [] } })).words).toMatch(/holds no closing/);
    expect(whole(hands({ bought: undefined })).words).toMatch(/no list of what was bought/);
    expect(whole(hands({ item: "extinguisher" })).words).toMatch(/no list of closings/);
    // A use of a thing that was not bought is not counted.
    expect(whole(hands({ bought: ["darts"] })).words).toMatch(/2 gags in the take/);
  });
  it("fails the wrong tier, size or length", () => {
    expect(named(previewLines({ file: file(), record: clip({ tier: "rough" }), take: take(), cfg }), "made at").words).toMatch(/the tier is rough/);
    expect(named(previewLines({ file: file({ video: { ...file().video, width: 1920, height: 1080 } }), record: clip(), take: take(), cfg }), "made at").words).toMatch(/1920x1080, not 1280x720/);
    expect(named(previewLines({ file: file({ video: { ...file().video, frames: 3420 } }), record: clip({ frames: 3420, seconds: 114 }), take: take(), cfg }), "made at").words).toMatch(/114 s long/);
  });
});
