// THE HOUSE CARD'S OWN GRIP (the lead's B1347, 4): "Thumb on the near face, fingers on the far face. Bar: 0 points of
// the hand's skin between the card's two faces at the hold and through the carry, on both tiers."
// The hold is the level one the ranking card shares (the lead's B8045; FLAT_GRIPS in src/hands/grips.ts): the card
// lies level under the hand, the four fingers and the palm on its upper face, the thumb under it.
// The clay of both tiers is read off the disk and posed by the unit's own poser (pipeline/look/bench/hands_tools/
// card_fit.ts): no browser, no picture. Case 1 reads the grip as src/hands/grips.ts gives it. Case 2 plays the real
// table by the mouse: each hand takes the house card, carries it out over the felt, back, and lays it down; at every
// tick the hand holds it with the grip blended in, the hand's own curls and the card's own place in the hand are
// read on both tiers.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { FiveFingers, HandSide, Pose, Vec3 } from "../src/core/world";
import { HAND_SIDES } from "../src/core/world";
import { gripFor } from "../src/hands/grips";
import { dist, rot } from "../src/hands/math";
import { mouseHands, mouseKeys } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table/index";
import {
  readCard,
  shapeOfKind,
} from "../pipeline/look/bench/hands_tools/card_fit";
import {
  loadClay,
  type Clay,
  type Group,
} from "../pipeline/look/bench/hands_tools/hold_fit";

const hz = config.clock.tickHz;
const TIERS = ["rough", "film"] as const;
const HALF_M = kindOf("house_card").size[1] / 2;
const FINGERS: Group[] = ["index", "middle", "ring", "little"];

const clays = new Map<string, Clay>();
const clayOf = async (side: HandSide, tier: (typeof TIERS)[number]) => {
  const key = `${side} ${tier}`;
  if (!clays.has(key)) clays.set(key, await loadClay(side, tier));
  return clays.get(key)!;
};

