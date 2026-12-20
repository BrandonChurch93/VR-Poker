// B14805: mirror the held-card positive route, not the named-press shop fixture.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, type Vec3 } from "../../src/core/world";
import { clearances, handsBench, skinDepth, thumbFromSeat, underFelt } from "../../src/hands/bench";
import { gripFor } from "../../src/hands/grips";
import { add, dist, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { HAND, handPoints } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { reachOf } from "../../src/scenes/table/queries";
import { cardStateOfWorld, TOUCH } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

it("right holds the house card, left selects lighter and backs out; sleep at home before one ante", () => {
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const h = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  n.setSource(h);
  const table = handsBench({ real: true, seed: 1987 }).table; // standard grip measurements only
  const checks = config.hands.checks;
  const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + .3];
  const id = "house_card", home: [number, number] = [.005, .286];
  const card = () => w.things.list.find(t => t.id === id)!;
  const gap = () => Math.hypot(card().p[0] - home[0], card().p[2] - home[1]);
  const presses: string[] = [], trace: unknown[] = [], payments: number[] = [], moves: unknown[] = [], beforeAnte: unknown[] = [];
  const reach: Record<string, { tick: number; arm: number; wrist: Vec3; head: Vec3; over: number }> = {};
  const faults: Record<string, number> = {}, proxies: Record<string, number> = {};
  const stats = { hands: Infinity, head: Infinity, under: -Infinity, arm: 0, skin: 0, thumb: 0,
    blend: 0, held: 0, seated: 0, touch: 0, lift: 0, sleepDrift: 0 };
  let phase = "waiting", grab = -1, release = -1, slept = -1, rest: Vec3 | null = null;
  const bad = (why: string) => { faults[why] ??= w.tick; };
  const snapshot = () => ({ tick: w.tick, phase, p: [...card().p], q: [...card().q], asleep: card().asleep,
    gapM: gap(), cash: w.game.view?.seats.You.dollars, pot: w.game.view?.potDollars, pending: w.game.pending });
  const step = () => {
    engine.step(1);
    const input = engine.lastInputs!, right = w.hands.right, t = card(), seen = n.set.shop.cardTouch();
    if (input.presses.length || HAND_SIDES.some(s => input.hands[s].holds !== undefined) || w.hands.autoplay) bad("shortcut");
    if (w.shop.bought.length || w.shop.orders.length || w.shop.serve || w.shop.lighterLit) bad("shop effect");
    if (w.things.list.filter(x => x.id === id).length !== 1 || t.kind !== id) bad("card identity");
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent" || e.kind === "move_refused") bad(e.kind);
      if (e.kind === "ante_paid" && e.seat === "You") {
        payments.push(e.dollars);
        trace.push([w.tick, phase, "ante", e.dollars]);
      }
    }
    // The game calls opening the card a "thing" move. It is neither
    // a purchase nor the subsequent poker action. Preserve both streams.
    if (phase === "ante") moves.push(...w.hands.moves);
    else beforeAnte.push(...w.hands.moves);
    if (phase !== "ante" && payments.length) bad("early poker");
    const state = cardStateOfWorld(w);
    for (const f of seen.fingers) if (f.touching && seen.pose?.heldBy === "right") {
      stats.touch++;
      if (f.side !== "left" || !f.tip || !f.uv || !(f.gapM >= -TOUCH.throughM && f.gapM <= TOUCH.touchM)) bad("contact");
    }
    for (const press of seen.presses) {
      if (press.startsWith("shop.hover:")) continue;
      const f = seen.fingers.find(f => f.touching);
      presses.push(press);
      trace.push([w.tick, press, seen.pose?.how, t.heldBy, right.holds, f?.side, f?.hit.press, f?.gapM, f?.uv, state.view, state.selectedItemId]);
      if (press === "shop.card.pick") {
        const lifted = seen.pose?.heldBy === "right" && right.holds === id;
        const touched = seen.pose?.how === "lying" && f?.side === "right" && f.touching;
        if ((!lifted && !touched) || !state.open) bad("pick");
      } else if (press === "shop.card.put") {
        if (seen.pose?.heldBy || right.holds || state.open) bad("put");
      } else {
        if (right.holds !== id || seen.pose?.heldBy !== "right" || f?.side !== "left" || f.hit.press !== press) bad("tap");
        if (press === "shop.tile:lighter" && (state.selectedItemId !== "lighter" || state.view !== "detail")) bad("detail");
        if (press === "shop.back" && (!state.open || state.view !== "grid")) bad("back");
      }
    }
    if (phase !== "waiting" && phase !== "ante") {
      const c = clearances(w), under = underFelt(w, table);
      stats.hands = Math.min(stats.hands, c.hands); stats.head = Math.min(stats.head, c.head);
      stats.under = Math.max(stats.under, under);
      if (!(c.hands > 0 && c.head > 0 && under * 1000 <= .001)) bad("clearance");
      for (const s of HAND_SIDES) {
        const hand = w.hands[s];
        if (!hand.tracked || (hand.holds !== null && (s !== "right" || hand.holds !== id))) bad("wrong hand or thing");
        const arm = dist(hand.wrist.p, add(shoulderOf(s), sub(w.hands.head.p, seat)));
        stats.arm = Math.max(stats.arm, arm);
        const key = phase + ":" + s + ":" + (h.doing()?.do ?? "idle");
        const old = reach[key];
        if (!old || arm > old.arm) reach[key] = { tick: w.tick, arm, wrist: [...hand.wrist.p], head: [...w.hands.head.p], over: old?.over ?? 0 };
        if (!(arm <= SLEEVE.upperArmM + SLEEVE.forearmM)) { bad("reach"); reach[key].over++; }
        const b = handPoints(s, hand.wrist, hand.pinch, hand.curl, moreOf(w)[s].around ?? 0);
        // A broad-phase observation only: not a mesh intersection test.
        for (const o of w.things.list) if (o.where === "table" && o.id !== id) {
          const check = (p: Vec3, r: number) => {
            const d = reachOf(o, p) - r, key = s + ":" + o.id;
            if (d < 0) proxies[key] = Math.min(proxies[key] ?? 0, d);
          };
          check(b.wrist, HAND.wristRadius);
          for (const p of b.knuckles) check(p, HAND.knuckleRadius);
          for (const p of b.tips) check(p, HAND.tipRadius);
        }
      }
    }
    if (right.holds === id) {
      if (grab < 0) grab = w.tick;
      if (release >= 0 || t.heldBy !== "right" || !moreOf(w).right.thingInHand ||
          gripFor("right", tablePort.shape(w, id)!).core !== "house card") bad("grip");
      stats.held++;
      stats.lift = Math.max(stats.lift, t.p[1] - tablePort.layout(w).feltY);
      const depth = skinDepth(w, "right", table), thumb = thumbFromSeat(w, "right", table);
      stats.skin = Math.max(stats.skin, depth);
      if (!(depth * 1000 <= checks.skinDeepMm)) bad("skin");
      if (right.gripBlend < 1) {
        stats.blend = w.tick - grab + 1;
        if (stats.blend > Math.round(checks.blendInSeconds * config.clock.tickHz)) bad("blend");
      } else if (thumb === null) bad("missing thumb");
      else {
        stats.seated++; stats.thumb = Math.max(stats.thumb, thumb);
        if (!(thumb * 1000 <= checks.thumbSeatMm)) bad("thumb");
      }
    } else if (grab >= 0) {
      if (release < 0) {
        release = w.tick;
        if (phase !== "return" || h.doing()?.do !== "put") bad("early release");
        trace.push(snapshot());
      }
      if (!rest && t.asleep && t.where === "table") {
        slept = w.tick; rest = [...t.p]; trace.push(snapshot());
      }
      if (rest) {
        stats.sleepDrift = Math.max(stats.sleepDrift, dist(rest, t.p));
        if (t.where !== "table" || t.heldBy || gap() * 1000 > checks.returnToleranceMm ||
            stats.sleepDrift * 1000 > checks.returnToleranceMm) bad("home");
      }
    }
  };
  const run = (...steps: ScriptStep[]) => {
    h.add(steps);
    for (let j = 0; j < 1200 && !h.idle(); j++) step();
    expect(h.idle()).toBe(true);
  };
  try {
    for (let j = 0; j < 1800 && w.game.pending?.actor !== "You"; j++) step();
    expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
    expect(card()).toMatchObject({ where: "table", heldBy: null });
    trace.push(snapshot());
    phase = "take";
    run({ do: "take", hand: "right", thing: id }, { do: "look", hand: "right" }, { do: "wait", seconds: .4 });
    expect(w.hands.right.holds).toBe(id);
    phase = "use";
    run({ do: "tap_card", hand: "left", target: { item: "lighter" } }, { do: "tap_card", hand: "left", target: "back" });
    expect(w.hands.right.holds).toBe(id);
    phase = "return";
    run({ do: "put", hand: "right", at: home }, { do: "rest", hand: "right" });
    for (let j = 0; j < 180; j++) step();
    trace.push({ ...snapshot(), lagM: moreOf(w).right.lag });
    expect(presses).toEqual(["shop.card.pick", "shop.tile:lighter", "shop.back", "shop.card.put"]);
    expect(card()).toMatchObject({ where: "table", asleep: true, heldBy: null });
    expect(slept).toBeGreaterThanOrEqual(release);
    expect(moreOf(w).right.lag * 1000).toBeLessThanOrEqual(checks.returnToleranceMm);
    expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
    expect(w.game.view!.seats.You.dollars).toBe(200);
    expect(beforeAnte).toEqual([{ do: "thing", name: "buy.card", man: null, happenedTick: expect.any(Number) }]);
    phase = "ante";
    run(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: 1 }, false)!);
    for (let j = 0; j < 3000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "turn"); j++) step();
    expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
    expect(payments).toEqual([10]);
    expect(moves).toEqual([{ do: "push_stacks", stacks: 1 }]);
    expect(w.game.view!.seats.You.dollars).toBe(190);
    expect([h.skipped, w.shop.orders, w.shop.bought]).toEqual([[], [], []]);
    expect(presses).toHaveLength(4);
    expect(stats.held).toBeGreaterThan(30);
    expect(stats.seated).toBeGreaterThan(0);
    expect(stats.touch).toBeGreaterThanOrEqual(2);
    expect(faults).toEqual({});
  } finally {
    console.log("HOUSE_CANCEL", JSON.stringify({ trace, stats, reach, proxies, grab, release, slept, beforeAnte, payments, moves,
      skipped: h.skipped, faults, final: snapshot() }));
  }
}, 60000);
