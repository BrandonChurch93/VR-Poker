// B11524 and B11545 (trial), the shop wire builder's own scratch rows; no file of another owner is changed by them.
// THE PLAYER AND THE LOADER WHEN A PAGE IS BROUGHT BACK (pageshow, persisted) after a file was given up ("failed":
// its fetch failed at every one of LOAD_ASKS asks). What may come back, and what must never: a row that was
// stopped, a row another row took the key of, a piece the night is past the end of, a row of a night that is over,
// a file the site says it has not, a loader of a page that went for good or of a cleared generation.
// The site, the browser's events, the decoder and the clock are made up; nobody here can hear.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { getPackManifest, resetPackCaches } from "../src/core/packs.js";
import { emptyWorld, type SoundEvent, type World } from "../src/core/world";
import { createSound } from "../src/sound/index";
import { LOAD_ASKS } from "../src/sound/loader";
import { FakeAudio, settle, type FakeBuffer } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";

const hz = clockNumbers(config).tickHz;
const SEED = 1987;
const BED = "bed.room_tone";
const BED_URL = "audio/opus/sfx/bed.room_tone.1.ogg";
const PIECE = "radio.apero_hour";
const PIECE_URL = `audio/opus/music/${PIECE}.ogg`;
const PIECE_SECONDS = config.music.radio.find((p) => p.id === PIECE)?.seconds as number;
const DEAL = "cards.deal";

let heard: Record<string, ((e: { persisted?: boolean }) => void)[]> = {};
const tell = (type: "pageshow" | "pagehide", persisted: boolean) => (heard[type] ?? []).forEach((h) => h({ persisted }));

type Answer = "throw" | "no" | "hold" | undefined;
/** A page: its sound prepared and loading, "Sit down" pressed. `answer(url, nth ask of it)`: "throw" the fetch
 *  fails, "no" the site says it has not the file, "hold" the ask waits for `carry` and fails then. */
const page = async (answer: (url: string, nth: number) => Answer) => {
  const site = madeUpSite();
  const audio = new FakeAudio();
  const clock = { at: 0 };
  const asked: string[] = [];
  const held: (() => void)[] = [];
  const asks = (url: string) => asked.filter((u) => u === url).length;
  const fetchBytes = async (url: string): Promise<ArrayBuffer | null> => {
    asked.push(url);
    const a = answer(url, asks(url));
    if (a === "hold") await new Promise<void>((go) => held.push(go));
    if (a === "throw" || a === "hold") throw new Error("the line dropped");
    if (a === "no") return null;
    return site.fetchBytes(url);
  };
  const sound = createSound({ makeAudio: () => audio, fetchBytes, log: () => {}, now: () => clock.at }, { shipped: true });
  const start = await sound.prepare();
  await settle();
  const loader = sound.parts().loader as NonNullable<ReturnType<typeof sound.parts>["loader"]>;
  sound.sitDown();
  await settle();
  const player = sound.parts().player as NonNullable<ReturnType<typeof sound.parts>["player"]>;
  let world: World = emptyWorld(config, SEED, "live");
  /** One drawn frame of the night at this tick: the player reads the log. */
  const frame = async (tick: number) => {
    audio.advance(Math.max(0, tick - world.tick) / hz);
    clock.at = Math.max(clock.at, tick / hz);
    world.tick = tick;
    player.sync(world);
    await settle();
  };
  /** Frames a second apart, from the night's tick on. */
  const frames = async (seconds: number) => {
    for (let i = 1; i <= seconds; i++) await frame(world.tick + hz);
  };
  /** Asks the file of `id` until its asks are spent, moving the loader's clock past each wait. */
  const spend = async (id: string) => {
    for (let i = 0; i < LOAD_ASKS + 1; i++) {
      loader.want([id]);
      await settle();
      clock.at += 5;
    }
  };
  const startsOf = (seconds: number) => audio.starts.filter((s) => Math.abs((s.buffer as FakeBuffer).duration - seconds) < 1e-6);
  return {
    start, sound, loader, player, audio, clock, asked, asks, frame, frames, spend, startsOf,
    world: () => world,
    newNight: () => (world = emptyWorld(config, SEED, "live")),
    carry: async () => { held.shift()?.(); await settle(); },
    add: (row: Partial<SoundEvent> & { id: string; tick: number }) => void world.sound.events.push({ action: "play", kind: "sound", at: null, source: "room", gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, ...row }),
  };
};
const bedRow = (tick: number) => ({ id: BED, tick, loop: true, key: "the bed" });
const pieceRow = (tick: number) => ({ id: PIECE, tick, kind: "music" as const, source: "radio", at: [0, 1, 0] as [number, number, number], key: "radio" });
const BED_SECONDS = 8;
const DEAL_SECONDS = 0.4;

