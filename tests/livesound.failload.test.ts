// A FILE WHOSE FETCH FAILS (the lead's B9252 and B9255, Dec 16, 2026).
// Before: one failed fetch made a file "missing" for the page's life, said in the console as "not on the site", and
// its sound was silent all night though the site held it. Now a fetch that FAILS (it rejects) is asked again, three
// times in all, one such file at a time and spaced by the loader's clock; a file the site SAYS it has not (null) is
// asked once as before. The site, the decoder and the clock are made up: no wall time is read, the made clock moves
// only where a row moves it (in the night's tests: with the night's ticks), and nobody here can hear.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, stillInputs, type FrameInfo, type World } from "../src/core/world";
import { createSound, siteFetch, type SiteIo } from "../src/sound/index";
import { ASK_AGAIN_SECONDS, createLoader, LOAD_ASKS, statsLine } from "../src/sound/loader";
import { radioAt, radioGapSeconds } from "../src/sound/radio";
import { FakeAudio, settle, type FakeSource } from "../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite, type SiteOptions } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const hz = clockNumbers(config).tickHz;
const ROOM = "audio/opus/sfx/bed.room_tone.1.ogg";
const LINE_FILE = "audio/opus/voice/A1.01.ogg";

/** A made-up site whose fetch fails where `fails(url, nth ask of it)` says so. With `held`, an ask waits for `carry`. */
const make = (fails: (url: string, nth: number) => boolean, o: { site?: SiteOptions; held?: (url: string, nth: number) => boolean } = {}) => {
  const site = madeUpSite(o.site);
  const audio = new FakeAudio();
  const said: string[] = [];
  const clock = { at: 0 };
  const asked: string[] = [];
  const onTheWay: { url: string; go: () => void }[] = [];
  let flying = 0;
  let most = 0;
  const asks = (url: string) => asked.filter((u) => u === url).length;
  const fetchBytes = async (url: string): Promise<ArrayBuffer | null> => {
    asked.push(url);
    const nth = asks(url);
    flying++;
    most = Math.max(most, flying);
    try {
      if (o.held?.(url, nth)) await new Promise<void>((go) => onTheWay.push({ url, go }));
      if (fails(url, nth)) throw new Error("the line dropped");
      return await site.fetchBytes(url);
    } finally {
      flying--;
    }
  };
  const loader = createLoader({ fetchBytes, decode: (b) => audio.decodeAudioData(b), log: (t) => said.push(t), now: () => clock.at }, { decodedLineBytesPerSecond: audio.sampleRate * 4 });
  const carry = async () => {
    onTheWay.shift()?.go();
    await settle();
  };
  return { site, loader, said, clock, asked, asks, onTheWay, carry, most: () => most, flying: () => flying };
};
const sfx = (url: string) => url.includes("/sfx/");

