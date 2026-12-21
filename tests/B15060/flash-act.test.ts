// B15054's paid camera path, paired with the identical purchase and aim but no shutter.
// A receipt or a spoken row is not a pose. Sample the same puppet steps as the body.
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { seatThree, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import type { Face } from "../../src/faces/types";
import { Vector3 } from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { lerp3, qSlerp, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { readTheList } from "../../src/sound/testing/listread";
import { aimedTurn } from "../shop.spray-aim";

let seated: SeatedMen;
beforeAll(async () => {
  console.log((await readTheList()).said);
  // Observe only. Do not register new reach providers in the paired simulations.
  seated = await seatThree("rough", false);
});
afterAll(() => seated?.leave());
const men = ["Sal", "Donnie", "Vince"] as const;
const seats = [...men, "You"] as const;
const k = config.clock.tickHz / config.clock.puppetStepHz;
const ids = { Sal: "G3.14", Vince: "G3.15", Donnie: "G3.16" };
const price = SHOP_ITEMS.find(i => i.id === "camera")!.price;
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };

function playHand(man: typeof men[number], flash: boolean) {
  const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const keys = pokerKeys(), events: GameEvent[] = [];
  let side: HandSide = "right", asked = -1, raise = 0, play = false, pinch = false;
  const raised: Vec3 = [0, 1.16, .59];
  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length) throw Error(JSON.stringify(input.presses));
    if (raise) {
      const h = input.hands[side];
      h.wrist = { p: lerp3(h.wrist.p, raised, raise), q: qSlerp(h.wrist.q, aimedTurn(world, side, raised, man)!, raise) };
      h.pinch = pinch ? 1 : 0;
      h.curl = [h.curl[0], pinch ? .9 : .08, h.curl[2], h.curl[3], h.curl[4]];
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    const { pending, stepNumber, view } = world.game;
    if (play && !pinch && pending?.actor === "You" && asked !== stepNumber &&
        (view?.handNumber === 1 || pending.what === "ante")) {
      const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (key) { input.presses.push(key); asked = stepNumber; }
    }
    return input;
  } });
  const balance = () => {
    const v = w.game.view!;
    expect(worthOf(potOf(w.things))).toBe(v.potStacks);
    for (const s of seats) expect(worthOf(moneyOf(w.things, s))).toBe(v.seats[s].stacks);
  };
  const subject = "use.camera.shot." + man.toLowerCase();
  const frames: { tick: number; head: Vec3; action: string; answer: boolean; line: boolean; share: number; since: number }[] = [];
  const flights: { leave: number; rest: number }[] = [];
  const shots: { tick: number; action: string; until: number }[] = [];
  const early = new Map<number, { blink: number; eyes: number[]; head: Vector3; wrist: Vector3 }>();
  const deliveries: number[] = [];
  const looks = new Set<string>();
  const step = () => {
    engine.step(1);
    const age = w.tick - (shots.at(-1)?.tick ?? -100);
    if ([2, 4, 6, 8].includes(age)) {
      const puppet = seated.men[man];
      const { face } = puppet.drawAt(w, w.tick) as { face: Face };
      const { left, right } = face.eyes;
      early.set(w.tick, { blink: face.blink, eyes: [left.yaw, left.pitch, right.yaw, right.pitch],
        head: puppet.root.getObjectByName("head")!.getWorldPosition(new Vector3()),
        wrist: seated.bones[man].R.getWorldPosition(new Vector3()) });
    }
    for (const e of w.things.happened)
      if (e.what === "dealt" && !e.draw && e.leaveTick != null && e.restTick != null)
        flights.push({ leave: e.leaveTick, rest: e.restTick });
    if (shots.length && w.tick % k === 0 && w.game.view?.handNumber === 1) {
      const s = w.men[man], pose = linePoseAt(w, man, w.tick, k);
      if (s.lineId === ids[man] && s.lookAt) looks.add(s.lookAt);
      frames.push({ tick: w.tick, head: [...s.headDrawn!.p], action: s.action,
        answer: s.args[0] === subject, line: s.lineId === ids[man],
        share: pose?.id === ids[man] ? pose.R.share : 0, since: s.actionSince });
    }
    for (const e of w.game.happenings) {
      if (e.kind === "thing_done" && e.name === subject && e.man === man) deliveries.push(e.tick);
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if (e.kind === "hand_ended") balance();
      events.push(e);
    }
  };
  const wait = (done: () => boolean) => {
    for (let i = 0; i < 20000 && !done() && !w.game.over; i++) step();
    expect(done(), JSON.stringify([w.tick, w.game.pending, w.game.view?.stage])).toBe(true);
  };
  const act = (...inputs: ScriptStep[]) => {
    hands.add(inputs);
    wait(() => hands.idle());
    expect(hands.skipped).toEqual([]);
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
  const opening = w.game.view!;
  act(tap("open"), tap({ category: "Fun and games" }), tap({ item: "camera" }), tap("buy"), tap("back"));
  wait(() => w.shop.bought.length === 1);
  const { uid } = w.shop.bought[0];
  expect(w.shop.bought[0].item).toBe("camera");
  const camera = w.things.list.find(t => t.id === uid)!;
  wait(() => camera.asleep && camera.where === "table");
  side = camera.p[0] < 0 ? "left" : "right";
  act({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .5 });
  expect(w.hands[side].holds).toBe(uid);
  for (let i = 1; i <= 48; i++) { raise = i / 48; step(); }
  play = true;
  wait(() => flights.some(f => f.leave <= w.tick && w.tick < f.rest));
  expect(w.shop.prints).toEqual([]);
  expect(w.shop.flashTick).toBeNull();
  expect(camera).toMatchObject({ kind: "camera", data: { bought: uid }, heldBy: side, where: "hand" });
  expect(w.hands[side]).toMatchObject({ holds: uid, tracked: true, gripBlend: 1 });
  const expose = () => {
    const { action, actionUntil } = w.men[man], tick = w.tick;
    expect(w.game.view!.handNumber).toBe(1);
    shots.push({ tick, action, until: actionUntil });
    pinch = flash;
    step();
    pinch = false;
    expect(w.shop.flashTick).toBe(flash ? tick : null);
    if (flash) expect(w.shop.prints.at(-1)).toMatchObject({ tick, subject: man });
  };
  expose();
  // The second photo has no second G3 line. A wager already underway must finish.
  wait(() => ["push a bet", "call", "raise"].includes(w.men[man].action) &&
    w.tick === w.men[man].actionSince + k);
  expose();
  wait(() => w.game.view?.handNumber === 2 && w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
    cardsOf(w.things).filter(c => c.owner === "You" && c.asleep && c.data.spot === "row" && !c.data.path).length === 5);
  expect(shop.refusedPresses()).toEqual([]);
  expect(events.filter(e => e.kind === "money_spent")).toMatchObject([{ what: "camera", to: "house", dollars: price }]);
  expect(w.shop.prints).toHaveLength(flash ? 2 : 0);
  const pot = events.find(e => e.kind === "pot_ended")!, end = events.find(e => e.kind === "hand_ended")!;
  expect(pot.endedBy).toBe("showdown");
  expect(events.find(e => e.kind === "pot_pushed")!.to).toEqual(pot.winners);
  expect(end.tick).toBeGreaterThan(shots[1].tick);
  expect(events.filter(e => e.kind === "deal_done").map(e => e.tick)).toEqual([expect.any(Number), expect.any(Number)]);
  const cards = cardsOf(w.things);
  expect(cards).toHaveLength(52);
  expect(new Set(cards.map(c => c.id)).size).toBe(52);
  for (const s of seats) {
    const start = opening.seats[s];
    expect(end.dollarsAfter[s]).toBe(start.dollars - (s === "You" ? price : 0) +
      (start.putInThisHandStacks + (pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
    expect(cards.filter(c => c.owner === s).map(c => c.id).sort()).toEqual(w.game.view!.seats[s].cards.map(cardIdOf).sort());
  }
  balance();
  return { shots, frames, early, deliveries, looks: [...looks], pot: pot.potDollars, winners: pot.winners, end: end.tick, next: w.tick };
}

describe.each(men)("%s photographed during a deal and his wager", man => {
  let control: ReturnType<typeof playHand>;
  beforeAll(() => { control = playHand(man, false); }, 30_000);

  it("answers both exposures, never interrupts the stake or repeats his camera line", () => {
    const { shots, frames, early, deliveries, looks, ...result } = playHand(man, true);
    expect(control.frames.some(f => f.answer || f.share || f.line)).toBe(false);
    const heads = new Map(control.frames.map(f => [f.tick, f.head]));
    const delta = (f: typeof frames[number]) => heads.has(f.tick) ? Math.hypot(...sub(f.head, heads.get(f.tick)!)) * 1000 : 0;
    const rows = shots.map(({ tick, action, until }, i) => {
      const window = frames.filter(f => f.tick > tick && f.tick < (shots[i + 1]?.tick ?? result.end));
      const body = window.filter(f => f.answer && f.since > tick);
      const pose = window.filter(f => f.share > 0);
      const lines = window.filter(f => f.line);
      return { tick, action, until, body: body[0]?.action, start: body[0]?.tick, stop: body.at(-1)?.tick,
        mm: Math.max(0, ...body.map(delta)), peak: Math.max(0, ...pose.map(f => f.share)),
        pose: pose[0]?.tick, release: pose.at(-1)?.tick, line: lines[0]?.tick, lineEnd: lines.at(-1)?.tick };
    });
    const onset = [...early].map(([tick, f]) => {
      const base = control.early.get(tick)!;
      return { tick, blink: f.blink, controlBlink: base.blink,
        maxEyeRad: Math.max(...f.eyes.map((v, j) => Math.abs(v - base.eyes[j]))),
        headMm: f.head.distanceTo(base.head) * 1000, wristMm: f.wrist.distanceTo(base.wrist) * 1000 };
    });
    console.log("paired", JSON.stringify({ man, id: ids[man], deliveries, looks, onset, rows, ...result,
      control: control.shots, controlEnd: control.end, controlNext: control.next }));
    expect(deliveries).toHaveLength(2);
    expect(control.deliveries).toHaveLength(0);
    expect(onset).toHaveLength(8);
    expect(shots).toEqual(control.shots);
    expect(result.pot).toBe(control.pot);
    expect(result.winners).toEqual(control.winners);
    expect(rows[0].line).toBeDefined();
    expect(rows[1].line).toBeUndefined();
    const wager = shots[1];
    const busy = frames.filter(f => f.tick > wager.tick && f.tick < wager.until);
    expect(busy.length).toBeGreaterThan(0);
    expect(busy.every(f => f.action === wager.action && !f.answer && !f.share)).toBe(true);
    for (const row of rows) {
      expect(row.body).toBe(man === "Sal" ? "answer" : "lean in");
      expect(row.mm).toBeGreaterThan(1);
      if (man !== "Sal") expect(row.peak).toBe(1);
    }
    expect(rows[1].start).toBe(wager.until);
  });
});
