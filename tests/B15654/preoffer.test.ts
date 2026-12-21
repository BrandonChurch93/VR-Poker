// B15654: a controller takes the ring during the losing hand's payout.
// The only difference between runs is whether joints take over before H2.
// The real game makes the offer. No preset, clock edits or synthetic events.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { sessionInputs } from "../../src/capture/headset";
import { createEngine } from "../../src/core/engine";
import { headsetSource, type HeadsetFrame } from "../../src/core/headset";
import { scriptedSource } from "../../src/core/inputs";
import { makeSystems } from "../../src/core/systems";
import { stillInputs, type InputSource } from "../../src/core/world";
import { playerHands } from "../../src/hands";
import { lerp3, qSlerp } from "../../src/hands/math";
import { autoplayHands } from "../../src/hands/player-script";
import { carryPose, CURLS, graspPose, restPose, type HandPose } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { isClosed, moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { seatSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { isPastLineOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { LOSE_H1, WIN_KEYS, shortBrokeConfig } from "../helpers/keys-decks";

const controller = (h: HandPose) => ({ ...emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl }), joints: null });
const open = (h: HandPose): HandPose => ({ ...h, pinch: 0, curl: CURLS.open });
beforeAll(async () => { console.log((await readTheList()).said); });

for (const replace of [false, true]) it(replace
  ? "closed joints arriving between hands cannot inherit the controller's keys wager"
  : "the same controller may carry its grip through the offer and release once",
async ({ onTestFinished }) => {
  const cfg = shortBrokeConfig(), seed = 7;
  const commit = Math.round(cfg.game.commitSeconds * cfg.clock.tickHz);
  const hold = Math.round(cfg.game.keysHoldSeconds * cfg.clock.tickHz);
  assert.deepEqual([commit, hold, cfg.game.keysMatchStacks], [72, 1200, 5]);
  const sal = await joinFromDisk("rough");
  seatSal(sal, cfg);
  const off = registerSalHandSteps(sal, cfg);
  onTestFinished(() => { off(); sal.dispose(); });
  const set = makeSystems({ config: cfg, playerByHands: true,
    stackedDeck: hand => hand === 1 ? LOSE_H1 : hand === 2 ? WIN_KEYS : null });
  const engine = createEngine({ seed, mode: "live", config: cfg, systems: set.systems, autoplay: true });
  const w = engine.world, ring = w.things.list.find(t => t.kind === "keys")!;
  let input: InputSource = scriptedSource([], cfg);
  engine.setSource(autoplayHands(playerHands(cfg, tablePort, engine.ctx.random, {}),
    { name: "scripted", at: (tick, world) => input.at(tick, world) }));
  const beyond = () => isPastLineOf("You", [ring.p[0], ring.p[2]]);
  const owns = () => w.hands.left.holds === ring.id && ring.heldBy === "left";
  const observations: unknown[] = [], voices = new Map<string, unknown>();
  const events: [number, string][] = [], moves: [number, string][] = [];
  const matches: [number, string, number][] = [];
  let payout = -1, ended = -1, change = -1, offer = -1, release = -1;
  let taken = -1, free = -1, regrab = -1, intent = -1, reading = -1, deal = -1;
  let effectiveLosses = 0, stake = -1, kept = -1, useJoints = false;
  const rest = open(restPose("left", cfg)), right = controller(open(restPose("right", cfg)));
  const frame: HeadsetFrame = { head: stillInputs(0, cfg).head, left: controller(rest), right };
  const note = (label: string) => observations.push({ label, tick: w.tick - 1, stage: w.game.view?.stage,
    pending: w.game.pending, since: w.game.waitingSince, next: w.game.nextStepTick,
    tracked: w.hands.left.tracked, byJoints: moreOf(w).left.seen?.playByJoints,
    hold: w.hands.left.holds, heldBy: ring.heldBy, where: ring.where, asleep: ring.asleep,
    p: [...ring.p], beyond: beyond(), gesture: moreOf(w).reader.keysGesture ?? null,
    donnieBusyUntil: w.men.Donnie.busyUntil, saying: set.talk.talk()?.talk.saying() });
  try {
    // Standard short-bankroll H1, as in engine.keys-hands. Stop at payout,
    // not at the next offer: every tick from here is raw emulated XR.
    while (payout < 0 && w.tick < 40_000 && !w.game.over) {
      engine.step(1);
      for (const e of w.game.happenings) if (e.kind === "pot_pushed") {
        assert.equal(e.hand, 1);
        assert(!e.to.includes("You"));
        payout = e.tick;
      }
    }
    assert(payout >= 0 && w.game.view!.seats.You.dollars === 0);
    assert.equal(w.game.pending?.what, "end_hand");
    w.hands.autoplay = false;
    const src = headsetSource(() => frame, engine.lastInputs!);
    input = sessionInputs(src, () => frame);
    note("H1 payout");
    function feed(h: HandPose, count = 1, fallback = h) {
      frame.left = { ...controller(fallback), joints: useJoints ? jointsOf("left", h, h.pinch, h.curl) : null };
      for (let i = 0; i < count; i++) {
        const t = w.tick;
        assert(!w.game.over && t < payout + 10_000, "bounded live transition");
        engine.step(1);
        const sample = engine.lastInputs!, l = sample.hands.left;
        assert.equal(sample.tick, t);
        assert(!w.hands.autoplay && !sample.presses.length && !w.hands.presses.length);
        assert(!sample.xrViewerGap && sample.xrHandoverAt === undefined);
        assert(l.tracked && l.holds === undefined && l.sentTo === undefined && frame.left.grip);
        assert(sample.hands.right.tracked && w.hands.right.tracked && w.hands.right.holds === null);
        assert.equal(src.kinds().left, useJoints ? "tracked" : "controller");
        assert.equal(l.joints?.length ?? 0, useJoints ? 175 : 0);
        assert.equal(w.things.list.find(t => t.kind === "keys"), ring);
        if (!w.hands.left.tracked) effectiveLosses++;
        if (owns()) {
          if (taken < 0) taken = t;
          if (free >= 0 && regrab < 0) regrab = t;
        } else if (taken >= 0 && free < 0) free = t;
        if (moreOf(w).reader.keysGesture === "released" && intent < 0) intent = t;
        if (reading < 0 && w.hands.reading.some(r => r.input.do === "stake_keys")) reading = t;
        for (const m of w.hands.moves) if (m.do !== "thing") moves.push([t, m.do]);
        for (const v of set.talk.talk()!.talk.saying())
          if (v.lineId.startsWith("B12.")) voices.set(v.lineId, v);
        for (const e of w.game.happenings) {
          if (e.kind === "hand_ended") { assert.equal(e.dollarsAfter.You, 0); ended = t; }
          if (e.kind === "keys_offered") { assert.equal(e.hand, 2); assert.equal(offer, -1); offer = t; }
          if (e.kind === "keys_staked") stake = t;
          if (e.kind === "keys_kept") kept = t;
          if (e.kind === "keys_matched") matches.push([t, e.man, e.stacks]);
          if (e.kind === "deal_done") deal = t;
          if (e.kind.startsWith("keys_") || ["hand_ended", "move_refused", "deal_done", "night_ended"].includes(e.kind)) {
            events.push([t, e.kind]);
            note(e.kind);
          }
        }
        if (t === stake + 90 && stake >= 0) note("first match due");
      }
    }
    function travel(from: HandPose, to: HandPose, count: number) {
      for (let i = 1; i <= count; i++) feed({ ...to, p: lerp3(from.p, to.p, i / count),
        q: qSlerp(from.q, to.q, i / count) });
    }
    feed(rest, 30);
    const shape = tablePort.shape(w, ring.id)!;
    const at = graspPose("left", cfg, shape);
    const lifted = carryPose("left", cfg, shape, [ring.p[0], ring.p[1] + .08, ring.p[2]]);
    const across = carryPose("left", cfg, shape, [0, .854, .04]);
    travel(rest, at, 36);
    feed(at, 16);
    const closed = { ...at, pinch: lifted.pinch, curl: lifted.curl };
    feed(closed, 18);
    assert(owns(), "actually acquired the ring at H1 payout");
    travel(closed, lifted, 12);
    while (ended < 0) feed(lifted);
    assert(owns() && !beyond() && taken < ended && free < 0);
    assert.equal(w.game.pending?.what, "start_hand");
    assert.equal(w.game.view!.stage, "none");
    assert.equal(moreOf(w).left.seen?.playByJoints, false);
    change = w.tick;
    useJoints = replace;
    feed(lifted);
    note("first closed tick between hands");
    assert(isClosed(engine.lastInputs!.hands.left));
    while (offer < 0) feed(lifted);
    assert(change < offer);
    assert.deepEqual([w.game.view!.stage, w.game.pending, w.game.waitingSince, w.game.nextStepTick],
      ["keys_offer", { actor: "You", what: "stake_keys" }, offer, offer + hold]);
    // Both hands follow the same path. No new close after the switch.
    travel(lifted, across, 36);
    feed(across, 12);
    note("before opening");
    if (!replace) assert(owns() && beyond());
    release = w.tick;
    // Where joints took over the original controller never opens.
    const opened = open(across), fallback = replace ? across : opened;
    feed(opened, 1, fallback);
    note("opened");
    assert(!isClosed(engine.lastInputs!.hands.left));
    feed(opened, 200, fallback);
    note("quiet window");
    const quiet = [w.game.view!.stage, w.game.pending, w.game.waitingSince, w.game.nextStepTick,
      w.game.view!.player.hasKeys, ring.where, ring.asleep, ring.heldBy, beyond()];
    // Keep the evidence even if an inherited grip staked. Observe either
    // expiry or the deal, not an arbitrary intermediate actor.
    while (deal < 0 && kept < 0 && w.tick <= offer + hold + 2400) feed(opened, 1, fallback);
    assert.equal(regrab, -1);
    assert(!events.some(([, kind]) => kind === "move_refused"));
    if (replace) {
      assert.deepEqual(moves, [], "replacement reader must not stake an inherited grip");
      assert.deepEqual([free, effectiveLosses, intent, reading, stake], [change, 1, -1, -1, -1]);
      assert.deepEqual(quiet, ["keys_offer", { actor: "You", what: "stake_keys" }, offer, offer + hold,
        true, "table", true, null, false]);
      assert.deepEqual([kept, deal, matches], [offer + hold, -1, []]);
      assert(w.game.view!.player.hasKeys);
    } else {
      assert.deepEqual([free, effectiveLosses, intent, kept], [release, 0, release, -1]);
      assert(reading >= release && stake === reading + commit && stake < offer + hold);
      assert.deepEqual(moves, [[stake, "stake_keys"]]);
      assert.deepEqual(events.filter(([, k]) => k === "keys_staked"), [[stake, "keys_staked"]]);
      assert.deepEqual(matches.map(([, man, stacks]) => [man, stacks]), [["Donnie", 5], ["Vince", 5], ["Sal", 5]]);
      assert(stake < matches[0][0] && matches[0][0] < matches[1][0] && matches[1][0] < matches[2][0] && matches[2][0] < deal);
    }
  } finally {
    console.log("B15654 " + JSON.stringify({ replace, seed, payout, ended, taken, change, offer, release,
      free, regrab, effectiveLosses, intent, reading, commit, stake, kept, deal, moves, events, matches,
      voices: [...voices.values()], observations }));
  }
}, 180_000);
