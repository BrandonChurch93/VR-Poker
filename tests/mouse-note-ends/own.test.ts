// B14215a. Raw 1280 x 720 desktop input, before the first ante. One fresh night
// per click: a missed grab on one end must not move the view for the other.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, qConj, rot, scale, sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const note = "stack.You.14";
const cases: { name: string; aim: Vec3; want: string | null }[] = [
  { name: "right printed end", aim: [-0.2719847503129393, 0.788, 0.27251299159331244], want: note },
  { name: "left printed end in front of the keys", aim: [-0.3722847503129393, 0.788, 0.29601299159331246], want: note },
  { name: "exposed keys beyond the note", aim: [-0.39, 0.748, 0.185], want: "keys" },
  { name: "empty felt past the right end", aim: [-0.252, 0.788, 0.266], want: null },
];

it.each(cases)("$name: the left hand takes only the visible target", ({ aim, want }) => {
  const night = startNight({ preset: "night.first", seed: 1989, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, v = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(v.aim, v.from),
  });
  night.setSource(mouse);
  const until = (tick: number) => engine.step(tick - w.tick);
  const key = (code: string, down: boolean) => mouse.push(w.tick, { type: "key", code, down });
  const point = (p: Vec3) => {
    const [x, y] = mouse.screenOf(p)!;
    mouse.push(w.tick, { type: "move", x, y });
    return [(1 + x) * 640, (1 - y) * 360];
  };
  const center = (id: string) => point(tablePort.shape(w, id)!.p);
  // Same switch, protected reach and lean as the visit. No pose or state injection.
  until(3689); key("Tab", true); until(3690); key("Tab", false);
  until(3710); center("stack.Sal.13"); until(3744); key("KeyE", true);
  until(3804); center("stack.Sal.13"); until(3838); mouse.push(w.tick, { type: "down" });
  until(3928); mouse.push(w.tick, { type: "up" }); key("KeyE", false);
  until(4108); center(note); until(4142); key("KeyE", true);
  until(4202); const pixel = point(aim); until(4236);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  expect(mouse.active()).toBe("left");
  const stack = tablePort.shape(w, note)!, eye = w.hands.head.p;
  const [x, z] = stack.flatHalf!;
  const ray = sub(aim, eye), inv = qConj(stack.q);
  const origin = rot(inv, sub(eye, stack.p)), d = rot(inv, ray);
  const at = add(origin, scale(d, (stack.halfHeight - origin[1]) / d[1]));
  expect(Math.abs(at[0]) < x && Math.abs(at[2]) < z).toBe(want === note);
  if (want === note) expect(Math.abs(at[0])).toBeGreaterThan(stack.radius);
  if (want === "keys") {
    const keys = tablePort.shape(w, "keys")!;
    expect(Math.hypot(aim[0] - keys.p[0], aim[2] - keys.p[2])).toBeLessThan(keys.radius);
  }
  point(aim); mouse.push(w.tick, { type: "down" });
  const grips = new Set<string>();
  for (let i = 0; i < 172; i++) {
    engine.step(1);
    if (w.hands.left.holds) grips.add(w.hands.left.holds);
    if (w.hands.right.holds) grips.add("right:" + w.hands.right.holds);
  }
  console.log("B14215a", { pixel, eye, at, grips: [...grips], held: w.hands.left.holds });
  expect([...grips]).toEqual(want ? [want] : []);
  expect(w.hands.left.holds).toBe(want);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  expect(w.game.view!.seats.You.dollars).toBe(200);
});
