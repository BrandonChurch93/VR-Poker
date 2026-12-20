import { expect, it } from "vitest";
import { nightKeeper } from "../../src/capture/remember";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { STORAGE_KEY, type Store } from "../../src/core/storage";
import type { GameEvent } from "../../src/game/events";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf } from "../../src/scenes/table/money";

// Same shop and seed for each night. The only differences are whether the
// player grips the stack before payment and whether he stakes his keys.
it.each([
  { result: "lost_keys_hand", grip: true },
  { result: "lost_keys_hand", grip: false },
  { result: "kept_keys", grip: false },
])("$result with pre-debit grip $grip: save the settled cash result and greet him accordingly", ({ result, grip }) => {
  const bag = new Map<string, string>();
  let writes = 0;
  const store: Store = {
    getItem: key => bag.get(key) ?? null,
    setItem(key, value) { writes++; bag.set(key, value); },
  };
  const keeper = nightKeeper("live", () => store);
  const options = { mode: "live", seed: 1, byHands: true } as const;
  const night = startNight({ ...options, memory: keeper.start() });
  const w = night.engine.world;
  const mouse = mouseHands(config, tablePort);
  const keys = pokerKeys();
  const items = ["boombox", "camera", "extinguisher", "clippers", "tonic"];
  const pressed: string[] = [];
  night.setSource({
    name: "mouse",
    at(tick, world) {
      const input = mouse.at(tick, world);
      const item = tick === 1598 ? "lighter" : items[tick - 200];
      if (item) input.presses.push("shop.buy:" + item);
      const pending = world.game.pending;
      if (result === "lost_keys_hand" && pending?.actor === "You") {
        const action = pending.what === "stake_keys" ? "y" : pending.what === "draw" ? "d" : pending.what === "show" ? "s" : null;
        const press = action && keys.press(world, action);
        if (press && action && !pressed.includes(action)) {
          input.presses.push(press);
          pressed.push(action);
        }
      }
      return input;
    },
  });
  const events: GameEvent[] = [];
  let settled = -1, lastHeld = -1, heldWhenLost = false;
  let handAtDebit: string | null = null;
  const step = (count: number) => {
    for (let i = 0; i < count && !w.game.over; i++) {
      night.engine.step(1);
      if (w.shop.held.some(order => order.item === "lighter")) lastHeld = w.tick;
      for (const e of w.game.happenings) {
        events.push(e);
        if (e.kind === "keys_lost") heldWhenLost = lastHeld === w.tick;
        if (e.kind === "money_spent" && e.what === "lighter")
          handAtDebit = moneyOf(w.things, "You")[0]?.heldBy ?? null;
      }
      if (settled < 0 && w.game.view?.nightOver) {
        settled = w.tick;
        expect(w.game.view.seats.You.dollars).toBe(grip ? 10 : 0);
        expect.soft(w.talk.memory.lastNightBust).toBe(!grip);
      }
    }
  };
  while (w.tick < 14_000 && !w.game.over && !(w.shop.bought.length === 5 && !w.shop.held.length &&
    !w.shop.serve && moneyOf(w.things, "You").length === 1)) step(1);
  const mine = moneyOf(w.things, "You");
  expect(mine.map(t => t.kind)).toEqual(["stack"]);
  expect(w.game.view!.seats.You.dollars).toBe(10);
  if (grip) {
    const [x, y] = mouse.screenOf(mine[0].p)!;
    mouse.push(w.tick, { type: "move", x, y });
    step(20);
    mouse.push(w.tick, { type: "down" });
    step(90);
    mouse.push(w.tick, { type: "key", code: "Tab", down: true });
    step(3);
    mouse.push(w.tick, { type: "key", code: "Tab", down: false });
    mouse.push(w.tick, { type: "up" });
  }
  step(14_000 - w.tick);
  const rows = (kind: GameEvent["kind"]) => events.filter(e => e.kind === kind);
  const lost = result === "lost_keys_hand";
  console.log({ result, grip, pressed, handAtDebit, lastHeld, settled, tick: w.tick, pending: w.game.pending,
    ended: rows("night_ended"), lost: rows("keys_lost"), givenBack: night.set.shop.engine().givenBack });
  expect(w.game.over).toBe(true);
  expect(pressed).toEqual(lost ? ["y", "d", "s"] : []);
  expect(rows("move_refused")).toEqual([]);
  expect(rows("player_left")).toEqual([]);
  expect(rows("keys_staked")).toHaveLength(lost ? 1 : 0);
  expect(rows("keys_lost")).toHaveLength(lost ? 1 : 0);
  expect(heldWhenLost).toBe(grip && lost);
  expect(rows("keys_kept")).toHaveLength(lost ? 0 : 1);
  expect(rows("money_spent").at(-1)).toMatchObject({ what: "lighter", dollars: 10 });
  expect(handAtDebit !== null).toBe(grip);
  expect(w.shop.bought.some(b => b.item === "lighter")).toBe(!grip);
  expect(night.set.shop.engine().givenBack).toMatchObject(grip ? [{ item: "lighter", dollars: 10 }] : []);
  if (grip) {
    expect(lastHeld).toBe(settled - 1);
    expect(mine[0].heldBy).toBe(handAtDebit);
  }
  expect(rows("night_ended")).toMatchObject([{ reason: result, playerDollars: grip ? 10 : 0, ...(grip ? { givenBack: 10 } : {}) }]);
  expect(w.game.view!.seats.You.dollars).toBe(grip ? 10 : 0);
  expect(w.talk.memory.lastNightBust).toBe(!grip);
  // Only the settled world is persisted. The event-only talk engine need
  // not know the last balance, so report its flag without pinning it.
  console.log({ rawTalkBust: night.set.talk.talk()!.memory().lastNightBust,
    terminalBust: w.talk.memory.lastNightBust, dollars: w.game.view!.seats.You.dollars });
  expect(keeper.keep(w)).toBe(true);
  expect(keeper.keep(w)).toBe(false);
  expect(writes).toBe(1);
  expect(JSON.parse(bag.get(STORAGE_KEY)!)).toMatchObject({ nightsPlayed: 1, lastNightBust: !grip });
  const memory = nightKeeper("live", () => store).start();
  expect(memory.lastNightBust).toBe(!grip);
  const next = startNight({ ...options, memory });
  const fresh = next.engine.world;
  const started: GameEvent[] = [], greeting: string[] = [];
  while (fresh.tick < 6000 && fresh.game.pending?.actor !== "You") {
    next.engine.step(1);
    started.push(...fresh.game.happenings.filter(e => e.kind === "night_started"));
    for (const line of fresh.talk.started)
      if (/^(E3\.|B12\.22$)/.test(line.lineId)) greeting.push(line.momentId + "/" + line.lineId);
  }
  console.log({ result, grip, writes, bust: memory.lastNightBust, greeting });
  expect(fresh.game.pending).toMatchObject({ actor: "You", what: "ante" });
  expect(started).toMatchObject([{ nightNumber: 2, lastNightBust: !grip }]);
  if (grip) {
    expect(greeting.length).toBeGreaterThan(0);
    expect(greeting.every(g => g.startsWith("E3.m01/"))).toBe(true);
  } else expect(greeting).toEqual(["B12.m06/B12.22"]);
});
