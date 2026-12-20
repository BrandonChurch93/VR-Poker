// First-night visitor, 1280×720. Play the recorded pointer path, not a manufactured grip.
import { expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Thing, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, dist, sub } from "../../src/hands/math";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { kindOf, yawOf } from "../../src/scenes/table/kinds";
import { isPastLineOf, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

// True cylinder against the band in its own axes, not center distance or the search polygon.
function glassGap(band: Thing, glass: Thing) {
  const [width, height, depth] = kindOf(band.kind).size;
  const [diameter, tall] = kindOf(glass.kind).size;
  const [x, y, z] = sub(glass.p, band.p);
  const a = yawOf(band.q), c = Math.cos(a), s = Math.sin(a);
  const u = Math.max(0, Math.abs(x * c - z * s) - width / 2);
  const v = Math.max(0, Math.abs(x * s + z * c) - depth / 2);
  return Math.abs(y) < (height + tall) / 2 ? Math.hypot(u, v) - diameter / 2 : Infinity;
}

it("lays one exposed ten beside the glass without clipping or paying, then calls with that ten", async () => {
  await readTheList();
  const night = startNight({ preset: "night.first", mode: "live", seed: 1989, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { ahead: sub(aim, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9) });
  night.setSource(mouse);
  const thing = (id: string) => w.things.list.find(t => t.id === id)!;
  const seats = ["You", "Vince", "Sal", "Donnie"] as const;
  const events: GameEvent[] = [];
  const mine = () => events.filter(e => e.kind === "move" && e.seat === "You");
  const money = () => [...seats.map(s => w.game.view!.seats[s].stacks), w.game.view!.potStacks];
  const table = () => [...seats.map(s => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
  const ledger = (expected: number[]) => { expect(money()).toEqual(expected); expect(table()).toEqual(expected); };
  const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  let observe = () => {};
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      engine.step(1);
      events.push(...w.game.happenings);
      observe();
    }
  };
  const until = (ready: () => boolean, limit: number) => {
    while (!ready() && limit-- > 0) step(1);
    expect(ready(), `still waiting at ${w.tick}`).toBe(true);
  };
  const key = (code: string, down: boolean) => mouse.push(w.tick, { type: "key", code, down });
  const tab = (wait: number) => { key("Tab", true); step(1); key("Tab", false); step(wait); };
  // main.ts repeats the current pointer position on both down and up.
  let x = 0, y = 0;
  const point = (u: number, v: number) => {
    x = u; y = v;
    mouse.push(w.tick, { type: "move", x: Math.fround(x) / 640 - 1, y: 1 - Math.fround(y) / 360 });
  };
  const take = (u: number, v: number) => {
    point(u, v); step(34); point(u, v); mouse.push(w.tick, { type: "down" }); step(90);
  };
  const drop = (u: number, v: number, count: number, spacing: number) => {
    const x0 = x, y0 = y;
    for (let i = 1; i <= count; i++) {
      const t = i / count, f = t * t * (3 - 2 * t);
      point(x0 + (u - x0) * f, y0 + (v - y0) * f); step(spacing);
    }
    step(35); point(x, y); mouse.push(w.tick, { type: "up" });
  };

  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante", 6000);
  step(120);
  ledger([20, 19, 19, 19, 3]);
  const glass = thing("glass.You"), keys = thing("keys"), band = thing("stack.You.12");
  const fixed = () => JSON.stringify([glass.p, glass.q, keys.p, keys.q]);
  const before = fixed();
  let reach = 0, phase = 0;
  const checks = ["left carry/drop", "right pickup", "right call"].map(name =>
    ({ name, first: -1, tick: -1, gap: Infinity, pose: "" }));
  observe = () => {
    if (fixed() !== before || keys.heldBy || glass.heldBy) throw Error(`glass or keys moved at ${w.tick}`);
    if (phase < 2 && isPastLineOf("You", [band.p[0], band.p[2]])) throw Error(`crossed early at ${w.tick}`);
    const gap = glassGap(band, glass), check = checks[phase];
    if (gap < check.gap) {
      check.gap = gap; check.tick = w.tick;
      check.pose = `${band.heldBy ?? band.where} at ${band.p.join(",")}; yaw ${yawOf(band.q)}`;
    }
    if (gap < -1e-7 && check.first < 0) check.first = w.tick;
    for (const side of ["left", "right"] as const) if (w.hands[side].holds === band.id) {
      const shoulder = add(shoulderOf(side, config), sub(w.hands.head.p, seat));
      reach = Math.max(reach, dist(shoulder, w.hands[side].wrist.p));
    }
  };
  tab(20);
  take(389.268318, 588.404384);
  expect(w.hands.left.holds).toBe("stack.You.14");
  drop(611.050128, 538.934043, 4, 10);
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn", 3500);
  expect(w.game.view!.toCallDollars).toBe(10);
  ledger([19, 19, 19, 18, 5]);
  point(390.874795, 591.486904); step(34);
  key("KeyE", true); step(60);
  take(403.389051, 617.098551);
  expect(w.hands.left.holds).toBe(band.id);
  key("KeyE", false); step(100);
  drop(614.856710, 604.059513, 6, 11);
  step(190);
  until(() => !band.heldBy && band.asleep && band.where === "table", 300);
  expect.soft(glassGap(band, glass), "settled circle clearance (m)").toBeGreaterThanOrEqual(0.005 - 1e-7);
  expect(band.owner).toBe("You");
  point(479.157193, 567.814624); step(35);
  point(x, y); mouse.push(w.tick, { type: "down" }); step(50);
  expect(w.hands.left.holds).toBeNull();
  point(x, y); mouse.push(w.tick, { type: "up" }); step(105);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "turn" });
  expect(mine()).toHaveLength(0);
  ledger([19, 19, 19, 18, 5]);

  // As in the visit, point at the same band's new center, not its old (clipping) coordinates.
  tab(21);
  const [sx, sy] = mouse.screenOf(band.p)!;
  phase = 1;
  take((1 + sx) * 640, (1 - sy) * 360);
  expect(w.hands.right.holds).toBe(band.id);
  phase = 2;
  drop(657.369923, 538.934043, 5, 10);
  until(() => mine().length > 0, 600);
  ledger([18, 19, 19, 18, 6]);
  expect(potOf(w.things)).toContain(band);
  step(120);
  expect(events.filter(e => e.kind === "ante_paid" && e.seat === "You")).toMatchObject([{ dollars: 10, stacks: 1 }]);
  expect(mine()).toMatchObject([{ move: "call", round: "before_draw", stacks: 1, dollars: 10 }]);
  expect(events.filter(e => e.kind === "move_refused" || e.kind === "money_spent" || e.kind === "keys_staked")).toEqual([]);
  expect(reach).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM + 1e-6);
  for (const c of checks)
    expect.soft(c.gap, `${c.name}: first clip ${c.first}, worst tick ${c.tick} (${c.pose})`).toBeGreaterThanOrEqual(-1e-7);
}, 90_000);
