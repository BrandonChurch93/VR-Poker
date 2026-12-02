// A TRIAL (the lead's ruling B231, Dec 2, 2026): A MAN DOES NOT SPEAK WITH THE GLASS AT HIS LIPS. On the puppet
// step a line of his own starts while a sip he picked himself still runs, the sip is cut the way an action of
// the game cuts it (src/scenes/sal/puppet/system.ts): his rest starts from where his hands are. A puff and the
// deck are left alone (kit/14-FACES.md, section 3, Sal's row: "He talks around it").
// The test computes a night in node, tick by tick. It reads no clock: the limit below is the runner's only.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { manPose, MEN } from "../src/scenes/sal/puppet/api";

/** Ticks between two puppet steps. */
const k = config.clock.tickHz / config.clock.puppetStepHz;
/** The men step before the talk, and act on a puppet step: a line that starts on tick t is theirs to see by tick t + k. */
const SEEN_BY = k;

describe("a line of a man's own cuts the sip he picked himself (a trial, B231)", () => {
  it("in a night: after the puppet step that sees his line no sip of his runs and his hand holds no glass; a puff runs on under his line", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const counts = { sipsWithALine: 0, cut: 0, glassHeldWhileHeSpeaks: 0, sipWhileHeSpeaks: 0, otherOwnUnderALine: 0 };
    const who: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
    const sipAtStart = new Map<string, { since: number; start: number }>();
    for (let i = 0; i < 20000; i++) {
      night.engine.step(1);
      const world = night.engine.world as World;
      const t = world.tick - 1;
      for (const man of MEN) {
        const s = world.men[man];
        const running = s.action !== "idle" && t < s.actionUntil ? s.action : null;
        for (const l of world.talk.started) {
          if (l.speaker !== man) continue;
          if (running === "sip") {
            counts.sipsWithALine++;
            who[man]!++;
            sipAtStart.set(`${man}.${l.lineId}.${l.startTick}`, { since: s.actionSince, start: t });
          }
        }
        for (const l of world.talk.speaking) {
          if (l.speaker !== man || l.cutTick !== null || l.endTick <= t || t < l.startTick + SEEN_BY) continue;
          // The line is his, it sounds, and a puppet step of his has seen it.
          const was = sipAtStart.get(`${man}.${l.lineId}.${l.startTick}`);
          if (was && t === l.startTick + SEEN_BY) {
            // the sip that ran when the line started is over: another action (or his rest) stands in its place
            expect(s.action === "sip" && s.actionSince === was.since, `${man} still sips at tick ${t}, line ${l.lineId} of tick ${l.startTick}`).toBe(false);
            counts.cut++;
          }
          if (running === "sip") counts.sipWhileHeSpeaks++;
          if (manPose(world, man).holdsR === "glass") counts.glassHeldWhileHeSpeaks++;
          if (running && running !== "sip" && ACTIONS[running]?.kind === "business") counts.otherOwnUnderALine++;
        }
      }
    }
    // The night has the case, every one of them was cut, and no tick is left with a sip or a held glass under his own line.
    expect(counts.sipsWithALine).toBeGreaterThan(0);
    expect(counts.cut).toBe(counts.sipsWithALine);
    expect(counts.sipWhileHeSpeaks).toBe(0);
    expect(counts.glassHeldWhileHeSpeaks).toBe(0);
    // A puff and the deck are left alone: they still run under his lines.
    expect(counts.otherOwnUnderALine).toBeGreaterThan(0);
    console.log(
      `MEASURED night seed 2, 20,000 ticks: own lines that started while his own-picked sip ran ${counts.sipsWithALine} (Sal ${who.Sal}, Vince ${who.Vince}, Donnie ${who.Donnie}), all ${counts.cut} cut by the puppet step that saw the line; ticks with a sip under his own line after that step ${counts.sipWhileHeSpeaks}; ticks with the glass in his hand ${counts.glassHeldWhileHeSpeaks}; ticks with another own-picked action under his own line ${counts.otherOwnUnderALine}`,
    );
  }, 120_000);
});
