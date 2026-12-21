// Speech seam, not a controller replay. Seed loose paid stock, control the
// table's contact and disposition and the opening line duration. Real pickup,
// release, shop, gives, Game.player, talk join, queue and return clock.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { Game } from "../../src/game/game";
import { sayTaken } from "../../src/scenes/table/acts";
import { hold, release } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { dartsHeldOf, stuckDartsOf } from "../../src/shop/stuck";
import { shopSystem } from "../../src/shop/system";
import { talkJoin } from "../../src/talk/system";

const event = "use.darts.hit.vince", moment = "G3.m04", line = "G3.05";
const order = "bought.15906";
type Shot = { at: number; result: "return" | "refused" | "reserved" | "second" };
const first: Shot = { at: 100, result: "refused" };
const good: Shot = { at: 190, result: "return" };

function observe(shots: Shot[], blocked = false, sibling = false) {
  const w = emptyWorld(config, 1987);
  const ctx = { config, clock: clockNumbers(), random: createRandom(w.seed) };
  const join = talkJoin({ lineSeconds: id => id === "B12.22" && blocked ? 5 : 0.5 });
  const hook = join.hook(w, ctx);
  if (!hook || typeof hook === "function") throw Error("missing night hook");
  const night = join.talk()!;
  const shop = shopSystem({ config, shopMomentPending: (name, tick) => night.talk.shopMomentPending(name, tick) });
  const told: number[][] = [];
  const game = new Game({ seed: w.seed, nightNumber: 2, lastNightBust: true, onEvent(e, g) {
    hook.tell(e, g.view());
    w.game.happenings.push(e);
    if (e.kind === "thing_done" && e.name === event)
      told.push([e.tick, e.happenedTick!, Number(night.talk.shopMomentPending(event, e.happenedTick!))]);
  } });
  game.startNight();
  w.game.started = true;
  w.game.view = game.view();
  const cash = game.view().seats.You.stacks;
  shop.init(w, ctx);
  join.system.init(w, ctx);
  const engine = shop.engine();
  const pieces = shots.map((shot, i) => {
    const id = i ? order + "." + (i + 1) : order;
    engine.buying.looseItems.push({ uid: id, itemId: "darts", spawnedAtTick: 0,
      inView: true, onTable: true, confiscatedByVince: false, broken: false, flags: {} });
    const dart = makeThing(w.things, "dart", [-0.66, 1.18, 0.12], { id, owner: "You",
      data: { bought: order, item: "darts", orderN: i, orderOf: 3 } });
    return { ...shot, id, dart, side: shot.result === "second" ? "right" as const : "left" as const };
  });
  const held = pieces.map(() => [] as number[]);
  const asks: string[] = [], queue: number[] = [], tokens: boolean[] = [], levels: number[] = [];
  const reserved: string[] = [], own: (number | null)[] = [];
  const flights: (string | number | undefined)[][] = [];
  for (let t = 0; t <= 600; t++) {
    w.tick = game.tick = t;
    const input = stillInputs(t, config);
    w.hands.moves.length = 0;
    w.things.happened = [];
    if (t) w.game.happenings = [];
    for (const { at, id, dart, side, result } of pieces) {
      const hand = w.hands[side], more = w.hands.more[side];
      if (at === t + 2) {
        hand.tracked = true;
        hand.holds = id;
        more.grabbedAt = t;
        expect(hold(w.things, id, side, { p: [...dart.p], q: [0, 0, 0, 1] })).toBe(true);
        sayTaken(w.things, id, t);
      }
      if (at === t + 1) {
        release(w.things, id, [1, 1, -2], [0, 0, 0], [], t);
        hand.holds = null;
        more.lastHeld = id;
        more.letGoAt = t;
        expect(dart.where).toBe("air");
        // Standalone reserved case supplies the preceding decision itself.
        // In the double impact the shop must make that decision unaided.
        if (result !== "reserved")
          w.things.happened.push({ what: "hit", id, on: "Vince", speed: 2, at: [...dart.p] });
      }
      if (at === t && result === "return" && w.shop.usedUp?.includes(id)) dart.where = "away";
      if (at === t && result === "reserved") w.shop.vinceDartBounces = [{ id, hit: t - 1 }];
    }
    if (sibling && t === 101) w.hands.moves.push({ do: "thing", name: event, man: "Vince", happenedTick: 100 });
    shop.gives.step(w, input, t, ctx);
    for (const move of w.hands.moves) expect(game.player(move)).toBe(true);
    hook.step!(t, game.view());
    w.game.view = game.view();
    shop.step(w, input, t, ctx);
    for (const b of w.shop.vinceDartBounces ?? []) reserved.push(b.id);
    for (const id of w.shop.usedUp ?? []) if (pieces.some(p => p.id === id && p.at === t + 1)) asks.push(id);
    for (const h of dartsHeldOf(w)) held[pieces.findIndex(p => p.id === h.id)].push(t);
    for (const f of stuckDartsOf(w)) if (f.fromTick === t) flights.push([f.id, f.by, f.on, f.fromTick, f.tick]);
    if (night.talk.linesSetOff().includes(line)) queue.push(t);
    if (shots.some(s => s.at === t)) {
      tokens.push(engine.temper.spokenMomentsTonight.has(moment));
      levels.push(engine.temper.temper.Vince);
      own.push(engine.temper.ownWarning.Vince?.tick ?? null);
    }
  }
  const said = night.takeSaid().map(s => [s.what, s.lineId, s.setOffTick, s.tick, s.endTick, s.cause]);
  const spoken = said.filter(s => s[0] === "line" && s[1] === line).map(s => s.slice(2, 4));
  const sounds = engine.sounds.filter(s => ["catch.palm", "darts.bounce", "darts.board"].includes(s.id))
    .map(s => [s.id, s.tick]);
  const dispatch = shop.dispatchedEvents();
  const compact = { shots, blocked, sibling, asks, reserved, held, flights, sounds, dispatch, told,
    tokens, levels, own, dodge: engine.temper.vinceDodgingThisHand, queue: [queue[0], queue.at(-1), queue.length], said };
  console.log("B15906", JSON.stringify(compact));
  const contacts = shots.filter(s => s.result !== "second");
  expect(asks).toEqual(pieces.filter(s => s.result === "return" || s.result === "refused").map(s => s.id));
  expect(reserved).toEqual(pieces.filter(s => s.result === "second").map(s => s.id));
  expect(levels).toEqual(contacts.map((_, i) => i + 1));
  expect(dispatch.filter(d => d.event === event)).toEqual(contacts.map(({ at }) => ({
    event, man: "Vince", moment, raisedTick: at, dispatchedTick: at, givenTick: at + 1,
  })));
  expect(told.map(r => r.slice(0, 2))).toEqual([...(sibling ? [[101, 100]] : []), ...contacts.map(s => [s.at + 1, s.at])]);
  expect(dispatch.some(d => d.event === "use.darts.bull")).toBe(false);
  expect(game.view().seats.You.stacks).toBe(cash);
  expect(held).toEqual(pieces.map(s => s.result === "return" ? Array.from({ length: 24 }, (_, i) => s.at + i) : []));
  expect(flights).toEqual(pieces.filter(p => p.result === "return").map(p => [p.id, "Vince", "dartboard", p.at + 24, p.at + 36]));
  expect(sounds).toEqual(shots.flatMap(s => s.result === "return"
    ? [["catch.palm", s.at], ["darts.board", s.at + 36]] : [["darts.bounce", s.at]])
    .sort((a, b) => Number(a[1]) - Number(b[1])));
  expect(said[0].slice(0, 5)).toEqual(["line", "B12.22", 0, 12, blocked ? 312 : 42]);
  if (contacts.length === 3) {
    expect(engine.temper.vinceDodgingThisHand).toBe(true);
    expect(engine.temper.vinceConfiscatedUids).toEqual([]);
    expect(dispatch.some(d => d.event === "temper.vince.3")).toBe(false);
  }
  return { spoken, tokens, queue, told, said, own, warnings: dispatch.filter(d => d.event === "temper.vince.2") };
}

