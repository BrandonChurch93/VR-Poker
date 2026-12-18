// A PAGE THAT SHUTS DOWN FOR GOOD, AND A PAGE THE BROWSER KEEPS (the lead's B11692, B11697 and B11703, Dec 18, 2026).
// Shut down for good (a pagehide that does not keep the page): the sound's loader and the packs start no download
// from then on, a first one or one asked again; what lands after is not decoded; nobody waits for ever on what
// will not come. Kept (pagehide persisted, then pageshow persisted): everything goes on, what the hiding
// interrupted is asked again, and what was given up has its asks once over.
// The site, the decoder, the clock and the timers are made up: no wall time is read and nobody here can hear. The
// pagehide and pageshow are the handlers src/core/packs.ts registered, called by hand: there is no browser here.
import { afterEach, describe, expect, it, vi } from "vitest";
import { canFetchLooseAudio, fetchPackedAudio, getFacesPack, onPageBroughtBack, pageShutDown, prefetchDeferredPacks, resetPackCaches, watchPageShutdown } from "../src/core/packs";
import { siteFetch } from "../src/sound/index";
import { ASK_AGAIN_SECONDS, createLoader, LOAD_ASKS, MANIFEST_URL } from "../src/sound/loader";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";

const WORDLESS = "F1.45";
const WORDLESS_FILE = "audio/opus/voice/F1.45.ogg";
const LINES = ["A1.01", "A1.02", "D2.01", "A1.03", "A1.04", "A1.05", "A1.06", "A1.07", "A1.08", "D2.02", "D2.03", "F1.08", "F1.45"];
const short = (u: string) => u.split("/").pop() as string;
const voice = (url: string) => url.includes("/voice/");
const loose = (url: string) => url.includes("/voice/") || url.includes("/sfx/") || url.includes("/music/");

type Page = { shut: boolean; hidden: boolean };
interface Made {
  fails?: (url: string, nth: number, page: Page) => boolean;
  held?: (url: string, nth: number) => boolean;
  letGo?: (page: Page) => boolean;
  /** Stands in for the made-up site's own fetch (the packs' rows). */
  fetchBytes?: (url: string) => Promise<ArrayBuffer | null>;
  /** True: this decode does not come back until the row lets it (`decoding`). `what` is the made-up file's own
   *  word of itself: a line is 1.5 s on one channel, a sound two channels, the probe 0.25 s. */
  heldDecode?: (what: { seconds: number; channels: number }) => boolean;
  /** The megabytes of decoded lines the loader may keep (0: every line stays as it came until it is wanted). */
  linesMb?: number;
}
const make = (o: Made = {}) => {
  const site = madeUpSite({ lines: LINES });
  const audio = new FakeAudio();
  const said: string[] = [];
  const clock = { at: 0 };
  const page: Page = { shut: false, hidden: false };
  const asked: string[] = [];
  const decoded: ArrayBuffer[] = [];
  const onTheWay: { url: string; go: () => void }[] = [];
  const asks = (url: string) => asked.filter((u) => u === url).length;
  const fetchBytes = async (url: string): Promise<ArrayBuffer | null> => {
    asked.push(url);
    const nth = asks(url);
    if (o.held?.(url, nth)) await new Promise<void>((go) => onTheWay.push({ url, go }));
    if (o.fails?.(url, nth, page)) throw new Error("the line dropped");
    return await (o.fetchBytes ?? site.fetchBytes)(url);
  };
  const decoding: { go: () => void; fail: () => void }[] = [];
  const decode = async (b: ArrayBuffer) => {
    decoded.push(b);
    const [, , seconds, channels] = new TextDecoder().decode(new Uint8Array(b)).split(" ");
    if (o.heldDecode?.({ seconds: Number(seconds), channels: Number(channels) })) await new Promise<void>((go, no) => decoding.push({ go, fail: () => no(new Error("the decoder closed")) }));
    return audio.decodeAudioData(b);
  };
  const loader = createLoader({ fetchBytes, decode, log: (t) => said.push(t), now: () => clock.at, letGo: () => (o.letGo ?? ((p: Page) => p.shut))(page) }, { decodedLineBytesPerSecond: audio.sampleRate * 4, ...(o.linesMb === undefined ? {} : { decodedLinesMb: o.linesMb }) });
  const carryAll = async (most = 5000) => {
    let carried = 0;
    while (onTheWay.length && carried < most) {
      onTheWay.shift()?.go();
      carried++;
      await settle();
    }
    return carried;
  };
  /** "ended" when the promise ends within the turns given, "still waiting" when it does not. */
  const ends = async (p: Promise<unknown>) => {
    let over = false;
    void p.then(() => (over = true));
    await settle(2000);
    return over ? "ended" : "still waiting";
  };
  const count = (s: string) => LINES.filter((id) => loader.fileState(id) === s).length;
  /** Lets every decode on its way come back (or fail), and those that start meanwhile. */
  const land = async (how: "go" | "fail" = "go") => {
    let landed = 0;
    while (decoding.length && landed < 5000) {
      decoding.shift()?.[how]();
      landed++;
      await settle();
    }
    return landed;
  };
  const SOUNDS = Object.keys(site.manifest.items).filter((id) => site.manifest.items[id]?.kind === "sound" || site.manifest.items[id]?.kind === "loop");
  /** What can be seen of the loader from outside: files loaded, buffers it gives, and what it said of a decode. */
  const seen = (ids: string[]) => ({
    loaded: ids.filter((id) => loader.fileState(id) === "loaded").length,
    buffers: ids.filter((id) => loader.buffer(id) !== undefined).length,
    undecodable: ids.filter((id) => loader.fileState(id) === "undecodable").length,
    saidOfDecode: said.filter((t) => t.includes("does not decode")).length,
  });
  return { site, loader, said, clock, page, asked, asks, onTheWay, carryAll, decoded, decoding, land, seen, SOUNDS, ends, count };
};

