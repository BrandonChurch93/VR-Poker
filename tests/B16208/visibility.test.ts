// B16208: same reader, tracking never breaks. Adapted from B14997's
// physical two-ten journey; only the XR visibility marker is injected.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, noHeadsetHand } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs } from "../../src/core/world";
import type { MoveMade } from "../../src/game/events";
import { scriptFor } from "../../src/hands/player-script";
import { CURLS } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, isPastLineOf } from "../../src/scenes/table";
import { isMoney, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

beforeAll(async () => { await readTheList(); });

it.each(["blocked ten", "viewer gap ten", "blocked discard", "blocked fan"] as const)("%s: the release sample alone decides", scenario => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const motion = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const lean = leaningHead();
  const joints = scenario === "blocked discard";
  let blocked = false, viewerGap = false, openFan = false;
  let force: "closed" | "open" | null = null;
  const source = headsetSource((tick, world) => {
    const a = motion.at(tick, world);
    const h = a.hands.left;
    const pinch = force === "closed" ? 1 : force === "open" ? 0 : h.pinch;
    const curl = force === "closed" ? CURLS.pinchRest : force === "open" ? CURLS.open : h.curl;
    const left = joints ? { ...noHeadsetHand(), joints: jointsOf("left", h.wrist, pinch, curl) }
      : { ...emulatedController({ wrist: h.wrist, pinch, curl }), joints: null };
    return { head: lean(a), left, right: { ...emulatedController(openFan ? { ...a.hands.right, pinch: 0, curl: CURLS.open } : a.hands.right), joints: null } };
  }, stillInputs(0, config));
  night.setSource({
    get name() { return source.name; },
    at(tick, world) {
      const sample = source.at(tick, world);
      if (blocked) sample.xrWatchBlocked = true;
      if (viewerGap) sample.xrViewerGap = true;
      return sample;
    },
  });
  const view = () => w.game.view!;
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const calls: MoveMade[] = [], pushes: number[] = [], marks: Record<string, number> = {};
  const stats = () => ({ scenario, marks, tick: w.tick, pushes, calls: calls.map(e => [e.move, e.dollars]),
    due: view()?.toCallDollars, past: view()?.player.stacksPastTheLine, cash: view()?.seats.You.dollars,
    pot: view()?.potDollars, grip: w.hands.left.holds, reader: source.kinds().left });
  let betting = false, short = 0;
  let guard: (() => void) | undefined;
  const step = () => {
    engine.step(1);
    assert(!w.hands.autoplay && !engine.lastInputs!.presses.length && !w.hands.presses.length);
    if (!betting) return;
    const money = w.things.list.filter(t => isMoney(t) && t.data.spot !== "gone");
    assert.equal(new Set(money.map(t => t.id)).size, money.length);
    assert.equal(worthOf(money) * config.game.stackValue, view().totalDollars);
    assert.equal(view().totalDollars, 800);
    assert.equal(w.hands.right.holds, FAN_ID);
    assert(w.hands.right.tracked && engine.lastInputs!.hands.left.tracked);
    for (const m of w.hands.moves) if (m.do === "push_stacks") pushes.push(m.stacks);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") {
        assert.equal(e.reason, "too_few");
        short++;
      }
      if (e.kind === "move" && e.seat === "You") calls.push(e);
      assert.notEqual(e.kind, "money_spent");
    }
    guard?.();
  };
  const until = (done: () => boolean) => {
    for (let i = 0; i < 90 * config.clock.tickHz && !done(); i++) step();
    assert(done(), JSON.stringify(stats()));
  };
  const play = (...steps: ScriptStep[]) => {
    motion.add(steps);
    step();
    until(() => motion.idle());
    assert.deepEqual(motion.skipped, []);
  };
  until(() => prompt("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  until(() => prompt("turn"));
  play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
  const knock = () => play({ do: "knock", hand: "left" }, { do: "rest", hand: "left" });
  knock();
  until(() => prompt("draw"));
  const dwell = Math.ceil(config.game.commitSeconds * config.clock.tickHz) + 1;
  const interrupt = () => {
    blocked = true;
    step();
    blocked = false;
    assert(engine.lastInputs!.xrWatchBlocked && w.hands.left.tracked && w.hands.right.tracked);
    assert.equal(engine.lastInputs!.hands.left.holds, undefined);
    assert.equal(engine.lastInputs!.hands.left.sentTo, undefined);
  };
  if (scenario === "blocked discard" || scenario === "blocked fan") {
    const single = scenario === "blocked discard";
    const ids = () => tablePort.playerCards(w).map(c => c.id).sort();
    const before = ids();
    assert.equal(before.length, 5);
    const hand = single ? "left" : "right";
    if (single) play({ do: "pull", hand: "left", card: 0 });
    const id = w.hands[hand].holds!;
    if (single) assert.match(id, /^card\./);
    else assert.equal(id, FAN_ID);
    const held = w.things.list.filter(t => t.heldBy === hand);
    assert.equal(held.length, single ? 1 : 5);
    if (single) {
      force = "closed";
      play({ do: "put", hand: "left", at: [-.07, .085] });
      assert(isPastLineOf("You", [held[0].p[0], held[0].p[2]]));
    }
    interrupt();
    assert.equal(w.hands[hand].holds, id, "closed throughout the blocked sample");
    if (single) force = "open";
    else openFan = true;
    interrupt();
    assert.equal(w.hands[hand].holds, null);
    assert(held.every(t => t.heldBy === null && t.data.path && t.data.spot === "row"));
    for (let i = 0; i < 180 + dwell; i++) {
      assert(!w.hands.more.reader.drawRelease && prompt("draw"));
      assert(!w.hands.moves.some(m => m.do === "cards_past_line"));
      assert(!w.game.happenings.some(e => e.kind === "cards_swapped" && e.seat === "You"));
      if (single) assert.equal(w.hands.right.holds, FAN_ID);
      step();
    }
    assert.deepEqual(ids(), before);
    assert(held.every(t => t.asleep && !t.data.path && !t.data.faceUp && !isPastLineOf("You", [t.p[0], t.p[2]])));
    console.log(scenario, held.map(t => t.id), stats());
    return;
  }
  knock();
  until(() => prompt("turn"));
  assert.equal(view().toCallDollars, 20, JSON.stringify(stats()));
  const cash = view().seats.You.dollars, pot = view().potDollars;
  betting = true;
  marks.turn = w.tick;
  const plan = scriptFor(config, tablePort, w, { do: "push_stacks", stacks: 2 }, true, [])!;
  const [takeA, placeA, takeB, placeB] = plan;
  assert(takeA.do === "take" && takeB.do === "take" && placeA.do === "put" && placeB.do === "put");
  const first = w.things.list.find(t => t.id === takeA.thing)!;
  const second = w.things.list.find(t => t.id === takeB.thing)!;
  assert(first !== second && first.kind === "stack" && second.kind === "stack");
  const past = (t: typeof first) => isPastLineOf("You", [t.p[0], t.p[2]]);
  const pair = [first.id, second.id];
  play(takeA, placeA, { do: "rest", hand: "left" });
  until(() => view().player.stacksPastTheLine === 1);
  marks.short = w.tick;
  assert.equal(short, 1);
  guard = () => {
    assert(!calls.length && pushes.length === 1 && prompt("turn"), JSON.stringify(stats()));
    assert.equal(view().seats.You.dollars, cash);
    assert.equal(view().potDollars, pot);
    assert.equal(view().player.stacksPastTheLine, 1);
    assert.equal(worthOf(moneyOf(w.things, "You")) * config.game.stackValue, cash);
    assert(first.heldBy === null && past(first) && pair.every(id => moneyOf(w.things, "You").some(t => t.id === id)));
  };
  play(takeB);
  assert.equal(second.heldBy, "left", JSON.stringify(stats()));
  force = "closed";
  play(placeB);
  assert(second.heldBy === "left" && past(second), JSON.stringify(stats()));
  marks.over = w.tick;
  interrupt();
  assert.equal(w.hands.left.holds, second.id);
  force = "open";
  if (scenario === "blocked ten") {
    interrupt();
    assert.equal(w.hands.left.holds, null);
    assert(second.data.path && !second.heldBy);
    play({ do: "rest", hand: "left" });
    until(() => second.asleep && !second.data.path && !second.heldBy);
    for (let i = 0; i < dwell; i++) step();
    assert(!past(second));
    marks.safe = w.tick;
    console.log("short preserved", pair, stats());
    force = null;
    play(takeB);
    assert.equal(w.hands.left.holds, second.id);
    guard = undefined;
    play(placeB, { do: "rest", hand: "left" });
  } else {
    guard = undefined;
    viewerGap = true;
    step();
    viewerGap = false;
    assert(engine.lastInputs!.xrViewerGap && !engine.lastInputs!.xrWatchBlocked);
    assert.equal(w.hands.left.holds, null);
    play({ do: "rest", hand: "left" });
  }
  until(() => calls.length > 0);
  assert.deepEqual(pushes, [1, 1]);
  assert.deepEqual(calls.map(c => [c.move, c.stacks, c.dollars, c.stacksSlidBack]), [["call", 2, 20, 0]]);
  assert.equal(short, 1);
  assert.equal(view().seats.You.dollars, cash - 20);
  assert.equal(view().potDollars, pot + 20);
  assert.equal(view().player.stacksPastTheLine, 0);
  assert(pair.every(id => potOf(w.things).some(t => t.id === id)));
  assert.equal(worthOf(moneyOf(w.things, "You")) * config.game.stackValue, cash - 20);
  console.log("deliberate call", pair, stats());
}, 90_000);
