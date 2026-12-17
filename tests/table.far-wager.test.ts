// The hand reader counts money beyond centre even OUTSIDE the ring. On
// seed 5 the player laid .14 there for his ante and the table took .12
// instead. Both dollar counts agreed, but .14 was his to bet again.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { emptyWorld, type Thing, type Vec3 } from "../src/core/world";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf, isPastTheLine, moneyOf, potOf, takeWhereItLies, worthOf } from "../src/scenes/table/money";
import { halfOf, makeThing } from "../src/scenes/table/things";
import { registerHandSteps, STEPS } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { slideBackStepsOf } from "../src/scenes/sal/built/slideback";

const past = (t: Thing) => isPastLineOf("You", [t.p[0], t.p[2]]);
const ids = (ts: readonly Thing[]) => ts.map(t => t.id).sort();
const play = (seed: number, watchReturn = false) => {
  const { systems } = makeSystems({ playerByHands: true });
  const pushes: string[][] = [];
  const positions = new Map<string, Vec3>();
  // Observe the exact pieces the move reader counted, before the game
  // accepts them. An accepted piece is no longer the player's after step().
  systems.push({
    name: "observe.offer", slot: "moves", init() {},
    step(world) {
      if (!world.hands.moves.some(m => m.do === "push_stacks")) return;
      pushes.push(tablePort.pastTheLine(world).money.map(m => m.id).sort());
      for (const t of world.things.list) positions.set(t.id, [...t.p]);
    },
  });
  const engine = createEngine({ seed, systems, mode: "live", autoplay: false });
  const w = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  const mine = () => moneyOf(w.things, "You");
  const returned = new Set<string>();
  // Follow the visible piece rather than the solver alone. It can be home
  // in the world while Sal's hand is still on it. Include that first frame
  // where there is no drawing override, not just the last airborne frame.
  const tracks = new Map<string, { last: Vec3; rides: number; goes: number; over: number; landed: boolean }>();
  const seeReturn = (t: Thing) => {
    const tick = w.tick - 1;
    let path = tracks.get(t.id);
    if (!path) {
      const from = positions.get(t.id);
      if (!from || !returned.has(t.id)) return;
      path = { last: from, rides: 0, goes: 0, over: 0, landed: false };
      tracks.set(t.id, path);
    }
    if (path.landed) return;
    const drawn = drawnOnMove(w, t, tick);
    const shown = drawn ? { ...t, p: drawn.p, q: drawn.q } : t;
    expect(drawn?.hidden).not.toBe(true);
    expect(Math.hypot(...shown.p.map((v, i) => v - path.last[i])), t.id + " at " + tick).toBeLessThanOrEqual(STEPS.stepMostM + 1e-8);
    path.last = [...shown.p];
    if (drawn?.part === "rides") path.rides++;
    if (drawn?.part === "goes") path.goes++;
    const roll = w.things.list.find(o => o.id === "roll.Vince.0")!;
    if (!gapBetween(footprintOf(shown), footprintOf(roll))) {
      path.over++;
      expect(shown.p[1] - halfOf(shown), t.id + " over Vince at " + tick).toBeGreaterThanOrEqual(roll.p[1] + halfOf(roll) - 1e-8);
    }
    path.landed = !drawn && !t.data.path;
  };
  const moves: string[] = [];
  const step = (ticks: number, until = () => false) => {
    for (let n = 0; n < ticks; n++) {
      engine.step(1);
      for (const t of w.things.list) {
        if (t.data.path && t.data.mvKind === "take_back") returned.add(t.id);
        if (watchReturn && returned.has(t.id)) seeReturn(t);
      }
      if (w.hands.moves.some(m => m.do === "push_stacks")) {
        const read = tablePort.pastTheLine(w).money;
        for (const e of w.game.happenings) {
          if ((e.kind === "move" || e.kind === "ante_paid") && e.seat === "You" && e.stacks > 0) {
            expect(read).toEqual([]);
            expect(worthOf(mine())).toBe(w.game.view!.seats.You.stacks);
            expect(worthOf(potOf(w.things))).toBe(w.game.view!.potStacks);
          }
          if (e.kind === "move_refused" && e.reason === "too_few") expect(read.map(m => m.id).sort()).toEqual(pushes.at(-1));
          if (e.kind === "move" && e.seat === "You") moves.push(e.move);
          if (e.kind === "ante_paid" && e.seat === "You") moves.push("ante");
          if (e.kind === "move_refused") moves.push(e.reason);
        }
      }
      if (until()) break;
    }
    expect(w.hands.autoplay).toBe(false);
  };
  const turn = () => {
    step(5000, () => w.game.pending?.actor === "You");
    expect(w.game.pending?.actor).toBe("You");
  };
  const move = (p: Vec3, ticks: number) => {
    const [x, y] = mouse.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    mouse.push(w.tick, { type: "move", x, y });
    step(ticks);
  };
  const lay = (where: string, j: number) => {
    const t = mine().filter(t => t.kind === (where === "roll" || where === "ringRoll" ? "roll" : "stack") &&
      !past(t) && !t.data.path && t.where === "table").sort((a, b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0];
    move(t.p, j ? 7 : 16);
    mouse.push(w.tick, { type: "down" });
    step(90, () => !!t.heldBy);
    expect(t.heldBy).toBeTruthy();
    step(12);
    const far = where !== "ring" && where !== "ringRoll";
    move([far ? -.25 + j * .045 : (j - 1) * .065, config.seat.tableHeightM, far ? -.12 : .074], 55);
    mouse.push(w.tick, { type: "up" });
    step(42, () => !t.heldBy);
    step(8);
    expect(past(t)).toBe(true);
    expect(isPastTheLine([t.p[0], t.p[2]])).toBe(!far);
    return t;
  };
  const push = (action: string, ...places: ("ring" | "far" | "roll" | "ringRoll")[]) => {
    const already = mine().filter(past);
    const before = mine();
    const oldPot = potOf(w.things);
    const originalWorth = worthOf(before);
    const others = w.things.list.filter(t => t.where === "table" && !t.data.path &&
      (t.kind === "keys" || t.kind === "stack" || t.kind === "roll"));
    const start = others.map(t => ({ t, owner: t.owner, spot: t.data.spot }));
    const count = pushes.length;
    const offered = [...already, ...places.map(lay)];
    const offeredWorth = worthOf(offered);
    step(250);
    expect(pushes.slice(count)).toEqual([ids(offered)]);
    expect(moves.slice(count)).toEqual([action]);
    expect(w.game.view!.seats.You.dollars).toBe(worthOf(mine()) * 10);
    expect(w.game.view!.potDollars).toBe(worthOf(potOf(w.things)) * 10);
    if (action === "too_few") {
      expect(ids(mine())).toEqual(ids(before));
      expect(ids(mine().filter(past))).toEqual(ids(offered));
      return;
    }
    const pot = potOf(w.things);
    const taken = before.filter(t => pot.includes(t));
    const paid = action === "ante" || action === "bet" ? 1 : action === "raise" ? 2 : offered.length;
    expect(worthOf(taken)).toBe(paid);
    expect(worthOf(mine())).toBe(originalWorth - paid);
    expect(ids(pot)).toEqual(ids([...oldPot, ...taken]));
    expect(ids(mine())).toEqual(ids(before.filter(t => !taken.includes(t))));
    const all = [...pot, ...mine()];
    expect(new Set(ids(all)).size).toBe(all.length);
    // A roll too big for the move stays whole: loose stacks pay instead.
    // Otherwise every stack paid must have come from this exact offer.
    const roll = places.includes("roll") || places.includes("ringRoll");
    expect(taken.every(t => t.kind === "stack")).toBe(true);
    const fromOffer = Math.min(paid, offered.filter(t => t.kind === "stack").length);
    expect(taken.filter(t => offered.includes(t))).toHaveLength(fromOffer);
    const extra = offered.filter(t => !taken.includes(t));
    expect(worthOf(extra)).toBe(offeredWorth - fromOffer);
    expect(mine().filter(past)).toEqual([]);
    expect(tablePort.pastTheLine(w).money).toEqual([]);
    for (const t of offered) {
      const p = positions.get(t.id)!;
      if (taken.includes(t)) {
        expect(t.owner).toBeNull();
        expect(past(t)).toBe(true);
      } else {
        expect([t.owner, t.data.spot, t.where, t.heldBy]).toEqual(["You", "pile", "table", null]);
        expect(returned.has(t.id), t.id).toBe(true);
        expect(past(t), t.id).toBe(false);
        if (watchReturn) {
          const path = tracks.get(t.id)!;
          expect(path.landed).toBe(true);
          expect(path.goes).toBeGreaterThan(0);
          expect(path.last).toEqual(t.p);
        }
      }
      expect(t.data.path).not.toBe(true);
      if (past(t)) expect(Math.hypot(t.p[0] - p[0], t.p[2] - p[2]), t.id).toBeLessThan(.001);
    }
    for (const { t, owner, spot } of start) {
      if (offered.includes(t) || (roll && taken.includes(t))) continue;
      expect([t.owner, t.data.spot], t.id).toEqual([owner, spot]);
      const p = positions.get(t.id)!;
      expect(Math.hypot(...p.map((x, i) => x - t.p[i])), t.id).toBeLessThanOrEqual(.005);
    }
  };
  turn();
  step(30);
  return { turn, push, tracks, positions, knock() {
    mouse.push(w.tick, { type: "key", code: "Space", down: true });
    step(3);
    mouse.push(w.tick, { type: "key", code: "Space", down: false });
    step(150);
  } };
};

it("only extends the player's line to settled cash, never reusing a paid stack", () => {
  const { things } = emptyWorld(config, 5);
  const far = (kind = "stack", owner = "You") =>
    makeThing(things, kind, [-.25, .743, -.12], { owner, data: { spot: "pile" } });
  far("keys");
  // This point is beyond both You and Donnie, but outside the ring.
  expect(isPastLineOf("Donnie", [-.25, -.12])).toBe(true);
  far("stack", "Donnie");
  far().heldBy = "left";
  far().asleep = false;
  far().data.path = true;
  const returning = far();
  returning.data.path = true;
  returning.data.mvKind = "take_back";
  const excluded = structuredClone(things.list);
  const offered = far();
  expect(takeWhereItLies(things, "You", 2)).toBe(1);
  expect(ids(potOf(things))).toEqual([offered.id]);
  expect(takeWhereItLies(things, "You", 1)).toBe(0);
  expect(takeWhereItLies(things, "Donnie", 1)).toBe(0);
  expect(things.list.slice(0, -1)).toEqual(excluded);
});

it.each([
  ["ring", "ring"], ["far", "far"], ["ring", "far"], ["far", "ring"],
] as const)("returns the surplus ante: %s then %s", (a, b) => {
  const p = play(5);
  p.push("ante", a, b);
  p.turn();
  p.push("call", "ring");
}, 60000);

it.each(["roll", "ringRoll"] as const)("returns the whole surplus ante: %s", where => {
  const p = play(5);
  p.push("ante", where);
  p.turn();
  p.push("call", "ring");
}, 60000);

it("takes the actual far ante and far call", () => {
  const p = play(5);
  p.push("ante", "far");
  p.turn();
  p.push("call", "far");
}, 60000);

it("takes the actual far opening bet", () => {
  const p = play(2);
  p.push("ante", "ring");
  p.turn();
  p.push("bet", "far");
}, 60000);

it("takes a mixed raise, not a third stack from the player's pile", () => {
  const p = play(5);
  p.push("ante", "ring");
  p.turn();
  p.push("raise", "ring", "far");
}, 60000);

it("takes two far stacks together", () => {
  const p = play(5);
  p.push("ante", "ring");
  p.turn();
  p.push("raise", "far", "far");
}, 60000);

it("keeps the old ring order on an overpaid raise", () => {
  const p = play(5);
  p.push("ante", "ring");
  p.turn();
  p.push("raise", "ring", "ring", "far");
}, 60000);

it("takes the two lower far stacks and slides the top one over Vince's roll", () => {
  const unregister = registerHandSteps("Sal", slideBackStepsOf);
  try {
    const p = play(5, true);
    p.push("ante", "ring");
    p.turn();
    p.push("raise", "far", "far", "far");
    expect([...p.tracks.keys()]).toEqual(["stack.You.10"]);
    const path = p.tracks.get("stack.You.10")!;
    expect(path.rides).toBeGreaterThan(0);
    expect(path.over).toBeGreaterThan(0);
    for (const id of ["stack.You.12", "stack.You.13"])
      expect(p.positions.get(id)![1]).toBeLessThan(p.positions.get("stack.You.10")![1]);
  } finally { unregister(); }
}, 60000);

it("returns the surplus stack and roll of a mixed ante all the way home, even without a dealer action", () => {
  const unregister = registerHandSteps("Sal", slideBackStepsOf);
  try {
    const p = play(5, true);
    p.push("ante", "ring", "far", "ringRoll");
    expect(p.tracks.size).toBe(2);
    for (const path of p.tracks.values()) expect(path.rides).toBe(0);
    p.turn();
    p.push("call", "ring");
  } finally { unregister(); }
}, 60000);

it("does not take an oversized far roll when two stacks are due", () => {
  const p = play(5);
  p.push("ante", "ring");
  p.turn();
  p.push("raise", "roll");
}, 60000);

it("keeps the first stack across for a short call and takes both on top-up", () => {
  const p = play(5);
  p.push("ante", "ring");
  p.turn();
  p.push("call", "ring");
  p.turn();
  p.push("call", "ring");
  p.turn();
  p.knock();
  p.turn();
  p.push("too_few", "far");
  p.push("call", "ring");
}, 60000);