describe("the loader: while the page lives (the control)", () => {
  it("first play: a wordless sound wanted before its turn is the next file asked for, and loads on one ask", async () => {
    const m = make({ held: voice });
    m.loader.begin();
    await settle();
    const before = m.asked.length;
    expect(m.asks(WORDLESS_FILE), "the row needs F1.45 not yet asked for").toBe(0);
    m.loader.want([WORDLESS]);
    const p = m.loader.demand(WORDLESS);
    await settle();
    const next = m.asked[before];
    await m.carryAll();
    await p;
    expect(next, "the next request after the want").toBe(WORDLESS_FILE);
    expect({ state: m.loader.fileState(WORDLESS), asks: m.asks(WORDLESS_FILE) }).toEqual({ state: "loaded", asks: 1 });
  });

  it("a wordless file that failed once is asked again when its wait is over", async () => {
    const m = make({ fails: (url, nth) => url === WORDLESS_FILE && nth === 1 });
    m.loader.begin();
    await m.loader.idle();
    expect({ state: m.loader.fileState(WORDLESS), asks: m.asks(WORDLESS_FILE) }).toEqual({ state: "waiting", asks: 1 });
    m.clock.at = 1.01;
    m.loader.want([WORDLESS]);
    await m.loader.demand(WORDLESS);
    await m.loader.idle();
    expect({ state: m.loader.fileState(WORDLESS), asks: m.asks(WORDLESS_FILE) }).toEqual({ state: "loaded", asks: 2 });
  });

  it("brought back: a wordless file given up is asked for by nothing until it is wanted, not before the last wait is over, and then loads", async () => {
    const m = make({ fails: (url, nth) => url === WORDLESS_FILE && nth <= LOAD_ASKS });
    m.loader.begin();
    await m.loader.idle();
    for (const at of [1.01, 5.5]) {
      m.clock.at = at;
      m.loader.want([WORDLESS]);
      await m.loader.demand(WORDLESS);
      await m.loader.idle();
    }
    expect({ state: m.loader.fileState(WORDLESS), asks: m.asks(WORDLESS_FILE) }).toEqual({ state: "failed", asks: LOAD_ASKS });
    // A loader let go gives nothing back.
    m.page.shut = true;
    m.loader.broughtBack();
    expect(m.loader.fileState(WORDLESS)).toBe("failed");
    m.page.shut = false;
    const before = m.asked.length;
    m.loader.broughtBack();
    await settle();
    expect({ state: m.loader.fileState(WORDLESS), askedByTheBringingBack: m.asked.length - before }).toEqual({ state: "waiting", askedByTheBringingBack: 0 });
    m.loader.want([WORDLESS]);
    await m.loader.demand(WORDLESS);
    await settle();
    expect(m.asks(WORDLESS_FILE), "not asked before the wait of the last failed ask is over").toBe(LOAD_ASKS);
    m.clock.at = 10;
    m.loader.want([WORDLESS]);
    await m.loader.demand(WORDLESS);
    await m.loader.idle();
    expect({ state: m.loader.fileState(WORDLESS), asks: m.asks(WORDLESS_FILE) }).toEqual({ state: "loaded", asks: LOAD_ASKS + 1 });
  });
});

