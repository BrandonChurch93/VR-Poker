// NO THING COMES OUT WITH NO HAND ON IT (the lead's B8954, A, and B8962; Dec 16, 2026).
//
// The men's puppet lets an action of the game take Sal's hand from a serve on any tick (B368) and gives it back
// when the action is done. The shop's serve went on by its own count of ticks. BEFORE (MEASURED on e96f14ac6d,
// night.later, the whiskey glass pressed every 300 ticks for 9,000): seed 93, 7 of 12 serves cut, the first begun
// on tick 31 with "call the ante" in his body from 212 and the glass sliding alone to 260; seed 3, 8 of 12.
// NOW the serve waits on his hand, in the shop's own clock and nowhere else:
//   - while his body is in any action but "serve", the reach under the table does not go on, and it stays a
//     re-grip (the men's own ease into a serve) from its end, so the slide begins with his hand back at the thing
//   - the slide does not begin in front of a step of the game's that already has its tick and comes before the
//     slide could end, nor in the few ticks after a step in which his body has yet to begin what it ordered
// The game is never held: no gate of the game's reads these, and the order stays what it was (paid, in its reach).
//
// The whiskey glass (`glass`, $10) is the only thing ordered. By ticks only. What these rows hold:
//   - the gate from the world: where his hand is, and the ticks to a dated step
//   - his hand at the serve and no step dated: the serve is tick for tick the serve without the two fields
//   - his hand away in the reach: the reach holds, the serve's `since` moves with the tick, nothing is asked or
//     made twice, and the slide begins the reach's own length of hand ticks after it began
//   - his hand away late in the reach: a re-grip is left when it comes back
//   - a dated step before the slide could end: the slide waits, tick by tick, and begins in the first gap; a step
//     past the slide's end, or with no tick, holds nothing; the queue behind is served after it (no starvation)
//   - a night (seed 93, a glass every 300 ticks): no slide begins with his hand away or in front of a dated step
//     it cannot end before; every price is asked once and every glass made once
// What is NOT here: a step of the player's own (it has no tick) that comes inside a slide: his hand leaves the
// thing then, as before (MEASURED after, seed 93: 1 serve of 8, 3 ticks; seed 3: none of 10). The drawn body; a
// headset.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, stillInputs, type World } from "../src/core/world";
import { SERVE_LEAN_EASE_TICKS } from "../src/scenes/sal/built/serve";
import { createShopEngine } from "../src/shop";
import { SERVE_HAND_COMES_TICKS, SERVE_REGRIP_TICKS, type ServeGate } from "../src/shop/buying";
import { secondsToTicks, SHOP_ITEMS } from "../src/shop/catalog";
import { computeServeGate } from "../src/shop/system";
import { readTheList } from "../src/sound/testing/listread";

const ITEM = "glass" as const;
const PRICE = SHOP_ITEMS.find((i) => i.id === ITEM)!.price;
const STACKS = PRICE / config.game.stackValue;
const REACH = secondsToTicks(config.shop.reachUnderSeconds, config);
const SLIDE = secondsToTicks(config.shop.slideAcrossSeconds, config);
const quiet: ServeGate = { level1TalkActive: false, salDealing: false, deferSpendToGame: true, gameMoneySpent: [], gameSpendRefused: false };

interface Seen { readonly i: number; readonly phase: string; readonly since: number | null; readonly things: number }

