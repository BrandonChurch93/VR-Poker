// Exercise the real moves reader and game. Only 25-joint or controller frames go
// into the headset source; no holds, named landings, game calls or world writes.
import { expect, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs, type HandSide, type Inputs } from "../src/core/world";
import { add, qSlerp, scale, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { carryPose, CURLS } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";
import { emulatedController } from "../tools/emulator/controllers-map";

for (const kind of ["controller", "tracked"] as const) it(kind + ": tracking loss is not a poker action", async () => {
  await readTheList();
  const seed = 3199234265;
  const n = startNight({ preset: "night.later", seed, mode: "live", byHands: true, autoplay: false });
  const w = n.engine.world;
  let current: HeadsetFrame | null = null;
  const source = () => headsetSource(() => current, stillInputs(0, config));
  let src = source();
  const sessions = sessionInputs({ get name() { return src.name; }, at: (t, world) => src.at(t, world) }, () => current);
  n.setSource(sessions);
  const log: string[] = [], reads: string[] = [];
  const prompt = () => w.game.pending?.actor === "You" ? w.game.pending.what : null;
  const thing = (id: string) => w.things.list.find(t => t.id === id)!;
  const mine = () => tablePort.playerCards(w).map(c => c.id).sort();
  let mode = kind;
  const tick = (x: Inputs, lost?: HandSide | "both" | "gap") => {
    const hand = (s: HandSide) => {
      const h = x.hands[s];
      if (s === lost || lost === "both") return noHeadsetHand();
      if (mode === "tracked") return { ...noHeadsetHand(), joints: jointsOf(s, h.wrist, h.pinch, h.curl) };
      return { ...emulatedController(h), joints: null };
    };
    current = lost === "gap" ? null : { head: x.head, left: hand("left"), right: hand("right") };
    n.engine.step(1);
    const v = w.game.view!, cards = w.things.list.filter(t => t.kind === "card");
    if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52 || new Set(cards.map(c => c.data.index)).size !== 52) throw Error("deck " + w.tick);
    if (v && (v.totalDollars !== 800 || Object.values(v.seats).reduce((sum, s) => sum + s.dollars, v.potDollars) !== 800)) throw Error("cash " + w.tick);
    if (w.hands.presses.length || w.hands.autoplay) throw Error("unexpected command");
    for (const m of w.hands.moves) if (m.do !== "thing") reads.push(m.do);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if ("seat" in e && e.seat === "You") {
        if (e.kind === "move") log.push(e.move);
        if (e.kind === "ante_paid" || e.kind === "hand_shown") log.push(e.kind);
        if (e.kind === "cards_swapped") log.push("draw:" + e.count);
      }
    }
  };
  const rest = stillInputs(0, config);
  const wait = (until: () => boolean, max = 1800) => {
    for (let i = 0; !until() && i < max; i++) tick(rest);
    expect(until(), JSON.stringify([w.tick, prompt(), reads, log])).toBe(true);
  };
  const act = (...steps: ScriptStep[]) => {
    const ctrl = scriptedHands(config, tablePort, createRandom(seed), [], { fingersOnly: true });
    ctrl.at(w.tick - 1, w);
    ctrl.add(steps);
    let pose = rest;
    for (let i = 0; i < 500 && !ctrl.idle(); i++) {
      pose = ctrl.at(w.tick, w);
      tick(pose);
    }
    expect(ctrl.skipped).toEqual([]);
    expect(ctrl.idle()).toBe(true);
    return pose;
  };
  const take = (hand: HandSide, thing: string): ScriptStep => ({ do: "take", hand, thing });
  const carry = (x: Inputs, side: HandSide, id: string, z: number, low = false) => {
    expect(w.hands[side].holds, id + " pickup at " + w.tick).toBe(id);
    const center = () => id === "fan.You" ? tablePort.rowOfFan!(w)!.mid : thing(id).p;
    const y = low ? .78 : .854;
    const lay = low && thing(id).kind === "card" ? carryPose(side, config, tablePort.shape(w, id)!, [0, y, z]) : null;
    const delta = lay ? sub(lay.p, x.hands[side].wrist.p) : sub([0, y, z], center());
    let at = x;
    for (let i = 1; i <= 60; i++) {
      const u = Math.min(1, i / 48);
      at = structuredClone(x);
      at.hands[side].wrist.p = add(x.hands[side].wrist.p, scale(delta, u*u*(3-2*u)));
      if (lay) at.hands[side].wrist.q = qSlerp(x.hands[side].wrist.q, lay.q, u*u*(3-2*u));
      tick(at);
    }
    for (let i = 0; i < (low ? 48 : 18); i++) {
      const [cx,cy,cz] = center();
      at.hands[side].wrist.p = add(at.hands[side].wrist.p, [-cx / 2, low && i < 24 ? (y-cy) / 2 : 0, (z-cz) / 2]);
      tick(at);
    }
    for (let i = 0; i < 10; i++) tick(at);
    expect(w.hands[side].holds).toBe(id);
    expect(center()[0]).toBeCloseTo(0, 3);
    expect(center()[2]).toBeCloseTo(z, 3);
    return at;
  };
  const release = (at: Inputs, side: HandSide, lost: boolean) => {
    const before = [prompt(), reads.length, log.length, w.game.view!.seats.You.dollars, mine()];
    const ids = w.things.list.filter(t => t.heldBy === side).map(t => t.id);
    expect(ids.length).toBeGreaterThan(0);
    const open = structuredClone(at);
    open.hands[side].pinch = 0;
    open.hands[side].curl = CURLS.open;
    if (lost) {
      tick(at, side);
      expect(w.hands[side].tracked).toBe(false);
      expect(w.hands[side].grip).toBeNull();
      expect(w.hands[side].holds).toBeNull();
      expect(moreOf(w)[side].v).toEqual([0, 0, 0]);
      expect(moreOf(w)[side].w).toEqual([0, 0, 0]);
      for (const j of ids) expect(thing(j).heldBy).toBeNull();
      for (let i = 1; i < 8; i++) tick(at, side);
      for (let i = 0; i < 12; i++) {
        tick(at);
        expect(src.kinds()[side]).toBe(kind);
        expect(w.hands[side].holds).toBeNull();
      }
    }
    for (let i = 0; i < 185; i++) tick(open);
    if (lost) {
      expect([prompt(), reads.length, log.length, w.game.view!.seats.You.dollars, mine()]).toEqual(before);
      for (const j of ids) {
        const t = thing(j);
        expect([t.where, t.heldBy, t.asleep, isPastLineOf("You", [t.p[0], t.p[2]])]).toEqual(["table", null, true, false]);
        if (t.kind === "card") expect([t.data.spot, t.data.faceUp]).toEqual(["row", false]);
      }
    }
  };
  // No good frame anywhere between losing the grip and replacing the source.
  // During draw, drop the pulled single first, then lose its remaining fan.
  const gap = (closed: Inputs, id: string, past: boolean) => {
    const t = thing(id), single = t.kind === "card", was = mine();
    const pending = prompt(), cash = w.game.view!.seats.You.dollars;
    const sent = reads.length, paid = log.length;
    const other = mode === "controller" ? "tracked" : "controller";
    const unchanged = () => {
      if (prompt() !== pending || w.game.view!.seats.You.dollars !== cash ||
          reads.length !== sent || log.length !== paid) throw Error("gap changed play at " + w.tick);
    };
    expect(pending).toBe(single ? "draw" : "ante");
    expect(src.kinds().left).toBe(mode);
    if (!past) expect(t.p[1] - config.seat.tableHeightM).toBeLessThan(.06);
    expect(isPastLineOf("You", [t.p[0], t.p[2]])).toBe(past);
    if (single) {
      tick(closed, "left");
      unchanged();
      expect([t.heldBy, t.data.path, w.hands.right.holds]).toEqual([null, true, "fan.You"]);
    }
    for (let i = 0; i < (past ? 120 : 4); i++) {
      if (i === 2) {
        expect(t.data.path).toBe(true);
        src = source();
      }
      const k = Number(t.data.homeK);
      tick(closed, "gap");
      unchanged();
      expect(src.kinds()).toEqual({ left: "lost", right: "lost" });
      if (i === 2) expect([t.data.path, t.data.homeK]).toEqual([true, k + 1]);
      for (const side of ["left", "right"] as const) {
        const h = w.hands[side], m = moreOf(w)[side];
        expect([h.tracked, h.holds, h.grip, m.v, m.w]).toEqual([false, null, null, [0,0,0], [0,0,0]]);
      }
    }
    expect(!!t.data.path).toBe(!past);
    mode = other;
    for (let i = 0; i < 200; i++) {
      tick(i < 15 ? closed : rest);
      unchanged();
      if (w.hands.left.holds || w.hands.right.holds) throw Error("regrab " + w.tick);
      if (!i) expect(src.kinds()).toEqual({ left: other, right: other });
    }
    expect(mine()).toEqual(was);
    for (const j of single ? was : [id]) {
      const a = thing(j);
      expect([a.where, a.heldBy, a.asleep, !!a.data.path, isPastLineOf("You", [a.p[0], a.p[2]])]).toEqual(["table", null, true, false, false]);
      if (single) expect([a.data.spot, a.data.faceUp]).toEqual(["row", false]);
    }
  };
  // B11157. Unlike a tracking gap, end and restart arrive between steps;
  // the very next sample is closed over the line. For a split hand the two
  // grips disappear together, not as a discard followed by a pat or fold.
  const restart = (closed: Inputs, id: string) => {
    const was = mine(), at = w.tick;
    const state = () => [prompt(), w.game.stepNumber, reads.length, log.length, w.game.view!.seats.You.dollars];
    const before = state();
    const held = thing(id);
    expect(held.heldBy).toBe("left");
    expect(isPastLineOf("You", [held.p[0], held.p[2]])).toBe(true);
    if (held.kind === "card") {
      expect(w.hands.right.holds).toBe("fan.You");
      expect(w.things.list.filter(t => t.heldBy === "right")).toHaveLength(4);
    }
    const last = n.engine.lastInputs!;
    sessions.endSession(last);
    src = headsetSource(() => current, last);
    expect(w.tick).toBe(at);
    tick(closed);
    expect(w.tick).toBe(at + 1);
    expect([w.hands.left.tracked, w.hands.right.tracked]).toEqual([false, false]);
    expect(w.things.list.filter(t => t.heldBy === "right" || t.heldBy === "left")).toHaveLength(0);
    for (let i = 0; i < 205; i++) {
      tick(i < 20 ? closed : rest);
      if (w.hands.left.holds || w.hands.right.holds) throw Error("pinched on re-entry " + w.tick);
      expect(state()).toEqual(before);
    }
    expect(mine()).toEqual(was);
    for (const j of held.kind === "card" ? was : [id]) {
      const t = thing(j);
      expect([t.where, t.heldBy, t.asleep, !!t.data.path, isPastLineOf("You", [t.p[0], t.p[2]])]).toEqual(["table", null, true, false, false]);
      if (t.kind === "card") expect([t.data.spot, t.data.faceUp]).toEqual(["row", false]);
    }
  };
  wait(() => prompt() === "ante");
  const stack = () => [...tablePort.playerMoney(w)].filter(m => m.units === 1).sort((a,b) => b.p[1] - a.p[1])[0].id;
  const pay = stack();
  restart(carry(act(take("left", pay)), "left", pay, .04), pay);
  for (const z of [.245, .085]) gap(carry(act(take("left", pay)), "left", pay, z, z === .245), pay, z === .085);
  release(carry(act(take("left", pay)), "left", pay, .04), "left", false);
  expect(log).toEqual(["ante_paid"]);
  wait(() => prompt() === "turn");
  const fan = () => act(take("right", "fan.You"));
  release(carry(fan(), "right", "fan.You", .055), "right", true);
  const advance = () => {
    const call = w.game.view!.toCallStacks, count = log.length;
    const move = call ? { do: "push_stacks" as const, stacks: call } : { do: "knock" as const };
    act(...scriptFor(config, tablePort, w, move, false, [pay])!.filter(s => !("hand" in s) || s.hand === "left"));
    wait(() => log.length > count);
    expect(log.slice(count)).toEqual([call ? "call" : "check"]);
  };
  for (let i = 0; i < 4 && prompt() === "turn"; i++) {
    advance();
    wait(() => prompt() !== null);
  }
  expect(prompt()).toBe("draw");
  const pullOne = () => act(take("right", "fan.You"), { do: "look", hand: "right" }, { do: "pull", hand: "left", card: 0 });
  const split = pullOne(), pulled = w.hands.left.holds!;
  expect(pulled).toMatch(/^card\./);
  restart(carry(split, "left", pulled, .085), pulled);
  for (const z of [.245, .085]) {
    const pair = pullOne(), single = w.hands.left.holds!;
    expect(single).toMatch(/^card\./);
    gap(carry(pair, "left", single, z, z === .245), single, z === .085);
  }
  const pull = pullOne();
  const card = w.hands.left.holds!;
  expect(card).toMatch(/^card\./);
  release(carry(pull, "left", card, .085), "left", true);
  expect(w.hands.right.holds).toBe("fan.You");
  release({ ...pull, hands: { ...pull.hands, left: rest.hands.left } }, "right", true);
  const row = mine();
  expect(row).toHaveLength(5);
  // Lose a pulled single and the remaining fan together and in both orders.
  for (const first of ["both", "right", "left"] as const) {
    const before = [reads.length, log.length];
    const pair = pullOne();
    const single = w.hands.left.holds!;
    expect(single).toMatch(/^card\./);
    const closed = carry(pair, "left", single, .085);
    expect(w.things.list.filter(t => t.heldBy === "right")).toHaveLength(4);
    if (first !== "both") {
      for (let i = 0; i < 8; i++) tick(closed, first);
      expect(w.hands[first].holds).toBeNull();
      if (first === "right") expect(w.hands.left.holds).toBe(single);
      else expect(w.hands.right.holds).toBe("fan.You");
    }
    for (let i = 0; i < 8; i++) tick(closed, "both");
    for (let i = 0; i < 16; i++) {
      tick(closed);
      expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
    }
    for (let i = 0; i < 185; i++) tick(rest);
    expect([reads.length, log.length]).toEqual(before);
    expect([prompt(), mine()]).toEqual(["draw", row]);
    for (const id of row) {
      const t = thing(id);
      expect([t.heldBy, t.asleep, t.data.spot, t.data.faceUp, isPastLineOf("You", [t.p[0], t.p[2]])]).toEqual([null, true, "row", false, false]);
    }
  }
  for (const lost of [true, false]) {
    const at = carry(fan(), "right", "fan.You", .107);
    expect(tablePort.playerCards(w).filter(c => c.heldBy === "right" && c.pastLine)).toHaveLength(5);
    expect(tablePort.playerCards(w).every(c => c.faceNormal[1] < 0)).toBe(true);
    release(at, "right", lost);
  }
  expect(log.filter(s => s.startsWith("draw:"))).toEqual(["draw:3"]);
  wait(() => prompt() === "turn");
  expect(mine().filter(j => row.includes(j))).toHaveLength(2);
  const last = pullOne();
  expect(w.hands.left.holds).toMatch(/^card\./);
  release(carry(last, "left", w.hands.left.holds!, .085), "left", false);
  expect(log).toEqual(["ante_paid", "check", "call", "draw:3", "fold"]);
  expect(reads.length).toBe(log.length);
}, 60000);
