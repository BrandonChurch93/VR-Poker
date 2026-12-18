import { beforeAll, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { pokerKeys } from "../src/hands/shortcuts";
import { mouseHands, mouseTakesKey } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// The two 896 x 504 guest visits on d2868bde9. The same money and card were
// both laid over Vince's roll, on the player's side of the line. A legal
// re-aim, not the table finding a vacant spot, must make the poker decision.
// Reproject each pickup: fixing a bad landing must not break the next click
// just because the object is no longer where it was in the recording.
function play(action: "trade" | "fold") {
  const night = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
  const w = night.engine.world, aspect = 16 / 9, v = gameViews["room.v1"];
  const ahead = v.aim.map((n, i) => n - v.from[i]) as Vec3;
  const mouse = mouseHands(config, tablePort, { ahead, aspect, fovDegrees: eyesFovDegrees(config, aspect) });
  // main.ts routes S through pokerKeys; the live source delivers the press
  // with the next mouse sample, not as a mouse-hand key or a direct move.
  const keys = pokerKeys(), pressed: string[] = [];
  night.setSource({
    name: mouse.name,
    at(tick, world) {
      const input = mouse.at(tick, world);
      return pressed.length ? { ...input, presses: [...input.presses, ...pressed.splice(0)] } : input;
    },
  });
  const grace = Math.round(config.game.commitSeconds * config.clock.tickHz);
  const moves: string[] = [], swaps: number[] = [], antes: number[] = [], payouts: string[][] = [];
  const commits: { tick: number; cards: readonly number[] }[] = [];
  let shown = false, ended = false, lastSince = -1;
  const step = (count: number) => {
    for (let i = 0; i < count; ++i) {
      const tick = w.tick;
      night.engine.step(1);
      for (const r of w.hands.reading) if (r.input.do === "cards_past_line") lastSince = r.sinceTick;
      for (const m of w.hands.moves) {
        moves.push(m.do);
        if (m.do === "cards_past_line") commits.push({ tick, cards: m.cards });
      }
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
        if (e.kind === "ante_paid" && e.seat === "You") antes.push(e.dollars);
        if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(e.count);
        if (e.kind === "hand_shown" && e.seat === "You") shown = true;
        if (e.kind === "pot_pushed") payouts.push([...e.to]);
        if (e.kind === "hand_ended") ended = true;
      }
    }
  };
  const until = (ok: () => boolean, limit = 4500) => {
    for (let i = 0; i < limit && !ok(); ++i) step(1);
    expect(ok(), action + " at tick " + w.tick).toBe(true);
  };
  const mine = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const view = () => w.game.view!;
  const thing = (id: string) => w.things.list.find(t => t.id === id)!;
  const ids = () => tablePort.playerCards(w).sort((a, b) => a.place - b.place).map(c => c.id);
  const felt = (x: number, z: number): Vec3 => [x, config.seat.tableHeightM, z];
  const blocked = () => { const [x, , z] = thing("roll.Vince.0").p; return felt(x, z); };
  const key = (code: string) => {
    expect(mouseTakesKey(w, code, false)).toBe(true);
    mouse.push(w.tick, { type: "key", code, down: true });
    step(1);
    mouse.push(w.tick, { type: "key", code, down: false });
  };
  // Chromium reports float32 CSS pixels. main.ts sends a fresh point for
  // each button edge in addition to all of the pointermove samples.
  let last = [0, -.2];
  const point = (x: number, y: number) => {
    last = [x, y];
    mouse.push(w.tick, {
      type: "move", x: Math.fround((1 + x) * 448) / 448 - 1, y: 1 - Math.fround((1 - y) * 252) / 252,
    });
  };
  const button = (type: "down" | "up") => {
    point(last[0], last[1]);
    mouse.push(w.tick, { type });
  };
  const aim = (p: Vec3, samples = 0) => {
    const xy = mouse.screenOf(p);
    if (!xy || !xy.every(n => Math.abs(n) < 1)) throw Error("off screen at " + w.tick);
    if (!samples) return point(...xy);
    const [x, y] = last;
    for (let i = 1; i <= samples; ++i) {
      point(x + (xy[0] - x) * i / samples, y + (xy[1] - y) * i / samples);
      step(1);
    }
  };
  const drag = (id: string, dest: Vec3) => {
    for (const n of [18, 9, 6]) { aim(thing(id).p, n); step(12); }
    button("down"); until(() => w.hands.left.holds === id, 300); step(30);
    aim(dest, 42); step(30);
    expect(w.hands.left.holds).toBe(id);
    button("up");
  };
  const take = (id: string) => { aim(thing(id).p); step(32); button("down"); step(110); };
  const sameMoney = () => {
    expect([view().seats.You.dollars, view().potDollars]).toEqual([190, 40]);
    expect(antes).toEqual([10]);
  };
  until(() => mine("ante")); step(30);
  drag("stack.You.14", felt(0, .09));
  until(() => mine("turn")); step(30);
  drag("stack.You.12", blocked());
  step(672);
  expect(thing("stack.You.12")).toMatchObject({ where: "table", heldBy: null, asleep: true, owner: "You" });
  expect(tablePort.pastTheLine(w).money).toEqual([]);
  expect(mine("turn")).toBe(true);
  sameMoney();
  expect(moves).toEqual(["push_stacks"]);
  if (action === "trade") { key("Space"); until(() => mine("draw")); }
  const prompt = action === "trade" ? "draw" : "turn";
  point(0, .94); button("down"); step(2); point(0, .71); step(35); button("up"); step(20);
  const old = ids(), queen = old[4];
  expect(old).toHaveLength(5);
  expect(queen).toBe("card.42");
  key("Tab"); step(10); take(old[2]);
  expect(w.hands.right.holds).toBe("fan.You");
  key("KeyF"); step(70); key("Tab"); step(6); button("up"); step(12);
  const layQueen = (dest: Vec3) => {
    take(queen);
    expect(w.hands.left.holds).toBe(queen);
    expect(w.hands.right.holds).toBe("fan.You");
    aim(dest); step(120);
    expect(w.hands.left.holds).toBe(queen);
    const [x, , z] = thing(queen).p;
    expect(Math.hypot(x - dest[0], z - dest[2])).toBeLessThan(.001);
    const up = w.tick;
    button("up");
    until(() => tablePort.playerCards(w).some(c => c.id === queen && !c.heldBy && c.atRest && c.onFelt), 120);
    const p = thing(queen).p;
    console.log(action, "release", up, "rest", w.tick, "mm from aim", Math.round(1000 * Math.hypot(p[0] - x, p[2] - z)));
  };
  layQueen(blocked());
  step(grace + 1 + 180);
  expect(tablePort.pastTheLine(w).cards).toEqual([]);
  expect(ids()).toEqual(old);
  expect(mine(prompt)).toBe(true);
  sameMoney();
  expect(commits).toEqual([]);
  expect(swaps).toEqual([]);
  expect(ended).toBe(false);
  layQueen(felt(-.07, .085));
  step(grace - 1);
  expect(commits).toEqual([]);
  until(() => commits.length > 0, 180);
  expect(lastSince).toBeGreaterThan(0);
  expect(commits).toEqual([{ tick: lastSince + grace, cards: [4] }]);
  if (action === "trade") {
    until(() => mine("turn"));
    const next = ids();
    expect(next).toHaveLength(5);
    expect(next.slice(0, 4)).toEqual(old.slice(0, 4));
    expect(old).not.toContain(next[4]);
    expect(view().toCallStacks).toBe(0);
    key("Space"); until(() => mine("show"));
    expect(mouseTakesKey(w, "KeyS", false)).toBe(false);
    const show = keys.press(w, "s");
    if (!show) throw Error("Show unavailable at tick " + w.tick);
    pressed.push(show);
    step(1);
    expect(shown).toBe(true);
  }
  until(() => ended);
  expect(shown).toBe(action === "trade");
  expect(swaps).toEqual(action === "trade" ? [1] : []);
  expect(payouts).toEqual([[action === "trade" ? "Sal" : "Vince"]]);
  until(() => mine("ante"));
  take("stack.You.13");
  expect(w.hands[mouse.active()].holds).toBe("stack.You.13");
  aim(felt(0, .1)); step(135); button("up");
  until(() => mine("turn"));
  expect([view().handNumber, view().stage, view().seats.You.dollars, view().potDollars]).toEqual([2, "before_draw", 180, 40]);
  expect(antes).toEqual([10, 10]);
  expect(ids()).toHaveLength(5);
  expect(moves).toEqual(action === "trade"
    ? ["push_stacks", "knock", "cards_past_line", "knock", "show", "push_stacks"]
    : ["push_stacks", "cards_past_line", "push_stacks"]);
}

test.each(["trade", "fold"] as const)("blocked cash and queen: only a deliberate %s counts; play on", play, 90_000);