/** One or more glasses bought and served under a gate made tick by tick from what the serve does. */
const serveUnder = (glasses: number, gateAt: (i: number, phase: string, uid: string) => Partial<ServeGate>, ticks = 1200) => {
  const shop = createShopEngine({ wallet: { looseStacks: 20, rolls: 0, potDollars: 0 } });
  const world = emptyWorld(config, 1, "capture", "night.first");
  for (let g = 0; g < glasses; g++) expect(shop.buyDirect(ITEM).order).not.toBeNull();
  const seen: Seen[] = [];
  let asked = 0;
  let paid: ServeGate["gameMoneySpent"] = [];
  for (let i = 0; i < ticks && shop.buying.queue.length > 0; i++) {
    const active = shop.buying.queue.find((o) => o.phase === "reaching_under" || o.phase === "sliding");
    const out = shop.step({ ...quiet, ...gateAt(i, active?.phase ?? "", active?.uid ?? ""), gameMoneySpent: paid });
    asked += out.serve.spends.length;
    paid = out.serve.spends.length > 0 ? [{ to: "house", stacks: STACKS, what: ITEM }] : [];
    shop.syncWorld(world);
    seen.push({ i, phase: world.shop.serve?.phase ?? "", since: world.shop.serve?.since ?? null, things: shop.buying.purchaseHistory.length });
  }
  const first = (phase: string, from = 0): number => seen.findIndex((s, k) => k >= from && s.phase === phase);
  return { shop, seen, asked, first, count: (phase: string) => seen.filter((s) => s.phase === phase).length };
};

const worldAt = (tick: number, action: string): World => {
  const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.tick = tick;
  world.men.Sal.action = action;
  world.men.Sal.actionSince = tick - 40;
  world.men.Sal.busyUntil = null;
  world.game.waitingSince = tick - 40;
  return world;
};

describe("shop.reserve: the gate, from the world alone", () => {
  it("the re-grip is the men's own ease into a serve, and his body is given the ticks it takes to follow a step", () => {
    expect(SERVE_REGRIP_TICKS).toBe(SERVE_LEAN_EASE_TICKS);
    expect(SERVE_HAND_COMES_TICKS).toBe(4);
    expect(REACH).toBeGreaterThan(SERVE_REGRIP_TICKS + SERVE_HAND_COMES_TICKS);
  });

  it("his hand is elsewhere in every action of his but \"serve\"", () => {
    expect(["serve", "idle", "shuffle", "call the ante", "take a fold", "deal the draw"].map((a) => computeServeGate(worldAt(500, a), config).salHandElsewhere)).toEqual([false, true, true, true, true, true]);
  });

  it("the ticks to a dated step, any seat's: its own count; 0 when due or just taken; null with no tick (the player's own) and with nothing waited for", () => {
    const due = (actor: string, what: string, at: number | null, waitingSince = 460): number | null | undefined => {
      const world = worldAt(500, "serve");
      world.game.pending = { actor, what } as never;
      world.game.nextStepTick = at;
      world.game.waitingSince = waitingSince;
      return computeServeGate(world, config).gameStepDueInTicks;
    };
    expect([due("Sal", "start_hand", 589), due("Donnie", "draw", 695), due("Vince", "turn", 501), due("Sal", "deal", 500), due("Sal", "deal", 490)]).toEqual([89, 195, 1, 0, 0]);
    expect([due("You", "turn", null), due("You", "ante", null)]).toEqual([null, null]);
    // A step taken within the last ticks: his body has yet to begin what it ordered, whoever is waited for now.
    expect([0, 1, 2, 3, 4].map((ago) => due("You", "ante", null, 500 - ago))).toEqual([0, 0, 0, 0, null]);
    const none = worldAt(500, "serve");
    none.game.pending = null;
    expect(computeServeGate(none, config).gameStepDueInTicks).toBeNull();
  });
});

