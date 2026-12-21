import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { add, cross, dist, norm, rot, scale, sub, toRoom } from "../src/hands/math";
import { watchPose } from "../src/hands/poses";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { WATCH_SEAT, watchButton } from "../src/hands/watch-seat";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

function lift() {
  const n = startNight({ preset: "night.first", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world;
  const { aim, from } = gameViews["room.v1"];
  const aspect = 16 / 9;
  const m = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(aim, from) });
  n.setSource(m);
  const send = (event: MouseEvent) => m.push(w.tick, event);
  const presses: string[] = [], changes: number[] = [];
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick, open = w.ui.helpOpen;
      n.engine.step(1);
      presses.push(...w.hands.presses);
      if (open !== w.ui.helpOpen) {
        expect(w.ui.helpSince).toBe(tick);
        expect(w.hands.presses).toContain("watch.help");
        changes.push(tick);
      }
    }
  };
  const point = (bezel = false) => {
    const wrist = w.hands.left.wrist, button = watchButton(wrist, config);
    const center = toRoom(wrist, button.at);
    const tangent = norm(cross(rot(wrist.q, button.out), [0, 1, 0]));
    const [x, y] = m.screenOf(bezel ? add(center, scale(tangent, WATCH_SEAT.caseDiameterMm / 2000)) : center)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    return { type: "move" as const, x, y };
  };
  const click = (bezel = false) => {
    send(point(bezel)); send({ type: "down" });
    send(point(bezel)); send({ type: "up" });
  };
  step(20);
  send({ type: "key", code: "KeyW", down: true }); step(1);
  send({ type: "key", code: "KeyW", down: false }); step(1);
  expect(w.ui.watchUp).toBe(true);
  expect(w.ui.helpOpen).toBe(false);
  expect(dist(w.hands.left.wrist.p, watchPose(config, w.hands.head.p).p)).toBeGreaterThan(0.004);
  return { w, m, send, step, presses, changes, click, point };
}

it("B16120: the visible first-night dial sends exactly the H fingertip, not a toggle, grab or look", () => {
  const a = lift(), h = lift();
  const tick = a.w.tick;
  a.click(); a.send({ type: "up" });
  // A free hand follows the pointer before the press. Match its aim on both paths.
  h.send(h.point()); h.send(h.point());
  h.send({ type: "key", code: "KeyH", down: true });
  const wrists = [], controls = [];
  for (let i = 0; i < 150; i++) {
    a.step(1); h.step(1);
    wrists.push(structuredClone(a.w.hands.right.wrist));
    controls.push(structuredClone(h.w.hands.right.wrist));
    expect(a.w.hands.head).toEqual(h.w.hands.head);
    expect(a.w.hands.right.holds).toBeNull();
    expect.soft(a.w.ui.helpOpen, `Help at tick ${tick + i}`).toBe(h.w.ui.helpOpen);
  }
  console.log({ tick, contact: a.changes, control: h.changes, presses: a.presses });
  for (let i = 0; i < 150; i++) expect(wrists[i], `Wrist at tick ${tick + i}`).toEqual(controls[i]);
  expect(a.changes).toHaveLength(1);
  expect(a.changes[0]).toBeGreaterThan(tick);
  expect(a.presses).toEqual(["watch.help"]);
  expect(a.w.ui.helpOpen).toBe(true);
  a.click(); a.step(150);
  expect(a.presses).toEqual(["watch.help", "watch.help"]);
  expect(a.w.ui.helpOpen).toBe(false);
});

it("a rising bezel miss does not queue Help or prevent a fresh settled tap", () => {
  const a = lift();
  a.click(true); a.step(150);
  expect(a.presses).toEqual([]);
  const tick = a.w.tick;
  a.click(); a.step(150);
  console.log({ tick, contact: a.changes, presses: a.presses });
  expect(a.presses).toEqual(["watch.help"]);
  expect(a.w.ui.helpOpen).toBe(true);
});

it.each(["drag", "stale", "cancel", "lower", "wheel", "tracking", "page", "occupied"])(
  "the rising click cannot survive %s", reason => {
    const a = lift(), { w, m, send, step } = a;
    const p = a.point();
    send(p); send({ type: "down" });
    if (reason === "drag") send({ ...p, padPath: [{ x: 0.8, y: 0.8 }] });
    if (reason === "stale") step(12); // the old screen point is no longer the glass
    send(p); send({ type: "up" }); step(1);
    // A one-tick interruption at the source boundary, not a changed game or fixture.
    if (reason === "tracking" || reason === "occupied") {
      const right = { ...w.hands.right, ...(reason === "tracking" ? { tracked: false } : { holds: "fan.You" }) };
      m.at(w.tick, { ...w, hands: { ...w.hands, right } });
    }
    if (reason === "page") m.at(w.tick, { ...w, ui: { ...w.ui, screen: "page" } });
    if (reason === "cancel") send({ type: "cancel" });
    if (reason === "lower") send({ type: "key", code: "KeyW", down: true });
    if (reason === "wheel") send({ type: "wheel", dy: 1 });
    step(150);
    expect(a.presses).toEqual([]);
    expect(a.changes).toEqual([]);
    expect(w.ui.helpOpen).toBe(false);
    if (reason === "lower") expect(w.ui.watchUp).toBe(false);
  },
);