describe("the loader: the page shut down for good", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("a file whose load failed and waits to be asked again is asked for no more", async () => {
    const m = make({ fails: (url, nth) => url === WORDLESS_FILE && nth === 1 });
    m.loader.begin();
    await m.loader.idle();
    expect({ state: m.loader.fileState(WORDLESS), asks: m.asks(WORDLESS_FILE) }).toEqual({ state: "waiting", asks: 1 });
    const before = m.asked.length;
    m.page.shut = true;
    for (const at of [0.5, 1.01, 5.5, 30]) {
      m.clock.at = at;
      m.loader.want([WORDLESS]);
      m.loader.buffer(WORDLESS);
      await m.loader.demand(WORDLESS);
      await settle();
    }
    expect(m.asked.length - before, "requests made after the page shut down").toBe(0);
  });

  it("files on their way are interrupted: no other file is asked for, and idle() and buttonReady end though files are left in the queue", async () => {
    const m = make({ fails: (_u, _n, page) => page.shut, held: loose });
    m.loader.begin();
    await settle();
    const flying = m.onTheWay.length;
    const before = m.asked.length;
    m.page.shut = true;
    await m.carryAll();
    expect(flying, "the row needs files on their way").toBeGreaterThan(0);
    expect(m.loader.stats().waiting, "the row needs files left in the queue").toBeGreaterThan(0);
    expect(m.asked.length - before, "requests made after the page shut down").toBe(0);
    expect({ idle: await m.ends(m.loader.idle()), button: await m.ends(m.loader.buttonReady) }).toEqual({ idle: "ended", button: "ended" });
    expect(m.said, "nothing is said of a file the shutdown interrupted").toEqual([]);
  });

  it("files on their way that come WHOLE after the shutdown are not decoded and set off no request", async () => {
    const m = make({ held: voice });
    m.loader.begin();
    await settle();
    const flying = m.onTheWay.map((w) => short(w.url).replace(".ogg", ""));
    const before = m.asked.length;
    const decodedBefore = m.decoded.length;
    m.page.shut = true;
    await m.carryAll();
    expect(flying.length, "the row needs files on their way").toBeGreaterThan(0);
    expect({ requests: m.asked.length - before, decodes: m.decoded.length - decodedBefore, idle: await m.ends(m.loader.idle()) }).toEqual({ requests: 0, decodes: 0, idle: "ended" });
    expect(flying.map((id) => m.loader.fileState(id)).filter((s) => s === "loaded" || s === "fetched"), "none of them is kept").toEqual([]);
  });

  it("a file never asked for is not asked for after the shutdown, by want, buffer, demand or begin, and its demand ends", async () => {
    const m = make();
    await m.loader.start();
    const before = m.asked.length;
    m.page.shut = true;
    m.loader.want([WORDLESS, "bed.room_tone"]);
    m.loader.buffer(WORDLESS);
    const demand = await m.ends(m.loader.demand(WORDLESS));
    m.loader.begin();
    await settle();
    expect(m.asked.length - before, "requests made after the page shut down").toBe(0);
    expect({ demand, idle: await m.ends(m.loader.idle()), button: await m.ends(m.loader.buttonReady) }).toEqual({ demand: "ended", idle: "ended", button: "ended" });
  });

  it("a start waiting for its last ask of the list makes no ask when its timer comes after the shutdown, and leaves no timer", async () => {
    vi.useFakeTimers();
    const m = make({ fails: (url) => url === MANIFEST_URL });
    const started = m.loader.start();
    await settle();
    expect({ asks: m.asks(MANIFEST_URL), timers: vi.getTimerCount() }, "asked twice at once, then the wait").toEqual({ asks: 2, timers: 1 });
    m.page.shut = true;
    await vi.advanceTimersByTimeAsync((ASK_AGAIN_SECONDS[ASK_AGAIN_SECONDS.length - 1] ?? 0) * 1000);
    const start = await started;
    expect({ asks: m.asks(MANIFEST_URL), timers: vi.getTimerCount(), state: start.state, button: await m.ends(m.loader.buttonReady), said: m.said }).toEqual({ asks: 2, timers: 0, state: "nothing-shipped", button: "ended", said: [] });
  });
});