describe("shop.reserve: the serve's own clock", () => {
  it(`his hand at the serve and no step dated: tick for tick the serve without the two fields (reach ${REACH}, slide ${SLIDE})`, () => {
    const plain = serveUnder(1, () => ({}));
    const held = serveUnder(1, () => ({ salHandElsewhere: false, gameStepDueInTicks: null }));
    expect(held.seen).toEqual(plain.seen);
    expect([plain.count("reaching_under"), plain.count("sliding"), plain.asked, plain.shop.buying.purchaseHistory.length]).toEqual([REACH, SLIDE, 1, 1]);
    // And the ticks his body takes to begin: away for the reach's first ticks changes nothing.
    const coming = serveUnder(1, (i) => ({ salHandElsewhere: i < plain.first("reaching_under") + SERVE_HAND_COMES_TICKS }));
    expect(coming.seen.map((s) => s.phase)).toEqual(plain.seen.map((s) => s.phase));
  });

  it("his hand away for 40 ticks of the reach: the reach holds for them, the serve's since moves a tick a tick, the slide begins 40 ticks later and runs its own length; the price asked once, the glass made once", () => {
    const plain = serveUnder(1, () => ({}));
    const begun = plain.first("reaching_under");
    const AWAY_FROM = begun + 20;
    const AWAY = 40;
    const cut = serveUnder(1, (i) => ({ salHandElsewhere: i >= AWAY_FROM && i < AWAY_FROM + AWAY }));
    expect(cut.first("sliding") - plain.first("sliding")).toBe(AWAY);
    expect([cut.count("reaching_under"), cut.count("sliding")]).toEqual([REACH + AWAY, SLIDE]);
    // While away: the phase's own tick moves with the world's, so what the men read of the reach stands still.
    const since = cut.seen.filter((s) => s.i >= AWAY_FROM && s.i < AWAY_FROM + AWAY).map((s) => s.since!);
    expect(since.map((v, k) => v - since[0]!)).toEqual(Array.from({ length: AWAY }, (_, k) => k));
    expect(new Set(cut.seen.filter((s) => s.i < AWAY_FROM && s.phase === "reaching_under").map((s) => s.since)).size).toBe(1);
    expect([cut.asked, cut.shop.buying.purchaseHistory.map((p) => p.itemId), cut.seen.filter((s) => s.phase === "reaching_under" && s.things > 0).length]).toEqual([1, [ITEM], 0]);
  });

  it(`his hand away in the reach's last ticks: ${SERVE_REGRIP_TICKS} ticks of reach are left when it comes back, however long it was away`, () => {
    const plain = serveUnder(1, () => ({}));
    const begun = plain.first("reaching_under");
    for (const away of [3, 30, 300]) {
      const from = begun + REACH - 5;
      const cut = serveUnder(1, (i) => ({ salHandElsewhere: i >= from && i < from + away }));
      expect(cut.first("sliding") - (from + away), `away ${away}`).toBe(SERVE_REGRIP_TICKS);
      expect([cut.count("sliding"), cut.asked, cut.shop.buying.purchaseHistory.length], `away ${away}`).toEqual([SLIDE, 1, 1]);
    }
  });

  it("a step dated before the slide could end: the slide waits tick by tick under the table and begins in the first gap; a step past the slide's end or with no tick holds nothing", () => {
    const plain = serveUnder(1, () => ({}));
    const at = plain.first("sliding");
    // A step due on tick `at + 30`, then one 50 ticks after it, then nothing dated (the player's turn).
    const steps = [at + 30, at + 80];
    const dueIn = (i: number): number | null => { const next = steps.find((s) => s >= i); return next === undefined ? null : next - i; };
    const held = serveUnder(1, (i) => ({ gameStepDueInTicks: dueIn(i) }));
    expect(held.first("sliding")).toBe(steps[1]! + 1);
    expect([held.count("sliding"), held.asked, held.shop.buying.purchaseHistory.length]).toEqual([SLIDE, 1, 1]);
    expect(new Set(held.seen.filter((s) => s.i >= at && s.i <= steps[1]!).map((s) => s.phase))).toEqual(new Set(["reaching_under"]));
    // The slide's own length away, to the tick: held at that many ticks, free at one more.
    expect(serveUnder(1, (i) => ({ gameStepDueInTicks: i <= at + SLIDE ? at + SLIDE - i : null })).first("sliding")).toBe(at + SLIDE + 1);
    expect(serveUnder(1, (i) => ({ gameStepDueInTicks: i <= at + SLIDE + 1 ? at + SLIDE + 1 - i : null })).first("sliding")).toBe(at);
    expect(serveUnder(1, () => ({ gameStepDueInTicks: null })).first("sliding")).toBe(at);
  });

  it("three glasses in line, his hand taken twice and a step dated at each reach's end: each is asked once, made once, in the order pressed, and the line is empty at the end (no starvation)", () => {
    const three = serveUnder(3, (i, phase) => ({ salHandElsewhere: i % 200 >= 50 && i % 200 < 90, gameStepDueInTicks: phase === "reaching_under" && i % 100 < 40 ? 40 - (i % 100) : null }), 4000);
    expect([three.asked, three.shop.buying.purchaseHistory.map((p) => p.itemId), three.shop.buying.queue.length]).toEqual([3, [ITEM, ITEM, ITEM], 0]);
    expect(three.count("sliding")).toBe(3 * SLIDE);
    expect(three.shop.buying.purchaseHistory.map((p) => p.uid)).toEqual(["bought.1", "bought.2", "bought.3"]);
  });
});

