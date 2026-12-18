// B9310: cash kept by a man is a gift, not poker. Only the real mouse source supplies inputs.
import { beforeAll, describe, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands, STROKE } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const men = ["Sal", "Vince", "Donnie"] as const;
const seats = ["You", ...men] as const;
const units = (ts: Thing[]) => ts.reduce((n, t) => n + stacksWorth(t), 0);
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;

function atAnte(kind: "stack" | "roll", shiftAtPickup = false) {
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n;
  const w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const ahead: Vec3 = [aim[0] - from[0], aim[1] - from[1], aim[2] - from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  n.setSource(mouse);
  for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) engine.step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  engine.step(120);
  const game = () => [...seats.map((s) => w.game.view!.seats[s].stacks), w.game.view!.potStacks];
  const table = () => [...seats.map((s) => units(moneyOf(w.things, s))), units(potOf(w.things))];
  const was = game();
  expect(table()).toEqual(was);
  const rolls = w.game.view!.player.rolls;
  const money = moneyOf(w.things, "You").filter((t) => t.kind === kind).sort((a, b) => b.p[1] - a.p[1])[0]!;
  const events: GameEvent[] = [];
  const hits: string[] = [];
  const lines: string[] = [];
  const heard = () => n.set.shop.dispatchedEvents().map((d) => d.event).filter((e) => e.startsWith("hands.cash."));
  const key = (code: string, shift = false, focused = false) => {
    for (const down of [true, false]) mouse.push(w.tick, { type: "key", code, down, shift, focused });
  };
  let x = 0, y = -0.2;
  const side = () => w.hands.left.holds === money.id ? "left" : w.hands.right.holds === money.id ? "right" : null;
  const read = { step: 0, reach: 0, releaseReach: 0, speed: 0, released: 0, totalWrong: false };
  const step = (ticks: number) => {
    for (let k = 0; k < ticks; k++) {
      const hand = side();
      const prev = hand ? [...w.hands[hand].wrist.p] as Vec3 : null;
      engine.step(1);
      if (hand && prev) {
        const p = w.hands[hand].wrist.p;
        read.step = Math.max(read.step, dist(prev, p));
        read.reach = Math.max(read.reach, dist(shoulderOf(hand, config), p));
        if (!side()) {
          read.released++;
          read.releaseReach = dist(shoulderOf(hand, config), p);
          read.speed = Math.hypot(...money.v);
        }
      }
      if (sum(table()) !== sum(was) || sum(game()) !== sum(was)) read.totalWrong = true;
      events.push(...w.game.happenings);
      for (const line of w.talk.started) if (line.lineId.startsWith("C10.")) lines.push(line.lineId);
      for (const row of w.things.happened) if (row.id === money.id && row.what === "hit") hits.push(String(row.on));
    }
  };
  const point = (p: Vec3, ticks = 28) => {
    const screen = mouse.screenOf(p);
    expect(screen && screen.every((v) => Math.abs(v) <= 1), `on screen: ${screen}`).toBe(true);
    const [x0, y0] = [x, y];
    for (let i = 1; i <= ticks; i++) {
      x = x0 + (screen![0] - x0) * i / ticks;
      y = y0 + (screen![1] - y0) * i / ticks;
      mouse.push(w.tick, { type: "move", x, y });
      step(1);
    }
    step(18);
  };
  point(money.p);
  mouse.push(w.tick, { type: "down", shift: shiftAtPickup });
  step(90);
  expect(side(), `pick up ${money.id}; have ${w.hands.left.holds}/${w.hands.right.holds}`).not.toBeNull();
  // The original pickup reaches to the player's pile. Measure the carry and toss separately.
  read.reach = 0;
  const face = (man: typeof men[number]) => point(w.men[man].headDrawn!.p);
  const up = () => mouse.push(w.tick, { type: "up" });
  const down = () => mouse.push(w.tick, { type: "down" });
  const lean = (down: boolean) => mouse.push(w.tick, { type: "key", code: "KeyE", down });
  const heldStack = () => w.hands[mouse.active()].holds;
  const cancel = () => mouse.push(w.tick, { type: "cancel" });
  return { w, money, game, table, was, rolls, key, point, face, step, down, up, lean, cancel, side, heldStack, read, hits, events, heard, lines };
}

