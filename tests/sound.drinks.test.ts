// A DRINK ON A MAN SOUNDS (Dec 15, 2026). The shop asks for liquid.thrown (a full glass thrown at a man) and
// liquid.poured (a glass, a beer or the bottle poured over him) by its own hooks (src/shop/items.ts; the shop
// builder's tests/shop.drinksound.test.ts holds the asking). What is held here is the sound's half: in the whole
// game the asking becomes one play row of the log, at the man, with a gain and a piece of the list, and the two
// have left the plan for the loader's list of what only the shop plays.
//
// The nights are the shop's own three gags of a drink on a man (src/shop/gags.ts: hands.drink.<man>), each a whole
// night of its preset from sitting down. MEASURED in Node. How it sounds, and a headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { presetOfGag, SHOP_GAGS } from "../src/shop/gags";
import { SOUND } from "../src/sound/book";
import { PLAYED_AHEAD, PLAYED_BY_A_LOOSE_THING, PLAYED_BY_THE_SHOP_ALONE } from "../src/sound/loader";
import { rankedOf } from "../src/sound/log";

const hz = config.clock.tickHz;
/** The drink each gag puts on its man (src/shop/gags.ts, case "drink"): Sal a glass thrown, Vince a beer poured, Donnie the bottle poured. */
const DRINKS = [
  ["hands.drink.sal", "Sal", "liquid.thrown"],
  ["hands.drink.vince", "Vince", "liquid.poured"],
  ["hands.drink.donnie", "Donnie", "liquid.poured"],
] as const;

describe("a drink on a man sounds", () => {
  it("both are on the list with their pieces, have left the plan, and wait with what only the shop plays (not ahead of the first night's lines)", () => {
    const plan = JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] };
    for (const id of ["liquid.thrown", "liquid.poured"]) {
      expect(SOUND.get(id), id).toBeDefined();
      expect(rankedOf(id).length, id).toBeGreaterThan(0);
      expect(plan.entries.some((e) => e.id === id), id).toBe(false);
      expect(PLAYED_BY_THE_SHOP_ALONE, id).toContain(id);
      expect(PLAYED_AHEAD, id).not.toContain(id);
      expect(PLAYED_BY_A_LOOSE_THING, id).not.toContain(id);
    }
  });

  it.each(DRINKS)("%s, the whole night of the gag: one play row of the drink's sound, at %s, with a gain and a piece of the list", (name, man, id) => {
    const night = startNight({ preset: presetOfGag(name) });
    for (let t = 0; t < SHOP_GAGS[name].seconds * hz; t++) night.engine.step(1);
    const rows = night.engine.world.sound.events.filter((e) => e.id.startsWith("liquid."));
    expect(rows.map((e) => `${e.action} ${e.id} ${e.source}`)).toEqual([`play ${id} ${man}`]);
    const row = rows[0];
    expect(row.gain).toBeGreaterThan(0);
    expect(row.gain).toBeLessThanOrEqual(1);
    expect(row.loop).toBe(false);
    expect(row.take).toBeGreaterThanOrEqual(0);
    expect(row.take).toBeLessThan(rankedOf(id).length);
    // At the man's place of the mix (where every hook of the shop that names a man sounds): his side of the table,
    // away from the player's (the player sits at z > 0).
    const at = row.at as number[];
    expect(at[2]).toBeLessThanOrEqual(0);
    expect(Math.hypot(at[0], at[2])).toBeGreaterThan(0.3);
    console.log(`MEASURED, ${name}: ${id} on tick ${row.tick} of ${SHOP_GAGS[name].seconds * hz}, source ${row.source}, gain ${row.gain.toFixed(3)}, piece ${row.take} of ${rankedOf(id).length}, at (${at.map((v) => v.toFixed(2)).join(", ")})`);
  }, 120000);
});