describe("shop.reserve: a night, the glass pressed every 300 ticks (night.later, seed 93)", () => {
  vi.setConfig({ testTimeout: 600_000 });
  beforeAll(async () => { await readTheList(); });

  it("no slide begins with his hand away or in front of a dated step it cannot end before; a hand that leaves a slide leaves for a step that had no tick when the slide began; every price asked once, every glass made once", () => {
    const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const night = startNight({ preset: "night.later", seed: 93, autoplay: true });
    const w = night.engine.world;
    night.setSource({ name: "scripted", at: (tick: number) => { const inputs = stillInputs(tick, config); const now = tick - night.startTick; inputs.head = { p: EYE, q: [0, 0, 0, 1] } as never; if (now >= 30 && (now - 30) % 300 === 0) inputs.presses.push(`shop.buy:${ITEM}`); return inputs; } } as never);
    const slides: { uid: string; action: string; dueIn: number | null; left: boolean; datedAtBegin: boolean }[] = [];
    const asked = new Map<string, number>();
    let lastPhase = "";
    let lastUid = "";
    let awayInReach = 0;
    for (let i = 0; i < 6000 && !w.game.over; i++) {
      night.engine.step(1);
      for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string }[]) if (h.kind === "money_spent" && h.to === "house") asked.set(String(h.what), (asked.get(String(h.what)) ?? 0) + 1);
      const s = w.shop.serve;
      const sal = w.men.Sal;
      if (s && s.phase === "sliding" && !(lastPhase === "sliding" && lastUid === s.uid)) {
        const dated = typeof w.game.nextStepTick === "number" && w.game.pending !== null;
        slides.push({ uid: s.uid, action: sal.action, dueIn: dated ? (w.game.nextStepTick as number) - w.tick : null, left: false, datedAtBegin: dated });
      }
      if (s && s.phase === "sliding" && sal.action !== "serve") slides.at(-1)!.left = true;
      if (s && s.phase === "reaching_under" && sal.action !== "serve") awayInReach += 1;
      lastPhase = s ? s.phase : "";
      lastUid = s ? s.uid : "";
    }
    console.log(`MEASURED seed 93, 6000 ticks: slides ${slides.length}, left by his hand ${slides.filter((x) => x.left).length}, ticks of a reach with his hand away ${awayInReach}, bought ${w.shop.bought.length}`);
    expect(slides.length).toBeGreaterThanOrEqual(4);
    expect(awayInReach).toBeGreaterThan(0);
    for (const x of slides) {
      expect(x.action, `${x.uid}: his action on the tick its slide began`).toBe("serve");
      // Read after the tick's own step (the world's tick is then one on): a step no sooner than the slide's last tick.
      if (x.dueIn !== null) expect(x.dueIn, `${x.uid}: the dated step at its slide's begin`).toBeGreaterThanOrEqual(SLIDE);
      if (x.left) expect(x.datedAtBegin, `${x.uid}: left by his hand for a step that had a tick`).toBe(false);
    }
    expect(new Set(slides.map((x) => x.uid)).size).toBe(slides.length);
    const bought = w.shop.bought.map((b) => b.uid);
    expect(new Set(bought).size).toBe(bought.length);
    expect(bought.every((uid) => slides.some((x) => x.uid === uid))).toBe(true);
    expect([...asked.keys()]).toEqual([ITEM]);
    expect(asked.get(ITEM)).toBeGreaterThanOrEqual(bought.length);
    expect(asked.get(ITEM)! - bought.length).toBeLessThanOrEqual(1);
  });
});
