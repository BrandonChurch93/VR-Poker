// TWO THINGS OF SAL'S PUPPET STEP FOUND ON THE JOINED STAGE (Dec 15, 2026).
// 1. The shop's builder (stage 5e8e190f, night.later seed 1987): a thing done to Sal while he serves began his
//    answer, and his serve began again from its first step on the same puppet step: his drawn crown went 140 mm in
//    one tick, his action "serve" before and after. A reaction does not begin in a serve; he looks.
// 2. The sound's builder (the gag temper.sal.3): the fine's money_spent came on the step of the third thing done,
//    his answer began and "take the money" never came. Money handed to him is taken.
//    Dec 16, 2026 (the lead's B8272: the take is begun at his next free moment, for a stack the table has marked):
//    the take is his own reach over the felt (src/scenes/sal/built/fine.ts) and begins on the puppet step his
//    answer to the thing is over, not on the step that reads the fine; tests/men.salfine has the take itself.
// Ticks are counted; nothing waits on wall time.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Vec3, type World } from "../src/core/world";
import { presetOfGag } from "../src/shop/gags";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { readTheList } from "../src/sound/testing/listread";
import { createRandom } from "../src/core/random";
import { scriptedHands } from "../src/hands/sources/scripted";
import { realTablePort, tablePort } from "../src/hands/table-port";
import { grabbable, gripPointOf, HAND, hold, reachOf, sayGrabbed } from "../src/scenes/table/queries";
import { controllerHands, GRIP_TO_WRIST, type ControllerState } from "../src/hands/sources/controllers";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { scriptFor } from "../src/hands/player-script";
import { add, dist, lerp3, rot, sub } from "../src/hands/math";
import { headLean, shoulderOf, SLEEVE } from "../src/hands/sleeve";

