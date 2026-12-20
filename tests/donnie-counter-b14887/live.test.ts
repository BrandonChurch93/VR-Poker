// Kit 13 §§6–7, addendum 001 §5. Only wrist, finger and head inputs reach
// the game; the planner below never supplies a purchase, hold or poker press.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Pose, SpokenLine, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, dist, lerp3, norm, qAxis, qMul, qSafe, qSlerp, rot, scale, sub, tidy3, tidyQ } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, ROWS } from "../../src/scenes/table";
import { handOf } from "../../src/scenes/table/cards";
import { potOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

it("a blocked fist, a real pour and one answering peanut leave the draw and payout to the players", () => {
  const n = startNight({ mode: "live", preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, shop = n.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  let pose: Pose | undefined;
  n.setSource({ name: hands.name, at(t, world) {
    const a = hands.at(t, world);
    if (a.presses.length || a.hands.left.holds !== undefined || a.hands.right.holds !== undefined ||
        a.hands.left.sentTo || a.hands.right.sentTo)
      throw Error("unexpected named command");
    if (pose) {
      const h = a.hands.right;
      h.wrist = pose;
      h.curl = [1, 1, 1, 1, 1];
      h.pinch = 0;
      h.joints = jointsOf("right", pose, h.pinch, h.curl);
    }
    return a;
  } });
  const view = () => w.game.view!, mine = () => handOf(w.things, "You");
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const stake = () => JSON.stringify([w.game.pending, w.game.stepNumber, view().stage, view().turn, view().betStacks,
    view().toCallStacks, view().potDollars, potOf(w.things).map(t => t.id).sort(),
    Object.values(view().seats).map(s => [s.name, s.dollars, s.cards]),
    mine().map(t => [t.id, t.data.rank, t.data.suit, t.data.slot, t.where, t.heldBy])]);
  const glass = "glass.You", byId = (id: string) => w.things.list.find(t => t.id === id)!;
  const events: GameEvent[] = [], lines: SpokenLine[] = [], requests: number[] = [], releases: number[] = [];
  const acts = new Set<string>(), poses = new Set<string>(), spills: number[] = [], flows: number[] = [];
  const lands: { tick: number; at: Vec3; on: string }[] = [], audience = new Set<string | null>();
  const stamp = (event: string) => shop.dispatchedEvents().filter(e => e.event === event);
  const cause = "hands.drink.donnie", answer = "temper.donnie.3";
  let guard = "", still = "", id = "", air = 0, nearest = Infinity, block = -1, hit = -1;
  const report = () => JSON.stringify({ tick: w.tick, pending: w.game.pending, stage: w.game.view?.stage,
    block, hit, spills, flows, audience: [...audience], requests, acts: [...acts], poses: poses.size,
    releases, air, nearest, lands, hands: [w.hands.left.holds, w.hands.right.holds], heard: shop.heardByHands(),
    lines: lines.map(l => [l.lineId, l.startTick, l.endTick, l.setOffTick]), replies: stamp(answer) });
  const wrists = () => JSON.stringify([w.hands.head, w.hands.left.wrist, w.hands.right.wrist, w.hands.left.holds, w.hands.right.holds]);
  const step = () => {
    const t = w.tick;
    engine.step(1);
    const input = engine.lastInputs!.head;
    if (JSON.stringify(w.hands.head) !== JSON.stringify({ p: tidy3(input.p), q: tidyQ(qSafe(input.q)) }))
      throw Error("unexpected head motion " + report());
    events.push(...w.game.happenings);
    lines.push(...w.talk.started.filter(l => l.speaker === "Donnie" && /^H[12]\./.test(l.lineId)));
    if (guard && (guard !== stake() || w.hands.left.holds || (w.hands.right.holds && w.hands.right.holds !== glass)))
      throw Error("changed poker, grip or view " + report());
    if (still && still !== wrists()) throw Error("counter moved the player " + report());
    const b = w.hands.more.right.blockedBy;
    if (block < 0 && b?.man === "Donnie" && b.hand === "fist" && b.part === "face") block = t;
    const warning = lines.find(l => l.lineId === "H1.06");
    if (warning && w.tick > warning.startTick && w.tick < warning.endTick && w.shop.temper.Donnie === 2)
      audience.add(w.men.Donnie.lookAt);
    if (byId(glass)?.data.pourTick === t) flows.push(t);
    if (w.things.happened.some(r => r.id === glass && r.what === "spill" && r.speed > 0)) spills.push(t);
    if (hit < 0 && w.shop.temper.Donnie === 3) {
      hit = t;
      expect(spills.at(-1), report()).toBe(t);
      expect(w.hands.right.holds).toBe(glass);
      expect(byId(glass)).toMatchObject({ kind: "glass", where: "hand", heldBy: "right" });
      expect(w.shop.marks?.Donnie?.wetUntil).toBeGreaterThan(t);
    }
    for (const r of w.shop.peanutReplies ?? []) if (r.man === "Donnie") {
      expect(r).toMatchObject({ thing: null, tick: t });
      requests.push(t);
    }
    for (const a of w.things.peanutActs ?? []) if (a.man === "Donnie") {
      acts.add(a.id + ":" + a.since);
      id = a.id;
      const nut = byId(id);
      if (!a.released) {
        if (nut.where !== "man" || nut.kind !== "peanut" || nut.owner !== "Donnie" || nut.heldBy ||
            dist(nut.p, a.at) > 1e-8) throw Error("missing carried nut " + report());
        poses.add(nut.p.join(","));
      } else if (!releases.length) {
        expect(nut.where).toBe("air");
        releases.push(t);
      }
    }
    if (id && byId(id)?.where === "air") {
      air++;
      nearest = Math.min(nearest, dist(byId(id).p, w.hands.head.p));
    }
    for (const h of w.things.happened) if (id && h.id === id) {
      if (h.what === "hit" || h.what === "eaten") throw Error("unexpected contact " + report());
      if (h.what === "landed") lands.push({ tick: t, at: [...h.at], on: String(h.on) });
    }
  };
  const wait = (label: string, done: () => boolean, limit = 6000) => {
    for (let i = 0; i < limit && !done(); i++) step();
    if (!done()) throw Error(label + " " + report());
  };
  const play = (...steps: ScriptStep[]) => {
    hands.add(steps);
    wait("planner", () => hands.idle());
    expect(hands.skipped, report()).toEqual([]);
  };
  const push = (stacks: number, fan = false) =>
    play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks }, fan)!);
  wait("ante", () => prompt("ante"));
  const total = Object.values(view().seats).reduce((s, seat) => s + seat.dollars, view().potDollars);
  push(config.game.anteStacks);
  wait("turn", () => prompt("turn") && mine().length === 5 && mine().every(c => c.asleep) && potOf(w.things).every(t => t.asleep));
  expect(view().stage).toBe("before_draw");
  expect(view().toCallStacks).toBe(0);
  guard = stake();
  const head = w.men.Donnie.headDrawn!, home = w.hands.right.wrist;
  const cheek = add(head.p, rot(head.q, [0, -.04, head.halfM[2] + .02]));
  for (let i = 1; i <= 18; i++) {
    const u = Math.min(i, 8, 18 - i) / 8;
    pose = { p: add(lerp3(home.p, cheek, u), [0, .16 * Math.sin(Math.PI * u), 0]), q: home.q };
    step();
  }
  pose = undefined;
  expect(block, report()).toBeGreaterThan(0);
  expect(w.shop.temper.Donnie).toBe(2);
  expect(w.shop.ownWarning?.Donnie).toEqual({ event: "hands.fist.donnie", tick: block });
  for (let i = 0; i < 400; i++) step();
  const warning = lines.find(l => l.lineId === "H1.06")!;
  expect(warning?.setOffTick, report()).toBe(block);
  // H1.06 is to the table, not the player-directed tail of a pat (tests/own-warning).
  expect(audience, report()).toEqual(new Set(["Sal", "You", "Vince"]));
  expect(requests).toEqual([]);
  expect(spills).toEqual([]);
  const g = byId(glass), fill = Number(g.data.fill), at: [number, number] = [g.p[0], g.p[2]];
  play({ do: "take", hand: "right", thing: glass }, { do: "wait", seconds: .3 });
  expect(w.hands.right.holds, report()).toBe(glass);
  const start = w.hands.right.wrist, mid = w.men.Donnie.headDrawn!.p;
  const over = { p: add(mid, scale(norm(sub(w.hands.head.p, mid)), .25)), q: start.q };
  const tip = { p: over.p, q: qMul(start.q, qAxis(rot(start.q, [0, 0, -1]), 2 * Math.PI / 3)) };
  const move = (a: Pose, b: Pose, count: number) => {
    for (let i = 1; i <= count; i++) {
      pose = { p: lerp3(a.p, b.p, i / count), q: qSlerp(a.q, b.q, i / count) };
      step();
    }
  };
  move(start, over, 40);
  move(over, over, 60);
  move(over, tip, 12);
  move(tip, over, 12);
  move(over, start, 40);
  move(start, start, 12);
  expect(hit, report()).toBeGreaterThan(warning.endTick);
  expect(flows.some(t => t >= hit)).toBe(true);
  expect(Number(g.data.fill)).toBeLessThan(fill);
  expect(w.hands.right.holds).toBe(glass);
  still = wrists();
  wait("landing and reply", () => lands.length > 0 && lines.some(l => l.lineId === "H2.07" && w.tick > l.endTick + 120), 2000);
  console.log("counter", report());
  expect(requests).toHaveLength(1);
  expect(acts).toEqual(new Set([id + ":" + (requests[0] + 2)]));
  expect(poses.size).toBeGreaterThan(5);
  expect(releases).toHaveLength(1);
  expect(releases[0]).toBeGreaterThan(requests[0]);
  expect(air).toBeGreaterThan(15);
  expect(nearest).toBeGreaterThan(.3);
  expect(lands[0].on).toBe("felt");
  expect(lands[0].tick).toBeGreaterThan(releases[0]);
  expect(lands[0].at[2]).toBeGreaterThan(.25);
  expect(lands[0].at[2]).toBeLessThan(.4);
  expect(Math.abs(lands[0].at[0])).toBeLessThan(.1);
  expect(lines.map(l => l.lineId)).toEqual(["H1.06", "H1.12", "H2.07"]);
  expect(lines[1].setOffTick).toBe(hit);
  expect(requests[0]).toBeGreaterThanOrEqual(lines[1].endTick);
  expect(lines[2].startTick).toBeGreaterThan(releases[0]);
  expect(lines[2].setOffTick).toBe(releases[0]);
  const checkReply = () => {
    expect(stamp(cause).map(e => e.raisedTick)).toEqual([hit]);
    expect(stamp(answer).map(e => [e.raisedTick, e.answerTo])).toEqual([[releases[0], { event: cause, tick: hit }]]);
    expect(w.sound.events.filter(e => e.id === "liquid.poured").map(e => [e.tick, e.source])).toEqual([[hit, "Donnie"]]);
    expect(w.sound.events.filter(e => e.id === "peanut.land" && e.action === "play").map(e => [e.tick, e.at]))
      .toEqual([[lands[0].tick, lands[0].at]]);
    expect(requests).toHaveLength(1);
    expect(acts.size).toBe(1);
    expect(w.things.peanutActs).toBeUndefined();
  };
  checkReply();
  still = "";
  pose = undefined;
  play({ do: "put", hand: "right", at }, { do: "rest", hand: "right" });
  expect(w.hands.right.holds).toBeNull();
  guard = "";
  // Physical check, pull the fifth sheet from the fan, call the price and show.
  play({ do: "take", hand: "left", thing: FAN_ID }, { do: "look", hand: "left" });
  play({ do: "knock", hand: "right" }, { do: "rest", hand: "right" });
  wait("draw", () => prompt("draw"));
  const before = mine().map(c => c.id);
  play({ do: "take", hand: "right", thing: before[4] });
  expect(w.hands.right.holds).toBe(before[4]);
  play({ do: "put", hand: "right", at: [-.07, .085] }, { do: "rest", hand: "right" });
  wait("bet", () => prompt("turn") && view().stage === "after_draw" && mine().length === 5 && mine().every(c => !c.data.path));
  expect(mine().slice(0, 4).map(c => c.id)).toEqual(before.slice(0, 4));
  expect(before).not.toContain(mine()[4].id);
  expect(byId(before[4]).data.spot).toBe("discards");
  play({ do: "put", hand: "left", at: [...ROWS.You.at] }, { do: "rest", hand: "left" });
  wait("lay", () => mine().every(c => !c.data.path && c.asleep));
  play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
  const price = view().toCallDollars;
  if (view().toCallStacks) push(view().toCallStacks, true);
  else play({ do: "knock", hand: "left" }, { do: "rest", hand: "left" });
  wait("show", () => prompt("show"));
  play(...scriptFor(config, tablePort, w, { do: "show" }, true)!);
  wait("next ante", () => prompt("ante") && events.some(e => e.kind === "hand_ended"), 15000);
  const end = events.find(e => e.kind === "hand_ended")!;
  expect(events.filter(e => e.kind === "move_refused" || e.kind === "money_spent")).toEqual([]);
  expect(events.filter(e => e.kind === "cards_swapped" && e.seat === "You")).toMatchObject([{ count: 1 }]);
  expect(events.filter(e => e.kind === "move" && e.seat === "You")).toMatchObject([
    { round: "before_draw", move: "check", dollars: 0 }, { round: "after_draw", move: price ? "call" : "check", dollars: price }]);
  expect(events.filter(e => e.kind === "hand_shown" && e.seat === "You")).toHaveLength(1);
  expect(events.filter(e => ["pot_ended", "pot_pushed", "hand_ended"].includes(e.kind)).map(e => e.kind))
    .toEqual(["pot_ended", "pot_pushed", "hand_ended"]);
  expect(Object.values(end.dollarsAfter).reduce((a, b) => a + b, 0)).toBe(total);
  checkReply();
  console.log("finish", JSON.stringify({ price, end, pending: w.game.pending, tick: w.tick,
    actions: events.filter(e => ("seat" in e && e.seat === "You") || e.kind === "pot_pushed") }));
}, 120_000);
