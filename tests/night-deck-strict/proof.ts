// Separate, explicit whole-night run (not part of routine Vitest discovery):
// ./node_modules/.bin/tsx tests/night-deck-strict/proof.ts
// JSON lines on stdout; only the final row certifies all six completed.
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { readTheList } from "../../src/sound/testing/listread";
import { MOMENTS } from "../../src/talk/data";
import { deckWatch } from "./deck";

const once = new Set(MOMENTS.flatMap(m => m.entries.filter(e => e.repeat === "once").map(e => e.id)));
const minute = 60 * config.clock.tickHz;

function play(seed: number, mode: "capture" | "autopilot") {
  const { engine } = startNight({ preset: "night.first", seed, mode, autoplay: true });
  const w = engine.world;
  const deck = deckWatch();
  const heard = new Set<string>();
  let previous: string | undefined;
  let lines = 0;
  let events = w.game.happeningsBefore + w.game.happenings.length;
  let quiet = 0;
  let longestQuiet = 0;
  const context = () => `${seed}/${mode} tick ${w.tick}`;
  deck.observe(w.tick, w.things.list);
  while (!w.game.over) {
    if (w.tick >= 120 * minute) throw Error(`${context()}: no ending`);
    engine.step(1);
    deck.observe(w.tick, w.things.list);
    const total = w.game.happeningsBefore + w.game.happenings.length;
    quiet = total === events ? quiet + 1 : 0;
    events = total;
    longestQuiet = Math.max(longestQuiet, quiet);
    if (quiet > 2 * minute) throw Error(`${context()}: stuck`);
    for (const { what, lineId } of w.talk.started) {
      if (what === "line") {
        if (previous === lineId) throw Error(`${context()}: consecutive ${lineId}`);
        previous = lineId;
        lines++;
      }
      if (once.has(lineId)) {
        if (heard.has(lineId)) throw Error(`${context()}: repeated once-only ${lineId}`);
        heard.add(lineId);
      }
    }
  }
  const end = w.game.happenings.find(e => e.kind === "night_ended");
  if (!end || !lines || !end.handsPlayed) throw Error(`${context()}: no end event, lines or completed hand`);
  return { seed, mode, ...deck.finish(w.tick), lines, once: heard.size, longestQuiet, reason: end.reason, hands: end.handsPlayed };
}

const read = await readTheList();
console.log(JSON.stringify({ timing: read.said }));
for (const mode of ["capture", "autopilot"] as const)
  for (const seed of [1987, 1988, 1989]) console.log(JSON.stringify(play(seed, mode)));
console.log(JSON.stringify({ passed: 6 }));
