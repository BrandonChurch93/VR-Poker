import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { beforeKeyPush, takeKeyOrigin } from "../src/core/key-payment";
import { stillInputs, type Vec3, type World } from "../src/core/world";
import type { AntePaid } from "../src/game/events";
import { sub } from "../src/hands/math";
import { movesSystem } from "../src/hands/moves";
import { pokerKeys } from "../src/hands/shortcuts";
import { mouseHands, mouseTakesKey } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { showsSystem } from "../src/scenes/table";
import { makeMoney } from "../src/scenes/table/money";
import { placeOf } from "../src/sound/places";
import { createSoundSystem } from "../src/sound/system";
import { readTheList } from "../src/sound/testing/listread";

const pushes = (w: World) => w.sound.events.filter(s =>
  s.id === "money.push" && s.source === "seat:You" && s.action === "play");
const queue: string[] = [];
let night: ReturnType<typeof startNight>;
let ante: NonNullable<World["game"]["view"]>;

beforeAll(async () => {
  await readTheList();
  night = startNight({ preset: "night.first", mode: "live", seed: 5, byHands: true, autoplay: false });
  const { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  night.setSource({ name: "mouse", at(tick, world) {
    const input = mouse.at(tick, world);
    return queue.length ? { ...input, presses: [...input.presses, ...queue.splice(0)] } : input;
  } });
  const w = night.engine.world;
  while (w.game.pending?.actor !== "You" && w.tick < 10000) night.engine.step();
  assert.equal(w.game.pending?.what, "ante");
  ante = w.game.view!;
}, 60_000);

// Seed 5 on Y (B16124): same inputs, ticks, gain and take. Only the point
// changes. Measure the actual objects changing owner, not a pile layout.
it("places one desktop ante, raise and call at their pre-transfer means", () => {
  const { engine } = night, w = engine.world, keys = pokerKeys();
  for (const [key, action, tick, count, gain, take] of [
    ["A", "ante", 3569, 1, 0.143573, 1],
    ["B", "raise", 4368, 2, 0.229842, 1],
    ["A", "call", 4930, 1, 0.175125, 0],
  ] as const) {
    while (w.game.pending?.actor !== "You" && w.tick < 10000) engine.step();
    assert.equal(w.tick, tick);
    assert.equal(mouseTakesKey(w, "Key" + key, false), false);
    const press = keys.press(w, key);
    assert(press);
    const own = w.things.list.filter(t => t.kind === "stack" && t.owner === "You")
      .map(t => ({ t, p: [...t.p] }));
    const start = pushes(w).length;
    queue.push(press);
    engine.step();
    const e = w.game.happenings.find(h => (h.kind === "ante_paid" || h.kind === "move") && h.seat === "You");
    assert(e && (e.kind === "move" || e.kind === "ante_paid"));
    assert.equal(e.kind === "move" ? e.move : "ante", action);
    assert.equal(e.stacks, count);
    const batch = own.filter(({ t }) => t.owner === null && t.data.spot === "pot");
    assert.equal(batch.length, count);
    const center = [0, 1, 2].map(i => batch.reduce((sum, b) => sum + b.p[i], 0) / count);
    const rows = pushes(w).slice(start);
    assert.equal(rows.length, 1);
    const row = rows[0];
    assert.deepEqual([row.tick, row.gain, row.take], [tick, gain, take]);
    assert.deepEqual(row.at, center);
    assert.notDeepEqual(row.at, placeOf("seat:You", w, config));
    console.log({ action, tick, count, gain, take, center });
  }
}, 60_000);

// Isolated controls use the same ante view, but drive reader, table and sound
// individually so only one property of a receipt needs to be broken.
function fixture(presses = 1) {
  const reader = movesSystem(tablePort), sound = createSoundSystem();
  const { world: w, ctx } = createEngine({ seed: 5, mode: "live", systems: [reader, sound] });
  w.tick = 100;
  w.ui.screen = "seated";
  w.game.view = ante;
  w.game.pending = { actor: "You", what: "ante" };
  makeMoney(w.things, "You", 1, 0);
  const stack = w.things.list[0];
  const inputs = stillInputs(w.tick, config);
  const key = pokerKeys().press(w, "A");
  assert(key);
  inputs.presses = Array(presses).fill(key);
  reader.step(w, inputs, w.tick, ctx);
  const e: AntePaid = { kind: "ante_paid", seat: "You", tick: w.tick, hand: ante.handNumber,
    stacks: 1, dollars: config.game.stackValue, allIn: false };
  w.game.happenings = [e];
  const show = () => showsSystem.step(w, inputs, w.tick, ctx);
  const hear = () => {
    sound.step(w, inputs, w.tick, ctx);
    const rows = pushes(w);
    assert.equal(rows.length, 1);
    return rows[0].at;
  };
  return { w, e, stack, inputs, show, hear };
}

it("consumes the exact event only once, never a copy", () => {
  const { w, e, stack, inputs, show } = fixture();
  const at = [...stack.p];
  show();
  assert.equal(takeKeyOrigin(w, inputs, { ...e }), undefined);
  assert.deepEqual(takeKeyOrigin(w, inputs, e), at);
  assert.equal(takeKeyOrigin(w, inputs, e), undefined);
});

it("retains a physical ante at its settled offer, not the pile or the seat", () => {
  const { w, stack, show, hear } = fixture(0);
  const at: Vec3 = [0.04, stack.p[1], 0.01];
  stack.p = [...at];
  w.hands.moves = [{ do: "push_stacks", stacks: 1 }];
  Object.assign(w.hands.more.reader, { seenStacks: stack.id, toldStacks: 1 });
  show();
  assert.deepEqual(hear(), at);
});

it.each(["double key", "copied move", "script", "auto", "owed", "unsettled", "delayed", "wrong hand",
  "change", "awake", "return", "roll", "mixed payment", "late", "missing prefix", "copied event"])(
  "retains the seat fallback: %s", reason => {
    const { w, e, inputs, stack, show, hear } = fixture(reason === "double key" ? 2 : 1);
    const r = w.hands.more.reader;
    switch (reason) {
      case "copied move": w.hands.moves = [{ do: "push_stacks", stacks: 1 }]; break;
      case "script": inputs.presses.push('move:{"do":"push_stacks","stacks":1}'); break;
      case "auto": w.hands.autoplay = true; break;
      case "owed": stack.data.owedTick = w.tick; break;
      case "unsettled": r.unsettledStacks = 1; break;
      case "delayed": r.shortcutPaymentTick = w.tick; break;
      case "wrong hand": w.game.happenings = [{ ...e, hand: e.hand + 1 }]; break;
      case "change": stack.data.mvKind = "change_out"; break;
      case "awake": stack.asleep = false; break;
      case "return": w.game.happenings.push({ ...e, kind: "stacks_returned" }); break;
      case "roll": w.game.happenings.push({ kind: "roll_broken", tick: w.tick, hand: e.hand, rollsLeft: 0, looseStacks: 5 }); break;
      case "mixed payment": w.game.happenings.push({ ...e, seat: "Sal" }); break;
    }
    show();
    if (reason === "late") w.tick++;
    if (reason === "missing prefix") w.things.shownEarly!.n = 0;
    if (reason === "copied event") w.game.happenings = [{ ...e }];
    assert.deepEqual(hear(), placeOf("seat:You", w, config));
  });

it.each(["foreign object", "invalid position", "wrong owner", "held", "short batch"])(
  "rejects an unproven pushToPot selection: %s", reason => {
    const { w, e, inputs, stack } = fixture();
    if (reason === "invalid position") stack.p[0] = NaN;
    if (reason === "wrong owner") stack.owner = "Sal";
    if (reason === "held") stack.heldBy = "left";
    const record = beforeKeyPush(w, e);
    assert(record);
    stack.owner = null;
    stack.heldBy = null;
    stack.data.spot = "pot";
    stack.data.path = true;
    record(reason === "short batch" ? [] : [reason === "foreign object" ? { ...stack } : stack]);
    w.things.shownEarly = { tick: w.tick + 1, n: 1, happened: [] };
    assert.equal(takeKeyOrigin(w, inputs, e), undefined);
  });
