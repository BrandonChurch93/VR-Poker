// A refused short offer belongs to this prompt, not to the next piece
// crossing the line. No named push or replay input is a withdrawal.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Thing, type Vec3 } from "../src/core/world";
import { gameSystem } from "../src/game/system";
import { movesSystem } from "../src/hands/moves";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf, moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { makeThing } from "../src/scenes/table/things";

// A larger ante on this bench only, to exercise multiple outstanding units
// and mixed inputs. Real reader, game and table port. No physics here.
const partial = () => {
  const game = gameSystem({ numbers: n => ({ ...n, anteStacks: 4 }) });
  const engine = createEngine({ seed: 5, mode: "live", autoplay: false, systems: [movesSystem(tablePort), game] });
  const w = engine.world;
  for (let i = 0; i < 5000 && w.game.pending?.actor !== "You"; i++) engine.step(1);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
  const piece = (kind = "stack") => makeThing(w.things, kind, [-.25, .743, -.12], { owner: "You", data: { spot: "pile" } });
  const short = () => w.game.view!.player.stacksPastTheLine;
  const settle = () => engine.step(Math.ceil(config.game.commitSeconds * config.clock.tickHz) + 4);
  const named = (stacks: number) => {
    const pressed = w.tick;
    engine.setSource({ name: "keys", at: tick => {
      const i = stillInputs(tick, config);
      if (tick === pressed) i.presses.push("move:" + JSON.stringify({ do: "push_stacks", stacks }));
      return i;
    } });
    engine.step(1);
  };
  return { w, engine, piece, short, settle, named, game };
};

it("withdraws only settled physical units, never the named share or an in-flight piece", () => {
  const { w, engine, piece, short, settle, named, game } = partial();
  const a = piece();
  const b = piece();
  settle();
  expect(short()).toBe(2);
  named(1);
  expect(short()).toBe(3);
  const step = w.game.stepNumber;
  const before = w.game.view!;
  a.heldBy = "left";
  settle();
  expect(short()).toBe(3);
  a.heldBy = null;
  a.data.path = true;
  a.data.mvKind = "take_back";
  a.p[2] = .31;
  settle();
  expect(short()).toBe(3);
  a.data.path = false;
  engine.step(1);
  expect(short()).toBe(2);
  expect(game.night()!.game.view().player.stacksPastTheLine).toBe(2);
  expect(w.game.stepNumber).toBe(step);
  expect(w.game.happenings).toEqual([]);
  expect(w.game.view!.seats.You.dollars).toBe(before.seats.You.dollars);
  expect(w.game.view!.potDollars).toBe(before.potDollars);
  b.p[2] = .31;
  settle();
  expect(short()).toBe(1);
  named(1);
  expect(short()).toBe(2);
  named(2);
  expect(short()).toBe(0);
  expect(w.game.happenings.some(e => e.kind === "ante_paid" && e.seat === "You" && e.stacks === 4)).toBe(true);
});

it("does not remove a named-only contribution, or count a rearrangement as new money", () => {
  const { piece, short, settle, named } = partial();
  named(1);
  settle();
  expect(short()).toBe(1);
  const t = piece();
  settle();
  expect(short()).toBe(2);
  t.heldBy = "left";
  settle();
  t.p = [0, .743, .075];
  t.heldBy = null;
  settle();
  expect(short()).toBe(2);
  t.p[2] = .31;
  settle();
  expect(short()).toBe(1);
});

it("counts repeated withdrawals once, never a quick re-grip during motion or an equal swap", () => {
  const { w, engine, piece, short, settle } = partial();
  const a = piece();
  const b = piece();
  b.p[2] = .31;
  settle();
  for (let i = 0; i < 4; i++) {
    expect(short()).toBe(1);
    a.where = "air";
    a.p[2] = .31;
    engine.step(1);
    a.heldBy = "right";
    settle();
    expect(short()).toBe(1);
    a.where = "table";
    a.heldBy = null;
    b.p[2] = -.12;
    settle();
    expect(short()).toBe(1);
    b.p[2] = .31;
    engine.step(1);
    expect(short()).toBe(0);
    expect(w.game.happenings).toEqual([]);
    a.p[2] = -.12;
    settle();
  }
  expect(short()).toBe(1);
});

it("does not fund a named partial from a busy offer, but accepts equal replacements and full named pushes", () => {
  for (const replacement of [false, true]) {
    const { w, piece, short, settle, named } = partial();
    const a = piece();
    piece();
    settle();
    expect(short()).toBe(2);
    a.heldBy = "left";
    if (replacement) piece();
    const step = w.game.stepNumber;
    named(2);
    if (!replacement) {
      expect(w.game.stepNumber).toBe(step);
      expect(short()).toBe(2);
      expect(w.game.happenings).toMatchObject([{ kind: "move_refused", tried: "push_stacks" }]);
      expect(w.game.view!.seats.You.dollars).toBe(config.game.startMoney);
      named(4);
    }
    expect(w.game.happenings).toMatchObject(expect.arrayContaining([expect.objectContaining({ kind: "ante_paid", seat: "You", stacks: 4 })]));
    expect(short()).toBe(0);
  }
});

