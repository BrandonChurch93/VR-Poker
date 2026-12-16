// THE TAPE'S DOOR (the lead's B8306, Dec 16, 2026, by the sound's builder's mail of 1:01 and 1:02 AM MT): "play,
// stop and eject are the only keys, on eject open the door with a visible tape still in the mechanism, first Play
// from open physically reseats and closes before playback, trigger the existing tape.load file once on that motion
// and not on initial play, stop or eject. No fictitious extra item ... Preserve reset, pause/resume, radio and
// overlapping input semantics."
//
// The shop's half (src/shop/items.ts, src/shop/comeback.ts): the room remembers the door (recovery.room.tapeDoorOpen
// and the tick it last moved, tapeDoorMovedAtTick); the play that finds it open carries the note "tape_loaded" and
// one sound row tape.load beside the key's own tape.buttons. These rows give the uses to the shop's engine as the
// keys give them (tests/shop.boomkeys.test.ts is the fingertip's proof of the keys; the sound's builder rows the
// fingertip on this). Offline: no browser, no sound file is asked of the disk.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { createShopEngine, secondsToTicks } from "../src/shop";
import { resetRecoveryForNewNight } from "../src/shop/comeback";

type Kind = "play" | "stop" | "eject" | "tape_end";
const told = (shop: ReturnType<typeof createShopEngine>, kind: Kind) => {
  const got = shop.useItem({ item: "boombox", kind });
  const room = shop.recovery.room;
  return {
    notes: [...got.effect.notes],
    loads: got.effect.sounds.filter((s) => s.id === "tape.load").length,
    buttons: got.effect.sounds.filter((s) => s.id === "tape.buttons").length,
    made: got.effect.sounds.filter((s) => s.id === "tape.load").map((s) => ({ tick: s.tick, source: s.source })),
    open: room.tapeDoorOpen,
    moved: room.tapeDoorMovedAtTick,
    playing: room.boomboxPlaying,
    ducked: room.radioDucked,
    ends: room.tapeEndsAtTick,
  };
};

