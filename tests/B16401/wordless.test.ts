// Metadata and isolated snapshots only. No night, take, sample data, decoder
// or asset write. Test acceptance never enters the page's register.
import { readFileSync } from "node:fs";
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type ManState, type World } from "../../src/core/world";
import { ALL_ACTS, faceActsAt, forgetActFiles, giveActFile, PUFF_ACTION } from "../../src/faces/acts";
import { gestureOwners, gesturesAt } from "../../src/faces/gesture-cue";
import { readPerformance } from "../../src/faces/performance";
import { stepWitness } from "../../src/faces/witness";
import { TELL_WORD } from "../../src/scenes/sal/built/played";
import { type Manifest, readManifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakePanner } from "../../src/sound/testing/fake-audio";
import { liveGestures, type Acceptance } from "../../src/sound/wordless";
import { stems } from "../B16829/inventory";

const files = ALL_ACTS.map(({ id }) => readPerformance(
  JSON.parse(readFileSync("public/faces/" + id + ".json", "utf8")), msg => { throw Error(msg); })!);
beforeEach(() => { forgetActFiles(); files.forEach(giveActFile); });
afterAll(forgetActFiles);
const shipped = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8"))).manifest;
const cuts = ALL_ACTS.map(({ id, man }, i): Acceptance => ({
  id, man, cut: (i + 1).toString(16).padStart(64, "0"),
  role: ["F1.12", "F1.13"].includes(id) ? "breath-only" : id === "F1.28" ? "toothpick" : "wordless",
}));
const cut = (id: string) => cuts.find(a => a.id === id)!;
const listFor = (a: Acceptance): Manifest => readManifest({
  ...shipped, items: { [a.id]: {
    kind: "line", pieces: [{ file: "voice/" + a.id + "." + a.cut, seconds: .4, loop: null, lufs: -19, peakDb: -4 }],
    timing: { passed: true, state: "no words", by: "unit", sound: { from: .01, to: .38 }, words: [] },
  } },
}).manifest;
const at = 400, clock = clockNumbers(config), k = clock.tickHz / clock.puppetStepHz;
const point = [.2, 1.01, -.4] as [number, number, number];
function snapshot(a: Acceptance) {
  const w = emptyWorld(config, 16401, "live");
  w.tick = at;
  w.ui.screen = "seated";
  w.game.started = true;
  const s = w.men[a.man];
  s.headDrawn = { p: point, q: [0, 0, 0, 1], halfM: [.1, .1, .1], radiusM: .1, mouth: point };
  const action = (name: string, since: number, until: number) =>
    Object.assign(s, { action: name, actionSince: since, actionUntil: until, variant: 0 });
  switch (a.id) {
    case "F1.10": case "F1.21": case "F1.41": {
      const name = a.id === "F1.10";
      w.game.waitingSince = at - 1;
      w.game.pending = { actor: "Sal", what: name ? "name_pot" : "push_pot" };
      w.game.view = { stage: name ? "showdown" : "pot", showdown: { endedBy: "showdown", winners: ["You"],
        shown: [{ seat: "Donnie", handKind: "two_pair", name: "two pair" }] } } as unknown as World["game"]["view"];
      break;
    }
    case "F1.11": case "F1.12":
      action(PUFF_ACTION, at - 60, at + 72);
      if (a.id === "F1.12") s.variant = 1;
      else for (let i = 0; i < 30 && !faceActsAt(w, a.man, at, config).length; i++) s.actionSince--;
      break;
    case "F1.13": action(PUFF_ACTION, at, at + 180); s.tellSince[TELL_WORD] = at; break;
    case "F1.14": action("sip", at - 30 * k, at + 100); break;
    case "F1.15": action("shuffle", at, at + 200); break;
    case "F1.17": action("lean back", at, at + 80); s.args = ["pleased"]; break;
    case "F1.28": action("idle", at - 8 * k - 1, at - 25); break;
    case "F1.30": action("sip", at - 28 * k, at + 23 * k); break;
    case "F1.42": s.startledAt = at; break;
    case "F1.44": action("drum the rail", at, at + 72); break;
    case "F1.43":
      w.game.view = { handNumber: 1, stage: "before_draw", round: "before_draw",
        seats: { Donnie: { tellsShowing: [] } } } as unknown as World["game"]["view"];
      w.game.happenings = [{ kind: "move", tick: at - 1, hand: 1, seat: "You", move: "raise",
        round: "before_draw", raisedWhose: "Donnie" }] as unknown as World["game"]["happenings"];
      stepWitness(w, "Donnie", at, config);
      expect(s.witness).toEqual({ id: a.id, since: at });
      break;
    default: s.witness = { id: a.id, since: at } as ManState["witness"];
  }
  return w;
}