// B11992. Two attempts at the same fine are heard once. An empty close
// at its landing place before it gets there is not an attempt at all.
for (const mode of ["both", "lost left", "lost right", "landing"] as const) {
  it("Sal's moving fine through the next real ante: " + mode, async () => {
    await readTheList();
    const { engine } = startNight({ preset: presetOfGag("temper.sal.3") }), w = engine.world;
    const miss = mode === "landing", id = "stack.You.14", stake = miss ? "stack.You.12" : "stack.You.13";
    const close = { left: 876, right: miss ? -1 : mode === "both" ? 876 : 880 };
    const ease = (n: number) => { const u = Math.max(0, Math.min(1, n)); return u * u * (3 - 2 * u); };
    const log: unknown[] = [], faults: unknown[] = [], lost: unknown[] = [];
    let held: string | null = null, balance = 200, longest = 0;
    while (w.tick < 540) engine.step(1);
    const step = () => {
      engine.step(1);
      const k = w.tick, dollars = w.game.view!.seats.You.dollars;
      if (dollars !== balance) log.push([k, balance = dollars]);
      for (const row of w.things.owed ?? []) if (row.since === k - 1) log.push([k, row.n, row.stacks, row.spent]);
      for (const row of w.things.owedTakes ?? []) if (row.tick === k - 1)
        log.push([k, row.n, row.to, row.things, row.left, w.things.owed?.length]);
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") log.push([k, e.what, e.dollars, e.to]);
        if (e.kind === "thing_done" && e.name.startsWith("hands.grab.")) log.push([k, e.name]);
        if (e.kind === "ante_paid" && e.seat === "You") log.push([k, "ante", e.dollars]);
      }
      if (k <= 800) return;
      const cash = w.things.list.find(t => t.id === id)!;
      for (const e of w.things.happened) if (e.what === "grabbed") {
        log.push([k, e.id, e.on]);
        expect(e.at).toEqual(drawnOnMove(w, cash, k - 1)?.p);
      }
      for (const s of ["left", "right"] as const) {
        const h = w.hands[s], m = w.hands.more[s];
        longest = Math.max(longest, dist(h.wrist.p, add(shoulderOf(s, config), headLean(w, config)!)));
        if (!h.tracked || m.recoveryStep) lost.push([k, s, h.tracked]);
        if (h.holds !== w.things.handWas[s].holds || (w.things.list.find(t => t.heldBy === s)?.id ?? null) !== h.holds ||
            (h.holds && (s !== "left" || h.holds !== stake)) || w.hands.more.knocks?.length ||
            (k < 1736 && (h.grip || h.gripBlend || m.thing || m.thingInHand || m.thingFrom || m.stage || m.stackPickup)))
          faults.push([k, s, h.holds]);
        if (k !== close[s] + 1) continue;
        const shown = drawnOnMove(w, cash, k - 1)!, point = gripPointOf(h.wrist);
        expect([shown.part, m.closedAt, h.holds, cash.heldBy, cash.owner]).toEqual(["rides", k - 1, null, null, "Sal"]);
        expect(reachOf({ ...cash, p: shown.p, q: shown.q }, point) <= HAND.grabRadiusM).toBe(!miss);
        expect(reachOf(cash, point) <= HAND.grabRadiusM).toBe(miss);
      }
      if (w.hands.left.holds !== held) log.push([k, held = w.hands.left.holds]);
    };
    while (w.tick < 800) step();
    const start = structuredClone({ head: w.hands.head.p, left: w.hands.left.wrist.p, right: w.hands.right.wrist.p });
    const rest = scriptedHands(config, tablePort, createRandom(2), [], { fingersOnly: true }).at(0, w);
    engine.setSource(controllerHands(k => {
      const a = ease((k - 800) / 73), b = ease((k - 922) / 78);
      const hand = (s: "left" | "right"): ControllerState => {
        if (k === 878 && mode === "lost " + s) return { grip: null, trigger: 0, squeeze: 0 };
        // Recorded approach. Turn the landing wrist away from Vince's glass.
        const yaw = miss && s === "left" ? Math.PI / 2 * a * (1 - b) : 0;
        const goal: Vec3 = miss ? s === "left" ? [-.26008748, .875, -.20271613] : [-.025, 1, .34] :
          [-.27617394 + (s === "left" ? -.046 : .046), .907, -.07238578];
        const p = lerp3(lerp3(start[s], goal, a), rest.hands[s].wrist.p, b);
        p[1] += .13 * (Math.sin(Math.PI * a) + Math.sin(Math.PI * b));
        const on = k >= close[s] && k < close[s] + 3 ? 1 : 0;
        return { grip: { p: [p[0] + .01 * Math.sin(yaw), p[1] - .02, p[2] - .08 + .01 * Math.cos(yaw)],
          q: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)] }, trigger: on, squeeze: on };
      };
      return { head: { p: lerp3(lerp3(start.head, [-.225, 1.2, .12], a), rest.head.p, b), q: [0, 0, 0, 1] },
        left: hand("left"), right: hand("right") };
    }, stillInputs(800, config)));
    while (w.tick < 1736) step();
    expect(log).toEqual([[545, 190], [545, "fine", 10, "Sal"], [546, 1, 1, 544], [797, 1, "Sal", [id], 0, 0],
      ...miss ? [] : [[877, id, "Sal"], ...mode === "both" ? [[877, id, "Sal"], [878, "hands.grab.money.sal"]] :
        [[878, "hands.grab.money.sal"], [881, id, "Sal"]], [1433, 180], [1433, "fine", 10, "Sal"],
        [1434, 2, 1, 1432], [1557, 2, "Sal", ["stack.You.12"], 0, 0]]]);
    expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
    // Use only controller poses and fingers from the legal ante: no holds, named destinations or presses.
    log.length = 0;
    const lines = scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false, [])!;
    const play = scriptedHands(config, tablePort, createRandom(2), [...lines, { do: "wait", seconds: 3 }], { fingersOnly: true });
    engine.setSource(controllerHands((k, world) => {
      const t = k - 1736, frame = play.at(t, world);
      const hand = (s: "left" | "right"): ControllerState => {
        const h = frame.hands[s], q = h.wrist.q;
        return { grip: { p: sub(h.wrist.p, rot(q, GRIP_TO_WRIST)), q }, trigger: h.pinch,
          squeeze: Math.max(0, Math.min(1, (h.curl[2] - .3) / .65)) };
      };
      return { head: { p: lerp3(frame.head.p, [.04, 1.2, .52], ease(Math.min(t / 60, (170 - t) / 52))), q: [0, 0, 0, 1] },
        left: hand("left"), right: hand("right") };
    }, stillInputs(1736, config)));
    const paid = miss ? 1921 : 1923;
    while (w.tick < paid + 66) step();
    expect(log).toEqual([[1775, stake], [paid - 77, null], [paid, miss ? 180 : 170], [paid, "ante", 10]]);
    expect([w.things.owed, play.skipped, faults.slice(0, 3)]).toEqual([[], [], []]);
    expect(lost).toEqual(mode.startsWith("lost") ? [[879, mode.slice(5), false], [880, mode.slice(5), true]] : []);
    expect(longest).toBeLessThan(SLEEVE.forearmM + SLEEVE.upperArmM);
  });
}

