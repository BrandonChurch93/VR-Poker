// Same input timing and hand as shop.section7-joined. Here the game uses the
// shipped line timings and a second, live player follows its log every tick.
// As in B16277, the device and decoder are instruments, not a listening test.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Thing, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { usePress } from "../../src/shop/gags";
import { createSound } from "../../src/sound";
import type { Manifest } from "../../src/sound/manifest";
import { FakeAudio, FakeBuffer, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";

const bed = "bed.room_tone", fuse = "crackers.fuse", bang = "crackers.string", deal = "cards.deal";
const ids = [bed, fuse, bang, deal, "money.handle", "money.push"];
const seats = ["Donnie", "You", "Vince", "Sal"] as const;
const hz = config.clock.tickHz, limit = Math.round(hz * config.shop.returnSeconds);
const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

async function instrument() {
  const manifest: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  if (!manifest.sets.first) throw new Error("The shipped first set is required");
  const items = Object.fromEntries(ids.map(id => [id, manifest.items[id]]));
  const files: Record<string, ArrayBuffer | string> = {
    "audio/manifest.json": JSON.stringify({ ...manifest, items }),
  };
  for (const stem of [manifest.sets.first.probe, ...ids.flatMap(id => items[id].pieces.map(p => p.file))]) {
    const path = "audio/opus/" + stem + ".ogg";
    files[path] = Uint8Array.from(readFileSync("public/" + path)).buffer;
  }
  const audio = new FakeAudio();
  const sound = createSound({
    makeAudio: () => audio, fetchBytes: fakeSite(files).fetchBytes,
    async decode(bytes) {
      const b = Buffer.from(bytes), head = b.indexOf("OpusHead"), end = b.lastIndexOf("OggS");
      if (head < 0 || end <= head) throw new Error("Expected the shipped Opus file");
      return new FakeBuffer(b[head + 9], Number(b.readBigUInt64LE(end + 6)) - b.readUInt16LE(head + 10), 48000, "opus");
    },
  });
  expect((await sound.prepare()).set).toBe("first");
  const { loader, player } = sound.parts();
  await loader!.idle();
  loader!.want(ids);
  await Promise.all(ids.flatMap(id => items[id].pieces.map((_, i) => loader!.demand(id, i))));
  await loader!.idle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const starts: { id: string; take: number; tick: number; routed: boolean }[] = [];
  let seen = 0;
  const buffers = ids.flatMap(id => items[id].pieces.map((_, take) => ({ id, take, buffer: loader!.buffer(id, take) })));
  expect(buffers.every(p => p.buffer != null)).toBe(true);
  return { audio, player: player!, starts, record(tick: number) {
    for (; seen < audio.starts.length; seen++) {
      const node = audio.starts[seen], piece = buffers.find(p => p.buffer === node.buffer);
      if (piece) starts.push({ id: piece.id, take: piece.take, tick, routed: node.reaches(audio.destination) });
    }
  } };
}

it("returns the same cards and money under a paid string, without phantom deals or losing the next hand's sources", async () => {
  console.log((await readTheList()).said);
  const ear = await instrument();
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", autoplay: true });
  const { engine } = n, w = engine.world, hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  const byId = (id: string) => w.things.list.find(t => t.id === id)!;
  const inRow = (t: Thing) => t.kind === "card" && t.owner === "You" && t.where === "table" &&
    t.asleep && t.data.spot === "row" && t.data.path !== true;
  const opening = seats.reduce((v, s) => v + w.game.view!.seats[s].dollars, 0);
  const said: GameEvent[] = [];
  const dealt: { tick: number; id: string }[] = [];
  let step = 0, light = false;
  const input: InputSource & { gripBlend: number } = { name: "scripted", gripBlend: 1, at(t, world) {
    const i = hands.at(t, world);
    if (step++ === 30) i.presses.push("shop.buy:firecrackers");
    if (light) { i.presses.push(usePress({ item: "firecrackers", kind: "light_string" })); light = false; }
    return i;
  } };
  n.setSource(input);
  const advance = () => {
    ear.audio.advance(1 / hz);
    engine.step(1);
    ear.player.sync(w);
    ear.record(w.tick);
    said.push(...w.game.happenings);
    for (const h of w.things.happened) if (h.what === "dealt") dealt.push({ tick: w.tick, id: h.id });
  };
  const until = (max: number, done: () => boolean) => {
    for (let i = 0; i < max; i++) { advance(); if (done()) return; }
    throw new Error("Not reached by tick " + w.tick + ": " + done);
  };
  const checkLedger = () => {
    const v = w.game.view!;
    const piles = seats.map(s => worthOf(moneyOf(w.things, s))), pot = worthOf(potOf(w.things));
    console.log("ledger", w.tick, piles, pot);
    expect(piles).toEqual(seats.map(s => v.seats[s].stacks));
    expect(pot).toBe(v.potStacks);
    expect((piles.reduce((a, b) => a + b, 0) + pot) * config.game.stackValue).toBe(opening - paid);
  };
  until(20_000, () => w.game.view?.stage === "before_draw" && w.game.view.potDollars > 0 && w.things.list.filter(inRow).length === 5);
  const costs = said.filter(e => e.kind === "money_spent");
  expect(costs).toHaveLength(1);
  const paid = costs[0].dollars;
  expect(paid).toBeGreaterThan(0);
  checkLedger();
  const string = w.things.list.find(t => t.kind === "firecrackers" && t.id.startsWith("bought."))!;
  hands.add([{ do: "take", hand: "right", thing: string.id }, { do: "put", hand: "right", at: [-0.12, 0.36] }, { do: "rest", hand: "right" }]);
  for (let i = 0; i < 420; i++) advance();
  expect([string.where, string.asleep, string.heldBy]).toEqual(["table", true, null]);
  const pieces = [...w.things.list.filter(inRow), ...moneyOf(w.things, "You")].map(t => ({
    id: t.id, kind: t.kind, p: [...t.p] as Vec3, spot: t.data.spot, rank: t.data.rank, suit: t.data.suit,
    furthest: 0, back: [] as { tick: number; by?: string | null }[], home: 0,
  }));
  const lit = w.tick, cards = structuredClone(w.game.view!.seats.You.cards);
  const jolts: number[] = [];
  light = true;
  for (let i = 0; i < limit + 240; i++) {
    const pot = w.game.view!.potDollars;
    advance();
    if (w.game.view!.potDollars !== pot) expect(w.game.happenings.some(e => e.kind === "move")).toBe(true);
    for (const _ of w.shop.jolt ?? []) jolts.push(w.tick);
    for (const r of pieces) {
      const t = byId(r.id), d = distance(t.p, r.p);
      r.furthest = Math.max(r.furthest, d);
      for (const h of w.things.happened) if (h.id === r.id && h.what === "came_back") r.back.push({ tick: w.tick, by: h.on });
      if (!r.home && r.furthest > .05 && d <= .005 && t.asleep && t.where === "table") {
        r.home = w.tick;
        expect([t.owner, t.kind, t.data.spot, t.data.rank, t.data.suit]).toEqual(["You", r.kind, r.spot, r.rank, r.suit]);
        if (r.kind === "card") { expect(d).toBeLessThanOrEqual(.001); expect(t.data.faceUp).toBe(false); }
      }
    }
  }
  const jumped = pieces.filter(r => r.furthest > .05);
  console.log("returns", JSON.stringify({ lit, jolts, jumped }));
  expect(jolts).toHaveLength(1);
  expect(jolts[0] - lit).toBeLessThanOrEqual(2);
  expect(jumped.filter(r => r.kind === "card").length).toBeGreaterThanOrEqual(4);
  expect(jumped.filter(r => r.kind === "stack").length).toBeGreaterThanOrEqual(5);
  expect(jumped.filter(r => r.kind === "roll").map(r => r.id)).toEqual(["roll.You.0"]);
  for (const r of jumped) {
    expect(r.back, r.id).toHaveLength(1);
    expect(["Donnie", "Vince", "Sal"]).toContain(r.back[0].by);
    expect(r.home - r.back[0].tick, r.id).toBeGreaterThanOrEqual(0);
    expect(r.home - r.back[0].tick, r.id).toBeLessThanOrEqual(limit);
    // The engine increments world.tick after systems append this step's rows.
    expect(w.sound.events.filter(e => e.action === "play" && e.tick + 1 === r.home && e.source === "thing:" + r.id), r.id).toEqual([]);
  }
  expect(w.game.view!.seats.You.cards).toEqual(cards);
  checkLedger();
  const last = Math.max(...jumped.map(r => r.home));
  expect(ear.starts.filter(s => s.id === deal && s.tick > lit && s.tick <= last)).toEqual([]);
  const from = said.length, hand = w.game.view!.handNumber;
  until(40_000, () => w.game.happenings.some(e => e.kind === "deal_done"));
  until(1_200, () => w.things.list.filter(inRow).length === 5);
  const phases = said.slice(from).filter(e => ["pot_ended", "pot_pushed", "hand_ended", "deal_started", "deal_done"].includes(e.kind));
  console.log("phases", JSON.stringify(phases), "settled", w.tick, "starts", JSON.stringify(ear.starts));
  expect(phases.map(e => e.kind)).toEqual(["pot_ended", "pot_pushed", "hand_ended", "deal_started", "deal_done"]);
  const ended = phases.find(e => e.kind === "hand_ended")!;
  expect(seats.reduce((v, s) => v + ended.dollarsAfter[s], 0)).toBe(opening - paid);
  expect(w.game.view!.handNumber).toBe(hand + 1);
  checkLedger();
  const held = w.things.list.filter(t => t.kind === "card" && t.owner !== null);
  expect(seats.map(s => held.filter(t => t.owner === s).length)).toEqual([5, 5, 5, 5]);
  expect(new Set(held.map(t => String(t.data.rank) + t.data.suit)).size).toBe(20);
  const next = dealt.filter(r => r.tick > ended.tick).map(r => r.id);
  expect(next.sort()).toEqual(held.map(t => t.id).sort());
  expect(ear.starts.filter(s => s.id === deal && s.tick > ended.tick)).toHaveLength(20);
  expect(ear.starts.filter(s => s.id === deal)).toHaveLength(dealt.length);
  for (const id of [fuse, bang, bed, deal]) {
    const rows = w.sound.events.filter(e => e.id === id && e.action === "play");
    const starts = ear.starts.filter(s => s.id === id);
    if (id !== deal) expect(rows, id).toHaveLength(1);
    expect(starts.map(s => [s.take, s.routed]), id).toEqual(rows.map(e => [e.take, true]));
    if (id === fuse || id === bang) expect(starts[0].tick).toBe(jolts[0]);
  }
  expect(ear.player.sounding()).toContain(bed);
}, 180_000);