it("only approved production cuts have a reader; missing or mismatched approvals never play", () => {
  const ready = vi.fn(() => true);
  expect(gestureOwners.size).toBe(20);
  expect(cuts.filter(a => shipped.items[a.id]).map(a => a.id).sort()).toEqual([...stems.keys()].sort());
  const baseline = { ...shipped, items: Object.fromEntries(Object.entries(shipped.items).filter(([id]) => !stems.has(id))) };
  expect(cuts.filter(a => baseline.items[a.id])).toEqual([]);
  expect(liveGestures(baseline, config, ready)).toBeUndefined();
  expect(Boolean(liveGestures(shipped, config, ready))).toBe(stems.size > 0);
  expect(liveGestures(shipped, config, ready, [])).toBeUndefined();
  expect(liveGestures(shipped, config, ready, cuts)).toBeUndefined();
  for (const a of cuts) expect(liveGestures(listFor(a), config, ready)).toBeUndefined();
  expect(ready).not.toHaveBeenCalled();
});

it.each(cuts)("$id $man — exact clock, immutable input, one opportunity", a => {
  const w = snapshot(a), list = listFor(a);
  const ready = vi.fn(() => true), g = liveGestures(list, config, ready, [a]);
  if (a.id === "F1.17" || a.id === "F1.44") {
    expect(g).toBeUndefined();
    expect(gesturesAt(w, a.man, config).some(x => x.id === a.id)).toBe(false);
    return;
  }
  w.tick--;
  expect(g!.read(w, true)).toBeUndefined();
  w.tick++;
  const before = structuredClone(w);
  expect(g!.read(w, true)).toMatchObject({ id: a.id, key: "gesture:" + a.man, source: a.man + ".mouth",
    at: point, tick: at - 1, take: 0, gain: 1, rate: 1, offsetTicks: 0, loop: false });
  expect(g!.read(w, true)).toBeUndefined();
  expect(w).toEqual(before);
  w.tick++;
  expect(g!.read(w, true)).toBeUndefined();
  expect(ready).toHaveBeenCalledTimes(1);
});

it("rejects other speakers, aliases, replacement stems, failed timing and duplicate acceptance", () => {
  const a = cut("F1.43"), list = listFor(a), ready = () => true;
  expect(liveGestures(list, config, ready, [{ ...a, man: "Sal" }])).toBeUndefined();
  expect(liveGestures(list, config, ready, [a, a])).toBeUndefined();
  for (const id of ["F1.12", "F1.13", "F1.28"]) {
    const b = cut(id);
    expect(liveGestures(listFor(b), config, ready, [{ ...b, role: "wordless" }])).toBeUndefined();
  }
  const item = list.items[a.id], p = item.pieces[0];
  for (p.file of ["voice/D2.r04", "voice/F1.43", "voice/F1.43." + "c".repeat(64), "voice/F1.07." + a.cut])
    expect(liveGestures(list, config, ready, [a])).toBeUndefined();
  p.file = "voice/F1.43." + a.cut;
  item.timing!.passed = false;
  expect(liveGestures(list, config, ready, [a])).toBeUndefined();
});

it.each(["absent", "cold", "skip", "hidden", "resume", "page", "seek", "cut", "capture", "no face", "missing mouth"])(
  "F1.43 never appears late after %s", why => {
    const a = cut("F1.43"), w = snapshot(a), list = listFor(a);
    let loaded = why !== "cold";
    const gate = () => liveGestures(list, config, () => loaded, [a])!;
    let g = gate();
    w.tick = at - (why === "skip" ? 2 : 1);
    g.read(w, true);
    if (why === "absent") {
      const absent = liveGestures(shipped, config, () => true, [a]);
      expect(absent).toBeUndefined();
      g = gate(); // replacement manifest first observed on a later draw
    }
    if (why === "resume") g.pause();
    if (why === "seek") { w.tick = at + 1; g.read(w, true); }
    if (why === "cut") w.men.Donnie.witness!.cut = at;
    if (why === "page") w.ui.screen = "page";
    if (why === "capture") w.mode = "capture";
    if (why === "no face") forgetActFiles();
    if (why === "missing mouth") delete w.men.Donnie.headDrawn!.mouth;
    w.tick = why === "absent" ? at + 1 : at;
    expect(g.read(w, why !== "hidden")).toBeUndefined();
    loaded = true;
    w.ui.screen = "seated";
    w.mode = "live";
    files.forEach(giveActFile);
    expect(g.read(w, true)).toBeUndefined();
    w.tick++;
    expect(g.read(w, true)).toBeUndefined();
  });

it("real player sync joins a private metadata-only source once; hide disconnects before a resume", async () => {
  const a = cut("F1.43"), w = snapshot(a), list = listFor(a), audio = new FakeAudio();
  const g = liveGestures(list, config, () => true, [a])!;
  const metadata = { duration: .4, length: 19200, sampleRate: 48000, numberOfChannels: 1,
    getChannelData(): never { throw Error("no samples"); } };
  const want = vi.fn(), demand = vi.fn();
  const p = createPlayer({ audio, config, clock, canResumeBed: () => true, loader: {
    buffer: id => id === a.id ? metadata : undefined, pieces: id => list.items[id]?.pieces ?? [],
    want, demand, fileState: id => id === a.id ? "loaded" : "absent", release: () => {},
  } });
  await p.resume();
  w.tick--; p.sync(w, g); w.tick++;
  const before = structuredClone(w);
  p.sync(w, g); p.sync(w, g);
  expect(w).toEqual(before);
  expect(audio.starts).toHaveLength(1);
  const node = audio.starts[0];
  expect(node.buffer).toBe(metadata);
  expect(node.reaches(audio.destination)).toBe(true);
  expect((audio.made.find(n => n instanceof FakePanner && node.reaches(n)) as FakePanner).at).toEqual(point);
  g.pause(); p.sync(w, g);
  expect(node.reaches(audio.destination)).toBe(false);
  expect(audio.starts).toHaveLength(1);
  expect(demand).not.toHaveBeenCalled();
  expect(want).not.toHaveBeenCalled();
});

