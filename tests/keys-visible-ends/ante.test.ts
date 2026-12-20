// Same seated eye, same overlapping stack and ring. Only the protruding
// printed end can override a direct press on the keys.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { add, dot, len, norm, qConj, rot, scale, sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

it.each(["center", "diagonal", "end"])("press over the keys at the note's %s", target => {
  const night = startNight({ preset: "night.first", seed: 96, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, view = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(view.aim, view.from),
  });
  night.setSource(mouse);
  while (w.tick < 4800 && w.game.pending?.actor !== "You") engine.step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const keys = tablePort.shape(w, "keys")!, eye = w.hands.head.p;
  const note = tablePort.shape(w, "stack.You.14")!;
  const toKeys = sub(keys.p, eye), inv = qConj(note.q);
  const o = rot(inv, sub(eye, note.p)), v = rot(inv, toKeys);
  const hit = add(o, scale(v, (note.halfHeight - o[1]) / v[1]));
  expect(Math.abs(hit[0])).toBeLessThan(note.radius);
  expect(Math.abs(hit[2])).toBeLessThan(note.flatHalf![1]);
  // Like the returned ring after a win, the diagonal is outside the
  // pickup circle in the note's plane, but not beyond it along X.
  const along = target === "center" ? hit[0] : Math.sign(hit[0]) * (note.radius + (target === "end" ? 0.004 : -0.004));
  if (target === "diagonal") expect(Math.hypot(along, hit[2])).toBeGreaterThan(note.radius);
  expect(Math.abs(along)).toBeLessThan(note.flatHalf![0]);
  const aim = target === "center" ? keys.p : add(note.p, rot(note.q, [along, note.halfHeight, hit[2]]));
  const d = norm(sub(aim, eye));
  expect(len(sub(toKeys, scale(d, dot(toKeys, d))))).toBeLessThan(keys.radius);
  const [x, y] = mouse.screenOf(aim)!;
  expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
  mouse.push(w.tick, { type: "move", x, y });
  engine.step(20);
  mouse.push(w.tick, { type: "down" });
  const held = new Set<string>();
  for (let i = 0; i < 120; i++) {
    engine.step(1);
    if (w.hands.left.holds) held.add(w.hands.left.holds);
    if (w.hands.right.holds) held.add("right:" + w.hands.right.holds);
  }
  const want = target === "end" ? note.id : keys.id;
  console.log({ target, tick: w.tick, hit, along, held: [...held] });
  expect([...held]).toEqual([want]);
  expect(w.hands.left.holds).toBe(want);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  expect(w.game.view!.seats.You.dollars).toBe(200);
}, 60000);