// B11950: the fingers select a stack before the table verifies Sal's touch
// on this same tick. A real earlier grip wins; the receipt wins a tie.
for (const side of ["left", "right"] as const) for (const [gag, touch] of [["buy.clippers", 156], ["temper.sal.3", 796]] as const) {
  it(gag + " " + side + ": recheck the collected column on closure, one tick either side", async () => {
    await readTheList();
    const price = gag === "buy.clippers", id = "stack.You.14";
    for (const edge of [0, -1, 1]) {
      const { engine } = startNight({ preset: presetOfGag(gag) });
      const w = engine.world, port = realTablePort();
      const start = touch + edge - (side === "left" ? 38 : 50);
      while (w.tick < start) engine.step(1);
      const source = scriptedHands(config, tablePort, createRandom(2),
        [{ do: "take", hand: side, thing: id }, { do: "wait", seconds: 4 }], { fingersOnly: true });
      engine.setSource({ name: "scripted", at: (t, world) => ({ ...source.at(t - start, world), tick: t }) });
      const paid = (price ? (edge < 0 ? [12, 10, 8] : [14, 12, 10]) : [edge < 0 ? 12 : 14]).map(n => "stack.You." + n);
      const grabs: number[] = [], reactions: number[] = [], fines: number[] = [];
      const wrong: string[] = [];
      let rides = 0;
      while (w.tick < touch + 250) {
        engine.step(1);
        const k = w.tick, hand = w.hands[side], m = w.hands.more[side];
        const stack = w.things.list.find(t => t.id === id)!;
        for (const e of w.things.happened) if (e.what === "grabbed" && e.id === id && e.on === "Sal") grabs.push(k);
        for (const e of w.game.happenings) {
          if (e.kind === "thing_done" && e.name === "hands.grab.money.sal") reactions.push(k);
          if (e.kind === "money_spent" && e.what === "fine") fines.push(k);
        }
        if (k < touch) continue;
        if (k === touch) {
          expect(stack.heldBy).toBe(edge < 0 ? side : null);
          expect(port.all(w).some(t => t.id === id)).toBe(edge >= 0);
          continue;
        }
        if (k === touch + 1) {
          expect(w.things.owedTakes?.map(r => [r.tick, r.things, r.left])).toEqual([[touch, paid, 0]]);
          expect(w.things.owed).toHaveLength(0);
          if (edge === 0) expect(m.closedAt).toBe(touch);
        }
        const expected = edge < 0 ? id : edge === 0 || k === touch + 1 ? null : price ? "stack.You.8" : "stack.You.12";
        if (hand.holds !== expected || w.things.handWas[side].holds !== expected ||
            (w.things.list.find(t => t.heldBy === side)?.id ?? null) !== expected)
          wrong.push(k + ": wrong grip " + hand.holds);
        if (edge === 0 && (hand.grip || hand.gripBlend || m.thing || m.thingInHand || m.thingFrom || m.stage || m.stackPickup))
          wrong.push(k + ": ghost grip");
        if (k <= touch + 120) for (const name of paid) {
          const t = w.things.list.find(u => u.id === name)!;
          if (t.heldBy === null && drawnOnMove(w, t, k)?.part === "rides") rides++;
          if (k !== touch + 1 && k !== touch + 120) continue;
          if (grabbable(w.things, t.p).some(g => g.id === name) || port.all(w).some(g => g.id === name) ||
              port.near(w, t.p, .2, side).some(g => g.id === name) ||
              hold(structuredClone(w.things), name, side, { p: [...t.p], q: [...t.q] }))
            wrong.push(k + ": still offered " + name);
        }
        if (k === touch + 121) for (const name of paid) {
          const t = w.things.list.find(u => u.id === name)!;
          expect([t.where, t.heldBy, t.owner]).toEqual(price ? ["away", null, "You"] : ["table", null, "Sal"]);
          expect(grabbable(w.things, t.p).some(g => g.id === name)).toBe(!price);
          expect(port.all(w).some(g => g.id === name)).toBe(!price);
          expect(port.near(w, t.p, .2, side).some(g => g.id === name)).toBe(!price);
          expect(hold(structuredClone(w.things), name, side, { p: [...t.p], q: [...t.q] })).toBe(!price);
        }
      }
      expect(source.skipped).toEqual([]);
      expect(wrong.slice(0, 3), "closure edge " + edge).toEqual([]);
      expect(rides).toBe(120 * paid.length);
      // A rejected grip at the collector's touch used to cause a second
      // fine, even with empty hands. No other closing was asked for here.
      expect(grabs).toEqual([]);
      expect(reactions).toEqual([]);
      expect(fines).toEqual([]);
      expect(w.game.view!.seats.You.dollars).toBe(price ? 170 : 190);
    }
  });
}

