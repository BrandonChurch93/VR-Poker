import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { rollBreakStepsOf } from "../../src/scenes/sal/built/rollbreak";
import { startPath } from "../../src/scenes/table/cards";
import { registerHandSteps } from "../../src/scenes/table/handsteps";
import { stepsOnMove } from "../../src/scenes/table/onmove";
import { makeThing } from "../../src/scenes/table/things";
import { createSoundSystem } from "../../src/sound/system";

// Isolate a cancellation: the receipt and the arm plan survive, but the move
// was cut before the stacks could ride. Neither the grab nor the plan is proof.
it("a refund cut a tick before contact stays silent", () => {
  const w = emptyWorld(config, config.seed);
  const ctx = { config, random: createRandom(config.seed), clock: clockNumbers(config) };
  const sound = createSoundSystem({ gameSounds: false });
  sound.init?.(w, ctx);
  const off = registerHandSteps("Sal", rollBreakStepsOf);
  try {
    const t = makeThing(w.things, "stack", [0, 0.94, -0.499], {
      owner: "You", where: "man", data: { owedBack: 99, spot: "pile" },
    });
    startPath(t, [0.15, 0.43], [0, 0, 0, 1], 99, ctx.clock, {
      waitsWith: "man", by: { seat: "Sal", kind: "refund", to: "You", nth: 0, of: 1 },
    });
    w.things.owedBack = { tick: 99, hand: "Sal", to: "You", stacks: 1, things: [t.id] };
    Object.assign(w.men.Sal, { action: "break a roll", args: ["refund"], actionSince: 100, actionUntil: 152 });
    Object.assign(t.data, { mvAction: "break a roll", mvArgs: '["refund"]', mvVariant: 0,
      mvSince: 100, mvUntil: 152, mvKnown: 101, mvCut: 128 });
    const ride = stepsOnMove(w.things.list, t)!;
    expect([ride.move.cutAt, ride.steps.touch]).toEqual([128, 129]);
    for (w.tick = 100; w.tick < 152; w.tick++) sound.step(w, stillInputs(w.tick, config), w.tick, ctx);
    expect(w.sound.events.filter(e => e.id === "money.handle")).toEqual([]);
  } finally { off(); }
});
