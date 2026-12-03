// A MEASURE of the engine's ninth owner (Dec 2, 2026; the manager's M95, kept by the lead's word of 6:55 PM MT).
// Not read by the game or by any test.
// npx tsx src/capture/testing/owncuts.ts: how often a man's own line cuts his sip, his puff with the hand or his
// peanut (puppet/system.ts, the line with `cutByHisOwnLine`), for the nights of seeds 2, 3 and 1987 and the
// review hand, per man and per kind. About 80 s. It reads the game and changes nothing.
// FROM THE SLICES: on a puppet step T his slice says action "idle", actionSince === T, cut === true, cutOf names a
// sip, a puff (not variant 1) or a peanut, and lineId is not null and not the lineId of the step before.
// BY A COUNTER (only in a scratch tree that has the counter's line; this tree has none): there the line itself
// calls `globalThis.__own?.(ch.unit, s.action, s.variant, T)` in front of its `start`. MEASURED on 153d2aa8:
// 17 / 27 / 28 / 0 both ways.
import { startNight } from "../worldtake";
import { config } from "../../core/config";
import type { World } from "../../core/world";
import { MEN } from "../../scenes/sal/puppet/api";
import { cutByHisOwnLine } from "../../scenes/sal/puppet/system";
const k = config.clock.tickHz / config.clock.puppetStepHz;
const kindOf = (a: string, v: number) => (a === "puff his cigar" ? `${a} variant ${v}` : a);
for (const which of [2, 3, 1987, "review"] as const) {
  const review = which === "review";
  const night = review ? startNight({ preset: "review.hand", mode: "capture" }) : startNight({ preset: "night.first", seed: which, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const first = world.tick;
  const end = review ? first + 160 * config.clock.tickHz : 200_000;
  const slices: Record<string, Record<string, number>> = {};
  const counter: Record<string, Record<string, number>> = {};
  let counted = false;
  (globalThis as any).__own = (unit: string, a: string, v: number) => { counted = true; (counter[unit] ??= {})[kindOf(a, v)] = ((counter[unit] ??= {})[kindOf(a, v)] ?? 0) + 1; };
  const was: Record<string, string | null> = {};
  const places: string[] = [];
  while (!world.game.over && world.tick < end) {
    night.engine.step(1);
    if (world.tick % k !== 0) continue;
    for (const man of MEN) {
      const s = world.men[man] as any;
      if (s.action === "idle" && s.actionSince === world.tick && s.cut === true && s.cutOf && cutByHisOwnLine(s.cutOf.action, s.cutOf.variant) && s.lineId !== null && s.lineId !== was[man]) {
        const kind = kindOf(s.cutOf.action, s.cutOf.variant);
        (slices[man] ??= {})[kind] = ((slices[man] ??= {})[kind] ?? 0) + 1;
        if (places.length < 3) places.push(`${man} tick ${world.tick} ${kind} by ${s.lineId}`);
      }
      was[man] = s.lineId;
    }
  }
  const sum = (o: Record<string, Record<string, number>>) => Object.values(o).reduce((n, m) => n + Object.values(m).reduce((a, b) => a + b, 0), 0);
  console.log(`${review ? "review hand (seed " + world.seed + ")" : "seed " + which}: ticks ${first} to ${world.tick}; FROM THE SLICES ${sum(slices)}: ${JSON.stringify(slices)}; BY THE COUNTER ${counted ? sum(counter) + ": " + JSON.stringify(counter) : "none (no counter in this tree, or none counted)"}; the first: ${places.join(" | ")}`);
}