// The packs, in the shape of tests/page.packed-audio-recovery.test.ts, with a second audio pack.
const first = "audio/opus/voice/A1.01.ogg";
const second = "audio/opus/voice/A1.02.ogg";
const catalog = "packs/index.json";
const bin1 = "packs/audio-1.bin";
const bin2 = "packs/audio-2.bin";
const faces = "packs/face.json";
const packs = ["packs/probe.bin", bin1, bin2];
const index = { v: 1, packs, firstLoadPacks: 3, entries: { "audio/opus/decode-test.ogg": [0, 0, 1], [first]: [1, 0, 2], [second]: [2, 0, 2] } };
const manifest = { v: 1, compact: true, faces, facesLater: "packs/later.json", audioPacks: packs, audioIndex: catalog, sizes: { [bin1]: 2, [bin2]: 2, [packs[0]]: 1 } };
type Fault = (file: string, attempt: number) => Response | Promise<Response> | undefined;
const host = (fault: Fault = () => undefined, served: (file: string) => Response | undefined = () => undefined) => {
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  const heard: Record<string, (e: { persisted?: boolean }) => void> = {};
  vi.stubGlobal("addEventListener", (type: string, fn: (e: { persisted?: boolean }) => void) => {
    heard[type] = fn;
  });
  const calls: { file: string; cache?: RequestCache }[] = [];
  const forFile = (file: string) => calls.filter((c) => c.file === file);
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const file = url.replace(/^\.\//, "");
    calls.push({ file, cache: init?.cache });
    const answer = (await fault(file, forFile(file).length)) ?? served(file);
    if (answer) return answer;
    if (file === "packs/manifest.json") return Response.json(manifest);
    if (file === catalog) return Response.json(index);
    if (file === bin1) return new Response(Uint8Array.of(20, 21));
    if (file === bin2) return new Response(Uint8Array.of(22, 23));
    return new Response("", { status: 404 });
  });
  watchPageShutdown();
  return { calls, forFile, hide: (persisted: boolean) => heard.pagehide?.({ persisted }), show: (persisted: boolean) => heard.pageshow?.({ persisted }) };
};
const bytesOf = async (name: string) => {
  const data = await fetchPackedAudio(name);
  return data && Array.from(new Uint8Array(data));
};
/** A request on its way that the test ends as an interrupted one. */
const onItsWay = () => {
  let drop: () => void = () => {};
  const answer = new Promise<Response>((_, no) => (drop = () => no(new TypeError("interrupted"))));
  return { answer, drop: () => drop() };
};
const clearPage = () => {
  resetPackCaches();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
};

