// B2264 for the mouth route outside talk. Only the HTTP boundary is staged.
// Real shipped metadata, real deferred face store. No night, audio context or audio bytes.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { resetPackCaches } from "../../src/core/packs";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { beginDeferredFaces, clearManifestCache, deferFaces, facesButtonReady,
  isFaceLineReady, loadFaceIndex, loadPerformances } from "../../src/faces/store";
import { hisRow, SETTLE_SECONDS, wordlessOf, wordlessWanted } from "../../src/faces/wordless";
import { createSound, lineSecondsFrom, loadRank, readManifest } from "../../src/sound";
import { talkJoin } from "../../src/talk/system";

const id = "F1.23", early = "A1.01";
const raw = (path: string) => JSON.parse(readFileSync("public/" + path + ".json", "utf8"));
const list = raw("audio/manifest");
const seconds = lineSecondsFrom(readManifest(list).manifest);
const clock = clockNumbers(), settle = Math.round(clock.tickHz * SETTLE_SECONDS);
const first = 201 + settle, last = first + Math.round(seconds(id)! * clock.tickHz);
const page = createSound();

function refusal(mode: "live" | "capture", listed = true) {
  const w = emptyWorld(config, 2, mode);
  const ctx = { config, clock, random: createRandom(w.seed) };
  const reads: [string, number, boolean][] = [];
  const join = talkJoin({
    lineSeconds: listed ? seconds : undefined,
    lineReady(name) {
      const ready = page.lineReady(name);
      reads.push([name, w.tick, ready]);
      return ready;
    },
  });
  join.system.init(w, ctx);
  w.men.Vince.nextBusinessAt = Number.MAX_SAFE_INTEGER;
  w.tick = 200;
  w.game.happenings = [{ kind: "move_refused", tick: w.tick, hand: 1,
    tried: "call", reason: "too_few", words: "Too few" }];
  const step = () => {
    const row = hisRow(w, "Vince", w.tick + 1, ctx, undefined);
    w.game.happenings = [];
    ++w.tick;
    return row;
  };
  expect(w.hands.autoplay).toBe(false);
  expect(step()).toBeUndefined();
  expect(wordlessWanted(w)).toEqual([id]);
  while (w.tick < first - 1) expect(step()).toBeUndefined();
  expect(reads).toEqual([]);
  const row = step();
  const finish = () => { while (w.tick <= first + clock.tickHz) step(); };
  return { row, reads, events: w.sound.events, log: wordlessOf(w), finish };
}

let cold: ReturnType<typeof refusal>, warm: typeof cold, capture: typeof cold, missing: typeof cold;
let stampAtStart: boolean | undefined;
beforeAll(async () => {
  expect(loadRank(id, "line").stage).toBe("night");
  const index = raw("faces/index");
  const rows = { [early]: index.rows[early], [id]: index.rows[id] };
  const sidecars = { ["audio/opus/voice/" + id + ".json"]: raw("audio/opus/voice/" + id) };
  let release!: () => void;
  const held = new Promise<void>(done => { release = done; });
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    if (url === "./packs/manifest.json") return Response.json({ v: 1, compact: true,
      faces: "packs/early.json", facesLater: "packs/later.json", audioPacks: [] });
    if (url === "./packs/early.json") return Response.json({ v: 1, index: { ...index, rows },
      rows: { [early]: raw("faces/" + early) }, sidecars });
    if (url === "./packs/later.json") {
      await held;
      return Response.json({ v: 1, rows: { [id]: raw("faces/" + id) }, sidecars: {} });
    }
    if (url === "./audio/manifest.json") return Response.json(list);
    return new Response(null, { status: 404 });
  });
  deferFaces(true);
  await loadFaceIndex("./faces");
  const store = await loadPerformances({ url: "./faces", ids: [early, id] });
  const run = beginDeferredFaces();
  try {
    await facesButtonReady();
    expect(store.get(early)?.id).toBe(early);
    expect(store.get(id)).toBeNull();
    // Unprepared sound has no loader veto. Only the real face gate changes.
    expect(page.lineReady(id)).toBe(true);
    page.setExtraLineReady(isFaceLineReady);
    expect(page.lineReady(id)).toBe(false);
    cold = refusal("live");
    stampAtStart = cold.events[0]?.silent;
    capture = refusal("capture");
    missing = refusal("live", false);
  } finally {
    release();
    await run;
  }
  expect(store.get(id)).toMatchObject({ id, man: "Vince", silent: false, seconds: seconds(id) });
  expect(page.lineReady(id)).toBe(true);
  warm = refusal("live");
  for (const trial of [cold, capture, missing, warm]) trial.finish();
});
afterAll(() => {
  deferFaces(false);
  clearManifestCache();
  resetPackCaches();
  vi.unstubAllGlobals();
});

it("live with the face ready starts one keyed reaction on schedule", () => {
  expect(warm.row).toMatchObject({ lineId: id, startTick: first, endTick: last });
  expect(warm.events).toHaveLength(1);
  expect(warm.events[0]).toMatchObject({ tick: first - 1, action: "play", source: "Vince.mouth",
    kind: "line", key: "wordless:Vince", id });
  expect(warm.events[0]).not.toHaveProperty("silent");
});

it("capture never consults live readiness, and a missing manifest cannot start a row", () => {
  expect(capture.reads).toEqual([]);
  expect(capture.events).toEqual(warm.events);
  expect(capture.log).toEqual(warm.log);
  expect(missing.row).toBeUndefined();
  expect(missing.events).toEqual([]);
  expect(missing.log).toEqual([]);
  expect(missing.reads).toEqual([]);
});

it("live with a late face stamps silence once; face arrival cannot revive the event", () => {
  expect(cold.row).toEqual(warm.row);
  expect(cold.log).toEqual(warm.log);
  expect(cold.events).toHaveLength(1);
  expect({ stampAtStart, final: cold.events[0], cold: cold.reads, warm: warm.reads }).toEqual({
    stampAtStart: true, final: { ...warm.events[0], silent: true },
    cold: [[id, first - 1, false]], warm: [[id, first - 1, true]],
  });
});
