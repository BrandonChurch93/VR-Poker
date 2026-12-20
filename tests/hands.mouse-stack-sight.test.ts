// Use the real seated camera for each movement, including the last one
// after the player has leaned. No table writes or named player actions.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { seatEyes } from "../src/core/headset";
import type { Vec3 } from "../src/core/world";
import { add, dist, sub } from "../src/hands/math";
import { shoulderOf } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

function place(moves: number, mm: number) {
  const n = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
  const w = n.engine.world, v = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, {
    aspect, ahead: sub(v.aim, v.from), fovDegrees: eyesFovDegrees(config, aspect),
  });
  n.setSource(mouse);
  const { feltY: y, lineRadius } = tablePort.layout(w), seated = seatEyes(config);
  let last: [number, number] = [0, 0], check = false, maxReach = 0;
  const plays: number[] = [];
  function step(count: number) {
    for (let i = 0; i < count; i++) {
      n.engine.step(1);
      if (!check) continue;
      for (const move of w.hands.moves) if (move.do === "push_stacks") plays.push(move.stacks);
      for (const src of [n.engine.lastInputs!, w.hands]) {
        const hands = "hands" in src ? src.hands : src;
        for (const side of ["left", "right"] as const) {
          const shoulder = add(shoulderOf(side, config), sub(src.head.p, seated));
          maxReach = Math.max(maxReach, dist(hands[side].wrist.p, shoulder));
        }
      }
    }
  }
  const wait = (what: string) => {
    for (let i = 0; i < 6500 && !(w.game.pending?.actor === "You" && w.game.pending.what === what); i++) step(1);
    expect(w.game.pending).toMatchObject({ actor: "You", what });
  };
  function point(p: Vec3) {
    const q = mouse.screenOf(p);
    if (!q || q.some(z => Math.abs(z) > 1)) throw Error("off screen at " + w.tick);
    last = q;
    mouse.push(w.tick, { type: "move", x: q[0], y: q[1] });
  }
  function take(id: string) {
    point(tablePort.shape(w, id)!.p); step(32);
    mouse.push(w.tick, { type: "down" });
    for (let i = 0; i < 240 && w.hands.left.holds !== id; i++) step(1);
    expect(w.hands.left.holds).toBe(id);
    step(68);
  }
  function release() {
    // A button edge repeats the coordinates. It is not a new drag.
    mouse.push(w.tick, { type: "move", x: last[0], y: last[1] });
    mouse.push(w.tick, { type: "up" });
  }
  wait("ante"); step(30); take("stack.You.14");
  point([0, y, .09]); step(90); release();
  wait("turn"); step(120);
  const id = "stack.You.12";
  take(id); check = true;
  const x = moves === 3 ? -.08 : 0, r = lineRadius + mm / 1000;
  const z = Math.sqrt(r * r - x * x);
  if (moves) {
    point([-.075, y, .215]); step(60);
    point([-.035, y, .191]); step(12);
    if (moves === 3) { point([x - .012, y, z + .009]); step(12); }
    expect(dist(w.hands.head.p, seated)).toBeGreaterThan(0);
  }
  point([x, y, z]); step(60);
  expect(w.hands.left.holds).toBe(id);
  release(); step(216);
  expect(maxReach).toBeLessThanOrEqual(.56);
  expect(plays).toEqual(mm < 0 ? [1] : []);
  if (mm > 0) {
    expect(w.game.pending).toMatchObject({ actor: "You", what: "turn" });
    const stack = w.things.list.find(t => t.id === id)!;
    expect(stack).toMatchObject({ where: "table", owner: "You", heldBy: null, asleep: true });
    expect(Math.hypot(stack.p[0], stack.p[2])).toBeGreaterThanOrEqual(lineRadius);
    expect(stack.p[2]).toBeGreaterThanOrEqual(0);
  }
}

for (const moves of [2, 3]) for (const mm of [2, 5, 10, 17, -10])
  it(moves + " leaned stack moves, " + mm + " mm from the ring", () => place(moves, mm));
it("the grip cannot turn a direct placement 2 mm outside into a wager", () => place(0, 2));
