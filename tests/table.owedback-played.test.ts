// THE PLAYED NIGHT OF A COLLECTED PRICE THE GAME GIVES BACK (src/scenes/table/owedback.ts; the lead's B9266, B9271,
// B9280, Dec 16, 2026). NEEDS THE SHOP'S ORDER IN WHICH THE PRICE IS COLLECTED BEFORE THE THING IS REACHED FOR (the
// shop's builder's pay-first, scratch 007fcf5017c0 on lead/gameplay 638c02e656ca): with the thing handed over
// first there is no tick on which a price is both collected and still held, and the two leave rows have no night.
// What is read is said at the head of tests/table.owedback.test.ts. The hand: counted and printed, not asserted
// (the men's scene has no steps for the stamp kind "refund" yet; the stacks go alone until it has).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { SV, feltOf, houseOf, isGonePrice } from "./table.owedback";

// Seed 1987, live, a still player: one hairspray bought (the press on tick 3,940), the leave
// pressed `after` ticks after the dealer's touch for its price (world.things.owedTaken), or never.
const LEAVE = 'move:{"do":"leave"}';
const played = (after: number | null, upTo = 9000) => {
  const night = startNight({ mode: "live", seed: 1987, byHands: true });
  const w: World = night.engine.world;
  const waiting: string[] = [];
  const source: InputSource = { name: "keys", at: (tick) => ({ ...stillInputs(tick, config), presses: waiting.splice(0) }) };
  night.setSource(source);
  const seen: string[] = [];
  const apart: string[] = [];
  const dueTicks: number[] = [];
  const wayTicks: number[] = [];
  let withHand = 0;
  let alone = 0;
  const said: { tick: number; things: string[] }[] = [];
  let touch: { tick: number; things: string[] } | null = null;
  let over: number | null = null;
  let stacksAtOver: string[] = [];
  let heldAtLeave: unknown = null;
  let pressed: number | null = null;
  const stacks = () => w.things.list.filter((t) => t.kind === "stack").map((t) => t.id).sort();
  while (w.tick < upTo && !w.game.over) {
    if (w.tick === 3940) waiting.push("shop.buy:hairspray");
    if (after !== null && touch && pressed === null && w.tick >= touch.tick + after) {
      waiting.push(LEAVE);
      pressed = w.tick;
      heldAtLeave = w.shop.held.map((h) => ({ ...h }));
    }
    night.engine.step(1);
    for (const h of w.game.happenings) {
      if (h.kind === "money_spent") seen.push(`${w.tick} money_spent ${String(h.what)} ${h.dollars}`);
      else if (h.kind === "player_left") seen.push(`${w.tick} player_left dollars ${h.dollars} givenBack ${(h as { givenBack?: number }).givenBack}`);
      else if (h.kind === "night_ended") seen.push(`${w.tick} night_ended ${h.reason} playerDollars ${h.playerDollars} givenBack ${(h as { givenBack?: number }).givenBack}`);
    }
    const taken = w.things.owedTaken;
    // (the world's tick is already the next one: what was said on the tick just stepped carries w.tick - 1)
    if (taken && taken.tick === w.tick - 1 && taken.kind === "purchase" && !touch) {
      touch = { tick: taken.tick, things: (w.things.owedTakes ?? [taken]).flatMap((r) => r.things) };
      seen.push(`${taken.tick} touch ${touch.things.join(" ")}`);
    }
    if (w.things.owedBack?.tick === w.tick - 1) {
      said.push({ tick: w.tick - 1, things: [...w.things.owedBack.things] });
      seen.push(`${w.tick - 1} owedBack ${w.things.owedBack.things.join(" ")}`);
    }
    const v = w.game.view!;
    if (v.nightOver) {
      if (over === null) {
        over = w.tick;
        stacksAtOver = stacks();
      }
      const f = feltOf(w);
      const seat = v.seats.You.dollars / SV;
      if (f.due > 0) dueTicks.push(w.tick);
      if (f.onWay > 0) wayTicks.push(w.tick);
      // the hand: a stack on its way back with a giver's steps, or alone
      for (const t of w.things.list) {
        if (typeof t.data.owedBack !== "number" || t.data.path !== true) continue;
        const on = stepsOnMove(w.things.list, t);
        if (on && !on.alone) withHand++;
        else alone++;
      }
      if (f.lying + f.onWay + f.due !== seat) apart.push(`tick ${w.tick} (+${w.tick - over}): lying ${f.lying} + on the way ${f.onWay} + due ${f.due} is not the seat's ${seat}`);
    }
  }
  return { w, seen, apart, dueTicks, wayTicks, withHand, alone, said, touch, over, pressed, heldAtLeave, stacksAtOver, stacks, bought: w.shop.bought.map((b) => b.item) };
};

