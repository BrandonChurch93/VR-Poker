// Release the fan one tick before the single, recover the same five, trade one and
// call with two tens. The script aims the controllers; only poses and buttons
// enter the game. This tests recovery, not whether the initial layback was good.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs, type HandSide, type Thing, type Vec3 } from "../src/core/world";
import type { CardsSwapped, MoveMade } from "../src/game/events";
import { add, len, lerp3, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cardsOf, handOf } from "../src/scenes/table/cards";
import { FAN_ID } from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";
import { emulatedController } from "../tools/emulator/controllers-map";

const run = (side: HandSide, tossFirst: boolean) => {
  const fan: HandSide = side === "left" ? "right" : "left";
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = night.engine.world;
  const hands = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  let flick = -1, offset: Vec3 = [0, 0, 0], open = false, openFan = false;
  let recovering = false, lastGrip: Vec3 | null = null;
  night.setSource(headsetSource((tick, world) => {
    const a = hands.at(tick, world);
    const left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
    const single = side === "left" ? left : right;
    const other = side === "left" ? right : left;
    if (flick >= 0) {
      const i = flick++;
      const lift = Math.max(0, Math.min(1, i / 22, (78 - i) / 22));
      const out = Math.max(0, Math.min(1, (i - 44) / 8, (78 - i) / 24));
      offset = [0, 0.115 * lift, -0.15 * out];
    }
    single.grip.p = add(single.grip.p, offset);
    if (recovering && lastGrip) {
      const d = sub(single.grip.p, lastGrip);
      if (len(d) > 0.028) single.grip.p = lerp3(lastGrip, single.grip.p, 0.028 / len(d));
    }
    lastGrip = [...single.grip.p];
    if (open) single.trigger = single.squeeze = 0;
    if (openFan) other.trigger = other.squeeze = 0;
    return { head: a.head, left: { ...left, joints: null }, right: { ...right, joints: null } };
  }, stillInputs(0, config)));

  const mine = () => handOf(w.things, "You");
  const ids = () => mine().map(c => c.id);
  const inFan = () => mine().filter(c => c.heldBy === fan && c.data.spot === "fan");
  const near = (x: Thing) => {
    const distance = (c: Thing) => Math.abs(Number(c.data.slot) - Number(x.data.slot));
    return inFan().sort((a, b) => distance(a) - distance(b))[0];
  };
  const pending = () => w.game.pending?.actor + ":" + w.game.pending?.what;
  const resting = (c: Thing) => !c.heldBy && c.asleep && !c.data.path;
  const swaps: CardsSwapped[] = [], calls: MoveMade[] = [];
  let peak = 0, corrected = 0;
  const step = () => {
    const was: Vec3 = [...w.hands[side].wrist.p], wasFan: Vec3 = [...w.hands[fan].wrist.p];
    night.engine.step(1);
    if (recovering) {
      const speed = (hand: HandSide, from: Vec3) => config.clock.tickHz * len(sub(w.hands[hand].wrist.p, from));
      peak = Math.max(peak, speed(side, was), speed(fan, wasFan));
      if (w.hands.more.left?.recoveryStep || w.hands.more.right?.recoveryStep) corrected++;
    }
    for (const e of w.game.happenings) {
      if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(e);
      if (recovering && e.kind === "move" && e.seat === "You") calls.push(e);
    }
  };
  const wait = (ok: () => boolean) => {
    for (let i = 0; i < 2400 && !ok(); i++) step();
    expect(ok(), `tick ${w.tick}, ${pending()}`).toBe(true);
  };
  const play = (...steps: ScriptStep[]) => { hands.add(steps); step(); wait(() => hands.idle()); };
  const hold = (ticks: number) => { for (let i = 0; i < ticks; i++) step(); };
  const go = (to: Vec3, ticks: number) => {
    const from = offset;
    for (let i = 1; i <= ticks; i++) { offset = lerp3(from, to, i / ticks); step(); }
  };

  wait(() => pending() === "You:ante");
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait(() => pending() === "You:turn");
  play({ do: "take", hand: fan, thing: FAN_ID }, { do: "look", hand: fan });
  play({ do: "knock", hand: side }, { do: "rest", hand: side });
  const before = ids();
  const initialCash = w.game.view!.seats.You.dollars;
  const slot = tossFirst ? 2 : 1;
  if (!tossFirst) wait(() => pending() === "You:draw");
  const x = mine()[slot];
  play({ do: "pull", hand: side, card: slot });
  expect(w.hands[side].holds).toBe(x.id);
  if (tossFirst) {
    flick = 0;
    hands.add([{ do: "toss", hand: side, toward: [0.18, 0.02] }, { do: "rest", hand: side }]);
    wait(() => !!w.things.cardThrows?.some(f => f.id === x.id));
    wait(() => x.data.spot === "row" && !!x.data.path);
    wait(() => hands.idle() && x.asleep && !x.data.path);
    flick = -1;
    play({ do: "take", hand: side, thing: x.id });
    expect(w.hands[side].holds).toBe(x.id);
  } else hold(60);

  go(sub(near(x).p, x.p), 30);
  hold(12);
  // Simultaneous, quiet contact now returns all five (table.b12207-rim).
  // A staggered release must still let us pick up genuinely separate cards.
  openFan = true;
  step();
  expect(w.hands[fan].holds).toBeNull();
  expect(w.hands[side].holds).toBe(x.id);
  open = true;
  step();
  expect(w.hands[side].holds).toBeNull();
  wait(() => mine().every(resting));
  hold(60);
  expect(ids()).toEqual(before);
  const loose = mine().filter(c => c.data.spot === "loose");
  // One control lands entirely in the row. The other three must actually
  // exercise separate pickups, including the case with several loose cards.
  if (tossFirst && side === "left") expect(loose).toHaveLength(0);
  else expect(loose.length).toBeGreaterThan(tossFirst ? 1 : 0);
  recovering = true;
  hands.add([{ do: "drop", hand: side }, { do: "drop", hand: fan }, { do: "rest", hand: side }, { do: "rest", hand: fan }]);
  go([0, 0, 0], 35);
  wait(() => hands.idle());
  open = openFan = false;
  hold(8);
  wait(() => pending() === "You:draw");
  play({ do: "take", hand: fan, thing: FAN_ID }, { do: "look", hand: fan });
  expect(w.hands[fan].holds).toBe(FAN_ID);
  expect(inFan()).toHaveLength(5 - loose.length);
  for (let k = 0; k < loose.length; k++) {
    wait(() => mine().every(c => c.heldBy === fan || resting(c)));
    const card = mine().filter(c => !c.heldBy && (c.data.spot === "loose" || c.data.spot === "row"))
      .sort((a, b) => b.p[1] - a.p[1])[0];
    expect(card).toBeDefined();
    play({ do: "take", hand: side, thing: card.id });
    expect(w.hands[side].holds).toBe(card.id);
    const to = sub(near(card).p, card.p);
    go(to, Math.max(35, Math.ceil(len(to) / 0.016)));
    hold(14);
    open = true;
    hold(12);
    hands.add([{ do: "drop", hand: side }, { do: "rest", hand: side }]);
    go([0, 0, 0], 38);
    wait(() => hands.idle());
    open = false;
    hold(6);
    expect(card.heldBy).toBe(fan);
  }
  expect(ids()).toEqual(before);
  expect(inFan()).toHaveLength(5);
  expect(swaps).toHaveLength(0);
  expect(calls).toHaveLength(0);
  expect(w.game.view!.seats.You.dollars).toBe(initialCash);

  const trade = Number(loose[0]?.data.slot ?? 1), discard = mine()[trade];
  play({ do: "pull", hand: side, card: trade });
  expect(w.hands[side].holds).toBe(discard.id);
  play({ do: "put", hand: side, at: [-0.07, 0.085] }, { do: "rest", hand: side });
  wait(() => swaps.length > 0);
  wait(() => w.game.view?.stage === "after_draw" && mine().length === 5);
  wait(() => mine().every(c => !c.data.path));
  expect(swaps).toMatchObject([{ count: 1 }]);
  expect(discard.data.spot).toBe("discards");
  expect(before).not.toContain(ids()[trade]);
  expect(ids().filter((_, i) => i !== trade)).toEqual(before.filter((_, i) => i !== trade));

  wait(() => pending() === "You:turn");
  const cost = w.game.view!.toCallStacks, money = w.game.view!.totalDollars;
  expect(w.game.view!.toCallDollars).toBe(20);
  play({ do: "put", hand: fan, at: [fan === "left" ? -0.08 : 0.08, 0.418] }, { do: "rest", hand: fan });
  wait(() => mine().every(resting));
  expect(mine().every(c => c.data.spot === "row")).toBe(true);
  play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
  expect(mine().filter(c => c.heldBy === "right" && c.data.spot === "fan")).toHaveLength(5);
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: cost }, true)!);
  wait(() => calls.length > 0 && pending() !== "You:turn");
  expect(calls).toMatchObject([{ move: "call", stacks: 2, dollars: 20, stacksSlidBack: 0 }]);
  expect(pending()).toBe("Vince:turn");
  expect(w.game.view!.seats.You.dollars).toBe(initialCash - 20);
  expect(w.game.view!.totalDollars).toBe(money);
  expect(new Set(cardsOf(w.things).map(c => c.id)).size).toBe(52);
  expect(peak).toBeLessThan(2.2);
  expect(corrected).toBe(0);
};

describe("physical card recovery through the next wager", () => {
  for (const side of ["left", "right"] as const) for (const toss of [false, true]) {
    it(`${side}: release the fan one tick first${toss ? " after a throw and a free return" : " at the draw"}`, async () => {
      await readTheList();
      run(side, toss);
    }, 90_000);
  }
});
