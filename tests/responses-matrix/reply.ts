import { expect } from "vitest";
import type { SpokenLine, World } from "../../src/core/world";

/** Separate the actual start, the speaking interval and the sound request.
 * None of these is a check by ear or proof that a browser decoded a file. */
export function replies(w: World, block: string) {
  const lines: SpokenLine[] = [];
  const spoken = new Map<string, number>();
  function sample() {
    for (const l of w.talk.started) if (l.lineId.startsWith(block + ".")) {
      expect(l.startTick).toBe(w.tick - 1);
      lines.push(l);
    }
    for (const l of w.talk.speaking) if (l.lineId.startsWith(block + "."))
      spoken.set(l.lineId, (spoken.get(l.lineId) ?? 0) + 1);
  }
  function verify(id: string, cause: number) {
    const hits = lines.filter(l => l.lineId === id);
    expect(hits, id).toHaveLength(1);
    const line = hits[0];
    expect(line.setOffTick).toBe(cause);
    expect(line.startTick).toBeGreaterThanOrEqual(cause);
    expect(line.notLoaded).not.toBe(true);
    expect(line.cutTick).toBeNull();
    expect(w.tick).toBeGreaterThanOrEqual(line.endTick);
    expect(spoken.get(id)).toBe(line.endTick - line.startTick);
    expect(w.sound.events.filter(e => e.kind === "line" && e.action === "play" &&
      e.id === id && e.tick === line.startTick && !e.silent)).toHaveLength(1);
  }
  const report = () => lines.map(l => ({
    id: l.lineId, speaker: l.speaker, moment: l.momentId, cause: l.setOffTick,
    start: l.startTick, end: l.endTick, cut: l.cutTick, speakingTicks: spoken.get(l.lineId),
    play: w.sound.events.find(e => e.kind === "line" && e.action === "play" &&
      e.id === l.lineId && e.tick === l.startTick)?.tick,
  }));
  return { lines, sample, verify, report };
}
