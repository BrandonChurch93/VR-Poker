import { expect, test } from "vitest";
import { config } from "../src/core/config";
import { createBench } from "../src/talk/bench";

test("014 §3: an unstarted D1.m15 expires at sound end and can be said on exactly one later siren", () => {
  // Shipped sounding span, not the 12 s file length (014 §2; same as talk-moments).
  const span = { start: 0.73, end: 10.19, seconds: 12 };
  const b = createBench({ soundingSpan: id => id === "street.siren_pass" ? span : null });
  const hz = config.clock.tickHz;
  const exchange = () => b.said.filter(s => s.moment === "D1.m15" && s.what === "line");
  const pass = (hand: number) => {
    b.dealHand(hand);
    b.settle();
    b.tell("siren.pass");
    b.run(1);
    const record = b.talk.sirens().at(-1)!;
    expect(record).toMatchObject({ hand, phase: "middle", saidTick: null });
    return record.startTick;
  };
  const finish = () => b.endHand({ winners: ["Sal"], losers: ["Donnie", "You", "Vince"] });

  const end = pass(5) + Math.round(span.end * hz);
  expect(b.talk.sirens()[0]).toMatchObject({ setOff: true, soundEndTick: end });
  b.tell("turn.start", { who: "You", toCall: 10, firstFacingBet: true });
  b.run((end - 1 - b.tick()) / hz);
  expect(b.tick()).toBe(end - 1);
  expect(b.talk.calm()).toBe(false);
  expect(b.talk.linesSetOff()).toContain("D1.164");
  expect(b.talk.sirens()[0].quietEndTick).toBeNull();
  b.run(1 / hz);
  expect(b.tick()).toBe(end);
  expect(b.talk.linesSetOff()).not.toContain("D1.164");
  expect(b.talk.sirens()[0]).toMatchObject({ quietEndTick: end, saidTick: null });
  b.tell("move", { who: "You", move: "fold" });
  b.settle();
  b.run(12);
  finish();
  expect(exchange()).toEqual([]);

  const retry = pass(6);
  b.run(25);
  const first = retry + Math.round(6.45 * hz) + Math.round(0.75 * hz);
  expect(b.talk.sirens()[1]).toMatchObject({ setOff: true, saidTick: first });
  expect(exchange()[0].tick).toBe(first);
  const ids = ["D1.164", "D1.165", "D1.166"];
  expect(exchange().map(s => s.lineId)).toEqual(ids);
  finish();

  // Another middle hand, so only the once-a-night rule prevents a repeat.
  // Ask when the hand opens, as the street does, before any shuffle exchange.
  b.tell("hand.start", { hand: 7 });
  b.tell("siren.pass");
  b.run(1);
  b.tell("ante.paid");
  b.settle();
  b.run(25);
  expect(b.talk.sirens()).toHaveLength(3);
  const last = b.talk.sirens()[2].startTick;
  expect(b.talk.sirens()[2]).toMatchObject({
    hand: 7, phase: "middle", setOff: false, saidTick: null, quietEndTick: last + Math.round(span.end * hz),
  });
  expect(exchange().map(s => s.lineId)).toEqual(ids);
  console.log({ end, retry, first, last, lines: exchange().map(s => s.lineId) });
});
