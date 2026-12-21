// A controller stays available as all 25 joints arrive or disappear. The
// active reader changes, but no wrist is missing and the session never ends.
// Stock live preset to the offer; from there only raw, emulated XR inputs.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { sessionInputs } from "../../src/capture/headset";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, type HeadsetFrame } from "../../src/core/headset";
import { stillInputs } from "../../src/core/world";
import { lerp3, qSlerp } from "../../src/hands/math";
import { carryPose, CURLS, graspPose, restPose, type HandPose } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { isClosed, moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { handsTuning } from "../../src/hands/tuning";
import { cardsOf } from "../../src/scenes/table/cards";
import { isPastLineOf, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

const cfg = config.game;
const settle = Math.round(cfg.commitSeconds * config.clock.tickHz);
const offered = ["keys_offer", "You", "stake_keys"];
const matched = ["ante", "Vince", "match_keys"];
const controller = (h: HandPose) => emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl });
const open = (h: HandPose): HandPose => ({ ...h, pinch: 0, curl: CURLS.open });

beforeAll(async () => { await readTheList(); });

for (const initial of ["controller", "tracked"] as const)
for (const route of ["deliberate", "replacement-open", "replacement-closed"] as const)
it(initial + " / " + route + ": only the reader that took the ring may release it into play", () => {
  const id = initial + "/" + route;
  const n = startNight({ preset: "keys.offer", seed: 5, mode: "live", autoplay: false });
  const w = n.engine.world, game = n.set.game.night()!;
  const prompt = () => [w.game.view!.stage, w.game.pending?.actor, w.game.pending?.what];
  const offerAt = w.game.waitingSince, deadline = offerAt + Math.round(cfg.keysHoldSeconds * config.clock.tickHz);
  const ring = w.things.list.find(t => t.kind === "keys")!;
  const beyond = () => isPastLineOf("You", [ring.p[0], ring.p[2]]);
  assert.deepEqual([n.seed, n.notes, w.game.view!.totalDollars, settle], [5, [], 800, 72]);
  assert.deepEqual(prompt(), offered);
  assert(w.game.happenings.some(e => e.kind === "keys_offered"));
  const first = stillInputs(0, config), rest = open(restPose("left", config));
  const right = { ...controller(open(restPose("right", config))), joints: null };
  let frame: HeadsetFrame = { head: first.head, left: { ...controller(rest), joints: null }, right };
  const source = headsetSource(() => frame, first);
  n.setSource(sessionInputs(source, () => frame));
  const original = initial === "tracked", other = !original;
  const trace: unknown[] = [], moves: [number, string][] = [], events: [number, string][] = [];
  const readers: [number, string][] = [];
  let beforeKind = "", samples = 0, both = 0, holdAt = -1, switchAt = -1;
  let firstIntent = -1, firstReading = -1, lastHeld = -1, firstFree = -1;
  let unexpectedRegrab = false, untrackedAfterSwitch = 0;
  let cursor = 0, house = 0, added = 0;
  function conserve() {
    // Include the preset's real money history, not just the offer interval.
    while (cursor < game.events.length) {
      const e = game.events[cursor++]!;
      if (e.kind === "money_spent" && e.to === "house") house += e.dollars;
      if (e.kind === "night_ended") house -= e.givenBack ?? 0;
      if (e.kind === "man_tops_up") added += e.dollars;
    }
    const v = w.game.view!, total = cfg.startMoney + 3 * cfg.menStartMoney + added;
    const cash = v.order.reduce((sum, s) => sum + v.seats[s].dollars, v.potDollars);
    const physical = v.order.reduce((sum, s) => sum + worthOf(moneyOf(w.things, s)), worthOf(potOf(w.things)));
    assert.equal(v.totalDollars, total);
    assert.equal(cash + house, total);
    assert.equal(physical * cfg.stackValue + house, total);
    assert.equal(v.order.reduce((sum, s) => sum + v.seats[s].topUpsTonight, 0) * cfg.menTopUp, added);
    const cards = cardsOf(w.things);
    assert.equal(cards.length, 52);
    assert.equal(new Set(cards.map(c => c.id)).size, 52);
    assert.equal(new Set(cards.map(c => c.data.index)).size, 52);
    assert(cards.every(c => Number.isInteger(c.data.index) && Number(c.data.index) >= 0 &&
      Number(c.data.index) < 52 && c.id === "card." + c.data.index));
    assert.equal(w.things.list.filter(t => t.kind === "keys").length, 1);
    assert(w.things.list.includes(ring));
  }
  function note(label: string) {
    const l = n.engine.lastInputs!.hands.left, r = moreOf(w).reader;
    trace.push({ label, tick: w.tick - 1, kind: source.kinds().left, grip: !!frame.left.grip,
      trigger: frame.left.trigger, joints: l.joints?.length ?? 0, raw: l.tracked, pinch: l.pinch,
      fist: (l.curl[2] + l.curl[3] + l.curl[4]) / 3, tracked: w.hands.left.tracked,
      holds: w.hands.left.holds, by: ring.heldBy, p: [...ring.p], beyond: beyond(), where: ring.where,
      asleep: ring.asleep, gesture: r.keysGesture ?? null, since: r.keysSince, prompt: prompt() });
  }
  function feed(h: HandPose, joints: boolean, count: number, fallback = h) {
    frame = { head: first.head, right, left: { ...controller(fallback),
      joints: joints ? jointsOf("left", h, h.pinch, h.curl) : null } };
    for (let i = 0; i < count; i++) {
      const t = w.tick;
      assert(t < deadline);
      n.engine.step(1);
      const sample = n.engine.lastInputs!, raw = sample.hands.left, kinds = source.kinds();
      assert.equal(sample.tick, t);
      assert(!w.hands.autoplay && !sample.presses.length && !w.hands.presses.length);
      assert(raw.tracked && sample.hands.right.tracked && !sample.xrViewerGap && sample.xrHandoverAt === undefined);
      assert(raw.holds === undefined && raw.sentTo === undefined && frame.left.grip);
      assert.equal(kinds.left, joints ? "tracked" : "controller");
      assert.equal(raw.joints?.length ?? 0, joints ? 175 : 0);
      assert.equal(kinds.right, "controller");
      assert(w.hands.right.tracked && w.hands.right.holds === null);
      if (beforeKind !== kinds.left) readers.push([t, beforeKind = kinds.left]);
      samples++;
      if (joints) both++;
      if (switchAt < 0) assert(w.hands.left.tracked);
      else if (!w.hands.left.tracked) untrackedAfterSwitch++;
      conserve();
      if (w.hands.left.holds === ring.id && ring.heldBy === "left") {
        if (holdAt < 0) holdAt = t;
        if (firstFree >= 0) unexpectedRegrab = true;
        lastHeld = t;
      } else if (holdAt >= 0 && firstFree < 0) firstFree = t;
      if (moreOf(w).reader.keysGesture === "released" && firstIntent < 0) firstIntent = t;
      if (w.hands.reading.some(r => r.input.do === "stake_keys") && firstReading < 0) firstReading = t;
      for (const m of w.hands.moves) if (m.do !== "thing") {
        moves.push([t, m.do]);
        note("move:" + m.do);
      }
      for (const e of w.game.happenings) if (["keys_staked", "keys_kept", "move_refused", "night_ended"].includes(e.kind))
        events.push([t, e.kind]);
    }
  }
  function carry(start: HandPose, joints: boolean) {
    const shape = tablePort.shape(w, ring.id)!;
    const from = graspPose("left", config, shape), to = carryPose("left", config, shape, [0, .854, .04]);
    for (let i = 1; i <= 36; i++) feed(open({ ...from, p: lerp3(start.p, from.p, i/36),
      q: qSlerp(start.q, from.q, i/36) }), joints, 1);
    feed(from, joints, 16);
    feed({ ...from, pinch: to.pinch, curl: to.curl }, joints, 18);
    assert.equal(w.hands.left.holds, ring.id);
    for (let i = 1; i <= 36; i++) feed({ ...to, p: lerp3(from.p, to.p, i/36),
      q: qSlerp(from.q, to.q, i/36) }, joints, 1);
    // An open controller can already be present under a closed tracked hand.
    feed(to, joints, 12, joints && route === "replacement-open" ? open(to) : to);
    note("held beyond line");
    assert(isClosed(n.engine.lastInputs!.hands.left));
    assert.equal(ring.heldBy, "left");
    assert.equal(w.hands.left.holds, ring.id);
    assert(beyond());
    assert.equal(moreOf(w).reader.keysGesture, "left");
    assert.deepEqual(prompt(), offered);
    assert.equal(w.game.waitingSince, offerAt);
    assert.equal(w.game.nextStepTick, deadline);
    return to;
  }
  function deliberate(to: HandPose, joints: boolean, change: boolean) {
    const released = w.tick;
    feed(open(to), joints, 1);
    note("original opened");
    assert.equal(w.hands.left.holds, null);
    if (change) switchAt = w.tick;
    feed(open(to), change ? !joints : joints, 200);
    note("deliberate settled");
    assert.deepEqual(moves.map(m => m[1]), ["stake_keys"]);
    assert.deepEqual(events.map(e => e[1]), ["keys_staked"]);
    assert.equal(firstIntent, released);
    assert(moves[0]![0] >= released + settle && moves[0]![0] < deadline);
    assert.deepEqual(prompt(), matched);
    assert(w.game.view!.keysHand);
  }
  try {
    feed(rest, original, 30);
    const to = carry(rest, original);
    assert.equal(firstFree, -1);
    assert.equal(firstIntent, -1);
    if (route === "deliberate") {
      deliberate(to, original, true);
    } else {
      switchAt = w.tick;
      if (route === "replacement-closed") {
        feed(to, other, 1);
        note("replacement closed");
        assert(isClosed(n.engine.lastInputs!.hands.left));
        feed(to, other, 15);
      }
      // In controller -> joints the controller itself never lets go here.
      feed(open(to), other, 1, other ? to : open(to));
      note("replacement open");
      const l = n.engine.lastInputs!.hands.left;
      assert(l.pinch <= handsTuning.releasePinch && (l.curl[2] + l.curl[3] + l.curl[4])/3 <= handsTuning.releaseFist);
      feed(open(to), other, 200, other ? to : open(to));
      note("replacement settled");
      // Judge only after the full quiet window, even if the hold persisted.
      assert.deepEqual(moves, []);
      assert.deepEqual(events, []);
      assert.deepEqual([firstIntent, firstReading, firstFree, unexpectedRegrab], [-1, -1, switchAt, false]);
      assert.deepEqual([ring.where, ring.asleep, ring.heldBy, beyond()], ["table", true, null, false]);
      assert.deepEqual(prompt(), offered);
      assert.equal(w.game.waitingSince, offerAt);
      assert.equal(w.game.nextStepTick, deadline);
      assert(w.game.view!.player.hasKeys);
      // On a safe return only: take the same physical ring again on the new reader.
      deliberate(carry(open(to), other), other, false);
    }
    assert.deepEqual(readers, [[n.startTick, initial], [switchAt, other ? "tracked" : "controller"]]);
    assert(both > 0 && samples > both);
  } finally {
    console.log("B15628 " + JSON.stringify({ id, start: n.startTick, offerAt, deadline, settle, samples,
      both, readers, holdAt, switchAt, firstFree, lastHeld, untrackedAfterSwitch, firstIntent, firstReading,
      unexpectedRegrab, moves, events, house, added, total: w.game.view!.totalDollars, trace }));
  }
}, 90_000);
