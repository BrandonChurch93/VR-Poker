// A CARD OF THE DRAW IS DEALT BY THE DEALER'S HAND, ALSO WHILE HE TAKES A PRICE (the lead's B9287, Dec 16, 2026:
// "own the deal-vs-payment regression test in a new test only, with Sal's actual hand registered, seed 2 and one
// other; include first deal if you find one. No changes to runtime yet").
//
// THE DEFECT, MEASURED on 638c02e656 and on 25a16062fa (night.later, autoplay, things bought by script):
// Sal is in "take the money" for a price (300 ticks). The game deals a man his draw cards inside that take. The
// order "deal the draw" goes into Sal's queue behind the take and stays there (seed 2: 232 ticks). The card's stamp
// (src/scenes/table/handsteps.ts, stampMen) waits one puppet step, then takes the action he is in: "take the
// money". The card has no hand's steps (ALONE with his giver registered), leaves the deck and lies at the man's
// place while Sal's hand is at the money; he plays "deal the draw" afterwards with the card long since dealt.
// 42 cards in 13 of 16 nights with eight things bought; 0 in 8 nights with nothing bought.
// THE FIRST DEAL OF A HAND: no case found. In 24 nights made for it (seeds 2, 1987, 5; a ball bought on tick 300 to
// 650 by fifties) the first deal came after the take or before it, never inside it, all 20 cards written "deal".
// The first deals inside the two nights below are read by the same lines as the draw and are right today.
//
// THIS FILE IS RED UNTIL THE RUNTIME IS MENDED: MEASURED on 638c02e656, 2 failed of 2. It changes no runtime file.
// PROVED BY ACTION, NOT BY THE BUG APPEARING (the lead's B9308): a row does not ask that a deal be caught behind
// the take. On a tree where the shop's ticks moved, or where the game waits for the dealer's hands, no deal may be
// queued behind a take at all (MEASURED by whole_game_joiner on its scratch, seed 1: 0 ticks); the row then still
// reads every dealt card by what Sal is doing, and passes or fails on that alone.
//
// WHAT IT READS, in each night to the tick given, with the three men seated as on the page and Sal's own giver
// registered (registerSalHandSteps, as src/scenes/sal/built/index.ts does): every card the table stamps as dealt by
// Sal ("deal": the first deal, the draw, his own draw). For each: the action the stamp is written with; whether it
// has a hand's steps; and what Sal is doing on the tick the card first leaves the place it lay in.
// It asks: (1) the row holds what it is for: Sal took a price at least once, and at least one card was dealt after
// his first take began; (2) every dealt card is written with a dealing action; (3) every dealt card has a hand's
// steps; (4) no dealt card leaves its place while he is in another action.
// No tick, count or balance is pinned; the ticks in the logs are MEASURE lines, and so is the count of ticks a deal
// waited in his queue or inbox behind a take (the bug's own sign; 0 is a fair reading). A mend that lets the card
// wait for his "deal the draw", one that makes the take give way and one that holds the game's deal all pass.
// NOT READ HERE: his drawn hand at the card, the card's way in the air, sound. A headset: UNKNOWN.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

/** Sal's actions that deal a card (src/scenes/sal/puppet/respond.ts; the table's `moveOrders.deal`). */
const DEALS = ["deal", "deal the draw", "dealer draws"];
const TAKE = "take the money";
/** A card has left its place when it is this far from where it lay, in meters. */
const LEFT_M = 0.005;
const buy = (id: string, tick: number) => ({ tick, presses: [`shop.buy:${id}`] });

interface Card { key: string; first: number; action: string; since: number; steps: boolean; alone: boolean; from: readonly number[]; leftAt: number; salThen: string }

