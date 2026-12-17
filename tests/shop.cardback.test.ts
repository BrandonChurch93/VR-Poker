// THE HOUSE CARD, PUT DOWN OR LET GO WHILE AN ORDER OF IT IS UNDER WAY, AND TAKEN UP AGAIN (the lead's B9856,
// Dec 16, 2026: "The dealer moving on to the player's turn is what I meant. Protect both that and the Buy card
// coming back to hand if released... Keep the dates, prices, allowed sales and order label semantics intact. Do
// not make player-facing rate limits."; B9870: "then continue the return / order rows").
// MY READING, decided and said in the commit note: "the Buy card" is the house card (the card BUY is printed on);
// "released" is the hand that holds it letting it go, laid down (the script's `put`) or opened in mid-air where
// it was read; "coming back to hand" is the card lying at its own place on the felt again, where a hand takes it
// up, it opens, and BUY is tapped and taken as an order, whatever the first order is doing.
// HOW IT IS PLAYED: a real night (night.later, autoplay, the game's own dealer and men), the player's hands by the
// shop's own script (src/shop/cardhands.ts): no press is given, every press is read by the shop off the fingertip
// (src/shop/touch.ts). The left hand takes the card, the right index taps the lighter's tile and BUY; at a STAGE
// of that order (ordered, his take of the price, his reach, the slide, the thing lying) the card is put down or
// let go; once it lies at its place it is taken up again and the lighter is ordered a second time.
// WHAT IS ASSERTED, by ticks and counts, never by wall seconds:
//   the card   let go once, shut on that tick, seen in the air and on the felt only, never under the felt, at its
//              place again (5 mm) in nobody's hand; taken up again it opens and BUY is read and not refused
//   order 1    its debit, reach, slide and lying are on the ticks of the night where the card is never let go
//   the poker  every happening of the game that is not a line said, up to the second BUY, is on the tick it has in
//              that night; in two whole nights against a card KEPT in hand with its second BUY read on the same
//              tick, every happening and every tick of both orders is the same: letting the card go costs nothing
//   order 2    one debit of the same price, one reach, one slide, it lies; the plate says ORDERED x2 while both
//              are unserved, ORDERED while one is, BUY when none is; the table's money is whole on every tick
// The ticks themselves are printed as MEASURED and not pinned. A headset: UNKNOWN; nothing is called MET.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { InputSource, Inputs, World } from "../src/core/world";
import { tablePort } from "../src/hands/table-port";
import { TABLE } from "../src/scenes/table/layout";
import { cardHands, type CardHandStep } from "../src/shop/cardhands";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { plateFromWorld, plateText } from "../src/shop/plate";
import { readTheList } from "../src/sound/testing/listread";

type Stage = "ordered" | "take" | "reach" | "slide" | "lies";
type How = "put" | "let go";
const STAGES: readonly Stage[] = ["ordered", "take", "reach", "slide", "lies"];
const ITEM = "lighter";
const PRICE = SHOP_ITEMS.find((i) => i.id === ITEM)!.price;
const SEATS = ["Donnie", "You", "Vince", "Sal"] as const;
const TICKS = 2600;
/** The second take begins this many ticks after the card lies at its place again. */
const AGAIN_AFTER = 30;
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const cardOf = (w: World) => w.things.list.find((t) => t.kind === "house_card")!;
const FIRST: readonly CardHandStep[] = [{ do: "wait", seconds: 0.5 }, { do: "take", hand: "left" }, { do: "wait", seconds: 0.6 }, { do: "tap", press: `shop.tile:${ITEM}` }, { do: "wait", seconds: 0.6 }, { do: "tap", press: "shop.buy" }, { do: "rest", hand: "right" }];
const AGAIN: readonly CardHandStep[] = [{ do: "wait", seconds: 0.2 }, { do: "take", hand: "left" }, { do: "wait", seconds: 0.6 }, { do: "tap", press: `shop.tile:${ITEM}` }, { do: "wait", seconds: 0.6 }, { do: "tap", press: "shop.buy" }, { do: "rest", hand: "right" }];
const BUY_AGAIN_KEPT: readonly CardHandStep[] = [{ do: "tap", press: "shop.buy" }, { do: "rest", hand: "right" }];

