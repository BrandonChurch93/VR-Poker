// Observe the whole public reaction, including the time AFTER settle.
// No admission model, voice fixture, file substitution or sound playback.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { ACT_SECONDS } from "../../src/faces/acts";
import { SETTLE_SECONDS, wordlessWanted } from "../../src/faces/wordless";
import { sound } from "../../src/sound";
import { readTheList } from "../../src/sound/testing/listread";
import { nextLineTick, sirenStartTick } from "../../src/talk/system";

it("tracks speech and interruption across Donnie's entire first F1.43 raise window", async () => {
  console.log((await readTheList()).said);
  const id = "F1.43", seed = 2;
  const { engine } = startNight({ preset: "night.first", mode: "capture", seed, autoplay: true });
  const w = engine.world;
  const span = Math.round(ACT_SECONDS * config.clock.tickHz);
  const settle = Math.round(SETTLE_SECONDS * config.clock.tickHz);
  const rows = [];
  let since = -1;
  // The engine has advanced to T. The game and sound rows are stamped T-1.
  while (!w.game.over && w.tick < 24_000 + span) {
    engine.step(1);
    const d = w.men.Donnie, a = d.witness;
    if (since < 0) {
      if (a?.id !== id || a.since !== w.tick) continue;
      since = w.tick;
      console.log(JSON.stringify({ seed, since, span, settle, event: w.game.happenings }));
      expect(w.game.happenings.some(e => e.kind === "move" && e.tick === since - 1 &&
        e.move === "raise" && e.raisedWhose === "Donnie")).toBe(true);
    }
    rows.push({
      t: w.tick, witness: a?.id ?? null, since: a?.since ?? null, cut: a?.cut ?? null,
      action: d.action, hand: w.game.view?.handNumber, tells: [...d.tells],
      shown: [...(w.game.view?.seats.Donnie.tellsShowing ?? [])],
      face: d.faceLineId ?? null, siren: sirenStartTick(w),
      speaking: w.talk.speaking.map(l => [l.speaker, l.lineId, l.startTick, l.endTick, l.cutTick]),
      started: w.talk.started.map(l => l.lineId), nextLine: nextLineTick(w),
      step: w.game.nextStepTick, nudge: w.game.nextNudgeTick,
      wants: wordlessWanted(w),
    });
    if (w.tick === since + span) break;
  }
  expect(since).toBeGreaterThan(0);
  const lines = w.sound.events.filter(e => e.kind === "line" && e.tick >= since - 1);
  console.log(JSON.stringify({ lines, seconds: sound.lineSeconds(id) ?? null }));
  for (const row of rows) console.log(JSON.stringify(row));
  expect(rows).toHaveLength(span + 1);
  expect(rows[0]).toMatchObject({ witness: id, since, cut: null });
  expect(rows[span]?.since).not.toBe(since);
  // The original marker must not return after removal, nor clear a cut.
  let gone = false, cut: number | null = null;
  for (const [i, row] of rows.entries()) {
    expect(row.t).toBe(since + i);
    if (row.since !== since) gone = true;
    else {
      expect(gone).toBe(false);
      expect(row.witness).toBe(id);
      if (cut === null) cut = row.cut;
      if (cut !== null) expect(row.cut).toBe(cut);
    }
  }
  // Absence is an inventory constraint, not a successful audio result.
  expect(sound.lineSeconds(id)).toBeUndefined();
  expect(rows.some(row => row.wants.includes(id))).toBe(false);
  expect(lines.some(e => e.id === id)).toBe(false);
});