// B11967: controller fingers, no named holds. At the high point the grip
// is in the table's reaction radius but the hands cannot pick up the stack.
for (const side of ["left", "right"] as const) for (const name of ["before", "tie", "after", "again", "his", "both", "empty", "landed"] as const) {
  it("fine receipt and empty closure: " + side + " " + name, async () => {
    await readTheList();
    const { engine } = startNight({ preset: presetOfGag("temper.sal.3") });
    const w = engine.world, id = "stack.You.14";
    const close = name === "before" ? 795 : name === "after" ? 797 : name === "landed" ? 928 : 796;
    while (w.tick < close - 75) engine.step(1);
    const cash = w.things.list.find(t => t.id === id)!;
    const p = [...cash.p], old = w.things.list.find(t => t.id === "stack.Sal.12")!.p;
    const his: Vec3 = [old[0], old[1] + .035, old[2]];
    const aim: Vec3 = name === "his" ? his : name === "empty" ? [.04, 1, .18] :
      name === "landed" ? [p[0], p[1] + .035, p[2]] : [p[0], p[1] + .07, p[2] - .012];
    engine.setSource(controllerHands(k => {
      const hand = (s: "left" | "right"): ControllerState => {
        const point = s === side ? aim : name === "both" ? his : null;
        const active = point && k >= close && !(name === "again" && k === close + 1) ? 1 : 0;
        const at: Vec3 = point ? [point[0], point[1], point[2] + .01] : [s === "left" ? -.18 : .18, .89, .56];
        return { grip: { p: at, q: [0, 0, 0, 1] }, trigger: active, squeeze: active };
      };
      return { head: { p: [-.22, 1.23, .35], q: [0, 0, 0, 1] }, left: hand("left"), right: hand("right") };
    }, stillInputs(w.tick, config)));
    const grabs: unknown[] = [], heard: number[] = [], fines: number[] = [];
    while (w.tick < close + 250) {
      engine.step(1);
      const k = w.tick, h = w.hands[side], m = w.hands.more[side];
      if (k === close) expect(cash.owner).toBe(close <= 796 ? "You" : "Sal");
      if (k === close + 1 || (name === "again" && k === close + 3)) {
        expect([m.closedAt, h.holds, h.grip, m.thing, !!m.awaitingOpen]).toEqual([k - 1, null, null, null, false]);
        if (name === "both") {
          const other = side === "left" ? "right" : "left";
          expect([w.hands.more[other].closedAt, w.hands[other].holds]).toEqual([796, null]);
        }
        if (name === "tie" || name === "after") {
          const d = drawnOnMove(w, cash, k - 1)!;
          expect(d.part).toBe("rides");
          expect(reachOf({ ...cash, p: d.p, q: d.q }, gripPointOf(h.wrist))).toBeCloseTo(.067, 4);
        }
      }
      if (k === 797) {
        expect(w.things.owedTakes?.map(r => [r.tick, r.kind, r.to, r.things, r.left])).toEqual([[796, "fine", "Sal", [id], 0]]);
        expect([cash.owner, cash.heldBy]).toEqual(["Sal", null]);
        if (name === "tie") {
          // Reader-only stress: real fines are single-row. A neighbour's
          // receipt must not excuse this ID, and an actual hold still counts.
          const row = w.things.owedTakes![0]!;
          const read = (receipts: typeof row[], held = false) => {
            const things = structuredClone(w.things);
            things.owedTakes = receipts;
            things.happened = [];
            sayGrabbed(things, { ...h, holds: held ? id : null }, null, 796);
            return things.happened.map(e => e.id);
          };
          const neighbour = { ...row, n: row.n + 1, things: ["stack.You.12"] };
          const price = { ...neighbour, kind: "purchase" as const, to: "house" as const };
          expect(read([row], true)).toEqual([id]);
          expect(read([neighbour, price])).toEqual([id]);
          expect(read([{ ...row, kind: "purchase", to: "house" }])).toEqual([id]);
          expect(read([{ ...row, tick: 795 }])).toEqual([id]);
          expect(read([{ ...row, n: row.n + 1 }])).toEqual([id]);
          expect(read([{ ...row, to: "Vince" }])).toEqual([id]);
          expect(read([price, row, neighbour])).toEqual([]);
        }
      }
      for (const e of w.things.happened) if (e.what === "grabbed") grabs.push([k, e.id, e.on]);
      for (const e of w.game.happenings) {
        if (e.kind === "thing_done" && e.name === "hands.grab.money.sal") heard.push(k);
        if (e.kind === "money_spent" && e.what === "fine") fines.push(k);
      }
    }
    const oldMoney = name === "his" || name === "both";
    const grab = oldMoney ? 797 : name === "after" ? 798 : name === "again" ? 799 : name === "landed" ? 929 : null;
    expect(grabs).toEqual(grab ? [[grab, oldMoney ? "stack.Sal.14" : id, "Sal"]] : []);
    expect(heard).toEqual(grab ? [grab + 1] : []);
    const fine = grab && name !== "landed" ? grab + 247 : null;
    expect(fines).toEqual(fine ? [fine] : []);
    expect(w.game.view!.seats.You.dollars).toBe(fine ? 180 : 190);
  });
}

