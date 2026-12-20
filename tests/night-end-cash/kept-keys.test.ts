import { expect, it } from "vitest";
import { nightKeeper } from "../../src/capture/remember";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { STORAGE_KEY, type Store } from "../../src/core/storage";
import type { GameEvent } from "../../src/game/events";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf } from "../../src/scenes/table/money";

function page() {
  const data = new Map<string, string>();
  let writes = 0;
  const store: Store = {
    getItem: key => data.get(key) ?? null,
    setItem(key, value) { writes++; data.set(key, value); },
  };
  return {
    keeper: nightKeeper("live", () => store),
    writes: () => writes,
    saved: () => JSON.parse(data.get(STORAGE_KEY)!),
    reload: () => nightKeeper("live", () => store).start(),
  };
}

// kit/11 §5: the balance at the end, not at the offer. Same live mouse
// sequence as shop.lastten.hands, but follow the refund through both saves.
it("greets a player who kept the keys with a refunded last stack as a returning player with money", () => {
  const early = page(), normal = page();
  const options = { mode: "live", seed: 1, byHands: true } as const;
  const night = startNight({ ...options, memory: normal.keeper.start() });
  const w = night.engine.world;
  const mouse = mouseHands(config, tablePort);
  const items = ["boombox", "camera", "extinguisher", "clippers", "tonic"];
  night.setSource({
    name: "mouse",
    at(tick, world) {
      const input = mouse.at(tick, world);
      const item = w.tick === 1598 ? "lighter" : items[w.tick - 200];
      if (item) input.presses.push("shop.buy:" + item);
      return input;
    },
  });
  const events: GameEvent[] = [];
  let settled = -1, heldAtDebit: string | null = null;
  const step = (count: number) => {
    for (let i = 0; i < count && !w.game.over; i++) {
      night.engine.step(1);
      for (const e of w.game.happenings) {
        events.push(e);
        if (e.kind === "money_spent" && e.what === "lighter")
          heldAtDebit = moneyOf(w.things, "You")[0]?.heldBy ?? null;
      }
      if (settled < 0 && w.game.view?.nightOver) {
        settled = w.tick;
        expect(w.game.view.seats.You.dollars).toBe(10);
        expect(normal.keeper.keep(w)).toBe(false);
        expect(early.keeper.keep(w, "pagehide")).toBe(true);
        expect.soft(w.talk.memory.lastNightBust, "at nightOver").toBe(false);
      }
    }
  };
  // A queued lighter press is not a debit: wait for the first five deliveries.
  while (!w.game.over && w.tick < 14_000 && !(w.shop.bought.length === 5 && !w.shop.held.length && !w.shop.serve &&
    moneyOf(w.things, "You").length === 1)) step(1);
  const mine = moneyOf(w.things, "You");
  expect(mine.map(t => t.kind)).toEqual(["stack"]);
  expect(w.game.view!.seats.You.dollars).toBe(10);
  const [x, y] = mouse.screenOf(mine[0].p)!;
  mouse.push(w.tick, { type: "move", x, y });
  step(20);
  mouse.push(w.tick, { type: "down" });
  step(90);
  mouse.push(w.tick, { type: "key", code: "Tab", down: true });
  step(3);
  mouse.push(w.tick, { type: "key", code: "Tab", down: false });
  mouse.push(w.tick, { type: "up" });
  step(3200);
  expect(heldAtDebit).not.toBeNull();
  expect(mine[0].heldBy).toBe(heldAtDebit);
  expect(w.shop.bought.some(b => b.item === "lighter")).toBe(false);
  expect(events.filter(e => e.kind === "player_left")).toEqual([]);
  expect(events.filter(e => e.kind === "night_ended")).toMatchObject([
    { reason: "kept_keys", givenBack: 10, playerDollars: 10 },
  ]);
  expect(w.game.over).toBe(true);
  expect(settled).toBeGreaterThan(0);
  expect(w.tick).toBeGreaterThan(settled);
  expect(normal.keeper.keep(w)).toBe(true);
  expect.soft(w.talk.memory.lastNightBust, "at game.over").toBe(false);

  for (const [route, p] of [["pagehide", early], ["normal", normal]] as const) {
    expect(p.keeper.keep(w)).toBe(false);
    expect(p.writes()).toBe(1);
    const memory = p.reload();
    const next = startNight({ ...options, memory });
    const fresh = next.engine.world;
    const started: GameEvent[] = [];
    const greetings: string[] = [];
    while (fresh.tick < 6000 && fresh.game.pending?.actor !== "You") {
      next.engine.step(1);
      started.push(...fresh.game.happenings.filter(e => e.kind === "night_started"));
      for (const line of fresh.talk.started) {
        if (/^(E3\.|B12\.22$)/.test(line.lineId)) greetings.push(line.momentId + "/" + line.lineId);
      }
    }
    console.log({ route, settled, over: w.tick, writes: p.writes(), balance: w.game.view!.seats.You.dollars,
      savedBust: p.saved().lastNightBust, loadedBust: memory.lastNightBust, started, greetings });
    expect(fresh.game.pending).toMatchObject({ actor: "You", what: "ante" });
    expect.soft(p.saved(), route).toMatchObject({ nightsPlayed: 1, lastNightBust: false });
    expect.soft(memory.lastNightBust, route).toBe(false);
    expect.soft(started, route).toMatchObject([{ nightNumber: 2, lastNightBust: false }]);
    expect.soft(greetings.length, route).toBeGreaterThan(0);
    expect.soft(greetings.every(g => g.startsWith("E3.m01/")), route).toBe(true);
  }
});
