// A LOOP'S ROWS IN A NIGHT'S LOG (B3520 (2), after the read of B3507).
//
// The four beds are read for loop and key alone; no stop row is asked of a bed (the lead's B3535 (2)).
// The rule is read by the list's kind, not by the id: what the list names a loop is one looped voice with a key,
// and a stop row when its source stops (the lead's B3535 (3)).
//
// A list item of kind "loop" (sound/sounds.json, through src/sound/book.ts) is one voice that runs until it is
// stopped. The live player (src/sound/player.ts) holds one voice under one key, loops it only when the row says
// `loop`, and ends it only at a stop row under that key. A play row of a loop written with no `loop` plays the file
// once to its end; written with no key it can never be stopped, and each further asking starts one more voice beside
// the last (MEASURED for B3507: five rows of clip.buzz with no key are five voices at once, +6.99 dB rms over one).
//
// So over a night's log:
//   (a) every play row of a list item of kind loop carries `loop` and a key;
//   (b) a stop row under that key follows it before the night ends.
// The beds are BED_IDS of src/sound/book.ts: the room's system opens them at the night's start and they sound to
// its last tick, so no stop row of theirs is in a night's log.
//
// The nights read are the shop's 125 gags, each a whole night of its own preset from sitting down
// (src/shop/gags.ts; played as tests/shop.gags.test.ts plays them), since the shop is who writes loops by hand.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { gagNames, presetOfGag, SHOP_GAGS } from "../src/shop/gags";
import { BED_IDS, SOUND } from "../src/sound/book";

const hz = config.clock.tickHz;
const isListLoop = (id: string): boolean => SOUND.get(id)?.loop === true;

/** What is wrong with the loops' rows of one gag's night, a line for each row; empty when nothing is. */
const wrongRows = (name: string): string[] => {
  const gag = SHOP_GAGS[name];
  const night = startNight({ preset: presetOfGag(name) });
  for (let t = 0; t < gag.seconds * hz; t++) night.engine.step(1);
  const events = night.engine.world.sound.events;
  const wrong: string[] = [];
  events.forEach((e, i) => {
    if (e.action !== "play" || !isListLoop(e.id)) return;
    const where = `${e.id} at tick ${e.tick} from ${e.source ?? "no source"}`;
    if (e.loop !== true) wrong.push(`${where}: no loop`);
    if (e.key === null) wrong.push(`${where}: no key`);
    if (BED_IDS.has(e.id)) return;
    if (e.key === null || !events.slice(i + 1).some((s) => s.action === "stop" && s.key === e.key)) wrong.push(`${where}: no stop row under its key before the night ends`);
  });
  return wrong;
};

describe("a loop's rows in a night's log", () => {
  it("the list names loops, and the shop's gags are there to be read", () => {
    const loops = [...SOUND.values()].filter((s) => s.loop).map((s) => s.id);
    expect(loops.length).toBeGreaterThan(0);
    for (const id of ["clip.buzz", "ext.blast", "tape.hiss"]) expect(loops, id).toContain(id);
    expect(gagNames().length).toBe(125);
  });

  it.each(gagNames())("%s: every play row of a list loop carries loop and a key, and a stop row under that key follows before the night ends", (name) => {
    expect(wrongRows(name)).toEqual([]);
  });
});