describe("a file whose fetch fails is asked again, three times in all (B9255)", () => {
  it("the numbers of the rule", () => {
    expect(LOAD_ASKS).toBe(3);
    expect(ASK_AGAIN_SECONDS).toEqual([1, 4]);
  });

  it("fails once, comes at the second ask: loaded, asked twice, and not asked again before its wait is over", async () => {
    const m = make((url, nth) => url === ROOM && nth === 1);
    m.loader.begin();
    await m.loader.idle();
    // "Sit down" is not held by it, and it stands as a file on its way.
    await m.loader.buttonReady;
    expect(m.loader.stats().buttonDone).toBe(true);
    expect(m.loader.fileState("bed.room_tone")).toBe("waiting");
    expect(m.asks(ROOM)).toBe(1);
    expect(m.said.filter((t) => t.includes("bed.room_tone"))).toEqual([]);
    // Asked for in every way the game asks, before its wait is over: no second ask.
    for (const at of [0, 0.5, 0.99]) {
      m.clock.at = at;
      m.loader.want(["bed.room_tone"]);
      m.loader.buffer("bed.room_tone");
      await m.loader.demand("bed.room_tone");
      await m.loader.idle();
      expect(m.asks(ROOM), `at ${at} s`).toBe(1);
    }
    m.clock.at = ASK_AGAIN_SECONDS[0];
    expect(m.loader.buffer("bed.room_tone")).toBeUndefined();
    await m.loader.idle();
    expect(m.asks(ROOM)).toBe(2);
    expect(m.loader.fileState("bed.room_tone")).toBe("loaded");
    expect(m.loader.buffer("bed.room_tone")).toBeDefined();
    const s = m.loader.stats();
    expect([s.failed, s.failedAsks, s.missing]).toEqual([0, 1, 0]);
    expect(m.said.filter((t) => t.includes("bed.room_tone"))).toEqual([]);
    // Every other file was asked once.
    expect(new Set(m.asked).size).toBe(m.asked.length - 1);
  });

  it("fails three times: 'failed', asked exactly three times, said once and not as 'not on the site', never asked again", async () => {
    const m = make((url) => url === LINE_FILE);
    m.loader.begin();
    await m.loader.idle();
    await m.loader.buttonReady;
    expect(m.asks(LINE_FILE)).toBe(1);
    // The talk passes over a line that is on its way: it picks another.
    expect(m.loader.lineReady("A1.01")).toBe(false);
    m.clock.at = 1;
    await m.loader.demand("A1.01");
    await m.loader.idle();
    expect(m.asks(LINE_FILE)).toBe(2);
    expect(m.loader.fileState("A1.01")).toBe("waiting");
    // The wait after a second failure is the longer one.
    m.clock.at = 1 + ASK_AGAIN_SECONDS[1] - 0.01;
    m.loader.want(["A1.01"]);
    await m.loader.demand("A1.01");
    await m.loader.idle();
    expect(m.asks(LINE_FILE)).toBe(2);
    m.clock.at = 1 + ASK_AGAIN_SECONDS[1];
    m.loader.want(["A1.01"]);
    await m.loader.idle();
    expect(m.asks(LINE_FILE)).toBe(3);
    expect(m.loader.fileState("A1.01")).toBe("failed");
    // As a line whose file is not on the site: it may be called, and plays silent with its caption.
    expect(m.loader.lineReady("A1.01")).toBe(true);
    expect(m.loader.isLineLoaded("A1.01")).toBe(false);
    const told = m.said.filter((t) => t.includes("A1.01"));
    expect(told).toEqual([`${LINE_FILE} failed to load (the line dropped), asked 3 times: the game goes on without A1.01`]);
    const s = m.loader.stats();
    expect([s.failed, s.failedAsks, s.missing]).toEqual([1, 3, 0]);
    expect(statsLine(s, m.loader.started())).toContain("0 not on the site");
    expect(statsLine(s, m.loader.started())).toContain("; 1 failed to load after 3 asks each, 3 asks failed in all");
    // A long time on, asked for in every way, and the loading begun again: no fourth ask.
    m.clock.at = 100000;
    m.loader.begin();
    m.loader.want(["A1.01"]);
    m.loader.buffer("A1.01");
    await m.loader.demand("A1.01");
    await m.loader.idle();
    expect(m.asks(LINE_FILE)).toBe(3);
    expect(m.said.filter((t) => t.includes("A1.01")).length).toBe(1);
  });

  it("a file the site says it has not is asked once, as before, and is 'missing', not 'failed'", async () => {
    const m = make(() => false, { site: { without: [ROOM] } });
    m.loader.begin();
    await m.loader.idle();
    expect(m.loader.fileState("bed.room_tone")).toBe("missing");
    m.clock.at = 100000;
    m.loader.want(["bed.room_tone"]);
    m.loader.buffer("bed.room_tone");
    await m.loader.demand("bed.room_tone");
    await m.loader.idle();
    expect(m.asks(ROOM)).toBe(1);
    expect(m.said.filter((t) => t.includes("bed.room_tone"))).toEqual([`${ROOM} is not on the site: the game goes on without bed.room_tone`]);
    const s = m.loader.stats();
    expect([s.failed, s.failedAsks, s.missing]).toEqual([0, 0, 1]);
    expect(statsLine(s, m.loader.started())).not.toContain("failed to load");
  });

  it("asked for from many sides at once while its second ask is on its way: one ask", async () => {
    const m = make((url, nth) => url === ROOM && nth === 1, { held: (url, nth) => url === ROOM && nth === 2 });
    m.loader.begin();
    await m.loader.idle();
    m.clock.at = 1;
    const first = m.loader.demand("bed.room_tone");
    await settle();
    expect(m.onTheWay.map((f) => f.url)).toEqual([ROOM]);
    const second = m.loader.demand("bed.room_tone");
    m.loader.want(["bed.room_tone"]);
    m.loader.buffer("bed.room_tone");
    m.loader.begin();
    await settle();
    expect(m.asks(ROOM)).toBe(2);
    expect(m.flying()).toBe(1);
    await m.carry();
    await Promise.all([first, second]);
    await m.loader.idle();
    expect(m.asks(ROOM)).toBe(2);
    expect(m.loader.fileState("bed.room_tone")).toBe("loaded");
  });

  it("many files failed at once: asked again one at a time, each exactly twice, never more at once than the loader's own", async () => {
    // Every file of sfx/ fails at its first ask (a pack that did not come, a line that dropped for a moment).
    const m = make((url, nth) => sfx(url) && nth === 1, { held: (url, nth) => sfx(url) && nth === 2 });
    m.loader.begin();
    await m.loader.idle();
    const files = [...new Set(m.asked.filter(sfx))];
    expect(files.length).toBeGreaterThan(8);
    expect(m.loader.stats().failedAsks).toBe(files.length);
    expect(m.most()).toBeLessThanOrEqual(TUNING.loaderParallel);
    const before = m.asked.length;
    // Its wait is not over: nothing is asked.
    m.clock.at = 0.5;
    m.loader.buffer("cards.deal");
    await settle();
    expect(m.asked.length).toBe(before);
    // Over: the one asked for goes first, and alone. The others are not asked while it is on its way, whoever asks.
    m.clock.at = 1;
    m.loader.buffer("money.push");
    await settle();
    expect(m.onTheWay.map((f) => f.url)).toEqual(["audio/opus/sfx/money.push.1.ogg"]);
    m.loader.buffer("cards.deal");
    m.loader.want(["bed.room_tone", "fan.tick"]);
    void m.loader.demand("bed.neon");
    await settle();
    expect(m.onTheWay.length).toBe(1);
    // It came: the rest follow by themselves, one after the other.
    for (let i = 0; i < files.length; i++) {
      expect(m.onTheWay.length, `file ${i + 1}`).toBe(1);
      expect(m.flying()).toBe(1);
      await m.carry();
    }
    await m.loader.idle();
    expect(m.onTheWay.length).toBe(0);
    for (const url of files) expect(m.asks(url), url).toBe(2);
    const s = m.loader.stats();
    expect([s.failed, s.failedAsks, s.missing, s.undecodable]).toEqual([0, files.length, 0, 0]);
    expect(s.loaded).toBe(s.files - s.onShelf);
  });

  it("one of them fails again: no file is asked for the longer wait, and then the rest come", async () => {
    const m = make((url, nth) => (sfx(url) && nth === 1) || (url === ROOM && nth === 2));
    m.loader.begin();
    await m.loader.idle();
    const files = [...new Set(m.asked.filter(sfx))];
    m.clock.at = 1;
    m.loader.buffer("bed.room_tone");
    await m.loader.idle();
    // The room tone was asked again and failed again: it alone was asked.
    expect(m.asked.length).toBe(m.asked.findIndex(sfx) >= 0 ? new Set(m.asked).size + 1 : -1);
    expect(m.asks(ROOM)).toBe(2);
    m.clock.at = 1 + ASK_AGAIN_SECONDS[1] - 0.01;
    m.loader.buffer("cards.deal");
    m.loader.buffer("bed.room_tone");
    await m.loader.idle();
    expect(m.asked.length).toBe(new Set(m.asked).size + 1);
    m.clock.at = 1 + ASK_AGAIN_SECONDS[1];
    m.loader.buffer("cards.deal");
    await m.loader.idle();
    for (const url of files) expect(m.asks(url), url).toBe(url === ROOM ? 3 : 2);
    const s = m.loader.stats();
    expect([s.failed, s.failedAsks, s.missing]).toEqual([0, files.length + 1, 0]);
    expect(s.loaded).toBe(s.files - s.onShelf);
  });

  it("a file's last failed ask holds the others too: while every ask fails, one ask in four seconds at most", async () => {
    const m = make((url) => url === LINE_FILE || url === ROOM);
    m.loader.begin();
    await m.loader.idle();
    const at: number[] = [];
    // The made clock goes on a tenth of a second at a time for a minute, and everything is asked for at each step.
    for (let step = 1; step <= 600; step++) {
      m.clock.at = step / 10;
      const before = m.asked.length;
      m.loader.want(["A1.01", "bed.room_tone"]);
      m.loader.buffer("bed.room_tone");
      await m.loader.demand("A1.01");
      await m.loader.idle();
      for (let i = before; i < m.asked.length; i++) at.push(m.clock.at);
    }
    // Four asks again in all (two of each file), at 1 s and then four seconds apart, and none after.
    expect(at).toEqual([1, 5, 9, 13]);
    expect([m.asks(LINE_FILE), m.asks(ROOM)]).toEqual([3, 3]);
    expect([m.loader.fileState("A1.01"), m.loader.fileState("bed.room_tone")]).toEqual(["failed", "failed"]);
    expect(m.loader.stats().failedAsks).toBe(6);
  });

  it("a piece of music that came at its second ask, was let go and is wanted again starts its count again", async () => {
    const id = config.music.radio[0].id;
    const url = `audio/opus/music/${id}.ogg`;
    // Its asks 1, 3 and 4 fail; 2 and 5 bring it.
    const m = make((u, nth) => u === url && [1, 3, 4].includes(nth));
    m.loader.begin();
    await m.loader.idle();
    m.loader.want([id]);
    await m.loader.idle();
    m.clock.at = 1;
    m.loader.want([id]);
    await m.loader.idle();
    expect([m.asks(url), m.loader.fileState(id)]).toEqual([2, "loaded"]);
    m.loader.release(id);
    m.clock.at = 600;
    m.loader.want([id]);
    await m.loader.idle();
    m.clock.at = 601;
    m.loader.want([id]);
    await m.loader.idle();
    expect([m.asks(url), m.loader.fileState(id)]).toEqual([4, "waiting"]);
    m.clock.at = 605;
    m.loader.want([id]);
    await m.loader.idle();
    expect([m.asks(url), m.loader.fileState(id)]).toEqual([5, "loaded"]);
    expect(m.loader.stats().failed).toBe(0);
  });
});

