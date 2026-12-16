// EACH OF THE 22 UNSPOKEN PERFORMANCES IS ITS FILE'S, ALONE (the lead's B9137, B9141, B9155 and B9163, Dec 16, 2026).
// The mirror, in the suite, of kit/notes/third_reader/backed22.ts: the proof is run once, and every id is asked
// one by one. A row is the file's only if, with the files loaded by the packed route as the page loads them,
// on a cue the game itself gave: the face with every file held differs above the mouth from the face with JUST
// that file off; with its file off nothing of it moves (a motion with no file is code, not the file); with its
// curves at nothing the face is the face with the file off; nothing is added over the file's own most; turning
// it off changes no other act; and the mouth is the same. Counts are ticks. Nothing here sets a marker, an
// event or a state in the world: the worlds are played nights, nights on which the made-up player is stopped
// and started by ticks (talk_builder's recipes) and one real hit made by scripted hands.
// It plays whole nights (minutes): it belongs with the nights of vite.config.ts (NIGHT_TESTS), which this
// file's writer does not edit. A browser, pixels and a headset are UNKNOWN here.
import { beforeAll, describe, expect, it } from "vitest";
import { backed22 } from "../kit/notes/third_reader/backed22";

const IDS = ["F1.07", "F1.09", "F1.10", "F1.11", "F1.12", "F1.13", "F1.14", "F1.15", "F1.17", "F1.21", "F1.28", "F1.30", "F1.36", "F1.37", "F1.38", "F1.39", "F1.40", "F1.41", "F1.42", "F1.43", "F1.44", "F1.46"];
const GAME_CUES = ["natural", "natural, the player waited for", "a real hit made by scripted hands"];
let record: Awaited<ReturnType<typeof backed22>>;

beforeAll(async () => {
  record = await backed22();
}, 1_500_000);

describe("the 22 unspoken performances, each alone, by turning just its file off", () => {
  it("the packed route: the packer's mark is read, no single face file is asked for, and the registry holds all 22", () => {
    expect(record.route.route).toBe("packed-compact");
    expect(record.route.packersMark).toBe(true);
    expect(record.route.needsPacks).toBe(true);
    expect(record.route.whole.singleFaceFilesAsked).toBe(0);
    expect(record.route.whole.held).toEqual(IDS);
    expect(record.route.refused.heldAfterTheNextAsk).toEqual(IDS);
  });

  it("at the button all 22 are held: with the later share held back, and with the later share refused", () => {
    // A row with no voice can be cued on the first deal: it comes with the button's share and waits for nothing.
    expect(record.route.button.laterHeldBack).toBeGreaterThan(0);
    expect(record.route.button.held).toEqual(IDS);
    expect(record.route.refused.laterRefused).toBeGreaterThan(0);
    expect(record.route.refused.held).toEqual(IDS);
    for (const id of IDS) expect(record.answer[id].loadedFrom).toBe(`${record.route.packs.faces} (the button's share)`);
  });

  it("no marker was set by hand for any row that counts", () => {
    expect(record.cues["by hand"]).toEqual([]);
  });

  it.each(IDS)("%s: a real track, played from its file on a cue the game gave, and nothing of it without the file", (id) => {
    const a = record.answer[id];
    expect(a.file.trackedBlob === null || a.file.trackedBlob === a.file.blob).toBe(true);
    expect(a.file.silent).toBe(true);
    expect(Object.keys(a.file.movesAboveTheMouth).length).toBeGreaterThan(0);
    expect(a.held).toBe(true);
    expect(a.theDrawersOwnObject).toBe(true);
    expect(GAME_CUES).toContain(a.cue);
    expect(a.ticks).toBeGreaterThan(0);
    expect(a.onDiffers).toBeGreaterThan(0);
    expect(a.zeroDiffers).toBeGreaterThan(0);
    // The face the page draws (faceAt): it differs above the mouth with the file, its `act` names the id on a
    // tick of the game, never names nothing while the selector answers, and never names it with the file off.
    expect(a.faceDiffers).toBeGreaterThan(0);
    expect(a.actNamed).toBeGreaterThan(0);
    expect(a.actNone).toBe(0);
    expect(a.actOffNamed).toBe(0);
    expect(a.offStillMoves).toBe(0);
    expect(a.zeroNotOff).toBe(0);
    expect(a.over).toBe(0);
    expect(a.notAlone).toBe(0);
    if (a.kind !== "body") expect(a.mouth).toBe(0);
    expect(a.whyNot).toEqual([]);
    expect(a.fileBacked).toBe(true);
  });
});
