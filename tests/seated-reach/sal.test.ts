// kit/13 §6, addendum 001 §5: a man's own moment takes precedence.
// B9.09 is once a night; a second independent close should now earn H2.01.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, dist, sub } from "../../src/hands/math";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { fanAimIn } from "../../src/scenes/table/fanhold";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;

function night() {
  const n = startNight({ mode: "live", preset: "night.later", seed: 2, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, v = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(v.aim, v.from),
  });
  n.setSource(m);
  for (let i = 0; i < 1800 && w.game.pending?.actor !== "You"; i++) engine.step(1);
  engine.step(120);
  assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
  const seat: Vec3 = [...w.hands.head.p];
  // B12 is the player's stake. Only a loss hands it to the dealer.
  const ring = w.things.list.find(t => t.kind === "keys")!;
  const rows: [number, string, unknown][] = [], lines: unknown[][] = [], acts: unknown[][] = [];
  const moves: string[] = [], paid: number[] = [];
  const events = () => n.set.shop.engine().raisedEvents.filter(e => /^(hands\.|temper\.)/.test(e.event))
    .map(e => [e.tick, e.event]);
  const cash = () => [...(["You", "Sal", "Vince", "Donnie"] as const).map(s => worthOf(moneyOf(w.things, s))),
    worthOf(potOf(w.things))];
  let check = () => {};
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      const t = w.tick, action = w.men.Sal.action;
      engine.step(1);
      assert(!w.hands.autoplay && !engine.lastInputs!.presses.length);
      for (const move of w.hands.moves) if (move.do !== "thing") moves.push(move.do);
      for (const e of w.game.happenings) if (e.kind === "ante_paid" && e.seat === "You") paid.push(e.stacks);
      for (const r of w.things.happened) if (r.what === "grabbed") rows.push([t, r.id, r.on]);
      if (w.men.Sal.action !== action) acts.push([t, w.men.Sal.action, ...w.men.Sal.args]);
      for (const l of w.talk.started) if (/^(H[12]|B[89])\./.test(l.lineId)) {
        assert(!l.notLoaded && w.sound.events.filter(s => s.kind === "line" && s.action === "play" &&
          !s.silent && s.tick === t && s.id === l.lineId).length === 1);
        lines.push([l.setOffTick, l.startTick, l.speaker, l.lineId]);
      }
      check();
    }
  };
  const key = (code: string, down: boolean) => m.push(w.tick, { type: "key", code, down });
  const left = () => { key("Tab", true); step(1); key("Tab", false); step(20); assert.equal(m.active(), "left"); };
  let x = 0, y = -0.2;
  const point = (p: Vec3) => {
    const xy = m.screenOf(p);
    assert(xy && xy.every(a => Math.abs(a) <= 1));
    const a = x, b = y;
    for (let i = 1; i <= 24; i++) {
      x = a + (xy[0] - a) * i / 24;
      y = b + (xy[1] - b) * i / 24;
      m.push(w.tick, { type: "move", x, y }); step(1);
    }
    step(10);
  };
  const tryFor = (name: "cigar" | "glass" | "fan" | "stack", target: () => Vec3, watch: () => void) => {
    const prompt = w.game.stepNumber, balance = cash(), side = m.active(), start = w.tick;
    let reach = 0, lean = 0, nearest = Infinity, closed = false;
    let pressing = false, covered = 0;
    check = () => {
      const d = sub(w.hands.head.p, seat), sh = add(shoulderOf(side), d);
      reach = Math.max(reach, dist(sh, w.hands[side].wrist.p));
      lean = Math.max(lean, dist(seat, w.hands.head.p));
      nearest = Math.min(nearest, dist(sh, target()));
      closed ||= w.hands[side].pinch > 0.7;
      if (pressing && w.men.Sal.action === "answer" && w.men.Sal.args[0] === "hands.grab.money.sal") covered++;
      assert(!w.hands.left.holds && !w.hands.right.holds && w.game.stepNumber === prompt && w.game.pending?.actor === "You");
      assert(ring.owner === "You" && !ring.heldBy && w.game.view!.player?.hasKeys);
      assert.deepEqual(cash(), balance);
      watch();
    };
    point(target()); key("KeyE", true); step(90); point(target());
    if (name === "cigar") key("KeyG", true); else m.push(w.tick, { type: "down" });
    pressing = true;
    step(100);
    pressing = false;
    if (name === "cigar") key("KeyG", false); else m.push(w.tick, { type: "up" });
    key("KeyE", false); step(420);
    check = () => {};
    console.log(JSON.stringify({ name, start, side, reach, lean, nearest, closed, covered, rows, events: events(), lines, acts, moves }));
    assert(reach <= arm + 0.000002 && Math.abs(lean - MOUSE_LEAN.mostM) < 0.000002);
    if (name === "stack") assert(covered >= config.clock.tickHz);
    else assert(nearest > arm);
    return closed;
  };
  return { w, m, step, left, point, tryFor, moves, paid, rows, events, lines, acts };
}