const read = (seed: number, script: { tick: number; presses: string[] }[], toTick: number) => {
  const night = startNight({ preset: "night.later", seed, mode: "capture", autoplay: true, script } as never);
  const w = night.engine.world as World;
  const cards = new Map<string, Card>();
  /** Ticks on which a deal waits in his queue or inbox while he takes a price, and the first of them. Measured only. */
  let waits = 0, waitFirst = -1;
  /** Each take of a price, by the tick it began on. */
  const takes = new Set<number>();
  while (w.tick < toTick) {
    night.engine.step(1);
    const sal = w.men.Sal;
    const tick = w.tick;
    if (sal.action === TAKE) takes.add(sal.actionSince);
    if (sal.action === TAKE && [...sal.queue, ...sal.inbox].some((q) => typeof q?.action === "string" && DEALS.includes(q.action))) {
      waits++;
      if (waitFirst < 0) waitFirst = tick;
    }
    const list = w.things.list as Thing[];
    for (const t of list) {
      const d = t?.data;
      if (!t || t.kind !== "card" || !d || d.mvSeat !== "Sal" || d.mvKind !== "deal" || typeof d.mvFirst !== "number") continue;
      const key = `${t.id}@${d.mvFirst}`;
      let c = cards.get(key);
      if (!c) cards.set(key, (c = { key, first: d.mvFirst, action: "", since: -1, steps: false, alone: false, from: [Number(d.mvFx), Number(d.mvFy), Number(d.mvFz)], leftAt: -1, salThen: "" }));
      if (typeof d.mvSince === "number" && c.since < 0) { c.action = String(d.mvAction); c.since = d.mvSince; }
      if (typeof d.mvSince === "number") {
        const sm = stepsOnMove(list, t);
        if (sm && !sm.alone) c.steps = true;
        if (sm?.alone || d.mvAlone === true) c.alone = true;
      }
      if (c.leftAt < 0 && Math.hypot(t.p[0] - c.from[0]!, t.p[1] - c.from[1]!, t.p[2] - c.from[2]!) > LEFT_M) { c.leftAt = tick; c.salThen = `${sal.action}@${sal.actionSince}`; }
    }
  }
  return { cards: [...cards.values()], waits, waitFirst, takes: [...takes].sort((a, b) => a - b) };
};

const NIGHTS = [
  { name: "seed 2, five things bought", seed: 2, script: [buy("ball", 104), buy("darts", 830), buy("dice", 1556), buy("peanuts", 2282), buy("beer", 3008)], to: 3720 },
  { name: "seed 1, five things bought", seed: 1, script: [buy("ball", 67), buy("darts", 780), buy("dice", 1493), buy("peanuts", 2206), buy("beer", 2919)], to: 3900 },
];

describe("a dealt card is dealt by Sal's hand, also while he takes a price", () => {
  beforeAll(async () => {
    await readTheList();
    const seats = await seatThree("rough", true);
    const off = registerSalHandSteps(seats.men.Sal as never, config);
    return () => { off(); seats.leave(); };
  }, 240_000);

  for (const n of NIGHTS) {
    it(`night.later, ${n.name}`, () => {
      const got = read(n.seed, n.script, n.to);
      const said = (c: Card) => `${c.key} written "${c.action}" since ${c.since}, a hand's steps ${c.steps ? "yes" : c.alone ? "ALONE" : "none"}, left its place on ${c.leftAt} while he was in ${c.salThen || "-"}`;
      const written = got.cards.filter((c) => c.since >= 0);
      const wrong = written.filter((c) => !DEALS.includes(c.action));
      const handless = written.filter((c) => !c.steps);
      const early = got.cards.filter((c) => c.leftAt >= 0 && !DEALS.includes(c.salThen.split("@")[0]!));
      const afterTake = written.filter((c) => got.takes.length > 0 && c.first > got.takes[0]!);
      const groups = new Map<string, number>();
      for (const c of written) { const k = `${c.first} "${c.action}"`; groups.set(k, (groups.get(k) ?? 0) + 1); }
      console.log(`MEASURED ${n.name}, to tick ${n.to}: cards stamped as dealt by Sal ${written.length} (${[...groups].map(([k, v]) => `${v} of tick ${k}`).join(", ")}); his takes of a price began on ${got.takes.join(", ") || "none"}; cards dealt after the first of them ${afterTake.length}; a deal waited in his queue or inbox while he took a price on ${got.waits} ticks, first ${got.waitFirst}; written with another action ${wrong.length}; with no hand's steps ${handless.length}; left their place while he was in another action ${early.length}`);
      for (const c of [...new Set([...wrong, ...handless, ...early])]) console.log(`MEASURED   ${said(c)}`);
      expect(got.takes.length, "Sal took a price in this night").toBeGreaterThan(0);
      expect(afterTake.length, "cards dealt by Sal after his first take of a price began").toBeGreaterThan(0);
      expect(wrong.map(said), "dealt cards written with an action that is not a deal").toEqual([]);
      expect(handless.map(said), "dealt cards with no hand's steps").toEqual([]);
      expect(early.map(said), "dealt cards that left their place while he was in another action").toEqual([]);
    }, 240_000);
  }
});
