// A MAN DOES NOT SPEAK WITH THE GLASS OR HIS HAND AT HIS MOUTH (the lead's ruling B231, Dec 2, 2026, a trial
// for the sip; his word of 2:27 PM MT the same day for the puff with the hand and the peanut; the manager's
// aim of 1:26 PM MT). On the puppet step a line of his own starts while a sip, a puff that takes his hand to
// his mouth (variants 0 and 2) or a peanut he picked himself still runs, it is cut the way an action of the
// game cuts it (src/scenes/sal/puppet/system.ts): his rest starts from where his hands are. The puff with the
// cigar in his teeth (variant 1) and the deck are left alone (kit/14-FACES.md, section 3, Sal's row: "He
// talks around it").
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

/** The actions a line of his own cuts: by name, and for the puff by variant (the test's own list, not the code's). */
const isCut = (action: string | null, variant: number): boolean => action === "sip" || action === "eat a peanut" || (action === "puff his cigar" && variant !== 1);
const HELD_AT_A_MOUTH = ["glass", "cigar", "peanut"];

describe("a line of a man's own cuts the sip, the puff with the hand and the peanut he picked himself (B231)", () => {
  it("in a night: after the puppet step that sees his line none of them runs and his hand holds no glass, cigar or peanut; a puff with no hand runs on under his line", () => {
    // Seed 3 (20,000 ticks) has own lines starting during both sips (first at tick 986) and hand puffs under Pass 24 seconds.json
    // (on seed 2 the first own line during a sip shifted to tick 23,720, past the 20,000-tick window).
    const night = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
    const counts = { sipsWithALine: 0, cut: 0, glassHeldWhileHeSpeaks: 0, sipWhileHeSpeaks: 0, otherOwnUnderALine: 0, puffNoHandUnderALine: 0 };
    const byAction: Record<string, number> = {};
    const who: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
    const sipAtStart = new Map<string, { since: number; start: number }>();
    for (let i = 0; i < 20000; i++) {
      night.engine.step(1);
      const world = night.engine.world as World;
      const t = world.tick - 1;
      for (const man of MEN) {
        const s = world.men[man];
        // An action that begins on the tick after `t` (his pick on the puppet step his line ends) has not begun at `t`
        // and does not run under that line (found by the scene's fourth owner, Dec 2, 2026, 3:59 PM MT, with the
        // scene's own seconds.json: seed 2, Sal's puff of tick 19464 against his line A5.20 that ends on 19464).
        const running = s.action !== "idle" && t >= s.actionSince && t < s.actionUntil ? s.action : null;
        for (const l of world.talk.started) {
          if (l.speaker !== man) continue;
          if (isCut(running, s.variant)) {
            counts.sipsWithALine++;
            byAction[running as string] = (byAction[running as string] ?? 0) + 1;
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
            expect(isCut(s.action, s.variant) && s.actionSince === was.since, `${man} still does "${s.action}" at tick ${t}, line ${l.lineId} of tick ${l.startTick}`).toBe(false);
            counts.cut++;
          }
          if (isCut(running, s.variant)) counts.sipWhileHeSpeaks++;
          if (HELD_AT_A_MOUTH.includes(manPose(world, man).holdsR ?? "")) counts.glassHeldWhileHeSpeaks++;
          if (running && !isCut(running, s.variant) && ACTIONS[running]?.kind === "business") counts.otherOwnUnderALine++;
          if (running === "puff his cigar" && s.variant === 1) counts.puffNoHandUnderALine++;
        }
      }
    }
    // The night has the cases, every one of them was cut, and no tick is left with such an action, or with a
    // glass, a cigar or a peanut in his hand, under his own line.
    expect(counts.sipsWithALine).toBeGreaterThan(0);
    expect(byAction["sip"] ?? 0, "own lines that started while a sip ran").toBeGreaterThan(0);
    expect(byAction["puff his cigar"] ?? 0, "own lines that started while a puff with the hand ran").toBeGreaterThan(0);
    expect(counts.cut).toBe(counts.sipsWithALine);
    expect(counts.sipWhileHeSpeaks).toBe(0);
    expect(counts.glassHeldWhileHeSpeaks).toBe(0);
    // The deck and the puff with no hand are left alone: they still run under his lines.
    expect(counts.otherOwnUnderALine).toBeGreaterThan(0);
    console.log(
      `MEASURED night seed 3, 20,000 ticks: own lines that started while his own-picked sip, puff with the hand or peanut ran ${counts.sipsWithALine} (${JSON.stringify(byAction)}; Sal ${who.Sal}, Vince ${who.Vince}, Donnie ${who.Donnie}), all ${counts.cut} cut by the puppet step that saw the line; ticks with one of them under his own line after that step ${counts.sipWhileHeSpeaks}; ticks with a glass, a cigar or a peanut in his hand ${counts.glassHeldWhileHeSpeaks}; ticks with another own-picked action under his own line ${counts.otherOwnUnderALine}, of them the puff with no hand ${counts.puffNoHandUnderALine}`,
    );
  }, 120_000);
});
