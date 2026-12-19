// A FILE WHOSE FETCH FAILED, WHILE EVERY PLACE OF THE BACKGROUND IS ON A SLOW FILE (the lead's B12440, Dec 19, 2026).
// What was seen, in a model only (real talk, player and loader of d99e534d6, the real pack list of 87446eb6; a
// made-up link, nobody playing): on a slow link the opening's voice pack failed 16.6 s before the press and was
// asked again at the press and not before; on a fast link it was asked again 1.1 s after it failed.
// Why. A failed file is asked again from three places: where it is itself wanted or demanded; and from the
// loader's own `pump`, which runs when a load of the background ends. With the background's places all on one slow
// pack, no load ends for as long as that pack takes; before the press no line is said, so no line is wanted by name.
// The trial (F5a, src/sound/loader.ts, `want`): on a drawn frame the page hands the loader the ids it wants where
// it wants any (src/sound/index.ts, `draw`): the radio's piece for as long as its file has not come, a fetched line
// the talk is coming to. Where none of them is waiting in the order, `want` did nothing more. In the trial, when a
// failed file may be asked again now, that call lets `pump` take it. A frame that wants nothing does not call the
// loader and is no chance to ask again: that is as it was. The waits between asks
// (ASK_AGAIN_SECONDS), the count of asks (LOAD_ASKS), one failed file at a time, and the places of the background
// are as they were: the rows below hold each of them. Not while a file is being fetched on demand (a line being
// said): the demand's own end asks the failed file, as before the trial.
// Here: the loader alone, a made-up site and decoder, a made-up clock that moves only where a row moves it. No
// wall time, no timer, nothing random, no device. Nobody here can hear.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { ASK_AGAIN_SECONDS, createLoader, LOAD_ASKS } from "../src/sound/loader";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const LINE = "audio/opus/voice/A1.01.ogg";
const LINE2 = "audio/opus/voice/A1.02.ogg";
const LINE3 = "audio/opus/voice/D2.01.ogg";
const LINE4 = "audio/opus/voice/D4.05.ogg";
/** A piece of the radio's music, as the list ships it: kept out of the first load, fetched when the page wants it. */
const PIECE = config.music.radio[0].id;
const PIECE_FILE = `audio/opus/music/${PIECE}.ogg`;
/** A made-up pack: one fetch of it serves every file of it that is asked meanwhile; a pack that came is kept, one
 *  that failed is not. `fails` and `held` are of the pack's own asks, the first being 1. */
interface SharedPack { files: string[]; fails: (nth: number) => boolean; held?: (nth: number) => boolean }
/** The background's files of this made-up site: the table's sounds, not the beds. */
const background = (url: string) => url.includes("/sfx/") && !url.includes("/bed.");