describe("the house card in the hand", () => {
  it("the grip: the thumb under the card, the four fingers and the palm on it, no point of the skin between the card's two faces, on both tiers and both hands", async () => {
    for (const side of HAND_SIDES) {
      const grip = gripFor(side, shapeOfKind("house_card"));
      for (const tier of TIERS) {
        const r = readCard(
          await clayOf(side, tier),
          "house_card",
          grip.thingInHand,
          grip.curl,
          grip.pinch,
          grip.around ?? 0,
        );
        // (how far the skin is off the face it is at: the thumb under the card, the others over it)
        const off = (g: Group) =>
          g === "thumb pad" ? -HALF_M - r.hi[g] : r.lo[g] - HALF_M;
        console.log(
          `house card's grip, MEASURED (${side}, ${tier}): points between the faces ${r.betweenAll}; through ${r.through.join(", ") || "none"}; skin off the card, mm: ${(["thumb pad", ...FINGERS, "palm"] as Group[]).map((g) => `${g} ${(off(g) * 1000).toFixed(2)}`).join(", ")}`,
        );
        expect(r.betweenAll, `${side} ${tier}`).toBe(0);
        expect(r.through, `${side} ${tier}`).toEqual([]);
        // the thumb's pad is under the card (MEASURED 3.93 to 4.94 mm under its lower face, the clay's skin
        // inside the round fingers the hold is reckoned by); the thumb's root is not over the card at all
        expect(r.over["thumb pad"]).toBeGreaterThan(0);
        expect(off("thumb pad")).toBeGreaterThan(0);
        expect(off("thumb pad")).toBeLessThan(0.005);
        expect(r.over["thumb root"]).toBe(0);
        // each finger is over the card and at its upper face
        for (const g of FINGERS) {
          expect(r.over[g], `${side} ${tier} ${g}`).toBeGreaterThan(100);
          expect(off(g), `${side} ${tier} ${g}`).toBeGreaterThan(0);
          expect(off(g), `${side} ${tier} ${g}`).toBeLessThan(0.0015);
        }
        // the palm is over the card
        expect(off("palm")).toBeGreaterThan(0);
      }
    }
  });

  it("at the hold and through a carry on the real table, either hand: no point of the skin between the card's two faces at any tick the grip is blended in, on both tiers", async () => {
    const switchCode = mouseKeys.keys.find((k) => k.do === "switch")!.codes[0];
    for (const side of HAND_SIDES) {
      const { systems } = makeSystems({ playerByHands: true });
      const engine = createEngine({ seed: 2, systems });
      const world = engine.world;
      const mouse = mouseHands(config, tablePort);
      engine.setSource(mouse);
      for (
        let i = 0;
        i < hz * 120 && !(world.game.pending?.actor === "You");
        i++
      )
        engine.step(1);
      expect(world.game.pending).toEqual({ actor: "You", what: "ante" });
      if (mouse.active() !== side) {
        mouse.push(world.tick, { type: "key", code: switchCode, down: true });
        engine.step(3);
        mouse.push(world.tick, { type: "key", code: switchCode, down: false });
        engine.step(18);
      }
      const id = tablePort.all(world).find((s) => s.kind === "house_card")!.id;
      const lay = [...tablePort.shape(world, id)!.p] as Vec3;
      // every state of the hand with the card in the blended grip, once each
      const states = new Map<
        string,
        { held: Pose; curl: FiveFingers; pinch: number; around: number }
      >();
      const by = new Set<HandSide>();
      let heldTicks = 0;
      let blendTicks = 0;
      let carriedM = 0;
      const step = (n = 1) => {
        for (let i = 0; i < n; i++) {
          engine.step(1);
          for (const x of HAND_SIDES) {
            const h = world.hands[x];
            const m = world.hands.more[x];
            if (h.holds !== id || !m.thingInHand) continue;
            by.add(x);
            carriedM = Math.max(
              carriedM,
              dist(tablePort.shape(world, id)!.p, lay),
            );
            if (h.gripBlend < 1) {
              blendTicks++;
              continue;
            }
            heldTicks++;
            const state = {
              held: m.thingInHand,
              curl: h.curl,
              pinch: h.pinch,
              around: m.around ?? 0,
            };
            states.set(`${x} ${JSON.stringify(state)}`, state);
          }
        }
      };
      let x = 0;
      let y = -0.2;
      const to = (point: Vec3, seconds: number) => {
        const s = mouse.screenOf(point);
        if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return;
        const steps = Math.max(1, Math.round(seconds * hz));
        const x0 = x;
        const y0 = y;
        for (let i = 1; i <= steps; i++) {
          const u = i / steps;
          x = x0 + (s[0] - x0) * u;
          y = y0 + (s[1] - y0) * u;
          mouse.push(world.tick, { type: "move", x, y });
          step(1);
        }
      };
      const feltY = lay[1];
      /** The card taken where it lies and carried by the places given; laid at the last of them. */
      const carry = (by: Vec3[]) => {
        for (const seconds of [0.3, 0.15, 0.1]) {
          to(tablePort.shape(world, id)!.p, seconds);
          step(12);
        }
        mouse.push(world.tick, { type: "down" });
        for (
          let i = 0;
          i < 300 &&
          world.hands.left.holds !== id &&
          world.hands.right.holds !== id;
          i++
        )
          step(1);
        step(40); // the grip blends in and the hand comes up
        for (const at of by) {
          to(at, 0.8);
          step(30);
        }
        mouse.push(world.tick, { type: "up" });
        for (
          let i = 0;
          i < 400 &&
          (i < 30 ||
            world.hands.left.holds !== null ||
            world.hands.right.holds !== null);
          i++
        )
          step(1);
      };
      // the first carry: out over the felt's middle, across it, and down on the side away from where it lay
      const away: Vec3 = [lay[0] > 0 ? -0.22 : 0.22, feltY, 0.24];
      carry([
        [0, feltY, 0.05],
        [side === "left" ? 0.2 : -0.2, feltY, 0.2],
        away,
      ]);
      const first = [...by];
      // The card let go there does not stay where the table lets no thing lie (over the ashtray and his stacks,
      // the lead's B1396, 2): it goes to its home, and at its home the right hand is the nearer or the two are
      // a tie (below). The second carry is the other hand's all the same: the first hand takes a thing of his own and keeps it (the switch of hands
      // leaves it in that hand), and a thing of his own goes to the hand the mouse is on when the nearer hand
      // holds a thing (the lead's B1286, 1).
      for (
        let i = 0;
        i < 600 && tablePort.shape(world, id)!.where !== "table";
        i++
      )
        step(1);
      const keeper = first[0];
      // The thing of his own the first hand takes and keeps lies on that hand's side, so that the rule gives it to
      // that hand (B1286, 1; the keys by B1275, 5): his glass at his right, his keys at his left. (With the card's
      // home at x = 0.01 the right hand's grasp was the nearer and the first carry was the right hand's on either
      // side; at x = 0, the table's 051005be, the two are a tie and the hand the mouse is on takes it.)
      const own =
        keeper === "right"
          ? "glass.You"
          : tablePort.all(world).find((s) => s.kind === "keys")!.id;
      if (mouse.active() !== keeper) {
        mouse.push(world.tick, { type: "key", code: switchCode, down: true });
        step(3);
        mouse.push(world.tick, { type: "key", code: switchCode, down: false });
        step(18);
      }
      for (const seconds of [0.3, 0.15, 0.1]) {
        to(tablePort.shape(world, own)!.p, seconds);
        step(12);
      }
      mouse.push(world.tick, { type: "down" });
      for (let i = 0; i < 300 && world.hands[keeper].holds !== own; i++)
        step(1);
      step(40);
      mouse.push(world.tick, { type: "key", code: switchCode, down: true });
      step(3);
      mouse.push(world.tick, { type: "key", code: switchCode, down: false });
      step(3);
      mouse.push(world.tick, { type: "up" });
      step(18);
      expect(
        world.hands[keeper].holds,
        `${side}: the ${keeper} hand keeps the thing of his own it took (${own})`,
      ).toBe(own);
      // the second: taken where it lies, and back to where it lay
      carry([[0, feltY, 0.1], lay]);
      expect(
        world.hands[keeper].holds,
        `${side}: the ${keeper} hand has it still (${own})`,
      ).toBe(own);
      expect(
        dist(tablePort.shape(world, id)!.p, lay),
        `${side}: the card is back where it lay, metres`,
      ).toBeLessThanOrEqual(0.03);
      // laid square to his seat, as it lay: its long side across him (a card laid turned lies over the ranking card's edge)
      const long = rot(tablePort.shape(world, id)!.q, [0, 0, 1]);
      expect(
        Math.abs((Math.atan2(long[0], long[2]) * 180) / Math.PI),
        `${side}: the card laid back is turned off square, degrees`,
      ).toBeLessThanOrEqual(0.5);
      // the lead's B1382 (5): a carry by the left hand as well as by the right
      expect(
        [...by].sort(),
        `${side}: the first carry by ${first.join(" and ")}, then the other hand's`,
      ).toEqual(["left", "right"]);
      expect(heldTicks).toBeGreaterThan(hz * 2);
      expect(carriedM).toBeGreaterThan(0.2);
      let most = 0;
      const through = new Set<string>();
      for (const [key, s] of states) {
        const hand = key.split(" ")[0] as HandSide;
        for (const tier of TIERS) {
          const r = readCard(
            await clayOf(hand, tier),
            "house_card",
            s.held,
            s.curl,
            s.pinch,
            s.around,
          );
          most = Math.max(most, r.betweenAll);
          for (const g of r.through) through.add(`${hand} ${tier} ${g}`);
        }
      }
      console.log(
        `house card carried, MEASURED (the mouse on the ${side} hand, taken by ${[...by].join(" and ")}): ${heldTicks} ticks in the blended grip (${blendTicks} more while it blends in), ${states.size} different states of the hand, carried ${carriedM.toFixed(3)} m from where it lay; most points between the faces on either tier ${most}; through: ${[...through].join(", ") || "none"}`,
      );
      expect(most).toBe(0);
      expect([...through]).toEqual([]);
    }
  }, 120_000);
});
