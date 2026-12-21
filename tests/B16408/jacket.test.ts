import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import type { GameEvent } from "../../src/game/events";
import { Game } from "../../src/game/game";
import { gameNumbers } from "../../src/game/numbers";
import type { System, World } from "../../src/core/world";
import { createSound, createSoundSystem } from "../../src/sound/index";
import { jacketGrabAt } from "../../src/sound/jacket";
import type { Manifest } from "../../src/sound/manifest";
import { placeOf } from "../../src/sound/places";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
import { madeUpSite } from "../../src/sound/testing/night";

const seed = 16408, debit = 58, id = "money.jacket", seat = "seat:Donnie";
const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const listed: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));

// Preset opening cash, no inserted top-up or payment rows. Isolate exactly
// one real Game.advance in the engine so its action starts from rest.
function run(mode: "live" | "capture", sound: System) {
  const events: GameEvent[] = [];
  const game = new Game({ seed, numbers: { ...gameNumbers(), menStartStacks: 0 }, onEvent: e => events.push(e) });
  game.startNight();
  game.advance();
  expect(game.pending()).toMatchObject({ actor: "Donnie", what: "ante" });
  events.length = 0;
  const { systems } = makeSystems({ config, playerByHands: false });
  let mark: World | undefined;
  const watched: System = { ...sound, step(w, inputs, tick, ctx) {
    const first = w.sound.events.length;
    sound.step(w, inputs, tick, ctx);
    if (w.sound.events.slice(first).some(e => e.id === id)) mark = copy(w);
  } };
  const engine = createEngine({ seed, mode, config, systems: systems.map(s => {
    if (s.name === "sound") return watched;
    if (s.name !== "game") return s;
    return { ...s, step(w: World, _inputs: unknown, tick: number) {
      if (tick === debit) {
        game.tick = tick;
        game.advance();
      }
      w.game.happenings = tick === debit ? events.slice() : [];
    } };
  }) });
  const w = engine.world;
  w.things.list = w.things.list.filter(t => t.owner !== "Donnie" || (t.kind !== "stack" && t.kind !== "roll"));
  w.men.Donnie.nextBusinessAt = 1000;
  const history = createHash("sha256");
  const record = () => history.update(JSON.stringify(w)).update("\n");
  record();
  while (w.tick < 88) {
    engine.step();
    record();
  }
  expect(events.map(e => [e.kind, e.tick])).toEqual([["man_tops_up", debit], ["ante_paid", debit]]);
  expect(game.view().seats.Donnie.stacks).toBe(19);
  expect(game.view().potStacks).toBe(1);
  expect(w.sound.events.filter(e => e.id === "money.push" && e.source === seat).map(e => e.tick)).toEqual([debit]);
  const rows = w.sound.events.filter(e => e.id === id);
  expect(rows).toHaveLength(1);
  if (!mark) throw Error("No jacket mark on the actual joint debit");
  const row = rows[0];
  console.log("joint", mode, events, row, "action", mark.men.Donnie.actionSince, mark.men.Donnie.actionUntil,
    "reserved", mark.things.list.filter(t => t.data.potWait).map(t => [t.id, t.owner, t.where, t.data]));
  expect(row).toMatchObject({ source: seat, at: placeOf(seat, mark, config), tick: mark.tick });
  expect(jacketGrabAt(mark, seat, config, 4)).toBeNull();
  return { w, mark, row, history: history.digest("hex"), log: JSON.stringify(w.sound.events) };
}

const batch = (w: World) => w.things.list.filter(t => t.data.mvSeat === "Donnie" && t.data.mvKind === "top_up");
const paid = (w: World) => batch(w).find(t => t.data.potWait === "ante")!;

// The previously proved ordinary grab, on an independent copy of this
// exact pose. Undo the accounting reservation only, never the motion.
function ordinary(w: World) {
  const t = paid(w);
  t.owner = "Donnie";
  t.data.spot = "pile";
  t.data.pile = t.data.potPile;
  for (const k of ["potWait", "potSeat", "potPile", "potNth", "potOf"]) delete t.data[k];
}

function panner(audio: FakeAudio) {
  expect(audio.starts).toHaveLength(1);
  const p = audio.made.find((node): node is FakePanner => node instanceof FakePanner && audio.starts[0].reaches(node));
  if (!p) throw Error("Missing connected jacket panner");
  return p.at;
}

