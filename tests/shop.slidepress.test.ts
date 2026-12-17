// A LIVE ORDER MET BY THE MOUSE (the lead's B10504, B10658, B10667). Page input only: move, the lean key, button
// down, button up, through the shipped mouse source and the real table port on a played night (night.later, seed
// 1987, one legal buy by the ordinary press). Nothing of the world is written and no tick is skipped. Every case is
// read against the same night with no pointer input: its money rows tick by tick, every thing's place, the served tick.
import { describe, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { startNight } from "../src/capture/worldtake";

const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
type Ev = { at: number; do: "lean" | "unlean" | "down" | "up" | "cancel" } | { at: number; key: MouseDo; down: boolean };
type Night = { buys: Record<number, string>; uid: string; end: number; watch?: string };
type Opts = { from: number; evs: Ev[]; look?: number; still?: number; aim?: string; then?: { at: number; aim: string } };
type Run = { served: number; slide: number; inWorld: number; held: number; aimHeld: number; money: string[]; holds: number[]; watch: { served: number; held: number; copies: number; lay: number[] | null }; places: Map<string, number[]>[]; copies: number; modes: string[]; seen: [number, number] | null };
const FELT: Night = { buys: { 30: "clippers" }, uid: "bought.1", end: 1100 };
/** Two legal orders, the pointer's thing the first: the second (`watch`) is the delivery that comes behind it. */
const BEHIND: Night = { buys: { 30: "clippers", 40: "glass" }, uid: "bought.1", watch: "bought.2", end: 1750 };
const GROUND: Night = { buys: { 30: "glass", 40: "clippers" }, uid: "bought.2", end: 1750 };
/**
 * One night. From `from` the pointer goes to the order's thing (or to `aim`), at most 0.08 of the picture a tick,
 * while no hand of his holds it and until `still`; from `then.at` it goes to `then.aim` instead. `look`: before
 * that, a drag on empty space straight down the picture by that much of its half height (the page's own look).
 */
const play = (N: Night, o: Opts | null): Run => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({ name: mouse.name, at(tick, w) { const i = mouse.at(tick, w); const b = N.buys[n++]; if (b) i.presses.push(`shop.buy:${b}`); return i; } });
  const r: Run = { served: -1, slide: -1, inWorld: -1, held: -1, aimHeld: -1, money: [], holds: [], watch: { served: -1, held: -1, copies: 0, lay: null }, places: [], copies: 0, modes: [], seen: null };
  let px = 0, py = 0.2, wasInHand = false;
  for (let i = 0; i < N.end; i++) {
    const next = world.tick + 1;
    const elsewhere = o?.then !== undefined && next >= o.then.at;
    const t = world.things.list.find((x) => x.id === (elsewhere ? o!.then!.aim : o?.aim ?? N.uid));
    if (o && o.look && next >= o.from - 30 && next < o.from) {
      const k = next - (o.from - 30);
      if (k === 0) { px = 0; py = 0.95; mouse.push(world.tick, { type: "move", x: px, y: py }); }
      if (k === 2) mouse.push(world.tick, { type: "down" });
      if (k >= 3 && k <= 22) { py = 0.95 - (o.look * (k - 2)) / 20; mouse.push(world.tick, { type: "move", x: px, y: py }); }
      if (k === 24) mouse.push(world.tick, { type: "up" });
    } else if (o && next >= o.from && (o.still === undefined || next < o.still || elsewhere) && t && t.where !== "away" && world.hands.right.holds !== t.id && world.hands.left.holds !== t.id) {
      const raw = mouse.screenOf([t.p[0], t.p[1], t.p[2]]);
      if (raw) { const dx = raw[0] - px, dy = raw[1] - py, d = Math.hypot(dx, dy), k = d > 0.08 ? 0.08 / d : 1; px += dx * k; py += dy * k; mouse.push(world.tick, { type: "move", x: px, y: py }); }
    }
    for (const e of o?.evs ?? []) if (e.at === next) {
      if ("key" in e) mouse.push(world.tick, { type: "key", code: code(e.key), down: e.down });
      else if (e.do === "lean" || e.do === "unlean") mouse.push(world.tick, { type: "key", code: code("lean"), down: e.do === "lean" });
      else mouse.push(world.tick, { type: e.do });
    }
    night.engine.step(1);
    const T = world.tick;
    const sv = world.shop.serve as { phase?: string; uid?: string } | null;
    if (sv?.uid === N.uid && sv.phase === "sliding" && r.slide < 0) r.slide = T;
    const th = world.things.list.find((x) => x.id === N.uid);
    if (th && th.where !== "away" && r.inWorld < 0) r.inWorld = T;
    if (r.served < 0 && world.shop.bought.some((b) => b.uid === N.uid)) { r.served = T; r.seen = th ? mouse.screenOf([th.p[0], th.p[1], th.p[2]]) : null; }
    const inHand = world.hands.right.holds === N.uid || world.hands.left.holds === N.uid;
    if (r.held < 0 && inHand) r.held = T;
    if (inHand && !wasInHand) r.holds.push(T);
    wasInHand = inHand;
    if (N.watch) {
      const wt = world.things.list.find((x) => x.id === N.watch);
      if (r.watch.served < 0 && world.shop.bought.some((b) => b.uid === N.watch)) { r.watch.served = T; r.watch.lay = wt ? [wt.p[0], wt.p[1], wt.p[2]] : null; }
      if (r.watch.held < 0 && (world.hands.right.holds === N.watch || world.hands.left.holds === N.watch)) r.watch.held = T;
      r.watch.copies = Math.max(r.watch.copies, world.things.list.filter((x) => x.data?.bought === N.watch).length);
    }
    const other = o?.then?.aim ?? o?.aim;
    if (other && r.aimHeld < 0 && (world.hands.right.holds === other || world.hands.left.holds === other)) r.aimHeld = T;
    r.copies = Math.max(r.copies, world.things.list.filter((x) => x.data?.bought === N.uid).length);
    // The ledger of the tick: the card, things bought, orders, spends, the pot, the player's dollars at the game, and every row of money owed to a hand (a price not yet taken; a refund is a rise of the dollars).
    const g = world.game as unknown as { view?: { pot?: number; seats?: { You?: { dollars?: number } } } | null };
    const owed = ((world.things as unknown as { owed?: { hand: string; kind: string; what: string; stacks: number }[] }).owed ?? []).map((x) => `${x.hand}:${x.kind}:${x.what}:${x.stacks}`).join("+");
    r.money.push(`${world.shop.card.dollars}|${world.shop.bought.length}|${world.shop.orders.length}|${world.shop.spends.length}|${g.view?.pot ?? "-"}|${g.view?.seats?.You?.dollars ?? "-"}|${owed}`);
    const m = new Map<string, number[]>();
    for (const x of world.things.list) if (x.where !== "away") m.set(x.id, [x.p[0], x.p[1], x.p[2]]);
    r.places.push(m);
    r.modes.push(String((mouse.save() as { s?: { right?: { mode?: string } } }).s?.right?.mode));
  }
  return r;
};
/** Most any thing lies from its place on the untouched night, m, over ticks a..b (`only`: the things read). */
const off = (r: Run, base: Run, a: number, b: number, only: (id: string) => boolean = () => true): number => {
  let most = 0;
  for (let T = a; T <= b; T++) for (const [id, p] of r.places[T - 1]!) {
    const q = base.places[T - 1]!.get(id);
    if (!q || !only(id)) continue;
    most = Math.max(most, Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!, p[2]! - q[2]!));
  }
  return most;
};
/** Nothing of the order is changed by the pointer: one thing, served on its own tick, the money rows equal tick by tick. */
const untouchedOrder = (r: Run, base: Run) => {
  expect(r.copies).toBe(1);
  expect(r.served).toBe(base.served);
  expect(r.money).toEqual(base.money);
};

