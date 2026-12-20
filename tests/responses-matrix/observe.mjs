// Opt-in only. Vitest's JSON reporter preserves task.meta. Keep the actual
// engine, systems, clock, sources, inputs, tests and assertions; attach only
// to the engine's *after* callback and note changes of the selected source.
import { afterEach, beforeEach, vi } from "vitest";
import * as engines from "../../src/core/engine";
import * as nights from "../../src/capture/worldtake";

const createEngine = engines.createEngine, startNight = nights.startNight;
const selected = new WeakMap();
let engineSpy, nightSpy;

function observeChoice(owner, w) {
  const select = owner.setSource;
  owner.setSource = source => {
    const result = select.call(owner, source);
    selected.set(w, source.name);
    return result;
  };
}

beforeEach(({ task }) => {
  const sessions = task.meta.sessions = [];
  engineSpy = vi.spyOn(engines, "createEngine").mockImplementation(options => {
    const session = { seed: options.seed, mode: options.mode ?? "capture", sources: [], lines: [] };
    sessions.push(session);
    const tracked = new WeakMap();
    function sample(w) {
      options.after?.(w);
      const tick = w.tick - 1;
      session.until = w.tick;
      const driver = w.hands.autoplay ? "auto" : selected.get(w) ?? options.source?.name ?? "unobserved";
      if (session.sources.at(-1)?.driver !== driver) session.sources.push({ tick, driver });
      for (const l of w.talk.started) {
        if (l.what !== "line" || !/^[BCDGH]\d+\.\d+[a-z]?$/.test(l.lineId)) continue;
        const row = {
          id: l.lineId, speaker: l.speaker, moment: l.momentId, cause: l.setOffTick, start: l.startTick,
          driver: session.sources.findLast(s => s.tick <= l.setOffTick)?.driver,
          end: l.endTick, tick, ticks: 0, unloaded: !!l.notLoaded, cut: l.cutTick,
          play: w.sound.events.some(a => a.action === "play" && a.kind === "line" &&
            a.id === l.lineId && a.tick === l.startTick && !a.silent),
        };
        session.lines.push(row);
        tracked.set(l, row);
      }
      for (const l of w.talk.speaking) {
        const row = tracked.get(l);
        if (row) { row.ticks++; row.cut = l.cutTick; }
      }
    }
    const e = createEngine({ ...options, after: sample });
    observeChoice(e, e.world);
    return e;
  });
  nightSpy = vi.spyOn(nights, "startNight").mockImplementation(options => {
    const night = startNight(options);
    // startNight multiplexes sources above the engine, so its own setter
    // matters too (including a handover from setup to a measured gesture).
    observeChoice(night, night.engine.world);
    return night;
  });
});

afterEach(() => {
  nightSpy.mockRestore();
  engineSpy.mockRestore();
});
