import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createNight } from "../src/game/night";
import { createBench } from "../src/talk/bench";
import { startNight } from "../src/capture/worldtake";
import { nextLineTick } from "../src/talk/system";

describe("room for a reaction before the next scheduled word or poker move", () => {
  it("reads a cancellable timer without choosing a line, even when another man could answer", () => {
    const b = createBench({ seed: 1987 });
    const t = b.talk;
    expect(t.nextLineTick()).toBeNull();
    b.tell("stare.start", { man: "Vince" });
    const at = b.tick() + Math.round(config.game.stareSeconds * config.clock.tickHz);
    expect(t.nextLineTick()).toBe(at);
    expect(t.nextLineTick("Sal")).toBe(at);
    b.run(1 / config.clock.tickHz);
    b.tell("stare.end", { man: "Vince" });
    expect(t.nextLineTick()).toBeNull();
  });

  it("reads the actual pace draw, not an average or the previous actor's due tick", () => {
    const n = createNight({ seed: 1987, player: null });
    let steps = 0;
    for (let i = 0; i < 4000 && n.pending()?.actor !== "You"; i++) {
      const due = n.nextStepTick, before = n.stepNumber, tick = n.tick;
      expect(due).not.toBeNull();
      n.step();
      if (n.stepNumber !== before) {
        steps++;
        expect(tick).toBeGreaterThanOrEqual(due!);
      }
    }
    expect(steps).toBeGreaterThan(0);
    expect(n.pending()?.actor).toBe("You");
    expect(n.nextStepTick).toBeNull();
  });

  it("is world-local, has no effect on moves or speech, and does not appear on a replay copy", () => {
    const open = () => startNight({ preset: "night.first", seed: 1987 }).engine;
    const a = open(), b = open();
    const w = a.world;
    let waiting = 0, scheduled = 0;
    for (let i = 0; i < 820; i++) {
      a.step(1);
      if (w.game.nextStepTick != null) scheduled++;
      if (nextLineTick(w) != null) waiting++;
      nextLineTick(w, "Vince");
      nextLineTick(w, "Sal");
    }
    b.step(820);
    expect(scheduled).toBeGreaterThan(0);
    expect(waiting).toBeGreaterThan(0);
    expect(w.game).toEqual(b.world.game);
    expect(w.talk).toEqual(b.world.talk);
    const copy = structuredClone(w);
    copy.talk.coming = [];
    expect(nextLineTick(copy)).toBeNull();
  }, 90_000);
});
