// B8662 functional witnesses on 8be15baf5 (F):
// 1. Controller hot-plug: session enters with no controllers (lost), controllers plug in late,
//    no spurious player actions on plug-in, then real grab works.
// 2. Loss of controller while carrying money (over own side AND over the pot):
//    right controller grabs player's money stack, lifts it, loses tracking mid-carry ->
//    releases cleanly to felt, conserves totalDollars=800, no vanish/NaN,
//    reconnecting closed does NOT auto-regrab or fire duplicate ante/bet.
// 3. Session end while holding dealt cards and re-entry: all 5 cards survive with finite poses
//    and zero duplicate poker actions across session end -> re-entry.
// Note: Node/engine tests only; physical Quest 3 headset remains UNKNOWN.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { startNight } from "../src/capture/worldtake";
import { stillInputs, type Pose, type Vec3, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { gripPointOf } from "../src/scenes/table/queries";
import { graspPose } from "../src/hands/poses";
import { tablePort } from "../src/hands/table-port";
import { LINE } from "../src/scenes/table/layout";

const totalDollars = (w: Readonly<World>) => w.game.view?.totalDollars ?? 0;

const isYouEvent = (e: GameEvent) => (e as { seat?: string }).seat === "You";

/** Step `ticks` one at a time while collecting EVERY per-tick `w.game.happenings` event. */
const stepCollect = (engine: { step(n: number): unknown; world: Readonly<World> }, ticks: number, log: GameEvent[]) => {
  for (let i = 0; i < ticks; i++) {
    engine.step(1);
    for (const e of engine.world.game.happenings) log.push(e);
  }
};

/** Place controller grip so the resulting hand gripPointOf(wrist) lands at `target`. */
const gripForTarget = (target: Vec3, baseQ: Pose["q"]): Pose => {
  const wristOff = gripPointOf({ p: [0, 0, 0], q: baseQ });
  return {
    p: [
      target[0] - wristOff[0] - GRIP_TO_WRIST[0],
      target[1] - wristOff[1] - GRIP_TO_WRIST[1],
      target[2] - wristOff[2] - GRIP_TO_WRIST[2],
    ],
    q: [0, 0, 0, 1],
  };
};

describe("B8662 hot-plug, controller loss carrying money, and session end/re-entry holding cards", () => {
  it("1. controller hot-plug: absent controllers start lost with zero spurious actions, then hot-plug cleanly and grab dealt cards", () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, autoplay: true, byHands: true });
    const w = engine.world;
    const allDealt = () => {
      const cards = w.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.where === "table");
      return cards.length === 5 && cards.every((c) => c.asleep);
    };
    for (let i = 0; i < 3000 && !allDealt(); i++) engine.step(1);
    expect(allDealt()).toBe(true);

    w.hands.autoplay = false;
    const plugEvents: GameEvent[] = [];
    let current: HeadsetFrame = { head: stillInputs(0, config).head, left: noHeadsetHand(), right: noHeadsetHand() };
    const src = headsetSource(() => current, stillInputs(w.tick, config));
    setSource(src);

    // 40 ticks with no controllers plugged in (both hands lost).
    stepCollect(engine, 40, plugEvents);
    expect(src.kinds()).toEqual({ left: "lost", right: "lost" });
    expect(w.hands.left.tracked).toBe(false);
    expect(w.hands.right.tracked).toBe(false);
    expect(w.hands.left.holds).toBeNull();
    expect(w.hands.right.holds).toBeNull();

    // Hot-plug both controllers at open rest pose with trigger/squeeze 0.
    const restLeft: Pose = { p: [-0.25, 0.92, 0.50], q: [0, 0, 0, 1] };
    const restRight: Pose = { p: [0.25, 0.92, 0.50], q: [0, 0, 0, 1] };
    current = {
      head: stillInputs(0, config).head,
      left: { joints: null, grip: restLeft, trigger: 0, squeeze: 0 },
      right: { joints: null, grip: restRight, trigger: 0, squeeze: 0 },
    };
    stepCollect(engine, 10, plugEvents);
    expect(src.kinds()).toEqual({ left: "controller", right: "controller" });
    expect(src.name).toBe("controllers");
    expect(w.hands.left.tracked && w.hands.right.tracked).toBe(true);
    // Zero player poker actions fired merely from hot-plugging controllers.
    expect(plugEvents.filter(isYouEvent)).toEqual([]);

    // Move the hot-plugged right controller onto one of You's cards and close trigger+squeeze to grab You's fan.
    const myCard = w.things.list.find((t) => t.kind === "card" && t.owner === "You" && t.where === "table")!;
    expect(myCard).toBeTruthy();
    const openGrip = gripForTarget([myCard.p[0], myCard.p[1] + 0.005, myCard.p[2]], [0, 0, 0, 1]);
    current = { ...current, right: { joints: null, grip: openGrip, trigger: 0, squeeze: 0 } };
    stepCollect(engine, 6, plugEvents);
    current = { ...current, right: { joints: null, grip: openGrip, trigger: 1, squeeze: 1 } };
    for (let i = 0; i < 15 && w.hands.right.holds !== "fan.You"; i++) stepCollect(engine, 1, plugEvents);
    expect(w.hands.right.holds).toBe("fan.You");
    console.log(`MEASURED B8662 hot-plug: lost->controller clean, grabbed=${w.hands.right.holds}, youEventsOnPlug=0, totalDollars=${totalDollars(w)}`);
  }, 60_000);

  it("2a. loss of controller while carrying money over own side: releases cleanly to felt, conserves totalDollars=800, zero accidental ante/bet on drop or closed reconnect", () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 2, autoplay: false, byHands: true });
    const w = engine.world;
    for (let i = 0; i < 600 && w.game.view?.stage !== "ante"; i++) engine.step(1);
    expect(w.game.view?.stage).toBe("ante");
    const money = w.things.list.find(
      (t) => (t.kind === "stack" || t.kind === "quarter" || t.kind === "coin") && t.owner === "You" && t.where === "table",
    )!;
    const dollarsBefore = totalDollars(w);
    expect(dollarsBefore).toBe(800);

    const log: GameEvent[] = [];
    const startP: Vec3 = [money.p[0], money.p[1] + 0.005, money.p[2]];
    let current: HeadsetFrame = {
      head: stillInputs(0, config).head,
      left: noHeadsetHand(),
      right: { joints: null, grip: gripForTarget(startP, [0, 0, 0, 1]), trigger: 0, squeeze: 0 },
    };
    setSource(headsetSource(() => current, stillInputs(w.tick, config)));
    stepCollect(engine, 8, log);

    current = { ...current, right: { joints: null, grip: gripForTarget(startP, [0, 0, 0, 1]), trigger: 1, squeeze: 1 } };
    for (let i = 0; i < 15 && !w.hands.right.holds; i++) stepCollect(engine, 1, log);
    const heldMoneyId = w.hands.right.holds!;
    expect(heldMoneyId.startsWith("stack.You.") || heldMoneyId.startsWith("quarter.You.")).toBe(true);

    // Lift 8 cm straight up while still on You's side of the felt.
    const liftedP: Vec3 = [startP[0], startP[1] + 0.08, startP[2]];
    current = { ...current, right: { joints: null, grip: gripForTarget(liftedP, [0, 0, 0, 1]), trigger: 1, squeeze: 1 } };
    stepCollect(engine, 10, log);
    expect(w.hands.right.holds).toBe(heldMoneyId);

    // Sudden controller tracking loss mid-carry!
    current = { ...current, right: noHeadsetHand() };
    stepCollect(engine, 60, log);

    expect(w.hands.right.tracked).toBe(false);
    expect(w.hands.right.holds).toBeNull();
    const afterDrop = w.things.list.find((t) => t.id === heldMoneyId)!;
    expect(afterDrop.where).toBe("table");
    expect(afterDrop.p.every(Number.isFinite)).toBe(true);
    expect(afterDrop.p[1]).toBeGreaterThanOrEqual(config.seat.tableHeightM - 0.02);
    expect(totalDollars(w)).toBe(800);

    // Reconnect controller STILL CLOSED near the dropped money: must require fresh open->close, no re-grab or action.
    current = {
      ...current,
      right: { joints: null, grip: gripForTarget([afterDrop.p[0], afterDrop.p[1] + 0.005, afterDrop.p[2]], [0, 0, 0, 1]), trigger: 1, squeeze: 1 },
    };
    stepCollect(engine, 20, log);
    expect(w.hands.right.tracked).toBe(true);
    expect(w.hands.right.holds).toBeNull();
    const youEvents = log.filter(isYouEvent);
    expect(youEvents).toEqual([]);
    expect(totalDollars(w)).toBe(800);
    console.log(
      `MEASURED B8662 money-drop-own-side: id=${heldMoneyId} where=${afterDrop.where} y=${afterDrop.p[1].toFixed(3)} youEvents=${youEvents.length} totalDollars=${totalDollars(w)}`,
    );
  }, 60_000);

  it("2b. OVER THE POT: loss pays zero, closed reconnect pays zero, deliberate regrip and release pays one ante", () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 2, autoplay: false, byHands: true });
    const w = engine.world;
    for (let i = 0; i < 600 && w.game.view?.stage !== "ante"; i++) engine.step(1);
    expect(w.game.view?.stage).toBe("ante");
    const money = w.things.list.find(
      (t) => (t.kind === "stack" || t.kind === "quarter" || t.kind === "coin") && t.owner === "You" && t.where === "table",
    )!;
    const dollarsBefore = totalDollars(w);
    const startP: Vec3 = [money.p[0], money.p[1] + 0.005, money.p[2]];

    const log: GameEvent[] = [];
    let current: HeadsetFrame = {
      head: stillInputs(0, config).head,
      left: noHeadsetHand(),
      right: { joints: null, grip: gripForTarget(startP, [0, 0, 0, 1]), trigger: 0, squeeze: 0 },
    };
    setSource(headsetSource(() => current, stillInputs(w.tick, config)));
    stepCollect(engine, 8, log);

    current = { ...current, right: { joints: null, grip: gripForTarget(startP, [0, 0, 0, 1]), trigger: 1, squeeze: 1 } };
    for (let i = 0; i < 15 && !w.hands.right.holds; i++) stepCollect(engine, 1, log);
    const heldMoneyId = w.hands.right.holds!;
    expect(heldMoneyId).toBeTruthy();

    // Carry smoothly to center pot (x=0, y=felt+0.07, z=0) over 25 ticks.
    const potP: Vec3 = [0, config.seat.tableHeightM + 0.07, 0];
    for (let step = 1; step <= 25; step++) {
      const t = step / 25;
      const p: Vec3 = [
        startP[0] + (potP[0] - startP[0]) * t,
        startP[1] + (potP[1] - startP[1]) * t,
        startP[2] + (potP[2] - startP[2]) * t,
      ];
      current = { ...current, right: { joints: null, grip: gripForTarget(p, [0, 0, 0, 1]), trigger: 1, squeeze: 1 } };
      stepCollect(engine, 1, log);
    }

    const cash = w.game.view!.seats.You.dollars;
    const antes = () => log.filter(e => e.kind === "ante_paid" && isYouEvent(e));
    expect(w.hands.right.holds).toBe(heldMoneyId);
    const stack = w.things.list.find(t => t.id === heldMoneyId)!;
    expect(Math.hypot(stack.p[0], stack.p[2])).toBeLessThan(LINE.radius);
    // Drop tracking right over the pot!
    current = { ...current, right: noHeadsetHand() };
    stepCollect(engine, 90, log);
    expect(w.hands.right.holds).toBeNull();
    expect(totalDollars(w)).toBe(dollarsBefore);
    expect(antes()).toHaveLength(0);
    expect(w.game.view!.seats.You.dollars).toBe(cash);

    // Reconnect closed over the pot: must NEVER fire a duplicate ante/bet.
    const eventsBeforeReconnect = log.filter(isYouEvent).length;
    current = { ...current, right: { joints: null, grip: gripForTarget(potP, [0, 0, 0, 1]), trigger: 1, squeeze: 1 } };
    for (let i = 0; i < 120; i++) {
      stepCollect(engine, 1, log);
      expect(w.hands.right.holds).toBeNull();
    }
    const eventsAfterReconnect = log.filter(isYouEvent).length;
    expect(antes()).toHaveLength(0);
    expect(eventsAfterReconnect).toBe(eventsBeforeReconnect);
    expect(w.game.view!.seats.You.dollars).toBe(cash);
    expect(w.game.pending?.what).toBe("ante");
    expect(stack.where).toBe("table");
    const back = gripPointOf(graspPose("right", config, tablePort.shape(w, heldMoneyId)!, [0, 0, 0, 1]));
    const grip = (p: Vec3, pressure: number, ticks: number) => {
      current = { ...current, right: { joints: null, grip: gripForTarget(p, [0, 0, 0, 1]), trigger: pressure, squeeze: pressure } };
      stepCollect(engine, ticks, log);
    };
    // The trigger must open before a fresh squeeze can take the returned stack.
    grip(back, 1, 8);
    expect(w.hands.right.holds).toBeNull();
    grip(back, 0, 10);
    grip(back, 1, 12);
    expect(w.hands.right.holds).toBe(heldMoneyId);
    for (let i = 1; i <= 25; i++) grip(back.map((v,j) => v + (potP[j]-v)*i/25) as Vec3, 1, 1);
    grip(potP, 1, 12);
    expect(w.hands.right.holds).toBe(heldMoneyId);
    expect(antes()).toHaveLength(0);
    grip(potP, 0, 210);
    const youAntes = antes();
    expect(youAntes).toHaveLength(1);
    expect(w.game.view!.seats.You.dollars).toBe(cash - config.game.stackValue);
    expect(totalDollars(w)).toBe(800);
    console.log(
      `MEASURED B8662 pot-drop: id=${heldMoneyId} youAntes=${youAntes.length} potStacks=${w.game.view?.potStacks} eventsAfterReconnect=${eventsAfterReconnect - eventsBeforeReconnect} totalDollars=${totalDollars(w)}`,
    );
  }, 60_000);

  it("3. session end while holding dealt cards and re-entry: all 5 cards survive with finite poses and zero duplicate poker actions", () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, autoplay: true, byHands: true });
    const w = engine.world;
    const allDealt = () => {
      const cards = w.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.where === "table");
      return cards.length === 5 && cards.every((c) => c.asleep);
    };
    for (let i = 0; i < 3000 && !allDealt(); i++) engine.step(1);
    expect(allDealt()).toBe(true);

    w.hands.autoplay = false;
    const dollarsBefore = totalDollars(w);
    const myCard = w.things.list.find((t) => t.kind === "card" && t.owner === "You" && t.where === "table")!;
    const grabGrip = gripForTarget([myCard.p[0], myCard.p[1] + 0.005, myCard.p[2]], [0, 0, 0, 1]);

    let current: HeadsetFrame = {
      head: stillInputs(0, config).head,
      left: noHeadsetHand(),
      right: { joints: null, grip: grabGrip, trigger: 0, squeeze: 0 },
    };
    setSource(headsetSource(() => current, stillInputs(w.tick, config)));
    for (let i = 0; i < 6; i++) engine.step(1);
    current = { ...current, right: { joints: null, grip: grabGrip, trigger: 1, squeeze: 1 } };
    for (let i = 0; i < 15 && w.hands.right.holds !== "fan.You"; i++) engine.step(1);
    expect(w.hands.right.holds).toBe("fan.You");

    // Simulate XR session end and re-entry with fresh headsetSource from lastInputs
    // where controllers initially report lost for 5 ticks before re-acquiring open pose.
    const reentryLog: GameEvent[] = [];
    let reentryFrame: HeadsetFrame = { head: stillInputs(0, config).head, left: noHeadsetHand(), right: noHeadsetHand() };
    setSource(headsetSource(() => reentryFrame, engine.lastInputs ?? stillInputs(w.tick, config)));
    stepCollect(engine, 5, reentryLog);
    reentryFrame = {
      head: stillInputs(0, config).head,
      left: noHeadsetHand(),
      right: { joints: null, grip: { p: [0.25, 0.95, 0.50], q: [0, 0, 0, 1] }, trigger: 0, squeeze: 0 },
    };
    stepCollect(engine, 40, reentryLog);

    const myCardsAfter = w.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.where !== "away");
    expect(myCardsAfter.length).toBe(5);
    for (const c of myCardsAfter) expect(c.p.every(Number.isFinite)).toBe(true);
    expect(reentryLog.filter(isYouEvent)).toEqual([]);
    expect(totalDollars(w)).toBe(dollarsBefore);
    console.log(`MEASURED B8662 session-end-card: cards=${myCardsAfter.length} dupYouEvents=0 totalDollars=${totalDollars(w)}`);
  }, 60_000);
});
