import { expect, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { stillInputs, type Pose } from "../src/core/world";
import { jointsOf } from "../src/hands/skeleton";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

it("closed joints on first seating must not take the stake; opening then closing may", async () => {
  await readTheList();
  const rest = stillInputs(0, config);
  const left: Pose = { p: [-0.33668521, 0.81175239, 0.39855173], q: [0.0745206, 0.1040629, -0.0078194, 0.99174414] };
  const right: Pose = { p: [0.32092479, 0.94968433, 0.60618671], q: [-0.27439457, 0.08011943, -0.87338126, 0.39432686] };
  const sample = (x: number): HeadsetFrame => ({
    head: { p: [0, 1.2, 0.9], q: [-0.234057, 0, 0, 0.9722229] },
    left: { ...noHeadsetHand(), joints: jointsOf("left", left, x, [x, x, x, x, x]) },
    right: { ...noHeadsetHand(), joints: jointsOf("right", right, x, [x, x, x, x, x]) },
  });
  const cases = ["initial", "resume", "mouse", "intentional"] as const;
  const result: number[] = [];
  for (const mode of cases) {
    const night = startNight({ seed: 3199234265, mode: "live", byHands: true, autoplay: false });
    const { engine } = night, w = engine.world;
    let frame: HeadsetFrame | null = sample(0);
    let xr = headsetSource(() => frame, rest);
    const mouse = mouseHands(config, tablePort);
    const live = sessionInputs({
      get name() { return frame ? xr.name : mouse.name; },
      at: (t, world) => frame ? xr.at(t, world) : mouse.at(t, world),
    }, () => frame);
    live.endSession(null); // v1 startGame, not a tracking gap
    night.setSource(live);
    const run = (ticks: number) => {
      let held = 0;
      for (let i = 0; i < ticks; i++) {
        engine.step(1);
        if (w.hands.left.holds || w.hands.right.holds) held++;
        const g = w.game.view!, deck = w.things.list.filter(c => c.kind === "card");
        if (deck.length !== 52 || new Set(deck.map(c => c.data.index)).size !== 52 ||
            Object.values(g.seats).reduce((n, s) => n + s.dollars, g.potDollars) !== 800 ||
            w.hands.autoplay || w.hands.presses.length || w.hands.moves.some(m => m.do !== "thing")) throw Error(mode + " " + w.tick);
      }
      return held;
    };
    if (mode !== "initial") expect(run(96)).toBe(0);
    if (mode === "resume" || mode === "mouse") {
      live.endSession(engine.lastInputs);
      xr = headsetSource(() => frame, engine.lastInputs ?? rest);
    }
    frame = mode === "mouse" ? null : sample(1);
    if (!frame) mouse.push(w.tick, { type: "move", x: 0, y: 0 });
    const held = run(96);
    console.log(mode, held, w.hands.left.holds, w.hands.right.holds);
    result.push(held);
  }
  expect(result[3]).toBeGreaterThan(0);
  expect(result.slice(0, 3)).toEqual([0, 0, 0]);
});