// B11970: actual controller closes at independently recorded positions,
// not coordinates generated by the reader being checked. The high grip
// is 67 mm off the face, clear of the stack below even at the destination.
for (const side of ["left", "right"] as const) for (const [which, close, x, y, z, expected] of [
  ["grip", 826, -.31998930, .88938497, .20260063, "stack.You.14"],
  ["world", 826, -.26082926, .855, -.27670638, null],
  ["grip", 856, -.29337139, .90492667, -.01305425, "stack.You.14"],
  ["world", 856, -.26008748, .855, -.28271613, null],
  ["lower", 856, -.26008748, .820, -.28271613, "stack.Sal.13"],
  ["mine", 810, -.32973689, .784, .28379436, null],
  ["price", 186, -.28184371, .91211797, .17087947, null],
  ["released", 917, -.26008748, .855, -.28271613, "stack.You.14"],
] as const) {
  it("money under the fingers: " + side + " " + which + " " + close, async () => {
    await readTheList();
    const { engine } = startNight({ preset: presetOfGag(which === "price" ? "buy.clippers" : "temper.sal.3") });
    const w = engine.world, from = close - 65;
    while (w.tick < from) engine.step(1);
    const cash = w.things.list.find(t => t.id === "stack.You.14")!;
    const initial = structuredClone({ head: w.hands.head.p, left: w.hands.left.wrist.p, right: w.hands.right.wrist.p });
    const goal: Vec3 = [x, y + .02, z + .08];
    const head: Vec3 = [-.225, 1.2, Math.max(.12, Math.min(.43, goal[2] + .288))];
    engine.setSource(controllerHands(k => {
      const u = Math.min(1, (k - from) / 50), f = u * u * (3 - 2 * u);
      const state = (s: "left" | "right"): ControllerState => {
        const end: Vec3 = s === side ? goal : [head[0] + (s === "left" ? -.2 : .2), 1, head[2] + .22];
        const p = lerp3(initial[s], end, f);
        // Descend only after collection for the nearer player stack.
        if (which === "mine" && s === side) p[1] += .08 * f * Math.max(0, Math.min(1, (close - 2 - k) / 11));
        const active = s === side && k >= close && k < close + 4 ? 1 : 0;
        return { grip: { p: [p[0], p[1] - .02, p[2] - .07], q: [0, 0, 0, 1] }, trigger: active, squeeze: active };
      };
      return { head: { p: lerp3(initial.head, head, f), q: [0, 0, 0, 1] }, left: state("left"), right: state("right") };
    }, stillInputs(from, config)));
    const grabs: unknown[] = [], heard: number[] = [];
    let longest = 0;
    while (w.tick < close + 5) {
      engine.step(1);
      const k = w.tick, hand = w.hands[side], m = w.hands.more[side];
      for (const s of ["left", "right"] as const)
        longest = Math.max(longest, dist(w.hands[s].wrist.p, add(shoulderOf(s, config), headLean(w, config)!)));
      for (const e of w.things.happened) if (e.what === "grabbed") {
        grabs.push([k, e.id, e.on]);
        if (e.id === cash.id) expect(e.at).toEqual(drawnOnMove(w, cash, close)?.p ?? cash.p);
      }
      for (const e of w.game.happenings)
        if (e.kind === "thing_done" && e.name === "hands.grab.money.sal") heard.push(k);
      if (k !== close + 1) continue;
      const shown = drawnOnMove(w, cash, close), grip = gripPointOf(hand.wrist);
      expect([hand.tracked, w.hands.more.bodyWithHead, !!m.recoveryStep, m.closedAt]).toEqual([true, true, false, close]);
      expect([hand.holds, w.things.handWas[side].holds, cash.heldBy]).toEqual(which === "mine" ?
        ["stack.You.12", "stack.You.12", null] : [null, null, null]);
      expect(cash.owner).toBe(which === "price" ? "You" : "Sal");
      expect(shown?.part ?? null).toBe(which === "released" ? null : "rides");
      if (which === "grip" || which === "world") {
        const display = reachOf({ ...cash, p: shown!.p, q: shown!.q }, grip), world = reachOf(cash, grip);
        expect(which === "grip" ? display : world).toBeCloseTo(.067, 4);
        expect(which === "grip" ? world : display).toBeGreaterThan(.20);
      }
    }
    expect(longest).toBeLessThan(SLEEVE.forearmM + SLEEVE.upperArmM);
    expect(grabs).toEqual(expected ? [[close + 1, expected, "Sal"]] : []);
    expect(heard).toEqual(expected ? [close + 2] : []);
  });
}

// Reader-only stress: put a rival 40 mm below the drawn fine but above
// its simulation height. A measured tie must not depend on list order.
it("riding fine: higher at an exact tie, nearer on either side", async () => {
  await readTheList();
  const { engine } = startNight({ preset: presetOfGag("temper.sal.3") });
  const w = engine.world;
  while (w.tick < 857) engine.step(1);
  const cash = w.things.list.find(t => t.id === "stack.You.14")!;
  const shown = drawnOnMove(w, cash, 856)!;
  expect(shown.part).toBe("rides");
  const [x, y, z] = shown.p;
  const rival = structuredClone(w.things.list.find(t => t.id === "stack.Sal.13")!);
  rival.p = [x, y - .04, z];
  expect(rival.p[1]).toBeGreaterThan(cash.p[1]);
  for (const reverse of [false, true]) for (const offset of [-.0001, 0, .0001]) {
    const hand = structuredClone(w.hands.left);
    hand.holds = null;
    hand.wrist = { p: [x, y - .02 + offset + .02, z + .08], q: [0, 0, 0, 1] };
    const point = gripPointOf(hand.wrist);
    const a = reachOf({ ...cash, p: shown.p, q: shown.q }, point), b = reachOf(rival, point);
    expect(Math.sign(b - a)).toBe(Math.sign(offset));
    for (const fine of [true, false]) {
      const things = { ...w.things, list: reverse ? [rival, cash] : [cash, rival], happened: [] as typeof w.things.happened };
      sayGrabbed(things, hand, t => t.id === cash.id ? shown.p : null, 856,
        t => fine && t.id === cash.id ? shown : null);
      const winner = offset > 0 || (fine && offset === 0) ? cash : rival;
      expect(things.happened.map(e => e.id)).toEqual([winner.id]);
    }
  }
});

