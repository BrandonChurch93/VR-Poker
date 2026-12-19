// A PRESS OF THE MOUSE HAND DOES NOT LEAVE ITS ARM (the lead's ruling B1275, Dec 5, 2026).
// MEASURED before it (pipeline/look/bench/hands_pass30/farpress/): a press on Sal's glass sent the right wrist
// 1.2327 m from its shoulder, where the arm as drawn is 0.56 m (SLEEVE.upperArmM + SLEEVE.forearmM): a short
// sleeve across mid-table with no arm behind it, and the glass pushed 87 mm.
// The bar here, in the world's numbers, on the real engine and the real table, for the right hand and the left:
//   1. a press held on each of the three men's glasses: at no tick is the wrist past the arm's length; the hand
//      takes nothing; the glass lies where it lay (0 mm);
//   2. the same for every thing the mouse can take that is not one the game means for the player and whose grasp
//      lies past the arm's length;
//   3. the things the game means for the player (his money, his cards, the keys, the house's card, the ranking
//      card, his own glass by the hand of its side) reach as they did until the lead has ruled (B1275, 3): each is still taken, and the
//      list of them is held here by name, so it cannot grow unseen.
// With the page's flag off (?handsHover=0, HOVER.onArm false) the hands go where they went: one case holds that.
// 2, 3 and the keys' case say how a press reaches with the bound's flag off (BOUND.on false, as the page runs): they
// set it so, and hold when the run asks the bound on (VRPOKER_HANDS_BOUND=1). With the bound on the rule is another
// (rulings B1286 and B1319: a press reaches what lies within 0.71 m of the leaned shoulder, and his cards), and its
// bars are in tests/hands.mouse-reach.test.ts.
import { afterEach, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandSide, Vec3, World } from "../src/core/world";
import { HAND_SIDES } from "../src/core/world";
import { dist } from "../src/hands/math";
import { graspPose } from "../src/hands/poses";
import type { ThingShape } from "../src/hands/port";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import {
  BOUND,
  HOVER,
  mouseHands,
  mouseKeys,
  playersOwn,
  pressReachesAsNow,
} from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { carriedGlassOf } from "../src/scenes/table/glasshold";

const LONG = 120_000;
const hz = config.clock.tickHz;
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const MEN_GLASSES = ["glass.Sal", "glass.Vince", "glass.Donnie"];
const switchCode = mouseKeys.keys.find((k) => k.do === "switch")!.codes[0];

