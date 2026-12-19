// B12949 (talk_builder, a trial over S9, not landed). The seat tester's finding: the sound pack that holds the
// room's beds was refused (404) five times and came whole at the sixth request. One bed had spent its three asks
// by then ("failed": the game goes on without it), and stayed silent for the visit beside the other beds, which
// were read from that same pack. The trial: a file given up is taken up again, once, when its own pack comes
// whole for another file of it; it is then read from the pack in hand (no request), and the player's own rule
// (a kept loop whose file the loader takes up again) starts the bed once.
//
// PART 1. REAL: src/sound/index.ts, the loader, the player, src/core/packs.ts. MADE UP: the site (the made-up
// night's files, laid in packs here), the audio, the browser's frames, the clocks, the night's rows.
// PART 2. REAL: the loader alone. MADE UP: the site, and the answer to "are these two files in separate packs".
// Nothing waits on a real clock. Nobody here can hear: "started" is a made-up source told to start.
import { afterEach, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { resetPackCaches } from "../src/core/packs";
import { emptyWorld, type SoundEvent, type World } from "../src/core/world";
import { createSound } from "../src/sound/index";
import { createLoader, LOAD_ASKS } from "../src/sound/loader";
import { FakeAudio, settle, type FakeBuffer } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";

const hz = clockNumbers(config).tickHz;
const BEDS = ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street"];
const MAN = "packs/manifest.json";
const IDX = "packs/audio-index.json";
/** The packs of the made-up site: each set's probe alone, the beds and the fan's ticks together (as the stage's
 *  first pack holds them), two plain sounds apart, the rest. */
const PROBE1 = "packs/probe-1.bin", BEDS1 = "packs/beds-1.bin", APART1 = "packs/apart-1.bin", REST1 = "packs/rest-1.bin", PROBE2 = "packs/probe-2.bin", REST2 = "packs/rest-2.bin";
const packOf = (name: string): string => {
  if (name.startsWith("audio/mp3/")) return name.includes("/probe.") ? PROBE2 : REST2;
  if (name.includes("/probe.")) return PROBE1;
  if (/\/sfx\/(bed\.|fan\.tick\.)/.test(name)) return BEDS1;
  if (/\/sfx\/(cards\.deal|money\.push)\./.test(name)) return APART1;
  return REST1;
};
type How = "ok" | "404" | "hold";
interface Sent { file: string; at: number; said: string; over: boolean; whole(): void }
const flush = () => new Promise<void>((go) => setImmediate(go));
const text = (o: unknown) => new TextEncoder().encode(JSON.stringify(o));

const host = async (how: Partial<Record<string, How[]>>, o: { spoil?: string[] } = {}) => {
  const site = madeUpSite({ music: [] });
  const packs = [PROBE1, BEDS1, APART1, REST1, PROBE2, REST2];
  const parts: Record<string, Uint8Array[]> = {};
  const sizes: Record<string, number> = {};
  const entries: Record<string, [number, number, number]> = {};
  for (const [name, bytes] of Object.entries(site.files)) {
    if (typeof bytes === "string") continue;
    const pack = packOf(name);
    // A file that will not decode: the same length, not a sound.
    const body = o.spoil?.some((id) => name.includes(`/sfx/${id}.`)) ? new Uint8Array(bytes.byteLength).fill(120) : new Uint8Array(bytes);
    entries[name] = [packs.indexOf(pack), sizes[pack] ?? 0, body.length];
    (parts[pack] ??= []).push(body);
    sizes[pack] = (sizes[pack] ?? 0) + body.length;
  }
  const BYTES: Record<string, Uint8Array<ArrayBuffer>> = { "audio/manifest.json": new TextEncoder().encode(site.files["audio/manifest.json"] as string) };
  for (const pack of packs) { const all = new Uint8Array(sizes[pack]); let at = 0; for (const p of parts[pack]) { all.set(p, at); at += p.length; } BYTES[pack] = all; }
  BYTES[MAN] = text({ v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json", audioPacks: packs, audioIndex: IDX, sizes: {} });
  BYTES[IDX] = text({ v: 1, packs, firstLoadPacks: 4, entries });

  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  const heard: Record<string, ((e: { persisted?: boolean }) => void) | undefined> = {};
  vi.stubGlobal("addEventListener", (type: string, fn: (e: { persisted?: boolean }) => void) => { heard[type] = fn; });
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  const perf = { ms: 1000 };
  vi.spyOn(performance, "now").mockImplementation(() => perf.ms);
  const clock = { now: 0 };
  let queue: (() => void)[] = [];
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => { queue.push(f); return queue.length; });
  vi.stubGlobal("cancelAnimationFrame", () => { queue = []; });
  const sent: Sent[] = [];
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    const file = String(url).replace(/^\.\//, "");
    const all = BYTES[file];
    const ways = how[file] ?? [];
    const way: How = ways[Math.min(sent.filter((x) => x.file === file).length, ways.length - 1)] ?? "ok";
    if (!all || way === "404") { sent.push({ file, at: clock.now, said: "404", over: true, whole: () => {} }); return Promise.resolve(new Response("", { status: 404 })); }
    return new Promise<Response>((answer, refuse) => {
      const s: Sent = { file, at: clock.now, said: "open", over: false, whole: () => { if (s.over) return; s.over = true; s.said = "whole"; answer(new Response(all)); } };
      init?.signal?.addEventListener("abort", () => { if (s.over) return; s.over = true; s.said = "stopped"; refuse(new DOMException("The operation was aborted.", "AbortError")); });
      sent.push(s);
      if (way === "ok") s.whole();
    });
  });
  const said: string[] = [];
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, now: () => clock.now, log: (t: string) => { said.push(t); } }, { shipped: true });
  let start: { state: string; set: string | null } | null = null;
  void sound.prepare().then((s: { state: string; set: string | null }) => { start = s; });
  let world: World | null = null;
  const frames = async (seconds: number, until?: () => boolean) => {
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      clock.now += 1 / 60;
      perf.ms += 1000 / 60;
      audio.advance(1 / 60);
      vi.advanceTimersByTime(1000 / 60);
      const q = queue; queue = []; for (const f of q) f();
      const player = sound.parts().player;
      if (world && player) { world.tick = Math.round(clock.now * hz); player.sync(world); }
      await flush();
      if (until?.()) break;
    }
    await flush();
  };
  const loader = () => sound.parts().loader as NonNullable<ReturnType<typeof sound.parts>["loader"]>;
  const add = (row: Partial<SoundEvent> & { id: string }) => void (world as World).sound.events.push({ action: "play", kind: "sound", at: null, source: "room", gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, tick: (world as World).tick + 1, ...row });
  /** The start, then the seat one second after it; the four beds' rows and one plain sound of the beds' pack (a fan's tick) are read then. */
  const seat = async () => {
    await frames(60, () => start !== null);
    await frames(1);
    const sat = sound.sitDown();
    world = emptyWorld(config, 1987, "live");
    world.tick = Math.round(clock.now * hz);
    for (const id of BEDS) add({ id, loop: true, key: `the bed ${id}` });
    add({ id: "fan.tick" });
    return sat;
  };
  const startsOf = (seconds: number) => audio.starts.filter((s) => Math.abs((s.buffer as FakeBuffer).duration - seconds) < 1e-6).length;
  const see = () => ({
    start: (start as { state: string; set: string | null } | null)?.state ?? "not yet", set: (start as { set: string | null } | null)?.set ?? null,
    beds: BEDS.map((id) => loader().fileState(id, 0)), bedPack: sent.filter((s) => s.file === BEDS1).map((s) => `${Math.round(s.at * 100) / 100} ${s.said}`),
    apartPack: sent.filter((s) => s.file === APART1).length, deal: loader().fileState("cards.deal", 0), tick: loader().fileState("fan.tick", 0),
    bedsStarted: startsOf(8), ticksStarted: startsOf(0.4), failed: loader().stats().failed,
    without: said.filter((t) => /asked \d+ times: the game goes on without/.test(t)).map((t) => t.replace(/^.*without /, "")), undecoded: said.filter((t) => /does not decode/.test(t)).length,
    requests: sent.length,
  });
  return { sent, frames, seat, see, sound, said, of: (file: string) => sent.filter((s) => s.file === file), shut: () => heard.pagehide?.({ persisted: false }) };
};

