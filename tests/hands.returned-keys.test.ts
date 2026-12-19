// Keep one offer open while the keys move. Only the offer and key positions
// are supplied: the clock, key stamp, actual table port and reader all run.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs, type World } from "../src/core/world";
import { movesSystem } from "../src/hands/moves";
import { pokerKeys } from "../src/hands/shortcuts";
import { tablePort } from "../src/hands/table-port";
import { makeThing } from "../src/scenes/table/things";

const settle = Math.round(config.game.commitSeconds * config.clock.tickHz);

function offer() {
  const engine = createEngine({ seed: 5, config, mode: "live", autoplay: false, systems: [movesSystem(tablePort)] });
  const w = engine.world, keyboard = pokerKeys();
  w.ui.screen = "seated";
  w.game.pending = { actor: "You", what: "stake_keys" };
  w.game.view = { stage: "keys_offer", handNumber: 3, nightNumber: 1, nightOver: false,
    keysHand: false, player: { hasKeys: true, stacksPastTheLine: 0 } } as World["game"]["view"];
  const keys = makeThing(w.things, "keys", [0, config.seat.tableHeightM + .003, .4], { owner: "You" });
  let next: string | null = null;
  engine.setSource({ name: "keys", at: (tick) => {
    const inputs = stillInputs(tick, config);
    inputs.hands.right.tracked = true;
    if (next) inputs.presses.push(next);
    return inputs;
  } });
  const told: number[] = [];
  const step = (press = false) => {
    next = press ? keyboard.press(w, "y") : null;
    if (press) expect(next).not.toBeNull();
    const at = w.tick;
    engine.step(1);
    for (const action of w.hands.moves) {
      expect(action.do).toBe("stake_keys");
      told.push(at);
    }
  };
  return { w, keys, step, told };
}

describe("a shortcut while the car keys are away", () => {
  it.each(["floor", "man", "air"] as const)("does not keep Y from %s for the return", place => {
    const { w, keys, step, told } = offer();
    keys.where = place;
    keys.data.path = place !== "floor";
    step(true);
    expect(told).toEqual([]);
    keys.where = "table";
    keys.data.path = false;
    keys.asleep = true;
    for (let i = 0; i < settle + 5; i++) step();
    expect(told).toEqual([]);
    const again = w.tick;
    step(true);
    for (let i = 0; i < settle + 5; i++) step();
    expect(told).toEqual([again]);
  });

  it("a deliberate throw commits exactly once, after settling, even with Y in flight", () => {
    const { w, keys, step, told } = offer();
    keys.where = "hand";
    keys.heldBy = "right";
    w.hands.right.holds = keys.id;
    step();
    keys.heldBy = w.hands.right.holds = null;
    keys.where = "air";
    keys.p[2] = -.12;
    keys.asleep = false;
    step(true);
    step();
    expect(told).toEqual([]);
    keys.where = "table";
    keys.asleep = true;
    const landed = w.tick;
    expect(tablePort.pastTheLine(w).keys).toBe(true);
    for (let i = 0; i < settle; i++) step();
    expect(told).toEqual([]);
    step(true);
    for (let i = 0; i < settle + 5; i++) step();
    expect(told).toEqual([landed + settle]);
  });
});
