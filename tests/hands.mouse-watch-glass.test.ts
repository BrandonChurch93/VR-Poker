import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { add, rot, sub } from "../src/hands/math";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { WATCH_SEAT, watchButton } from "../src/hands/watch-seat";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

function raised() {
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world;
  const { aim, from } = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: sub(aim, from) });
  n.setSource(m);
  const presses: string[] = [];
  const step = (count: number) => {
    for (let i = 0; i < count; ++i) {
      n.engine.step(1);
      presses.push(...w.hands.presses);
    }
  };
  const send = (e: MouseEvent) => m.push(w.tick, e);
  const key = (code: string) => {
    send({ type: "key", code, down: true });
    step(1);
    send({ type: "key", code, down: false });
    step(1);
  };
  const point = ([x, y]: [number, number]) => send({ type: "move", x, y });
  const down = () => send({ type: "down" });
  const up = () => send({ type: "up" });
  step(20);
  key("KeyW");
  step(120);
  expect(w.ui.watchUp).toBe(true);
  const wrist = w.hands.left.wrist;
  const center = add(wrist.p, rot(wrist.q, watchButton(wrist, config).at));
  const glass = m.screenOf(center)!;
  expect(Math.max(...glass.map(Math.abs))).toBeLessThan(1);
  point(glass);
  step(10);
  return { w, m, step, send, key, point, down, up, center, glass, presses };
}

it("a same-tick click reaches the glass exactly like H, not a direct help toggle", () => {
  const click = raised(), hot = raised();
  click.down(); click.up(); click.up();
  hot.send({ type: "key", code: "KeyH", down: true });
  for (let i = 0; i < 130; i++) {
    click.step(1); hot.step(1);
    expect(click.w.hands.right.wrist).toEqual(hot.w.hands.right.wrist);
    expect(click.w.ui.helpOpen).toBe(hot.w.ui.helpOpen);
    if (i === 0) expect(click.w.ui.helpOpen).toBe(false);
  }
  expect(click.presses).toEqual(["watch.help"]);
  expect(click.w.ui.helpOpen).toBe(true);
  click.key("KeyH"); click.step(140);
  expect(click.w.ui.helpOpen).toBe(false);
});

it("holding and repeated down do not repeat; movement inside and release commit once", () => {
  const { down, up, step, point, glass, presses, w } = raised();
  down(); step(180); down(); step(60);
  expect(presses).toEqual([]);
  point([glass[0] + 0.004, glass[1]]); up(); step(3);
  down(); up(); step(155);
  expect(presses).toEqual(["watch.help"]);
  expect(w.ui.helpOpen).toBe(true);
  down(); up(); step(155);
  expect(presses).toEqual(["watch.help", "watch.help"]);
  expect(w.ui.helpOpen).toBe(false);
});

it("leaving the glass, focus loss and lowering the wrist disarm the click", () => {
  const { point, glass, down, up, send, key, step, presses, w } = raised();
  down(); point([0.8, 0.8]); point(glass); up(); step(130);
  down(); step(10); send({ type: "cancel" }); up(); step(130);
  down(); key("KeyW"); up(); step(130);
  expect(w.ui.watchUp || w.ui.helpOpen).toBe(false);
  expect(presses).toEqual([]);
});

it("the old screen point cannot press a watch outside the view", () => {
  const { point, glass, down, up, step, m, center, presses } = raised();
  point([0.97, 0.96]); down(); point([-0.97, 0.96]); up(); step(10);
  const projected = m.screenOf(center);
  expect(!projected || projected.some(v => Math.abs(v) > 1)).toBe(true);
  point(glass); down(); up(); step(140);
  expect(presses).toEqual([]);
});

it("a bezel miss leaves a normal grip possible and a latched right hand stays occupied", () => {
  const { w, m, center, point, glass, down, up, step, send, presses } = raised();
  const edge = rot(w.hands.left.wrist.q, [WATCH_SEAT.caseDiameterMm / 2000, 0, 0]);
  point(m.screenOf(add(center, edge))!); down(); up(); step(135);
  expect(presses).toEqual([]);
  const card = w.things.list.find(t => t.kind === "house_card")!;
  point(m.screenOf(card.p)!); down(); step(130);
  expect(w.hands.right.holds).toBe(card.id);
  send({ type: "cancel" }); step(20);
  point(glass); down(); step(80);
  expect(w.hands.right.holds).toBe(card.id);
  up(); step(160);
  expect(presses).toEqual([]);
});
