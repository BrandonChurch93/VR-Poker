// One physical toss. Published state is one tick later than the input.
import assert from "node:assert/strict";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type Vec3 } from "../../src/core/world";
import type { ManName } from "../../src/game/events";
import { add, dist, lerp3, qAxis, qSlerp, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { BOUND } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { handFree, gestureFree } from "../../src/scenes/men/gesture";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { sight } from "../../src/scenes/table/acts";
import { handOf } from "../../src/scenes/table/cards";
import { kindOf, yawOf } from "../../src/scenes/table/kinds";
import { footprintOf, gapBetween, shapeAt } from "../../src/scenes/table/landing";
import { insideReach, REST_CLEAR_M, SEATS, SEAT_NAMES, TABLE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { grabNear } from "../../src/scenes/table/queries";
import { halfOf } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });

it("B16072: ranking-card response at first ante, reuse, fold and next paid deal", () => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, mode: "live", autoplay: false });
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const id = "ranking_card", t = w.things.list.find(g => g.id === id)!;
  const home: Vec3 = [...t.p], outline = shapeAt(kindOf(id), home[0], home[2], yawOf(t.q));
  const radius = Math.hypot(...kindOf(id).size) / 2;
  const { tickHz, puppetStepHz } = engine.ctx.clock, k = tickHz / puppetStepHz;
  const limit = Math.round(config.shop.returnSeconds * tickHz);
  let offset: Vec3 = [0, 0, 0], head = qAxis([1, 0, 0], -0.24), open = false;
  night.setSource(headsetSource((tick, world) => {
    const a = hands.at(tick, world);
    const left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
    right.grip.p = add(right.grip.p, offset);
    if (open) right.trigger = right.squeeze = 0;
    return { head: { p: a.head.p, q: head }, left: { ...left, joints: null }, right: { ...right, joints: null } };
  }, stillInputs(0, config)));
  const pending = () => w.game.pending?.actor + ":" + w.game.pending?.what;
  const state = () => JSON.stringify([pending(), w.game.view!.potDollars, worthOf(potOf(w.things)),
    SEAT_NAMES.map(s => [w.game.view!.seats[s].dollars, worthOf(moneyOf(w.things, s))])]);
  const atHome = () => dist(t.p, home) < 1e-5 && t.where === "table" && t.asleep && !t.data.path && !t.heldBy;
  const visible = (p: Vec3) => !sight(w.hands.head)!.outside(...p, radius);
  const clear = () => !w.things.list.some(g => g !== t && g.where !== "away" &&
    g.p[1] + halfOf(g) >= TABLE.feltY && g.p[1] - halfOf(g) <= home[1] + halfOf(t) &&
    gapBetween(outline, footprintOf(g)) < REST_CLEAR_M);
  const log = (what: string, detail: unknown) => console.log(what, JSON.stringify({ input: w.tick - 1, published: w.tick, detail }));
  let before = "", exit = -1, freeExit = -1, floor = -1, pickup = -1, flight = -1, landed = -1;
  let reach = 0, armed = false, returns = 0, paid = 0, folds = 0, leaves = -1, launch = -1;
  let man: ManName | undefined, source: Vec3 | undefined, lateral = false, observing = false;
  const rows: string[] = [];
  const snapshot = () => ({ pending: pending(), p: t.p, v: t.v, where: t.where, asleep: t.asleep, held: t.heldBy,
    wrist: w.hands.right.wrist.p, exit, freeExit, launch, floor, pickup, leaves, flight, landed, reach, returns, rows, skipped: hands.skipped });
  const step = () => {
    const was: Vec3 = [...t.p], tick = w.tick, prior = t.where;
    const wasClear = observing && prior === "floor" && t.asleep && clear();
    engine.step(1);
    assert.equal(w.tick, tick + 1);
    assert(!w.hands.autoplay && !w.hands.presses.length);
    for (const e of w.game.happenings) {
      if (["pot_pushed", "hand_ended", "deal_done"].includes(e.kind)) rows.push(e.kind);
      if (e.kind === "ante_paid" && e.seat === "You") paid++;
      if (e.kind === "move" && e.seat === "You" && e.move === "fold") folds++;
      assert(e.kind !== "money_spent" && e.kind !== "move_refused");
    }
    if (!before) return;
    for (const m of w.hands.moves) {
      log("move", m);
      assert(m.do === "thing" && ["ranking_card.pickup", "buy.card", "stare.start", "stare.end"].includes(m.name));
    }
    assert(!w.game.happenings.some(e => e.kind === "move" || e.kind === "ante_paid") && state() === before);
    assert(w.things.list.filter(g => g.id === id).length === 1 && w.things.list.includes(t) && t.owner === "You");
    if (!observing) return;
    if (armed) reach = Math.max(reach, dist(w.hands.right.wrist.p, shoulderOf("right")));
    if (Math.hypot(t.p[0], t.p[2]) > TABLE.radius || !insideReach([t.p[0], t.p[2]])) {
      if (exit < 0) { exit = tick; log("first exit", snapshot()); }
      if (!t.heldBy && freeExit < 0) { freeExit = tick; log("free exit", snapshot()); }
    }
    if (open && launch < 0 && !t.heldBy) { launch = tick; log("release", snapshot()); }
    if (launch >= 0 && floor < 0 && !t.heldBy && t.where === "air" && !t.data.path && t.v[0] > 0 && t.p[0] > was[0]) lateral = true;
    if (t.where === "floor" && floor < 0) { floor = tick; log("floor", snapshot()); }
    for (const e of w.things.happened) if (e.id === id && e.what === "came_back") {
      returns++;
      man = e.on as ManName;
      source = [...e.at];
      pickup = tick;
      leaves = Number(t.data.pathT0);
      log("cue", { e, data: t.data, k, home, headProxy: [visible(source), visible(home)] });
    }
    if (pickup >= 0 && t.where === "air" && flight < 0) { flight = tick; log("toss back", snapshot()); }
    if (man && w.tick <= leaves + 1) {
      const s = w.men[man], h = s.handback;
      log("cue state", [man, h?.id, h?.share, !!h?.rest]);
      if (w.tick % k === 0) {
        const pose = linePoseAt(w, man, w.tick, k);
        log("puppet", { man, target: h?.at, item: t.p, lookAt: s.lookAt, lookPoint: s.lookPoint,
          gazeGap: dist(s.lookPoint, t.p), handR: s.handR, pose: pose?.id, R: pose?.R,
          targetGap: pose && dist(pose.R.at, t.p), action: s.action, line: s.lineId, busy: s.busyUntil,
          freeR: handFree(s, "R"), gestureFree: gestureFree(s, w.tick), carried: s.carried,
          gesture: s.gesture, inbox: s.inbox.map(r => r.action), queue: s.queue?.length, awaits: s.awaits?.length,
          speaking: w.talk.speaking.filter(l => l.speaker === man && l.startTick <= w.tick && l.endTick > w.tick).map(l => l.cutTick) });
      }
    }
    if (exit >= 0 && landed < 0) {
      log("path", [t.where, t.heldBy, t.p, visible(source ?? t.p), visible(home), !!t.data.path]);
      if (atHome()) {
        landed = tick;
        log("stable", { ...snapshot(), was, wasClear, proxy: [visible(was), visible(home)] });
        if (!returns) assert(prior === "floor" && wasClear && !visible(was) && !visible(home));
      }
    }
  };
  const wait = (ok: () => boolean, cap = 600) => {
    for (let i = 0; i < cap && !ok(); i++) step();
    assert(ok(), JSON.stringify(snapshot()));
  };
  const play = (...steps: ScriptStep[]) => { hands.add(steps); step(); wait(() => hands.idle()); };
  const move = (to: Vec3, n: number) => {
    const from = offset;
    for (let i = 1; i <= n; i++) { offset = lerp3(from, to, i / n); step(); }
  };
  const carry = (p: Vec3, n: number) => move(add(offset, sub(p, t.p)), n);
  wait(() => pending() === "You:ante");
  before = state();
  log("ante", { before, home, id, limit, k, bound: BOUND.reachM });
  play({ do: "take", hand: "right", thing: id });
  assert.equal(t.heldBy, "right", JSON.stringify(snapshot()));
  armed = observing = true;
  carry([0.22, 0.93, 0.82], 26);
  carry([0.22, 0.56, 0.95], 18);
  for (let i = 1; i <= 6; i++) {
    if (i <= 5) assert.equal(t.heldBy, "right", JSON.stringify(snapshot()));
    offset = add(offset, [0.02, 0, 0]);
    if (i === 5) { open = true; hands.add([{ do: "drop", hand: "right" }]); }
    step();
    log("stroke", { i, open, ...snapshot() });
  }
  wait(() => hands.idle());
  open = armed = false;
  move([offset[0], offset[1] + 0.38, offset[2]], 17);
  move([0, 0.1, 0], 30);
  play({ do: "rest", hand: "right" });
  move([0, 0, 0], 24);
  log("withdrawn", snapshot());
  assert(lateral && launch === freeExit && exit < freeExit && floor > launch && reach <= BOUND.reachM, JSON.stringify(snapshot()));
  if (pickup < 0 && landed < 0 && t.where === "floor" && t.asleep && !insideReach([t.p[0], t.p[2]]) &&
    !footprintOf(t).some(insideReach) && (["Donnie", "Sal", "Vince"] as const).every(m =>
      Math.hypot(t.p[0] - SEATS[m].at[0], t.p[2] - SEATS[m].at[1]) >
        config.seat.vinceStandingM * config.seat.heightsRelativeToVince[m] + radius)) {
    const from = head;
    for (let i = 1; i <= 36; i++) { head = qSlerp(from, qAxis([1, 0, 0], 1.32), i / 36); step(); }
  }
  wait(atHome);
  assert(returns === 1 && man === "Donnie" && pickup >= floor && flight > pickup && landed > flight &&
    landed - exit <= limit && grabNear(w.things, t.p) === id, JSON.stringify(snapshot()));
  observing = false;
  play({ do: "take", hand: "left", thing: id });
  assert.equal(t.heldBy, "left");
  log("reuse", snapshot());
  play({ do: "put", hand: "left", at: [home[0], home[2]] }, { do: "rest", hand: "left" });
  wait(() => t.where === "table" && t.asleep && !t.heldBy);
  log("replaced", { p: t.p, home, state: state() });
  before = "";
  const ante = () => play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  const first = w.game.view!.handNumber;
  ante();
  wait(() => pending() === "You:turn", 6000);
  play(...scriptFor(config, tablePort, w, { do: "cards_past_line", cards: [] }, false)!);
  wait(() => pending() === "You:ante", 30000);
  ante();
  wait(() => rows.filter(r => r === "deal_done").length === 2 &&
    handOf(w.things, "You").filter(g => g.asleep && g.where === "table").length === 5 &&
    potOf(w.things).every(g => g.asleep), 6000);
  const unique = new Set(SEAT_NAMES.flatMap(s => handOf(w.things, s).map(g => g.id))).size;
  log("next deal", { rows, paid, folds, unique, first, next: w.game.view!.handNumber, state: state(), skipped: hands.skipped });
  expect(rows).toEqual(["deal_done", "pot_pushed", "hand_ended", "deal_done"]);
  expect([paid, folds, unique]).toEqual([2, 1, 20]);
  expect(w.game.view!.handNumber).toBe(first + 1);
  for (const s of SEAT_NAMES) {
    expect(worthOf(moneyOf(w.things, s))).toBe(w.game.view!.seats[s].stacks);
    expect(handOf(w.things, s)).toHaveLength(5);
  }
  expect(worthOf(potOf(w.things))).toBe(w.game.view!.potStacks);
  expect(hands.skipped).toEqual([]);
});
