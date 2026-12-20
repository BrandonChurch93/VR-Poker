import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { createShopEngine } from "../../src/shop/engine";
import { deckPlaying, hingeOf } from "../../src/shop/decks";
import { doorShare } from "../../src/shop/boomdoor";
import { writeShopMemory } from "../../src/shop/memory";

function served() {
  const e = createShopEngine();
  const w = emptyWorld(config, 1987);
  for (const item of ["lighter", "boombox", "boombox"] as const) {
    e.buyDirect(item);
    e.advanceTicks(config.clock.tickHz * 10);
  }
  e.syncWorld(w);
  const decks = w.shop.bought.filter(b => b.item === "boombox").map(({ uid }, i) =>
    makeThing(w.things, "boombox", [i ? .4 : -.4, .149, .8], { id: uid, data: { bought: uid } }));
  expect(decks.map(t => t.id)).toEqual(["bought.2", "bought.3"]);
  e.readWorld(w);
  const press = (uid: string, kind: "play" | "eject" | "stop") =>
    e.useItem({ item: "boombox", kind }, { kind: "boombox", uid }).effect;
  return { e, w, press, a: decks[0], b: decks[1] };
}

it("remaps an open idle door and the playing deck by receipt tick, silently, through playback expiry", () => {
  const { e, w, a, b, press } = served();
  press(b.id, "play");
  const ends = e.recovery.room.tapeEndsAtTick!;
  e.advanceTicks(2);
  const moved = e.tick;
  expect(press(a.id, "eject").sounds.map(s => [s.id, s.source])).toEqual([["tape.buttons", "thing:" + a.id]]);
  e.advanceTicks(5);
  const snap = e.exportMemory();
  // A saved list without the older lighter gives both surviving decks new UIDs.
  const after = createShopEngine();
  after.restoreMemory(writeShopMemory({ ...snap, bought: snap.bought.slice(1) }));
  after.syncWorld(w);
  expect(after.sounds).toEqual([]);
  expect(after.recovery.room.tapeEndsAtTick).toBe(ends);
  expect(deckPlaying(w.shop, "bought.2")).toBe(true);
  expect(deckPlaying(w.shop, "bought.1")).toBe(false);
  const h = hingeOf(w.shop, "bought.1");
  expect(h).toMatchObject({ tapeDoorOpen: true, tapeDoorMovedAtTick: moved, tapeDoorOpenAtMove: 0 });
  expect(doorShare(h.tapeDoorOpen, h.tapeDoorMovedAtTick, h.tapeDoorOpenAtMove, after.tick)).toBeGreaterThan(0);
  expect(hingeOf(w.shop, "bought.2").tapeDoorOpen).toBe(false);
  after.advanceTicks(ends - after.tick - 1);
  expect(after.recovery.room.radioDucked).toBe(true);
  after.step();
  expect(after.recovery.room.radioDucked).toBe(false);
  expect(after.sounds.map(s => [s.tick, s.key, s.action, s.source])).toEqual([
    [ends, "boombox.tape", "stop", "thing:bought.2"],
    [ends, "boombox.hiss", "stop", "thing:bought.2"],
  ]);
});

it("refuses missing, mismatched and away physical orders even with a spare", () => {
  const { e, a, b, press } = served();
  const before = e.sounds.length;
  for (const uid of ["bought.1", "bought.404"]) expect(press(uid, "play").blocked).toBe(true);
  a.data.bought = b.id;
  expect(press(a.id, "eject").blocked).toBe(true);
  a.data.bought = a.id;
  a.where = "away";
  expect(press(a.id, "play").blocked).toBe(true);
  expect(e.sounds.length).toBe(before);
  expect(e.recovery.room.boomboxPlaying).toBe(false);
  expect(press(b.id, "play").sounds.every(s => s.source === "thing:" + b.id)).toBe(true);
  expect(e.recovery.room.boomboxPlaying).toBe(true);
});

it("restores a legacy single deck quietly and drops orphan hinge state on a subsequent restore", () => {
  const { e, w, b, press } = served();
  press(b.id, "eject");
  const snap = e.exportMemory();
  expect(snap.decks).toBeDefined();
  const only = snap.bought.slice(2);
  const old = { ...snap, bought: only, decks: undefined };
  const n = createShopEngine();
  n.restoreMemory(old);
  n.syncWorld(w);
  expect(hingeOf(w.shop, "bought.1").tapeDoorOpen).toBe(true);
  expect(n.sounds).toEqual([]);
  n.restoreMemory(snap);
  expect(n.restoreMemory({ ...snap, bought: [] }).decks).toBeUndefined();
  n.syncWorld(w);
  expect(w.shop.bought).toEqual([]);
  expect(w.shop).not.toHaveProperty("decks");
  expect(n.sounds).toEqual([]);
});
