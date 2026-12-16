// THE BALL DONNIE CATCHES, IN THE PAGE'S NIGHT (the list read: every line lasts its voice file; src/sound/testing/
// listread.ts). script/moments.json, G3.m07: "he throws it back when he has said it".
// WHY ITS OWN FILE: the list once read cannot be unread in the same process; tests/shop.ballback.test.ts keeps Node's
// silent lengths. MEASURED Dec 15, 2026 in the page (night.later, seed 1987, the same hands): Sal's G1.01 and A1.10
// ran to 201 ticks after the catch and Donnie's G3.08 began on the next tick; with the wait for his line counted from
// his own lines alone he threw the ball 81 ticks BEFORE he said it. The wait now counts from any man's line.
// Asserted by ticks; no wall time.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { BALL_CATCH, heldBallsOf, type BallBack } from "../src/shop/ballback";
import { LIST_READ, readTheList } from "../src/sound/testing/listread";

const hz = config.clock.tickHz;

describe("the ball at Donnie in the page's night (the list read)", () => {
  it("he has it in his hand until he has said his line of the catch, which waits for Sal's lines; then he throws it", async () => {
    const read = await readTheList();
    expect(read.timed).toBe(LIST_READ);
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:ball");
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.kind === "ball");
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the ball was not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    const eyes = tablePort.layout(world).menEyes.Donnie;
    hands.add([{ do: "take", hand: "left", thing: id! }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
    let caughtAt = -1;
    let backAt = -1;
    const lines: { id: string; speaker: string; from: number; to: number }[] = [];
    for (let i = 0; i < 1200 && backAt < 0; i++) {
      night.engine.step(1);
      const now = world.tick - 1;
      for (const l of world.talk.started) if (l.what === "line") lines.push({ id: l.lineId, speaker: l.speaker, from: now, to: l.endTick });
      if (caughtAt < 0 && heldBallsOf(world).some((h) => h.id === id && h.man === "Donnie")) caughtAt = now;
      if (((world.shop as unknown as { back?: BallBack[] }).back ?? []).some((b) => b.id === id)) backAt = now;
    }
    const told = `caught ${caughtAt}, given back ${backAt}; the lines begun: ${lines.map((l) => `${l.speaker} ${l.id} ${l.from} to ${l.to}`).join("; ") || "none"}`;
    console.log(`MEASURED (${read.timed}) ${told}`);
    expect(caughtAt, told).toBeGreaterThan(0);
    expect(backAt, told).toBeGreaterThan(caughtAt);
    const his = lines.find((l) => l.speaker === "Donnie" && l.id === "G3.08" && l.from >= caughtAt);
    expect(his, `${told}: his line of the catch`).toBeDefined();
    // Given back on the tick after his line's end, or one step of the talk's on (the line's end is the talk's own).
    expect(backAt, told).toBeGreaterThan(his!.to);
    expect(backAt - his!.to, told).toBeLessThanOrEqual(2);
    expect(backAt - caughtAt, told).toBeLessThanOrEqual(Math.round(BALL_CATCH.mostHoldSeconds * hz));
    console.log(`MEASURED he has it ${backAt - caughtAt} ticks (${((backAt - caughtAt) / hz).toFixed(2)} s); G3.08 began ${his!.from - caughtAt} ticks after the catch`);
  });
});
