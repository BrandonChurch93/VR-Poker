// The checks of the preview of one whole hand (tools/previewcheck.mjs), in the kit's words:
// "frames equal length times rate; H.264 with AAC; plays on a phone; captions on; the mixed sound of its take"
// (kit/09-QA-GAUNTLET.md), "one whole hand with banter and several gags" (kit/08-BUILD-ORDER.md, Phase 7).
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { previewLines, clipRecordOf, lastLine, NAMES, PASS, FAIL, NONE } from "../tools/lib/previewcheck-plan.mjs";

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
  it("fails the wrong tier, size or length", () => {
    expect(named(previewLines({ file: file(), record: clip({ tier: "rough" }), take: take(), cfg }), "made at").words).toMatch(/the tier is rough/);
    expect(named(previewLines({ file: file({ video: { ...file().video, width: 1920, height: 1080 } }), record: clip(), take: take(), cfg }), "made at").words).toMatch(/1920x1080, not 1280x720/);
    expect(named(previewLines({ file: file({ video: { ...file().video, frames: 3420 } }), record: clip({ frames: 3420, seconds: 114 }), take: take(), cfg }), "made at").words).toMatch(/114 s long/);
  });
});
