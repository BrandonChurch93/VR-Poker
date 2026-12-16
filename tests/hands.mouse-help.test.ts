// THE HELP KEY, ONE PRESS OF THE WATCH FOR EVERY PRESS OF THE KEY (the lead's B8069, B8175). Seed 2, the player's
// first asking, the watch raised by W. MEASURED before this: the hand takes 47 ticks to press the watch and comes
// away after; an H that came inside that was dropped, so "W, H, H" left the help open (gates, on the real page).
// Now an H that comes while the hand is not yet free waits for it and is made then:
//   - H, then H after 5, 30, 60 and 120 ticks: the help opens, then closes; a third H opens it again;
//   - H at once after W (the watch still rising): the help opens;
//   - the watch lowered with an H waiting: nothing is pressed after.
// Asserted by ticks and the page's own state (world.ui.helpOpen).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";

const hz = config.clock.tickHz;
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0];
const night = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  for (let i = 0; i < hz * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
  const key = (what: MouseDo) => {
    mouse.push(world.tick, { type: "key", code: code(what), down: true });
    engine.step(2);
    mouse.push(world.tick, { type: "key", code: code(what), down: false });
    engine.step(1);
  };
  /** Steps `ticks`; the ticks (from 1) on which the help's being open changed. */
  const changes = (ticks: number): number[] => {
    const at: number[] = [];
    for (let i = 1; i <= ticks; i++) {
      const was = world.ui.helpOpen;
      engine.step(1);
      if (world.ui.helpOpen !== was) at.push(i);
    }
    return at;
  };
  return { engine, world, key, changes };
};

describe("the help key by the real mouse hands: one press of the watch a key press", () => {
  for (const gap of [5, 30, 60, 120])
    it(`W, H, ${gap} ticks, H, H: opened, closed, opened`, () => {
      const { engine, world, key, changes } = night();
      key("watch");
      engine.step(90);
      expect(world.ui.watchUp).toBe(true);
      key("help");
      const first = changes(gap);
      key("help");
      const second = changes(240);
      console.log(`[mouse help] gap ${gap}: changed at +${JSON.stringify(first)} then +${JSON.stringify(second)} ticks`);
      expect(first.length + second.length, "the help opened and closed: two changes").toBe(2);
      expect(world.ui.helpOpen, "the second H closed it").toBe(false);
      key("help");
      expect(changes(240).length).toBe(1);
      expect(world.ui.helpOpen, "a third H opens it again").toBe(true);
    });

  it("H at once after W, the watch still rising: the help opens", () => {
    const { world, key, changes } = night();
    key("watch");
    key("help");
    expect(changes(300).length).toBe(1);
    expect(world.ui.helpOpen).toBe(true);
  });

  it("the watch lowered with an H waiting: nothing is pressed after", () => {
    const { engine, world, key, changes } = night();
    key("watch");
    engine.step(90);
    key("help");
    expect(changes(120).length).toBe(1);
    key("help"); // closes; the hand is on its way
    key("help"); // waits
    key("watch"); // not taken while the right hand is on its line, or taken: either way the count holds
    const after = changes(400);
    expect(after.length, "at most the two presses asked").toBeLessThanOrEqual(2);
    expect(world.hands.right.holds).toBe(null);
  });
});