beforeEach(() => {
  resetPackCaches();
  heard = {};
  vi.stubGlobal("addEventListener", (type: string, h: (e: { persisted?: boolean }) => void) => void (heard[type] ??= []).push(h));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  resetPackCaches();
});

/** The bed's row is read while its file fails; its asks are spent; the site is whole after. */
const bedGivenUp = async () => {
  let whole = false;
  const p = await page((url) => (url === BED_URL && !whole ? "throw" : undefined));
  p.add(bedRow(10));
  await p.frame(11);
  await p.spend(BED);
  await p.frame(400);
  expect(p.loader.fileState(BED)).toBe("failed");
  expect(p.asks(BED_URL)).toBe(LOAD_ASKS);
  expect(p.startsOf(BED_SECONDS).length).toBe(0);
  return { ...p, mend: () => void (whole = true) };
};

describe("B11545: the player when the page is brought back", () => {
  it("THE MEND: a loop given up and not stopped is held again after the pageshow, asked once more and started once; the pageshow itself asks nothing", async () => {
    const p = await bedGivenUp();
    p.mend();
    const before = p.asked.length;
    tell("pagehide", true);
    tell("pageshow", true);
    tell("pageshow", true);
    await settle();
    expect(p.asked.length, "the pageshow asks nothing").toBe(before);
    expect(p.startsOf(BED_SECONDS).length).toBe(0);
    await p.frames(3);
    expect(p.asks(BED_URL)).toBe(LOAD_ASKS + 1);
    expect(p.loader.fileState(BED)).toBe("loaded");
    expect(p.startsOf(BED_SECONDS).length).toBe(1);
    await p.frames(3);
    expect(p.startsOf(BED_SECONDS).length).toBe(1);
  });
  it("STOPPED: a stop row came for the given-up loop before the pageshow: it is not held again, not asked for by the player and not started", async () => {
    const p = await bedGivenUp();
    p.add({ id: BED, tick: 420, action: "stop", key: "the bed" });
    await p.frame(421);
    p.mend();
    tell("pageshow", true);
    await p.frames(6);
    console.log(`STOPPED: bed ${p.loader.fileState(BED)}, asks ${p.asks(BED_URL)}, starts ${p.startsOf(BED_SECONDS).length}, waitingForFile ${p.player.stats().waitingForFile}`);
    expect(p.startsOf(BED_SECONDS).length).toBe(0);
    expect(p.player.stats().waitingForFile).toBe(0);
    expect(p.asks(BED_URL)).toBe(LOAD_ASKS);
  });
  it("THE KEY TAKEN: another row took the given-up loop's key and has ended: the loop is not held again and not started", async () => {
    const p = await bedGivenUp();
    p.add({ id: DEAL, tick: 420, key: "the bed" });
    await p.frame(421);
    expect(p.startsOf(DEAL_SECONDS).length).toBe(1);
    await p.frames(3);
    p.mend();
    tell("pageshow", true);
    await p.frames(6);
    expect(p.startsOf(BED_SECONDS).length).toBe(0);
    expect(p.asks(BED_URL)).toBe(LOAD_ASKS);
    expect(p.startsOf(DEAL_SECONDS).length).toBe(1);
  });
  it("PAST ITS END: a piece of music given up, the page brought back when the night is past the piece's end: not asked for by the player, not started", async () => {
    let whole = false;
    const p = await page((url) => (url === PIECE_URL && !whole ? "throw" : undefined));
    p.add(pieceRow(10));
    await p.frame(11);
    await p.spend(PIECE);
    await p.frame(400);
    expect(p.loader.fileState(PIECE)).toBe("failed");
    whole = true;
    await p.frame(Math.round((PIECE_SECONDS + 5) * hz));
    tell("pageshow", true);
    await p.frames(6);
    expect(p.asks(PIECE_URL)).toBe(LOAD_ASKS);
    expect(p.startsOf(PIECE_SECONDS).length).toBe(0);
    expect(p.player.stats().waitingForFile).toBe(0);
  });
  it("IN ITS LENGTH: the same piece, the page brought back while the night is inside it: asked once more and started once, at the place the night has come to", async () => {
    let whole = false;
    const p = await page((url) => (url === PIECE_URL && !whole ? "throw" : undefined));
    p.add(pieceRow(10));
    await p.frame(11);
    await p.spend(PIECE);
    await p.frame(1200);
    whole = true;
    tell("pageshow", true);
    await p.frames(3);
    expect(p.asks(PIECE_URL)).toBe(LOAD_ASKS + 1);
    const started = p.startsOf(PIECE_SECONDS);
    expect(started.length).toBe(1);
    expect(started[0].started?.offset ?? 0).toBeGreaterThan(1200 / hz - 1);
  });
  it("A NEW NIGHT: the night with the given-up loop is over and a new one began (stopped or not): a pageshow in the new night starts nothing of the old", async () => {
    for (const stopped of [false, true]) {
      resetPackCaches();
      const p = await bedGivenUp();
      if (stopped) {
        p.add({ id: BED, tick: 420, action: "stop", key: "the bed" });
        await p.frame(421);
      }
      p.newNight();
      await p.frame(5);
      p.mend();
      tell("pageshow", true);
      await p.frames(6);
      expect(p.startsOf(BED_SECONDS).length, `stopped ${stopped}`).toBe(0);
      expect(p.player.stats().waitingForFile, `stopped ${stopped}`).toBe(0);
    }
  });
  it("LEFT AND BACK: the player stood up, the page was brought back, the player sat down: the log is read again and the loop starts once, not twice", async () => {
    const p = await bedGivenUp();
    p.sound.standUp();
    p.mend();
    tell("pageshow", true);
    await settle();
    expect(p.startsOf(BED_SECONDS).length).toBe(0);
    p.sound.sitDown();
    await settle();
    await p.frames(6);
    expect(p.startsOf(BED_SECONDS).length).toBe(1);
  });
});

