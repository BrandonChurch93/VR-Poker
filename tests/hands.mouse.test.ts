// Every move of kit/02 "How the player makes a move", made with the mouse hands of the desktop page:
// synthetic mouse and key events, each given with its tick and stepped tick by tick (never wall time).
// The keys come from src/hands/mouse-keys.json, the file the page's How to play imports.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import type { PlayerInput } from "../src/game/game";
import { clearances, handsBench, underFelt, type Bench } from "../src/hands/bench";
import { dist, dot, norm, sub } from "../src/hands/math";
import { mouseHands, mouseKeys, mouseTakesKey, type MouseDo, type MouseHands } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";

const hz = config.clock.tickHz;
const commitTicks = Math.round(config.game.commitSeconds * hz);
const feltY = config.seat.tableHeightM;
const codeOf = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0];

interface Driver {
  bench: Bench;
  mouse: MouseHands;
  world: World;
  moves: { tick: number; move: PlayerInput }[];
  presses: string[];
  letGo: number;
  minHands: number;
  minHead: number;
  maxUnder: number;
  poses: string[];
  run(seconds: number): void;
  /** Glides the pointer to a point of the room (or a thing), one move event a tick. */
  to(target: Vec3 | string, seconds?: number): void;
  down(): void;
  up(): void;
  key(what: MouseDo, holdSeconds?: number): void;
  wheel(notches: number, shift?: boolean): void;
  /** Press on a thing, wait until the hand has it. */
  grab(id: string): void;
  /** Carry to a spot of the felt [x, z], and let go slowly. */
  putAt(x: number, z: number): void;
  settle(): void;
}
const drive = (setup: (b: Bench) => void, seed = 5, each?: (w: World) => void): Driver => {
  const bench = handsBench({ seed });
  setup(bench);
  bench.world.ui.screen = "seated"; // the page sets this at "Sit down"; the keys are the hands' only then
  const mouse = mouseHands(config, bench.table.port);
  bench.engine.setSource(mouse);
  let x = 0;
  let y = -0.2;
  let held = false;
  const d: Driver = {
    bench,
    mouse,
    world: bench.world,
    moves: [],
    presses: [],
    letGo: -1,
    minHands: Infinity,
    minHead: Infinity,
    maxUnder: -Infinity,
    poses: [],
    run(seconds) {
      for (let i = 0; i < Math.round(seconds * hz); i++) tick();
    },
    to(target, seconds = 0.5) {
      const n = Math.max(1, Math.round(seconds * hz));
      const x0 = x;
      const y0 = y;
      for (let i = 1; i <= n; i++) {
        // aimed again every tick: a thing in a hand moves
        const p = typeof target === "string" ? bench.table.port.shape(bench.world, target)!.p : target;
        const s = mouse.screenOf(p)!;
        const u = i / n;
        const e = u * u * (3 - 2 * u);
        x = x0 + (s[0] - x0) * e;
        y = y0 + (s[1] - y0) * e;
        mouse.push(bench.world.tick, { type: "move", x, y });
        tick();
      }
    },
    down() {
      mouse.push(bench.world.tick, { type: "down" });
      tick();
    },
    up() {
      mouse.push(bench.world.tick, { type: "up" });
      tick();
    },
    key(what, holdSeconds = 0.05) {
      mouse.push(bench.world.tick, { type: "key", code: codeOf(what), down: true });
      d.run(holdSeconds);
      mouse.push(bench.world.tick, { type: "key", code: codeOf(what), down: false });
      tick();
    },
    wheel(notches, shift = false) {
      mouse.push(bench.world.tick, { type: "wheel", dy: -notches * mouseKeys.numbers.wheelUnitsPerNotch, shift });
      tick();
    },
    grab(id) {
      d.to(id, 0.4);
      d.run(0.25);
      d.down();
      for (let i = 0; i < 240 && bench.world.hands[mouse.active()].holds !== id; i++) tick();
      expect(bench.world.hands[mouse.active()].holds).toBe(id);
      d.run(0.5);
    },
    putAt(px, pz) {
      d.to([px, feltY, pz], 0.7);
      d.run(0.5);
      d.up();
      const side = mouse.active();
      for (let i = 0; i < 240 && bench.world.hands[side].holds !== null; i++) tick();
      expect(bench.world.hands[side].holds).toBe(null);
    },
    settle() {
      d.to([0.25, feltY, 0.45], 0.4);
      d.run(config.game.commitSeconds + 0.6);
    },
  };
  const tick = () => {
    const world = bench.tick();
    for (const move of world.hands.moves) d.moves.push({ tick: world.tick - 1, move });
    for (const name of world.hands.presses) d.presses.push(name);
    const holding = world.hands.left.holds !== null || world.hands.right.holds !== null;
    if (held && !holding) d.letGo = world.tick - 1;
    held = holding;
    const c = clearances(world);
    d.minHands = Math.min(d.minHands, c.hands);
    d.minHead = Math.min(d.minHead, c.head);
    d.maxUnder = Math.max(d.maxUnder, underFelt(world, bench.table));
    d.poses.push(JSON.stringify([world.hands.left.wrist, world.hands.right.wrist, world.hands.left.curl, world.hands.right.curl, world.hands.head]));
    each?.(world);
  };
  return d;
};
const sane = (d: Driver) => {
  expect(d.minHands).toBeGreaterThan(0);
  expect(d.minHead).toBeGreaterThan(0);
  expect(d.maxUnder * 1000).toBeLessThanOrEqual(0.001);
};
const money = (b: Bench) => b.table.setMoney(b.world, 8);
const cards = (b: Bench) => b.table.dealRow(b.world);
const stage = (b: Bench, s: string) => void (b.world.game.view = { stage: s } as unknown as World["game"]["view"]);
const only = (d: Driver) => d.moves.map((m) => m.move);
const fanUp = (d: Driver) => {
  d.grab("fan.You");
  d.key("turn");
  d.run(0.8);
};