interface Played {
  /** Every press the shop read off the card, a hover aside. */
  read: [number, string][];
  refused: unknown[]; skipped: string[];
  debits: [number, number][]; reach: number[]; slide: number[]; lies: number[];
  /** The tick the script chose to let the card go; the first tick it is in no hand; the tick the card is shut; the tick it lies at its place. */
  released: number | null; letGo: number | null; shut: number | null; home: number | null;
  /** From the letting go to the second take: where the card was seen, how far from its place at most, its lowest middle, its longest step in one tick, the ticks it was in the air on a way of the table's own. */
  wheres: string[]; farthestM: number; lowestY: number; longestStepM: number; onAWay: number; heldAfter: string[];
  again: number | null; pick2: number | null; buy2: number | null;
  /** The plate of the thing, tick by tick, as its words change. */
  plates: [number, string][];
  /** Every happening of the game that is not a line said: `tick kind`. */
  game: string[];
  money: string[];
  end: { where: string; heldBy: string | null; open: boolean; bought: string[]; orders: number; held: number; serve: boolean };
}

/**
 * One night. `release`: the stage and the way the card is let go, then taken up again and BUY tapped. `keptBuyAt`:
 * the card is never let go, and its second BUY is begun on that tick (a tap of the kept card).
 */
const play = (seed: number, release: { stage: Stage; how: How } | null, keptBuyAt: number | null = null): Played => {
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const w = night.engine.world as World, start = w.tick;
  const lay = [...cardOf(w).p];
  const steps: CardHandStep[] = [...FIRST];
  let hands = cardHands(steps, tablePort, config, w.tick);
  const source: InputSource = { name: "scripted", at: (tick: number, world: Readonly<World>): Inputs => hands.at(tick, world) };
  night.setSource(source);
  const out: Played = { read: [], refused: [], skipped: [], debits: [], reach: [], slide: [], lies: [], released: null, letGo: null, shut: null, home: null, wheres: [], farthestM: 0, lowestY: Infinity, longestStepM: 0, onAWay: 0, heldAfter: [], again: null, pick2: null, buy2: null, plates: [], game: [], money: [], end: { where: "", heldBy: null, open: false, bought: [], orders: 0, held: 0, serve: false } };
  const reached = new Set<string>(), slid = new Set<string>(), lain = new Set<string>(), wheres = new Set<string>(), skipped: string[] = [];
  let before: number[] | null = null, total = -1, toppedUp = 0;
  const stageNow = (): number => {
    const s = w.shop.serve;
    if (out.lies.length > 0) return 4;
    if (s?.phase === "sliding") return 3;
    if (s?.phase === "reaching_under") return 2;
    if (out.debits.length > 0) return 1;
    return out.read.some(([, p]) => p === "shop.buy") ? 0 : -1;
  };
  for (let i = 1; i <= TICKS && !w.game.over; i++) {
    night.engine.step(1);
    const now = w.tick - start;
    for (const press of night.set.shop.cardTouch().presses) if (!press.startsWith("shop.hover:")) out.read.push([now, press]);
    for (const h of w.game.happenings as readonly { kind: string; to?: string; dollars?: number }[]) {
      if (h.kind !== "line_said") out.game.push(`${now} ${h.kind}`);
      if (h.kind === "man_tops_up") toppedUp += Number(h.dollars);
      if (h.kind === "money_spent" && h.to === "house") out.debits.push([now, Number(h.dollars)]);
    }
    const v = w.game.view;
    if (v) {
      const seats = SEATS.reduce((n, s) => n + v.seats[s].dollars, 0);
      if (total < 0) total = v.totalDollars;
      if (v.totalDollars !== total + toppedUp) out.money.push(`tick ${now}: the table's total ${v.totalDollars}, not ${total} and the ${toppedUp} topped up`);
      if (v.totalDollars - seats - v.potDollars !== out.debits.reduce((n, [, d]) => n + d, 0)) out.money.push(`tick ${now}: the house holds ${v.totalDollars - seats - v.potDollars}, the debits are ${out.debits.reduce((n, [, d]) => n + d, 0)}`);
    }
    const s = w.shop.serve;
    if (s && s.phase === "reaching_under" && !reached.has(s.uid)) { reached.add(s.uid); out.reach.push(now); }
    if (s && s.phase === "sliding" && !slid.has(s.uid)) { slid.add(s.uid); out.slide.push(now); }
    for (const b of w.shop.bought ?? []) if (!lain.has(b.uid)) { lain.add(b.uid); out.lies.push(now); }
    const plate = plateText(plateFromWorld(w.shop, ITEM));
    if (out.plates.length === 0 || out.plates[out.plates.length - 1]![1] !== plate) out.plates.push([now, plate]);
    const hc = cardOf(w);
    if (keptBuyAt !== null && now === keptBuyAt) steps.push(...BUY_AGAIN_KEPT);
    if (keptBuyAt !== null && out.buy2 === null && out.read.filter(([, p]) => p === "shop.buy").length === 2) out.buy2 = now;
    if (release && out.released === null && stageNow() >= STAGES.indexOf(release.stage) && hc.heldBy) {
      out.released = now;
      // Laid down: the script's own `put`. Let go: a script that knows of no card takes the hands from where the
      // world has them, and its left hand says it holds nothing, here, in the air.
      if (release.how === "put") steps.push({ do: "put" });
      else { skipped.push(...hands.skipped); hands = cardHands([{ do: "wait", seconds: 600 }], tablePort, config, w.tick); }
    }
    if (out.released !== null) {
      if (out.letGo === null && !hc.heldBy) out.letGo = now;
      if (out.letGo !== null && out.again === null) {
        if (before) out.longestStepM = Math.max(out.longestStepM, far(hc.p, before));
        before = [...hc.p];
        wheres.add(hc.where);
        if (hc.heldBy) out.heldAfter.push(`${now}: ${String(hc.heldBy)}`);
        if (hc.where === "air" && hc.data.path === true) out.onAWay++;
        out.farthestM = Math.max(out.farthestM, far(hc.p, lay));
        out.lowestY = Math.min(out.lowestY, hc.p[1]!);
        if (out.shut === null && !w.shop.cardOpen) out.shut = now;
        const atHome = hc.where === "table" && !hc.heldBy && far(hc.p, lay) < 0.005;
        if (atHome && out.home === null) out.home = now;
        if (!atHome) out.home = null;
      }
      if (out.again === null && out.home !== null && now >= out.home + AGAIN_AFTER) {
        out.again = now;
        if (release!.how === "put") steps.push(...AGAIN);
        else { skipped.push(...hands.skipped); hands = cardHands(AGAIN, tablePort, config, w.tick); }
      }
      if (out.again !== null) {
        const after = out.read.filter(([t]) => t > out.again!);
        if (out.pick2 === null) out.pick2 = after.find(([, p]) => p === "shop.card.pick")?.[0] ?? null;
        if (out.buy2 === null) out.buy2 = after.find(([, p]) => p === "shop.buy")?.[0] ?? null;
      }
    }
  }
  const hc = cardOf(w);
  out.wheres = [...wheres].sort();
  out.refused = [...night.set.shop.refusedPresses()];
  out.skipped = [...skipped, ...hands.skipped];
  out.end = { where: hc.where, heldBy: hc.heldBy ? String(hc.heldBy) : null, open: !!w.shop.cardOpen, bought: (w.shop.bought ?? []).map((b) => b.item), orders: (w.shop.orders ?? []).length, held: (w.shop.held ?? []).length, serve: !!w.shop.serve };
  return out;
};

