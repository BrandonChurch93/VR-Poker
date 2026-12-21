// B15412: same paid turn with or without Vince's bare-hand dodge.
// Input adapter and approach follow tests/deferred-grip/vince.test.ts.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Pose, Vec3 } from "../../src/core/world";
import { add, cross, lerp3, norm, qAxis, qMul, qSlerp, rot } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { manInStream, nozzleOf } from "../../src/shop/stream";
import { MARK_HOLD } from "../../src/shop/markhold";
import { readTheList } from "../../src/sound/testing/listread";
import { aimedTurn } from "../shop.spray-aim";

beforeAll(async () => { await readTheList(); });
const thaw = config.shop.frostThawSeconds * config.clock.tickHz;

it.each([false, true])("paid Vince frost, dodge before the blast: %s", silent => {
  const n = startNight({ mode: "live", preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, shop = n.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  let side: HandSide = "right", pose: Pose | undefined, trigger = false, fist = false;
  n.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length || input.hands.left.holds !== undefined || input.hands.right.holds !== undefined)
      throw Error("expected fingers only");
    if (pose) {
      const h = input.hands[side];
      h.wrist = pose;
      h.pinch = trigger ? 1 : 0;
      h.curl = [1, fist || trigger ? 1 : .08, 1, 1, 1];
      h.joints = jointsOf(side, pose, h.pinch, h.curl);
    }
    return input;
  } });
  const state = () => {
    const v = w.game.view!;
    return JSON.stringify([w.game.stepNumber, w.game.pending, v.handNumber, v.stage, v.turn, v.toCallStacks,
      v.potDollars, potOf(w.things).map(t => t.id).sort(),
      Object.values(v.seats).map(s => [s.name, s.dollars, s.cards, worthOf(moneyOf(w.things, s.name))]),
      w.things.list.filter(t => t.kind === "card").map(t => [t.id, t.owner, t.data.rank, t.data.suit, t.data.slot])]);
  };
  const blast = "use.extinguisher.blast.vince";
  const hits = () => shop.dispatchedEvents().filter(e => e.event === blast);
  let guard = "", uid = "", live = false;
  const room = shop.engine();
  const base = () => room.recovery.men.Vince.frostedUntilTick;
  const visible = () => w.shop.marks.Vince.frostUntil;
  const tool = () => ({ kind: "extinguisher" as const, ...w.hands.more[side].thing! });
  const aim = () => manInStream(w, tool());
  const lines = new Map<number, number>();
  const changes: [number, number | null, number | null][] = [];
  const contacts: [number, string][] = [];
  const starts: number[] = [], ends: number[] = [], clears: number[] = [];
  const info = () => JSON.stringify({ silent, uid, tick: w.tick, side, contacts, changes, starts, ends, clears,
    lines: [...lines], hits: hits().map(e => e.dispatchedTick), dodge: w.shop.vinceDodging,
    temper: w.shop.temper.Vince, seen: shop.heardByHands().map(e => e.what), pending: w.game.pending,
    cash: w.game.view?.seats.You.dollars, pot: w.game.view?.potDollars });
  const step = () => {
    const t = w.tick, old = base(), last = visible();
    engine.step(1);
    if (guard && state() !== guard) throw Error("poker changed " + info());
    for (const line of w.talk.speaking) if (line.momentId === "G4.m15" && line.what === "line") {
      lines.set(line.startTick, line.cutTick ?? line.endTick);
      if (visible() === null) throw Error("uncovered line " + info());
    }
    if (live) {
      if (w.hands[side].holds !== uid || !w.hands[side].tracked || !trigger ||
          w.shop.blast?.until !== null || w.shop.blastSources?.length !== 1 ||
          w.shop.blastSources[0].thing !== uid) throw Error("lost nozzle " + info());
      const target = aim() ?? "none";
      if (contacts.at(-1)?.[1] !== target) contacts.push([t, target]);
    }
    if (old !== base() || last !== visible()) changes.push([w.tick, base(), visible()]);
    if (old === null && base() !== null) starts.push(t);
    if (old !== null && base() === null) ends.push(w.tick);
    if (last !== null && visible() === null) clears.push(w.tick);
  };
  const wait = (done: () => boolean, limit = 6000) => {
    for (let i = 0; i < limit && !done(); i++) step();
    expect(done(), info()).toBe(true);
  };
  const act = (...steps: ScriptStep[]) => {
    hands.add(steps);
    wait(() => hands.idle());
    expect(hands.skipped).toEqual([]);
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
  act(tap("open"), tap({ category: "Bad ideas" }), tap({ item: "extinguisher" }), tap("buy"), tap("back"));
  wait(() => w.shop.bought.length === 1);
  uid = w.shop.bought[0].uid;
  const tank = w.things.list.find(t => t.id === uid)!;
  expect(tank).toMatchObject({ kind: "extinguisher", data: { bought: uid } });
  act(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
    potOf(w.things).every(t => t.asleep) && tank.asleep);
  expect(w.game.view!.stage).toBe("before_draw");
  guard = state();
  expect(w.game.view!.potDollars).toBe(40);
  expect(w.game.view!.seats.You.dollars).toBe(150);
  if (silent) {
    // Both provocations are empty-handed. No blast has ever requested G4.m15.
    const swing = () => {
      const head = w.men.Vince.headDrawn!, home = w.hands.right.wrist;
      const cheek = add(head.p, rot(head.q, [0, -.04, head.halfM[2] + .02]));
      fist = true;
      for (let i = 1; i <= 18; i++) {
        pose = { p: lerp3(home.p, cheek, Math.min(i, 8, 18 - i) / 8), q: home.q };
        step();
      }
      fist = false;
      pose = undefined;
    };
    swing();
    expect(w.shop.temper.Vince, info()).toBe(2);
    for (let i = 0; i < 240; i++) step();
    swing();
    wait(() => w.shop.vinceDodging, 2000);
    expect(shop.heardByHands().filter(e => e.what === "fist.Vince")).toHaveLength(2);
  }
  side = tank.p[0] < 0 ? "left" : "right";
  act({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .3 }, { do: "squeeze", hand: side });
  expect(w.hands[side].holds, info()).toBe(uid);
  const start = w.hands[side].wrist;
  const raised: Vec3 = [side === "left" ? -.12 : .16, 1.2, .57];
  for (let i = 1; i <= 40; i++) {
    pose = { p: lerp3(start.p, raised, i / 40), q: qSlerp(start.q, aimedTurn(w, side, raised, "Vince")!, i / 40) };
    step();
  }
  expect(aim(), info()).toBe("Vince");
  expect(w.shop.vinceDodging).toBe(silent);
  expect(hits()).toHaveLength(0);
  const before = w.shop.temper.Vince;
  const move = (to: Pose["q"]) => {
    const from = pose!.q;
    for (let i = 1; i <= 42; i++) {
      pose = { p: raised, q: qSlerp(from, to, i / 42) };
      step();
    }
  };
  const up = qAxis(norm(cross(nozzleOf(tool())!.along, [0, 1, 0])), .9);
  trigger = live = true;
  step();
  expect(starts, info()).toHaveLength(1);
  move(qMul(up, pose!.q));
  expect(aim(), info()).toBeNull();
  const deadline = MARK_HOLD.waitTicks + MARK_HOLD.maxLineTicks + thaw + 3;
  wait(() => clears.length === 1, deadline);
  if (silent) {
    for (let i = 0; i < 15; i++) step();
    move(aimedTurn(w, side, raised, "Vince")!);
    expect(aim(), info()).toBe("Vince");
    expect(starts, info()).toHaveLength(2);
    wait(() => clears.length === 2, deadline);
    for (let i = 0; i < 15; i++) step();
  }
  live = trigger = false;
  step();
  console.log("B15412", info());
  expect(shop.heardByHands().filter(e => e.what.startsWith("extinguisher.")).map(e => e.what))
    .toEqual(["extinguisher.pull_pin", "extinguisher.squeeze", "extinguisher.release"]);
  expect(w.sound.events.filter(e => /^ext\.(start|blast|end)$/.test(e.id) && e.action !== "set").map(e => [e.id, e.action]))
    .toEqual([["ext.start","play"],["ext.blast","play"],["ext.blast","stop"],["ext.end","play"]]);
  expect(ends).toEqual(starts.map(t => t + thaw));
  expect(w.shop.temper.Vince).toBe(before + (silent ? 0 : 1));
  expect(hits()).toHaveLength(silent ? 0 : 1);
  expect(lines.size).toBe(silent ? 0 : 1);
  if (silent) {
    expect(contacts.map(c => c[1])).toEqual(["Vince", "none", "Vince"]);
    expect(starts[1]).toBeGreaterThan(clears[0]);
    expect(w.shop.vinceDodging).toBe(true);
    expect(clears).toEqual(ends);
  } else {
    expect(changes[0][2]).toBe(starts[0] + MARK_HOLD.waitTicks + thaw);
    expect(clears).toEqual([[...lines.values()][0] + thaw]);
  }
}, 80000);