describe("a live order met by the mouse: the felt", () => {
  const base = play(FELT, null);
  const S = base.served;
  /** The ordinary way to it while it slides: the look down, the pointer on it, the lean key, the button held; the pointer still from the press on. */
  const held = (press: number, more: Ev[] = [], look = 1.2, o: Partial<Opts> = {}): Run =>
    play(FELT, { from: S - 265, look, still: S + press, evs: [{ at: S + press - 40, do: "lean" }, { at: S + press, do: "down" }, ...more], ...o });
  it("control, the legal order: bought by the ordinary press, debited once, one thing, served once", () => {
    expect(base.slide).toBeGreaterThan(0);
    expect(S).toBeGreaterThan(base.slide);
    expect(base.copies).toBe(1);
    const dollars = base.money.map((v) => Number(v.split("|")[0]));
    expect(dollars.filter((d, i) => i > 0 && d < dollars[i - 1]!).length, "the card debited once").toBe(1);
    expect(dollars.every((d, i) => i === 0 || d <= dollars[i - 1]!), "and never given back").toBe(true);
    expect(base.money[FELT.end - 1]!.split("|").slice(1, 3)).toEqual(["1", "0"]);
  });
  it("control, input that must do nothing: a press while he reaches under, and a press past the unleaned arm after it is served", () => {
    for (const at of [base.slide - 40, S + 30]) {
      const r = play(FELT, { from: at - 240, evs: [{ at, do: "down" }, { at: at + 60, do: "up" }] });
      expect(r.held).toBe(-1);
      untouchedOrder(r, base);
      expect(off(r, base, 1, FELT.end)).toBeLessThan(0.0005);
    }
  });
  it("control, after delivery: leaned, the press takes it in fifteen ticks; the money and every other thing as untouched", () => {
    const r = play(FELT, { from: S - 210, evs: [{ at: S, do: "lean" }, { at: S + 30, do: "down" }] });
    expect(r.held).toBe(S + 45);
    untouchedOrder(r, base);
    expect(off(r, base, 1, r.held - 1)).toBeLessThan(0.0005);
  });
  it("control, the slide's last fifteen ticks: the press takes it on the served tick itself, as it did", () => {
    const r = held(-15);
    expect(r.held).toBe(S);
    untouchedOrder(r, base);
    expect(off(r, base, 1, r.held - 1)).toBeLessThan(0.0005);
  });
  it("THE MISS, the pointer left where he pressed: pressed 25 ticks before it is served and the button held, it is in his hand after the handoff, not before", () => {
    const r = held(-25, [{ at: S + 60, do: "up" }]);
    expect(r.seen && Math.abs(r.seen[0]) <= 1 && Math.abs(r.seen[1]) <= 1, "it lies in the picture when it is served").toBe(true);
    expect(r.held, "in a hand of his by sixty ticks after it was served").toBeGreaterThanOrEqual(S);
    expect(r.held).toBeLessThanOrEqual(S + 60);
    untouchedOrder(r, base);
    expect(off(r, base, 1, r.held - 1), "nothing moved before the hold, the order's own thing neither").toBeLessThan(0.0005);
  });
  it("THE MISS, the pointer kept on it as it slides: the same, in his hand after the handoff, not before", () => {
    const r = held(-25, [{ at: S + 60, do: "up" }], 1.2, { still: undefined });
    expect(r.held, "in a hand of his by sixty ticks after it was served").toBeGreaterThanOrEqual(S);
    expect(r.held).toBeLessThanOrEqual(S + 60);
    untouchedOrder(r, base);
    expect(off(r, base, 1, r.held - 1), "nothing moved before the hold, the order's own thing neither").toBeLessThan(0.0005);
  });
  it("no hand is sent to close on nothing: from that press to the served tick the hand stays free", () => {
    const r = held(-25, [{ at: S + 60, do: "up" }]);
    expect([...new Set(r.modes.slice(S - 25 - 1, S))]).toEqual(["free"]);
  });
  it("the button let go before the handoff: nothing is taken, then or after", () => {
    const r = held(-25, [{ at: S - 5, do: "up" }]);
    expect(r.held).toBe(-1);
    untouchedOrder(r, base);
    expect(off(r, base, 1, FELT.end)).toBeLessThan(0.0005);
  });
  it("the press cancelled before the handoff: nothing is taken, then or after", () => {
    const r = held(-25, [{ at: S - 5, do: "cancel" }]);
    expect(r.held).toBe(-1);
    untouchedOrder(r, base);
    expect(off(r, base, 1, FELT.end)).toBeLessThan(0.0005);
  });
  for (const key of ["switch", "watch", "leave"] as const) it(`the ${key} key pressed before the handoff, the button still down: the order is not taken`, () => {
    const r = held(-25, [{ at: S - 5, key, down: true }, { at: S - 3, key, down: false }, { at: S + 60, do: "up" }]);
    expect(r.held).toBe(-1);
    expect(r.copies).toBe(1);
    expect(r.served).toBe(S);
  });
  it("the pointer moved onto the die beside it before the handoff, the button still down: neither is taken, nothing moves", () => {
    const r = held(-25, [{ at: S + 60, do: "up" }], 1.2, { then: { at: S - 20, aim: "dice.1" } });
    expect(r.held).toBe(-1);
    expect(r.aimHeld).toBe(-1);
    untouchedOrder(r, base);
    expect(off(r, base, 1, FELT.end)).toBeLessThan(0.0005);
  });
  it("a handoff that fails is not tried again: pressed past the unleaned arm, in the picture, the lean taken after it is served with the button still down: nothing is taken", () => {
    const r = play(FELT, { from: S - 265, look: 1.2, still: S - 25, evs: [{ at: S - 25, do: "down" }, { at: S + 10, do: "lean" }, { at: S + 150, do: "up" }] });
    expect(r.seen && Math.abs(r.seen[0]) <= 1 && Math.abs(r.seen[1]) <= 1, "it lies in the picture when it is served").toBe(true);
    expect(r.held).toBe(-1);
    untouchedOrder(r, base);
    expect(off(r, base, 1, FELT.end)).toBeLessThan(0.0005);
  });
  it("out of the picture at the handoff (no look down, the head leaned over it): nothing is taken and nothing moves", () => {
    const r = held(-25, [{ at: S + 60, do: "up" }], 0);
    expect(r.seen !== null && Math.abs(r.seen[1]) > 1, "it lies under the picture's lower edge when it is served").toBe(true);
    expect(r.held).toBe(-1);
    untouchedOrder(r, base);
    expect(off(r, base, 1, FELT.end)).toBeLessThan(0.0005);
  });
  it("the neighbour: a press on the die beside its place while it slides takes the die as on a night with no order", () => {
    const evs = (at: number): Ev[] => [{ at: at - 40, do: "lean" }, { at, do: "down" }, { at: at + 60, do: "up" }];
    const r = play(FELT, { from: S - 265, aim: "dice.1", evs: evs(S - 25) });
    const none = play({ ...FELT, buys: {} }, { from: S - 265, aim: "dice.1", evs: evs(S - 25) });
    expect(r.aimHeld).toBe(S - 10);
    expect(none.aimHeld).toBe(S - 10);
    expect(r.held).toBe(-1);
    untouchedOrder(r, base);
    const dice = (id: string) => id.startsWith("dice.");
    expect(off(r, none, 1, FELT.end, dice), "the dice tick by tick as on the night with no order").toBeLessThan(0.0005);
    expect(off(r, base, 1, FELT.end, (id) => !dice(id)), "and nothing else moved, the order's own thing neither").toBeLessThan(0.0005);
  });
  it("taken at the handoff, let go, and pressed again: the same one thing is taken a second time by the ordinary press, the ledger as untouched", () => {
    const r = held(-25, [{ at: S + 60, do: "up" }, { at: S + 150, do: "down" }, { at: S + 210, do: "up" }], 1.2, { then: { at: S + 61, aim: FELT.uid } });
    expect(r.holds.length, `holds of it began on ticks ${r.holds.map((t) => `S${t - S >= 0 ? "+" : ""}${t - S}`).join(", ")}`).toBe(2);
    expect(r.holds[0]).toBeGreaterThanOrEqual(S);
    expect(r.holds[0]).toBeLessThanOrEqual(S + 60);
    expect(r.holds[1]).toBeGreaterThan(S + 150);
    expect(r.holds[1]).toBeLessThanOrEqual(S + 210);
    untouchedOrder(r, base);
  });
  it("a second press after the button was let go, the lean taken again: it is taken in fifteen ticks", () => {
    const r = play(FELT, { from: S - 265, evs: [{ at: S - 65, do: "lean" }, { at: S - 25, do: "down" }, { at: S + 35, do: "up" }, { at: S + 36, do: "unlean" }, { at: S + 100, do: "lean" }, { at: S + 130, do: "down" }] });
    expect(r.held).toBe(S + 145);
    untouchedOrder(r, base);
  });
});

