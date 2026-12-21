import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import { emptyWorld, stillInputs, type Thing, type Vec3 } from "../../src/core/world";
import type { ManName } from "../../src/game/events";
import { actionMarks } from "../../src/scenes/sal/puppet/api";
import { system as table } from "../../src/scenes/table";
import { cardOfThing, dealCard, deckCards, handOf, layFanDown, stepFanWays, stepPaths, takeRowUp } from "../../src/scenes/table/cards";
import { createSoundSystem, sounding } from "../../src/sound/index";
import type { Manifest } from "../../src/sound/manifest";
import { placeOf } from "../../src/sound/places";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
import { ctxOf } from "../../src/sound/testing/night";

const seed = 16435, id = "cards.pickup", action = "look at his cards";
const men = ["Sal", "Vince", "Donnie"] as const;
const manifest: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const pieces = manifest.items[id].pieces;
const sha = (o: unknown) => createHash("sha256").update(JSON.stringify(o)).digest("hex");
const centroid = (cards: Thing[]) => {
  expect(cards).toHaveLength(5);
  return [0,1,2].map(i => cards.reduce((sum,c) => sum + c.p[i], 0) / cards.length) as Vec3;
};
const mm = (a: Vec3, b: Vec3) => 1000 * Math.hypot(...a.map((n,i) => n - b[i]));

// Only the pickup buffers are supplied. Record the actual HRTF write at
// begin separately from the value after all updates on that same draw.
async function graph(delay = false) {
  const audio = new FakeAudio();
  const buffers = pieces.map(p => new FakeBuffer(1, Math.round(48000 * p.seconds), 48000));
  let ready = !delay;
  const player = createPlayer({ config, clock: clockNumbers(), audio, loader: {
    demand: async () => {}, want() {}, release() {},
    pieces: k => k === id ? pieces : [],
    fileState: k => k !== id ? "absent" : ready ? "loaded" : "waiting",
    buffer: (k, i = 0) => ready && k === id ? buffers[i] : undefined,
  } });
  await player.resume();
  const pan = (index = 0) => {
    const source = audio.starts[index];
    const p = audio.made.find((n): n is FakePanner => n instanceof FakePanner && source.reaches(n));
    if (!p || !p.reaches(audio.destination)) throw Error("missing connected pickup panner");
    return p;
  };
  const first = (index = 0) => {
    const p = pan(index);
    return [p.positionX, p.positionY, p.positionZ].map(x => x.calls[0].value) as Vec3;
  };
  return { audio, player, buffers, pan, first, load: () => { ready = true; } };
}

// Real deck, deal and table path; isolate the puppet mark and choose the
// relative lift tick to exercise both settled-row and mid-lift starts.
function fixture(man: ManName, variant: number, lift: number) {
  const ctx = ctxOf(seed), w = emptyWorld(config, seed, "live");
  table.init(w, ctx);
  const sound = createSoundSystem();
  sound.init(w, ctx);
  const s = w.men[man];
  Object.assign(s, { action, actionSince: 1000, actionUntil: 1100, variant, cards: "held" });
  const mark = actionMarks(w, man).find(m => m.mark === "grab")!.tick;
  for (let i = 0; i < 5; ++i) {
    const card = deckCards(w.things).at(-1)!;
    dealCard(w.things, cardOfThing(card), man, i, 40 + i, ctx.clock);
  }
  stepPaths(w.things, 900);
  w.things.happened = [];
  const cards = handOf(w.things, man);
  expect(cards.every(c => !c.data.path && c.data.spot === "row" && c.owner === man)).toBe(true);
  w.tick = mark + Math.min(0,lift);
  const step = () => {
    if (w.tick === mark + lift) takeRowUp(w.things, man);
    stepFanWays(w.things);
    sound.step(w, stillInputs(w.tick, config), w.tick, ctx);
    w.tick++;
  };
  while (w.tick <= mark) step();
  const rows = w.sound.events.filter(e => e.id === id);
  expect(rows).toHaveLength(1);
  const row = rows[0], source = "seat:" + man;
  expect(row).toMatchObject({ source, tick: mark, at: placeOf(source, w, config),
    action:"play", kind:"sound", loop:false, key:null, rate:1 });
  return { w, ctx, row, s, cards, step };
}