describe("Sal's puppet step: a serve is not begun again by a thing done to him, and a fine is taken", () => {
  it("in the gag temper.sal.3 the fine is said, and he begins \"take the money\" on the puppet step his answer to the thing is over; the stack's mark is on that action", async () => {
    await readTheList();
    const night = startNight({ preset: presetOfGag("temper.sal.3") });
    const world = night.engine.world as World;
    let fineAt = -1;
    let takeAt = -1;
    let freeAt = -1;
    const actions: string[] = [];
    for (let n = 0; n < 1500 && takeAt < 0; n += 1) {
      night.engine.step(1);
      for (const e of world.game.happenings ?? []) if (e.kind === "money_spent" && (e as { to?: string }).to === "Sal" && fineAt < 0) fineAt = world.tick;
      const s = world.men.Sal;
      if (actions[actions.length - 1] !== s.action) actions.push(s.action);
      if (s.action === "take the money") takeAt = s.actionSince;
      else if (fineAt > 0) freeAt = s.actionUntil;
    }
    console.log(`MEASURED (the gag temper.sal.3, its own preset and seed): the fine's money_spent on the game's tick ${fineAt}; "take the money" since tick ${takeAt}; his actions in order: ${actions.join(", ")}`);
    expect(fineAt, "the fine is said").toBeGreaterThan(0);
    expect(takeAt, "he takes it").toBeGreaterThanOrEqual(fineAt);
    // B8272: on the puppet step what he was doing when the fine was said (his answer to the thing) is over, and
    // no later: the tick that action ends is the tick the take begins.
    expect(actions.slice(-2)).toEqual(["answer", "take the money"]);
    expect(takeAt).toBe(freeAt);
    expect(ACTIONS["take the money"]!.keys(0, [], {} as never).some((key) => (key as { mark?: string }).mark === "grab")).toBe(true);
  });

  it("a thing done to him while he serves starts nothing: his action stays \"serve\" with the actionSince it had, and the night after the serve has his answer to the same thing", async () => {
    await readTheList();
    type Money = { tick: number; what: string; you: number; others: number; owed: string };
    // EACH STACK OF THE PRICE, BY ITS NAME (the lead's B11880, Dec 18, 2026: "B10294 stands: keep the held price
    // through release, also verify the separate pickups by ID with start ordering, actual air and disappearance,
    // owed and money conservation, no double debit"): the tick its way begins (data.pathT0), the first tick it is
    // read in the air, the first tick it is read away; the take as the table planned it (world.things.owed, the
    // row's take: his touch, his release, the column from the top down); and on every tick the three counts that
    // must not move apart.
    type Lift = { id: string; begins: number; air: number; away: number };
    type Plan = { touch: number; letGo: number; things: string[] };
    const run = (thingAt: number): { rows: string[]; servedFrom: number; servedTo: number; money: Money[]; lifts: Lift[]; plan: Plan | null; unkept: string[]; dollars: number[] } => {
      // The shop's own gag of a buy (its preset and seed); the thing is said by the script on its tick.
      const night = startNight({ preset: presetOfGag("buy.clippers"), script: [{ tick: thingAt, moves: [{ do: "thing", name: "hands.head.sal", man: "Sal" }] }] } as never);
      const world = night.engine.world as World;
      const rows: string[] = [];
      let servedFrom = -1, servedTo = -1;
      // THE MONEY AT EACH EVENT (the lead's B10211, Dec 17, 2026): the tick it is read on, the player's piles on the
      // felt, the three men's, and the table's rows of what is owed, as they are after that very step.
      const money: Money[] = [];
      const piles = (who: readonly string[]): number => world.things.list.filter((t) => t && t.kind === "stack" && who.includes(String(t.owner)) && t.where !== "away").length;
      const note = (what: string): void => { money.push({ tick: world.tick, what, you: piles(["You"]), others: piles(["Sal", "Vince", "Donnie"]), owed: JSON.stringify((world.things.owed ?? []).map((r) => [r.hand, r.kind, r.stacks])) }); };
      note("start");
      let was = "";
      let takenAt = -1;
      let owedWas = "[]";
      let youWas = piles(["You"]);
      const lifts: Lift[] = [];
      let plan: Plan | null = null;
      const unkept: string[] = [];
      const dollars: number[] = [world.game.view!.seats.You.dollars];
      const stacksOfYou = (): number => world.things.list.filter((t) => t && t.kind === "stack" && String(t.owner) === "You").length;
      const all = stacksOfYou();
      for (let n = 0; n < 1000; n += 1) {
        night.engine.step(1);
        const s = world.men.Sal;
        for (const r of world.things.owed ?? []) if (r.take && plan === null) plan = { touch: r.take.touch, letGo: r.take.letGo, things: [...r.take.things] };
        let rides = 0, gone = 0;
        for (const t of world.things.list) {
          if (!t || t.kind !== "stack" || t.data.owedKind !== "purchase") continue;
          let lift = lifts.find((l) => l.id === t.id);
          if (!lift) lifts.push(lift = { id: t.id, begins: Number(t.data.pathT0), air: -1, away: -1 });
          if (t.where === "air" && lift.air < 0) lift.air = world.tick;
          if (t.where === "away" && lift.away < 0) lift.away = world.tick;
          if (t.where === "away") gone += 1; else rides += 1;
        }
        // NOTHING MADE, NOTHING TWICE: the player's stacks in the room and the price's stacks gone are the start's
        // count; what is owed and what has been collected for it are the price, from the table's row on; the
        // game's own count of his dollars is the start's less the price, once.
        const left = (world.things.owed ?? []).reduce((sum, r) => sum + r.stacks, 0);
        const d = world.game.view!.seats.You.dollars;
        if (dollars[dollars.length - 1] !== d) dollars.push(d);
        if (stacksOfYou() !== all || piles(["You"]) + gone !== all) unkept.push(`${world.tick}: ${stacksOfYou()} stacks of his, ${piles(["You"])} in the room, ${gone} of the price gone, the start's ${all}`);
        if (lifts.length + left > 0 && rides + gone + left !== 3) unkept.push(`${world.tick}: ${rides} riding, ${gone} gone, ${left} owed: not the three`);
        for (const e of world.game.happenings) {
          if (e.kind === "money_spent") note(`spent ${e.what} ${e.stacks} to ${e.to}`);
          if (e.kind === "ante_called") note("ante called");
        }
        const owed = JSON.stringify((world.things.owed ?? []).map((r) => [r.hand, r.kind, r.stacks]));
        if (owed !== owedWas) note(owed === "[]" ? "owed no more" : "owed");
        owedWas = owed;
        const o = world.things.owedTaken;
        if (o && o.tick !== takenAt) { takenAt = o.tick; note(`taken ${o.kind} ${o.things.length} of the touch on ${o.tick}, left ${o.left}`); }
        if (piles(["You"]) !== youWas) note("the player's piles");
        youWas = piles(["You"]);
        if (`${s.action}@${s.actionSince}` !== was && (s.action === "take the money" || s.action === "serve" || was.startsWith("take the money@") || was.startsWith("serve@"))) note(`Sal ${s.action}`);
        was = `${s.action}@${s.actionSince}`;
        // The last serve of the take (an action of the game may cut a serve, and he begins it again after it).
        if (s.action === "serve") { if (servedFrom !== s.actionSince) servedFrom = s.actionSince; servedTo = world.tick; }
        rows.push(`${s.action}@${s.actionSince}`);
      }
      return { rows, servedFrom, servedTo, money, lifts, plan, unkept, dollars };
    };
    // The same night with the thing said after the take's 1,000 ticks: nothing is done to him.
    const quiet = run(100000);
    expect(quiet.servedFrom, "he serves the clippers").toBeGreaterThan(0);
    expect(quiet.servedTo - quiet.servedFrom).toBeGreaterThan(40);
    const mid = Math.round((quiet.servedFrom + quiet.servedTo) / 2);
    const touched = run(mid);
    // His action and its first tick, tick by tick, are the quiet night's through the serve: it is not begun again.
    expect(touched.rows.slice(0, quiet.servedTo)).toEqual(quiet.rows.slice(0, quiet.servedTo));
    expect(touched.rows.some((x) => x.startsWith("answer@")), "no answer begun by the thing in the serve").toBe(false);
    // He takes the price with his own hand (B8272), and a thing done to him in that take starts nothing either: he
    // is standing over the felt with the stack.
    // THE ORDER (B10211; MEASURED Q0 and Q5, the gag's own night: the game's money_spent read on tick 32, his take
    // ticks 36 to 336, the hand's ante called on 507, his serve from 572): THE PRICE IS TAKEN FIRST. The row said
    // "after the serve" and was red at this line on the joined game; what is held now is the order as it is, event
    // by event, with all the money read on the tick of each.
    const takeFrom = quiet.rows.findIndex((x) => x.startsWith("take the money@"));
    const takeTo = quiet.rows.length - [...quiet.rows].reverse().findIndex((x) => x.startsWith("take the money@"));
    const serveFrom = quiet.rows.findIndex((x) => x.startsWith("serve@"));
    const at = (what: string): Money[] => quiet.money.filter((m) => m.what.startsWith(what));
    const start = quiet.money[0]!;
    const spent = at("spent");
    // One word of the game for the price: three stacks to the house, and on its tick nothing has moved on the felt.
    expect(spent.map((m) => [m.what, m.you, m.others, m.owed])).toEqual([["spent clippers 3 to house", start.you, start.others, "[]"]]);
    // The table's row of it, the tick after: his hand is owed the three; still nothing has moved.
    expect(at("owed").filter((m) => m.what === "owed").map((m) => [m.tick, m.you, m.others, m.owed])).toEqual([[spent[0]!.tick + 1, start.you, start.others, JSON.stringify([["Sal", "purchase", 3]])]]);
    // He begins the take after the word, and no serve before it is over.
    expect(takeFrom + 1, "his take begins after the game's word").toBeGreaterThan(spent[0]!.tick);
    expect(serveFrom, "he serves after he has taken the price").toBeGreaterThanOrEqual(takeTo);
    expect(quiet.servedTo).toBeGreaterThan(takeTo);
    // His touch is inside the take: one take of the table's, the three stacks at once, nothing left owed; on the
    // tick it is read the piles on the felt are still the start's (the three ride his hand).
    const taken = at("taken");
    expect(taken.map((m) => [m.what.replace(/ on \d+,/, ","), m.you, m.others, m.owed])).toEqual([["taken purchase 3 of the touch, left 0", start.you, start.others, "[]"]]);
    expect(taken[0]!.tick).toBeGreaterThan(takeFrom + 1);
    expect(taken[0]!.tick).toBeLessThanOrEqual(takeTo);
    expect(at("owed no more").map((m) => m.tick)).toEqual([taken[0]!.tick]);
    // THE THREE ARE PICKED UP ONE BY ONE AND LEAVE AS ONE AT HIS RELEASE (B10294 stands, the lead's B11880; before,
    // this row read the piles going down "one at a time", which was each stack away 43 ticks after its own way
    // began; the price is now kept in his palm through his release, tests/table.price-grip). By name:
    //   the stacks are the three the table planned, the column from the top down, and the three of the touch;
    //   their ways begin on his touch and 3 and 6 ticks after it, in that order;
    //   each is read in the air after its way began, each later than the one above it, all before his release;
    //   all three are read away on the one tick after his release, and none before it;
    //   the player's piles are the start's on every tick to his release and three fewer from the tick after: one
    //   step down, inside the take; the men's piles do not move in it. On the tick the take is over: three fewer,
    //   nothing owed.
    const plan = quiet.plan!;
    expect(plan, "the table planned his take").not.toBeNull();
    expect(plan.things.length, "three stacks, one column").toBe(3);
    expect(new Set(plan.things).size).toBe(3);
    expect(taken[0]!.tick, "the touch read is the touch planned").toBe(plan.touch + 1);
    expect(taken[0]!.what, "the touch names it").toBe(`taken purchase 3 of the touch on ${plan.touch}, left 0`);
    const lifts = [...quiet.lifts].sort((a, b) => a.begins - b.begins || (a.id < b.id ? -1 : 1));
    expect(lifts.map((l) => l.id), "the price's stacks, in the order their ways begin: the planned column, the top first").toEqual(plan.things);
    expect(lifts.map((l) => l.begins), "each way begins three ticks after the one above it").toEqual([0, 3, 6].map((k) => plan.touch + k));
    for (const [k, l] of lifts.entries()) {
      expect(l.air, `${l.id} is in the air after its way began`).toBeGreaterThan(l.begins);
      if (k > 0) expect(l.air, `${l.id} is in the air after the one above it`).toBeGreaterThan(lifts[k - 1]!.air);
      expect(l.air, `${l.id} is in the air before his release`).toBeLessThan(plan.letGo);
    }
    expect(plan.letGo, "his release is inside the take").toBeLessThanOrEqual(takeTo);
    expect(lifts.map((l) => l.away), "all three are away on the tick after his release, and not before").toEqual(plan.things.map(() => plan.letGo + 1));
    const down = at("the player's piles");
    expect(down.map((m) => [m.tick, m.you, m.others]), "the piles: one step, the three, on that tick").toEqual([[plan.letGo + 1, start.you - 3, start.others]]);
    expect(down[0]!.tick).toBeGreaterThan(taken[0]!.tick);
    expect(down[0]!.tick).toBeLessThanOrEqual(takeTo);
    // NOTHING MADE, NOTHING TWICE, on every one of the 1,000 ticks: his stacks in the room and the price's stacks
    // gone are the start's count; riding, gone and still owed are the three; the game's count of his dollars
    // went down once, by the price.
    expect(quiet.unkept, "ticks the counts moved apart").toEqual([]);
    expect(quiet.dollars, "the game's count of his dollars: the price, once").toEqual([quiet.dollars[0]!, quiet.dollars[0]! - 3 * config.game.stackValue]);
    const over = quiet.money.find((m) => m.what.startsWith("Sal ") && m.tick === takeTo + 1)!;
    expect([over.you, over.others, over.owed]).toEqual([start.you - 3, start.others, "[]"]);
    // All of it before the hand's ante is called, and the player's piles are those three fewer from then to the
    // end of the 1,000 ticks (he pays no ante in this night): the price is paid once.
    const ante = at("ante called");
    expect(ante.length).toBeGreaterThanOrEqual(1);
    expect(ante[0]!.tick, "the ante is called after his take is over").toBeGreaterThan(takeTo);
    expect([ante[0]!.you, ante[0]!.others, ante[0]!.owed]).toEqual([start.you - 3, start.others, "[]"]);
    expect(down.length, "the piles went down once").toBe(1);
    expect(quiet.lifts.length, "three stacks left, each once").toBe(3);
    expect(spent.length + taken.length).toBe(2);
    // One take (no body is seated in this night: his state's own steps are the hand's, B8329).
    expect(takeTo - takeFrom).toBe(300);
    expect(takeTo).toBeLessThan(quiet.rows.length - 60);
    const inTake = run(takeFrom + 40);
    expect(inTake.rows.slice(0, takeTo)).toEqual(quiet.rows.slice(0, takeTo));
    // The same thing after the take: he answers it.
    const after = run(takeTo + 40);
    const answered = after.rows.find((x) => x.startsWith("answer@"));
    expect(answered, "after the take he answers").toBeDefined();
    console.log(`MEASURED the price by name (the way begins, in the air, away): ${lifts.map((l) => `${l.id} ${l.begins}, ${l.air}, ${l.away}`).join(" | ")}; touch ${plan.touch}, release ${plan.letGo}; his dollars ${quiet.dollars.join(" to ")}`);
    console.log(`MEASURED the order and the money (tick read: what; the player's piles, the men's, owed): ${quiet.money.map((m) => `${m.tick}: ${m.what}; ${m.you}, ${m.others}, ${m.owed}`).join(" | ")}`);
    console.log(`MEASURED (the gag buy.clippers, its own preset and seed): his last serve is ticks ${quiet.servedFrom} to ${quiet.servedTo}; hands.head.sal said on tick ${mid}: his action and actionSince are the quiet night's on each of the ${quiet.servedTo} ticks, no answer; said on tick ${quiet.servedTo + 40}: ${answered}`);
  });
});
