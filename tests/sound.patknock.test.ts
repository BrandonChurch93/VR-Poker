// KEEPING ALL FIVE AT THE DRAW IS A KNOCK, NOT A CARD SLID (soundOfHappening of src/sound/system.ts; the lead's
// B8249 and his mail of Dec 15, 2026, 11:53 PM MT: "go ahead on contact gaps and free triggers for events with
// available assets").
//
// WHAT WAS: the game says `cards_swapped` for a seat that gives up none (count 0) as for one that gives up some, and
// the sound played cards.slide ("the player slides unwanted cards forward to swap them", sound/sounds.json) for both.
// With count 0 no card moves: the table lays none on its way (src/scenes/table/index.ts, `e.count > 0`). What the
// seat does is knock: the player's move for it is `{ do: "knock" }` (src/game/game.ts, playerDraw), a man's "ask for
// cards" and the dealer's "dealer draws" with 0 are one key marked "knock" (src/scenes/sal/puppet/actions.ts).
//
// WHAT IS ASKED: by the rule alone, count 0 is table.knock at the seat and any other count cards.slide; and in a played
// night (night.first, seed 9, the made-up player), tick by tick, every `cards_swapped` the game says is one play on
// that tick at that seat of the one sound and not the other.
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how it sounds, a real hand. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { soundOfHappening } from "../src/sound/system";

const FULL_HOUSE = [
  { rank: 13, suit: "c" },
  { rank: 13, suit: "d" },
  { rank: 13, suit: "h" },
  { rank: 9, suit: "c" },
  { rank: 9, suit: "s" },
] as const;
const swapped = (seat: string, count: number) => ({ kind: "cards_swapped", seat, count, why: null }) as never;

describe("keeping all five at the draw", () => {
  it("by the rule: none given up is the knock at the seat, any given up is the cards slid", () => {
    for (const seat of ["You", "Sal", "Vince", "Donnie"]) {
      expect(soundOfHappening(swapped(seat, 0))).toMatchObject({ id: "table.knock", source: `seat:${seat}` });
      for (const n of [1, 2, 3]) expect(soundOfHappening(swapped(seat, n))).toMatchObject({ id: "cards.slide", source: `seat:${seat}` });
    }
  });

  it("in a played night every draw sounds once on its tick at its seat: a knock for none, a slide for some", { timeout: 240_000 }, () => {
    // The player is dealt a full house on the first deal (the address's own `cards`: src/capture/worldtake.ts,
    // deckWith), so the made-up player keeps all five by his own rule (src/game/player.ts: "a made hand").
    const night = startNight({ preset: "night.first", seed: 9, mode: "capture", autoplay: true, cards: FULL_HOUSE });
    const world = (): World => night.engine.world;
    let at = 0;
    let gave = 0;
    const kept: string[] = [];
    for (let t = 0; t < 30_000 && !world().game.over; t++) {
      const tick = world().tick;
      night.engine.step(1);
      const w = world();
      const rows = w.sound.events.slice(at);
      at = w.sound.events.length;
      for (const e of w.game.happenings) {
        if (e.kind !== "cards_swapped") continue;
        const here = rows.filter((r) => r.action === "play" && r.source === `seat:${e.seat}` && (r.id === "table.knock" || r.id === "cards.slide"));
        expect(here.map((r) => `${r.tick} ${r.id}`), `${e.seat} gave up ${e.count}`).toEqual([`${tick} ${e.count === 0 ? "table.knock" : "cards.slide"}`]);
        if (e.count === 0) kept.push(`${tick} ${e.seat}`);
        else gave++;
      }
    }
    console.log(`MEASURED night.first seed 9, the player dealt a full house, to tick ${world().tick}: ${kept.length + gave} draws said; ${kept.length} kept all five, each one table.knock on its tick at its seat (${kept.join("; ")}); ${gave} gave up cards, each one cards.slide`);
    expect(kept.some((k) => k.endsWith(" You")), "the player keeps all five").toBe(true);
    expect(gave, "and a seat gives some up").toBeGreaterThan(0);
  });
});