afterEach(() => {
  resetPackCaches();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const FIVE: How[] = ["404", "404", "404", "404", "404", "ok"];

describe("B12949, part 1: the beds' pack refused five times, whole at the sixth request", () => {
  it("every bed is loaded and started once; the sixth request is the last; the bed that was given up is read from the pack in hand", async () => {
    const h = await host({ [BEDS1]: FIVE });
    expect(await h.seat()).toBe(true);
    await h.frames(40);
    const at40 = h.see();
    console.log("B12949 five then whole " + JSON.stringify(at40));
    expect([at40.start, at40.set]).toEqual(["ready", "first"]);
    // The fault itself is in the trace: a bed did spend its three asks before the pack came.
    expect(at40.without.length).toBeGreaterThanOrEqual(1);
    for (const id of at40.without) expect(BEDS).toContain(id);
    // Every other pack of the set was asked for once, and the other set's not at all.
    expect([PROBE1, APART1, REST1, PROBE2, REST2].map((f) => h.of(f).length)).toEqual([1, 1, 1, 0, 0]);
    expect(at40.bedPack.map((r) => r.split(" ")[1])).toEqual(["404", "404", "404", "404", "404", "whole"]);
    expect(at40.beds).toEqual(["loaded", "loaded", "loaded", "loaded"]);
    expect(at40.failed).toBe(0);
    expect(at40.bedsStarted).toBe(4);
    // The plain sound of that pack whose moment passed while the pack was refused is not played late.
    expect(at40.tick).toBe("loaded");
    expect(at40.ticksStarted).toBe(0);
    // Two minutes more: no request, no second start of a bed.
    await h.frames(120);
    const end = h.see();
    expect(end.requests).toBe(at40.requests);
    expect(end.bedsStarted).toBe(4);
    expect(end.ticksStarted).toBe(0);
    expect(end.without).toEqual(at40.without);
    // What the console says: each bed given up is told once, and then told once that it is asked for once more.
    const lines = h.said.filter((x) => /bed\./.test(x));
    for (const id of at40.without) {
      const gave = lines.findIndex((x) => x.includes(`the game goes on without ${id}`));
      const back = lines.findIndex((x) => x.includes(`is asked for once more`) && x.includes(`(${id} was given up before)`));
      expect(gave).toBeGreaterThanOrEqual(0);
      expect(back).toBeGreaterThan(gave);
      expect(lines.filter((x) => x.includes(`(${id} was given up before)`)).length).toBe(1);
    }
    expect(lines.length).toBe(2 * at40.without.length);
  });

  it("a bed that does not decode: taken up or not, it is told once, never started, never asked for again", async () => {
    const h = await host({ [BEDS1]: FIVE }, { spoil: BEDS });
    expect(await h.seat()).toBe(true);
    await h.frames(60);
    const mid = h.see();
    await h.frames(120);
    const end = h.see();
    console.log("B12949 no decode " + JSON.stringify(end));
    expect(end.beds).toEqual(["undecodable", "undecodable", "undecodable", "undecodable"]);
    expect(end.undecoded).toBe(4);
    expect(end.bedsStarted).toBe(0);
    expect(end.bedPack.length).toBe(6);
    expect(end.requests).toBe(mid.requests);
  });

  it("the page is left for good while the sixth request is on its way: its answer takes nothing up and starts nothing", async () => {
    const h = await host({ [BEDS1]: ["404", "404", "404", "404", "404", "hold"] });
    expect(await h.seat()).toBe(true);
    await h.frames(60, () => h.of(BEDS1).length === 6);
    await h.frames(1);
    const before = h.see();
    expect(before.without.length).toBeGreaterThanOrEqual(1);
    h.shut();
    h.of(BEDS1)[5].whole();
    await h.frames(60);
    const end = h.see();
    console.log("B12949 left " + JSON.stringify(end));
    expect(end.beds.filter((s) => s === "loaded")).toEqual([]);
    for (const id of before.without) expect(end.beds[BEDS.indexOf(id)]).toBe("failed");
    expect(end.bedsStarted).toBe(0);
    expect(end.requests).toBe(before.requests);
  });
});

describe("B12949, part 2: the loader alone", () => {
  const X = "audio/opus/sfx/bed.room_tone.1.ogg", Y = "audio/opus/sfx/bed.fan_motor.1.ogg", Z = "audio/opus/sfx/bed.neon.1.ogg";
  const setOf = (url: string) => url.split("/")[1];
  /** room_tone's file fails at every ask; fan_motor's and neon's are held on their way until let go. */
  const bench = async (apart: (a: string, b: string) => boolean | Promise<boolean>, o: { letGo?: () => boolean } = {}) => {
    const site = madeUpSite({ sounds: ["bed.room_tone", "bed.fan_motor", "bed.neon", "cards.deal"], lines: ["A1.01"], music: [] });
    const audio = new FakeAudio();
    const clock = { at: 0 };
    const asked: string[] = [];
    const said: string[] = [];
    const land = { [Y]: site.hold(Y), [Z]: site.hold(Z) };
    const fetchBytes = async (url: string): Promise<ArrayBuffer | null> => {
      asked.push(url);
      if (url === X) throw new Error("the line dropped");
      return site.fetchBytes(url);
    };
    const loader = createLoader({ fetchBytes, decode: (b) => audio.decodeAudioData(b), log: (x: string) => { said.push(x); }, now: () => clock.at, letGo: o.letGo }, { separatePack: async (a, b) => apart(a, b) });
    await loader.start();
    loader.begin();
    await settle();
    const spend = async () => { for (let i = 0; i < LOAD_ASKS + 1; i++) { loader.want(["bed.room_tone"]); await settle(); clock.at += 5; } };
    await spend();
    expect(loader.fileState("bed.room_tone")).toBe("failed");
    const asks = () => asked.filter((u) => u === X).length;
    expect(asks()).toBe(LOAD_ASKS);
    return { loader, asks, spend, said, land: async (url: keyof typeof land) => { land[url](); await settle(); } };
  };
  /** One pack for each set: two files of a set are together, a file and its copy in the other set are apart. */
  const onePackASet = (a: string, b: string) => setOf(a) !== setOf(b);

  it("a file of the same pack lands: the file given up is taken up once and asked again; a second landing in that pack takes it up no more", async () => {
    const b = await bench(onePackASet);
    await b.land(Y);
    expect(b.loader.fileState("bed.fan_motor")).toBe("loaded");
    // "waiting", and not asked for until it is wanted (a loop waits as a piece of music does).
    expect(b.loader.fileState("bed.room_tone")).toBe("waiting");
    expect(b.asks()).toBe(LOAD_ASKS);
    await b.spend();
    // Its asks once over, and no more: three, then three.
    expect(b.asks()).toBe(2 * LOAD_ASKS);
    expect(b.loader.fileState("bed.room_tone")).toBe("failed");
    await b.land(Z);
    expect(b.loader.fileState("bed.neon")).toBe("loaded");
    await b.spend();
    expect(b.asks()).toBe(2 * LOAD_ASKS);
    expect(b.loader.fileState("bed.room_tone")).toBe("failed");
    // Told: given up, asked for once more, given up again; and no more.
    expect(b.said.map((x) => (/is asked for once more/.test(x) ? "once more" : /times once more: the game goes on without bed\.room_tone/.test(x) ? "without, again" : /goes on without bed\.room_tone/.test(x) ? "without" : "other"))).toEqual(["without", "once more", "without, again"]);
  });

  it("the look in the list throws: the file that came is loaded all the same, nothing is taken up, nothing is thrown", async () => {
    let broken = false;
    const b = await bench((x, y) => { if (broken) throw new Error("the list broke"); return onePackASet(x, y); });
    broken = true;
    await b.land(Y);
    await b.land(Z);
    expect([b.loader.fileState("bed.fan_motor"), b.loader.fileState("bed.neon")]).toEqual(["loaded", "loaded"]);
    await b.spend();
    expect(b.asks()).toBe(LOAD_ASKS);
    expect(b.loader.fileState("bed.room_tone")).toBe("failed");
    expect(b.said.filter((x) => /once more/.test(x))).toEqual([]);
  });

  it("the look in the list does not answer: the file that came is loaded without it; the loader is let go meanwhile, and its late answer takes nothing up", async () => {
    let gone = false, held = false;
    const answers: (() => void)[] = [];
    const b = await bench((x, y) => (held ? new Promise<boolean>((go) => { answers.push(() => go(onePackASet(x, y))); }) : onePackASet(x, y)), { letGo: () => gone });
    held = true;
    await b.land(Y);
    expect(b.loader.fileState("bed.fan_motor")).toBe("loaded");
    expect(answers.length).toBe(1);
    gone = true;
    while (answers.length) { (answers.shift() as () => void)(); await settle(); }
    expect(b.loader.fileState("bed.room_tone")).toBe("failed");
    expect(b.said.filter((x) => /once more/.test(x))).toEqual([]);
    expect(b.asks()).toBe(LOAD_ASKS);
  });

  it("the file that lands is in another pack: nothing is taken up", async () => {
    const b = await bench((x, y) => x !== y);
    await b.land(Y);
    await b.land(Z);
    await b.spend();
    expect(b.asks()).toBe(LOAD_ASKS);
    expect(b.loader.fileState("bed.room_tone")).toBe("failed");
  });

  it("a site with no packs (no two files are known to be apart): nothing is taken up", async () => {
    const b = await bench(() => false);
    await b.land(Y);
    await b.land(Z);
    await b.spend();
    expect(b.asks()).toBe(LOAD_ASKS);
    expect(b.loader.fileState("bed.room_tone")).toBe("failed");
  });

  it("a loader let go (the page left, the packs cleared) before the file lands: nothing is taken up", async () => {
    let gone = false;
    const b = await bench(onePackASet, { letGo: () => gone });
    gone = true;
    await b.land(Y);
    await b.land(Z);
    await b.spend();
    expect(b.asks()).toBe(LOAD_ASKS);
    expect(b.loader.fileState("bed.room_tone")).toBe("failed");
  });
});
