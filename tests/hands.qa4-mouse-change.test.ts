// Product 4: from the first drag to the next decision. No named moves or poker shortcuts.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine, Vec3 } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { sub } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const seats = ["You", "Sal", "Donnie", "Vince"] as const;
function play(seed: number) {
  const night = startNight({ preset: "night.later", seed, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, v = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(v.aim, v.from) });
  night.setSource(mouse);
  const view = () => w.game.view!;
  const cash = () => [view().seats.You.stacks, view().potStacks];
  const past = () => tablePort.pastTheLine(w).money;
  const mine = (what?: string) => w.game.pending?.actor === "You" && (!what || w.game.pending.what === what);
  const money = () => {
    for (const s of seats) expect(worthOf(moneyOf(w.things, s)), s).toBe(view().seats[s].stacks);
    expect(worthOf(potOf(w.things))).toBe(view().potStacks);
    expect(seats.reduce((sum, s) => sum + view().seats[s].stacks, view().potStacks)).toBe(80);
  };
  const events: GameEvent[] = [], lines: SpokenLine[] = [];
  const inputs: string[] = [], returns = new Map<string, string>();
  function step(n = 1) {
    for (let i = 0; i < n; i++) {
      const tick = w.tick, before = w.game.view && cash(), prompt = w.game.stepNumber;
      const laid = mine() ? past() : [];
      const credit = w.game.view?.player.stacksPastTheLine ?? 0;
      engine.step(1);
      lines.push(...w.talk.started);
      events.push(...w.game.happenings);
      // The dealer's action label is filled in after the path starts. It is not a second path.
      for (const t of moneyOf(w.things, "You")) if (t.data.mvKind === "take_back" && t.data.path)
        returns.set(t.id + ":" + t.data.mvFirst, [t.data.mvSeat, t.data.mvAction].join(":"));
      for (const m of w.hands.moves) if (m.do === "push_stacks" || m.do === "knock") {
        const e = w.game.happenings.find(e => e.kind === "move_refused" ||
          ((e.kind === "ante_paid" || e.kind === "move" || e.kind === "cards_swapped") && e.seat === "You"));
        console.log("COMMIT", seed, tick, m, "past", laid, e, before, cash(), prompt, w.game.stepNumber);
        if (!e || !before) throw Error("No game receipt at " + tick);
        const paid = e.kind === "move" || e.kind === "ante_paid" ? e.stacks : 0;
        expect(e.tick).toBe(tick);
        expect(cash()).toEqual([before[0]! - paid, before[1]! + paid]);
        expect(w.game.stepNumber).toBe(prompt + Number(e.kind !== "move_refused"));
        if (m.do === "push_stacks") expect(laid.reduce((s, t) => s + t.units, 0)).toBe(m.stacks + credit);
        money();
        inputs.push(m.do === "knock" ? "knock" : "push " + m.stacks);
      }
    }
  }
  function until(ok: () => boolean, max = 4500) {
    for (let i = 0; i < max && !ok(); i++) step();
    if (!ok()) throw Error(JSON.stringify([seed, w.tick, w.game.pending, cash(), past(), inputs, w.hands.left.holds, w.hands.right.holds]));
  }
  let x = 0, y = -0.2;
  function point(p: Vec3) {
    const xy = mouse.screenOf(p);
    if (!xy || xy.some(c => Math.abs(c) > 1)) throw Error("offscreen " + p + " at " + w.tick);
    const x0 = x, y0 = y;
    for (let i = 1; i <= 28; i++) {
      x = x0 + (xy[0] - x0) * i / 28;
      y = y0 + (xy[1] - y0) * i / 28;
      mouse.push(w.tick, { type: "move", x, y }); step();
    }
    step(18);
  }
  function button(type: "down" | "up") {
    mouse.push(w.tick, { type: "move", x, y });
    mouse.push(w.tick, { type });
  }
  function drag(id: string, dx = -0.04) {
    expect(mine()).toBe(true);
    const t = moneyOf(w.things, "You").find(t => t.id === id)!;
    const count = inputs.length;
    point(t.p);
    console.log("down", w.tick, id, x, y);
    button("down"); step(90);
    expect([w.hands.left.holds, w.hands.right.holds]).toContain(id);
    point([dx, tablePort.layout(w).feltY, 0.09]);
    expect([w.hands.left.holds, w.hands.right.holds]).toContain(id);
    console.log("up", w.tick, id, x, y);
    button("up");
    until(() => inputs.length > count, 480);
    return w.tick - 1;
  }
  function knock() {
    expect(mine()).toBe(true);
    const count = inputs.length;
    // Space is the mouse's physical knock on the felt, not a poker shortcut.
    mouse.push(w.tick, { type: "key", code: "Space", down: true }); step(2);
    mouse.push(w.tick, { type: "key", code: "Space", down: false });
    until(() => inputs.length > count, 240);
    expect(inputs.at(-1)).toBe("knock");
    return w.tick - 1;
  }
  function answer(tick: number, ...ids: string[]) {
    const heard = lines.filter(l => l.setOffTick === tick);
    console.log("SAL", tick, heard.map(l => [l.speaker, l.lineId, l.startTick]));
    expect(heard.map(l => l.lineId)).toEqual(ids);
    for (const l of heard) {
      expect(l.speaker).toBe("Sal");
      expect(l.notLoaded).not.toBe(true);
      expect(w.sound.events.filter(s => s.tick === l.startTick && s.kind === "line" &&
        s.action === "play" && !s.silent && s.id === l.lineId)).toHaveLength(1);
    }
  }
  function next() {
    until(() => mine());
    step(30);
    console.log("NEXT", seed, w.tick, w.game.pending, "owed", view().toCallStacks, "cash", cash(), "past", past(), "returns", [...returns]);
    expect(past()).toEqual([]);
    money();
  }
  function keepFive() {
    expect(mine("draw")).toBe(true);
    const before = cash(), t = knock();
    expect(events.filter(e => e.tick === t && e.kind === "cards_swapped")).toMatchObject([{ seat: "You", count: 0 }]);
    expect(cash()).toEqual(before);
  }
  until(() => mine("ante")); step(120);
  const ante = drag("stack.You.14");
  expect(events.filter(e => e.tick === ante && e.kind === "ante_paid")).toMatchObject([{ seat: "You", stacks: 1 }]);
  until(() => mine("turn")); step(60);
  expect(cash()).toEqual([19, 4]);
  return { w, cash, past, inputs, events, returns, step, drag, knock, answer, next, view, keepFive };
}

