// The clip's record and the jaw of the drawn mesh (the lead's B1856 (4), Dec 6, 2026).
// MEASURED before this: the sound's numbers of the mouth against the sound (D2.10, C6.21, F1.33: the jaw at rest
// while the file sounds for 0.12 s, 1.05 s and 2.77 s) were read from the mouths' files under public/faces, not
// from the heads in the picture. The recorder now writes each frame's drawn jaw (window.vrPoker.info().mouths)
// into the record, and says NOT MEASURED when the page gives none.
import { describe, expect, it } from "vitest";
// @ts-expect-error tools/clip.mjs is plain ESM without a .d.ts file
import { mouthsRecordOf, mouthsRowOf } from "../tools/clip.mjs";

describe("the drawn jaw of each frame in the clip's record (mouths)", () => {
  it("a frame's row holds each seen head's jawOpen by man, to four places", () => {
    expect(mouthsRowOf(81, [{ man: "Sal", jawOpen: 0.247058823 }, { man: "Vince", jawOpen: 0 }])).toEqual({ frame: 81, jaw: { Sal: 0.2471, Vince: 0 } });
  });
  it("a page that gives no info().mouths gives no row: null, never an empty row", () => {
    expect(mouthsRowOf(3, undefined)).toBeNull();
    expect(mouthsRowOf(3, null)).toBeNull();
    expect(mouthsRowOf(3, [])).toEqual({ frame: 3, jaw: {} });
  });
  it("the record lists every man's jaw frame by frame over all chunks, in frame order", () => {
    const done = [
      { index: 1, mouths: [{ frame: 2, jaw: { Sal: 0.3, Donnie: 0 } }, { frame: 3, jaw: { Sal: 0.1, Donnie: 0 } }] },
      { index: 0, mouths: [{ frame: 0, jaw: { Sal: 0, Donnie: 0 } }, { frame: 1, jaw: { Sal: 0.2, Donnie: 0.05 } }] },
    ];
    const r = mouthsRecordOf(done);
    expect(r).toMatchObject({ frames: 4, first: 0, last: 3, jaw: { Sal: [0, 0.2, 0.3, 0.1], Donnie: [0, 0.05, 0, 0] } });
    expect(r.what).toContain("MEASURED by the recorder");
    expect(r.what).toContain("window.vrPoker.info().mouths");
  });
  it("a frame in which a man's head was not seen holds null for him, not 0", () => {
    const r = mouthsRecordOf([{ index: 0, mouths: [{ frame: 5, jaw: { Sal: 0.4 } }, { frame: 6, jaw: { Sal: 0.2, Vince: 0.1 } }] }]);
    expect(r.jaw).toEqual({ Sal: [0.4, 0.2], Vince: [null, 0.1] });
  });
  it("says NOT MEASURED, with no numbers, when any chunk was drawn without the page's reading or nothing was drawn", () => {
    for (const done of [[], [{ index: 0, mouths: null }], [{ index: 0, mouths: [{ frame: 0, jaw: { Sal: 0 } }] }, { index: 1 }]]) {
      const r = mouthsRecordOf(done);
      expect(r.what).toContain("NOT MEASURED");
      expect(r).toMatchObject({ frames: null, jaw: null });
    }
  });
});