it("does not carry a deficit over a complete withdrawal, even between reader updates", () => {
  const { game, piece, settle, w } = partial();
  const t = piece();
  settle();
  t.heldBy = "right";
  settle();
  const g = game.night()!.game;
  expect(g.view().player.stacksPastTheLine).toBe(1);
  expect(g.withdrawShortOffer(1)).toBe(true);
  expect(g.player({ do: "push_stacks", stacks: 1 })).toBe(false);
  expect(g.view().player.stacksPastTheLine).toBe(1);
  expect(g.view().seats.You.dollars).toBe(w.game.view!.seats.You.dollars);
  expect(g.player({ do: "push_stacks", stacks: 3 })).toBe(true);
  expect(g.view().player.stacksPastTheLine).toBe(0);
});

it("clears a withdrawn short before a named partial and before a roll pays the full amount", () => {
  const { w, piece, short, settle, named } = partial();
  const t = piece();
  settle();
  expect(short()).toBe(1);
  t.p[2] = .31;
  named(1);
  expect(short()).toBe(1);
  piece("roll");
  settle();
  expect(short()).toBe(0);
  expect(w.game.view!.seats.You.dollars).toBe(config.game.startMoney - 4 * config.game.stackValue);
});

// Seed 5: ante, two calls and stand pat; two due after the draw. Before,
// retrieving .10 and putting only .10 back paid .10 AND an unrelated .11.
it("a real mouse retrieves and re-offers the same stack; only two actual stacks pay", () => {
  const { systems } = makeSystems({ playerByHands: true });
  const e = createEngine({ seed: 5, mode: "live", autoplay: false, systems });
  const w = e.world;
  const m = mouseHands(config, tablePort);
  e.setSource(m);
  const tape: [number, MouseEvent][] = [];
  const send = (event: MouseEvent) => {
    tape.push([w.tick, event]);
    m.push(w.tick, event);
  };
  const trace: string[] = [];
  const row = (world: typeof w) => {
    const v = world.game.view!;
    return JSON.stringify([world.game.stepNumber, world.hands.more.reader.toldStacks, v.player.stacksPastTheLine,
      v.seats.You.dollars, v.potDollars, world.hands.moves, world.game.happenings]);
  };
  const pushes: number[] = [];
  const replies: string[] = [];
  const step = (ticks: number, until = () => false) => {
    for (let i = 0; i < ticks; i++) {
      e.step(1);
      trace.push(row(w));
      for (const move of w.hands.moves) if (move.do === "push_stacks") pushes.push(move.stacks);
      for (const ev of w.game.happenings) {
        if (ev.kind === "move_refused") replies.push(ev.reason);
        if (ev.kind === "move" && ev.seat === "You") replies.push(ev.move);
      }
      if (until()) break;
    }
    expect(w.hands.autoplay).toBe(false);
  };
  const turn = () => {
    step(5000, () => w.game.pending?.actor === "You");
    expect(w.game.pending?.actor).toBe("You");
  };
  const move = (p: Vec3, n: number) => {
    const [x, y] = m.screenOf(p)!;
    send({ type: "move", x, y });
    step(n);
  };
  const own = () => moneyOf(w.things, "You");
  const top = () => own().filter(t => t.kind === "stack" && !isPastLineOf("You", [t.p[0], t.p[2]]))
    .sort((a, b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0];
  const carry = (t: Thing, x = -.065, z = .074, cancel = false) => {
    move(t.p, 16);
    send({ type: "down" });
    step(90, () => !!t.heldBy);
    expect(t.heldBy).toBeTruthy();
    step(12);
    move([x, config.seat.tableHeightM, z], 55);
    if (cancel) {
      send({ type: "cancel" });
      step(150);
      expect(t.heldBy).toBeTruthy();
      expect(w.game.view!.player.stacksPastTheLine).toBe(1);
      send({ type: "down" });
      step(40);
    }
    send({ type: "up" });
    step(42, () => !t.heldBy);
    step(258);
  };
  turn();
  step(30);
  for (let i = 0; i < 3; i++) {
    carry(top());
    turn();
    expect(w.hands.more.reader.toldStacks).toBe(0);
    expect(w.game.view!.player.stacksPastTheLine).toBe(0);
    expect(w.game.view!.seats.You.dollars).toBe(190 - 10 * i);
  }
  send({ type: "key", code: "Space", down: true });
  step(3);
  send({ type: "key", code: "Space", down: false });
  step(150);
  turn();
  expect(w.game.view!.toCallStacks).toBe(2);
  const a = top();
  const before = own();
  carry(a, -.25, -.12);
  expect(replies.at(-1)).toBe("too_few");
  expect(w.game.view!.player.stacksPastTheLine).toBe(1);
  carry(a, -.22, .34, true);
  expect(tablePort.pastTheLine(w).money).toEqual([]);
  expect(w.game.view!.player.stacksPastTheLine).toBe(0);
  carry(a);
  expect(replies.slice(-2)).toEqual(["too_few", "too_few"]);
  expect(w.game.view!.player.stacksPastTheLine).toBe(1);
  expect(own().map(t => t.id)).toEqual(before.map(t => t.id));
  expect(w.game.view!.seats.You.dollars).toBe(170);
  const b = top();
  carry(b, -.25, -.12);
  expect(replies.at(-1)).toBe("call");
  expect(pushes).toEqual([1, 1, 1, 1, 1, 1]);
  expect(w.game.view!.player.stacksPastTheLine).toBe(0);
  expect(before.filter(t => potOf(w.things).includes(t)).map(t => t.id).sort()).toEqual([a.id, b.id].sort());
  expect(w.game.view!.seats.You.dollars).toBe(150);
  expect(worthOf(own())).toBe(15);
  expect(worthOf(potOf(w.things))).toBe(14);
  const replay = mouseHands(config, tablePort);
  for (const [tick, event] of tape) replay.push(tick, event);
  const second = createEngine({ seed: 5, mode: "live", autoplay: false,
    systems: makeSystems({ playerByHands: true }).systems, source: replay });
  const again = trace.map(() => row(second.step(1)));
  expect(again).toEqual(trace);
  expect(potOf(second.world.things).map(t => t.id)).toEqual(potOf(w.things).map(t => t.id));
}, 60000);

// Seed 2, A A D. At an unopened $20 round A means one stack, not a full
// bet. Reaching for the earlier short and latching it used to make that
// key take TWO unrelated stacks while the offered stack stayed in hand.
it("a latched short will not fund A from the pile; laying it back restores the top-up", () => {
  const m = mouseHands(config, tablePort);
  let press = "";
  const e = createEngine({ seed: 2, mode: "live", systems: makeSystems({ playerByHands: true }).systems,
    source: { name: "mouse", at(tick, world) {
      const i = m.at(tick, world);
      if (press) i.presses.push("move:" + press);
      press = "";
      return i;
    } } });
  const w = e.world;
  const key = (k = "a") => {
    press = JSON.stringify(k === "d" ? { do: "knock" } : { do: "push_stacks", stacks: 1 });
    e.step(1);
  };
  const turn = () => {
    for (let i = 0; i < 8000 && w.game.pending?.actor !== "You"; i++) e.step(1);
    expect(w.game.pending?.actor).toBe("You");
    expect(w.hands.autoplay).toBe(false);
  };
  for (const k of "aad") { turn(); key(k); }
  turn();
  expect(w.game.view).toMatchObject({ toCallStacks: 0, betStacks: 2, seats: { You: { dollars: 180 } } });
  const own = () => moneyOf(w.things, "You");
  const before = own();
  const t = before.filter(t => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0];
  const aim = (p: Vec3, n: number) => {
    const [x, y] = m.screenOf(p)!;
    m.push(w.tick, { type: "move", x, y });
    e.step(n);
  };
  const take = () => {
    aim(t.p, 20);
    m.push(w.tick, { type: "down" });
    e.step(90);
    expect(t.heldBy).toBe("left");
  };
  const tab = () => {
    m.push(w.tick, { type: "key", code: "Tab", down: true });
    e.step(3);
    m.push(w.tick, { type: "key", code: "Tab", down: false });
  };
  const drop = () => {
    aim([-.25, config.seat.tableHeightM, -.12], 60);
    m.push(w.tick, { type: "up" });
    e.step(260);
  };
  take();
  drop();
  expect(w.game.view!.player.stacksPastTheLine).toBe(1);
  take();
  tab();
  m.push(w.tick, { type: "up" });
  e.step(35);
  expect(t.heldBy).toBe("left");
  expect(tablePort.pastTheLine(w).money).toEqual([]);
  const step = w.game.stepNumber;
  key();
  expect(w.game.happenings).toMatchObject([{ kind: "move_refused", tried: "push_stacks" }]);
  e.step(130);
  expect(w.game.stepNumber).toBe(step);
  expect(w.game.view!.player.stacksPastTheLine).toBe(1);
  expect(w.game.view!.seats.You.dollars).toBe(180);
  expect(own().map(t => t.id)).toEqual(before.map(t => t.id));
  tab();
  e.step(30);
  m.push(w.tick, { type: "down" });
  e.step(12);
  drop();
  expect(tablePort.pastTheLine(w).money.map(t => t.id)).toEqual([t.id]);
  key();
  expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "move", move: "bet", seat: "You", stacks: 2 }));
  e.step(120);
  expect(potOf(w.things)).toContain(t);
  expect(w.game.view!.seats.You.dollars).toBe(160);
  expect(worthOf(own())).toBe(16);
}, 60000);