/** A made-up site: an ask fails where `fails` says so, and waits for `carry` where `held` says so. */
const make = (fails: (url: string, nth: number) => boolean, held: (url: string, nth: number) => boolean = () => false, letGo: () => boolean = () => false, pack?: SharedPack, more: { music?: string[]; lines?: string[] } = {}) => {
  const site = madeUpSite({ music: more.music ?? [], ...(more.lines ? { lines: more.lines } : {}) });
  const audio = new FakeAudio();
  const clock = { at: 0 };
  const asked: string[] = [];
  const onTheWay: { url: string; go: () => void }[] = [];
  let flying = 0;
  let most = 0;
  const asks = (url: string) => asked.filter((u) => u === url).length;
  /** The times of the loader's clock at which the pack itself was asked. */
  const packAsks: number[] = [];
  let packHere = false;
  let packOnTheWay: Promise<void> | undefined;
  const askPack = async (p: SharedPack) => {
    await null;
    packAsks.push(clock.at);
    const nth = packAsks.length;
    flying++;
    most = Math.max(most, flying);
    try {
      if (p.held?.(nth)) await new Promise<void>((go) => onTheWay.push({ url: "the pack", go }));
      if (p.fails(nth)) throw new Error("the line dropped");
      packHere = true;
    } finally {
      flying--;
      packOnTheWay = undefined;
    }
  };
  const fetchBytes = async (url: string): Promise<ArrayBuffer | null> => {
    asked.push(url);
    if (pack?.files.includes(url)) {
      if (!packHere) await (packOnTheWay ??= askPack(pack));
      return site.fetchBytes(url);
    }
    const nth = asks(url);
    flying++;
    most = Math.max(most, flying);
    try {
      if (held(url, nth)) await new Promise<void>((go) => onTheWay.push({ url, go }));
      if (fails(url, nth)) throw new Error("the line dropped");
      return await site.fetchBytes(url);
    } finally {
      flying--;
    }
  };
  const loader = createLoader({ fetchBytes, decode: (b) => audio.decodeAudioData(b), log: () => {}, now: () => clock.at, letGo }, { decodedLineBytesPerSecond: audio.sampleRate * 4 });
  const carry = async (url?: string) => {
    const i = url ? onTheWay.findIndex((f) => f.url === url) : 0;
    if (i >= 0) onTheWay.splice(i, 1)[0]?.go();
    await settle();
  };
  /** What the page does on a drawn frame: it wants an id whose file is on its way or here already (the radio's
   *  piece while its pack is on its way). The id is not the failed file's, and no piece of it waits in the order:
   *  an id with a piece still in the order is brought to the front, and that ran `pump` before the trial too. */
  const frame = async (at: number, id = "fan.tick") => {
    clock.at = at;
    loader.want([id]);
    await settle();
  };
  return { loader, clock, asked, asks, packAsks, onTheWay, carry, frame, most: () => most, flying: () => flying };
};

/** The opening's line fails at its first ask; then every place of the background is on a file that does not land. */
const stuck = async (fails: (url: string, nth: number) => boolean) => {
  const m = make(fails, (url, nth) => background(url) && nth === 1);
  await m.loader.start();
  m.loader.begin();
  await settle();
  expect(m.onTheWay.length, "every place of the background is taken").toBe(TUNING.loaderParallel);
  expect(m.onTheWay.every((f) => background(f.url))).toBe(true);
  expect(m.onTheWay.filter((f) => f.url.includes("/fan.tick.")).length, "every piece of the id the frames want is on its way").toBe(3);
  return m;
};

