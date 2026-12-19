// A FINE OWED TO SAL AND THE PLAYER'S OWN HANDS ON HIS STACKS (the lead's B12121, Dec 18, 2026: "Once charged,
// money owed remains owed until an actual refund ... Priority: fine, pre-held + other hand, a real payable
// surplus, no hidden withdrawal or doubled debit/refund").
//
// THE NIGHT is seed 1's live night. Things are pressed on ticks 200 on until he has the row's number of stacks
// left; then the third slap on Sal makes the game fine him one stack (the gag temper.sal.3, kit/13-SHOP.md
// section 7). The hands are the live page's own mouse source through the table's port (pointer, button, Tab to
// latch) and the presses are the page's own. Nothing is written on the world. The only ticks of the night
// written here are the first press (200) and the hand's own lengths; every other wait is on what the world says.
//
// EVERY ROW ALSO COUNTS, ON EVERY TICK: the game's count of his money is the $200 he sat down with less what
// "money_spent" has said, each charge said once; his money never goes up (nothing is given back in these rows);
// and, from the fine's own part on (before it his roll of five opens into stacks 15 to 19, MEASURED on tick 2,982),
// no stack leaves his pile but by a take of the dealer's hand that names it, none is named twice, none comes in.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import { gameNumbers } from "../src/game/numbers";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf } from "../src/scenes/table/money";
import { handsPress } from "../src/shop/gags";

const n = gameNumbers();
const SLAP = handsPress({ kind: "slap", man: "Sal" });
/** $160 of things: four stacks left. Each row adds what brings him down to its own number. */
const FIRST = ["boombox", "camera", "extinguisher", "clippers"];
type Held = { uid: string; item: string; stacks: number };
type Take = { tick: number; n: number; kind: string; things: string[] };

interface Seen {
  spent: { tick: number; to: string; what: string; stacks: number }[];
  /** The takes of the dealer's hand, each once: its tick, what it was for, the stacks it names. */
  takes: Take[];
  backs: number;
  /** Each try: the stack pointed at, the hand that has it after (null: none), and what the two hands hold after it, left then right. */
  grips: { stack: string; heldBy: string | null; hands: (string | null)[] }[];
  ended: { reason: string; playerDollars: number; givenBack?: number } | null;
  wrong: string[];
}

