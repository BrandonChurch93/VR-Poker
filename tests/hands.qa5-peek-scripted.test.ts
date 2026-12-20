// B8 through the same native ScriptRows as hands(script) in capture/api.ts.
// ScriptStep.gaze turns but cannot lean forward. At rest, keep the hands
// and play a JSON head track to the measured E endpoints of the mouse test.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource, type ScriptRow } from "../src/core/inputs";
import type { Pose, Vec3 } from "../src/core/world";
import { dist, dot, lerp3, norm, qAngle, qSlerp, rot, smooth, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { qFacing } from "../src/hands/skeleton";
import { scriptedHands } from "../src/hands/sources/scripted";
import { fanAimIn } from "../src/scenes/table/fanhold";
import { tablePort as port } from "../src/hands/table-port";
import { cardOfThing, cardsOf, deckCards, fanUpOf, handOf } from "../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const seats = ["You", "Vince", "Sal", "Donnie"] as const;
function play(man: "Vince" | "Donnie", seed: number) {
  const night = startNight({ preset: "night.later", seed, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const script = scriptedHands(config, port, engine.ctx.random);
  night.setSource(script);
  const view = () => w.game.view!;
  const balance = () => {
    const cash = seats.map(s => worthOf(moneyOf(w.things, s)));
    const pot = worthOf(potOf(w.things));
    assert.deepEqual(cash, seats.map(s => view().seats[s].stacks));
    assert.equal(pot, view().potStacks);
    assert.equal(cash.reduce((a, b) => a + b, pot), 80);
    return [...cash, pot];
  };
  const deal = () => {
    const deck = deckCards(w.things);
    const hands = seats.map(s => handOf(w.things, s));
    assert.equal(deck.length, 32);
    hands.forEach((a, i) => {
      assert.equal(a.length, 5);
      assert.deepEqual(a.map(cardOfThing), view().seats[seats[i]].cards);
    });
    const all = [...deck, ...hands.flat()];
    assert.equal(cardsOf(w.things).length, 52);
    assert.equal(new Set(all.map(t => t.id)).size, 52);
    assert.equal(new Set(all.map(t => t.data.index)).size, 52);
    return all.map(t => t.id);
  };
  const inputs: string[] = [], lines: (string | number)[][] = [];
  let paid = -1;
  const closes: (string | number)[][] = [], events: (string | number | null | undefined)[][] = [];
  let watch = () => {};
  const tick = () => {
    const t = w.tick;
    engine.step(1);
    assert(!w.hands.autoplay && !engine.lastInputs!.presses.length);
    for (const m of w.hands.moves) if (m.do !== "thing") inputs.push(m.do);
    for (const e of w.game.happenings) {
      if (e.kind === "ante_paid" && e.seat === "You") paid = t;
      if (e.kind === "thing_done" && (e.name === "lean.cards" || e.name.startsWith("hands.grab.cards."))) {
        assert.equal(e.happenedTick, t);
        assert.equal(e.tick, t);
        assert(w.hands.moves.some(m => m.do === "thing" && m.name === e.name && m.man === man && m.happenedTick === t));
        events.push([t, e.name, e.man]);
      }
    }
    for (const h of w.things.happened) if (h.what === "grabbed") closes.push([t, h.id, String(h.on)]);
    for (const l of w.talk.started) if (l.lineId.startsWith("B8.")) {
      assert.equal(l.startTick, t);
      assert.notEqual(l.notLoaded, true);
      assert.equal(w.sound.events.filter(s => s.kind === "line" && s.action === "play" &&
        !s.silent && s.tick === t && s.id === l.lineId).length, 1);
      lines.push([l.setOffTick!, t, l.speaker, l.momentId!, l.lineId]);
    }
    watch();
  };
  const step = (n: number) => { for (let i = 0; i < n; i++) tick(); };
  const until = (ok: () => boolean, limit: number) => {
    for (let i = 0; i < limit && !ok(); i++) tick();
    assert(ok(), JSON.stringify([w.tick, w.game.pending, inputs, lines]));
  };
  step(370);
  assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
  script.add(scriptFor(config, port, w, { do: "push_stacks", stacks: 1 }, false)!);
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn", 3000);
  step(60);
  assert(paid > 0 && view().stage === "before_draw");
  if (seed === 4) {
    script.add([{ do: "knock", hand: "right" }, { do: "rest", hand: "right" }]);
    step(100);
    until(() => w.game.pending?.actor === "You", 2500);
    step(65);
  }
  const prompt = w.game.stepNumber, cards = deal(), money = balance();
  assert.equal(w.game.pending?.what, "turn");
  assert.equal(view().potStacks, seed === 4 ? 7 : 4);
  assert(script.idle());
  assert.deepEqual(script.skipped, []);
  const row = handOf(w.things, man);
  const home = structuredClone(w.hands.head);
  const target = fanAimIn(w, w.tick)(row[2]) ?? row[2].p;
  const raised = man === "Donnie" || seed === 4;
  assert(row.every(c => fanUpOf(c) === (raised ? 1 : 0)));
  const eye: Vec3 = man === "Donnie" ? [0.1123758, 1.1336333, 0.6470074] :
    raised ? [-0.1691738, 1.1200412, 0.4907485] : [-0.0255898, 1.0723708, 0.469238];
  const facing = (p: Vec3): Pose => ({ p, q: qFacing(norm(sub(target, p)), [0, -1, 0]) });
  const hz = config.clock.tickHz, start = w.tick;
  const path: Pose[] = [home];
  const go = (to: Pose, ticks: number) => {
    const from = path.at(-1)!;
    for (let i = 1; i <= ticks; i++) {
      const u = smooth(i / ticks);
      const head = { p: lerp3(from.p, to.p, u), q: qSlerp(from.q, to.q, u) };
      const last = path.at(-1)!;
      assert(dist(head.p, last.p) * hz <= 0.7);
      assert(qAngle(last.q, head.q) * hz <= Math.PI);
      path.push(head);
    }
  };
  const look = facing(home.p), close = facing(eye);
  go(look, hz);
  go(look, hz);
  const lean = start + path.length;
  go(close, 78);
  go(close, hz);
  const back = start + path.length;
  go(look, 78);
  go(home, hz);
  const rows: ScriptRow[] = path.map((head, i) => ({ tick: start + i, head }));
  const { left, right } = engine.lastInputs!.hands;
  const rest = ({ wrist, pinch, curl, joints }: typeof left) => ({ wrist, pinch, curl, joints });
  rows[0].left = rest(left);
  rows[0].right = rest(right);
  night.setSource(scriptedSource(JSON.parse(JSON.stringify(rows)), config));
  const progress: [number, number][] = [];
  let distance = Infinity, angle = Infinity;
  watch = () => {
    const t = w.tick - 1;
    const got = w.hands.head, expected = path[t - start] ?? home;
    assert(dist(got.p, expected.p) < 1e-6);
    assert(dot(rot(got.q, [0, 0, -1]), rot(expected.q, [0, 0, -1])) > 0.99999);
    assert.equal(w.game.stepNumber, prompt);
    assert.equal(w.hands.left.holds, null);
    assert.equal(w.hands.right.holds, null);
    const up = fanUpOf(row[0]);
    for (const c of row) {
      assert(c.owner === man && c.data.faceUp !== true && c.heldBy === null);
      assert.equal(fanUpOf(c), up);
    }
    if (progress.at(-1)?.[1] !== up) progress.push([t, up]);
    if (t === lean + 77) {
      const at = fanAimIn(w, t)(row[2]) ?? row[2].p;
      distance = dist(got.p, at);
      angle = Math.acos(Math.min(1, dot(norm(sub(at, got.p)), rot(got.q, [0, 0, -1])))) * 180 / Math.PI;
    }
  };
  step(lean - start);
  assert.deepEqual([closes, events, lines], [[], [], []]);
  step(path.length - (lean - start) + 360);
  console.log({ seed, man, paid, start, lean, back, distance, angle, inputs, events, lines, progress, money });
  assert.deepEqual(closes, []);
  assert.deepEqual(inputs, seed === 4 ? ["push_stacks", "knock"] : ["push_stacks"]);
  const [trigger, answer, sal, id] = seed === 4 ? [2173, 2173, 2218, "B8.01"] as const :
    man === "Donnie" ? [1680, 1697, 1842, "B8.06"] as const : [1680, 1697, 1892, "B8.03"] as const;
  assert.deepEqual(events, [[trigger, "lean.cards", man]]);
  assert(trigger >= lean + hz / 2 - 1 && trigger < back);
  assert(angle < 3 && distance > 0.45 && distance < (seed === 4 ? 0.81 : 0.72));
  assert.deepEqual(lines, [[trigger, answer, man, man === "Vince" ? "B8.m01" : "B8.m02", id],
    [trigger, sal, "Sal", "B8.m03", "B8.10"]]);
  if (seed === 4) {
    assert.equal(progress[0][1], 1);
    assert.equal(progress[1][0], answer + 1);
    assert(progress.length > 3);
    assert(progress.slice(1).every(([, up], i) => up < progress[i][1]));
    assert.deepEqual(progress.at(-1), [answer + 13, 0]);
    assert(row.every(c => c.where === "table" && c.data.spot === "row" && c.data.faceUp === false));
  } else assert.deepEqual(progress.map(p => p[1]), [raised ? 1 : 0]);
  assert.deepEqual(deal(), cards);
  assert.deepEqual(balance(), money);
  assert.deepEqual(w.game.pending, { actor: "You", what: "turn" });
}
for (const [man, seed] of [["Vince", 4], ["Donnie", 1987], ["Vince", 1987]] as const)
  it(`native ScriptRow: B8 ${man} seed ${seed}, look then lean and return`, () => play(man, seed), 60_000);