for (const man of men) for (const variant of [0,1,2]) {
  it(man + " variant " + variant + ": first write, pending decode, moving and held fan", async () => {
    const { w, step, cards, row } = fixture(man, variant, [-2,2,0][variant]);
    const a = await graph(), b = await graph(true);
    const initial = sha(row), origin = centroid(cards);
    let max = 0, begin = 0, late = 0;
    for (let age = 0; age <= 18; ++age) {
      if (age) { step(); a.audio.advance(1/60); b.audio.advance(1/60); }
      if (age === 6) b.load();
      const expected = centroid(cards);
      a.player.sync(w);
      if (age === 0 || age >= 6) b.player.sync(w);
      if (age === 0) begin = mm(a.first(), expected);
      if (age === 6) late = mm(b.first(), expected);
      max = Math.max(max, mm(a.pan().at, expected), age >= 6 ? mm(b.pan().at, expected) : 0);
      if (age < 6) expect(b.audio.starts).toHaveLength(0);
    }
    const final = centroid(cards);
    console.log(JSON.stringify({ man, variant, tick: row.tick, origin, final, liftMm: mm(origin,final),
      beginMm: begin, delayedMm: late, maxMm: max, row: initial, log: sha(w.sound.events) }));
    expect(mm(origin,final)).toBeGreaterThan(100);
    expect(sha(row)).toBe(initial);
    for (const g of [a,b]) {
      expect(g.audio.starts).toHaveLength(1);
      const src = g.audio.starts[0];
      expect(src.buffer).toBe(g.buffers[row.take]);
      expect(src.started?.offset).toBe(0);
      expect(src.playbackRate.value).toBe(row.rate);
    }
    expect(Math.max(max,begin,late)).toBeLessThan(.001);
  });
}

for (const cut of ["release","abort","redeal","transfer","invalid"]) {
  it("no rebind after hidden step: " + cut, async () => {
    const { w, cards, s, step } = fixture("Vince", 2, 0);
    const a = await graph(), b = await graph(true);
    a.player.sync(w); b.player.sync(w);
    step(); a.player.sync(w);
    const last = centroid(cards);
    const c = cards[0], old = c.id;
    if (cut === "release") layFanDown(w.things, "Vince", false);
    if (cut === "abort") s.action = "idle";
    if (cut === "redeal") {
      const other = deckCards(w.things).at(-1)!;
      c.data.seat = ""; c.owner = null; c.data.spot = "discards";
      dealCard(w.things, cardOfThing(other), "Vince", 0, 50, ctxOf(seed).clock);
      stepPaths(w.things, w.tick);
      takeRowUp(w.things, "Vince");
      expect(handOf(w.things, "Vince").some(t => t.id === old)).toBe(false);
    }
    if (cut === "transfer") c.heldBy = "left";
    if (cut === "invalid") c.data.slot = cards[1].data.slot;
    step(); // no draw until the lost contact is already over
    if (cut === "release") takeRowUp(w.things, "Vince");
    if (cut === "abort") { s.action = action; s.actionSince = w.tick; s.actionUntil = w.tick + 100; }
    if (cut === "transfer") c.heldBy = null;
    if (cut === "invalid") c.data.slot = 0;
    for (let i = 0; i < 5; ++i) step();
    const moved = centroid(handOf(w.things, "Vince"));
    expect(mm(last,moved)).toBeGreaterThan(10);
    b.load(); a.player.sync(w); b.player.sync(w);
    expect(mm(a.pan().at,last)).toBeLessThan(.001);
    expect(mm(b.first(),last)).toBeLessThan(.001);
  });
}

it("a player's separate pickup follows the player's hand, never the man", async () => {
  const { w, ctx, step } = fixture("Sal", 0, 0);
  const g = await graph();
  sounding(w, ctx, { id, source: "hand:right" });
  step(); g.player.sync(w);
  w.hands.right.wrist.p = [.123,1.05,.35];
  step(); g.player.sync(w);
  expect(g.audio.starts).toHaveLength(2);
  expect(g.pan(1).at).toEqual(w.hands.right.wrist.p);
});

it("first deal only / 16435: compare connected starts to the actual world", async () => {
  await readTheList();
  const { systems } = makeSystems();
  const engine = createEngine({ seed, config, systems, mode:"live", autoplay:true, preset:"night.first" });
  const w = engine.world, g = await graph();
  const heard = new Set<ManName>();
  let max = 0;
  while (w.tick < 6800 && heard.size < 3 && (w.game.view?.handNumber ?? 0) <= 1) {
    const before = w.sound.events.length;
    engine.step();
    g.audio.advance(1/60);
    for (const row of w.sound.events.slice(before)) {
      const man = men.find(m => row.source === "seat:" + m);
      if (!man || row.id !== id) continue;
      const cards = handOf(w.things, man);
      const idx = g.audio.starts.length;
      g.player.sync(w);
      expect(g.audio.starts).toHaveLength(idx+1);
      const valid = cards.length === 5 && cards.every(c => !c.data.path && (c.data.spot === "row" || c.data.spot === "fan"));
      const error = valid ? mm(g.first(idx),centroid(cards)) : null;
      console.info(JSON.stringify({ natural: man, tick:row.tick, variant:w.men[man].variant, at:g.first(idx),
        cards:cards.map(c => [c.id,c.owner,c.where,c.data.spot,c.data.slot,c.data.fanUp]), error }));
      if (error !== null) { max = Math.max(max,error); heard.add(man); }
    }
  }
  console.log("first deal", w.tick, heard.size, sha(w.sound.events));
  expect(heard.size).toBeGreaterThan(0);
  expect(max).toBeLessThan(.001);
}, 120000);
