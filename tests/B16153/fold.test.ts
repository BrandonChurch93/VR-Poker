import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { handOf } from "../../src/scenes/table/cards";
import { moneyOf } from "../../src/scenes/table/money";
import { FAN_ID } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { createSoundSystem } from "../../src/sound/system";
import { readTheList } from "../../src/sound/testing/listread";
import { ctxOf } from "../../src/sound/testing/night";

beforeAll(async () => { await readTheList(); });

// Real mouse path from hands.mouse-cardtoss, from the ante through the first betting turn.
function play(mode: "live" | "capture", gesture: "five" | "split" | "X" | "named") {
  const n = startNight({ mode, preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9,
    ahead: [aim[0] - from[0], aim[1] - from[1], aim[2] - from[2]] });
  n.setSource(mouse);
  const wait = (what: "ante" | "turn") => {
    for (let i = 0; i < 4800 && !(w.game.pending?.actor === "You" && w.game.pending.what === what); i++) engine.step();
    expect(w.game.pending).toMatchObject({ actor: "You", what });
    engine.step(120);
  };
  let x = 0, y = -0.2;
  const move = (a: number, b: number) => {
    const [u, v] = [x, y];
    for (let i = 1; i <= 28; i++) {
      x = u + (a - u) * i / 28;
      y = v + (b - v) * i / 28;
      mouse.push(w.tick, { type: "move", x, y });
      engine.step();
    }
    engine.step(18);
  };
  const point = (p: Vec3) => { const s = mouse.screenOf(p)!; move(s[0], s[1]); };
  const take = (id: string) => {
    point(tablePort.shape(w, id)!.p);
    mouse.push(w.tick, { type: "down" });
    engine.step(90);
    expect(w.hands[mouse.active()].holds).toBe(id);
  };
  const up = () => mouse.push(w.tick, { type: "up" });
  const key = (code: string) => {
    for (const down of [true, false]) mouse.push(w.tick, { type: "key", code, down, shift: false, focused: false });
  };
  wait("ante");
  take(moneyOf(w.things, "You").filter(t => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0].id);
  point([-0.04, tablePort.layout(w).feltY, 0.09]);
  up();
  wait("turn");
  const cards = handOf(w.things, "You");
  expect(cards).toHaveLength(5);
  if (gesture === "five" || gesture === "split") {
    move(-0.1, 0.95);
    mouse.push(w.tick, { type: "down" });
    engine.step(2);
    move(-0.1, 0.74);
    up();
    engine.step(15);
    take(FAN_ID);
    if (gesture === "split") {
      key("KeyF"); engine.step(50);
      key("Tab"); engine.step(4);
      up(); engine.step(2);
      take(cards[2].id);
      point([-0.07, tablePort.layout(w).feltY, 0.085]);
    } else point([0, tablePort.layout(w).feltY, 0.06]);
    up();
  } else {
    w.ui.screen = "seated";
    const press = gesture === "X" ? pokerKeys().press(w, "x") : 'move:{"do":"cards_past_line","cards":[]}';
    expect(press).toBeTruthy();
    const at = w.tick;
    n.setSource({ name: "keys", at: tick => ({ ...stillInputs(tick, config), presses: tick === at ? [press!] : [] }) });
  }
  const landed: { tick: number; id: string; at: Vec3 }[] = [];
  const folds: number[] = [];
  for (let i = 0; i < 480; i++) {
    const tick = w.tick;
    engine.step();
    for (const e of w.game.happenings) {
      if (e.kind === "move" && e.move === "fold" && e.seat === "You") folds.push(e.tick);
    }
    for (const h of w.things.happened) {
      if (h.what === "landed" && h.on === "felt" && h.speed === 0 &&
          cards.some(c => c.id === h.id && c.data.spot === "discards")) landed.push({ tick, id: h.id, at: [...h.at] });
    }
  }
  const cues = w.sound.events.filter(s => s.id === "cards.toss" && s.source === "seat:You");
  console.log(JSON.stringify({ mode, gesture, folds, landed, cues }));
  expect(folds).toHaveLength(1);
  expect(landed).toHaveLength(gesture === "split" ? 1 : 5);
  expect(landed[0].tick).toBeGreaterThan(folds[0]);
  expect(cues).toHaveLength(1);
  expect(cues[0]).toMatchObject(gesture === "named" ? { tick: folds[0] } : { tick: landed[0].tick, at: landed[0].at });
  return cues[0];
}

it("one flutter at the first discard, including one card out of five; same live and captured", () => {
  const five = play("live", "five");
  expect(play("capture", "five")).toEqual(five);
  const split = play("live", "split"), x = play("live", "X"), named = play("live", "named");
  for (const cue of [five, split, x]) expect([cue.take, cue.gain]).toEqual([named.take, named.gain]);
}, 90_000);

it.each(["cancel", "gather", "exit", "reset"])("no stale flutter after %s", reason => {
  const w = emptyWorld(config, 1987, "capture"), ctx = ctxOf(w.seed), system = createSoundSystem();
  system.init(w, ctx);
  const c = makeThing(w.things, "card", [0, 0.74, 0.4], { data: { seat: "You", spot: "row", slot: 0 } });
  const step = () => {
    system.step(w, stillInputs(w.tick, config), w.tick, ctx);
    w.tick++;
    w.game.happenings = [];
  };
  w.hands.more.reader.shortcutFoldTick = w.tick;
  w.game.happenings = [{ kind: "move", hand: 1, tick: w.tick, seat: "You", round: "before_draw", move: "fold",
    stacks: 0, dollars: 0, lastRaiseAllowed: false, allIn: false, raisedWhose: null, foldedWhenCheckWasFree: true,
    stacksSlidBack: 0, why: null }];
  step();
  expect(w.sound.events.some(e => e.id === "cards.toss")).toBe(false);
  c.data.spot = "discards";
  c.data.path = true;
  step();
  if (reason === "exit") w.game.happenings = [{ kind: "player_left", hand: 1, tick: w.tick, dollars: 0, midHand: true }];
  if (reason === "reset") system.init(w, ctx);
  if (reason === "gather") c.data.spot = "deck";
  if (reason === "cancel") c.data.path = false;
  step();
  c.data.spot = "discards";
  c.data.path = false;
  w.things.happened.push({ what: "landed", on: "felt", at: [0, 0.74, 0], speed: 0, id: c.id });
  step();
  expect(w.sound.events.some(e => e.id === "cards.toss")).toBe(false);
});
