// THE TAPE RUNS OUT (kit/13-SHOP.md, section 5, `boombox`: "It plays Donnie's tape (`music.tape`). While it plays
// the radio is down."; kit/addenda/001-shop-lines.md: "Boombox. The tape running out raises nothing.").
// Donnie's tape is config.music.tape.seconds long. Until Dec 15, 2026 nothing in the game said the tape had run
// out: the use `tape_end` was given by a gag's press alone, so in a night the play key stayed down, the hiss went
// on and the radio stayed down until stop, eject or the night's end. Now the shop's engine says it itself, on the
// tick the tape's last second ends. Asserted by ticks; no wall time.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { createShopEngine } from "../src/shop/engine";
import { usePress } from "../src/shop/gags";

const hz = config.clock.tickHz;
const TAPE = Math.round(config.music.tape.seconds * hz);

describe("the tape runs out by the engine's own count", () => {
  it("(1) play: the boombox plays for the tape's own length and no longer; on that tick the tape and its hiss get their stop rows, the radio is let up, no event is raised", () => {
    const shop = createShopEngine();
    shop.advanceTicks(100);
    // A use is given between two steps: its rows are the next step's (from + 1), as row (4) measures in the night.
    const from = shop.tick;
    const played = shop.useItem({ item: "boombox", kind: "play" });
    expect(played.resolutions.map((r) => r.event)).toEqual(["use.boombox.play"]);
    expect(shop.recovery.room.tapeEndsAtTick).toBe(from + 1 + TAPE);
    shop.advanceTicks(TAPE);
    expect(shop.tick).toBe(from + TAPE);
    expect([shop.recovery.room.boomboxPlaying, shop.recovery.room.radioDucked]).toEqual([true, true]);
    const eventsBefore = shop.raisedEvents.length;
    const soundsBefore = shop.sounds.length;
    shop.advanceTicks(1);
    expect([shop.recovery.room.boomboxPlaying, shop.recovery.room.radioDucked, shop.recovery.room.tapeEndsAtTick]).toEqual([false, false, null]);
    const stops = shop.sounds.slice(soundsBefore);
    expect(stops.map((s) => [s.id, s.action, s.key, s.tick])).toEqual([
      [config.music.tape.id, "stop", "boombox.tape", from + 1 + TAPE],
      ["tape.hiss", "stop", "boombox.hiss", from + 1 + TAPE],
    ]);
    expect(shop.raisedEvents.length).toBe(eventsBefore);
    // Nothing more comes of it later.
    shop.advanceTicks(TAPE + 10);
    expect(shop.sounds.slice(soundsBefore).length).toBe(2);
    console.log(`MEASURED the tape: ${config.music.tape.seconds} s is ${TAPE} ticks at ${hz} a second; the use given after the step of tick ${from}, the tape out on the step of tick ${from + 1 + TAPE}`);
  });

  it("(2) stopped or ejected before its end, the tape does not run out later; played again, it runs its whole length anew", () => {
    for (const kind of ["stop", "eject"] as const) {
      const shop = createShopEngine();
      shop.advanceTicks(100);
      shop.useItem({ item: "boombox", kind: "play" });
      shop.advanceTicks(600);
      shop.useItem({ item: "boombox", kind });
      expect(shop.recovery.room.tapeEndsAtTick, kind).toBeNull();
      const soundsBefore = shop.sounds.length;
      shop.advanceTicks(TAPE + 10);
      expect(shop.sounds.slice(soundsBefore), kind).toEqual([]);
      const again = shop.tick;
      shop.useItem({ item: "boombox", kind: "play" });
      expect(shop.recovery.room.tapeEndsAtTick, kind).toBe(again + 1 + TAPE);
      shop.advanceTicks(TAPE);
      expect(shop.recovery.room.boomboxPlaying, kind).toBe(true);
      shop.advanceTicks(1);
      expect(shop.recovery.room.boomboxPlaying, kind).toBe(false);
    }
  });

  it("(3) a boombox found playing with no end written (a state read back from memory) plays one whole tape from the tick it is found and then runs out", () => {
    const shop = createShopEngine();
    shop.advanceTicks(50);
    shop.recovery.room.boomboxPlaying = true;
    shop.recovery.room.radioDucked = true;
    shop.advanceTicks(1);
    expect(shop.recovery.room.tapeEndsAtTick).toBe(shop.tick + TAPE);
    shop.advanceTicks(TAPE);
    expect([shop.recovery.room.boomboxPlaying, shop.recovery.room.radioDucked]).toEqual([false, false]);
  });
});

describe("the tape runs out in the real night", () => {
  it("(4) the boombox bought and played by the card's and the use's own press: the tape's stop row is of the tick its own length after its play row, world.shop.boomboxPlaying (which the play key is drawn down by, src/shop/boomkeys3d.ts) is false from that step and the radio is given a piece again", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:boombox");
        if (n === 900) inputs.presses.push(usePress({ item: "boombox", kind: "play" }));
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    let playedAt = -1;
    let outAt = -1;
    let radioBack = -1;
    let radioDownSeen = false;
    const stops: string[] = [];
    let rowPlay = -1;
    let rowStop = -1;
    let heard = world.sound.events.length;
    for (let i = 0; i < 900 + TAPE + 2400 && radioBack < 0; i++) {
      night.engine.step(1);
      const now = world.tick - 1;
      const playing = world.shop.boomboxPlaying === true;
      if (playedAt < 0 && playing) playedAt = now;
      if (playedAt >= 0 && outAt < 0 && !playing) outAt = now;
      if (playing && world.room.radio.pieceId === null) radioDownSeen = true;
      for (; heard < world.sound.events.length; heard++) {
        const e = world.sound.events[heard] as unknown as { id: string; action?: string; key?: string; tick: number };
        if (e.key === "boombox.tape" && e.action !== "stop" && rowPlay < 0) rowPlay = e.tick;
        if (e.key === "boombox.tape" && e.action === "stop") rowStop = e.tick;
        if (outAt >= 0 && now === outAt && e.action === "stop") stops.push(`${e.id}:${e.key}`);
      }
      if (outAt >= 0 && world.room.radio.pieceId !== null) radioBack = now;
    }
    const told = `the real night: the tape's play row is of tick ${rowPlay}, its stop row of tick ${rowStop} (${rowStop - rowPlay} ticks; the tape is ${TAPE}); world.shop.boomboxPlaying true from the step of tick ${playedAt}, false from the step of tick ${outAt}; stop rows on that tick: ${stops.join(", ") || "none"}; the radio has a piece again on tick ${radioBack}; the game was at stage "${world.game.view?.stage}", the night ${(world.game as unknown as { nightOver?: boolean }).nightOver ? "over" : "on"}`;
    console.log(`MEASURED ${told}`);
    expect(playedAt, told).toBeGreaterThan(0);
    expect(rowPlay, told).toBeGreaterThan(0);
    expect(rowStop - rowPlay, told).toBe(TAPE);
    expect(outAt, told).toBeGreaterThan(playedAt);
    expect(stops, told).toContain(`${config.music.tape.id}:boombox.tape`);
    expect(stops, told).toContain("tape.hiss:boombox.hiss");
    expect(radioDownSeen, told).toBe(true);
    expect(radioBack, told).toBeGreaterThanOrEqual(outAt);
  });
});
