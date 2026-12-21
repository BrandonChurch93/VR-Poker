// Inputs are controller poses, triggers and squeezes, not holds or card IDs.
// All times below are simulation steps (published world.tick minus one).
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type Pose } from "../../src/core/world";
import { add, dist, lerp3, qSlerp, rot } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { graspPose } from "../../src/hands/poses";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, FAN_PLATE_BELOW_MIDDLES_M } from "../../src/scenes/table/queries";
import { cardsOf, handOf, rowCardPose } from "../../src/scenes/table/cards";
import { DEAL_ID, dealCounts, markTicksOf, type DealtRow } from "../../src/sound/deal";
import { createLoader } from "../../src/sound/loader";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeNode, FakePanner, fakeFile } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
import { madeUpSite } from "../../src/sound/testing/night";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

beforeAll(async () => console.log((await readTheList()).said));

function panner(node: FakeNode, depth = 0): FakePanner | undefined {
  if (node instanceof FakePanner) return node;
  if (depth < 7) for (const out of node.outputs) if (out instanceof FakeNode) {
    const found = panner(out, depth + 1);
    if (found) return found;
  }
}

async function run(throwFifth: boolean) {
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, hz = engine.ctx.clock.tickHz;
  const planner = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const lean = leaningHead();
  const mine = () => handOf(w.things, "You");
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const site = madeUpSite({ sounds: [DEAL_ID, "cards.floor", "cards.pickup"], lines: [], music: [] });
  const audio = new FakeAudio();
  const loader = createLoader({ fetchBytes: site.fetchBytes, decode: b => audio.decodeAudioData(
    fakeFile(new TextDecoder().decode(b).split(" ")[1], 1, 2)),
    log: () => {}, now: () => 0 });
  loader.begin();
  await loader.idle();
  const player = createPlayer({ audio, loader, config, clock: engine.ctx.clock });
  await player.resume();
  const starts: { tick: number; take: number; at: number[] | null; offset: number | undefined }[] = [];
  const rows: DealtRow[] = [];
  const landings = new Map<string, number>();
  const restErrors: number[] = [];
  let homeTick = -1, homeError = -1;
  const custody: [number, string | null][] = [];
  let held: string | null = null, flick = -1, id = "", last = -1, close = -1, aim: Pose | undefined;
  let closing = false, arrival = -1, exposure = 0, attempted = 0, covered = 0;
  const blend = (a: Pose, b: Pose, t: number) => ({ p: lerp3(a.p, b.p, t), q: qSlerp(a.q, b.q, t) });
  const source = headsetSource((t, world) => {
    const a = planner.at(t, world), right = a.hands.right;
    if (flick >= 0) {
      // Same physical flick as interrupted-card/return.ts, without tracking loss.
      const i = flick++;
      const lift = Math.max(0, Math.min(1, i / 22, (78 - i) / 22));
      const out = Math.max(0, Math.min(1, (i - 44) / 8, (78 - i) / 24));
      right.wrist.p = add(right.wrist.p, [0, 0.115 * lift, -0.15 * out]);
    }
    if (aim) {
      const share = Math.max(0, Math.min(1, (t - close + 30) / 26));
      const up = .014 + .115 * Math.min(1, Math.max(0, (t - close - 9) / 20));
      right.wrist = blend(right.wrist, { p: add(aim.p, [0, up, 0]), q: aim.q }, share);
      closing = t >= close;
      right.pinch = closing ? 1 : 0;
    }
    const controller = emulatedController(right);
    if (aim) controller.trigger = controller.squeeze = closing ? 1 : 0;
    return { head: lean(a), left: { ...emulatedController(a.hands.left), joints: null },
      right: { ...controller, joints: null } };
  }, stillInputs(0, config));
  n.setSource(source);
  const identities = new Map<string, string>();
  const step = () => {
    const tick = w.tick;
    if (tick > 5600) throw Error("missed gesture " + JSON.stringify({ tick, custody, id, last, close, arrival }));
    if (aim && tick >= close && tick <= (throwFifth ? arrival : last)) {
      const choices = tablePort.all(w, "aim");
      attempted++;
      if (choices.some(c => c.id === id || (!throwFifth && c.id === FAN_ID))) exposure++;
    }
    engine.step(1);
    const deck = cardsOf(w.things);
    assert.equal(deck.length, 52);
    assert.equal(new Set(deck.map(c => c.id)).size, 52);
    for (const card of deck) {
      const face = card.data.rank + ":" + card.data.suit;
      if (!identities.has(card.id)) identities.set(card.id, face);
      assert.equal(face, identities.get(card.id));
    }
    assert.equal(identities.size, 52);
    assert.equal(new Set(identities.values()).size, 52);
    assert(!w.hands.autoplay && !w.hands.presses.length && !engine.lastInputs!.presses.length);
    assert(!w.game.happenings.some(e => e.kind === "move_refused" || e.kind === "money_spent"));
    if (w.hands.right.holds !== held) custody.push([tick, held = w.hands.right.holds]);
    if (arrival >= 0 && homeTick < 0) {
      const returning = deck.find(c => c.id === id)!;
      if (!returning.data.path && returning.asleep && returning.heldBy === null) {
        homeTick = tick;
        homeError = dist(returning.p, rowCardPose("You", 4).p) * 1000;
      }
    }
    for (const h of w.things.happened) {
      if (h.what === "dealt") rows.push(structuredClone(h) as DealtRow);
      if (h.what === "landed" && h.on === "felt" && rows.some(r => r.id === h.id) && !landings.has(h.id)) {
        landings.set(h.id, tick);
        restErrors.push(dist(h.at, rows.find(r => r.id === h.id)!.at) * 1000);
      }
    }
    const before = audio.starts.length;
    audio.advance(1/hz);
    player.sync(w);
    player.sync(w); // rereading the same frame must not start the same row twice
    for (const s of audio.starts.slice(before)) {
      const take = loader.pieces(DEAL_ID).findIndex((_, i) => loader.buffer(DEAL_ID, i) === s.buffer);
      if (take !== -1) starts.push({ tick, take, at: panner(s)?.at ?? null, offset: s.started?.offset });
    }
    covered++;
  };
  const until = (ok: () => boolean) => { while (!ok()) step(); };
  const play = (...steps: ScriptStep[]) => {
    planner.add(steps); step(); until(() => planner.idle());
    assert.deepEqual(planner.skipped, []);
  };
  until(() => prompt("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  until(() => rows.some(r => r.seat === "You"));
  const target = rows.filter(r => r.seat === "You").sort((a,b) => b.restTick - a.restTick)[0];
  id = target.id;
  last = target.restTick;
  const evidence = () => {
    const events = w.sound.events.filter(e => e.id === DEAL_ID && e.action === "play");
    const own = rows.filter(r => r.seat === "You").map(r => ({
      id: r.id, leave: r.leaveTick, rest: r.restTick, landed: landings.get(r.id),
      starts: starts.filter(s => s.at && dist(s.at as [number,number,number], r.at) < 1e-6)
        .map(s => [s.tick, s.tick + markTicksOf(s.take, hz)]),
    }));
    console.log(JSON.stringify({ throwFifth, covered, last, id, close, arrival, attempted, exposure,
      custody, homeTick, homeError, maxLandingMm: Math.max(...restErrors), plan: dealCounts(w),
      events: events.length, sourceStarts: starts.length, own, starts,
      other: w.sound.events.filter(e => e.id.startsWith("cards.") && e.id !== DEAL_ID).map(e => [e.tick, e.id, e.source]) }));
    assert.equal(rows.length, 20);
    assert.equal(starts.length, rows.length);
    assert.equal(events.length, rows.length);
    assert.equal(dealCounts(w).waiting, 0);
    assert.equal(landings.size, rows.length);
    for (const r of rows) {
      assert.equal(landings.get(r.id), r.restTick);
      const hits = starts.filter(s => s.at && dist(s.at as [number,number,number], r.at) < 1e-6);
      assert.equal(hits.length, 1, r.id);
      const hit = hits[0];
      assert.equal(hit.offset, 0);
      assert.equal(hit.tick + markTicksOf(hit.take, hz), r.restTick);
      assert(events.some(e => e.tick === hit.tick && e.take === hit.take && e.at && dist(e.at, r.at) < 1e-6));
    }
    assert.equal(exposure, 0);
    assert(attempted > 0);
  };
  if (!throwFifth) {
    const middle = rowCardPose("You", 2);
    const p = add(middle.p, rot(middle.q, [0, 0, FAN_PLATE_BELOW_MIDDLES_M]));
    aim = graspPose("right", config, { id: FAN_ID, kind: "fan", p, q: middle.q, count: 5,
      radius: .06, halfHeight: .002, flat: true, where: "table" });
    close = last - 4;
    until(() => w.tick > last + 100);
    evidence();
    assert(closing && custody.some(([t,k]) => k === FAN_ID && t === last+1));
    assert(mine().length === 5 && mine().every(c => c.heldBy === "right" && !c.data.path));
    return;
  }
  until(() => prompt("turn"));
  play({ do: "take", hand: "left", thing: FAN_ID }, { do: "look", hand: "left" });
  play({ do: "knock", hand: "right" }, { do: "rest", hand: "right" });
  until(() => prompt("draw"));
  const slot = 4, card = mine()[slot];
  id = card.id;
  const money = () => [w.game.view!.potDollars, w.game.view!.seats.You.dollars, w.game.stepNumber];
  const before = money(), order = mine().map(c => c.id);
  play({ do: "pull", hand: "right", card: slot });
  assert(card.heldBy === "right");
  flick = 0;
  planner.add([{ do: "toss", hand: "right", toward: [.18,.02] }, { do: "rest", hand: "right" }]);
  until(() => !!w.things.cardThrows?.some(x => x.id === id));
  const launch = w.tick-1;
  until(() => card.data.spot === "row" && !!card.data.path);
  const turn = w.tick-1, home = rowCardPose("You", slot);
  arrival = turn + Number(card.data.homeN) - Number(card.data.homeK);
  console.log(JSON.stringify({ launch, turn, predictedHome: arrival, away: dist(card.p, home.p) }));
  aim = graspPose("right", config, { ...tablePort.shape(w, id)!, ...home, where: "table" });
  close = arrival - 3;
  until(() => w.tick > arrival + 110);
  evidence();
  assert(homeTick === arrival && homeError <= config.hands.checks.returnToleranceMm);
  assert(homeTick - launch <= config.shop.returnSeconds * hz);
  assert(custody.some(([t,k]) => k === id && t > arrival));
  assert.equal(card.heldBy, "right");
  assert(!card.data.path && !w.things.cardThrows?.length);
  assert(prompt("draw") && w.hands.left.holds === FAN_ID);
  assert.deepEqual(money(), before);
  assert.deepEqual(mine().map(c => c.id), order);
  assert(!w.sound.events.some(e => e.tick >= launch && (e.id === DEAL_ID || e.id === "cards.floor")));
}

it("closes before the fifth card stops, then lifts on the first legal step", () => run(false), 90000);
it("closes over a thrown fifth card on its return; no second deal or floor sound", () => run(true), 90000);