describe("the played night, seed 1987: a hairspray paid for and collected, the leave before it is handed over", () => {
  it.each([30, 200])("leave pressed %i ticks after his touch: the price's own stacks come back and the felt is the seat's count", (after) => {
    const p = played(after);
    console.log(`MEASURED played, leave +${after}: ${p.seen.join("; ")}; night over ${p.over}; held at the press ${JSON.stringify(p.heldAtLeave)}; ticks apart ${p.apart.length}${p.apart.length ? ` (first: ${p.apart[0]}; last: ${p.apart[p.apart.length - 1]})` : ""}; ticks with stacks still due in his hold ${p.dueTicks.length}${p.dueTicks.length ? ` (${p.dueTicks[0]}..${p.dueTicks[p.dueTicks.length - 1]})` : ""}; ticks on the way back ${p.wayTicks.length}${p.wayTicks.length ? ` (${p.wayTicks[0]}..${p.wayTicks[p.wayTicks.length - 1]})` : ""}; stack ticks on the way back with a hand's steps ${p.withHand}, alone ${p.alone}; bought ${JSON.stringify(p.bought)}; run to ${p.w.tick}`);
    expect(p.touch).not.toBeNull();
    expect(p.heldAtLeave).toEqual([{ uid: "bought.1", item: "hairspray", stacks: 2 }]);
    expect(p.bought).toEqual([]);
    expect(p.w.game.over).toBe(true);
    // the ledger: the game gave 20 back; nothing is out of the game for a price, the house keeps nothing
    expect(p.seen.some((s) => /player_left dollars \d+ givenBack 20$/.test(s))).toBe(true);
    expect(houseOf(p.w)).toBe(0);
    expect(p.w.things.list.filter(isGonePrice)).toEqual([]);
    expect(p.w.shop.card.dollars).toBe(p.w.game.view!.seats.You.dollars);
    // the form: said once, the very stacks his touch took, back in the player's pile, lying
    expect(p.said).toHaveLength(1);
    expect([...p.said[0]!.things].sort()).toEqual([...p.touch!.things].sort());
    for (const id of p.touch!.things) {
      const t = p.w.things.list.find((x) => x.id === id)!;
      expect([t.kind, t.owner, t.where, t.data.spot, t.data.path === true]).toEqual(["stack", "You", "table", "pile", false]);
    }
    expect(p.stacks()).toEqual(p.stacksAtOver);
    // the felt, every tick from the night's end: lying + on the way back + still due in his hold is the seat's
    // count; and when the night is said ended all of it lies
    expect(p.apart).toEqual([]);
    expect(feltOf(p.w)).toEqual({ lying: p.w.game.view!.seats.You.dollars / SV, onWay: 0, due: 0 });
  }, 120_000);

  it("no leave: the hairspray is handed over, nothing comes back, nothing is said", () => {
    const p = played(null, 5200);
    console.log(`MEASURED played, no leave: ${p.seen.join("; ")}; bought ${JSON.stringify(p.bought)}; run to ${p.w.tick}`);
    expect(p.bought).toEqual(["hairspray"]);
    expect(p.said).toEqual([]);
    expect(p.w.things.list.filter(isGonePrice)).toHaveLength(2);
    expect(houseOf(p.w)).toBe(2);
  }, 120_000);
});
