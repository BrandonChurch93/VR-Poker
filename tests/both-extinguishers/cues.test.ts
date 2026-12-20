import { expect, it } from "vitest";
import type { HandSide } from "../../src/core/world";
import { servedPair } from "./pair";

function exchange(first: HandSide, reverse: boolean) {
  const second = first === "left" ? "right" : "left";
  const { w, horns, press } = servedPair(reverse);
  // Distinct ticks identify each pin without using the production sound source.
  press(null);
  const pinA = w.tick;
  press(first);
  press(null);
  const pinB = w.tick;
  press(second);
  press(null);
  const start = w.tick;
  for (let i = 0; i < 10; i++) press(first);
  const swap = w.tick;
  press(second);
  expect(w.shop.blastSources?.filter(r => r.until === null).map(r => r.thing)).toEqual([horns[second].id]);
  for (let i = 0; i < 9; i++) press(second);
  const release = w.tick;
  press(null);
  press(null);
  const cues = w.sound.events.filter(s => s.id.startsWith("ext.") && s.action !== "set");
  const a = horns[first].p, b = horns[second].p;
  console.log(JSON.stringify({ first, reverse, a, b, swap, cues: cues.map(s => [s.tick, s.id, s.action, s.at]) }));
  return { cues, a, b, pinA, pinB, start, release };
}

for (const first of ["left", "right"] as const) {
  it(`${first} first: no loop edge on a same-tick switch, stop and tail only on final release`, () => {
    const { cues, start, release } = exchange(first, false);
    // A keyed position update is not a stop or a fresh play.
    expect(cues.filter(s => s.id !== "ext.pin").map(s => [s.tick, s.id, s.action])).toEqual([
      [start, "ext.start", "play"], [start, "ext.blast", "play"],
      [release, "ext.blast", "stop"], [release, "ext.end", "play"],
    ]);
  });

  for (const reverse of [false, true]) {
    it(`${first} first, reversed list=${reverse}: both pins and the initial and final edges use their own tank`, () => {
      const { cues, a, b, pinA, pinB, start, release } = exchange(first, reverse);
      // Check placement independently of any erroneous intermediate restart.
      const at = (tick: number) => cues.filter(s => s.tick === tick).map(s => [s.id, s.action, s.at]);
      expect.soft(at(pinA), "first pin").toEqual([["ext.pin", "play", a]]);
      expect.soft(at(pinB), "second pin").toEqual([["ext.pin", "play", b]]);
      expect.soft(at(start), "first squeeze").toEqual([["ext.start", "play", a], ["ext.blast", "play", a]]);
      expect.soft(at(release), "final release").toEqual([["ext.blast", "stop", b], ["ext.end", "play", b]]);
    });
  }
}
