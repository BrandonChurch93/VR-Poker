import assert from "node:assert/strict";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type Quat, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, qAxis, qMul, qSlerp, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { BOUND } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { sight } from "../../src/scenes/table/acts";
import { handOf } from "../../src/scenes/table/cards";
import { kindOf } from "../../src/scenes/table/kinds";
import { insideReach, SEATS, SEAT_NAMES, TABLE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { grabNear } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });

for (const mode of ["watched", "early", "blocked", "near"] as const) {
  it("seated guide drop: " + mode, () => {
    const night = startNight({ preset: "night.later", seed: 1987, byHands: true, mode: "live", autoplay: false });
    const { engine } = night, w = engine.world;
    const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
    const id = "house_card";
    const t = w.things.list.find(g => g.id === id)!;
    const home: Vec3 = [...t.p];
    const radius = Math.hypot(...kindOf(id).size) / 2;
    const limit = Math.round(config.shop.returnSeconds * engine.ctx.clock.tickHz);
    let offset: Vec3 = [0, 0, 0], head: Quat = qAxis([1, 0, 0], -0.24);
    let open = false;
    // Only the controller poses, trigger, squeeze and head enter the game.
    const source = headsetSource((tick, world) => {
      const a = hands.at(tick, world);
      const left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
      right.grip.p = add(right.grip.p, offset);
      if (open) right.trigger = right.squeeze = 0;
      return { head: { p: a.head.p, q: head }, left: { ...left, joints: null }, right: { ...right, joints: null } };
    }, stillInputs(0, config));
    night.setSource(source);
    const pending = () => w.game.pending?.actor + ":" + w.game.pending?.what;
    const state = () => JSON.stringify([pending(), w.game.view!.potDollars,
      worthOf(potOf(w.things)), SEAT_NAMES.map(s => [w.game.view!.seats[s].dollars, worthOf(moneyOf(w.things, s))])]);
    let before = "", exit = -1, floor = -1, pickup = -1, flight = -1, landed = -1, rest = -1;
    let reach = 0, peak = 0, armed = false, returns = 0, paid = 0, folds = 0;
    const rows: string[] = [];
    const atHome = () => dist(t.p, home) < 1e-5 && t.where === "table" && t.asleep && !t.data.path && !t.heldBy;
    const outside = (p: Vec3) => sight(w.hands.head)!.outside(...p, radius);
    const step = () => {
      const tick = w.tick, was: Vec3 = [...t.p];
      engine.step(1);
      for (const e of w.game.happenings) {
        if (["pot_pushed", "hand_ended", "deal_done"].includes(e.kind)) rows.push(e.kind);
        if (e.kind === "ante_paid" && e.seat === "You") paid++;
        if (e.kind === "move" && e.seat === "You" && e.move === "fold") folds++;
        assert(e.kind !== "money_spent");
      }
      if (!before) return;
      if (w.hands.moves.length) console.log(mode, tick, JSON.stringify(w.hands.moves));
      for (const m of w.hands.moves) {
        expect.soft(m.do, "unexpected action " + tick).toBe("thing");
        if (m.do === "thing") expect.soft(["buy.card", "stare.start", "stare.end"]).toContain(m.name);
      }
      assert(!w.game.happenings.some(e => e.kind === "move" || e.kind === "money_spent"), "bet or spend " + tick);
      assert(state() === before, JSON.stringify([tick, before, state()]));
      assert(w.things.list.filter(g => g.id === id).length === 1 && t.owner === "You");
      if (!armed) return;
      if (t.heldBy === "right" || open) reach = Math.max(reach, dist(w.hands.right.wrist.p, shoulderOf("right")));
      if (exit < 0 && Math.hypot(t.p[0], t.p[2]) > TABLE.radius) exit = tick;
      if (t.where === "floor" && floor < 0) {
        floor = tick;
        console.log(mode, "floor", tick, t.p);
      }
      if (t.where === "floor" && t.asleep && rest < 0) rest = tick;
      if (t.where === "man" && pickup < 0) pickup = tick;
      if (pickup >= 0 && t.where === "air" && flight < 0) flight = tick;
      for (const e of w.things.happened) if (e.id === id && e.what === "came_back") {
        console.log(mode, "handback", tick, e.on, e.at);
        returns++;
      }
      if (pickup >= 0) peak = Math.max(peak, dist(t.p, was));
      if (exit >= 0 && landed < 0 && atHome()) {
        landed = tick;
        if (mode !== "near") assert(outside(was) && outside(home), "visible recovery " + tick);
        console.log({ mode, exit, floor, rest, pickup, flight, landed, reach, peak, returns });
      }
    };
    const hold = (n: number) => { for (let i = 0; i < n; i++) step(); };
    const wait = (ok: () => boolean, cap = 600) => {
      for (let i = 0; i < cap && !ok(); i++) step();
      assert(ok(), JSON.stringify({ mode, tick: w.tick, pending: pending(), p: t.p, where: t.where,
        held: t.heldBy, right: w.hands.right.holds, exit, floor, rest, pickup, flight, landed, rows }));
    };
    const play = (...steps: ScriptStep[]) => { hands.add(steps); step(); wait(() => hands.idle()); };
    const move = (to: Vec3, n: number) => {
      const from = offset;
      for (let i = 1; i <= n; i++) { offset = lerp3(from, to, i / n); step(); }
    };
    const carry = (p: Vec3, n: number) => move(add(offset, sub(p, t.p)), n);
    const turn = (angle: number, n = 36, yaw = 0) => {
      const from = head, to = qMul(qAxis([0, 1, 0], yaw), qAxis([1, 0, 0], angle));
      for (let i = 1; i <= n; i++) { head = qSlerp(from, to, i / n); step(); }
    };
    wait(() => pending() === "You:ante");
    before = state();
    play({ do: "take", hand: "right", thing: id });
    assert.equal(t.heldBy, "right", JSON.stringify([t.p, w.hands.right.holds, hands.skipped]));
    armed = true;
    carry([0.22, 0.93, 0.82], 26);
    carry([0.22, 0.56, 0.95], 18);
    if (mode === "early") turn(1.32);
    if (mode !== "near") carry([0.22, 0.56, 1.25], 6);
    assert.equal(t.heldBy, "right");
    console.log(mode, "release", w.tick, t.p, w.hands.right.wrist.p, reach);
    open = true;
    if (mode !== "near") offset = add(offset, [0, 0, 0.035]);
    play({ do: "drop", hand: "right" });
    open = false;
    console.log(mode, "released", w.tick, t.p, t.v, t.where);
    move([offset[0], offset[1] + 0.38, offset[2]], 17);
    // Withdraw above the rim; don't rap the felt on the way to rest.
    move([0, 0.1, 0], 30);
    play({ do: "rest", hand: "right" });
    move([0, 0, 0], 24);
    console.log(mode, "after rest", w.tick, t.p, t.where, reach, exit, floor, rest, pickup);
    expect.soft(reach).toBeLessThanOrEqual(BOUND.reachM);
    assert(exit > 0 && floor > exit);
    if (mode === "near") {
      wait(atHome);
      assert(pickup >= floor && flight > pickup && landed > flight && landed - exit <= limit);
      assert(peak <= 0.06 && returns === 1);
    } else {
      if (mode === "early") {
        wait(atHome);
        assert(rest === -1, "missed the first hidden settled tick");
      }
      else {
        wait(() => rest >= 0);
        const far: Vec3 = [...t.p];
        assert(!insideReach([far[0], far[2]]));
        for (const m of ["Vince", "Donnie", "Sal"] as const) {
          assert(Math.hypot(far[0] - SEATS[m].at[0], far[2] - SEATS[m].at[1]) >
            config.seat.vinceStandingM * config.seat.heightsRelativeToVince[m] + radius);
        }
        hold(limit + 1);
        assert(outside(far) && !outside(home) && t.where === "floor");
        if (mode === "watched") {
          turn(-0.4, 60, -2.62);
          hold(20);
          assert(!outside(far) && outside(home) && t.where === "floor");
          console.log("source in view, home behind", w.tick, far, home);
          turn(-0.24, 60);
        } else {
          const die = w.things.list.find(g => g.id === "dice.0")!;
          play({ do: "take", hand: "left", thing: die.id }, { do: "put", hand: "left", at: [home[0], home[2]] },
            { do: "rest", hand: "left" });
          wait(() => die.asleep);
          console.log("blocker", die.p);
          assert(dist(die.p, home) < 0.05);
          turn(1.32);
          hold(20);
          assert(outside(far) && outside(home) && t.where === "floor");
          turn(-0.24);
          play({ do: "take", hand: "left", thing: die.id }, { do: "put", hand: "left", at: [0.31, 0.338] },
            { do: "rest", hand: "left" });
        }
        assert.deepEqual(t.p, far);
        turn(1.32);
        wait(atHome);
      }
      turn(-0.24);
      assert(returns === 0 && landed > floor);
    }
    assert(atHome() && grabNear(w.things, t.p) === id);
    armed = false;
    play({ do: "take", hand: "left", thing: id });
    assert.equal(t.heldBy, "left");
    play({ do: "put", hand: "left", at: [home[0], home[2]] }, { do: "rest", hand: "left" });
    wait(() => t.where === "table" && t.asleep && !t.heldBy);
    before = "";
    if (mode === "watched") {
      const ante = () => play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
      const first = w.game.view!.handNumber;
      const turnToPlay = () => pending() === "You:turn";
      ante();
      wait(turnToPlay, 6000);
      play(...scriptFor(config, tablePort, w, { do: "cards_past_line", cards: [] }, false)!);
      wait(() => pending() === "You:ante", 30000);
      ante();
      wait(() => rows.filter(r => r === "deal_done").length === 2 &&
        handOf(w.things, "You").filter(g => g.asleep && g.where === "table").length === 5 &&
        potOf(w.things).every(g => g.asleep), 6000);
      expect(rows).toEqual(["deal_done", "pot_pushed", "hand_ended", "deal_done"]);
      expect([paid, folds]).toEqual([2, 1]);
      expect(new Set(SEAT_NAMES.flatMap(s => handOf(w.things, s).map(g => g.id))).size).toBe(20);
      expect(w.game.view!.handNumber).toBe(first + 1);
      for (const s of SEAT_NAMES) {
        expect(worthOf(moneyOf(w.things, s))).toBe(w.game.view!.seats[s].stacks);
        expect(handOf(w.things, s)).toHaveLength(5);
      }
      expect(worthOf(potOf(w.things))).toBe(w.game.view!.potStacks);
      console.log("next deal", w.tick, rows, state());
    }
    expect(hands.skipped).toEqual([]);
  });
}