const SEED = 1987;
const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: SEED, tier: "rough", diagnostic: "none", captions: true };

/**
 * One night stepped tick by tick with a frame drawn after each. The loader's clock is the night's own tick over the
 * tick rate, so every wait here is in ticks. The player is away over each [leave, back) of `away`.
 */
const night = async (o: { total: number; fails: (url: string, nth: number) => boolean; away?: [number, number][] }) => {
  const site = madeUpSite();
  const audio = new FakeAudio();
  const asked: { url: string; tick: number }[] = [];
  const said: string[] = [];
  let tick = 0;
  const sound = createSound(
    {
      makeAudio: () => audio,
      log: (t: string) => said.push(t),
      now: () => tick / hz,
      fetchBytes: async (url: string) => {
        asked.push({ url, tick });
        if (o.fails(url, asked.filter((a) => a.url === url).length)) throw new Error("the line dropped");
        return site.fetchBytes(url);
      },
      decode: (bytes: ArrayBuffer) => audio.decodeAudioData(bytes),
    },
    { shipped: true },
  );
  await sound.prepare();
  await sound.parts().loader?.idle();
  sound.sitDown();
  await settle();
  const loader = sound.parts().loader as NonNullable<ReturnType<typeof sound.parts>["loader"]>;
  const player = sound.parts().player as NonNullable<ReturnType<typeof sound.parts>["player"]>;
  const ctx = ctxOf(SEED);
  const world: World = emptyWorld(config, SEED, "live");
  world.room.fan.speed = 4;
  sound.system.init(world, ctx);
  const starts: { tick: number; source: FakeSource }[] = [];
  let isAway = false;
  for (tick = 1; tick <= o.total; tick++) {
    world.tick = tick;
    world.room.fan.angle += world.room.fan.speed / hz;
    world.room.radio = radioAt(SEED, tick, ctx.clock, config);
    if (world.room.radio.pieceId === null) world.room.radioQueue.nextAt = world.room.radio.since + Math.max(1, Math.round(radioGapSeconds() * hz));
    world.talk.started = [];
    sound.system.step(world, stillInputs(tick, config), tick, ctx);
    audio.advance(1 / hz);
    for (const [leave, back] of o.away ?? []) {
      if (tick === leave) {
        sound.standUp();
        isAway = true;
      }
      if (tick === back) {
        sound.sitDown();
        await settle();
        isAway = false;
      }
    }
    const before = audio.starts.length;
    if (!isAway) sound.system.draw?.(world, { ...live, tick, frame: -1 });
    await settle(12);
    for (const source of audio.starts.slice(before)) starts.push({ tick, source });
  }
  const of = (id: string, piece = 0) => starts.filter((s) => s.source.buffer !== null && s.source.buffer === loader.buffer(id, piece));
  const ticksOf = (url: string) => asked.filter((a) => a.url === url).map((a) => a.tick);
  return { sound, loader, player, starts, of, ticksOf, said };
};

