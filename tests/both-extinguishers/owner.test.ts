import { expect, it } from "vitest";
import type { HandSide, Inputs } from "../../src/core/world";
import { handsTuning } from "../../src/hands/tuning";
import { usePress } from "../../src/shop/gags";
import { servedPair } from "./pair";

const key = "ext.blast";
const partial = (handsTuning.grabPinch + handsTuning.releasePinch) / 2;
const strike = usePress({ item: "flare", kind: "strike" });

function primed(first: HandSide, flare = false) {
  const other: HandSide = first === "left" ? "right" : "left";
  // Put the other tank first in the list. A tie still belongs to the left.
  const pair = servedPair(first === "left", flare ? first : undefined);
  const { w, press, horns } = pair;
  const active = () => (w.shop.blastSources ?? []).filter(r => r.until === null).map(r => r.thing).sort();
  press(null);
  const pinA = w.tick;
  press(first);
  press(null);
  const pinB = w.tick;
  press(other);
  press(null);
  expect(active()).toEqual([]);
  expect(pair.engine.extinguisherBlasting).toBe(false);
  const start = w.tick;
  function check(release: number, transfer?: number) {
    const a = horns[first], b = horns[other], last = transfer === undefined ? a : b;
    const row = (tick: number, id: string, tank: typeof a, action = "play") =>
      [tick, id, action, id === key ? key : null, "thing:" + tank.id, tank.p];
    const got = w.sound.events.filter(s => s.id.startsWith("ext."))
      .map(s => [s.tick, s.id, s.action, s.key, s.source, s.at]);
    console.log(JSON.stringify({ first, pinA, pinB, start, transfer, release, got }));
    expect(active()).toEqual([]);
    expect(pair.engine.extinguisherBlasting).toBe(false);
    expect(w.shop.blast).toEqual({ since: start + 1, until: release + 1 });
    const expected = [
      row(pinA, "ext.pin", a), row(pinB, "ext.pin", b),
      row(start, "ext.start", a), row(start, key, a),
      ...(transfer === undefined ? [] : [row(transfer, key, b, "set")]),
      row(release, key, last, "stop"), row(release, "ext.end", last),
    ];
    // Keep missing sets visible separately from misplaced one-shots.
    expect.soft(got.map(r => r.slice(0, 4)), "keyed timeline").toEqual(expected.map(r => r.slice(0, 4)));
    expect(got, "exact UID + physical coordinates").toEqual(expected);
  }
  return { ...pair, other, active, check } as const;
}

for (const first of ["left", "right"] as const) {
  it(`${first}: a new squeeze extinguishes a flare struck on the transfer tick, even after empty aim`, () => {
    const { w, sys, engine, horns, press, other, active, check } = primed(first, true);
    press(first);
    expect(active()).toEqual([horns[first].id]);
    expect(w.shop.propFrost ?? []).toEqual([]);
    expect(sys.dispatchedEvents().some(e => e.event.startsWith("use.extinguisher."))).toBe(false);
    const transfer = w.tick;
    press(other, input => input.presses.push(strike));
    expect(sys.refusedPresses()).toEqual([]);
    expect(w.sound.events.filter(s => s.id === "flare.strike").map(s => s.tick)).toEqual([transfer]);
    expect(active()).toEqual([horns[other].id]);
    expect(w.shop.propFrost?.map(m => m.id)).toEqual([horns[other].target]);
    const room = engine.recovery.room;
    console.log(JSON.stringify({ first, transfer, flareUntil: room.flareLitUntilTick, burn: room.flareBurnSounding }));
    expect.soft(room.flareLitUntilTick).toBeNull();
    expect.soft(room.flareBurnSounding).toBe(false);
    expect.soft(w.shop.flare?.until ?? 0).toBeLessThanOrEqual(w.tick);
    expect.soft(w.sound.events.filter(s => s.id === "flare.burn").map(s => [s.tick, s.action, s.key]))
      .toEqual([[transfer, "play", "flare.burn"], [transfer, "stop", "flare.burn"]]);
    const release = w.tick;
    press(null);
    check(release, transfer);
  });

  it(`${first}: a partial press and overlap keep the old owner; only its release transfers the loop`, () => {
    const { w, horns, press, other, active, check } = primed(first);
    press(first);
    press(first, input => { input.hands[other].pinch = partial; });
    expect(active()).toEqual([horns[first].id]);
    press("both");
    press("both", input => { input.hands[first].pinch = partial; });
    expect(active()).toEqual([horns[first].id, horns[other].id].sort());
    const transfer = w.tick;
    press(other);
    press(other);
    expect(active()).toEqual([horns[other].id]);
    const release = w.tick;
    press(null);
    press(null);
    check(release, transfer);
  });

  for (const fault of ["stale", "broken", "untracked"] as const) {
    it(`${first}: ${fault} spare cannot take the loop or swallow the last stop`, () => {
      const { w, horns, press, other, active, check } = primed(first);
      press(first);
      const spare = horns[other].tank;
      if (fault === "stale") spare.data.bought = horns[first].id;
      if (fault === "broken") spare.data.broken = true;
      const invalid = (i: Inputs) => { if (fault === "untracked") i.hands[other].tracked = false; };
      const release = w.tick;
      press(other, invalid);
      expect(active()).toEqual([]);
      spare.data.bought = spare.id;
      spare.data.broken = false;
      press(other); // closed return cannot work the handle
      press(null);
      check(release);
    });
  }

  for (const fault of ["stale", "broken", "untracked"] as const) {
    it(`${first}: ${fault} owner yields to the other working horn, not to a closed return`, () => {
      const { w, horns, press, other, active, check } = primed(first);
      press(first);
      press("both");
      const transfer = w.tick;
      const old = horns[first].tank;
      if (fault === "stale") old.data.bought = horns[other].id;
      if (fault === "broken") old.data.broken = true;
      press("both", i => { if (fault === "untracked") i.hands[first].tracked = false; });
      expect(active()).toEqual([horns[other].id]);
      old.data.bought = old.id;
      old.data.broken = false;
      press("both");
      expect(active()).toEqual([horns[other].id]);
      const release = w.tick;
      press(first);
      press(null);
      check(release, transfer);
    });
  }
}

it("simultaneous first squeeze: left owns the tie even with right listed first", () => {
  const { w, horns, press, active, check } = primed("left");
  press("both");
  expect(active()).toEqual([horns.left.id, horns.right.id].sort());
  press("left");
  const release = w.tick;
  press(null);
  check(release);
});