const play = (label: string, buys: string[], hands: (h: Hands) => void) => {
  const night = startNight({ mode: "live", seed: 1, byHands: true });
  const w: World = night.engine.world;
  const mouse = mouseHands(config, tablePort);
  const waiting: string[] = [];
  night.setSource({ name: "mouse", at(tick, world) { const input = mouse.at(tick, world); input.presses.push(...waiting.splice(0)); return input; } });
  const seen: Seen = { spent: [], takes: [], backs: 0, grips: [], ended: null, wrong: [] };
  const all = [...FIRST, ...buys];
  const pile = () => moneyOf(w.things, "You").filter(t => t.kind === "stack");
  const dollars = () => w.game.view?.seats.You.dollars ?? 0;
  let before: Set<string> | null = null, start = -1, dollarsBefore = -1, backTick = -1;
  const step = (k: number, until?: () => boolean) => {
    for (let i = 0; i < k && !w.game.over; i++) {
      if (w.tick >= 200 && w.tick < 200 + all.length) waiting.push("shop.buy:" + all[w.tick - 200]);
      if (start < 0 && w.game.view) { start = dollars(); dollarsBefore = start; }
      night.engine.step(1);
      for (const e of w.game.happenings as unknown as { kind: string; to?: string; what?: string; stacks?: number; reason?: string; playerDollars?: number; givenBack?: number }[]) {
        if (e.kind === "money_spent") seen.spent.push({ tick: w.tick, to: String(e.to), what: String(e.what), stacks: e.stacks ?? -1 });
        if (e.kind === "night_ended") seen.ended = { reason: String(e.reason), playerDollars: e.playerDollars ?? -1, ...(e.givenBack !== undefined ? { givenBack: e.givenBack } : {}) };
      }
      for (const t of (w.things.owedTakes ?? (w.things.owedTaken ? [w.things.owedTaken] : [])) as Take[]) if (!seen.takes.some(o => o.tick === t.tick && o.n === t.n)) seen.takes.push({ tick: t.tick, n: t.n, kind: t.kind, things: [...t.things] });
      if (w.things.owedBack && w.things.owedBack.tick !== backTick) { backTick = w.things.owedBack.tick; seen.backs += 1; }
      if (before !== null) {
        const now = new Set(pile().map(t => t.id));
        const named = seen.takes.flatMap(t => t.things);
        for (const id of before) if (!now.has(id) && !named.includes(id)) seen.wrong.push(`tick ${w.tick}: ${id} left his pile and no take names it`);
        for (const id of now) if (!before.has(id)) seen.wrong.push(`tick ${w.tick}: ${id} came into his pile`);
        before = now;
      }
      const said = seen.spent.reduce((a, s) => a + s.stacks, 0) * n.stackValue;
      if (dollars() !== start - said) seen.wrong.push(`tick ${w.tick}: the game counts $${dollars()}, $${start} less the $${said} said is $${start - said}`);
      if (dollars() > dollarsBefore) seen.wrong.push(`tick ${w.tick}: his money went up from $${dollarsBefore} to $${dollars()}`);
      dollarsBefore = dollars();
      if (until?.()) break;
    }
  };
  const free = () => pile().filter(t => t.where === "table" && t.heldBy === null && t.data.path !== true).sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0]);
  const push = (e: MouseEvent) => mouse.push(w.tick, e);
  const h = {
    w, step, seen, free,
    /** The hand closes on the stack and is latched (Tab with the button down), as the page's own mouse does it. */
    grip(t: Thing) {
      const s = mouse.screenOf([...t.p] as Vec3);
      expect(s, "the stack is in the picture").not.toBeNull();
      push({ type: "move", x: s![0], y: s![1] }); step(20);
      push({ type: "down" }); step(90);
      push({ type: "key", code: "Tab", down: true }); step(3);
      push({ type: "key", code: "Tab", down: false }); push({ type: "up" }); step(5);
      seen.grips.push({ stack: t.id, heldBy: t.heldBy, hands: [w.hands.left.holds ?? null, w.hands.right.holds ?? null] });
    },
    /** The things are his and the dealer's hand is done with their prices. */
    served() {
      step(14000, () => w.shop.bought.length === all.length && ((w.shop as unknown as { held?: Held[] }).held ?? []).length === 0 && !w.shop.serve && (w.things.owed ?? []).length === 0);
      expect(w.shop.bought.length, "the things before the fine are his").toBe(all.length);
      step(60);
      before = new Set(pile().map(t => t.id));
    },
    /** Three slaps on Sal; the third brings the fine. `next`: a press given one tick after the third slap. */
    fine(next?: string) {
      waiting.push(SLAP); step(240); waiting.push(SLAP); step(240); waiting.push(SLAP);
      if (next) { step(1); waiting.push(next); }
      step(3000, () => seen.spent.some(s => s.what === "fine"));
      expect(seen.spent.filter(s => s.what === "fine").map(s => `${s.to}:${s.stacks}`), "the third slap is fined one stack, to Sal, once").toEqual(["Sal:1"]);
    },
    /** To the end of what is owed and ordered: no row and no order left, or the night over, or 3,000 ticks. Then 300 more. */
    settle() { step(3000, () => (w.things.owed ?? []).length === 0 && ((w.shop as unknown as { held?: Held[] }).held ?? []).length === 0 && !w.shop.serve && w.shop.orders.length === 0); step(300); },
  };
  hands(h);
  const r = { seen, w, stacks: pile().map(t => `${t.id}:${t.heldBy ?? t.where}`), dollars: dollars(), owed: (w.things.owed ?? []).map(o => ({ kind: o.kind, stacks: o.stacks })), handed: w.shop.bought.length - FIRST.length - buys.length };
  const from = seen.spent[all.length - 1]?.tick ?? 0;
  console.log(`MEASURED ${label}: ${JSON.stringify({ spent: seen.spent.filter(s => s.tick > from).map(s => `${s.tick}:${s.to}:${s.what}:${s.stacks}`), takes: seen.takes.filter(t => t.tick > from).map(t => `${t.tick}:${t.kind}:${t.things.join("+")}`), grips: seen.grips, stacks: r.stacks, dollars: r.dollars, owed: r.owed, handed: r.handed, backs: seen.backs, ended: seen.ended, at: w.tick })}`);
  return r;
};
type Hands = { w: World; step: (k: number, until?: () => boolean) => void; seen: Seen; free: () => Thing[]; grip: (t: Thing) => void; served: () => void; fine: (withTheThird?: string) => void; settle: () => void };

/** What holds in every row at its end: the counters, and the table and the game say the same money. */
const whole = (r: ReturnType<typeof play>) => {
  expect(r.seen.wrong, "every tick: the count is what was said, nothing up, no stack out but by a named take").toEqual([]);
  const named = r.seen.takes.flatMap(t => t.things);
  expect(new Set(named).size, "no stack is taken twice").toBe(named.length);
  expect(r.seen.backs, "nothing is given back").toBe(0);
  expect(r.owed, "nothing is still owed at the end").toEqual([]);
  expect(r.stacks.length * n.stackValue, "the stacks before him are the money the game counts").toBe(r.dollars);
};

