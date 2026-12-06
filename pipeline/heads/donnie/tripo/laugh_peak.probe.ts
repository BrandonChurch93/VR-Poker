// laugh_peak.probe.ts: the shapes Donnie's face takes through the laugh line F1.33 as src/faces plays it, PRINTED (no head file is read).
// The line's own performance (public/faces/F1.33.json) and its own sound's sidecar (public/audio/opus/voice/F1.33.json, as src/faces/store.ts
// lays it on the performance) are given to faceAt at every tick of the line, the man's action "laugh" from the line's start to its end, as
// tests/faces.laugh-squeeze.test.ts sets the world. The body's told mouthOpen is not known off the page, so the line is read twice, at
// open 1 and at open 0.5 (the two the faces' tests use), and both are printed.
// Printed: LAUGHPEAK {open, ticks, peak: {tick, seconds, shapes} at the tick of the largest jawOpen, largest: each mouth, jaw and cheek
// shape's largest weight in the line}. It is not a test of this branch: laugh_peak.sh copies it into a checkout that holds src/faces as
// tests/zz.laugh-peak.test.ts, runs it there, and takes it out again.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { readLaughSound } from "../src/faces/laugh-sound";
import { readPerformance } from "../src/faces/performance";

const man = "Donnie" as const;
const lineId = "F1.33";
describe("Donnie's laugh F1.33 as src/faces plays it, printed", () => {
  for (const open of [1, 0.5]) {
    it(`body's mouthOpen ${open}`, () => {
      const perf = readPerformance(JSON.parse(readFileSync(resolve(`public/faces/${lineId}.json`), "utf8")));
      const sound = readLaughSound(JSON.parse(readFileSync(resolve(`public/audio/opus/voice/${lineId}.json`), "utf8")));
      expect(perf).toBeTruthy();
      expect(sound).toBeTruthy();
      if (perf && sound) perf.sound = sound;
      const hz = config.clock.tickHz;
      const startTick = 120;
      const endTick = startTick + Math.round((sound?.seconds ?? 3) * hz);
      const world = emptyWorld(config, 1987);
      world.talk.speaking.push({ lineId, speaker: man, what: "cue", startTick, endTick, cutTick: null, momentId: null });
      Object.assign(world.men[man], { lineId, lineSince: startTick, lineUntil: endTick, action: "laugh", actionSince: startTick, actionUntil: endTick });
      let peak: { tick: number; seconds: number; shapes: Record<string, number> } | null = null;
      const largest: Record<string, number> = {};
      for (let tick = startTick; tick <= endTick; tick++) {
        const f = faceAt({ man, world, tick, config, performance: perf, laughSound: sound ?? undefined, body: { laugh: { since: startTick, until: endTick, open } } });
        for (const [k, v] of Object.entries(f.shapes)) if (/^(mouth|jaw|cheek|viseme)/.test(k) && v > (largest[k] ?? 0)) largest[k] = Number(v.toFixed(3));
        if (!peak || (f.shapes.jawOpen ?? 0) > (peak.shapes.jawOpen ?? 0))
          peak = { tick: tick - startTick, seconds: Number(((tick - startTick) / hz).toFixed(3)), shapes: Object.fromEntries(Object.entries(f.shapes).filter(([, v]) => Math.abs(v) > 0.0005).map(([k, v]) => [k, Number(v.toFixed(3))])) };
      }
      console.log(`LAUGHPEAK ${JSON.stringify({ line: lineId, open, hz, ticks: endTick - startTick, soundSeconds: sound?.seconds, bursts: sound?.bursts.length, peak, largest })}`);
      expect(peak).toBeTruthy();
    });
  }
});