describe("the packs: the page shut down for good", () => {
  afterEach(clearPage);

  it("CONTROL, the page alive: a pack interrupted twice is asked again after its wait and comes", async () => {
    let time = 1;
    vi.spyOn(performance, "now").mockImplementation(() => time);
    const h = host((file, n) => {
      if (file === bin1 && n <= 2) throw new TypeError("interrupted");
      return undefined;
    });
    expect(await bytesOf(first)).toBe(null);
    expect(h.forFile(bin1)).toHaveLength(2);
    time += 1000;
    expect(await bytesOf(first)).toEqual([20, 21]);
    expect(h.forFile(bin1)).toHaveLength(3);
  });

  it("a pack interrupted earlier, its wait over after the shutdown, is asked for no more", async () => {
    let time = 1;
    vi.spyOn(performance, "now").mockImplementation(() => time);
    const h = host((file, n) => {
      if (file === bin1 && n <= 2) throw new TypeError("interrupted");
      return undefined;
    });
    expect(await bytesOf(first)).toBe(null);
    h.hide(false);
    expect(pageShutDown()).toBe(true);
    const before = h.calls.length;
    time += 1000;
    expect(await bytesOf(first)).toBe(null);
    time += 4000;
    expect(await bytesOf(first)).toBe(null);
    expect(h.calls.length - before, "requests made after the page shut down").toBe(0);
  });

  it("a pack on its way that the shutdown interrupts is not asked for again at once", async () => {
    const way = onItsWay();
    const h = host((file, n) => (file === bin1 && n === 1 ? way.answer : undefined));
    const asked = bytesOf(first);
    await settle();
    expect(h.forFile(bin1), "the pack is on its way").toHaveLength(1);
    h.hide(false);
    const before = h.calls.length;
    way.drop();
    expect(await asked).toBe(null);
    expect(h.calls.length - before, "requests made after the page shut down").toBe(0);
  });

  it("a pack never asked for is not asked for after the shutdown", async () => {
    const h = host();
    expect(await bytesOf(first)).toEqual([20, 21]);
    h.hide(false);
    const before = h.calls.length;
    expect(await bytesOf(second)).toBe(null);
    expect(h.calls.length - before, "requests made after the page shut down").toBe(0);
  });

  it("where nothing was asked before it, no manifest, index, pack or prefetch is asked for after the shutdown", async () => {
    const h = host();
    h.hide(false);
    expect(pageShutDown()).toBe(true);
    expect(await bytesOf(first)).toBe(null);
    prefetchDeferredPacks();
    await settle();
    expect(h.calls.map((c) => c.file), "requests made after the page shut down").toEqual([]);
  });

  it("the first faces file on its way that the shutdown interrupts is not asked for again, and none is asked for anew", async () => {
    const way = onItsWay();
    const h = host((file, n) => (file === faces && n === 1 ? way.answer : undefined));
    const asked = getFacesPack();
    await settle();
    expect(h.forFile(faces), "the faces file is on its way").toHaveLength(1);
    h.hide(false);
    const before = h.calls.length;
    way.drop();
    expect(await asked).toBe(null);
    expect(await getFacesPack()).toBe(null);
    expect(h.calls.length - before, "requests made after the page shut down").toBe(0);
  });
});

