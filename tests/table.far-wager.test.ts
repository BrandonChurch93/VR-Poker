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
import { makeThing } from "../src/scenes/table/things";

const past = (t: Thing) => isPastLineOf("You", [t.p[0], t.p[2]]);
const ids = (ts: readonly Thing[]) => ts.map(t => t.id).sort();
const play = (seed: number) => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed, systems, mode: "live", autoplay: false });
  const w = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  const mine = () => moneyOf(w.things, "You");
  const pushes: string[][] = [];
  const positions = new Map<string, Vec3>();
  const moves: string[] = [];
  const step = (ticks: number, until = () => false) => {
    for (let n = 0; n < ticks; n++) {
      engine.step(1);
      if (w.hands.moves.some(m => m.do === "push_stacks")) {
        const read = tablePort.pastTheLine(w).money;
        // Table processing follows on the NEXT tick. Compare against the
        // positions after his carry, not where the pieces lay before it.
        for (const t of w.things.list) positions.set(t.id, [...t.p]);
        pushes.push(read.map(m => m.id).sort());
        for (const e of w.game.happenings) {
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
    const t = mine().filter(t => t.kind === (where === "roll" ? "roll" : "stack") &&
      !past(t) && !t.data.path && t.where === "table").sort((a, b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0];
    move(t.p, j ? 7 : 16);
    mouse.push(w.tick, { type: "down" });
    step(90, () => !!t.heldBy);
    expect(t.heldBy).toBeTruthy();
    step(12);
    const far = where !== "ring";
    move([far ? -.25 + j * .045 : (j - 1) * .065, config.seat.tableHeightM, far ? -.12 : .074], 55);
    mouse.push(w.tick, { type: "up" });
    step(42, () => !t.heldBy);
    step(8);
    expect(past(t)).toBe(true);
    expect(isPastTheLine([t.p[0], t.p[2]])).toBe(!far);
    return t;
  };
  const push = (action: string, ...places: ("ring" | "far" | "roll")[]) => {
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
    const roll = places.includes("roll");
    expect(taken.every(t => t.kind === "stack")).toBe(true);
    for (const t of taken) expect(offered.includes(t), t.id).toBe(!roll);
    const extra = offered.filter(t => !taken.includes(t));
    expect(worthOf(extra)).toBe(roll ? offeredWorth : offeredWorth - paid);
    // The dealer's physical return is separate. The whole excess may
    // stay where laid or return intact, but no paid piece is readable.
    expect(ids(mine().filter(past))).toEqual(ids(extra.filter(past)));
    expect(tablePort.pastTheLine(w).money.map(m => m.id).sort()).toEqual(ids(extra.filter(past)));
    for (const t of offered) {
      const p = positions.get(t.id)!;
      if (taken.includes(t)) {
        expect(t.owner).toBeNull();
        expect(past(t)).toBe(true);
      } else {
        expect([t.owner, t.data.spot, t.where, t.heldBy]).toEqual(["You", "pile", "table", null]);
        expect(isPastTheLine([p[0], p[2]])).toBe(false);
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
  return { turn, push, knock() {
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

it("takes two of three far stacks and leaves the third his", () => {
  const p = play(5);
  p.push("ante", "ring");
  p.turn();
  p.push("raise", "far", "far", "far");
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