describe("a live order met by the mouse: the ground", () => {
  const base = play(GROUND, null);
  const S = base.served;
  it("control, the second order goes to the ground: debited, one thing, served once, under the picture while it slides", () => {
    expect(S).toBeGreaterThan(base.slide);
    expect(base.copies).toBe(1);
    expect(base.places[S - 1]!.get(GROUND.uid)![1], "it lies on the floor").toBeLessThan(0.1);
    expect(base.money[GROUND.end - 1]!.split("|").slice(1, 3)).toEqual(["2", "0"]);
  });
  it("control, after delivery: the look down, the lean, the press: taken, the money and every other thing as untouched", () => {
    const r = play(GROUND, { from: S + 150 - 240, look: 1.9, evs: [{ at: S + 110, do: "lean" }, { at: S + 150, do: "down" }] });
    expect(r.held).toBeGreaterThan(S + 150);
    expect(r.held).toBeLessThanOrEqual(S + 210);
    untouchedOrder(r, base);
    expect(off(r, base, 1, r.held - 1)).toBeLessThan(0.0005);
  });
});

describe("a live order met by the mouse: a new delivery behind it", () => {
  const base = play(BEHIND, null);
  const S = base.served;
  const last = (r: Run) => r.money[BEHIND.end - 1]!;
  it("control, no pointer: two legal orders, each debited and served once, the second after the first", () => {
    expect(base.copies).toBe(1);
    expect(base.watch.copies).toBe(1);
    expect(base.watch.served).toBeGreaterThan(S);
    expect(last(base).split("|").slice(1, 3)).toEqual(["2", "0"]);
    const dollars = base.money.map((v) => Number(v.split("|")[0]));
    expect(dollars.filter((d, i) => i > 0 && d < dollars[i - 1]!).length, "the card debited twice").toBe(2);
  });
  it("the press held over the first one's slide and on through the next delivery: the first is taken at its handoff, the next is served once and no hand goes for it, the ledger ends the same", () => {
    const r = play(BEHIND, { from: S - 265, look: 1.2, still: S - 25, evs: [{ at: S - 65, do: "lean" }, { at: S - 25, do: "down" }] });
    console.log(`MEASURED (tests/shop.slidepress.test.ts, a new delivery behind it): the first served on S = ${S}; holds of it began on [${r.holds.map((t) => `S+${t - S}`).join(", ")}]; the next served on S+${r.watch.served - S} (no pointer: S+${base.watch.served - S}), lying at y ${r.watch.lay?.[1]?.toFixed(3)} (no pointer: ${base.watch.lay?.[1]?.toFixed(3)}), in a hand on ${r.watch.held}; ledger at the end ${last(r)} (no pointer: ${last(base)})`);
    expect(r.served, "the first is served on its own tick").toBe(S);
    expect(r.holds.length, "one hold of the first").toBe(1);
    expect(r.holds[0]).toBeGreaterThanOrEqual(S);
    expect(r.holds[0]).toBeLessThanOrEqual(S + 60);
    expect(r.copies).toBe(1);
    expect(r.watch.copies, "one thing of the next order").toBe(1);
    expect(r.watch.served, "the next order is served").toBeGreaterThan(S);
    expect(r.watch.held, "no hand of his takes the next delivery by that press").toBe(-1);
    expect(last(r), "the ledger at the night's last tick, as with no pointer").toBe(last(base));
    expect(r.money.slice(0, S + 60), "and tick by tick through the handoff").toEqual(base.money.slice(0, S + 60));
  });
});
