// SCRATCH, NOT COMMITTED (the lead's B5561 (6)): the night of tests/shop.lenshand.test.ts L2 (night.later, the
// config's seed, the camera bought by the card's press and taken by the right hand by the hands' own "take"), with
// one press of the snap while the hand holds it; every tick's inputs written down for the page tool
// /tmp/fg/lh/lensparts3.mjs. No src line is changed; copied into tests/, run, taken out.
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const PER = config.clock.tickHz / config.clock.captureFps;
describe("scratch: the camera held and snapped", () => {
  it("writes the rows", () => {
    const night = startNight({ preset: "night.later", seed: config.seed });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0, snapNow = false, T = -1;
    const rows: unknown[] = [];
    night.setSource({
      name: "scripted", gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:camera");
        if (snapNow && T < 0 && (tick - night.startTick) % PER === 0) { inputs.presses.push(SNAP); T = tick - night.startTick; }
        rows.push(JSON.parse(JSON.stringify({ tick: tick - night.startTick, head: inputs.head, left: inputs.hands.left, right: inputs.hands.right, presses: inputs.presses })));
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const had = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) { night.engine.step(1); const t = world.things.list.find((x) => !had.has(x.id) && x.kind === "camera"); if (t && t.asleep) id = t.id; }
    expect(id).not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "right", thing: id! }]);
    night.engine.step(240);
    expect(world.hands.right.holds).toBe(id);
    snapNow = true;
    night.engine.step(12);
    const thing = world.things.list.find((t) => t.id === id)!;
    writeFileSync("/dev/shm/gp/held/rows.heldsnap.json", JSON.stringify({ name: "heldsnap", thing: id, T, ticks: n, rows }));
    console.log(`MEASURED: rows written, ${n} ticks; the snap pressed on tick ${T} of the take; the right hand holds ${String(world.hands.right.holds)}; the thing's heldBy ${String(thing.heldBy)}; prints ${world.shop.prints.map((p) => `${p.id}@${p.tick - night.startTick}`).join(" ")} (the world's tick less the night's start ${night.startTick}); the camera at ${thing.p.map((x) => x.toFixed(4)).join(" ")}, its front's line ${JSON.stringify(thing.q.map((x) => Number(x.toFixed(4))))}`);
    expect(world.shop.prints.length).toBe(1);
  });
});
