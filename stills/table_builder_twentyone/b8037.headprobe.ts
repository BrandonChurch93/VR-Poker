// B8037 (3): the night of review.hand stepped from tick 0 to its start, a sum of each part of the world at
// every tick. The same bundle is run in Node and in the page's Chrome; the first tick and part that differ are named.
import { gamePresets } from "/home/user/workspace/VR-Poker/src/capture/presets";
import { makeWorldTake, worldTakeText, startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { sinOf, cosOf, acosOf, atan2Of, atanOf, logOf } from "/home/user/workspace/VR-Poker/src/scenes/table/trig";
// A trial only: with OWN_MATH set, the engine's Math functions are the table's own in this bundle.
if ((globalThis as unknown as { OWN_MATH?: string }).OWN_MATH) {
  const names = (globalThis as unknown as { OWN_MATH: string }).OWN_MATH.split(",");
  const own: Record<string, (...a: number[]) => number> = { sin: sinOf, cos: cosOf, acos: acosOf, atan2: atan2Of, atan: atanOf, log: logOf };
  for (const n of names) (Math as unknown as Record<string, unknown>)[n] = own[n];
}
const PARTS = ["game", "things", "hands", "men", "room", "talk", "ui", "shop"] as const;
const sum = (text: string): number => { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };
export const run = (dumpTick: number, dumpPart: string): { sums: number[][]; dump: string | null; ticks: number } => {
  const preset = gamePresets["review.hand"]!;
  const was = preset.reached!;
  const sums: number[][] = [];
  let dump: string | null = null;
  preset.reached = (world) => {
    const w = world as unknown as Record<string, unknown>;
    sums.push(PARTS.map((p) => sum(JSON.stringify(w[p]))));
    if (world.tick === dumpTick) dump = JSON.stringify(w[dumpPart]);
    return was(world);
  };
  const night = startNight({ preset: "review.hand", mode: "capture", captions: true });
  preset.reached = was;
  return { sums, dump, ticks: night.engine.world.tick };
};
export const take = (withText: boolean): { sum: number; length: number; text: string | null } => {
  const text = worldTakeText(makeWorldTake({ preset: "review.hand", seed: 2, cards: null, line: null, gag: null, captions: true } as never));
  return { sum: sum(text), length: text.length, text: withText ? text : null };
};
(globalThis as unknown as { headProbe: typeof run; takeProbe: typeof take }).headProbe = run;
(globalThis as unknown as { takeProbe: typeof take }).takeProbe = take;
