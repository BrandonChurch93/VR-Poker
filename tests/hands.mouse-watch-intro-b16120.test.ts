import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { dist, dot, norm, rot, sub, toRoom } from "../src/hands/math";
import { watchPose } from "../src/hands/poses";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { watchButton } from "../src/hands/watch-seat";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

it("compares a visible rising dial with a settled click during the same first night", () => {
  const n = startNight({ preset: "night.first", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world;
  const { aim, from } = gameViews["room.v1"];
  const aspect = 16 / 9;
  const m = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(aim, from) });
  n.setSource(m);
  const send = (event: MouseEvent) => m.push(w.tick, event);
  const presses: number[] = [], toggles: number[] = [];
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick, open = w.ui.helpOpen;
      n.engine.step(1);
      if (w.hands.presses.includes("watch.help")) presses.push(tick);
      if (open !== w.ui.helpOpen) {
        expect(w.ui.helpSince).toBe(tick);
        toggles.push(tick);
      }
    }
  };
  const dial = () => {
    const wrist = w.hands.left.wrist, eye = w.hands.head.p;
    const button = watchButton(wrist, config);
    const center = toRoom(wrist, button.at);
    const facing = dot(rot(wrist.q, button.out), norm(sub(eye, center)));
    const xy = m.screenOf(center);
    const visible = w.ui.watchUp && facing > 0 && xy !== null && xy.every(v => Math.abs(v) < 1);
    return { visible, xy, facing, gapM: dist(wrist.p, watchPose(config, eye).p) };
  };
  const click = (phase: string) => {
    const d = dial();
    expect(d.visible).toBe(true);
    expect([m.active(), w.hands.left.holds, w.hands.right.holds]).toEqual(["right", null, null]);
    const [x, y] = d.xy!;
    const tick = w.tick, lines = w.talk.speaking.map(l => l.lineId);
    const before = toggles.length;
    send({ type: "move", x, y }); send({ type: "down" });
    send({ type: "move", x, y }); send({ type: "up" });
    step(150);
    const changes = toggles.slice(before);
    console.log(JSON.stringify({ phase, tick, lines, ...d, changes, open: w.ui.helpOpen }));
    expect(presses).toEqual(toggles);
    return changes;
  };
  step(20);
  send({ type: "key", code: "KeyW", down: true }); step(1);
  send({ type: "key", code: "KeyW", down: false }); step(1);
  for (let i = 0; i < 120 && !dial().visible; i++) step(1);
  expect(w.ui.helpOpen).toBe(false);
  expect(dial().gapM).toBeGreaterThan(0.004);
  // Characterize early intent without requiring a miss. If accepted, close before the control.
  expect(click("rising").length).toBeLessThanOrEqual(1);
  if (w.ui.helpOpen) expect(click("close")).toHaveLength(1);
  expect(w.ui.helpOpen).toBe(false);
  expect(dial().gapM).toBeLessThan(0.004);
  expect(click("settled")).toHaveLength(1);
  expect(w.ui.helpOpen).toBe(true);
});
