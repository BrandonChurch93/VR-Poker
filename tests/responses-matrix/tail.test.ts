// Extend the positive Donnie route in hands.qa5-land without editing that test.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { scriptedSource, type ScriptRow } from "../../src/core/inputs";
import { createRandom } from "../../src/core/random";
import type { HandInput, Vec3 } from "../../src/core/world";
import { add, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { mouseHands } from "../../src/hands/sources/mouse";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardsAt } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { replies } from "./reply";

beforeAll(async () => { await readTheList(); });

for (const driver of ["mouse", "scripted"] as const)
it(driver + " Donnie H1.09 through exit and physical fold", ({ task }) => {
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const e = n.engine, w = e.world;
  const { aim, from } = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16/9), aspect: 16/9, ahead: sub(aim, from) });
  const h = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  n.setSource(h);
  for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) e.step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  h.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  for (let i = 0; i < 3000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "turn"); i++) e.step(1);
  expect(w.tick).toBe(1297);
  expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
  n.setSource(m);
  e.step(60);
  function point(p: Vec3) {
    const [x, y] = m.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    m.push(w.tick, { type: "move", x, y });
  }
  point(add(tablePort.layout(w).menEyes!.Donnie, [0, -0.24, 0]));
  e.step(1);
  expect(w.tick).toBe(1358);
  const key = (code: string, down: boolean) => m.push(w.tick, { type: "key", code, down, shift: false });
  key("KeyE", true); key("KeyT", true); key("KeyT", false);
  if (driver === "scripted") {
    // Same 200 precompiled rows. scriptedSource holds row 199 after tick 1557.
    const physical = ({ tracked, wrist, pinch, curl, joints }: HandInput) => ({ tracked, wrist, pinch, curl, joints });
    const rows: ScriptRow[] = [];
    m.push(w.tick + 110, { type: "key", code: "KeyE", down: false });
    for (let tick = w.tick; tick < w.tick + 200; tick++) {
      const { head, hands } = m.at(tick, w);
      rows.push(structuredClone({ tick, head, left: physical(hands.left), right: physical(hands.right) }));
    }
    n.setSource(scriptedSource(rows, config));
  }
  const seats = ["You", "Donnie", "Vince", "Sal"] as const;
  const view = structuredClone(w.game.view!), turn = w.game.stepNumber;
  expect(view.seats.You.cards).toHaveLength(5);
  const dollars = [...seats.map(s => view.seats[s].dollars), view.potStacks * config.game.stackValue];
  expect(dollars.reduce((a,b) => a+b)).toBe(800);
  const balance = () => [...seats.map(s => worthOf(moneyOf(w.things,s))), worthOf(potOf(w.things))]
    .map(x => x * config.game.stackValue);
  const reply = replies(w, "H1");
  const speech: number[] = [], blocks: number[] = [], reads: [number,string][] = [];
  const trace = { driver, dollars, turn, blocks, speech, reads, through: -1, held: -1, fold: -1 };
  Object.assign(task.meta, { trace });
  function tick() {
    const t = w.tick;
    e.step(1);
    expect(w.tick).toBe(t + 1);
    expect(w.hands.autoplay).toBe(false);
    const { hands, presses } = e.lastInputs!;
    expect(presses).toEqual([]);
    if (driver === "scripted") for (const hand of [hands.left, hands.right]) {
      expect([hand.tracked, hand.holds, hand.joints?.length]).toEqual([true, undefined, 175]);
    }
    reply.sample();
    if (w.hands.more.right.blockedBy?.man === "Donnie") blocks.push(t);
    const active = w.talk.speaking.filter(l => l.lineId === "H1.09");
    if (active.length) speech.push(t);
    expect(active.length, "speech tick " + t).toBe(Number(t >= 1488 && t < 1630));
    if (active.length) expect(active[0]).toBe(reply.lines[0]);
    if (reply.lines.length) expect(reply.lines[0].cutTick, "cut at " + t).toBeNull();
    expect(balance(), "physical money " + t).toEqual(dollars);
    const v = w.game.view!;
    expect([...seats.map(s => v.seats[s].dollars), v.potStacks * config.game.stackValue]).toEqual(dollars);
    for (const a of w.hands.moves) if (a.do !== "thing") reads.push([t,a.do]);
    for (const a of w.game.happenings) {
      expect(["move_refused","ante_paid","money_spent"]).not.toContain(a.kind);
      if (a.kind === "move") {
        expect(trace.fold).toBe(-1);
        expect(a).toMatchObject({ seat: "You", move: "fold", stacks: 0 });
        trace.fold = t;
      }
    }
    trace.through = t;
  }
  while (w.tick <= 1630) {
    if (driver === "mouse" && w.tick === 1468) key("KeyE", false);
    tick();
    expect(w.game.view).toEqual({ ...view, tick: w.game.view!.tick });
    expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
    expect([w.hands.left.holds,w.hands.right.holds]).toEqual([null,null]);
    if (w.tick === 1558) expect(speech).toHaveLength(70);
  }
  expect(reads).toEqual([]);
  expect(blocks.length).toBeGreaterThan(0);
  expect(blocks[0]).toBeLessThanOrEqual(1416);
  expect(blocks.at(-1)!).toBeLessThan(1558);
  expect(w.shop.temper.Donnie).toBe(1);
  expect(reply.lines).toHaveLength(1);
  expect(reply.lines[0]).toMatchObject({ speaker:"Donnie", what:"line", momentId:"H1.m09", startTick:1488, endTick:1630 });
  reply.verify("H1.09",1416);

  // Prove the same prompt accepts a physical answer, not just that it stayed pending.
  if (driver === "mouse") {
    point(cardsAt(w.things,"row","You")[2].p);
    for (let i = 0; i < 20; i++) tick();
    m.push(w.tick, { type: "down" });
    for (let i = 0; i < 60; i++) tick();
  } else {
    n.setSource(h);
    // at() runs every missed tick. Drain the inactive ante source BEFORE
    // queuing the new gesture, or it consumes the fold while catching up.
    h.at(w.tick - 1, w);
    expect(h.idle()).toBe(true);
    h.add([{ do:"take", hand:"right", thing:"fan.You" }, { do:"put", hand:"right", at:[0,.06] }, { do:"rest", hand:"right" }]);
    for (let i = 0; i < 160 && w.hands.right.holds !== "fan.You"; i++) tick();
  }
  expect(w.hands.right.holds).toBe("fan.You");
  trace.held = w.tick - 1;
  if (driver === "mouse") {
    point([0,config.seat.tableHeightM,.06]);
    for (let i = 0; i < 90; i++) tick();
    m.push(w.tick, { type:"up" });
  }
  for (let i = 0; i < 600 && trace.fold < 0; i++) tick();
  expect(trace.fold).toBeGreaterThan(trace.held);
  expect(reads).toEqual([[trace.fold,"cards_past_line"]]);
  expect(w.hands.right.holds).toBeNull();
  expect(w.game.stepNumber).toBe(turn + 1);
  expect(w.game.pending).toEqual({ actor:"Vince", what:"turn" });
  expect(h.skipped).toEqual([]);
  const contacts = n.set.shop.dispatchedEvents().filter(d => /^(hands|temper)\./.test(d.event));
  expect(contacts.map(d => [d.event,d.raisedTick])).toEqual([["hands.pat.donnie",1416]]);
  const sound = w.sound.events.filter(a => a.id === "H1.09" || a.id === "hit.pat");
  expect(sound.filter(a => a.id === "hit.pat" && a.action === "play")).toHaveLength(1);
  expect(sound.filter(a => a.action === "stop")).toEqual([]);
  reply.verify("H1.09",1416);
  Object.assign(trace, { contacts, sound, lines:reply.report(), next:w.game.pending, after:balance(), step:w.game.stepNumber });
}, 30000);
