// A MAN'S CHECK IS HEARD WHERE HIS KNUCKLES LAND (the lead's B9125, Dec 16, 2026: "verify whether every existing valid
// ... body-action foley hook is actually mapped and heard at the right event without doubling").
//
// WHAT IS ASKED: one whole night through every system (startNight, night.first, seed 2, 24,000 ticks, autoplay). Each
// time a man's action `knock` starts (his check), the sound's log holds exactly one table.knock at his seat between
// the tick before the game said it and the end of the action, on the tick of the action's first key marked `knock`
// (src/scenes/sal/puppet/api.ts, actionMarks), and no other. Before stepKnock (src/sound/system.ts) the row was
// written on the game's `move`, 16 to 49 ticks before that mark (MEASURED, 9 checks of 9). The count of table.knock
// rows of the night is what it was (18): nothing is added, nothing lost, none doubled.
//
// WHAT THIS DOES NOT SHOW: the built man's drawn knuckles (the mark is the puppet key's, as for `nudge` and `call
// the ante`); how it sounds. Ticks are asserted; nothing is timed. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { SoundEvent, World } from "../src/core/world";
import { actionMarks } from "../src/scenes/sal/puppet/api";

const MEN = ["Sal", "Vince", "Donnie"] as const;

describe("a man's check sounds once, on the first knock mark of his own knock", () => {
  it("seed 2, 24,000 ticks: every check of the three men", () => {
    const n = startNight({ preset: "night.first", seed: 2, mode: "live", autoplay: true });
    const w = n.engine.world as World;
    const checks: { man: string; since: number; until: number; first: number }[] = [];
    for (let i = 0; i < 24000; i++) {
      const tick = w.tick;
      n.engine.step(1);
      for (const man of MEN) {
        const s = w.men[man];
        if (s.action !== "knock" || s.actionSince !== tick) continue;
        const marks = actionMarks(w, man).filter((m) => m.mark === "knock");
        expect(marks.length, `knock marks of ${man}'s knock at ${tick}`).toBeGreaterThan(0);
        checks.push({ man, since: tick, until: s.actionUntil, first: marks[0]!.tick });
      }
    }
    const knocks = (w.sound.events as SoundEvent[]).filter((e) => e.action === "play" && e.id === "table.knock");
    expect(checks.length).toBeGreaterThan(5);
    for (const c of checks) {
      if (c.first >= w.tick) continue;
      const his = knocks.filter((e) => e.source === `seat:${c.man}` && e.tick >= c.since - 8 && e.tick <= c.until).map((e) => e.tick);
      expect(his, `${c.man}'s check, action ${c.since}..${c.until}`).toEqual([c.first]);
    }
    const seen = new Set<string>();
    for (const e of knocks) {
      const key = `${e.tick} ${e.source}`;
      expect(seen.has(key), `table.knock twice at ${key}`).toBe(false);
      seen.add(key);
    }
    expect(knocks.length).toBe(18);
    console.log(`MEASURED seed 2: ${checks.length} checks of men, each one table.knock on its first knock mark: ${checks.map((c) => `${c.man} ${c.first} (action from ${c.since})`).join(", ")}; table.knock rows of the night: ${knocks.length}`);
  });
});
