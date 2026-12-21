import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { copy } from "../../src/copy";
import { config, look } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { stillInputs, type World } from "../../src/core/world";
import { gameSystem } from "../../src/game/system";
import { sub } from "../../src/hands/math";
import { movesSystem } from "../../src/hands/moves";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { makeThing } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";
import { eyesView, overlaps, rectOfPlacement, viewRect, type Placement } from "../../src/ui/placer";
import { system as ui } from "../../src/ui/system";

const plate = (w: World) => w.ui as World["ui"] & { refusalLine: string | null; refusalPlace: Placement | null };
const duration = 3 * config.clock.tickHz;
const held = "Bring cash back to your side";

it("parks a real grip through Tab, only shows the second refusal, then takes exactly one new A", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, room = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(room.aim, room.from),
  });
  const keys = pokerKeys(), queue: string[] = [], payments: number[] = [];
  night.setSource({ name: "mouse", at: (tick, world) => ({ ...mouse.at(tick, world), presses: queue.splice(0) }) });
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      engine.step();
      for (const e of w.game.happenings) {
        assert.notEqual(e.kind, "move_refused");
        if (e.kind === "ante_paid" && e.seat === "You") payments.push(e.tick);
      }
      assert(!w.hands.more.reader.afterChange);
    }
  };
  const tab = () => {
    for (const down of [true, false]) {
      mouse.push(w.tick, { type: "key", code: "Tab", down });
      step();
    }
  };
  const pay = () => {
    const press = keys.press(w, "A");
    assert(press);
    queue.push(press);
    step();
    return w.tick - 1;
  };
  while (w.tick < 4800 && w.game.pending?.actor !== "You") step();
  step(120);
  assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
  const id = "stack.You.14", start = w.game.view!.seats.You.stacks;
  const point = mouse.screenOf(tablePort.shape(w, id)!.p)!;
  for (let i = 1; i <= 28; i++) {
    mouse.push(w.tick, { type: "move", x: point[0] * i / 28, y: -.2 + (point[1] + .2) * i / 28 });
    step();
  }
  step(18);
  mouse.push(w.tick, { type: "down" });
  step(90);
  assert.equal(w.hands.left.holds, id);
  const first = pay();
  assert.equal(plate(w).refusalLine, null);
  tab();
  mouse.push(w.tick, { type: "up" });
  step(12);
  assert.equal(mouse.active(), "right");
  assert.equal(w.hands.left.holds, id);
  assert.equal(w.hands.more.reader.blockedPayment, undefined);
  const second = pay();
  let bottom = Infinity, degrees = Infinity;
  for (let i = 0; i < duration; i++) {
    assert.equal(plate(w).refusalLine, held);
    assert.equal(w.hands.left.holds, id);
    assert.equal(mouse.active(), "right");
    const p = plate(w).refusalPlace;
    assert(p && !p.forced && Math.abs(p.distanceM - look.lens.focusM) <= .05);
    const eye = eyesView(w.hands.head, config), frame = viewRect(eye), rect = rectOfPlacement(eye, p);
    assert(rect && rect.x0 >= frame.x0 && rect.x1 <= frame.x1 && rect.y1 <= frame.y1);
    bottom = Math.min(bottom, 720 * (rect.y0 - frame.y0) / (frame.y1 - frame.y0));
    degrees = Math.min(degrees, p.capDegrees);
    for (const cap of w.ui.captions) {
      const other = cap.place && rectOfPlacement(eye, cap.place);
      if (other) assert(!overlaps(rect, other));
    }
    step();
  }
  assert(bottom >= 24);
  assert.equal(plate(w).refusalLine, null);
  assert.equal(plate(w).refusalPlace, null);
  const expired = w.tick - 1;
  tab();
  mouse.push(w.tick, { type: "down" });
  step(30);
  mouse.push(w.tick, { type: "up" });
  step(180);
  // A click on the parked stack without a drag keeps it latched (regrab).
  // Retain that negative control, then deliberately place it on our side.
  assert.equal(w.hands.left.holds, id);
  assert.deepEqual(payments, []);
  const drag = w.tick;
  mouse.push(w.tick, { type: "down" });
  step(2);
  const own = mouse.screenOf([-.14, tablePort.layout(w).feltY, .39])!;
  assert(own && own.every(c => Math.abs(c) <= 1));
  for (let i = 1; i <= 30; i++) {
    mouse.push(w.tick, { type: "move", x: point[0] + (own[0] - point[0]) * i / 30, y: point[1] + (own[1] - point[1]) * i / 30 });
    step();
  }
  step(18);
  mouse.push(w.tick, { type: "up" });
  step(180);
  assert.equal(w.hands.left.holds, null);
  assert(!tablePort.playerThingsBusy(w, "money"));
  assert.equal(tablePort.pastTheLine(w).money.length, 0);
  assert.equal(w.game.view!.seats.You.stacks, start);
  assert.deepEqual(payments, []);
  const retry = pay();
  assert.deepEqual(w.hands.moves, [{ do: "push_stacks", stacks: 1 }]);
  step(60);
  assert.deepEqual(payments, [retry]);
  assert.equal(w.game.view!.seats.You.stacks, start - 1);
  console.log({ first, second, expired, bottom, degrees, drag, retry, payments });
});