describe("the mouse must drag cash to bet it", () => {
  for (const kind of ["roll", "stack"] as const) it(`a stationary ${kind} stays on the player's side through a lean, then can pay one ante`, () => {
    const t = atAnte(kind);
    const { feltY, lineRadius } = tablePort.layout(t.w);
    // Start on bare felt, not on the tall home pile. Reach there by hand,
    // without making up a position or moving the money in the world.
    t.point([0.115, feltY, 0.19]);
    t.up();
    t.step(180);
    expect(t.money).toMatchObject({ owner: "You", where: "table", asleep: true });
    const place = [...t.money.p] as Vec3;
    const radial = () => Math.hypot(t.money.p[0], t.money.p[2]);
    expect(radial()).toBeGreaterThan(lineRadius);
    expect(radial()).toBeLessThan(0.29);
    expect(t.game()).toEqual(t.was);
    const head = [...t.w.hands.head.p] as Vec3;
    t.point(place);
    t.lean(true);
    t.step(90);
    expect(dist(head, t.w.hands.head.p)).toBeGreaterThan(0.05);
    t.point(place);
    t.down();
    t.step(90);
    expect(t.side()).not.toBeNull();
    // No move event after down. Looking through a roll to the felt is
    // not an instruction to slide it toward the pot.
    const drift = () => Math.hypot(t.money.p[0] - place[0], t.money.p[2] - place[2]);
    expect.soft(drift(), `carrying at ${t.money.p} from ${place}`).toBeLessThan(0.012);
    t.up();
    t.step(150);
    t.lean(false);
    t.step(120);
    expect(t.money).toMatchObject({ owner: "You", where: "table", asleep: true });
    expect(radial()).toBeGreaterThan(lineRadius);
    expect(drift(), `laid at ${t.money.p} from ${place}`).toBeLessThan(0.012);
    expect(t.events.filter(e => ["money_spent", "ante_paid", "move", "roll_broken"].includes(e.kind))).toEqual([]);
    expect(t.game()).toEqual(t.was);
    expect(t.table()).toEqual(t.was);
    t.point(t.money.p);
    t.down();
    t.step(90);
    expect(t.side()).not.toBeNull();
    t.point([-0.04, feltY, 0.09]);
    t.up();
    t.step(360);
    expect(t.events.filter(e => e.kind === "ante_paid")).toHaveLength(1);
    expect(t.events.filter(e => e.kind === "money_spent" || e.kind === "move_refused")).toEqual([]);
    expect(t.game()[0]).toBe(t.was[0] - 1);
    expect(t.game()[4]).toBe(t.was[4] + 1);
    expect(t.table()).toEqual(t.game());
    expect(t.read.totalWrong).toBe(false);
  }, 90_000);
});

