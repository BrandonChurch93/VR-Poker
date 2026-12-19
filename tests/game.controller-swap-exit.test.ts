import { expect, it } from "vitest";
import { cardsOf, handOf } from "../src/scenes/table/cards";
import { swapExitControllers } from "./swap-exit-controllers";

// Post-step world ticks. player_left.tick is 3135; consumers already see it in world 3136.
it.each([false, true])("pending draw, physical watch exit=%s: clear on the event frame, never deal after exit", leave => {
  const four = ["card.22", "card.3", "card.6", "card.14"];
  const arrived = new Map<string, number>(), stale: number[] = [], swaps: number[] = [], paid: number[] = [];
  const presses: string[] = [], refunds: number[][] = [];
  let left = 0, checked = 0, pendingAtExit = false;
  const replay = swapExitControllers(leave, w => {
    const t = w.tick, cards = cardsOf(w.things), wait = w.things.waitingSwap;
    if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52) throw Error("deck at " + t);
    checked++;
    for (const p of w.hands.presses) presses.push(t + ":" + p);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error("refused at " + t);
      if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(t, e.count);
      if (e.kind === "money_spent") paid.push(t, e.dollars);
      if (e.kind === "player_left") {
        left = t;
        pendingAtExit = wait != null;
        refunds.push([t, e.givenBack ?? 0, e.dollars]);
      }
      if (e.kind === "night_ended") refunds.push([t, e.givenBack ?? 0, e.playerDollars]);
    }
    if (t === 2372) expect(handOf(w.things, "You").map(c => c.heldBy)).toEqual(Array(5).fill("right"));
    if (t < 2914) return;
    const ids = handOf(w.things, "You").map(c => c.id);
    if (t === 2914 || t === 3135) {
      expect(wait).toMatchObject({ seat: "You", hand: 1, since: 2913, dealt: null });
      expect(ids).toEqual(four);
    }
    if (left && wait) stale.push(t);
    for (const id of ids) if (!four.includes(id) && !arrived.has(id)) arrived.set(id, t);
    if (t === 3887) expect(wait ?? null).toBeNull();
  });
  expect(checked).toBe(3887);
  expect(replay.skipped).toEqual([]);
  expect(replay.prefix).toBe("c946ce91b35202b650be06dd745284b4cb155fbfd50746dc90aa932c349fdf0e");
  expect(swaps).toEqual([2913, 1]);
  expect(paid).toEqual([2802, 10]);
  expect(replay.held).toBe(0);
  expect(replay.bought).toEqual(leave ? [] : ["beer"]);
  expect([...arrived]).toEqual(leave ? [] : [["card.33", 3137]]);
  expect(refunds).toEqual(leave ? [[3136, 10, 190], [3861, 10, 190]] : []);
  expect(presses).toEqual(leave ? ["2801:shop.buy:beer", "2998:watch.help", "3136:watch.leave"] : ["2801:shop.buy:beer"]);
  if (leave) {
    expect(replay.hash).toBe("a029257d03d6843b69f5f3a81b19fe1cc7e5389788bbd4bb823fc6f8b38c9f50");
    expect(left).toBe(3136);
    expect({ pendingAtExit, stale }).toEqual({ pendingAtExit: false, stale: [] });
  }
}, 90_000);