// Compare at the same frame and the same decode age. No new log entry,
// start, playback-rate change or file offset can stand in for placement.
async function replay(mark: World, change: (w: World) => void, how = "mark") {
  const w = copy(mark);
  change(w);
  const row = w.sound.events.find(e => e.id === id)!;
  w.sound.events = [row];
  const audio = new FakeAudio();
  let loaded = how !== "late" && how !== "late-base" && how !== "pause-wait";
  const player = createPlayer({ audio, config, clock: clockNumbers(), loader: {
    want() {}, release() {}, demand: async () => {},
    fileState: () => loaded ? "loaded" : "waiting",
    pieces: name => listed.items[name]?.pieces ?? [],
    buffer: (name, i = 0) => loaded ? new FakeBuffer(1, Math.round(listed.items[name].pieces[i].seconds * 48000), 48000) : undefined,
  } });
  await player.resume();
  if (how === "paused") await audio.suspend();
  if (how !== "base" && how !== "late-base") player.observeJacket(w, 0);
  if (how === "paused") await audio.resume();
  if (how === "fresh-log") w.sound.events = [row];
  if (how === "fresh-row") w.sound.events[0] = copy(row);
  if (how === "leave") { player.standUp(); await player.resume(); }
  w.tick++;
  player.sync(w);
  if (!loaded) {
    expect(audio.starts).toHaveLength(0);
    if (how === "pause-wait") player.pauseJackets();
    w.tick += 6;
    w.men.Donnie.action = "idle";
    loaded = true;
    player.sync(w);
  }
  const at = panner(audio);
  const start = audio.starts[0];
  return { at, timing: { ...start.started, rate: start.playbackRate.value, duration: start.buffer?.duration } };
}

it("places only a verified co-debit at its recorded grab without changing a world or log", async () => {
  await readTheList();
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: [id], music: [], lines: [] });
  const page = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} });
  await page.prepare();
  await page.parts().loader!.idle();
  expect(page.sitDown()).toBe(true);
  await settle();
  const reference = run("capture", createSoundSystem());
  const captured = run("capture", page.system);
  const plain = run("live", createSoundSystem());
  const live = run("live", page.system);
  for (const [a, b] of [[reference, captured], [plain, live]]) {
    console.log("whole histories", a.w.mode, a.history, b.history, "full logs", hash(a.log), hash(b.log));
    expect(b.history).toBe(a.history);
    expect(b.log).toBe(a.log);
  }
  expect(live.log).toBe(captured.log);
  const { mark, row, w } = live;
  expect(batch(mark)).toHaveLength(20);
  expect(paid(mark)).toMatchObject({ owner: null, data: { potSeat: "Donnie", potOf: 1, potNth: 0, spot: "pot" } });
  const unreserved = copy(mark);
  ordinary(unreserved);
  const expected = jacketGrabAt(unreserved, seat, config, 4);
  expect(expected).not.toBeNull();
  expect(expected).not.toEqual(row.at);
  // The page never drew the mark itself. The post-step point must survive
  // through a grouped draw, not be reconstructed from the current pose.
  console.log("draw", w.tick, "age", w.tick - row.tick - 1, "seat", row.at, "expected", expected);
  page.system.draw!(w, { tick: w.tick, frame: -1, seed, shutter: 0, next: null, tier: "rough", diagnostic: "none", captions: true });
  expect(panner(audio)).toEqual(expected);
  expect(JSON.stringify(w.sound.events)).toBe(live.log);
  const unchanged = () => {};
  for (const [how, control] of [["mark", "base"], ["late", "late-base"]]) {
    const a = await replay(mark, unchanged, control), b = await replay(mark, unchanged, how);
    console.log(how, a, b);
    expect(a.at).toEqual(row.at);
    expect(b).toEqual({ ...a, at: expected });
  }
  for (const how of ["paused", "pause-wait", "fresh-log", "fresh-row", "leave"])
    expect((await replay(mark, unchanged, how)).at, how).toEqual(row.at);
  const invalid: Record<string, (v: World) => void> = {
    ordinary, foreign: v => { paid(v).data.potSeat = "Vince"; },
    ownerless: v => { delete paid(v).data.potWait; },
    noSeat: v => { delete paid(v).data.potSeat; },
    stale: v => { paid(v).data.mvSince = v.men.Donnie.actionSince - 4; },
    badOrder: v => { paid(v).data.potNth = 1; },
    owner: v => { paid(v).owner = "You"; }, award: v => { paid(v).data.potThen = "You"; },
    incomplete: v => { paid(v).data.potOf = 2; }, held: v => { paid(v).heldBy = "left"; },
    missing: v => { const t = batch(v)[0]; v.things.list = v.things.list.filter(x => x !== t); },
    duplicate: v => { v.things.list = [...v.things.list, copy(paid(v))]; },
    repeatedId: v => { batch(v)[0].id = paid(v).id; },
    repeatedOrdinal: v => { batch(v)[0].data.mvNth = paid(v).data.mvNth; },
    cut: v => { paid(v).data.mvCut = v.tick; },
  };
  for (const [label, mutate] of Object.entries(invalid))
    expect((await replay(mark, mutate)).at, label).toEqual(row.at);
  console.log("live", panner(audio), "negative controls", Object.keys(invalid));
  page.standUp();
}, 120000);
