// Both controllers let go at the outer edge: no fan join, no accidental play, no card left on the rail.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs, type HandSide, type Vec3 } from "../src/core/world";
import { add, len, lerp3, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cardsOf, handOf } from "../src/scenes/table/cards";
import { TABLE } from "../src/scenes/table/layout";
import { FAN_ID } from "../src/scenes/table/queries";
import { radiusOf } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";
import { emulatedController } from "../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });

const rows: [HandSide, string][] = [
  ["left", "pull"], ["right", "pull"], ["left", "row"], ["right", "row"],
  ["left", "miss"], ["right", "flick"], ["left", "stagger"],
];
it.each(rows)("rim: %s card hand, %s", (side, kind) => {
  const fan = side === "left" ? "right" : "left";
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world;
  const hands = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  let offset: Vec3 = [0, 0, 0], flick = -1, open = false, openFan = false;
  n.setSource(headsetSource((tick, world) => {
    const a = hands.at(tick, world);
    const h = { left: emulatedController(a.hands.left), right: emulatedController(a.hands.right) };
    if (flick >= 0) {
      const i = flick++;
      offset = [0, 0.115 * Math.max(0, Math.min(1, i / 22, (78 - i) / 22)),
        -0.15 * Math.max(0, Math.min(1, (i - 44) / 8, (78 - i) / 24))];
    }
    h[side].grip.p = add(h[side].grip.p, offset);
    if (open) h[side].trigger = h[side].squeeze = 0;
    if (openFan) h[fan].trigger = h[fan].squeeze = 0;
    return { head: a.head, left: { ...h.left, joints: null }, right: { ...h.right, joints: null } };
  }, stillInputs(0, config)));
  const mine = () => handOf(w.things, "You");
  const view = () => w.game.view!;
  const seat = () => view().seats.You;
  const plays: string[] = [];
  let before: { cash: number; paid: number; total: number } | undefined;
  let charge = 0, stake = 0, pot = 0;
  const step = () => {
    n.engine.step(1);
    if (!before) return;
    const deck = cardsOf(w.things);
    if (deck.length !== 52 || new Set(deck.map(c => c.id)).size !== 52 ||
        mine().length > 5 || seat().cards.length > 5 || seat().folded || !seat().inHand)
      throw Error("lost or extra card, or unintended fold at " + w.tick);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if (!("seat" in e) || e.seat !== "You") continue;
      if (e.kind === "cards_swapped") plays.push("draw:" + e.count);
      if (e.kind === "move") {
        plays.push(e.move);
        if (!e.stacks) continue;
        expect(e).toMatchObject({ move: "call", stacks: stake, dollars: stake * config.game.stackValue, stacksSlidBack: 0 });
        expect(view().potStacks).toBe(pot + stake);
        charge += e.stacks;
      }
    }
    if (seat().dollars !== before.cash - charge * config.game.stackValue ||
        seat().putInThisHandStacks !== before.paid + charge || view().totalDollars !== before.total)
      throw Error("unexpected debit or change to the money in play at " + w.tick);
  };
  const until = (done: () => boolean) => {
    for (let i = 0; !done() && i < 2400; i++) step();
    expect(done(), "tick " + w.tick).toBe(true);
  };
  const play = (...s: ScriptStep[]) => { hands.add(s); step(); until(() => hands.idle()); };
  const yours = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  until(() => yours("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  until(() => yours("turn"));
  before = { cash: seat().dollars, paid: seat().putInThisHandStacks, total: view().totalDollars };
  expect(before.paid).toBe(config.game.anteStacks);
  play({ do: "take", hand: fan, thing: FAN_ID }, { do: "look", hand: fan });
  play({ do: "knock", hand: side }, { do: "rest", hand: side });
  const row = kind === "row";
  if (!row) until(() => yours("draw"));
  const ids = mine().map(c => c.id), slot = row ? 2 : 1, x = mine()[slot];
  play({ do: "pull", hand: side, card: slot });
  if (row) {
    flick = 0;
    hands.add([{ do: "toss", hand: side, toward: [0.18, 0.02] }, { do: "rest", hand: side }]);
    until(() => !!w.things.cardThrows?.some(t => t.id === x.id));
    until(() => x.data.spot === "row" && !!x.data.path);
    until(() => hands.idle() && x.asleep && !x.data.path);
    flick = -1;
    play({ do: "take", hand: side, thing: x.id });
  } else for (let i = 0; i < 60; i++) step();
  expect(w.hands[side].holds).toBe(x.id);
  expect(w.hands[fan].holds).toBe(FAN_ID);
  const target = mine()[slot - 1];
  const delta = add(sub(target.p, x.p), [0, kind === "miss" ? 0.06 : 0, 0]);
  for (let i = 1; i <= 30; i++) { offset = lerp3([0, 0, 0], delta, i / 30); step(); }
  for (let i = 0; i < 12; i++) step();
  const radii = mine().map(c => Math.hypot(c.p[0], c.p[2]));
  expect(Math.min(...radii)).toBeGreaterThan(TABLE.feltRadius);
  expect(Math.min(...radii)).toBeLessThanOrEqual(TABLE.radius);
  expect(Math.max(...radii)).toBeGreaterThan(TABLE.radius);
  expect(len(sub(target.p, x.p)) <= radiusOf(x)).toBe(kind !== "miss");
  // One 9 mm sample is 0.54 m/s but only 0.135 m/s averaged over four ticks.
  if (kind === "flick") offset = add(offset, [0, 0.009, 0]);
  openFan = true;
  if (kind === "stagger") step();
  open = true;
  step();
  expect(w.hands[side].holds).toBeNull();
  expect(w.hands[fan].holds).toBeNull();
  if (kind !== "pull" && !row) {
    expect(mine().every(c => c.data.spot === "loose" && !c.data.path)).toBe(true);
    return;
  }
  const released = w.tick;
  const settled = () => mine().every(c => c.asleep && !c.data.path && c.where === "table");
  let rest = -1, faceUp = 0, held = 0;
  for (let i = 0; i <= 240; i++) {
    if (mine().some(c => c.heldBy || c.data.spot === "fan")) held++;
    if (mine().some(c => c.data.faceUp)) faceUp++;
    for (const e of w.game.happenings)
      if (e.kind === "move_refused" || ("seat" in e && e.seat === "You" &&
        ["move", "cards_swapped", "hand_shown"].includes(e.kind))) throw Error(JSON.stringify(e));
    if (rest < 0 && settled()) rest = w.tick - released;
    if (i < 240) step();
  }
  const loose = mine().filter(c => c.data.spot !== "row").map(c => c.id);
  if (process.env.RIM_TRACE) console.log(side, kind, { released, rest, held, faceUp, loose });
  expect({ held, faceUp, loose }).toEqual({ held: 0, faceUp: 0, loose: [] });
  expect(rest).toBeGreaterThan(0);
  expect(rest).toBeLessThanOrEqual(30);
  expect(settled()).toBe(true);
  expect(mine().map(c => c.id)).toEqual(ids);
  expect(mine().map(c => c.data.slot)).toEqual([0, 1, 2, 3, 4]);
  expect(mine().every((c, i, a) => c.data.spot === "row" && c.data.on === "felt" && (!i || c.p[0] > a[i - 1].p[0]))).toBe(true);
  expect(new Set(cardsOf(w.things).map(c => c.id)).size).toBe(52);
  expect(cardsOf(w.things)).toHaveLength(52);

  // Open both grips, move away, then play with the returned cards, not a new deal.
  const away = offset;
  for (let i = 1; i <= 30; i++) { offset = lerp3(away, [0, 0, 0], i / 30); step(); }
  play({ do: "drop", hand: fan }, { do: "drop", hand: side }, { do: "rest", hand: fan }, { do: "rest", hand: side });
  open = openFan = false;
  until(() => yours("draw"));
  expect(plays).toEqual(["check"]);
  play({ do: "take", hand: fan, thing: FAN_ID }, { do: "look", hand: fan });
  expect(w.hands[fan].holds).toBe(FAN_ID);
  expect(mine().map(c => c.id)).toEqual(ids);
  expect(mine().every(c => c.heldBy === fan && c.data.spot === "fan")).toBe(true);
  const discard = mine()[1];
  play({ do: "pull", hand: side, card: 1 }, { do: "put", hand: side, at: [-0.07, 0.085] }, { do: "rest", hand: side });
  until(() => view().stage === "after_draw" && mine().length === 5);
  expect(plays).toEqual(["check", "draw:1"]);
  expect(discard.data.spot).toBe("discards");
  const after = mine().map(c => c.id);
  expect(ids).not.toContain(after[1]);
  expect(after).toEqual(ids.map((id, i) => i === 1 ? after[1] : id));
  until(() => yours("turn") && mine().every(c => !c.data.path));
  play({ do: "put", hand: fan, at: [0.08, 0.44] }, { do: "rest", hand: fan });
  until(settled);
  expect(yours("turn")).toBe(true);
  stake = view().toCallStacks;
  pot = view().potStacks;
  expect(stake).toBe(2);
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: stake }, false)!);
  until(() => charge > 0 && view().turn !== "You");
  expect(plays).toEqual(["check", "draw:1", "call"]);
  expect(charge).toBe(stake);
  expect(view().turn).toBe("Vince");
  expect(mine().map(c => c.id)).toEqual(after);
  expect(seat().cards).toHaveLength(5);
  if (process.env.RIM_TRACE) console.log(side, kind, { ids, after, before, cash: seat().dollars, pot, now: view().potStacks, plays });
}, 90000);