describe("a failed file is asked again when its wait is over, though no load of the background has ended (B12440, F5a)", () => {
  it("the opening's line failed once: not asked before its wait; at the first frame after it, asked once more and here, the background still on its way", async () => {
    const m = await stuck((url, nth) => url === LINE && nth === 1);
    expect(m.asks(LINE)).toBe(1);
    expect(m.loader.fileState("A1.01")).toBe("waiting");
    const before = m.asked.length;
    for (const at of [0.1, 0.5, 0.99]) await m.frame(at);
    expect(m.asked.length, "nothing is asked before the wait is over").toBe(before);
    await m.frame(ASK_AGAIN_SECONDS[0]);
    expect(m.asks(LINE), "asked a second time").toBe(2);
    expect(m.loader.fileState("A1.01")).not.toBe("waiting");
    expect(m.loader.lineReady("A1.01")).toBe(true);
    // The background was not touched: the same files are on their way, and no place more was taken than one.
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel);
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel + 1);
    // More frames ask nothing more.
    const after = m.asked.length;
    for (const at of [1.1, 2, 10, 100]) await m.frame(at);
    expect(m.asked.length).toBe(after);
    expect(m.loader.stats().failedAsks).toBe(1);
  });

  it("it fails every time: three asks in all, a second and then four apart, and no more, however many frames follow", async () => {
    const m = await stuck((url) => url === LINE);
    const asksAt: number[] = [];
    let n = m.asks(LINE);
    for (let at = 0.25; at <= 30; at += 0.25) {
      await m.frame(at);
      if (m.asks(LINE) !== n) asksAt.push(at);
      n = m.asks(LINE);
    }
    expect(LOAD_ASKS).toBe(3);
    expect(m.asks(LINE)).toBe(LOAD_ASKS);
    expect(asksAt).toEqual([ASK_AGAIN_SECONDS[0], ASK_AGAIN_SECONDS[0] + ASK_AGAIN_SECONDS[1]]);
    expect(m.loader.fileState("A1.01")).toBe("failed");
    expect(m.loader.stats().failedAsks).toBe(LOAD_ASKS);
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel);
  });

  it("two lines failed: asked again one at a time; the second waits for the first to land, whatever frames come", async () => {
    const m = make((url, nth) => (url === LINE || url === LINE2) && nth === 1, (url, nth) => (background(url) && nth === 1) || (url === LINE && nth === 2));
    await m.loader.start();
    m.loader.begin();
    await settle();
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel);
    await m.frame(1);
    expect([m.asks(LINE), m.asks(LINE2)]).toEqual([2, 1]);
    for (const at of [1.5, 2, 5, 9]) await m.frame(at);
    expect([m.asks(LINE), m.asks(LINE2)]).toEqual([2, 1]);
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel + 1);
    // The first lands: the second follows by itself, as before.
    await m.carry(LINE);
    expect([m.asks(LINE), m.asks(LINE2)]).toEqual([2, 2]);
    expect(m.loader.lineReady("A1.01") && m.loader.lineReady("A1.02")).toBe(true);
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel + 1);
  });

  it("a line is being fetched on demand (it is being said): no failed file is asked again by a frame meanwhile; it is asked when the demand ends", async () => {
    const m = make((url, nth) => url === LINE && nth === 1, (url, nth) => (background(url) && nth === 1) || url === LINE3);
    await m.loader.start();
    m.loader.begin();
    await settle();
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel);
    expect([m.asks(LINE), m.asks(LINE3)]).toEqual([1, 0]);
    const said = m.loader.demand("D2.01");
    await settle();
    expect(m.asks(LINE3)).toBe(1);
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel + 1);
    const before = m.asked.length;
    for (const at of [1, 2, 5, 30]) await m.frame(at);
    expect(m.asked.length, "nothing is asked while the demand is on its way").toBe(before);
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel + 1);
    await m.carry(LINE3);
    await said;
    await settle();
    expect(m.loader.lineReady("D2.01")).toBe(true);
    expect(m.asks(LINE), "asked again at the demand's end").toBe(2);
    expect(m.loader.lineReady("A1.01")).toBe(true);
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel + 1);
  });

  it("the failed line is itself demanded: asked once by the demand, and no frame asks it or another failed file beside it", async () => {
    const m = make((url, nth) => (url === LINE || url === LINE2) && nth === 1, (url, nth) => (background(url) && nth === 1) || (url === LINE && nth === 2));
    await m.loader.start();
    m.loader.begin();
    await settle();
    m.clock.at = 1;
    const said = m.loader.demand("A1.01");
    await settle();
    expect([m.asks(LINE), m.asks(LINE2)]).toEqual([2, 1]);
    for (const at of [1, 2, 5, 30]) await m.frame(at);
    expect([m.asks(LINE), m.asks(LINE2)]).toEqual([2, 1]);
    await m.carry(LINE);
    await said;
    await settle();
    expect([m.asks(LINE), m.asks(LINE2)]).toEqual([2, 2]);
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel + 1);
  });

  it("two lines of one shared pack, the pack failed under both: one more ask of the pack serves both, with all four places of the background taken", async () => {
    // The pack's first ask is held until both lines wait on it, then fails; its second ask is held, then comes.
    const m = make(() => false, (url, nth) => (url.includes("/cards.deal.") || url.includes("/money.push.")) && nth === 1, () => false, { files: [LINE, LINE2], fails: (nth) => nth === 1, held: (nth) => nth <= 2 });
    await m.loader.start();
    m.loader.begin();
    await settle();
    expect([m.asks(LINE), m.asks(LINE2), m.packAsks.length], "both lines wait on one ask of the pack").toEqual([1, 1, 1]);
    await m.carry("the pack");
    expect(m.loader.stats().failedAsks).toBe(2);
    expect(m.onTheWay.length, "every place of the background is taken").toBe(TUNING.loaderParallel);
    expect(m.onTheWay.every((f) => background(f.url))).toBe(true);
    const before = m.asked.length;
    for (const at of [0.5, 0.99]) await m.frame(at);
    expect(m.asked.length).toBe(before);
    await m.frame(ASK_AGAIN_SECONDS[0]);
    expect([m.asks(LINE), m.asks(LINE2), m.packAsks.length], "one line is asked again, and the pack with it").toEqual([2, 1, 2]);
    for (const at of [1.5, 2, 5, 30]) await m.frame(at);
    expect([m.asks(LINE), m.asks(LINE2), m.packAsks.length], "the other waits its turn").toEqual([2, 1, 2]);
    expect(m.flying()).toBe(TUNING.loaderParallel + 1);
    await m.carry("the pack");
    expect([m.asks(LINE), m.asks(LINE2), m.packAsks.length], "the other is asked from the pack that came, and the pack not again").toEqual([2, 2, 2]);
    expect(m.loader.lineReady("A1.01") && m.loader.lineReady("A1.02")).toBe(true);
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel);
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel + 1);
  });

  it("two lines of one shared pack that never comes: each line three asks and given up, never two asked again at once, never sooner than a second after a failure", async () => {
    const m = make(() => false, (url, nth) => (url.includes("/cards.deal.") || url.includes("/money.push.")) && nth === 1, () => false, { files: [LINE, LINE2], fails: () => true, held: (nth) => nth === 1 });
    await m.loader.start();
    m.loader.begin();
    await settle();
    await m.carry("the pack");
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel);
    for (let at = 0.25; at <= 40; at += 0.25) {
      await m.frame(at);
      expect(m.flying(), `at ${at} s`).toBe(TUNING.loaderParallel);
    }
    expect([m.asks(LINE), m.asks(LINE2)]).toEqual([LOAD_ASKS, LOAD_ASKS]);
    expect([m.loader.fileState("A1.01"), m.loader.fileState("A1.02")]).toEqual(["failed", "failed"]);
    // The pack: once under both lines, then once for each ask of a line again: 1 + 2 + 2.
    expect(m.packAsks.length).toBe(1 + 2 * (LOAD_ASKS - 1));
    const gaps = m.packAsks.slice(1).map((at, i) => at - m.packAsks[i]);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(ASK_AGAIN_SECONDS[0]);
    expect(m.loader.stats().failedAsks).toBe(2 * LOAD_ASKS);
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel);
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel + 1);
    // Later frames ask nothing.
    const after = m.asked.length;
    for (const at of [41, 60, 600]) await m.frame(at);
    expect(m.asked.length).toBe(after);
  });

  it("the page's own want: the radio's piece, wanted on every frame while its file is on its way, is where the failed line is asked again; the piece let go later is not fetched by it", async () => {
    const tables = (url: string) => url.includes("/cards.deal.") || url.includes("/money.push.");
    const m = make((url, nth) => url === LINE && nth === 1, (url, nth) => (tables(url) && nth === 1) || url === PIECE_FILE, () => false, undefined, { music: [PIECE] });
    await m.loader.start();
    m.loader.begin();
    await settle();
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel);
    // The page wants the piece: it is next in the order, and takes the next place of the background that is free.
    await m.frame(0, PIECE);
    await m.carry();
    expect(m.onTheWay.filter((f) => f.url === PIECE_FILE).length, "the piece is on its way").toBe(1);
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel);
    expect(m.loader.fileState(PIECE)).toBe("waiting");
    expect(m.asks(LINE)).toBe(1);
    for (const at of [0.5, 0.99]) await m.frame(at, PIECE);
    expect([m.asks(LINE), m.asks(PIECE_FILE)]).toEqual([1, 1]);
    await m.frame(ASK_AGAIN_SECONDS[0], PIECE);
    expect([m.asks(LINE), m.asks(PIECE_FILE)], "the line is asked again; the piece is not asked twice").toEqual([2, 1]);
    expect(m.loader.lineReady("A1.01")).toBe(true);
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel);
    // The piece lands, plays, and is let go: on its shelf again, and no frame that wants another id fetches it.
    await m.carry(PIECE_FILE);
    expect(m.loader.fileState(PIECE)).toBe("loaded");
    m.loader.release(PIECE);
    expect(m.loader.fileState(PIECE)).toBe("waiting");
    const before = m.asked.length;
    for (const at of [2, 5, 60]) await m.frame(at);
    expect(m.asked.length).toBe(before);
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel + 1);
  });

  it("demands one after the other without a pause: the failed file waits for the end of one demand, not for the end of all", async () => {
    const m = make((url, nth) => url === LINE && nth === 1, (url, nth) => (background(url) && nth === 1) || url === LINE3 || url === LINE4, () => false, undefined, { lines: ["A1.01", "A1.02", "D2.01", "D4.05"] });
    await m.loader.start();
    m.loader.begin();
    await settle();
    expect(m.onTheWay.length).toBe(TUNING.loaderParallel);
    const first = m.loader.demand("D2.01");
    await settle();
    const second = m.loader.demand("D4.05");
    await settle();
    for (const at of [1, 5, 30]) await m.frame(at);
    expect([m.asks(LINE), m.asks(LINE3), m.asks(LINE4)]).toEqual([1, 1, 1]);
    await m.carry(LINE3);
    await first;
    await settle();
    expect(m.asks(LINE), "asked again at the first demand's end, the second still on its way").toBe(2);
    expect(m.onTheWay.some((f) => f.url === LINE4)).toBe(true);
    expect(m.loader.lineReady("A1.01")).toBe(true);
    await m.carry(LINE4);
    await second;
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel + 2);
  });

  it("the page is let go while a failed file asked again is on its way: no frame asks anything more, nor does its landing", async () => {
    const gone = { is: false };
    const m = make((url, nth) => (url === LINE || url === LINE2) && nth === 1, (url, nth) => (background(url) && nth === 1) || (url === LINE && nth === 2), () => gone.is);
    await m.loader.start();
    m.loader.begin();
    await settle();
    await m.frame(ASK_AGAIN_SECONDS[0]);
    expect([m.asks(LINE), m.asks(LINE2)]).toEqual([2, 1]);
    gone.is = true;
    const before = m.asked.length;
    for (const at of [2, 5]) await m.frame(at);
    await m.carry(LINE);
    for (const at of [6, 60]) await m.frame(at);
    expect(m.asked.length).toBe(before);
    expect([m.asks(LINE), m.asks(LINE2)]).toEqual([2, 1]);
  });

  it("nothing failed: a frame's want asks nothing, at any time", async () => {
    const m = await stuck(() => false);
    const before = m.asked.length;
    for (const at of [0, 0.5, 1, 4, 5, 60]) await m.frame(at);
    expect(m.asked.length).toBe(before);
    expect(m.loader.stats().failedAsks).toBe(0);
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel);
  });

  it("the page was let go (shut, or put away by the browser): a frame's want asks nothing, though the wait is long over", async () => {
    const gone = { is: false };
    const m = make((url, nth) => url === LINE && nth === 1, (url, nth) => background(url) && nth === 1, () => gone.is);
    await m.loader.start();
    m.loader.begin();
    await settle();
    expect(m.asks(LINE)).toBe(1);
    gone.is = true;
    const before = m.asked.length;
    for (const at of [1, 4, 5, 60]) await m.frame(at);
    expect(m.asked.length).toBe(before);
  });

  it("the loading not begun (the page before its first view): a frame asks nothing, and the failed file is asked again once it has begun", async () => {
    const m = make((url, nth) => url === LINE && nth === 1);
    await m.loader.start();
    const before = m.asked.length;
    for (const at of [0, 1, 5]) await m.frame(at, "bed.room_tone");
    expect(m.asked.length).toBe(before);
    // It begins at 5 s on this clock: the line is asked for the first time there, fails, and its wait runs from there.
    m.loader.begin();
    await m.loader.idle();
    expect(m.asks(LINE)).toBe(1);
    await m.frame(5 + ASK_AGAIN_SECONDS[0] - 0.01, "bed.room_tone");
    expect(m.asks(LINE)).toBe(1);
    await m.frame(5 + ASK_AGAIN_SECONDS[0], "bed.room_tone");
    expect(m.asks(LINE)).toBe(2);
    expect(m.loader.lineReady("A1.01")).toBe(true);
  });
});