// Reader/game/UI bench: cash position and grip are inputs, not simulated motion.
function seat() {
  const engine = createEngine({ config, seed: 23, mode: "live", autoplay: false, systems: [movesSystem(tablePort), gameSystem(), ui] });
  const w = engine.world, keys = pokerKeys();
  const next = () => {
    for (let i = 0; i < 12000 && w.game.pending?.actor !== "You"; i++) engine.step();
    assert.equal(w.game.pending?.actor, "You");
    return w.game.pending!.what;
  };
  assert.equal(next(), "ante");
  const a = () => { const stamp = keys.press(w, "a"); assert(stamp); return stamp; };
  const issue = (presses: string[], headset = false) => {
    const at = w.tick;
    engine.setSource({ name: "keys", at(tick) {
      const sample = stillInputs(tick, config);
      if (tick === at) {
        sample.presses.push(...presses);
        if (headset) sample.headsetField = { fovXDegrees: 92, fovYDegrees: 84, minDepthM: .05 };
      }
      return sample;
    } });
    engine.step();
    return plate(w).refusalLine;
  };
  const ten = makeThing(w.things, "stack", [-.25, .743, .38], { owner: "You", data: { spot: "pile" } });
  return { w, engine, next, a, issue, ten };
}

it("does not count repeat, leave, stale, mixed, headset or pending physical input as another refusal", () => {
  // DOM repeats stop before stamping. Check that boundary separately from duplicate stamps in a tick.
  const page = readFileSync("src/main.ts", "utf8");
  assert.match(page, /if \(e\.repeat \|\| focused\(\).*api\.contextHold\.state\(\)\.lost\) return;\s*const press = shortcuts\.press\(world, e\.key\)/);
  const { w, a, issue, ten } = seat();
  ten.where = "air";
  const key = a();
  for (const press of [[key, "watch.leave"], [key + "x"], [key, "shortcut:stale"]]) {
    assert.equal(issue(press), null);
    assert(!w.hands.more.reader.blockedPayment);
  }
  assert.equal(issue([key], true), null);
  assert(!w.hands.more.reader.blockedPayment);
  assert.equal(issue([key, key]), null);
  assert.equal(issue([a()]), "Let the cash settle");
  assert.equal(w.hands.moves.length, 0);
  ten.where = "table";
  ten.p = [-.25, .743, -.12];
  ten.asleep = true;
  for (let i = 0; i < 2; i++) {
    issue([a()]);
    assert.equal(w.hands.reading[0]?.input.do, "push_stacks");
    assert(!w.hands.more.reader.blockedPayment && !w.hands.moves.length);
  }
});

it("leaves dealer change and required off-table returns to their existing guards", () => {
  const { w, ten, issue, a } = seat();
  ten.where = "floor";
  assert.equal(issue([a()]), null);
  assert(!w.hands.more.reader.blockedPayment);
  ten.where = "man";
  Object.assign(ten.data, { path: true, mvKind: "change_out", mvSeat: config.game.dealer, brokeAt: w.tick, mvFromHand: true });
  assert.equal(issue([a()]), null);
  assert(w.hands.more.reader.afterChange);
  assert.equal(issue([]), null);
  assert(!w.hands.more.reader.blockedPayment && !w.hands.moves.length);
});

it("shares the count with a real refusal but never replaces or extends its live explanation", () => {
  const { w, ten, issue, a, engine } = seat();
  ten.where = "hand";
  ten.heldBy = "right";
  w.hands.right.holds = ten.id;
  w.hands.left.holds = "glass.You";
  const knock = 'move:{"do":"knock"}';
  assert.equal(issue([a()]), null);
  const rules = copy.world.refusal.not_now;
  assert.equal(issue([knock]), rules);
  assert.equal(issue([a()]), rules);
  engine.step(duration - 2);
  assert.equal(plate(w).refusalLine, rules);
  assert.equal(issue([]), null);
  assert.equal(issue([a()]), held);
  assert.equal(w.hands.right.holds, ten.id);
  assert.equal(w.hands.left.holds, "glass.You");
  ten.heldBy = w.hands.right.holds = null;
  ten.where = "table";
  ten.asleep = true;
  assert.equal(issue([a()]), null);
  assert.deepEqual(w.hands.moves, [{ do: "push_stacks", stacks: 1 }]);
});

it("resets at the new turn, then accepts a fresh call but never a held key or an old ante stamp", () => {
  const { w, ten, issue, a, next, engine } = seat();
  const ante = a();
  ten.where = "air";
  assert.equal(issue([ante]), null);
  ten.where = "table";
  ten.asleep = true;
  assert.equal(issue([a()]), null);
  for (let i = 0; i < 12; i++) {
    const what = next();
    if (what === "turn" && w.game.view!.toCallStacks > 0) break;
    const action = what === "turn" ? 'move:{"do":"knock"}' : pokerKeys().press(w, what === "draw" ? "d" : what === "ante" ? "a" : "s");
    assert(action);
    issue([action]);
  }
  const call = w.game.view!.toCallStacks, bank = w.game.view!.seats.You.stacks;
  assert(call > 0);
  ten.where = "hand";
  ten.heldBy = "left";
  w.hands.left.holds = ten.id;
  assert.equal(issue([ante]), null);
  assert(!w.hands.more.reader.blockedPayment);
  const first = w.tick;
  assert.equal(issue([a()]), null);
  assert.equal(issue([a()]), held);
  ten.where = "table";
  ten.heldBy = w.hands.left.holds = null;
  ten.asleep = true;
  engine.step(30);
  assert.equal(w.game.view!.seats.You.stacks, bank);
  const retry = w.tick;
  assert.equal(issue([a()]), null);
  assert.deepEqual(w.hands.moves, [{ do: "push_stacks", stacks: call }]);
  assert.equal(w.game.view!.seats.You.stacks, bank - call);
  assert(w.game.happenings.some(e => e.kind === "move" && e.seat === "You" && e.move === "call"));
  console.log({ call, first, retry, bank });
});