describe("the packs and the loader: a page the browser keeps (back-forward cache)", () => {
  afterEach(clearPage);

  it("a pack the hiding interrupts is asked again at once and comes; a pack never asked for is asked for after the return", async () => {
    const way = onItsWay();
    const h = host((file, n) => (file === bin1 && n === 1 ? way.answer : undefined));
    const asked = bytesOf(first);
    await settle();
    h.hide(true);
    expect(pageShutDown()).toBe(false);
    way.drop();
    expect(await asked).toEqual([20, 21]);
    h.show(true);
    expect(await bytesOf(second)).toEqual([22, 23]);
    expect(h.forFile(bin1).map((c) => c.cache)).toEqual([undefined, "reload"]);
    expect(h.forFile(bin2)).toHaveLength(1);
  });

  it("a pack that failed twice while the page was hidden is asked again after the return, when its wait is over, and comes", async () => {
    let time = 1;
    vi.spyOn(performance, "now").mockImplementation(() => time);
    const h = host((file, n) => {
      if (file === bin1 && n <= 2) throw new TypeError("interrupted");
      return undefined;
    });
    h.hide(true);
    expect(await bytesOf(first)).toBe(null);
    h.show(true);
    expect(pageShutDown()).toBe(false);
    expect(await bytesOf(first), "not before its wait is over").toBe(null);
    expect(h.forFile(bin1)).toHaveLength(2);
    time += 1000;
    expect(await bytesOf(first)).toEqual([20, 21]);
    expect(h.forFile(bin1)).toHaveLength(3);
  });

  it("the loader on the packs' own page state: kept, the files the hiding interrupted are asked again and the whole queue loads; shut for good, it stops", async () => {
    const run = async (persisted: boolean) => {
      const h = host();
      const m = make({ fails: (url, nth, page) => page.hidden && nth === 1 && voice(url), held: voice, letGo: () => pageShutDown() });
      onPageBroughtBack(() => m.loader.broughtBack());
      m.loader.begin();
      await settle();
      const flying = m.onTheWay.length;
      m.page.hidden = true;
      h.hide(persisted);
      const before = m.asked.length;
      // The files on their way are interrupted; nothing else is carried while the page is hidden.
      for (let i = flying; i > 0; i--) m.onTheWay.shift()?.go();
      await settle();
      m.page.hidden = false;
      if (persisted) h.show(true);
      for (const at of [1.01, 2.1, 3.2, 4.3, 5.4, 6.5, 7.6, 8.7]) {
        m.clock.at = at;
        if (!pageShutDown()) m.loader.want(LINES.filter((id) => m.loader.fileState(id) === "waiting").slice(0, 1));
        await m.carryAll();
      }
      const out = { shut: pageShutDown(), flying, after: m.asked.length - before, waiting: m.count("waiting"), failed: m.count("failed"), come: m.count("loaded") + m.count("fetched"), idle: await m.ends(m.loader.idle()) };
      clearPage();
      return out;
    };
    const kept = await run(true);
    expect(kept.after, "a kept page goes on asking").toBeGreaterThan(0);
    expect(kept).toEqual({ shut: false, flying: 4, after: kept.after, waiting: 0, failed: 0, come: LINES.length, idle: "ended" });
    expect(await run(false)).toEqual({ shut: true, flying: 4, after: 0, waiting: LINES.length, failed: 0, come: 0, idle: "ended" });
  });

  it("the loader on the packs' own page state: a wordless file given up while the page was hidden has its asks once over at the return, and comes", async () => {
    const h = host();
    const m = make({ fails: (url, _nth, page) => page.hidden && url === WORDLESS_FILE, letGo: () => pageShutDown() });
    onPageBroughtBack(() => m.loader.broughtBack());
    m.page.hidden = true;
    h.hide(true);
    m.loader.begin();
    await m.loader.idle();
    for (const at of [1.01, 5.5]) {
      m.clock.at = at;
      m.loader.want([WORDLESS]);
      await m.loader.demand(WORDLESS);
      await m.loader.idle();
    }
    expect({ state: m.loader.fileState(WORDLESS), asks: m.asks(WORDLESS_FILE) }).toEqual({ state: "failed", asks: LOAD_ASKS });
    m.page.hidden = false;
    const before = m.asked.length;
    h.show(true);
    await settle();
    expect({ state: m.loader.fileState(WORDLESS), askedByTheReturn: m.asked.length - before }).toEqual({ state: "waiting", askedByTheReturn: 0 });
    m.clock.at = 10;
    m.loader.want([WORDLESS]);
    await m.loader.demand(WORDLESS);
    await m.loader.idle();
    expect({ state: m.loader.fileState(WORDLESS), asks: m.asks(WORDLESS_FILE), shut: pageShutDown() }).toEqual({ state: "loaded", asks: LOAD_ASKS + 1, shut: false });
  });
});

