import { expect, it, beforeAll } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, dist, lerp3, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { alreadyAnswered } from "../../src/scenes/men/physicals";
import { HEAD_REACH_M, manAt } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const men = ["Sal", "Donnie", "Vince"] as const;
const seats = [...men, "You"] as const;

const phases = ["ante", "deal", "before_draw", "draw", "after_draw", "showdown", "pot"] as const;

const cells = phases.flatMap(phase => men.map(man => ({ phase, man })));
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const lines = { Sal: "G5.13", Donnie: "G5.16", Vince: "G5.17" };
const moments = { Sal: "G5.m11", Donnie: "G5.m13", Vince: "G5.m14" };

// New fresh, uncut heads per cell. Buy and grip as B15061, not a spray
// target: guide the closed bottle over the drawn crown, open, then work
// by a separate finger close and short downward wrist motion (hears.ts).
it.each(cells)("paid tonic on $man during $phase through reply and redeal", ({ phase, man }) => {
  const seed = 1060, item = "tonic", grows = man === "Sal";
  const event = "use.tonic." + (grows ? "grow." : "nothing.") + man.toLowerCase();
  const line = lines[man], moment = moments[man];
  const { category, price } = SHOP_ITEMS.find(i => i.id === item)!;
  const words: { id: string; tick: number; cue?: number; speaker: string; moment?: string | null }[] = [];
  const actions = new Set<number>();
  let check = "buy/take", tick = -1, offset: Vec3 = [0, 0, 0], dip = 0, peak = 0;
  const night = startNight({ preset: "night.later", seed, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const keys = pokerKeys(), events: GameEvent[] = [];
  let side: HandSide = "right", asked = -1, raise = 0, play = false, pinch = false;

  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length) throw Error(JSON.stringify(input.presses));
    if (raise) {
      const h = input.hands[side];
      const head = world.men[man].headDrawn!;
      const crown = add(head.p, [0, head.halfM[1] + .106 - dip, .065]);
      h.wrist = { p: lerp3(h.wrist.p, sub(crown, offset), raise), q: h.wrist.q };
      h.pinch = pinch ? 1 : 0;
      h.curl = [h.curl[0], pinch ? .9 : .08, h.curl[2], h.curl[3], h.curl[4]];
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    const { pending, stepNumber, view } = world.game;
    if (play && !pinch && pending?.actor === "You" && asked !== stepNumber &&
        (view?.handNumber === 1 || pending.what === "ante")) {
      const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (key) { input.presses.push(key); asked = stepNumber; }
    }
    return input;
  } });
  const balance = () => {
    const v = w.game.view!;
    expect(worthOf(potOf(w.things))).toBe(v.potStacks);
    for (const s of seats) expect(worthOf(moneyOf(w.things, s))).toBe(v.seats[s].stacks);
  };
  const step = () => {
    engine.step(1);
    for (const l of w.talk.started) if (l.lineId.startsWith("G5."))
      words.push({ id: l.lineId, tick: l.startTick, cue: l.setOffTick, speaker: l.speaker, moment: l.momentId });
    const s = w.men[man];
    if (grows) {
      if (s.action === "answer" && s.args[0] === event) actions.add(s.actionSince);
    } else if (s.gesture?.event === event && s.gesture.cue === tick && s.gesture.since != null) {
      actions.add(s.gesture.since);
      const pose = linePoseAt(w, man, w.tick, config.clock.tickHz / config.clock.puppetStepHz);
      if (pose?.id === line) peak = Math.max(peak, pose.R.share, pose.L?.share ?? 0);
    }
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if (e.kind === "hand_ended") balance();
      events.push(e);
    }
  };
  const wait = (done: () => boolean) => {
    for (let i = 0; i < 20000 && !done() && !w.game.over; i++) step();
    expect(done(), JSON.stringify([w.tick, w.game.pending, w.game.view?.stage])).toBe(true);
  };
  const act = (...inputs: ScriptStep[]) => {
    hands.add(inputs);
    wait(() => hands.idle());
    expect(hands.skipped).toEqual([]);
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  try {
    wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
    const opening = w.game.view!;
    act(tap("open"), tap({ category }), tap({ item }), tap("buy"), tap("back"));
    wait(() => w.shop.bought.length === 1);
    const { uid } = w.shop.bought[0];
    expect(w.shop.bought[0].item).toBe(item);
    const tool = w.things.list.find(t => t.id === uid)!;
    wait(() => tool.asleep && tool.where === "table");
    const settled = w.tick;
    side = tool.p[0] < 0 ? "left" : "right";
    act({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .5 });
    expect(w.hands[side].holds).toBe(uid);
    const taken = w.tick;
    offset = sub(w.hands.more[side].thing!.p, w.hands[side].wrist.p);
    check = "head approach/open";
    for (let i = 1; i <= 80; i++) { raise = i / 80; step(); }
    const opened = w.tick;
    pinch = true; step(); pinch = false; step();
    const heard = () => shop.heardByHands().filter(e => e.what.startsWith("tonic."));
    expect(heard()).toMatchObject([{ what: "tonic.open", tick: opened }]);
    expect(w.sound.events.filter(e => e.id === "tonic.open")).toMatchObject([{ tick: opened }]);
    play = true;
    check = "held bottle in range";
    wait(() => w.game.view?.stage === phase && w.game.view.handNumber === 1);
    tick = w.tick;
    const at = w.hands.more[side].thing!.p;
    const range = dist(at, w.men[man].headDrawn!.p);
    expect(w.hands[side]).toMatchObject({ holds: uid, tracked: true, gripBlend: 1 });
    expect(tool).toMatchObject({ kind: item, data: { bought: uid }, heldBy: side, where: "hand" });
    expect(range).toBeLessThan(HEAD_REACH_M);
    expect(manAt(w, at)).toBe(man);
    const initial = { salBald: true, salSidesCut: false, salNewHairCut: false, donnieMulletCut: false,
      donnieMustacheWhole: true, vinceHairCut: false };
    expect(w.shop.hair).toEqual(initial);
    const finalHair = { ...initial, salBald: !grows };
    check = "use/effect";
    pinch = true; dip = .022; step();
    expect(w.shop.hair).toEqual(finalHair);
    expect(w.sound.events.filter(e => e.id === "tonic.splash")).toMatchObject([{ tick, source: man }]);
    expect(w.sound.events.filter(e => e.id === "tonic.grow")).toMatchObject(grows ? [{ tick, source: man }] : []);
    expect(heard()).toMatchObject([{ what: "tonic.open", tick: opened }, { what: "tonic.shake_on_man", tick }]);
    pinch = false;
    for (let i = 1; i <= 80; i++) { raise = 1 - i / 80; dip = Math.max(0, .022 - i * .003); step(); }
    check = "payout/redeal";
    wait(() => w.game.view?.handNumber === 2 && w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
      cardsOf(w.things).filter(c => c.owner === "You" && c.asleep && c.data.spot === "row" && !c.data.path).length === 5);
    expect(shop.refusedPresses()).toEqual([]);
    expect(events.filter(e => e.kind === "money_spent")).toMatchObject([{ what: item, to: "house", dollars: price }]);
    const pot = events.find(e => e.kind === "pot_ended")!, end = events.find(e => e.kind === "hand_ended")!;
    expect(pot.endedBy).toBe("showdown");
    expect(events.find(e => e.kind === "pot_pushed")!.to).toEqual(pot.winners);
    expect(end.tick).toBeGreaterThan(tick);
    expect(events.filter(e => e.kind === "deal_done").map(e => e.tick)).toEqual([expect.any(Number), expect.any(Number)]);
    const cards = cardsOf(w.things);
    expect(cards).toHaveLength(52);
    expect(new Set(cards.map(c => c.id)).size).toBe(52);
    for (const s of seats) {
      const start = opening.seats[s];
      expect(end.dollarsAfter[s]).toBe(start.dollars - (s === "You" ? price : 0) +
        (start.putInThisHandStacks + (pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
      expect(cards.filter(c => c.owner === s).map(c => c.id).sort()).toEqual(w.game.view!.seats[s].cards.map(cardIdOf).sort());
    }
    balance();
    const spent = events.find(e => e.kind === "money_spent")!;
    expect(spent.tick).toBeLessThan(tick);
    expect(w.shop.hair).toEqual(finalHair);
    const tonic = shop.dispatchedEvents().filter(e => e.event.startsWith("use.tonic."));
    const direct = tonic.filter(e => e.event !== "use.tonic.shuffle");
    const shuffles = tonic.filter(e => e.event === "use.tonic.shuffle");
    const answer = words.filter(l => l.id === line && l.cue === tick && l.speaker === man && l.moment === moment);
    const shuffled = words.filter(l => l.id === "G5.15" && l.speaker === "Sal");
    const receipt = { item, man, phase, uid, side, price, paid: spent.tick, settled, taken, opened, trigger: tick, range,
      tonic, words, actions: [...actions], peak, end: end.tick, next: w.tick };
    console.log("tonic", JSON.stringify(receipt));
    check = "actual reply";
    expect(direct).toMatchObject([{ event, man, moment, dispatchedTick: tick, givenTick: tick + 1 }]);
    expect(events.filter(e => e.kind === "thing_done" && e.name === event)).toMatchObject([{ happenedTick: tick, tick: tick + 1 }]);
    expect(answer).toHaveLength(1);
    expect(answer[0].tick).toBeGreaterThanOrEqual(tick + 1);
    if (grows) {
      expect(actions.size).toBe(1);
      expect(shuffles).toHaveLength(1);
      expect(shuffled).toHaveLength(1);
      expect(shuffled[0].cue).toBe(shuffles[0].dispatchedTick);
      expect(shop.engine().recovery.hair.salShufflePending).toBe(false);
    } else {
      expect(alreadyAnswered(w.men[man], line, tick)).toBe(true);
      expect(shuffles).toEqual([]);
      expect(shuffled).toEqual([]);
    }
  } catch (error) {
    console.error("tonic failure", JSON.stringify({ man, phase, check, tick, now: w.tick, words, actions: [...actions] }));
    throw error;
  }
});