describe("the tape's door: eject opens it, the next play reseats the tape and shuts it, and tape.load is asked for on that play alone (B8306)", () => {
  it("the first play finds the door shut: no note tape_loaded, no row tape.load, the door has not moved", () => {
    const shop = createShopEngine();
    expect({ open: shop.recovery.room.tapeDoorOpen, moved: shop.recovery.room.tapeDoorMovedAtTick }).toEqual({ open: false, moved: null });
    const play = told(shop, "play");
    expect(play).toMatchObject({ notes: ["tape_playing", "radio_down"], loads: 0, buttons: 1, open: false, moved: null, playing: true, ducked: true });
  });

  it("stop does not move the door, and a play after a stop is no load", () => {
    const shop = createShopEngine();
    told(shop, "play");
    shop.advanceTicks(40);
    const stop = told(shop, "stop");
    expect(stop).toMatchObject({ notes: ["tape_stopped", "radio_restored"], loads: 0, buttons: 1, open: false, moved: null, playing: false, ducked: false });
    shop.advanceTicks(40);
    const again = told(shop, "play");
    expect(again).toMatchObject({ notes: ["tape_playing", "radio_down"], loads: 0, open: false, moved: null, playing: true });
  });

  it("eject opens the door once, on its own tick, with no load; a second eject and a stop leave it open and unmoved", () => {
    const shop = createShopEngine();
    told(shop, "play");
    shop.advanceTicks(50);
    const at = shop.tick;
    const eject = told(shop, "eject");
    expect(eject).toMatchObject({ notes: ["tape_ejected", "radio_restored"], loads: 0, buttons: 1, open: true, moved: at, playing: false, ducked: false, ends: null });
    shop.advanceTicks(20);
    const twice = told(shop, "eject");
    expect(twice).toMatchObject({ loads: 0, open: true, moved: at, playing: false });
    shop.advanceTicks(20);
    const stop = told(shop, "stop");
    expect(stop).toMatchObject({ loads: 0, open: true, moved: at, playing: false });
  });

  it("the play that finds the door open reseats the tape and shuts it: tape_loaded once, one row tape.load on that tick from the boombox, and the tape plays as any play (the radio down, its own length)", () => {
    const shop = createShopEngine();
    told(shop, "play");
    shop.advanceTicks(50);
    told(shop, "eject");
    shop.advanceTicks(secondsToTicks(config.talk.betweenCausesSeconds) + 1);
    const at = shop.tick;
    const play = told(shop, "play");
    expect(play).toMatchObject({ notes: ["tape_loaded", "tape_playing", "radio_down"], loads: 1, buttons: 1, open: false, moved: at, playing: true, ducked: true });
    expect(play.made).toEqual([{ tick: at, source: "boombox" }]);
    expect(play.ends, "the tape is out its own length after the play, as on a first play").toBe(at + 1 + secondsToTicks(config.music.tape.seconds, config));
    // The load is that play's alone: the stop and the play after it carry none, and the door stays shut.
    shop.advanceTicks(30);
    expect(told(shop, "stop")).toMatchObject({ loads: 0, open: false, moved: at });
    shop.advanceTicks(30);
    expect(told(shop, "play")).toMatchObject({ notes: ["tape_playing", "radio_down"], loads: 0, open: false, moved: at });
  });

  it("an eject with no tape playing opens the door all the same (the key is mechanical), and the play after it loads", () => {
    const shop = createShopEngine();
    const at = shop.tick;
    const eject = told(shop, "eject");
    expect(eject).toMatchObject({ notes: ["tape_ejected", "radio_restored"], loads: 0, open: true, moved: at, playing: false });
    shop.advanceTicks(30);
    expect(told(shop, "play")).toMatchObject({ notes: ["tape_loaded", "tape_playing", "radio_down"], loads: 1, open: false, playing: true });
  });

  it("the tape running out does not move the door: it stays shut, and the next play is no load", () => {
    const shop = createShopEngine();
    told(shop, "play");
    shop.advanceTicks(30);
    const out = told(shop, "tape_end");
    expect(out).toMatchObject({ notes: ["tape_ended_silently"], loads: 0, open: false, moved: null, playing: false });
    shop.advanceTicks(30);
    expect(told(shop, "play")).toMatchObject({ loads: 0, open: false, moved: null });
  });

  it("three rounds of eject and play ask for tape.load three times, once a round", () => {
    const shop = createShopEngine();
    let loads = 0;
    for (let round = 0; round < 3; round++) {
      loads += told(shop, "play").loads;
      shop.advanceTicks(40);
      loads += told(shop, "eject").loads;
      shop.advanceTicks(40);
      const play = told(shop, "play");
      loads += play.loads;
      expect(play.open, `round ${round + 1}: the door after the play`).toBe(false);
      shop.advanceTicks(40);
      loads += told(shop, "stop").loads;
      shop.advanceTicks(40);
    }
    expect(loads).toBe(3);
  });

  it("keeps an ejected cassette through a save, a seek and a stop; one Play reseats it once", () => {
    const before = createShopEngine();
    const world = emptyWorld(config, 1987);
    before.advanceTicks(87);
    told(before, "eject");
    before.advanceTicks(13);
    before.syncWorld(world);
    const open = JSON.parse(JSON.stringify(world.shop));
    expect(open).toMatchObject({ tapeDoorOpen: true, tapeDoorMovedAtTick: 87, boomboxPlaying: false });
    const restored = createShopEngine();
    restored.restoreMemory(JSON.stringify(before.exportMemory()));
    restored.syncWorld(world);
    expect(world.shop).toMatchObject({ tapeDoorOpen: true, tapeDoorMovedAtTick: 87, boomboxPlaying: false });
    expect(restored.sounds).toHaveLength(0);
    expect(told(restored, "stop")).toMatchObject({ open: true, moved: 87, loads: 0 });
    restored.advanceTicks(10);
    expect(told(restored, "play")).toMatchObject({ open: false, moved: 110, loads: 1, ducked: true });
    restored.advanceTicks(1);
    restored.syncWorld(world);
    expect(world.shop).toMatchObject({ tapeDoorOpen: false, tapeDoorMovedAtTick: 110, boomboxPlaying: true });
    expect(open.tapeDoorOpen).toBe(true);
    expect(told(restored, "play")).toMatchObject({ open: false, moved: 110, loads: 0 });
  });

  it("keeps the original end of the tape and restores the radio exactly once, including at night end", () => {
    const before = createShopEngine();
    before.advanceTicks(12);
    told(before, "eject");
    before.advanceTicks(27);
    const end = told(before, "play").ends!;
    before.advanceTicks(end - before.tick - 3);
    const saved = JSON.stringify(before.exportMemory());
    const restored = createShopEngine();
    restored.restoreMemory(saved);
    expect(restored.recovery.room).toMatchObject({ boomboxPlaying: true, radioDucked: true,
      tapeDoorOpen: false, tapeDoorMovedAtTick: 39, tapeEndsAtTick: end });
    restored.advanceTicks(2);
    expect(restored.recovery.room.radioDucked).toBe(true);
    restored.advanceTicks(1);
    expect(restored.tick).toBe(end);
    expect(restored.recovery.room).toMatchObject({ boomboxPlaying: false, radioDucked: false, tapeEndsAtTick: null });
    restored.onNightEnd();
    expect(restored.sounds.map(s => [s.id, s.action, s.tick])).toEqual([
      [config.music.tape.id, "stop", end], ["tape.hiss", "stop", end],
    ]);
    const quit = createShopEngine();
    quit.restoreMemory(saved);
    quit.onNightEnd();
    quit.onNightEnd();
    expect(quit.recovery.room).toMatchObject({ boomboxPlaying: false, radioDucked: false, tapeEndsAtTick: null });
    expect(quit.sounds.filter(s => s.action === "stop")).toHaveLength(2);
  });

  it("reads old saves and rejects a future hinge, an impossible duration or an open playing deck", () => {
    const shop = createShopEngine();
    const old = { tick: 20, boomboxPlaying: true };
    for (const raw of [old, { ...old, tapeDoorOpen: true, tapeDoorMovedAtTick: 21, tapeEndsAtTick: 1e11 }]) {
      expect(shop.restoreMemory(raw)).toMatchObject({ tapeDoorOpen: false, tapeDoorMovedAtTick: null, tapeEndsAtTick: null });
      expect(shop.recovery.room.radioDucked).toBe(true);
      shop.advanceTicks(1);
      expect(shop.recovery.room.tapeEndsAtTick).toBe(21 + secondsToTicks(config.music.tape.seconds, config));
    }
    expect(shop.restoreMemory({ tapeDoorMovedAtTick: -1, tapeEndsAtTick: 20, tapeDoorOpen: "yes" }))
      .toMatchObject({ tapeDoorOpen: false, tapeDoorMovedAtTick: null, tapeEndsAtTick: null });
    expect(shop.recovery.room.radioDucked).toBe(false);
  });

  it("a new night finds the door shut and unmoved, as it finds the tape stopped", () => {
    const shop = createShopEngine();
    told(shop, "play");
    shop.advanceTicks(30);
    told(shop, "eject");
    expect(shop.recovery.room.tapeDoorOpen).toBe(true);
    resetRecoveryForNewNight(shop.recovery);
    expect({ open: shop.recovery.room.tapeDoorOpen, moved: shop.recovery.room.tapeDoorMovedAtTick, playing: shop.recovery.room.boomboxPlaying }).toEqual({ open: false, moved: null, playing: false });
    expect(told(shop, "play")).toMatchObject({ notes: ["tape_playing", "radio_down"], loads: 0, open: false });
  });
});