describe("B11545: the loader when the page is brought back", () => {
  it("WENT FOR GOOD: after a pagehide that does not keep the page a pageshow gives nothing: no ask, the file stays given up", async () => {
    const p = await bedGivenUp();
    p.mend();
    tell("pagehide", false);
    tell("pageshow", true);
    await p.frames(6);
    expect(p.asks(BED_URL)).toBe(LOAD_ASKS);
    expect(p.loader.fileState(BED)).toBe("failed");
    expect(p.startsOf(BED_SECONDS).length).toBe(0);
  });
  it("IN FLIGHT: a pageshow while the file's last ask is on its way gives no second budget; the failure that lands after it stays until the next pageshow", async () => {
    const p = await page((url, nth) => (url === BED_URL ? (nth === LOAD_ASKS ? "hold" : nth < LOAD_ASKS ? "throw" : undefined) : undefined));
    p.add(bedRow(10));
    await p.frame(11);
    await p.spend(BED);
    expect(p.asks(BED_URL)).toBe(LOAD_ASKS);
    expect(p.loader.fileState(BED)).toBe("waiting");
    tell("pageshow", true);
    await p.carry();
    expect(p.loader.fileState(BED)).toBe("failed");
    await p.frames(6);
    expect(p.asks(BED_URL)).toBe(LOAD_ASKS);
    // The loader holds every asking again for ASK_AGAIN_SECONDS after a failed ask: the made-up clock goes past it.
    p.clock.at += 5;
    tell("pageshow", true);
    await p.frames(3);
    expect(p.asks(BED_URL)).toBe(LOAD_ASKS + 1);
    expect(p.startsOf(BED_SECONDS).length).toBe(1);
  });
  it("MIXED, the site's word last: two failed asks and then the site says it has not the file: never asked again, pageshow or not", async () => {
    const p = await page((url, nth) => (url === BED_URL ? (nth < LOAD_ASKS ? "throw" : "no") : undefined));
    p.add(bedRow(10));
    await p.frame(11);
    await p.spend(BED);
    expect(p.loader.fileState(BED)).toBe("missing");
    const asks = p.asks(BED_URL);
    tell("pageshow", true);
    await p.frames(6);
    expect(p.asks(BED_URL)).toBe(asks);
    expect(p.loader.fileState(BED)).toBe("missing");
  });
  it("MIXED, the site's word after the bring-back: three failed asks, a pageshow, and the site then says it has not the file: one ask more and never another", async () => {
    const p = await page((url, nth) => (url === BED_URL ? (nth <= LOAD_ASKS ? "throw" : "no") : undefined));
    p.add(bedRow(10));
    await p.frame(11);
    await p.spend(BED);
    await p.frame(400);
    expect(p.loader.fileState(BED)).toBe("failed");
    tell("pageshow", true);
    await p.frames(3);
    expect(p.asks(BED_URL)).toBe(LOAD_ASKS + 1);
    expect(p.loader.fileState(BED)).toBe("missing");
    tell("pageshow", true);
    await p.frames(6);
    expect(p.asks(BED_URL)).toBe(LOAD_ASKS + 1);
    expect(p.startsOf(BED_SECONDS).length).toBe(0);
  });
  it("AFTER A RESET: the pack caches cleared: the old page's loader is given nothing by a pageshow; a page made after it is", async () => {
    const old = await bedGivenUp();
    old.mend();
    resetPackCaches();
    const next = await bedGivenUp();
    next.mend();
    tell("pageshow", true);
    await old.frames(6);
    await next.frames(3);
    expect(old.asks(BED_URL), "the old page").toBe(LOAD_ASKS);
    expect(old.loader.fileState(BED)).toBe("failed");
    expect(next.asks(BED_URL), "the new page").toBe(LOAD_ASKS + 1);
    expect(next.startsOf(BED_SECONDS).length).toBe(1);
  });
});

describe("B11545 MEASURE: the first request after the page went for good (prints what is)", () => {
  it("the pack manifest of a base never asked before, and a file of the loader never asked before", async () => {
    vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
    vi.stubGlobal("document", { querySelector: () => ({}) });
    const fetched: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => (fetched.push(url), new Response("", { status: 404 })));
    await getPackManifest("./");
    const before = fetched.length;
    tell("pagehide", false);
    await getPackManifest("other/");
    const manifestAsks = fetched.length - before;
    vi.unstubAllGlobals();
    vi.stubGlobal("addEventListener", (type: string, h: (e: { persisted?: boolean }) => void) => void (heard[type] ??= []).push(h));
    resetPackCaches();
    const p = await page(() => undefined);
    const music = p.asks(PIECE_URL);
    tell("pagehide", false);
    p.loader.want([PIECE]);
    await settle();
    tell("pageshow", true);
    await settle();
    console.log(`FIRST REQUEST after a pagehide that does not keep the page: pack manifest of a base never asked: ${manifestAsks} request(s); a piece of music never asked (asks before ${music}), wanted after: ${p.asks(PIECE_URL) - music} ask(s), its file ${p.loader.fileState(PIECE)}`);
  });
});