it("a roll of five opens for one; four in change, the unbroken roll back, no second wager", () => {
  const b = play(2);
  const t = b.drag("roll.You.0");
  expect(b.events.filter(e => e.tick === t && e.kind === "move")).toMatchObject([{ seat: "You", move: "bet", stacks: 1, stacksSlidBack: 4 }]);
  expect(b.cash()).toEqual([18, 5]);
  b.step(540);
  b.answer(t, "B1.04", "B5.01");
  b.next();
  expect(b.inputs).toEqual(["push 1", "push 5"]);
  expect(b.events.some(e => ["stacks_returned", "roll_broken", "move_refused"].includes(e.kind))).toBe(false);
  expect(moneyOf(b.w.things, "You").find(t => t.id === "roll.You.0")).toMatchObject({ where: "table", heldBy: null, asleep: true });
  expect([...b.returns]).toEqual([["roll.You.0:" + (t + 1), "Sal:slide stacks back"]]);
  expect(b.cash()).toEqual([18, 7]);
  b.keepFive();
}, 60_000);

it("one short stays unpaid and silent; the next mouse stack pays exactly two", () => {
  const b = play(23);
  const check = b.knock();
  expect(b.events.filter(e => e.tick === check && e.kind === "move")).toMatchObject([{ move: "check", stacks: 0 }]);
  b.next();
  expect(b.view().toCallStacks).toBe(2);
  const before = b.cash(), prompt = b.w.game.stepNumber;
  const t = b.drag("stack.You.12");
  expect(b.events.filter(e => e.tick === t && e.kind === "move_refused")).toMatchObject([{ reason: "too_few" }]);
  b.step(90);
  expect(b.w.game.pending).toEqual({ actor: "You", what: "turn" });
  expect(b.w.game.stepNumber).toBe(prompt);
  expect(b.cash()).toEqual(before);
  expect(b.past()).toEqual([{ id: "stack.You.12", units: 1 }]);
  expect(b.view().player.stacksPastTheLine).toBe(1);
  const call = b.drag("stack.You.13", 0.04);
  expect(b.events.filter(e => e.tick === call && e.kind === "move")).toMatchObject([{ seat: "You", move: "call", stacks: 2, stacksSlidBack: 0 }]);
  b.step(540);
  b.answer(t);
  b.answer(call, "B1.07");
  b.next();
  expect(b.inputs).toEqual(["push 1", "knock", "push 1", "push 1"]);
  expect(b.returns.size).toBe(0);
  expect(b.cash()).toEqual([17, 12]);
  b.keepFive();
}, 60_000);
