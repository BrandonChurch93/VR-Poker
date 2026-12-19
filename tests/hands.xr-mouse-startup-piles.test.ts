// One continuous night. Only the live source changes; no game writes, scripted moves or time skips.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { stillInputs, type HandSide, type Inputs, type Vec3 } from "../src/core/world";
import { dist, sub, tidy3 } from "../src/hands/math";
import { BOUND } from "../src/hands/reach";
import { jointsOf } from "../src/hands/skeleton";
import { headLean, shoulderFor, SLEEVE } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";
import { emulatedController } from "../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });
const sides = ["left", "right"] as const;
const id = "stack.You.14";
type Saved = { s: { button: boolean; left: { mode: string; holds: string | null } } };

function night(tracked: boolean) {
  const n = startNight({ preset: "night.later", mode: "live", seed: 3199234265, byHands: true, autoplay: false });
  const w = n.engine.world, rest = stillInputs(0, config);
  const { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const makeMouse = () => mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  const mouse = makeMouse(), saved = () => (mouse.save() as Saved).s;
  let frame: HeadsetFrame | null = null, samples = 0;
  const xr = headsetSource(() => frame, rest);
  const live = sessionInputs({
    get name() { return frame ? xr.name : mouse.name; },
    at(t, world) {
      if (frame) return xr.at(t, world);
      samples++;
      return mouse.at(t, world);
    },
  }, () => frame);
  n.setSource(live);
  const button = (type: "up" | "down" | "cancel") => mouse.push(w.tick, { type });
  const at = (p: Vec3) => {
    const xy = mouse.screenOf(p);
    assert(xy && xy.every(v => Math.abs(v) < 1));
    mouse.push(w.tick, { type: "move", x: xy[0], y: xy[1] });
  };
  const thing = (name: string) => w.things.list.find(t => t.id === name)!;
  const ante = () => w.game.pending?.actor === "You" && w.game.pending.what === "ante";
  const moves: unknown[] = [], paid: string[] = [];
  const fail = new Map<string, string>();
  const check = (key: string, value: number, max: number) => {
    if (!(value <= max) && !fail.has(key)) fail.set(key, key + " at " + w.tick + ": " + value + " > " + max);
  };
  const pose = (v: Inputs | typeof w.hands) => {
    const h = "hands" in v ? v.hands : v;
    return structuredClone({ head: v.head.p, left: h.left.wrist.p, right: h.right.wrist.p });
  };
  let raw = pose(w.hands), solved = pose(w.hands), released = false;
  assert.equal(config.clock.tickHz, 60);
  assert.equal(BOUND.reachM, .71);
  assert.equal(SLEEVE.upperArmM + SLEEVE.forearmM, .56);
  function tick(x?: Inputs) {
    if (x) {
      const hand = (k: HandSide) => {
        const h = x.hands[k];
        return tracked ? { ...noHeadsetHand(), joints: jointsOf(k, h.wrist, h.pinch, h.curl) }
          : { ...emulatedController(h), joints: null };
      };
      frame = { head: x.head, left: hand("left"), right: hand("right") };
    }
    n.engine.step(1);
    const input = n.engine.lastInputs!, h = w.hands, view = w.game.view;
    const r = pose(input), s = pose(h), lean = headLean(w, config);
    for (const k of ["head", ...sides] as const) {
      const cap = k === "head" ? .7 : 2.2;
      check("raw." + k, 60 * dist(raw[k], r[k]), cap);
      check("solved." + k, 60 * dist(solved[k], s[k]), cap);
      if (k === "head") continue;
      const wrist = h[k].wrist;
      const d = dist(shoulderFor(k, lean ? { ...wrist, lean, withHead: true } : wrist, config), s[k]);
      check("arm." + k, d, SLEEVE.upperArmM + SLEEVE.forearmM);
      check("bound." + k, d, BOUND.reachM);
    }
    raw = r; solved = s;
    const cards = w.things.list.filter(t => t.kind === "card");
    assert.equal(cards.length, 52);
    assert.equal(new Set(cards.map(t => t.data.index)).size, 52);
    if (view) assert.equal(Object.values(view.seats).reduce((sum, seat) => sum + seat.dollars, view.potDollars), 800);
    assert(!h.autoplay && !h.presses.length && !w.shop.serve);
    for (const key of ["bought", "orders", "spends", "held"] as const) assert.equal(w.shop[key].length, 0);
    if (!released) assert.deepEqual(h.moves, []);
    moves.push(...h.moves.filter(m => m.do !== "thing"));
    for (const e of w.game.happenings) {
      assert(!["move_refused", "money_spent", "keys_staked"].includes(e.kind));
      if ("seat" in e && e.seat === "You" && ["move", "ante_paid", "cards_swapped", "hand_shown"].includes(e.kind)) paid.push(e.kind);
    }
    if (!released) assert.equal(paid.length, 0);
    return input;
  }
  const run = (count: number, x?: Inputs) => { for (let i = 0; i < count; i++) tick(x); };
  function waitAnte(x?: Inputs) {
    for (let i = 0; i < 1800 && !ante(); i++) tick(x);
    assert(ante());
  }
  function freeze() {
    const { stepNumber, view } = w.game, cash = view!.seats.You.dollars;
    return () => {
      assert(ante());
      assert.equal(w.game.stepNumber, stepNumber);
      assert.equal(w.game.view!.seats.You.dollars, cash);
      assert.equal(w.hands.right.holds, null);
    };
  }
  function back(intent: "other" | "covered") {
    const quiet = freeze(), t = w.tick;
    live.endSession(n.engine.lastInputs);
    frame = null; samples = 0;
    const stack = thing(id);
    const money = [...tablePort.playerMoney(w)].filter(m => m.units === 1 && !thing(m.id).heldBy && thing(m.id).where === "table")
      .sort((a,b) => b.p[1] - a.p[1]);
    let target = id, press = id;
    if (intent === "other") {
      const other = money.find(m => thing(m.id).data.pile !== stack.data.pile);
      assert(other && other.id === "stack.You.13");
      target = press = other.id;
      assert(thing(press).asleep && thing(press).data.pile === 1 && stack.data.pile === 0);
    } else {
      press = "stack.You.12";
      const lower = thing(press);
      assert(lower.data.pile === 0 && stack.data.pile === 0);
      assert(lower.p[1] < stack.p[1] && lower.heldBy === null && stack.heldBy === null);
      assert(Math.hypot(lower.p[0]-stack.p[0], lower.p[2]-stack.p[2]) < tablePort.shape(w, press)!.radius);
      assert.equal(money.find(m => thing(m.id).data.pile === lower.data.pile)?.id, target);
    }
    at(thing(press).p); button("down");
    assert.equal(w.tick, t);
    tick(); quiet();
    assert.equal(samples, 0);
    for (const k of sides) assert(!w.hands[k].tracked && w.hands[k].holds === null);
    for (let i = 1; i <= 206; i++) {
      const input = tick().hands.left;
      quiet();
      assert.equal(samples, i);
      assert(w.hands.left.tracked && w.hands.right.tracked);
      const state = saved();
      assert.equal(state.button, true);
      if (i === 1) {
        assert.equal(input.pendingPickup, target);
        assert(input.holds == null && state.left.holds === null && w.hands.left.holds === null);
      }
      if (intent === "covered") assert.equal(thing(press).heldBy, null);
      for (const grip of [state.left.holds, input.holds, input.pendingPickup, w.hands.left.holds]) {
        if (grip != null) assert.equal(grip, target);
      }
    }
    assert.deepEqual(w.hands.head.p, tidy3(rest.head.p));
    const untouched = intent === "covered" ? thing(press) : stack;
    assert(untouched.heldBy === null && untouched.where === "table" && untouched.asleep && !untouched.data.path);
    assert(!isPastLineOf("You", [untouched.p[0], untouched.p[2]]));
    assert.equal(w.hands.left.holds, target);
    at([0, config.seat.tableHeightM, .1]); run(135);
    assert.equal(w.hands.left.holds, target);
    released = true; button("up"); run(300);
    assert.deepEqual(moves, [{ do: "push_stacks", stacks: 1 }]);
    assert.deepEqual(paid, ["ante_paid"]);
    assert.deepEqual([...fail.values()], []);
  }
  return { w, n, tick, run, button, saved, at, thing, waitAnte, freeze, back, fail };
}

it("fresh mouse: both raw and solved wrists start at the world pose within the ordinary speed limit", () => {
  const { w, tick, fail } = night(false);
  assert.equal(w.tick, 0);
  tick();
  assert.equal(w.tick, 1);
  assert.deepEqual([...fail.values()], []);
});

for (const mode of ["reach", "carry"]) for (const source of ["controller", "tracked"]) for (const intent of ["other", "covered"] as const) {
  it(source + ": queued cancel during " + mode + ({other: " must preserve a new down on the other pile", covered: " must promote a fresh lower-stack press to its top"}[intent]), () => {
    const { w, n, button, saved, at, thing, tick, run, waitAnte, freeze, back } = night(source === "tracked");
    waitAnte(); at(thing(id).p); run(32); button("down");
    const ready = () => w.hands.left.holds === id && saved().left.mode === mode;
    for (let i = 0; i < 150 && !ready(); i++) tick();
    assert(ready() && saved().button);
    const quiet = freeze(), t = w.tick;
    button("cancel"); // Frames stopped: XR starts before the mouse can sample this event.
    assert.equal(w.tick, t);
    const x = structuredClone(n.engine.lastInputs!);
    x.hands.left.pinch = 1; x.hands.left.curl = [1,1,1,1,1];
    for (let i = 0; i < 206; i++) {
      tick(x); quiet();
      if (!i) assert(!w.hands.left.tracked);
      assert.equal(w.hands.left.holds, null);
    }
    assert(thing(id).heldBy === null && !thing(id).data.path);
    back(intent);
  });
}
