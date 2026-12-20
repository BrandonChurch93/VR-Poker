// Addendum 001 §9. Sample starts, not each tick of speech. Keep the references:
// a later interruption can shorten an earlier line. No stepping or draining
// takeSaid (the talk system owns that). Diagnostic notes are read once at EOF.
import { expect } from "vitest";
import type { StartedNight } from "../../src/capture/worldtake";
import type { SpokenLine } from "../../src/core/world";
import { MOMENT, SHOP_EVENT } from "../../src/talk/data";

export function replyWaits(n: StartedNight) {
  const w = n.engine.world;
  const starts: SpokenLine[] = [];
  function sample() {
    for (const l of w.talk.started) starts.push(l);
  }

  function report(run: string) {
    const game = n.set.game.night()!.events;
    const told = game.filter(e => e.kind === "thing_done");
    const transcript = game.filter(e => e.kind === "line_said");
    const join = n.set.talk.talk()!;
    const notes = join.takeNotes();
    const shop = n.set.shop.dispatchedEvents().filter(e => SHOP_EVENT.has(e.event));
    const keys = shop.map(e => e.event + "@" + e.dispatchedTick);
    expect(new Set(keys).size, run).toBe(keys.length);
    expect(starts.length).toBe(w.talk.said);

    // why carries the triggering happening, even for a non-shop line.
    // Keep the moment and cause tick as well: two events can share a moment.
    const lines = starts.map(l => {
      const hook = transcript.find(e => e.line.lineId === l.lineId && e.line.startTick === l.startTick);
      const why = hook?.line.why;
      const by = why?.match(/(?:set off by|started at a calm table by) (\S+)$/)?.[1] ?? why;
      return { id: l.lineId, kind: l.what, by, at: l.setOffTick, moment: l.momentId,
        start: l.startTick, end: Math.min(l.endTick, l.cutTick ?? l.endTick) };
    });

    const rows = shop.map(({ event, dispatchedTick: tick, givenTick, moment, answerTo }) => {
      const key = event + "@" + tick;
      expect(told.filter(e => e.name === event && e.happenedTick === tick).map(e => e.tick), key).toEqual([givenTick]);
      expect(moment, key).toBe(SHOP_EVENT.get(event)!.moment);
      const base = { event, tick, givenTick, moment, answerTo };
      if (!moment) return { ...base, status: "no moment" };
      const needs = MOMENT.get(moment)!.needs;
      const own = lines.filter(l => l.moment === moment && l.at === tick && l.kind === "line");
      const first = own.find(l => l.by === event);
      if (own.length) expect(first, key).toBeDefined();
      if (first) expect(first.start, key).toBeGreaterThanOrEqual(givenTick!);

      // A note has a moment and a clock tick, not an event id. Do not attach
      // a later attempt's reason to this one. A cut AFTER a start is not a
      // dropped first line. Preserve that note alongside the observed wait.
      const next = shop.find(e => e.moment === moment && e.dispatchedTick > tick);
      const reasons = notes.filter(a => a.moment === moment && a.tick >= givenTick! &&
        a.tick < (next?.givenTick ?? Infinity));
      const pending = join.talk.shopMomentPending(event, tick);
      const drop = reasons.find(a => /dropped|cut earlier/.test(a.note));
      const status = first ? "started" : pending ? "queued" :
        reasons.some(a => /conditions are not true|no longer true/.test(a.note)) ? "needs" :
        drop ? "dropped" : reasons.length ? "not said" : "no words observed";
      const until = first?.start ?? (pending ? w.tick : drop?.tick);
      // Half-open floor intervals: exclude a line ending on the cause tick
      // and one starting alongside the answer. Include cue/sound as such;
      // overlap is evidence of speech, not proof every tick blocked a start.
      const ahead = until == null ? [] : lines.filter(l => l.end > tick && l.start < until && l.end > l.start)
        .map(l => ({ ...l, position: l.start < tick ? "underway" : "started ahead" }));
      return { ...base, status, needs, first, wait: first && first.start - tick, ahead, reasons };
    });
    console.log("REPLIES", JSON.stringify({ run, seed: n.seed, hz: n.engine.ctx.clock.tickHz, end: w.tick, rows }));
  }
  return { sample, report };
}