describe("a failed fetch in a night, with the player leaving and coming back (B9255)", () => {
  it("the room's tone fails once: it is asked again a second on and starts at the place in its loop the night has come to", async () => {
    // Its first ask is at the load, before the night (tick 0): its second may be made from tick 60.
    const n = await night({ total: 200, fails: (url, nth) => url === ROOM && nth === 1 });
    expect(n.ticksOf(ROOM)).toEqual([0, 60]);
    const tone = n.of("bed.room_tone");
    expect(tone.length).toBe(1);
    // Asked in the frame of tick 60, here and decoded after it, started in the next frame.
    expect(tone[0].tick).toBe(61);
    expect(tone[0].source.loop).toBe(true);
    // SEEK: the bed's row is of tick 0 and is one tick old when read on time; the made-up loop runs 1 s to 7 s.
    expect(tone[0].source.started?.offset).toBeCloseTo(1 + (((61 - 0 - 1) / hz) % 6), 9);
    expect(tone[0].source.stopped).toBe(null);
    // The beds whose files came at once started in the first frame.
    for (const bed of ["bed.fan_motor", "bed.neon", "bed.street"]) expect(n.of(bed).map((s) => s.tick), bed).toEqual([1]);
    expect(n.loader.stats().failed).toBe(0);
    expect(n.player.stats().notLoaded).toBe(0);
  });

  it("the player stands up and sits down while it waits, and again after: no ask is added, and the tone starts once at each return", async () => {
    const n = await night({ total: 400, fails: (url, nth) => url === ROOM && nth === 1, away: [[20, 40], [200, 260]] });
    // Away at tick 20, back at 40, inside the wait: the second ask is still at tick 60 and there is no third.
    expect(n.ticksOf(ROOM)).toEqual([0, 60]);
    const tone = n.of("bed.room_tone");
    expect(tone.map((s) => s.tick)).toEqual([61, 260]);
    expect(tone[1].source.started?.offset).toBeCloseTo(1 + (((260 - 0 - 1) / hz) % 6), 9);
    // No file at all is asked of the site at either return.
    expect(n.ticksOf(ROOM).concat(n.ticksOf("audio/opus/sfx/bed.neon.1.ogg"))).toEqual([0, 60, 0]);
  });

  it("the radio's piece fails every time: three asks in the whole night, a second and then four apart, across a leaving and a return", async () => {
    const piece = radioAt(SEED, 1, ctxOf(SEED).clock, config).pieceId as string;
    const url = `audio/opus/music/${piece}.ogg`;
    const n = await night({ total: 1200, fails: (u) => u === url, away: [[100, 130], [500, 560]] });
    const at = n.ticksOf(url);
    expect(at.length).toBe(LOAD_ASKS);
    expect(at[1] - at[0]).toBe(ASK_AGAIN_SECONDS[0] * hz);
    expect(at[2] - at[1]).toBe(ASK_AGAIN_SECONDS[1] * hz);
    expect(n.loader.fileState(piece)).toBe("failed");
    expect(n.of(piece).length).toBe(0);
    expect(n.said.filter((t) => t.includes(piece))).toEqual([`${url} failed to load (the line dropped), asked 3 times: the game goes on without ${piece}`]);
    // The player says which file it passed over and that it failed (not: was not on the site).
    expect(n.player.stats().skipped.some((r) => r.id === piece && r.file === "failed")).toBe(true);
    expect(n.sound.statsLine()).toContain("1 failed to load after 3 asks each, 3 asks failed in all");
    // The beds went on as ever.
    for (const bed of ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street"]) expect(n.of(bed).map((s) => s.tick), bed).toEqual([1, 130, 560]);
  });
});

describe("what the browser's fetch answers: 'not on the site' only where the site says so (B9255)", () => {
  const bytes = new Uint8Array([1, 2, 3]).buffer;
  const answer = (status: number, type = "audio/ogg", body: () => Promise<ArrayBuffer> = async () => bytes) => ({ ok: status >= 200 && status < 300, status, headers: { get: (name: string) => (name.toLowerCase() === "content-type" ? type : null) }, arrayBuffer: body });
  const io = (o: Partial<SiteIo>): SiteIo => ({ packed: async () => null, looseAllowed: async () => true, fetch: async () => answer(200), ...o });
  it("bytes from a pack, or from the file itself", async () => {
    const asked: string[] = [];
    expect(await siteFetch(io({ packed: async () => bytes, fetch: async (u) => (asked.push(u), answer(200)) }))("a.ogg")).toBe(bytes);
    expect(asked).toEqual([]);
    expect(await siteFetch(io({}))("a.ogg")).toBe(bytes);
  });
  it("null (asked once): 404, 410, or the site's own page in the file's place", async () => {
    expect(await siteFetch(io({ fetch: async () => answer(404) }))("a.ogg")).toBe(null);
    expect(await siteFetch(io({ fetch: async () => answer(410) }))("a.ogg")).toBe(null);
    expect(await siteFetch(io({ fetch: async () => answer(200, "text/html; charset=utf-8") }))("a.ogg")).toBe(null);
  });
  it("a throw (asked again): the fetch failing, a body cut short, another status, a site in packs whose pack gave nothing", async () => {
    await expect(siteFetch(io({ fetch: async () => Promise.reject(new TypeError("Failed to fetch")) }))("a.ogg")).rejects.toThrow("Failed to fetch");
    await expect(siteFetch(io({ fetch: async () => answer(200, "audio/ogg", async () => Promise.reject(new TypeError("network error"))) }))("a.ogg")).rejects.toThrow("network error");
    await expect(siteFetch(io({ fetch: async () => answer(503) }))("a.ogg")).rejects.toThrow("the site answered 503");
    await expect(siteFetch(io({ fetch: async () => answer(500, "text/html") }))("a.ogg")).rejects.toThrow("the site answered 500");
    const asked: string[] = [];
    await expect(siteFetch(io({ looseAllowed: async () => false, fetch: async (u) => (asked.push(u), answer(200)) }))("a.ogg")).rejects.toThrow("no pack gave it");
    expect(asked).toEqual([]);
  });
});