const say = (name: string, p: Played): void => {
  console.log(`[cardback ${name}] MEASURED: read ${p.read.map(([t, x]) => `${t} ${x}`).join(", ")}; debits ${p.debits.map(([t]) => t).join(", ")}; reach ${p.reach.join(", ")}; slide ${p.slide.join(", ")}; lies ${p.lies.join(", ")}; chosen ${p.released}, in no hand ${p.letGo}, shut ${p.shut}, at its place ${p.home}${p.letGo !== null && p.home !== null ? ` (${p.home - p.letGo} ticks, ${((p.home - p.letGo) / config.clock.tickHz).toFixed(2)} s, a measure)` : ""}; seen ${p.wheres.join("/")}, ${(p.farthestM * 1000).toFixed(1)} mm from its place at most, lowest ${p.lowestY.toFixed(3)}, longest step ${(p.longestStepM * 1000).toFixed(1)} mm a tick, ${p.onAWay} ticks in the air on the table's own way in no hand; taken again from ${p.again}, opens ${p.pick2}, BUY ${p.buy2}${p.buy2 !== null && p.debits[1] ? `, its debit ${p.debits[1][0] - p.buy2} ticks after, lying ${p.lies[1] !== undefined ? p.lies[1] - p.buy2 : "never"} after` : ""}; plates ${p.plates.map(([t, x]) => `${t} ${x}`).join(", ")}`);
};