const bench = (side: HandSide) => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  // the first ante is asked of the player: the table is laid, every man has his money and his glass
  for (let i = 0; i < hz * 120 && !(world.game.pending?.actor === "You"); i++)
    engine.step(1);
  expect(world.game.pending).toEqual({ actor: "You", what: "ante" });
  if (mouse.active() !== side) {
    mouse.push(world.tick, { type: "key", code: switchCode, down: true });
    engine.step(3);
    mouse.push(world.tick, { type: "key", code: switchCode, down: false });
    engine.step(18);
  }
  expect(mouse.active()).toBe(side);
  const S = shoulderOf(side, config);
  let x = 0;
  let y = -0.2;
  const to = (point: Vec3, seconds: number): boolean => {
    const s = mouse.screenOf(point);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const steps = Math.max(1, Math.round(seconds * hz));
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      x = x0 + (s[0] - x0) * u;
      y = y0 + (s[1] - y0) * u;
      mouse.push(world.tick, { type: "move", x, y });
      engine.step(1);
    }
    return true;
  };
  const fromShoulder = () => dist(world.hands[side].wrist.p, S);
  /** The pointer to the thing, and again to where it then lies; false when it is not in the frame from the seat. */
  const aim = (id: string): boolean => {
    // an idle hand that follows the pointer may nudge a thing near the seat on its way in (MEASURED: the player's
    // own glass, with the flag on or off), so the pointer is put on the thing three times
    let aimed = true;
    for (const seconds of [0.3, 0.15, 0.1]) {
      aimed = to(tablePort.shape(world, id)!.p, seconds) && aimed;
      engine.step(12);
    }
    return aimed;
  };
  /** The pointer to the thing, the button held `ticks` ticks on it, let go, the hand left to come away. */
  const press = (id: string, ticks = 150) => {
    // A man's own sip moves the visible target, not its place on the felt.
    // Measure that place throughout, including when he lifts it during a
    // press. The old unbounded-hand control deliberately can push a glass.
    const guardGlass = HOVER.onArm && MEN_GLASSES.includes(id);
    const glass = () => world.things.list.find((t) => t.id === id)!;
    const rest = guardGlass ? [...glass().p] as Vec3 : null;
    // the pointer comes to the thing, and again to where it then lies: an idle hand that follows the pointer may
    // nudge a thing near the seat on its way in (MEASURED: the player's own glass, with the flag on or off)
    const aimed = aim(id);
    const lay = rest ?? [...tablePort.shape(world, id)!.p] as Vec3;
    const graspM = dist(
      graspPose(side, config, tablePort.shape(world, id)!).p,
      S,
    );
    let farthestM = fromShoulder();
    let took = false;
    let heldAny: string | null = null;
    let pushedM = rest ? dist(glass().p, rest) : 0;
    const step = () => {
      engine.step(1);
      farthestM = Math.max(farthestM, fromShoulder());
      if (rest) pushedM = Math.max(pushedM, dist(glass().p, rest));
      // the keys may go to the other hand
      if (world.hands.left.holds === id || world.hands.right.holds === id)
        took = true;
      heldAny ??= world.hands.left.holds ?? world.hands.right.holds;
    };
    mouse.push(world.tick, { type: "down" });
    for (let i = 0; i < ticks; i++) step();
    mouse.push(world.tick, { type: "up" });
    for (
      let i = 0;
      i < 400 &&
      (i < 30 ||
        world.hands.left.holds !== null ||
        world.hands.right.holds !== null);
      i++
    ) {
      step();
    }
    for (let i = 0; i < 40; i++) step();
    if (rest) {
      const carried = () => carriedGlassOf(world, glass(), world.tick);
      // Only a verified carry may extend the observation. Do not wait out
      // a shove, or accept an object that stays in the air indefinitely.
      for (let i = 0; i < hz * 20 && carried(); i++) step();
      expect(carried(), `${side} ${id}: put back after the sip`).toBeNull();
    }
    const after = tablePort.shape(world, id);
    return {
      id,
      aimed,
      graspM,
      farthestM,
      took,
      heldAny,
      movedMm: after ? Math.max(pushedM, dist(after.p, lay)) * 1000 : Number.NaN,
      holdsAfter: world.hands.left.holds ?? world.hands.right.holds,
    };
  };
  /**
   * A thing a man has lifted is waited for (the men's sips, D and E): MEASURED on E, seed 2, the right hand's turn
   * came to Vince's glass at tick 5158 with the glass at his mouth, (-0.592, 1.233, 0.011), over the top of the
   * seat's picture; it was passed over as not in the frame and 20 things were pressed where the bar is over 20.
   * The player waits until it stands where it stood, 20 s at the most, as a player would; then the press is the same.
   */
  const stands = (id: string, lay: Readonly<Vec3>) => {
    const up = () => (tablePort.shape(world, id)?.p[1] ?? lay[1]) - lay[1] > 0.005;
    if (!up()) return;
    for (let i = 0; i < hz * 20 && up(); i++) engine.step(1);
    engine.step(12);
  };
  return { engine, world, mouse, press, aim, stands, S };
};