describe("a pack that comes empty, cut short or interrupted never reaches the decoder", () => {
  afterEach(clearPage);

  it.each(["empty", "cut short", "too long", "interrupted", "503"])("%s: no file of it is decoded or called missing or undecodable; when the pack comes whole, every file loads", async (problem) => {
    let time = 1;
    vi.spyOn(performance, "now").mockImplementation(() => time);
    // The made-up site's files, packed: the two probes in the first pack, every other file in the second.
    const site = madeUpSite({ lines: LINES });
    const bytesOfFile = (url: string) => {
      const f = site.files[url];
      return Uint8Array.from(typeof f === "string" ? new TextEncoder().encode(f) : new Uint8Array(f as ArrayBuffer));
    };
    const urls = Object.keys(site.files).filter((u) => u !== MANIFEST_URL);
    const groups = [urls.filter((u) => /\/probe\./.test(u)), urls.filter((u) => !/\/probe\./.test(u))];
    const names = ["packs/probe.bin", bin1];
    const entries: Record<string, [number, number, number]> = {};
    const bins = groups.map((group, i) => {
      const parts = group.map(bytesOfFile);
      const bin = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
      let at = 0;
      group.forEach((url, k) => {
        entries[url] = [i, at, parts[k].length];
        bin.set(parts[k], at);
        at += parts[k].length;
      });
      return bin;
    });
    const packManifest = { ...manifest, audioPacks: names, sizes: { [names[0]]: bins[0].length, [bin1]: bins[1].length } };
    const whole = bins[1];
    const h = host(
      (file, n) => {
        if (file !== bin1 || n > 2) return undefined;
        if (problem === "interrupted") throw new TypeError("interrupted");
        if (problem === "503") return new Response("", { status: 503 });
        if (problem === "empty") return new Response("");
        if (problem === "cut short") return new Response(whole.slice(0, Math.floor(whole.length / 2)));
        return new Response(Uint8Array.from([...whole, 1]));
      },
      (file) => {
        if (file === MANIFEST_URL) return new Response(bytesOfFile(MANIFEST_URL));
        if (file === "packs/manifest.json") return Response.json(packManifest);
        if (file === catalog) return Response.json({ v: 1, packs: names, firstLoadPacks: 2, entries });
        if (file === names[0]) return new Response(bins[0]);
        if (file === bin1) return new Response(whole);
        return undefined;
      },
    );
    const m = make({ fetchBytes: siteFetch({ packed: fetchPackedAudio, looseAllowed: canFetchLooseAudio, fetch: (url) => fetch(url) }) });
    m.loader.begin();
    await m.loader.idle();
    const wholeFile = (b: ArrayBuffer) => urls.some((u) => { const f = bytesOfFile(u); const g = new Uint8Array(b); return f.length === g.length && f.every((v, i) => v === g[i]); });
    const s = m.loader.stats();
    // The pack did not come (asked twice, as every pack is): only the probe was decoded, and every file waits.
    expect(h.forFile(bin1)).toHaveLength(2);
    expect({ decodes: m.decoded.length, loaded: s.loaded, fetched: s.fetched, missing: s.missing, undecodable: s.undecodable, failed: s.failed }).toEqual({ decodes: 1, loaded: 0, fetched: 0, missing: 0, undecodable: 0, failed: 0 });
    expect(m.said.filter((t) => /does not decode|not on the site/.test(t))).toEqual([]);
    // Its wait over, the pack comes whole.
    time += 1000;
    for (const at of [1.01, 2.1, 3.2]) {
      m.clock.at = at;
      m.loader.want([WORDLESS]);
      await m.loader.idle();
    }
    const t = m.loader.stats();
    expect(h.forFile(bin1)).toHaveLength(3);
    expect({ come: m.count("loaded") + m.count("fetched"), waiting: t.waiting, missing: t.missing, undecodable: t.undecodable, failed: t.failed }).toEqual({ come: LINES.length, waiting: 0, missing: 0, undecodable: 0, failed: 0 });
    expect(m.decoded.length).toBeGreaterThan(1);
    expect(m.decoded.every(wholeFile), "every decode was given a whole file of the site").toBe(true);
  });
});