describe("shop.cardback: the house card let go under an order comes back to its place and sells again (night.later, seed 2)", () => {
  vi.setConfig({ testTimeout: 900_000 });
  let kept: Played;
  beforeAll(async () => {
    await readTheList();
    kept = play(2, null);
    say("kept, one order", kept);
  });

  it("the night it is measured against: the card kept in the hand, one lighter ordered by the fingertip, paid once and served", () => {
    expect(kept.read.map(([, p]) => p)).toEqual(["shop.card.pick", `shop.tile:${ITEM}`, "shop.buy"]);
    expect(kept.refused).toEqual([]);
    expect(kept.skipped).toEqual([]);
    expect(kept.debits.map(([, d]) => d)).toEqual([PRICE]);
    expect([kept.reach.length, kept.slide.length, kept.lies.length]).toEqual([1, 1, 1]);
    expect(kept.debits[0]![0]).toBeGreaterThan(kept.read[2]![0]);
    expect(kept.reach[0]!).toBeGreaterThan(kept.debits[0]![0]);
    expect(kept.slide[0]!).toBeGreaterThan(kept.reach[0]!);
    expect(kept.lies[0]!).toBeGreaterThan(kept.slide[0]!);
    expect(kept.plates.map(([, x]) => x), "the plate: BUY, ORDERED from the press, BUY when it lies").toEqual(["BUY", "ORDERED", "BUY"]);
    expect(kept.plates[1]![0]).toBe(kept.read[2]![0]);
    expect(kept.money).toEqual([]);
    expect(kept.end).toMatchObject({ where: "hand", heldBy: "left", open: true, bought: [ITEM], orders: 0, held: 0, serve: false });
  });

  const checked = (name: string, p: Played, stage: Stage, how: How): void => {
    say(name, p);
    // The script played every line, and the shop refused nothing.
    expect(p.skipped, "no line of the hands' script was left out").toEqual([]);
    expect(p.refused, "no press was refused").toEqual([]);
    expect(p.read.map(([, x]) => x), "what the shop read off the card, in order").toEqual(["shop.card.pick", `shop.tile:${ITEM}`, "shop.buy", "shop.card.put", "shop.card.pick", `shop.tile:${ITEM}`, "shop.buy"]);
    // THE CARD. Let go once, at the stage asked for; shut on the tick the shop reads it; back at its place.
    expect(p.released, "the stage came").not.toBeNull();
    expect(p.letGo, "it left the hand").not.toBeNull();
    expect(p.letGo!).toBeGreaterThanOrEqual(p.released!);
    if (stage === "ordered") expect(p.released!, "ordered: chosen on the tick BUY was read").toBe(p.read[2]![0]);
    if (stage === "take") expect(p.released!, "the take: chosen on the tick of the debit").toBe(p.debits[0]![0]);
    if (stage === "reach") expect(p.released!, "the reach: chosen on its first tick").toBe(p.reach[0]!);
    if (stage === "slide") expect(p.released!, "the slide: chosen on its first tick").toBe(p.slide[0]!);
    if (stage === "lies") expect(p.released!, "lying: chosen on the tick it is the player's").toBe(p.lies[0]!);
    expect(p.read[3]![0], "the shop reads the card put down on the tick it is in no hand").toBe(p.letGo!);
    expect(p.shut, "and it is shut on that tick").toBe(p.letGo!);
    expect(p.heldAfter, "no hand has it from there to the second take").toEqual([]);
    expect(p.wheres.filter((x) => x !== "air" && x !== "table"), "it is seen in the air and on the felt, nowhere else").toEqual([]);
    expect(p.lowestY, "never under the felt").toBeGreaterThanOrEqual(TABLE.feltY - 1e-9);
    expect(p.home, "it lies at its own place again, in nobody's hand").not.toBeNull();
    expect(p.home!).toBeGreaterThan(p.letGo!);
    if (how === "put") expect(p.onAWay, "laid down, it needs no way of the table's to come back").toBe(0);
    // TAKEN UP AGAIN: it opens under the hand and BUY is read, whatever the first order is doing.
    expect(p.again).toBe(p.home! + AGAIN_AFTER);
    expect(p.pick2, "it opens in the hand again").not.toBeNull();
    expect(p.buy2, "BUY is read again").not.toBeNull();
    expect(p.pick2!).toBeGreaterThan(p.again!);
    expect(p.buy2!).toBeGreaterThan(p.pick2!);
    // ORDER 1 is on the ticks of the night where the card is never let go.
    expect([p.debits[0]![0], p.reach[0], p.slide[0], p.lies[0]], "order 1: debit, reach, slide, lying, as with the card kept").toEqual([kept.debits[0]![0], kept.reach[0], kept.slide[0], kept.lies[0]]);
    // THE POKER, up to the second BUY: every happening on its tick, as with the card kept.
    const upTo = (g: readonly string[]): string[] => g.filter((x) => Number(x.split(" ")[0]) < p.buy2!);
    expect(upTo(p.game), "the game's happenings before the second BUY, each on its tick, as with the card kept").toEqual(upTo(kept.game));
    // ORDER 2: one debit of the price, after its press; one reach, one slide; it lies.
    expect(p.debits.map(([, d]) => d), "two debits, each the price, no third").toEqual([PRICE, PRICE]);
    expect([p.reach.length, p.slide.length, p.lies.length], "two reaches, two slides, two lying").toEqual([2, 2, 2]);
    expect(p.debits[1]![0], "the second debit is after the second BUY").toBeGreaterThan(p.buy2!);
    expect(p.debits[1]![0], "one debit at a time: after the first thing lies").toBeGreaterThan(p.lies[0]!);
    expect(p.reach[1]!).toBeGreaterThan(p.debits[1]![0]);
    expect(p.slide[1]!).toBeGreaterThan(p.reach[1]!);
    expect(p.lies[1]!).toBeGreaterThan(p.slide[1]!);
    expect(p.money, "every dollar on every tick: the total is whole and the house holds the debits").toEqual([]);
    expect(p.end).toMatchObject({ where: "hand", heldBy: "left", open: true, bought: [ITEM, ITEM], orders: 0, held: 0, serve: false });
    // THE PLATE (src/shop/plate.ts, as written): ORDERED from a press, x2 while two are unserved, BUY when none is.
    const second = p.buy2! < p.lies[0]! ? ["BUY", "ORDERED", "ORDERED x2", "ORDERED", "BUY"] : ["BUY", "ORDERED", "BUY", "ORDERED", "BUY"];
    expect(p.plates.map(([, x]) => x), "the plate's words in order").toEqual(second);
    expect(p.plates[1]![0], "ORDERED on the tick of the first BUY").toBe(p.read[2]![0]);
    expect(p.plates[second.length === 5 && second[2] === "ORDERED x2" ? 2 : 3]![0], "the second order is on the plate on the tick of the second BUY").toBe(p.buy2!);
    expect(p.plates[4]![0], "BUY again on the tick the second lies").toBe(p.lies[1]!);
  };

  for (const how of ["put", "let go"] as const) {
    for (const stage of STAGES) {
      it(`${how === "put" ? "laid down" : "let go in the air"} at the stage "${stage}": it lies at its place, order 1 and the poker do not move, and taken up again it sells a second lighter`, () => {
        checked(`${stage}, ${how}`, play(2, { stage, how }), stage, how);
      });
    }
  }

  it("let go at once or kept in the hand, the same night: with the second BUY read on the same tick, every happening of the game and every tick of both orders is the same", () => {
    for (const [stage, how] of [["ordered", "let go"], ["slide", "put"]] as const) {
      const let1 = play(2, { stage, how });
      // The kept card's second BUY is a tap alone; it is begun so that it is read on the released night's tick.
      const probe = play(2, null, let1.buy2! - 60);
      expect(probe.buy2, "the kept card's second BUY was read").not.toBeNull();
      const lead = probe.buy2! - (let1.buy2! - 60);
      const same = play(2, null, let1.buy2! - lead);
      console.log(`[cardback kept against ${stage}, ${how}] MEASURED: the kept card's tap is read ${lead} ticks after it begins; second BUY ${same.buy2} against ${let1.buy2}; ${same.game.length} happenings against ${let1.game.length}`);
      expect(same.buy2, "the kept card's second BUY is read on the released night's tick").toBe(let1.buy2);
      expect(same.refused).toEqual([]);
      expect(same.game, "every happening of the game, each on its tick").toEqual(let1.game);
      expect([same.debits, same.reach, same.slide, same.lies], "both orders: debits, reaches, slides, lying").toEqual([let1.debits, let1.reach, let1.slide, let1.lies]);
      expect(same.money).toEqual([]);
    }
  });
});