/** One of each kind of thing at each place: the 52 cards of the deck lie on one spot, a pile's stacks on two. */
const onePerPlace = (shapes: ThingShape[]): ThingShape[] => {
  const seen = new Set<string>();
  return shapes.filter((s) => {
    const key = `${s.kind}|${Math.round(s.p[0] / 0.03)}|${Math.round(s.p[2] / 0.03)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// Project the old deck target explicitly. It must still block a mouse press even
// though the deck is deliberately absent from the list of things one may take.
const deckCards = (world: World) =>
  world.things.list.filter((t) => t.kind === "card" && t.data.spot === "deck");
const dealersDeck = (world: World): ThingShape | null => {
  const first = deckCards(world)[0];
  return first ? tablePort.shape(world, first.id) : null;
};
const deckLies = (world: World): string[] =>
  deckCards(world).map((t) => `${t.id} ${t.where} ${t.p.map((v) => v.toFixed(4)).join(",")}`);
const moneyOf = (world: World) => ({
  his: world.game.view?.seats.You.dollars ?? null,
  all: world.game.view?.totalDollars ?? null,
  things: world.things.list
    .filter((t) => t.id.startsWith("stack.You.") || t.id.startsWith("roll.You."))
    .map((t) => `${t.id} ${t.where} ${String(t.heldBy)}`)
    .sort(),
});

describe("a press of the mouse hand stays on its arm (ruling B1275)", () => {
  const was = HOVER.onArm;
  const wasBound = BOUND.on;
  afterEach(() => {
    HOVER.onArm = was;
    BOUND.on = wasBound;
  });

  it(
    "a press held on each man's glass: the wrist never past the arm's length, nothing taken, the glass where it lay",
    () => {
      HOVER.onArm = true;
      for (const side of HAND_SIDES) {
        const b = bench(side);
        for (const id of MEN_GLASSES) {
          const r = b.press(id, 400);
          expect(
            r.graspM,
            `${side} ${id}: its grasp lies past the arm`,
          ).toBeGreaterThan(ARM_M);
          expect(
            r.farthestM,
            `${side} hand pressed on ${id}: the wrist's farthest from its shoulder, metres`,
          ).toBeLessThanOrEqual(ARM_M + 1e-6);
          expect(r.took, `${side} ${id} taken`).toBe(false);
          expect(r.movedMm, `${side} ${id} moved, mm`).toBe(0);
        }
      }
    },
    LONG,
  );

  it(
    "every thing the mouse can take: one past the arm's length that the game does not mean for the player is not reached for and does not move",
    () => {
      HOVER.onArm = true;
      BOUND.on = false;
      for (const side of HAND_SIDES) {
        const b = bench(side);
        const all = tablePort.all(b.world);
        const asNow = all
          .filter((s) => pressReachesAsNow(tablePort, b.world, s, side))
          .map((s) => (s.id.startsWith("stack.You.") ? "stack.You.*" : s.id));
        // the list by name: the player's money, the keys, the two cards that are his to read, and his own glass by
        // the hand of its side (his five cards are not dealt at the first ante; tests/hands.playthrough.test.ts takes them)
        expect([...new Set(asNow)].sort()).toEqual([
          ...(side === "right" ? ["glass.You"] : []),
          "house_card",
          "keys",
          "ranking_card",
          "roll.You.0",
          "stack.You.*",
        ]);
        // the deck's place is pressed whether or not the port lists it (B12196): one place, as before
        const deck = dealersDeck(b.world);
        expect(deck, `${side}: the deck lies on the felt`).not.toBeNull();
        expect(deckCards(b.world).length, `${side}: cards in the deck`).toBe(52);
        let pressed = 0;
        let deckPressed = 0;
        for (const shape of onePerPlace([...all, deck!])) {
          if (pressReachesAsNow(tablePort, b.world, shape, side)) continue;
          // his own glass goes to the hand nearer it (ruling B1286, 1): tests/hands.mouse-reach.test.ts holds that
          if (playersOwn(tablePort, b.world, shape)) continue;
          if (dist(graspPose(side, config, shape).p, b.S) <= ARM_M) continue;
          b.stands(shape.id, shape.p);
          const atDeck = shape.kind === "card" && shape.id === deck!.id;
          const deckBefore = atDeck && deckLies(b.world);
          const moneyBefore = atDeck && moneyOf(b.world);
          const r = b.press(shape.id);
          if (!r.aimed) continue; // not in the frame from the seat: the pointer cannot be put on it
          pressed++;
          if (atDeck) {
            deckPressed++;
            const at = `${side} hand, the deck's place (${shape.id})`;
            expect(r.heldAny, `${at}: a thing in either hand on a tick of the press`).toBeNull();
            expect(deckLies(b.world), `${at}: the 52 cards as they lay`).toEqual(deckBefore);
            expect(moneyOf(b.world), `${at}: the money as it was`).toEqual(moneyBefore);
            if (process.env.PRESS_ROWS)
              console.log(`${at}: listed by the port ${all.some((s) => s.id === shape.id)}; held on any tick ${String(r.heldAny)}; deck and money unchanged`);
          }
          const say = `${side} hand, ${shape.id} (grasp ${r.graspM.toFixed(3)} m)`;
          if (process.env.PRESS_ROWS)
            console.log(
              `${say} farthest ${r.farthestM.toFixed(3)} took ${r.took} moved ${r.movedMm.toFixed(1)}`,
            );
          expect(
            r.farthestM,
            `${say}: the wrist's farthest from its shoulder, metres`,
          ).toBeLessThanOrEqual(ARM_M + 1e-6);
          expect(r.took, `${say}: taken`).toBe(false);
          expect(r.holdsAfter, `${say}: the hand is empty after`).toBeNull();
          expect(r.movedMm, `${say}: moved, mm`).toBe(0);
        }
        expect(deckPressed, `${side}: presses at the deck's place`).toBe(1);
        expect(
          pressed,
          `${side}: things past the arm that were pressed`,
        ).toBeGreaterThan(20);
      }
    },
    LONG,
  );

  it(
    "the things the game means for the player reach as they did: each is taken, on a table nothing else has touched",
    () => {
      HOVER.onArm = true;
      BOUND.on = false;
      for (const side of HAND_SIDES) {
        const first = bench(side);
        const places = onePerPlace(
          tablePort
            .all(first.world)
            .filter((s) => pressReachesAsNow(tablePort, first.world, s, side)),
        );
        // LIGHTENED (the lead's B1347, 6: this case ran 130,045 ms against its 120 s on another machine, and each
        // thing costs a walk of 3,424 ticks to the first ante on a table of its own). His stacks lie at three
        // places; one of them is walked here, the one whose grasp is farthest from this hand's shoulder. The other
        // two places are no longer walked by this case (tests/hands.mouse.test.ts and tests/hands.mouse-reach.test.ts
        // take his stacks by the mouse). The table the list is read from is the first thing's own table.
        const graspOf = (s: ThingShape) =>
          dist(graspPose(side, config, s).p, first.S);
        // Of his stacks, those a press can take: none of his over it (a press on a stack that lies under another
        // takes the top stack of that pile: the lead's B4132, tests/hands.mouse-pile.test.ts). Before B4132 this
        // was the farthest of all his stacks, the lowest of a pile.
        // (`places` holds one stack a place, the first, which is the lowest of a pile: the tops are read from the
        // whole list.)
        const stacksHere = tablePort
          .all(first.world)
          .filter((s) => s.kind === "stack" && pressReachesAsNow(tablePort, first.world, s, side));
        const farStack = stacksHere
          .filter((s) => !stacksHere.some((o) => o !== s && Math.hypot(o.p[0] - s.p[0], o.p[2] - s.p[2]) < 0.03 && o.p[1] > s.p[1] + 1e-6))
          .sort((a, b) => graspOf(b) - graspOf(a))[0]!;
        const firstStack = places.find((s) => s.kind === "stack");
        const own = places
          .filter((s) => s.kind !== "stack" || s === firstStack)
          .map((s) => (s.kind === "stack" ? farStack.id : s.id));
        expect(own.length).toBeGreaterThanOrEqual(5);
        expect(own.some((id) => id.startsWith("stack.You."))).toBe(true);
        for (const [i, id] of own.entries()) {
          const r = (i === 0 ? first : bench(side)).press(id);
          const say = `${side} hand, ${id} (grasp ${r.graspM.toFixed(3)} m)`;
          if (process.env.PRESS_ROWS)
            console.log(
              `${say} farthest ${r.farthestM.toFixed(3)} took ${r.took} moved ${r.movedMm.toFixed(1)}`,
            );
          expect(r.aimed, `${say}: in the frame`).toBe(true);
          // the roll at the player's left, pressed with the mouse on the right hand, was pushed about 205 mm and not
          // taken; by ruling B1286 (1) the nearer hand takes it now, so every one of them is taken
          expect(r.took, `${say}: taken`).toBe(true);
          expect(r.holdsAfter, `${say}: the hand is empty after`).toBeNull();
        }
      }
    },
    LONG,
  );

  it(
    "the keys go to the hand nearer them when it is free, and to the hand the mouse is on when it is not (ruling B1275, 5)",
    () => {
      HOVER.onArm = true;
      BOUND.on = false;
      // the mouse on the right hand, the left free: the left is the nearer, becomes the mouse's hand and takes them
      const free = bench("right");
      const keysOf = (w: typeof free.world) =>
        tablePort.all(w).find((s) => s.kind === "keys")!;
      const from = (side: HandSide, w: typeof free.world) =>
        dist(graspPose(side, config, keysOf(w)).p, shoulderOf(side, config));
      expect(from("left", free.world)).toBeLessThan(from("right", free.world));
      const keysId = keysOf(free.world).id;
      free.aim(keysId);
      free.mouse.push(free.world.tick, { type: "down" });
      for (let i = 0; i < 300 && free.world.hands.left.holds !== keysId; i++)
        free.engine.step(1);
      expect(free.mouse.active()).toBe("left");
      expect(free.world.hands.left.holds).toBe(keysId);
      expect(free.world.hands.right.holds).toBeNull();

      // the left hand holding one of the player's stacks, the mouse back on the right: the right takes them as before
      const busy = bench("left");
      // the top stack of his piles (B4132: a press on a lower stack takes the top one; before it the first of his stacks)
      const stack = [...tablePort.playerMoney(busy.world)].filter((m) => m.id.startsWith("stack.")).sort((a, b) => b.p[1] - a.p[1])[0]!.id;
      busy.aim(stack);
      busy.mouse.push(busy.world.tick, { type: "down" });
      for (let i = 0; i < 300 && busy.world.hands.left.holds !== stack; i++)
        busy.engine.step(1);
      expect(busy.world.hands.left.holds).toBe(stack);
      busy.mouse.push(busy.world.tick, {
        type: "key",
        code: switchCode,
        down: true,
      });
      busy.engine.step(3);
      busy.mouse.push(busy.world.tick, {
        type: "key",
        code: switchCode,
        down: false,
      });
      busy.mouse.push(busy.world.tick, { type: "up" });
      busy.engine.step(30);
      expect(busy.mouse.active()).toBe("right");
      expect(busy.world.hands.left.holds).toBe(stack);
      busy.aim(keysOf(busy.world).id);
      busy.mouse.push(busy.world.tick, { type: "down" });
      for (let i = 0; i < 300 && busy.world.hands.right.holds !== keysId; i++)
        busy.engine.step(1);
      expect(busy.mouse.active()).toBe("right");
      expect(busy.world.hands.right.holds).toBe(keysId);
      expect(busy.world.hands.left.holds).toBe(stack);
    },
    LONG,
  );

  it(
    "the way back (?handsHover=0): with the flag off a press on a man's glass sends the hand to it as it did",
    () => {
      HOVER.onArm = false;
      const b = bench("right");
      const r = b.press("glass.Sal", 60);
      expect(r.farthestM).toBeGreaterThan(1.2);
    },
    LONG,
  );
});
