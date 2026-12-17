// Test 25: the desktop player puts down an ante and a bet. Approach with
// the other wrist while the bet settles and close on the very next tick.
// No direct edits to the world, named holds or shortcuts.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import { stillInputs, type Vec3, type Pose } from "../src/core/world";
import { sub, rot, lerp3, qSlerp } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { controllerHands, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { graspPose } from "../src/hands/poses";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

it("pays on acceptance; the first new grip takes from the pot and cannot bet the same stack twice", () => {
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const e = n.engine, w = e.world;
  const v = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, {
    fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: sub(v.aim, v.from),
  });
  n.setSource(m);

  const paid = (id: string, you: number, pot: number) => {
    const a = w.things.list.find(t => t.id === id)!;
    const game = w.game.view!;
    expect([game.seats.You.dollars, game.potDollars]).toEqual([you, pot]);
    const cash = moneyOf(w.things, "You"), pool = potOf(w.things);
    expect([worthOf(cash), worthOf(pool)].map(s => s * config.game.stackValue)).toEqual([you, pot]);
    expect(cash).not.toContain(a);
    expect(pool.filter(t => t.id === id)).toHaveLength(1);
    expect([a.owner, a.data.spot]).toEqual([null, "pot"]);
    expect(tablePort.playerMoney(w).some(z => z.id === id)).toBe(false);
    return a;
  };
  let x = 0, y = -.2;
  const point = (p: Vec3 | [number, number], travel = 28, rest = 18) => {
    const [a, b] = p.length === 2 ? p : m.screenOf(p)!;
    expect(Math.max(Math.abs(a), Math.abs(b))).toBeLessThanOrEqual(1);
    const [u, v] = [x, y];
    for (let j = 1; j <= travel; j++) {
      x = u + (a - u) * j / travel;
      y = v + (b - v) * j / travel;
      m.push(w.tick, { type: "move", x, y });
      e.step(1);
    }
    e.step(rest);
  };
  const offer = (what: "ante" | "turn") => {
    for (let i = 0; i < 6000 && w.game.pending?.actor !== "You"; i++) e.step(1);
    expect(w.game.pending).toMatchObject({ actor: "You", what });
    if (what === "ante") e.step(120);
    else {
      e.step(40);
      point([-.97, .96]);
      m.push(w.tick, { type: "down" });
      e.step(2);
      point([-.97, .65]);
      m.push(w.tick, { type: "up" });
      e.step(25);
    }
    const stack = tablePort.playerMoney(w).filter(a => a.units === 1 && !a.pastLine).sort((a, b) => b.p[1] - a.p[1])[0]!;
    point(stack.p);
    m.push(w.tick, { type: "down" });
    e.step(what === "ante" ? 90 : 72);
    expect(w.hands[m.active()].holds).toBe(stack.id);
    if (what === "ante") point([-.04, .74, .09]);
    else point([.05, .74, .09], 46, 32);
    m.push(w.tick, { type: "up" });
    for (let i = 0; i < 180; i++) {
      e.step(1);
      if (w.hands.reading.some(r => r.input.do === "push_stacks" && r.commitTick > w.tick)) return stack.id;
    }
    throw Error("The released stack did not settle for the move reader");
  };
  const ante = offer("ante");
  for (let i = 0; i < 180 && w.game.pending?.what === "ante"; i++) e.step(1);
  expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "ante_paid", seat: "You", dollars: 10, tick: w.tick - 1 }));
  expect(paid(ante, 190, 40).heldBy).toBeNull();

  const id = offer("turn");
  expect(id).not.toBe(ante);
  const goal = graspPose("left", config, tablePort.shape(w, id)!);
  const start = w.tick, from = structuredClone(w.hands.left.wrist), right = structuredClone(w.hands.right.wrist);
  const cmd = (p: Pose, trigger = 0) => ({
    grip: { p: sub(p.p, rot(p.q, GRIP_TO_WRIST)), q: p.q }, trigger, squeeze: 0,
  });
  let close = 0;
  n.setSource(controllerHands(t => {
    const u = Math.min(1, (t - start) / 30);
    const left = cmd({ p: lerp3(from.p, goal.p, u), q: qSlerp(from.q, goal.q, u) }, close);
    return { head: w.hands.head, left, right: cmd(right) };
  }, stillInputs(w.tick, config)));
  for (let i = 0; i < 250; i++) {
    e.step(1);
    if (w.game.happenings.some(h => h.kind === "move" && h.seat === "You")) break;
  }
  const accepted = w.tick - 1;
  expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "move", seat: "You", move: "bet", dollars: 10, tick: accepted }));
  expect(w.hands.left.holds).toBeNull();
  expect(paid(id, 180, 50).heldBy).toBeNull();
  close = 1;
  e.step(1);
  expect(w.hands.left.holds).toBe(id);
  expect(paid(id, 180, 50).heldBy).toBe("left");
  expect(w.things.happened.filter(h => h.id === id && h.cue === "pot.take")).toHaveLength(1);
  expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "thing_done", name: "money.take.pot", tick: accepted + 1 }));
  for (let i = 0; i < 136; i++) {
    if (i === 15) close = 0;
    e.step(1);
    expect(w.hands.moves.some(m => m.do === "push_stacks")).toBe(false);
    expect(w.game.happenings.some(h => h.kind === "move" && h.seat === "You")).toBe(false);
    expect(w.things.happened.some(h => h.id === id && h.cue === "pot.take")).toBe(false);
  }
  expect(paid(id, 180, 50).heldBy).toBeNull();
  expect(w.hands.left.holds).toBeNull();
}, 60000);