describe("the moves of kit/02, by mouse hands", () => {
  it("the keys are one data file, each key on one thing only", () => {
    const codes = mouseKeys.keys.flatMap((k) => k.codes);
    expect(new Set(codes).size).toBe(codes.length);
    expect(mouseKeys.keys.map((k) => k.do)).toEqual(["switch", "knock", "turn", "lift", "lower", "tip", "lean", "watch", "help", "seat", "leave"]);
  });

  it("ante: a press grabs a stack, moving carries it, a release past the line puts it down: push_stacks 1 after the commit wait", () => {
    const d = drive(money);
    d.grab("stack.You.1");
    d.putAt(-0.03, 0.08);
    d.settle();
    sane(d);
    expect(only(d)).toEqual([{ do: "push_stacks", stacks: 1 }]);
    expect(d.moves[0].tick - d.letGo).toBeGreaterThanOrEqual(commitTicks);
    expect(d.moves[0].tick - d.letGo).toBeLessThanOrEqual(commitTicks + 3);
  });

  it("bet, call, raise: stacks carried one after another are counted together; a roll counts as five", () => {
    const d = drive((b) => (money(b), b.table.put(b.world, "roll", -0.3, 0.3, { units: 5 }, "You")));
    d.grab("stack.You.1");
    d.putAt(-0.05, 0.08);
    d.grab("stack.You.2");
    d.putAt(0.03, 0.08);
    d.grab("roll.You.1");
    d.putAt(0, 0.02);
    d.settle();
    sane(d);
    expect(only(d)).toEqual([{ do: "push_stacks", stacks: 7 }]);
  });

  it("a fumble is not a bet: put down past the line and taken back inside game.commitSeconds", () => {
    const d = drive(money);
    d.grab("stack.You.1");
    d.putAt(-0.03, 0.08);
    d.down(); // the pointer is still on it
    // by the hand the mouse is on: his stacks go to the hand nearer them (ruling B1286, 1)
    for (let i = 0; i < 120 && d.world.hands[d.mouse.active()].holds !== "stack.You.1"; i++) d.run(1 / hz);
    expect(d.world.hands[d.mouse.active()].holds).toBe("stack.You.1");
    d.putAt(-0.2, 0.35);
    d.settle();
    sane(d);
    expect(only(d)).toEqual([]);
  });

  it("the wheel lifts what the hand holds, and lowers it", () => {
    const d = drive(money);
    d.grab("stack.You.1");
    // (the height it is carried at, read once the hand's own lift after the take is done. MEASURED Dec 15, 2026: read
    // half a second after the take the low place was 12.0 mm over the felt and still rising to 30.0; the row passed
    // with the generic pinch only because the solid hand stood 23.0 mm up on its fingers in the felt. No bar changed.)
    d.run(0.5);
    const before = d.bench.table.port.shape(d.world, "stack.You.1")!.p[1];
    d.wheel(3);
    d.run(0.6);
    const lifted = d.bench.table.port.shape(d.world, "stack.You.1")!.p[1];
    expect(lifted - before).toBeGreaterThan(0.1);
    d.wheel(-3);
    d.run(0.6);
    expect(d.bench.table.port.shape(d.world, "stack.You.1")!.p[1] - before).toBeLessThan(0.01);
    d.putAt(-0.3, 0.3);
    sane(d);
    expect(only(d)).toEqual([]);
  });

  for (const side of ["left", "right"] as const) {
    for (const withdraw of [false, true]) {
      it(`face-down fan in the ${side} hand: ${withdraw ? "pulling it back keeps all five" : "one fast forward release folds once"}`, () => {
        const d = drive(cards);
        if (d.mouse.active() !== side) d.key("switch");
        d.grab("fan.You");
        const port = d.bench.table.port;
        const before = port.playerCards(d.world).map(c => c.id).sort();
        expect(new Set(before).size).toBe(5);
        d.to([0, feltY, 0.02], 0.22);
        expect(moreOf(d.world)[side].v[2]).toBeLessThan(-0.35);
        if (withdraw) {
          d.to([0, feltY, 0.41], 0.22);
          expect(moreOf(d.world)[side].v[2]).toBeGreaterThan(0.35);
        }
        expect(d.world.hands[side].holds).toBe("fan.You");
        expect(only(d)).toEqual([]);
        const z = port.shape(d.world, "fan.You")!.p[2];
        d.up();
        d.settle();
        sane(d);
        expect(d.world.hands[side].holds).toBe(null);
        const after = port.playerCards(d.world);
        expect(after.map(c => c.id).sort()).toEqual(before);
        expect(only(d)).toEqual(withdraw ? [] : [{ do: "cards_past_line", cards: [0, 1, 2, 3, 4] }]);
        if (withdraw) {
          expect(after.every(c => !c.heldBy && !c.pastLine)).toBe(true);
          d.grab("fan.You");
          expect(port.playerCards(d.world).every(c => c.heldBy === side)).toBe(true);
          expect(only(d)).toEqual([]);
          sane(d);
        } else {
          expect(z - port.shape(d.world, "fan.You")!.p[2]).toBeGreaterThan(0.03);
        }
      });
    }
  }

  it("a release while the hand moves fast throws: the thing goes on past where the hand let go", () => {
    const d = drive(cards);
    d.grab("fan.You");
    d.to([0, feltY, 0.02], 0.22);
    const at = d.bench.table.port.shape(d.world, "fan.You")!.p;
    expect(Math.hypot(...moreOf(d.world).right.v)).toBeGreaterThan(0.35);
    d.up();
    d.settle();
    const landed = d.bench.table.port.shape(d.world, "fan.You")!.p;
    expect(d.world.hands.right.holds).toBe(null);
    expect(at[2] - landed[2]).toBeGreaterThan(0.03);
    sane(d);
    // tossed past the line: a fold, all five
    expect(only(d)).toEqual([{ do: "cards_past_line", cards: [0, 1, 2, 3, 4] }]);
  });

  it("check: the knock key strikes the felt where the mouse points, and commits on the strike", () => {
    const d = drive(money);
    d.to([0.1, feltY, 0.3], 0.4);
    d.key("knock");
    d.run(1);
    sane(d);
    expect(only(d)).toEqual([{ do: "knock" }]);
  });

  it("Tab and Space are the page's while a page control has the focus, and before the player is seated: no switch, no knock", () => {
    const d = drive(money);
    d.to([0.1, feltY, 0.3], 0.4);
    const first = d.mouse.active();
    const press = (code: string, focused: boolean) => {
      d.mouse.push(d.world.tick, { type: "key", code, down: true, focused });
      d.run(0.05);
      d.mouse.push(d.world.tick, { type: "key", code, down: false, focused });
      d.run(1);
    };
    // a focused button: Tab moves the focus, Space presses the button; the hands take neither
    press("Tab", true);
    press("Space", true);
    expect(d.mouse.active()).toBe(first);
    expect(d.moves).toEqual([]);
    expect(moreOf(d.world).knocks).toEqual([]);
    expect(mouseTakesKey(d.world, "Tab", true)).toBe(false);
    expect(mouseTakesKey(d.world, "Space", true)).toBe(false);
    // before "Sit down" and after the night the keys are the page's too
    for (const screen of ["page", "over"] as const) {
      d.world.ui.screen = screen;
      press("Tab", false);
      press("Space", false);
      expect(d.mouse.active()).toBe(first);
      expect(d.moves).toEqual([]);
      expect(mouseTakesKey(d.world, "Space", false)).toBe(false);
    }
    // seated, nothing focused: they are the hands' keys (and only the keys of mouse-keys.json are)
    d.world.ui.screen = "seated";
    expect(mouseTakesKey(d.world, "Tab", false)).toBe(true);
    expect(mouseTakesKey(d.world, "Enter", false)).toBe(false);
    press("Tab", false);
    expect(d.mouse.active()).not.toBe(first);
    press("Space", false);
    d.run(1.5);
    sane(d);
    expect(only(d)).toEqual([{ do: "knock" }]);
  });

  it("look: the row of five comes up as one fan, turned to face the player, and that is no move", () => {
    const d = drive(cards);
    fanUp(d);
    d.run(config.game.commitSeconds + 0.5);
    sane(d);
    expect(d.world.hands.right.holds).toBe("fan.You");
    const all = d.bench.table.port.playerCards(d.world);
    expect(all.every((c) => c.inFan && c.heldBy === "right")).toBe(true);
    // the faces are to the player's eyes
    expect(all[0].faceNormal[2]).toBeGreaterThan(0.5);
    expect(only(d)).toEqual([]);
  });

  it("fold: the fan carried past the line and put down face down is cards_past_line with all five", () => {
    const d = drive(cards);
    d.grab("fan.You");
    d.putAt(0, 0.06);
    d.settle();
    sane(d);
    expect(only(d)).toEqual([{ do: "cards_past_line", cards: [0, 1, 2, 3, 4] }]);
  });

  it("draw: the switch key leaves the fan in one hand; the other pinches single cards out and slides them past the line", () => {
    const d = drive(cards);
    fanUp(d);
    d.key("switch");
    d.up();
    expect(d.mouse.active()).toBe("left");
    expect(d.world.hands.right.holds).toBe("fan.You");
    d.grab("card.You.2");
    d.putAt(-0.05, 0.08);
    d.grab("card.You.4");
    d.putAt(0.04, 0.08);
    d.to([-0.25, feltY, 0.45], 0.4);
    d.run(config.game.commitSeconds + 0.6);
    sane(d);
    expect(only(d)).toEqual([{ do: "cards_past_line", cards: [1, 3] }]);
    expect(d.world.hands.right.holds).toBe("fan.You");
    // back to the hand with the fan: a press takes it up again, a release lays it down
    d.key("switch");
    d.down();
    d.putAt(0.1, 0.4);
    expect(d.world.hands.right.holds).toBe(null);
  });

  it.each(["right", "left"] as const)("B10247: inspecting a second card with the fan in the %s hand is not a discard", (fan) => {
    const free = fan === "right" ? "left" : "right";
    const d = drive(cards);
    if (d.mouse.active() !== fan) d.key("switch");
    fanUp(d);
    d.key("switch");
    d.up();
    d.grab("card.You.2");
    d.putAt(-0.05, 0.08);
    const id = "card.You.4";
    d.grab(id);
    // Small pointer noise over the picked edge is not a drag.
    const { x, y } = (d.mouse.save!() as { s: { x: number; y: number } }).s;
    d.mouse.push(d.world.tick, { type: "move", x: x + 0.002, y: y - 0.003 });
    d.run(1);
    const { port } = d.bench.table;
    const card = port.playerCards(d.world).find(k => k.id === id)!;
    const p = port.shape(d.world, id)!.p;
    expect(card.heldBy).toBe(free);
    expect(dot(card.faceNormal, norm(sub(d.world.hands.head.p, p)))).toBeGreaterThan(0.9);
    expect(d.mouse.screenOf(p)!.every(x => Math.abs(x) < 0.9)).toBe(true);
    expect(p[0] * (free === "left" ? -1 : 1)).toBeGreaterThan(0.05);
    for (const eye of Object.values(port.layout(d.world).menEyes))
      expect(dot(card.faceNormal, norm(sub(eye, p)))).toBeLessThan(0.2);
    d.up();
    // Clear toward the picking hand. Parking on the fan side still means choosing.
    d.to([free === "left" ? -0.25 : 0.25, feltY, 0.45], 0.4);
    d.run(config.game.commitSeconds + 0.6);
    expect(d.world.hands[free].holds).toBeNull();
    expect(d.world.hands[fan].holds).toBe("fan.You");
    expect(only(d)).toEqual([{ do: "cards_past_line", cards: [1] }]);
    sane(d);
  });

  it.each(["up", "cancel"] as const)("B10247: %s before contact abandons the look, not the fan", type => {
    const d = drive(cards);
    fanUp(d);
    d.key("switch");
    d.up();
    d.to("card.You.3");
    d.down();
    d.mouse.push(d.world.tick, { type });
    d.run(1);
    expect(d.world.hands.left.holds).toBeNull();
    expect(d.world.hands.right.holds).toBe("fan.You");
    expect(d.bench.table.port.playerCards(d.world).filter(k => k.inFan)).toHaveLength(5);
    expect(only(d)).toEqual([]);
    sane(d);
  });

  it("draw, keeping all five: the knock key knocks with the free hand while the other holds the fan", () => {
    const d = drive(cards);
    fanUp(d);
    d.key("knock");
    d.run(1.2);
    sane(d);
    expect(d.world.hands.right.holds).toBe("fan.You");
    expect(only(d)).toEqual([{ do: "knock" }]);
  });

  it("show down: the fan turned to face the men is show; in a betting round only show_cards_to", () => {
    for (const s of ["showdown", "bet1"]) {
      const d = drive((b) => (cards(b), stage(b, s)));
      d.grab("fan.You");
      d.key("turn");
      d.key("turn");
      d.run(config.game.commitSeconds + 1);
      sane(d);
      expect(d.moves.filter((m) => m.move.do === "show")).toHaveLength(s === "showdown" ? 1 : 0);
      expect(d.moves.some((m) => m.move.do === "show_cards_to")).toBe(true);
    }
  });

  it("show down: the fan turned face up (Shift and wheel) and laid on the felt is show", () => {
    const d = drive((b) => (cards(b), stage(b, "showdown")));
    d.grab("fan.You");
    d.wheel(-1, true);
    d.run(0.6);
    d.putAt(0, 0.3);
    d.settle();
    sane(d);
    expect(d.moves.filter((m) => m.move.do === "show")).toHaveLength(1);
    expect(d.moves.some((m) => m.move.do === "cards_past_line")).toBe(false);
  });

  it("the keys carried past the line are stake_keys", () => {
    const d = drive((b) => b.table.put(b.world, "keys", 0.2, 0.42, {}, "You"));
    d.grab("keys.You.1");
    d.putAt(0, 0.07);
    d.settle();
    sane(d);
    expect(only(d)).toEqual([{ do: "stake_keys" }]);
  });

  it("takes too long: a mouse that only moves makes no move; dragging on empty space looks around from the seat", () => {
    const d = drive(money);
    const head0 = JSON.stringify(d.world.hands.head.q);
    d.to([0.2, feltY, 0.1], 0.5);
    d.down();
    d.to([-0.3, feltY, 0.3], 0.6);
    const turned = JSON.stringify(d.world.hands.head.q);
    expect(turned).not.toBe(head0);
    expect(dist(d.world.hands.head.p, [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3])).toBeLessThan(1e-9);
    d.up();
    d.run(4);
    sane(d);
    expect(only(d)).toEqual([]);
    expect(d.world.hands.left.holds ?? d.world.hands.right.holds).toBe(null);
  });

  it("a latched fan ignores F and both Shift-wheel directions until the mouse takes it back", () => {
    const d = drive(cards);
    fanUp(d);
    d.key("switch");
    d.up();
    const turn = () => (d.mouse.save() as { s: { right: { turn: number } } }).s.right.turn;
    const original = turn();
    for (const side of ["left", "right"]) {
      expect(d.mouse.active()).toBe(side);
      d.key("watch");
      d.key("turn");
      expect(turn()).toBe(original);
      d.wheel(-1, true);
      expect(turn()).toBe(original);
      d.wheel(1, true);
      expect(turn()).toBe(original);
      if (side === "left") d.key("switch");
    }
    d.down();
    d.key("turn");
    expect(turn()).toBe(original + 1);
    d.up();
    d.run(2);
    expect(moreOf(d.world).watch.up).toBe(false);
  });

  it("W during put-down waits for both hands; W again cancels, H can follow, L cannot", () => {
    const release = () => {
      const d = drive(cards, 5, w => {
        if (w.hands.presses.includes("watch.help")) w.ui.helpOpen = true;
      });
      fanUp(d);
      d.up();
      expect(d.world.hands.right.holds).toBe("fan.You");
      return d;
    };
    const idle = release();
    const free = (d: Driver) => (d.mouse.save() as { s: { right: { mode: string } } }).s.right.mode === "free";
    for (let i = 0; i < hz && !free(idle); i++) idle.run(1 / hz);
    expect(free(idle)).toBe(true);
    const returned = idle.poses.length;
    idle.run(3);
    for (const action of ["watch", "leave", "seat", "help"] as const) {
      const d = release();
      d.key("watch");
      d.mouse.load(d.mouse.save());
      if (action === "watch") d.key("help");
      d.key(action, action === "leave" || action === "seat" ? 2.5 : 0.05);
      d.run((idle.world.tick - d.world.tick) / hz);
      sane(d);
      expect(d.letGo).toBe(idle.letGo);
      expect(d.poses.slice(0, returned)).toEqual(idle.poses.slice(0, returned));
      if (action === "watch") expect(d.poses).toEqual(idle.poses);
      expect(moreOf(d.world).watch.up).toBe(action !== "watch");
      expect(d.presses).toEqual(action === "help" ? ["watch.help"] : []);
      expect(only(d)).toEqual([]);
    }
    for (const action of ["down", "cancel", "occupied", "cancel-rising"] as const) {
      const d = release();
      d.key("watch");
      d.key("help");
      if (action === "occupied") {
        // Present a newly occupied wrist for one source tick without changing the bench.
        const { hands } = d.world;
        d.mouse.at(d.world.tick, { ...d.world, hands: { ...hands, left: { ...hands.left, holds: "card.You.2" } } });
      } else if (action === "down") {
        d.down();
        d.up();
      } else {
        if (action === "cancel-rising") d.run((returned - d.poses.length + 2) / hz);
        d.mouse.push(d.world.tick, { type: "cancel" });
      }
      d.run(3);
      expect(moreOf(d.world).watch.up).toBe(action === "cancel-rising");
      expect(d.presses).toEqual([]);
      expect(only(d)).toEqual([]);
    }
  });

  it("the watch: W raises it, H presses it (the help), R and L held for a second are the two items", () => {
    let up = 0;
    const d = drive(money, 5, (w) => {
      if (moreOf(w).watch.up) up++;
      if (w.hands.presses.includes("watch.help")) w.ui.helpOpen = !w.ui.helpOpen;
    });
    d.key("watch");
    d.run(1);
    d.key("help");
    d.run(1.5);
    expect(d.world.ui.helpOpen).toBe(true);
    d.key("seat", 0.5); // too short
    d.run(1.5);
    d.key("seat", 2.2);
    d.run(1.5);
    d.key("leave", 2.2);
    d.run(1.5);
    d.key("watch");
    d.run(1);
    sane(d);
    expect(up).toBeGreaterThan(60);
    expect(moreOf(d.world).watch.up).toBe(false);
    expect(d.presses).toEqual(["watch.help", "watch.seat", "watch.leave"]);
    expect(only(d)).toEqual([{ do: "leave" }]);
  });

  it("the same events at the same ticks give the same poses at every tick", () => {
    const once = () => {
      const d = drive(cards);
      fanUp(d);
      d.key("switch");
      d.up();
      d.grab("card.You.2");
      d.putAt(-0.05, 0.08);
      d.settle();
      return d.poses;
    };
    const a = once();
    const b = once();
    expect(a.length).toBeGreaterThan(300);
    expect(b).toEqual(a);
  });
});