// Live cadence with injected events only. No night, table simulation, media,
// or renderer. The engine publishes after the real sound step's observer.
import { createEngine } from "../../src/core/engine";
import type { System } from "../../src/core/world";
import { menSystems } from "../../src/scenes/sal/puppet/night";
import { createSoundSystem } from "../../src/sound/system";

function grouped(id: "F1.42" | "F1.43", count: number, raw: number, gap = "") {
  const a = cut(id), ready = vi.fn(() => gap !== "cold");
  const g = liveGestures(listFor(a), config, ready, [a])!;
  const isHit = id === "F1.42";
  const inject: System = {
    slot: "things", name: "inputRows", init() {},
    step(w, _, tick) {
      if (isHit) {
        w.things.happened = tick === raw ? [{ what: "hit", id: "die", on: "Donnie", at: point, speed: 2 }] : [];
      } else {
        w.game.view = { handNumber: 1, stage: "before_draw", round: "before_draw",
          seats: { Donnie: { tellsShowing: [] } } } as unknown as World["game"]["view"];
        w.game.happenings = tick === raw ? [{ kind: "move", tick, hand: 1, seat: "You", move: "raise",
          round: "before_draw", raisedWhose: "Donnie" }] as unknown as World["game"]["happenings"] : [];
      }
    },
  };
  const witness: System = { name: "witness", slot: "men", init() {},
    step(w, _, tick) { stepWitness(w, "Donnie", tick + 1, config); } };
  const sound = createSoundSystem({ gameSounds: false, thingSounds: [], markSounds: [],
    observeReach(w) {
      if (gap === "pause" && w.tick === 1) g.pause();
      if (gap === "skip" && w.tick === 1) return;
      if (gap === "duplicate" && w.tick === 1) g.step(w);
      g.step(w);
    } });
  const e = createEngine({ seed: 16401, mode: "live", systems: [inject, ...(isHit ? menSystems() : [witness]), sound] });
  const w = e.world;
  w.ui.screen = "seated";
  w.game.started = true;
  w.men.Donnie.headDrawn = { p: point, q: [0, 0, 0, 1], halfM: [.1, .1, .1], radiusM: .1, mouth: point };
  expect(g.read(w, true)).toBeUndefined();
  expect(e.follow(count * 1000 / clock.tickHz)).toBe(count);
  expect(w.tick).toBe(count);
  if (isHit) expect(w.men.Donnie.startledAt).toBe(raw);
  else expect(w.men.Donnie.witness).toEqual({ id, since: raw + 1 });
  expect(ready).not.toHaveBeenCalled();
  const row = g.read(w, true);
  const cancel = vi.fn();
  if (row) g.attach(row, cancel);
  expect(g.read(w, true)).toBeUndefined();
  expect(e.follow(1000 / clock.tickHz)).toBe(1);
  expect(g.read(w, true)).toBeUndefined();
  expect(cancel).not.toHaveBeenCalled();
  g.pause();
  expect(cancel).toHaveBeenCalledTimes(row ? 1 : 0);
  return { row, ready };
}

for (const id of ["F1.42", "F1.43"] as const) {
  it.each([1, 2, 3, 4])(id + " exact final onset across %i real engine ticks only", count => {
    const { row, ready } = grouped(id, count, count - 1);
    expect(row).toMatchObject({ id, tick: count - 1, offsetTicks: 0, source: "Donnie.mouth" });
    expect(ready).toHaveBeenCalledTimes(1);
    if (count > 1) expect(grouped(id, count, count - 2).row).toBeUndefined();
  });
  it.each(["pause", "skip", "duplicate", "cold"])(id + " rejects %s within a real four-step batch", gap => {
    const { row, ready } = grouped(id, 4, 3, gap);
    expect(row).toBeUndefined();
    expect(ready).toHaveBeenCalledTimes(gap === "cold" ? 1 : 0);
  });
}

it("F1.42 already seen at the raw clock never gets a second opportunity from a step", () => {
  const a = cut("F1.42"), w = snapshot(a), ready = vi.fn(() => false);
  const g = liveGestures(listFor(a), config, ready, [a])!;
  w.tick--;
  g.read(w, true);
  w.tick++;
  expect(g.read(w, true)).toBeUndefined();
  w.things.happened = [{ what: "hit", id: "die", on: "Donnie", at: point, speed: 2 }];
  g.step(w);
  ready.mockReturnValue(true);
  w.tick++;
  expect(g.read(w, true)).toBeUndefined();
  expect(ready).toHaveBeenCalledTimes(1);
});