describe("the player gives only the cash carried and only with Shift+T on a man", () => {
  for (const kind of ["stack", "roll"] as const) it(`Shift+click picks up just the ${kind}, not a gift or a bet`, () => {
    const t = atAnte(kind, true);
    expect(t.w.things.list.filter(x => x.heldBy !== null).map(x => x.id)).toEqual([t.money.id]);
    t.face("Vince");
    t.cancel();
    t.step(90);
    expect(t.side()).not.toBeNull();
    expect(t.events.filter(e => e.kind === "money_spent" || e.kind === "ante_paid")).toEqual([]);
    expect(t.heard()).toEqual([]);
    expect(t.game()).toEqual(t.was);
    expect(t.read.totalWrong).toBe(false);
    expect(t.money.data.quarterWith).toBeUndefined();
    expect(t.money.data.quarterThrow).toBeUndefined();
  }, 90_000);

  for (const kind of ["stack", "roll"] as const) for (const man of men) {
    it(`${kind} to ${man}: one real flight, hit, reaction and exact transfer, no ante`, () => {
      const t = atAnte(kind);
      t.face(man);
      expect(t.side()).not.toBeNull();
      t.key("KeyT", true);
      t.step(1);
      t.key("KeyT", true);
      t.up();
      t.step(420);
      const paid = t.events.filter((e) => e.kind === "money_spent");
      const value = stacksWorth(t.money);
      const want = [...t.was];
      want[0] -= value;
      want[seats.indexOf(man)] += value;
      console.log(kind, man, t.read, t.hits, t.heard(), t.lines, t.was, t.game(), t.table());
      expect(t.hits).toEqual([man]);
      expect(t.heard()).toEqual([`hands.cash.${man.toLowerCase()}`]);
      // The script has no cash line for Donnie. In particular he must not borrow Vince's.
      expect(t.lines.filter(id => id === "C10.01" || id === "C10.05")).toEqual(man === "Sal" ? ["C10.01"] : man === "Vince" ? ["C10.05"] : []);
      expect(paid).toMatchObject([{ to: man, stacks: value, dollars: value * config.game.stackValue, what: `hands.cash:${t.money.id}` }]);
      expect(t.events.filter((e) => ["roll_broken", "move_refused", "move", "ante_paid"].includes(e.kind))).toEqual([]);
      expect(t.w.game.pending).toEqual({ actor: "You", what: "ante" });
      expect(t.w.game.view!.player.rolls).toBe(t.rolls - Number(kind === "roll"));
      expect(t.game()).toEqual(want);
      expect(t.table()).toEqual(want);
      expect(t.money).toMatchObject({ owner: man, where: "table", asleep: true, data: { spot: "pile" } });
      expect(t.read.totalWrong).toBe(false);
      expect(t.read.released).toBe(1);
      expect(t.read.speed).toBeGreaterThan(1);
      expect(t.read.speed).toBeLessThanOrEqual(STROKE.mostSpeed + 0.05);
      expect(t.read.releaseReach).toBeLessThanOrEqual(arm + 0.002);
      expect(t.read.reach).toBeLessThanOrEqual(arm + 0.002);
      expect(t.read.step).toBeLessThanOrEqual(0.055);
    }, 90_000);
  }
  it("off target, plain T, page focus, and lost pointer never spend a roll", () => {
    const t = atAnte("roll");
    t.key("KeyT", true);
    t.step(60);
    t.face("Vince");
    t.key("KeyT");
    t.step(45);
    t.key("KeyT", true, true);
    t.step(45);
    t.cancel();
    t.key("KeyT", true);
    t.up();
    t.step(210);
    expect(t.side()).not.toBeNull();
    expect(t.read.released).toBe(0);
    expect(t.hits).toEqual([]);
    expect(t.heard()).toEqual([]);
    expect(t.game()).toEqual(t.was);
    expect(t.table()).toEqual(t.was);
  }, 90_000);
  it("the hand left holding a roll through Tab cannot give it away until a new press", () => {
    const t = atAnte("roll");
    t.face("Vince");
    const carrying = t.side();
    t.key("Tab");
    t.step(2);
    t.key("KeyT", true);
    t.step(45);
    t.key("Tab");
    t.step(2);
    t.key("KeyT", true);
    t.step(45);
    expect(t.side()).toBe(carrying);
    t.up();
    t.step(210);
    expect(t.side()).not.toBeNull();
    expect(t.read.released).toBe(0);
    expect(t.hits).toEqual([]);
    expect(t.heard()).toEqual([]);
    expect(t.game()).toEqual(t.was);
    expect(t.table()).toEqual(t.was);
  }, 90_000);
  for (const give of [false, true]) it(`a fresh press after aiming, focus, Tab and release gives exactly one ${give ? "gift" : "ante"}`, () => {
    const t = atAnte("stack");
    const carrying = t.side();
    t.face("Vince");
    t.key("KeyT", true, true);
    t.step(10);
    t.key("Tab");
    t.step(2);
    t.key("KeyT", true);
    t.up();
    t.step(60);
    t.key("Tab");
    t.step(2);
    t.key("KeyT", true);
    t.step(60);
    expect(t.side()).toBe(carrying);
    expect(t.read.released).toBe(0);
    expect(t.game()).toEqual(t.was);
    expect(t.table()).toEqual(t.was);
    t.down();
    t.step(30);
    t.point([-0.04, tablePort.layout(t.w).feltY, 0.09]);
    if (give) {
      t.face("Vince");
      t.key("KeyT", true);
      t.step(1);
    }
    t.up();
    t.step(give ? 420 : 210);
    expect(t.read.totalWrong).toBe(false);
    expect(t.read.released).toBe(1);
    expect(t.events.filter(e => e.kind === "move_refused")).toEqual([]);
    expect(t.events.filter(e => e.kind === "ante_paid")).toHaveLength(give ? 0 : 1);
    expect(t.events.filter(e => e.kind === "money_spent")).toHaveLength(give ? 1 : 0);
    expect(t.hits).toEqual(give ? ["Vince"] : []);
    expect(t.heard()).toEqual(give ? ["hands.cash.vince"] : []);
    const want = [...t.was];
    want[0]--;
    want[give ? seats.indexOf("Vince") : 4]++;
    expect(t.game()).toEqual(want);
    expect(t.table()).toEqual(want);
  }, 90_000);
  it("a stack aimed at Vince, then latched and picked up again, can still make the first betting move", () => {
    const t = atAnte("stack");
    const felt = tablePort.layout(t.w).feltY;
    t.point([-0.04, felt, 0.09]);
    t.up();
    for (let i = 0; i < 4000 && !(t.w.game.pending?.actor === "You" && t.w.game.pending.what === "turn"); i++) t.step(1);
    expect(t.w.game.pending?.what).toBe("turn");
    const view = t.w.game.view!;
    const stack = moneyOf(t.w.things, "You").filter(x => x.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0];
    t.point(stack.p);
    t.down();
    t.step(90);
    expect(t.heldStack()).toBe(stack.id);
    t.face("Vince");
    t.key("KeyT", true, true);
    t.key("Tab");
    t.step(2);
    t.up();
    t.step(20);
    t.key("Tab");
    t.step(2);
    t.key("KeyT", true);
    t.step(30);
    expect(t.heldStack()).toBe(stack.id);
    t.down();
    t.step(30);
    t.point([0.05, felt, 0.09]);
    t.up();
    t.step(210);
    expect(t.events.filter(e => e.kind === "move" && e.seat === "You")).toMatchObject([
      { move: view.toCallStacks ? "call" : "bet", stacks: 1, round: "before_draw" },
    ]);
    expect(t.events.filter(e => e.kind === "move_refused" || e.kind === "money_spent")).toEqual([]);
    expect(t.heard()).toEqual([]);
    expect(t.table()).toEqual(t.game());
  }, 90_000);
  it("an ordinary stack dragged across the line is still one ante, not a gift", () => {
    const t = atAnte("stack");
    t.point([-0.04, tablePort.layout(t.w).feltY, 0.09]);
    t.up();
    t.step(210);
    expect(t.events.filter(e => e.kind === "ante_paid")).toHaveLength(1);
    expect(t.events.filter(e => e.kind === "money_spent" || e.kind === "move_refused")).toEqual([]);
    expect(t.read.released).toBe(1);
    expect(t.read.totalWrong).toBe(false);
    expect(t.hits).toEqual([]);
    expect(t.heard()).toEqual([]);
    expect(t.lines).toEqual([]);
    expect(t.game()[0]).toBe(t.was[0] - 1);
    expect(t.game()[4]).toBe(t.was[4] + 1);
    expect(t.table()).toEqual(t.game());
  }, 90_000);
});