for (const blocked of [false, true]) it("miss then two returns; blocked=" + blocked, () => {
  const r = observe([first, good, { at: 400, result: "return" }], blocked);
  expect.soft(r.told.map(row => row[2])).toEqual([0, 1, 0]);
  expect.soft(r.tokens).toEqual([false, true, true]);
  expect.soft(r.own).toEqual([null, 190, null]);
  expect.soft(r.warnings).toEqual([]);
  expect.soft(r.queue.some(t => t < 191)).toBe(false);
  expect.soft(r.said.some(s => s[1] === line && s[2] === 100)).toBe(false);
  expect.soft(r.spoken).toEqual([[190, blocked ? 312 : 235]]);
  expect.soft(r.said.find(s => s[0] === "line" && s[1] === line)?.[5]).toBe(blocked ? 3 : 153);
});

it("second miss earns H2 instead; third miss still earns the empty-hand block", () => {
  const r = observe([first, { at: 190, result: "reserved" }, { at: 400, result: "refused" }]);
  expect(r.warnings).toEqual([{ event: "temper.vince.2", man: "Vince", moment: "H2.m03",
    raisedTick: 190, dispatchedTick: 190, givenTick: 191 }]);
  expect(r.own).toEqual([null, null, null]);
  expect.soft(r.tokens).toEqual([false, false, false]);
  expect.soft(r.said.filter(s => s[1] === line)).toEqual([]);
  expect.soft(r.said.some(s => s[0] === "line" && String(s[1]).startsWith("H2.") && s[5] === 153)).toBe(true);
});

it("reserved decision alone has no return and spends neither token", () => {
  const r = observe([{ at: 100, result: "reserved" }]);
  expect.soft(r.tokens).toEqual([false]);
  expect.soft(r.queue).toEqual([]);
  expect.soft(r.said.filter(s => s[1] === line)).toEqual([]);
});

it("the second hand's debounced bounce cannot veto the real catch", () => {
  const r = observe([good, { at: 190, result: "second" }]);
  expect(r.tokens).toEqual([true]);
  expect(r.spoken).toEqual([[190, 235]]);
});

it("an identical stamped scripted sibling still sets off its own words", () => {
  const r = observe([first], false, true);
  expect(r.told[0]).toEqual([101, 100, 1]);
  expect(r.spoken).toEqual([[100, 145]]);
});
