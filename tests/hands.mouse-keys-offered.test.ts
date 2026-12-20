// Seed 5, live seat, same two showdowns and early release as page.bust.
// No scene edits, synthetic offers, preset money, scripted hands or forced grips.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { seatEyes } from "../src/core/headset";
import type { Inputs, Vec3 } from "../src/core/world";
import { clearances, underFelt } from "../src/hands/bench";
import { add, dist, lerp3, qSlerp, rot, sub } from "../src/hands/math";
import { pokerKeys } from "../src/hands/shortcuts";
import { shoulderFor, shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { mouseHands, mouseTakesKey } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table/kinds";
import { depthBetween, footprintOf } from "../src/scenes/table/landing";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";
import { cardsFault } from "../tools/lib/gate-night";

beforeAll(async () => { await readTheList(); });

it.each(["stake", "home", "stationary then bet"])("early ring beyond the ashtray: %s", action => {
  const n = startNight({ preset: "night.first", mode: "live", seed: 5, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  const shortcuts = pokerKeys(), pressed: string[] = [];
  // Same two input routes as main.ts and capture/api.ts.
  n.setSource({ name: "mouse", at(tick, world) {
    const a = mouse.at(tick, world);
    return pressed.length ? { ...a, presses: [...a.presses, ...pressed.splice(0)] } : a;
  } });
  function key(k: string) {
    const code = "Key" + k.toUpperCase();
    if (mouseTakesKey(w, code, false)) {
      for (const down of [true, false]) mouse.push(w.tick, { type: "key", code, down });
    } else {
      const press = shortcuts.press(w, k);
      assert(press);
      pressed.push(press);
    }
  }
  const ring = () => w.things.list.find(t => t.kind === "keys")!;
  const pending = () => w.hands.reading.find(m => m.input.do === "stake_keys");
  const hz = config.clock.tickHz, commit = Math.round(config.game.commitSeconds * hz);
  const arm = SLEEVE.upperArmM + SLEEVE.forearmM, eyes = seatEyes(config);
  const seats = ["You", "Sal", "Vince", "Donnie"] as const;
  const previous = new Map<string, Vec3>();
  const faults = new Map<string, { first: number; last: number; count: number; worst: number; at: number }>();
  function limit(name: string, value: number, max: number) {
    if (value <= max) return;
    const label = (second ? "offer " : "early ") + name;
    const f = faults.get(label) ?? { first: w.tick, last: w.tick, count: 0, worst: value, at: w.tick };
    f.count++; f.last = w.tick;
    if (value > f.worst) { f.worst = value; f.at = w.tick; }
    faults.set(label, f);
  }
  let reach = 0, drawn = 0, speed = 0, leanSpeed = 0, gap = Infinity, under = 0, separation = 0;
  let checking = false, down = false, second = false, caught = -1, released = -1, rest = -1;
  const stakes: number[] = [], accepted: number[] = [];
  let wantsBet = action === "stake", returning = false;
  let oldRing: Pick<ReturnType<typeof ring>, "p" | "q"> | undefined;
  function motion(label: string, pose: Inputs | typeof w.hands) {
    const hands = "hands" in pose ? pose.hands : pose;
    const lean = sub(pose.head.p, eyes);
    for (const part of ["head", "left", "right"] as const) {
      const p = part === "head" ? pose.head.p : hands[part].wrist.p;
      const before = previous.get(label + part);
      if (before) {
        const v = dist(p, before) * hz;
        limit(label + " " + part + " speed", v, part === "head" ? 0.7 : 2.2);
        if (part === "head") leanSpeed = Math.max(leanSpeed, v);
        else speed = Math.max(speed, v);
      }
      previous.set(label + part, [...p]);
      if (part !== "head") {
        limit(label + " " + part + " reach", dist(p, add(shoulderOf(part, config), lean)), arm);
        limit(label + " " + part + " drawn", dist(p, shoulderFor(part, { ...hands[part].wrist, lean, withHead: true })), arm);
        reach = Math.max(reach, dist(p, add(shoulderOf(part, config), lean)));
        drawn = Math.max(drawn, dist(p, shoulderFor(part, { ...hands[part].wrist, lean, withHead: true })));
      }
    }
  }
  function step(count: number) {
    for (let i = 0; i < count; i++) {
      const t = w.tick;
      engine.step(1);
      const view = w.game.view!, deck = w.things.list.filter(g => g.kind === "card");
      assert(!w.hands.autoplay && w.mode === "live");
      assert.equal(deck.length, 52);
      assert.equal(new Set(deck.map(g => g.id)).size, 52);
      assert.equal(new Set(deck.map(g => g.data.index)).size, 52);
      const fault = cardsFault(w);
      assert(!fault, String(fault) + " " + t);
      assert.equal(view.totalDollars, 800);
      assert.equal(seats.reduce((s, id) => s + view.seats[id].dollars, view.potDollars), 800);
      assert.equal(seats.reduce((s, id) => s + worthOf(moneyOf(w.things, id)), worthOf(potOf(w.things))), 80);
      for (const m of w.hands.moves) if (m.do === "stake_keys") stakes.push(t);
      for (const e of w.game.happenings) {
        if (e.kind === "keys_staked") accepted.push(t);
        if (e.kind === "move_refused") assert.fail("refusal at " + t);
      }
      if (!checking) continue;
      const k = ring();
      motion("raw", engine.lastInputs!);
      motion("solved", w.hands);
      const g = clearances(w);
      gap = Math.min(gap, g.hands, g.head);
      under = Math.max(under, underFelt(w, { port: tablePort }));
      limit("collision", -Math.min(g.hands, g.head), 0);
      limit("under felt", underFelt(w, { port: tablePort }), 1e-6);
      for (const tray of w.things.list.filter(v => v.kind === "ashtray")) {
        const height = (kindOf(k.kind).size[1] + kindOf(tray.kind).size[1]) / 2;
        // Check the swept return, not just a clear pickup and a clear landing.
        const steps = oldRing ? Math.max(1, Math.ceil(dist(oldRing.p, k.p) / 0.002)) : 1;
        for (let j = 1; j <= steps; j++) {
          const p = oldRing ? lerp3(oldRing.p, k.p, j / steps) : k.p;
          if (Math.abs(p[1] - tray.p[1]) >= height) continue;
          const q = oldRing ? qSlerp(oldRing.q, k.q, j / steps) : k.q;
          limit("ashtray", depthBetween(footprintOf({ ...k, p, q }), footprintOf(tray)), 1e-6);
        }
      }
      oldRing = { p: [...k.p], q: [...k.q] };
      if (returning) assert(!pending(), "a stationary press started a stake at " + t);
      if (k.heldBy !== null) {
        assert.equal(k.heldBy, "left");
        assert.equal(w.hands.left.holds, k.id);
        const wrist = w.hands.left.wrist, local = moreOf(w).left.thingInHand!;
        separation = Math.max(separation, dist(add(wrist.p, rot(wrist.q, local.p)), k.p));
        limit("grip", dist(add(wrist.p, rot(wrist.q, local.p)), k.p), 1e-6);
        assert(!pending());
        if (second) {
          assert.equal(released, -1);
          if (caught < 0) caught = t;
        }
      } else if (second && caught >= 0 && released < 0) {
        assert(!down, "lost grip " + t);
        released = t;
      }
      if (released >= 0 && rest < 0 && k.where === "table" && k.asleep && !k.data.path) rest = t;
      const due = wantsBet && rest >= 0 ? rest + commit : Infinity;
      const paid = t >= due;
      assert.equal(stakes.length, Number(paid), "moves " + t);
      assert.equal(accepted.length, Number(paid), "game " + t);
      assert.equal(view.player.hasKeys, !paid, "player " + t);
      assert.equal(k.owner, paid ? null : "You", "owner " + t);
      if (paid) assert.equal(k.data.spot, "pot");
      if (rest >= 0 && t < due && wantsBet) {
        assert.equal(pending()?.sinceTick, rest);
        assert.equal(pending()?.commitTick, due);
      }
    }
  }
  function next(what: string) {
    const limit = w.tick + 8000;
    do { step(1); } while (w.game.pending?.actor !== "You" && w.tick < limit);
    assert.equal(w.game.pending?.actor, "You");
    assert.equal(w.game.pending.what, what);
  }
  let x = 0, y = 0;
  function point(p: Vec3) {
    const q = mouse.screenOf(p);
    assert(q && q.every(a => Math.abs(a) <= 1));
    for (let i = 1; i <= 5; i++) mouse.push(w.tick, {
      type: "move", x: x + (q[0] - x) * i / 5, y: y + (q[1] - y) * i / 5,
    });
    [x, y] = q;
  }
  function carry(target: Vec3) {
    point(ring().p); step(20);
    down = true; mouse.push(w.tick, { type: "down" }); step(92);
    assert.equal(ring().heldBy, "left");
    const start = [...ring().p] as Vec3;
    point(target); step(135);
    assert.equal(ring().heldBy, "left");
    assert(dist(start, ring().p) > 0.02, "no drag");
  }
  function up() { down = false; mouse.push(w.tick, { type: "up" }); }
  const across: Vec3 = [0, config.seat.tableHeightM, 0.1];
  for (const hand of [1, 2]) {
    next("ante"); key("a");
    for (const k of "bbdbbs") {
      next(k === "b" ? "turn" : k === "d" ? "draw" : "show");
      if (hand === 2 && k === "s") { checking = true; carry(across); }
      key(k);
    }
  }
  step(1380);
  assert.equal(w.game.view!.stage, "none");
  assert.equal(ring().heldBy, "left");
  up(); step(46);
  assert.equal(w.game.view!.stage, "none");
  assert(ring().heldBy === null && ring().asleep && pending());
  assert(Math.hypot(ring().p[0], ring().p[2]) < 0.16);
  next("stake_keys"); step(200);
  assert.equal(w.game.view!.stage, "keys_offer");
  assert(tablePort.pastTheLine(w).keys && !pending() && !stakes.length);
  assert(w.things.list.some(t => t.kind === "ashtray" && t.p[2] > ring().p[2]));
  second = true;
  if (action === "stationary then bet") {
    returning = true;
    point(ring().p); step(20);
    down = true; mouse.push(w.tick, { type: "down" }); step(92);
    assert.equal(ring().heldBy, "left");
    const opened = w.tick;
    up(); step(210);
    assert(caught >= 0 && caught < opened && released >= opened && rest >= released);
    assert(ring().heldBy === null && ring().asleep && ring().where === "table");
    assert(!tablePort.keysOverLine!(w) && !pending() && !stakes.length);
    assert.equal(w.game.view!.stage, "keys_offer");
    assert(dist(w.hands.head.p, eyes) < 1e-6);
    console.log({ caught, opened, released, rest, recovered: ring().p });
    returning = false;
    caught = released = rest = -1;
    wantsBet = true;
  }
  carry(wantsBet ? across : [-0.39, config.seat.tableHeightM, 0.2]);
  const at = w.tick;
  up(); step(230);
  assert(caught >= 0 && caught < at && released >= at && rest >= released);
  assert.equal(ring().heldBy, null);
  assert.deepEqual(stakes, wantsBet ? [rest + commit] : []);
  assert.deepEqual(accepted, stakes);
  if (action === "home") {
    assert(ring().asleep && ring().where === "table" && !tablePort.keysOverLine!(w) && !pending());
    assert.equal(w.game.view!.stage, "keys_offer");
  }
  console.log({ action, caught, at, released, rest, stakes, reach, drawn, speed, leanSpeed, gap, under, separation });
  console.log(JSON.stringify(Object.fromEntries(faults)));
  assert.equal(faults.size, 0, JSON.stringify(Object.fromEntries(faults)));
  assert(reach <= arm && drawn <= arm && speed <= 2.2 && leanSpeed <= 0.7);
  assert(gap >= 0 && under <= 1e-6 && separation <= 1e-6);
}, 120_000);
