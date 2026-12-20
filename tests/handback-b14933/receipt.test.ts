import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type InputSource, type World } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { stepPaths } from "../../src/scenes/table/cards";
import { cashWhatOf, keepThrownCash } from "../../src/scenes/table/cashkept";
import { moneyOf, potOf, potTo, pushToPot, stacksWorth, stepPotWaits } from "../../src/scenes/table/money";
import { bringBackStrays } from "../../src/scenes/table/queries";
import { layAt } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

// Subsystem proof, not a scripted poker outcome. Run the table transfers on
// one copy of the opening table. At the same tick use the stock quiet puppet
// fixture (men.handback) to isolate animation from other business and speech.
beforeAll(async () => { await readTheList(); });
it("returns the ten won back through the pot exactly as an unmarked ten, without paying again", () => {
  const n = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const { ctx, systems, world } = n.engine, clock = ctx.clock, k = clock.tickHz / clock.puppetStepHz;
  const controls = scriptedHands(config, tablePort, ctx.random, []);
  n.setSource({ name: "scripted", gripBlend: 1, at: (tick, w) => controls.at(tick, w) } as InputSource);
  n.engine.step(30);
  const opening = structuredClone(world.things);
  n.engine.step(1184 - world.tick);
  const vince = systems.find(s => s.name === "vince")!;
  const play = (mode: "plain" | "caught" | "won") => {
    const things = structuredClone(opening);
    const t = moneyOf(things, "You").find(x => x.kind === "stack" && x.asleep && !x.data.path)!;
    const id = t.id;
    const receipt = () => [t.data.keptBy, t.data.keptTick, t.data.keptLeaves];
    const totals = () => [...(["You", "Vince", "Sal", "Donnie"] as const).map(s => moneyOf(things, s)), potOf(things)]
      .map(list => list.reduce((sum, x) => sum + stacksWorth(x), 0));
    const count = () => totals().reduce((a,b) => a+b, 0);
    const all = count(), length = things.list.length;
    let tick = 30;
    const until = (end: number) => {
      while (tick < end) {
        stepPotWaits(things, tick, clock);
        stepPaths(things, tick++);
        things.happened.length = 0;
      }
    };
    const give = () => {
      expect(keepThrownCash(things, { what: cashWhatOf(id), stacks: 1, to: "Vince" }, tick, clock).caught).toBe(id);
      expect(t.owner).toBe("Vince");
      expect(t.data.keptBy).toBe("Vince");
      expect(t.data.path).toBe(true);
      expect(bringBackStrays(things, tick, clock, "floor")).not.toContain(id);
    };
    if (mode === "won") {
      give();
      const stamp = receipt();
      until(300);
      expect(t.data.path).not.toBe(true);
      const loose = moneyOf(things, "Vince").filter(x => x.kind === "stack");
      expect(pushToPot(things, "Vince", loose.length, tick, clock).some(x => x.id === id)).toBe(true);
      expect(t.owner).toBeNull();
      expect(t.data.spot).toBe("pot");
      expect(bringBackStrays(things, tick, clock, "floor")).not.toContain(id);
      until(600);
      expect(t.data.path).not.toBe(true);
      const pot = potOf(things).reduce((sum, x) => sum + stacksWorth(x), 0);
      expect(pot).toBeGreaterThan(0);
      potTo(things, "You", pot, tick, clock);
      expect(t.owner).toBe("You");
      expect(t.data.spot).toBe("pile");
      expect(t.data.path).toBe(true);
      expect(bringBackStrays(things, tick, clock, "floor")).not.toContain(id);
      expect(receipt()).toEqual(stamp);
      expect(potOf(things)).toHaveLength(0);
    }
    until(world.tick);
    const w: World = { ...structuredClone(world), things };
    const step = () => {
      stepPaths(things, w.tick);
      vince.step(w, stillInputs(w.tick, config), w.tick, ctx);
      things.happened.length = 0;
      w.tick++;
    };
    if (mode === "caught") {
      give();
      for (let i=0; i<k; i++) step();
      expect(w.men.Vince.handback).toBeUndefined();
      expect(linePoseAt(w, "Vince", w.tick, k)?.id).not.toBe("handback");
      expect(t.owner).toBe("Vince");
      return;
    }
    expect(t.owner).toBe("You");
    expect(t.data.spot).toBe("pile");
    expect(t.data.path).not.toBe(true);
    expect(t.asleep).toBe(true);
    const stamp = receipt(), before = totals(), game = structuredClone(w.game), shop = structuredClone(w.shop);
    layAt(things, t, -1.05, .16, t.q);
    expect(t.where).toBe("floor");
    expect(bringBackStrays(things, tick, clock, "floor")).toContain(id);
    expect(things.happened.filter(e => e.id === id && e.what === "came_back").map(e => e.on)).toEqual(["Vince"]);
    expect(bringBackStrays(things, tick, clock, "floor")).not.toContain(id);
    const leaves = t.data.pathT0;
    for (let i=0; i<k; i++) step();
    const pose = linePoseAt(w, "Vince", w.tick, k);
    const result = { id, look: w.men.Vince.lookAt, pose: pose?.id, share: pose?.R?.share };
    while (t.data.path && w.tick < tick + clock.tickHz * 5) step();
    expect(t.data.path).not.toBe(true);
    expect(t.where).toBe("table");
    expect(t.owner).toBe("You");
    expect(t.data.spot).toBe("pile");
    expect(receipt()).toEqual(stamp);
    expect(count()).toBe(all);
    expect(totals()).toEqual(before);
    expect(things.list).toHaveLength(length);
    expect(things.list.filter(x => x.id === id)).toHaveLength(1);
    expect(w.game).toEqual(game);
    expect(w.shop).toEqual(shop);
    console.log(JSON.stringify({mode, stamp, before, after:totals(), leaves, landed:w.tick, result}));
    return result;
  };
  play("caught");
  const plain = play("plain")!;
  expect(plain.look).toBe(plain.id);
  expect(plain.pose).toBe("handback");
  expect(plain.share).toBeGreaterThan(0);
  expect(play("won")).toEqual(plain);
}, 90000);