describe("a fine owed to Sal: the money charged is the dealer's to take, the rest is the player's to lift", () => {
  it("his last stack, a new grip after the fine: the hand closes on nothing and Sal takes it", () => {
    const r = play("last stack, new grip", ["tonic"], h => { h.served(); h.fine(); h.step(20); h.grip(h.free()[0]); h.settle(); h.step(3000, () => h.w.game.over); });
    expect(r.seen.grips.map(g => [g.heldBy, ...g.hands]), "the stack owed is not his to lift, and the hand takes nothing else instead").toEqual([[null, null, null]]);
    expect(r.seen.takes.filter(t => t.kind === "fine").map(t => t.things.length), "one take, of the one stack").toEqual([1]);
    expect([r.stacks, r.dollars]).toEqual([[], 0]);
    expect(r.seen.ended, "the night ends on the keys he kept, with nothing given back").toEqual({ reason: "kept_keys", playerDollars: 0 });
    whole(r);
  }, 120_000);

  it("two stacks, one in his hand before the fine, the other hand on the last one after it: the first stays his, the second is Sal's", () => {
    let first = "";
    const r = play("pre-held and the other hand", ["whiskey_bottle"], h => { h.served(); const t = h.free()[0]; first = t.id; h.grip(t); h.fine(); h.step(20); h.grip(h.free()[0]); h.settle(); });
    expect(r.seen.grips[0].heldBy, "the stack lifted before the fine is in his hand").not.toBeNull();
    expect(r.seen.grips[1].heldBy, "the other hand closes on nothing").toBeNull();
    expect(r.seen.grips[1].hands.filter(x => x !== null), "and takes nothing else instead").toEqual([first]);
    expect(r.seen.takes.filter(t => t.kind === "fine").map(t => t.things), "Sal takes the one that lay there").toEqual([[r.seen.grips[1].stack]]);
    expect([r.stacks, r.dollars], "the one in his hand is still there and is his $10").toEqual([[`${first}:${r.seen.grips[0].heldBy}`], 10]);
    whole(r);
  }, 120_000);

  it("three stacks, a fine of one: both hands lift one each after it and Sal takes the third", () => {
    const r = play("a surplus of two", ["lighter"], h => { h.served(); h.fine(); h.step(20); h.grip(h.free()[0]); h.grip(h.free()[0]); h.settle(); });
    expect(r.seen.grips.map(g => g.heldBy !== null), "two stacks more than is owed: both are his to lift").toEqual([true, true]);
    expect(r.seen.takes.filter(t => t.kind === "fine").map(t => t.things.length)).toEqual([1]);
    expect([r.stacks.length, r.dollars]).toEqual([2, 20]);
    whole(r);
  }, 120_000);

  it("three stacks, the fine, and a $10 thing ordered on the next tick: the price waits for Sal's hand, then the stack left lying is his", () => {
    const r = play("a fine, then a price", ["lighter"], h => {
      h.served(); h.fine("shop.buy:glass"); h.step(20); h.grip(h.free()[0]);
      h.step(3000, () => h.seen.spent.some(s => s.what === "glass")); h.step(20); h.grip(h.free()[0]); h.settle();
    });
    const [fine, glass] = r.seen.spent.slice(-2);
    expect([`${fine.to}:${fine.what}:${fine.stacks}`, `${glass.to}:${glass.what}:${glass.stacks}`], "each charge is said once").toEqual(["Sal:fine:1", "house:glass:1"]);
    const after = r.seen.takes.filter(t => t.tick > fine.tick);
    expect(after.map(t => `${t.kind}:${t.things.length}`), "one take for the fine, then one for the price").toEqual(["fine:1", "purchase:1"]);
    expect(glass.tick, "the price is counted only after Sal's hand has taken the fine: the two are never owed together").toBeGreaterThan(after[0].tick);
    expect(r.seen.grips.map(g => g.heldBy !== null), "after the fine one of three is his to lift; after the price the last one lying is not").toEqual([true, false]);
    expect(r.seen.grips[1].hands.filter(x => x !== null), "the hand refused takes nothing else instead").toEqual([r.seen.grips[0].stack]);
    expect(r.handed, "the glass is handed over").toBe(1);
    expect([r.stacks, r.dollars]).toEqual([[`${r.seen.grips[0].stack}:${r.seen.grips[0].heldBy}`], 10]);
    whole(r);
  }, 120_000);
});