it("Sal's protected pile: one B9, then his warning on a fresh reach, never a transfer", () => {
  const { w, left, tryFor, moves, rows, events, lines, acts } = night();
  left();
  const sh = shoulderOf("left");
  const top = moneyOf(w.things, "Sal").filter(t => t.kind === "stack" && t.where === "table" && !t.data.path)
    .sort((a, b) => b.p[1] - a.p[1] || dist(a.p, sh) - dist(b.p, sh))[0]!;
  const p: Vec3 = [...top.p];
  for (const count of [1, 2]) {
    assert(tryFor("stack", () => top.p, () => {
      assert(top.owner === "Sal" && top.heldBy === null && top.data.spot === "pile" && dist(top.p, p) < 0.001);
    }));
    assert.equal(w.shop.temper.Sal, count);
    assert.equal(rows.length, count);
    assert.deepEqual(rows[count - 1].slice(1), [top.id, "Sal"]);
  }
  const a = rows[0][0], b = rows[1][0], grab = "hands.grab.money.sal";
  assert.deepEqual(events(), [[a, grab], [b, grab], [b, "temper.sal.2"]]);
  const beat = Math.round(config.clock.tickHz * Number(config.talk.gapSeconds["a beat"]));
  assert.deepEqual(lines, [[a, a + 1, "Sal", "B9.09"], [b, b + 1 + beat, "Sal", "H2.01"]]);
  const answers = acts.filter(r => r[1] === "answer" && r[2] === grab);
  assert.equal(answers.length, 2);
  for (const [i, at] of [a, b].entries()) {
    const delay = Number(answers[i][0]) - at;
    assert(delay > 0 && delay <= 12);
  }
  assert.deepEqual(moves, []);
}, 60_000);

it("far side: no false close on the cigar at rest, standing drink or drawn fan after paying", () => {
  const { w, m, step, point, tryFor, moves, paid, rows, events, lines } = night();
  const glass = w.things.list.find(t => t.id === "glass.Sal")!;
  const home: Vec3 = [...glass.p];
  assert(!tryFor("cigar", () => w.men.Sal.headDrawn!.cigar!.p, () => assert(w.men.Sal.headDrawn!.cigar)));
  assert(!tryFor("glass", () => tablePort.shape(w, glass.id)!.p,
    () => assert(glass.owner === "Sal" && !glass.heldBy && dist(home, glass.p) < 0.001)));
  assert.deepEqual(moves, []);
  point(tablePort.shape(w, "stack.You.14")!.p);
  m.push(w.tick, { type: "down" }); step(90);
  point([-0.04, tablePort.layout(w).feltY, 0.09]); m.push(w.tick, { type: "up" });
  for (let i = 0; i < 3000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "turn"); i++) step(1);
  step(60);
  assert.deepEqual(paid, [config.game.anteStacks]);
  assert.deepEqual(w.game.pending, { actor: "You", what: "turn" });
  const fan = w.things.list.filter(t => t.owner === "Sal" && t.where === "man" && t.kind === "card");
  assert.equal(fan.length, 5);
  const sh = shoulderOf(m.active());
  const seen = fanAimIn(w, w.tick);
  const card = fan.sort((a, b) => dist(sh, seen(a)!) - dist(sh, seen(b)!))[0];
  assert(!tryFor("fan", () => fanAimIn(w, w.tick)(card)!,
    () => assert(fan.every(t => t.where === "man" && t.owner === "Sal" && !t.heldBy))));
  assert.deepEqual(moves, ["push_stacks"]);
  assert.deepEqual([rows, events(), lines, w.shop.temper.Sal], [[], [], [], 0]);
}, 60_000);
