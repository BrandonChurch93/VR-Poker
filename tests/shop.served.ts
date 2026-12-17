// The price is taken first. A use timed from the order can precede the object,
// so time presses from when the purchased object actually rests on the felt.
import { expect } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource, type ScriptRow } from "../src/core/inputs";

export const servedPurchase = (item: "camera" | "quarters" | "firecrackers", uses: readonly ScriptRow[]) => {
  const night = startNight({ preset: "night.later", script: [{ tick: 30, presses: [`shop.buy:${item}`] }] });
  const w = night.engine.world;
  const resting = () => w.things.list.some(t => t.id === "bought.1" && t.kind === item && t.owner === "You" && t.where === "table" && t.asleep);
  // Same bound as the real grip test. Nothing should be made or discarded during delivery.
  while (w.tick - night.startTick < 2_400 && !resting()) {
    night.engine.step(1);
    if (w.shop.made.length || w.shop.gone.length) throw new Error(`Unexpected output before using ${item} at tick ${w.tick}`);
  }
  expect(resting(), `${item} was served within 2,400 ticks`).toBe(true);
  expect(w.shop.bought.map(b => [b.uid, b.item])).toEqual([["bought.1", item]]);
  const ready = w.tick;
  night.setSource(scriptedSource(uses.map(row => ({ ...row, tick: ready + row.tick })), config));
  return { night, ready };
};
