// Private B12139 probe. Ordinary desktop events drive the actual game; never set a grip or a named press.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { sub, toLocal, toRoom } from "../src/hands/math";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { watchButton } from "../src/hands/watch-seat";
import { cardsAt, handOf } from "../src/scenes/table/cards";
import { kindOf } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";
import { helpOnWrist, helpSheetAt } from "../src/ui/help";
import { handNamePlate } from "../src/ui/system";

beforeAll(async () => { await readTheList(); });

it("keeps the dealer's centre line clear at draw, returns the guide to the index finger and trades only the selected slot", () => {
  const night = startNight({ preset: "hand.before-draw", seed: 1987, byHands: true, autoplay: false });
  const w = night.engine.world;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { ahead: sub(aim, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9) });
  night.setSource(mouse);
  const presses: string[] = [];
  const events: GameEvent[] = [];
  const early: number[] = [];
  let sawReplacement = false;
  const step = (n: number) => {
    for (let i = 0; i < n; ++i) {
      night.engine.step(1);
      if (w.game.view?.seats.You.swapped === 1 && !sawReplacement) {
        const fifth = handOf(w.things, "You")[1];
        sawReplacement = !!fifth && fifth.heldBy === "left" && fifth.where === "hand";
        if (!sawReplacement && w.ui.handName) early.push(w.tick);
      }
      presses.push(...w.hands.presses);
      events.push(...w.game.happenings);
    }
  };
  const wait = (test: () => boolean, what: string, cap = 250) => {
    for (let i = 0; i < cap && !test(); ++i) step(1);
    expect(test(), what).toBe(true);
  };
  const send = (event: MouseEvent) => mouse.push(w.tick, event);
  const key = (code: string, n = 5) => {
    send({ type: "key", code, down: true }); step(n);
    send({ type: "key", code, down: false }); step(1);
  };
  const project = (p: Vec3) => {
    const [x, y] = mouse.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    return { x, y };
  };
  const point = (p: Vec3) => { send({ type: "move", ...project(p) }); step(45); };
  const grab = (p: Vec3) => { point(p); send({ type: "down" }); step(90); };
  const felt = (x: number, z: number): Vec3 => [x, tablePort.layout(w).feltY, z];
  const put = (p: Vec3) => { point(p); step(20); send({ type: "up" }); step(110); };
  const prompt = (what: string) => wait(() => w.game.pending?.actor === "You" && w.game.pending.what === what, what, 3800);
  const ids = () => handOf(w.things, "You").map(c => [c.data.slot, c.id]);
  const grip = () => [w.hands.left.holds, w.hands.right.holds];
  const clickDial = () => {
    const left = w.hands.left.wrist;
    point(toRoom(left, watchButton(left, config).at));
    send({ type: "down" }); step(5); send({ type: "up" }); step(160);
  };
  const tab = () => toRoom(w.hands.left.wrist, helpOnWrist(config).foot);
  const ordinary = () => {
    const sheet = helpSheetAt(w, config)!;
    const [right, up] = toLocal(sheet, tab());
    expect(right).toBeCloseTo(0, 5);
    expect(up).toBeCloseTo(-sheet.heightM / 2, 5);
  };
  prompt("turn");
  const stack = tablePort.playerMoney(w).filter(t => !t.pastLine && t.units === 1).sort((a, b) => b.p[1] - a.p[1])[0];
  grab(stack.p);
  expect(grip()).toContain(stack.id);
  put(felt(-0.05, 0.08)); point(felt(0.25, 0.38));
  prompt("draw");
  const order = ids();
  expect(order.map(c => c[0])).toEqual([0, 1, 2, 3, 4]);
  const checkpoint = w.game.stepNumber;
  key("KeyW"); step(95); clickDial();
  expect(w.ui.helpOpen).toBe(true);
  expect(w.game.view!.seats.You.handName).toBeTruthy();
  expect(w.ui.handName).toBeNull();
  ordinary();
  const read = () => {
    grab(handOf(w.things, "You")[2].p); key("KeyF"); step(100);
    expect(grip()).toEqual([null, "fan.You"]);
    expect(w.ui.watchUp && w.ui.helpOpen).toBe(true);
    expect(w.ui.handName).toBeTruthy();
    expect(w.ui.handName).toBe(w.game.view!.seats.You.handName);
    expect(ids()).toEqual(order);
    const sheet = helpSheetAt(w, config)!;
    const [right, up] = toLocal(sheet, tab());
    expect(Math.abs(right)).toBeLessThan(sheet.widthM / 2);
    expect(up).toBeCloseTo(-sheet.heightM / 2, 5);
    const corners = (f: (a: number, b: number) => Vec3) =>
      [-1, 1].flatMap(a => [-1, 1].map(b => project(f(a, b)).x));
    const guide = corners((a, b) => toRoom(sheet, [a * sheet.widthM / 2, b * sheet.heightM / 2, 0]));
    expect(Math.max(...guide), "the dealer's centre line must stay clear").toBeLessThan(0);
    const [width, , height] = kindOf("card").size;
    const fan = cardsAt(w.things, "fan", "You");
    expect(fan).toHaveLength(5);
    for (const card of fan) {
      const xs = corners((a, b) => toRoom(card, [a * width / 2, 0, b * height / 2]));
      expect(Math.min(...xs)).toBeGreaterThan(Math.max(...guide));
    }
    // An exclusion check, not a hardware test: identical world, with the hand
    // system's real-body marker on a copy, keeps the guide on its original tab.
    const body = { ...w, hands: { ...w.hands, more: { ...w.hands.more, bodyWithHead: true as const } } };
    expect(toLocal(helpSheetAt(body, config)!, tab())[0]).toBeCloseTo(0, 5);
  };
  read();
  key("KeyH"); step(85); key("KeyR", 140);
  expect(presses).toEqual(["watch.help"]);
  expect(grip()).toEqual([null, "fan.You"]);
  put(felt(0.025, 0.405));
  expect(grip()).toEqual([null, null]); ordinary();
  expect(w.ui.handName).toBe(w.game.view!.seats.You.handName);
  send({ type: "key", code: "KeyL", down: true });
  wait(() => w.ui.hold?.item === "leave", "real contact with Leave");
  send({ type: "key", code: "KeyL", down: false }); step(95);
  expect(w.ui.hold).toBeNull(); expect(presses).not.toContain("watch.leave");
  send({ type: "key", code: "KeyR", down: true });
  wait(() => w.ui.hold?.item === "setSeat", "real contact with Set my seat");
  wait(() => presses.includes("watch.seat"), "completed hold");
  send({ type: "key", code: "KeyR", down: false }); step(95);
  clickDial(); expect(w.ui.helpOpen).toBe(false);
  key("KeyH"); step(150); ordinary();
  expect(presses).toEqual(["watch.help", "watch.seat", "watch.help", "watch.help"]);
  read(); key("KeyW"); step(95);
  expect(w.ui.watchUp).toBe(false);
  key("Tab"); send({ type: "up" }); step(20);
  const pick = handOf(w.things, "You")[1];
  grab(pick.p); key("KeyW"); step(45); key("KeyH"); step(45);
  expect(grip()).toEqual([pick.id, "fan.You"]);
  expect(w.ui.watchUp).toBe(false); expect(w.ui.helpOpen).toBe(true);
  send({ type: "up" }); step(95);
  expect(grip()).toEqual([null, "fan.You"]); expect(ids()).toEqual(order);
  expect(w.game.stepNumber).toBe(checkpoint);
  grab(handOf(w.things, "You")[1].p);
  expect(grip()).toEqual([pick.id, "fan.You"]);
  put(felt(-0.05, 0.08)); point(felt(-0.25, 0.38));
  prompt("turn");
  expect(w.game.view!.stage).toBe("after_draw");
  expect(w.game.view!.seats.You.swapped).toBe(1);
  expect(ids().filter((_, i) => i !== 1)).toEqual(order.filter((_, i) => i !== 1));
  expect(ids()[1][1]).not.toBe(pick.id);
  const replacement = handOf(w.things, "You")[1];
  expect(replacement).toMatchObject({ where: "table", heldBy: null, data: { spot: "row", faceUp: false } });
  expect(w.ui.helpOpen).toBe(true);
  expect(w.game.view!.seats.You.handName).toBeTruthy();
  expect(w.ui.handName).toBeNull();
  expect(handNamePlate(w, config)).toBeNull();
  expect(early).toEqual([]);
  grab(replacement.p);
  expect(grip()).toEqual([replacement.id, "fan.You"]);
  expect(w.ui.handName).toBe(w.game.view!.seats.You.handName);
  expect(handNamePlate(w, config)).not.toBeNull();
  expect(early).toEqual([]);
  const afterTrade = ids();
  // A fresh card came from the felt, not from inspecting the raised fan.
  // Offer it back to the other hand before opening the fingers.
  put(cardsAt(w.things, "fan", "You")[1].p);
  expect(grip()).toEqual([null, "fan.You"]);
  expect(cardsAt(w.things, "fan", "You")).toHaveLength(5);
  expect(ids()).toEqual(afterTrade);
  expect(replacement.heldBy).toBe("right");
  expect(w.game.view!.seats.You.swapped).toBe(1);
  expect(w.ui.handName).toBe(w.game.view!.seats.You.handName);
  expect(events.filter(e => e.kind === "move_refused")).toEqual([]);
}, 90_000);