// B11716: shutdown while a decoder is working, or between fetching a probe and handing it to the decoder.
describe("the decoder: a decode on its way when the page shuts down for good", () => {
  const isLine = (w: { seconds: number; channels: number }) => w.channels === 1 && w.seconds === 1.5;
  const isSound = (w: { seconds: number; channels: number }) => w.channels === 2;
  const isProbe = (w: { seconds: number; channels: number }) => w.seconds === 0.25;
  const NONE = { loaded: 0, buffers: 0, undecodable: 0, saidOfDecode: 0 };

  it("the control: on a living page the same decodes come back and their files are loaded", async () => {
    const m = make({ heldDecode: (w) => isLine(w) || isSound(w) });
    m.loader.begin();
    await settle();
    expect(m.decoding.length, "decodes on their way").toBeGreaterThan(0);
    await m.land();
    await m.loader.idle();
    expect({ lines: m.seen(LINES), sounds: m.seen(m.SOUNDS).loaded }).toEqual({ lines: { loaded: LINES.length, buffers: LINES.length, undecodable: 0, saidOfDecode: 0 }, sounds: m.SOUNDS.length });
  });

  it("a line's decode that comes back after the shutdown gives no loaded line and no buffer, and nothing follows it", async () => {
    const m = make({ heldDecode: isLine });
    m.loader.begin();
    await settle();
    const onTheWay = m.decoding.length;
    expect(onTheWay, "line decodes on their way at the shutdown").toBeGreaterThan(0);
    expect(m.seen(LINES), "before the shutdown").toEqual(NONE);
    m.page.shut = true;
    const [asks, decodes] = [m.asked.length, m.decoded.length];
    expect(await m.land(), "decodes that came back after it").toBe(onTheWay);
    expect({ ...m.seen(LINES), requests: m.asked.length - asks, decodesStarted: m.decoded.length - decodes }).toEqual({ ...NONE, requests: 0, decodesStarted: 0 });
    expect(await m.ends(m.loader.idle()), "idle()").toBe("ended");
  });

  it("a sound's decode that comes back after the shutdown gives no loaded sound and no buffer", async () => {
    const m = make({ heldDecode: isSound });
    m.loader.begin();
    await settle();
    const onTheWay = m.decoding.length;
    expect(onTheWay, "sound decodes on their way at the shutdown").toBeGreaterThan(0);
    m.page.shut = true;
    const [asks, decodes] = [m.asked.length, m.decoded.length];
    expect(await m.land()).toBe(onTheWay);
    expect({ ...m.seen(m.SOUNDS), requests: m.asked.length - asks, decodesStarted: m.decoded.length - decodes }).toEqual({ ...NONE, requests: 0, decodesStarted: 0 });
    expect(await m.ends(m.loader.idle()), "idle()").toBe("ended");
    expect(await m.ends(m.loader.buttonReady), "buttonReady").toBe("ended");
  });

  it("a decode that FAILS after the shutdown (a decoder closed under it) is not written down as a file that does not decode", async () => {
    const m = make({ heldDecode: (w) => isLine(w) || isSound(w) });
    m.loader.begin();
    await settle();
    expect(m.decoding.length).toBeGreaterThan(0);
    m.page.shut = true;
    await m.land("fail");
    expect({ lines: m.seen(LINES), sounds: m.seen(m.SOUNDS) }).toEqual({ lines: NONE, sounds: NONE });
    expect(await m.ends(m.loader.idle()), "idle()").toBe("ended");
  });

  it("a line fetched and not yet decoded is given to no decoder after the shutdown, by want or by demand", async () => {
    const m = make({ linesMb: 0 });
    m.loader.begin();
    await m.loader.idle();
    expect(m.count("fetched"), "lines kept as they came").toBe(LINES.length);
    m.page.shut = true;
    const decodes = m.decoded.length;
    m.loader.want(["A1.01", "D2.02"]);
    const p = m.loader.demand("A1.02");
    await settle();
    expect(await m.ends(p), "the demand").toBe("ended");
    expect({ ...m.seen(LINES), decodesStarted: m.decoded.length - decodes }).toEqual({ ...NONE, decodesStarted: 0 });
  });

  it("the start's probe: its decode that comes back after the shutdown does not make a start that is ready", async () => {
    const m = make({ heldDecode: isProbe });
    const start = m.loader.start();
    await settle();
    expect(m.decoding.length, "the probe's decode on its way").toBe(1);
    m.page.shut = true;
    const asks = m.asked.length;
    await m.land();
    const r = await start;
    expect({ state: r.state, set: r.set, requests: m.asked.length - asks }).toEqual({ state: "nothing-shipped", set: null, requests: 0 });
    expect(await m.ends(m.loader.buttonReady), "buttonReady").toBe("ended");
  });

  it.each(["manifest", "probe"] as const)("drops a late %s before parsing or decoding it", async (part) => {
    const m = make({ held: (url) => part === "manifest" ? url === MANIFEST_URL : url !== MANIFEST_URL });
    const start = m.loader.start();
    await settle();
    expect(m.onTheWay).toHaveLength(1);
    m.page.shut = true;
    const asks = m.asked.length;
    await m.carryAll();
    expect(await start).toMatchObject({ state: "nothing-shipped", set: null, probes: [] });
    expect({ requests: m.asked.length - asks, decoded: m.decoded.length, warnings: m.said }).toEqual({ requests: 0, decoded: 0, warnings: [] });
    if (part === "manifest") expect(m.loader.manifest().items).toEqual({});
    expect(await m.ends(m.loader.buttonReady)).toBe("ended");
    expect(await m.ends(m.loader.idle())).toBe("ended");
  });
});
