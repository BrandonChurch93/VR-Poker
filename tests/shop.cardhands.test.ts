// The house card under the player's hands (kit/13-SHOP.md, section 3): "The player picks it up in one hand and
// taps it with a fingertip of the other, or taps it where it lies." Here the hands are scripted poses and nothing
// else: no press is given by the script. Every press of the shop in these nights is read by the shop from the
// fingertips (src/shop/touch.ts).
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { makeWorldTake, startNight, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Vec3, World } from "../src/core/world";
import { tablePort } from "../src/hands";
import { rot } from "../src/hands/math";
import { CURLS } from "../src/hands/poses";
import { handPoints } from "../src/hands/skeleton";
import { getHouseCardLayout, hitTestHouseCardUv, type UvBox } from "../src/shop/card";
import { CARD_HANDS_GAZE_TICKS, CARD_HANDS_REST_SECONDS, CARD_PLAYS, cardHands, cardPlayNames, presetOfCardPlay, tapPose } from "../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, createCardTouchReader, fingerOnCard, TOUCH } from "../src/shop/touch";
import { SERVED_BY_TICKS } from "./shop.collection-helper";

const HZ = config.clock.tickHz;
const EYES: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const cardOf = (w: World) => w.things.list.find((t) => t.kind === "house_card")!;
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Plays a preset of the card by hands and writes down, tick by tick, what the shop read and what the script itself pressed. */
const play = (name: "in-hand" | "where-it-lies", item: string, dollars: number) => {
  const preset = presetOfCardPlay(name);
  const night = startNight({ preset });
  const w = night.engine.world;
  const lay = { p: [...cardOf(w).p], q: [...cardOf(w).q] };
  const read: { tick: number; press: string }[] = [];
  const held: { tick: number; side: HandSide; facing: number; fromEyes: number; drawnOff: number; grip: string | null }[] = [];
  const spends: { tick: number; what: string; to: string; dollars: number }[] = [];
  const end = w.tick + gamePresets[preset].seconds * HZ;
  let boughtAt = -1;
  // Play every gesture, including Back and putting the card down, even on an early
  // delivery. For a late one keep watching the same night, bounded from the first
  // real fingertip press, not from the end of the camera preset (B9792).
  let buyTick: number | undefined;
  // The table runs before the shop: it seats the delivered object the tick
  // after the shop closes the order. That tick is NOT extra time to sell it.
  const awaitingDelivery = () => boughtAt >= 0
    ? w.tick === boughtAt
    : buyTick !== undefined && w.tick - buyTick < SERVED_BY_TICKS && !w.game.over;
  while (w.tick < end || awaitingDelivery()) {
    night.engine.step(1);
    for (const press of night.set.shop.cardTouch().presses) {
      if (press === "shop.buy") buyTick ??= w.tick;
      if (!press.startsWith("shop.hover:")) read.push({ tick: w.tick, press });
    }
    for (const h of w.game.happenings) {
      if (h.kind === "money_spent") spends.push({ tick: w.tick, what: h.what, to: h.to, dollars: h.dollars });
    }
    if (boughtAt < 0 && w.shop.bought.length) boughtAt = w.tick;
    const hc = cardOf(w);
    const pose = cardPoseOfWorld(w);
    if (pose?.how === "held" && hc.heldBy) {
      const normal = rot(pose.q, [0, 1, 0]);
      const toEyes: Vec3 = [EYES[0] - pose.p[0], EYES[1] - pose.p[1], EYES[2] - pose.p[2]];
      const d = Math.hypot(...toEyes);
      held.push({ tick: w.tick, side: hc.heldBy, facing: (normal[0] * toEyes[0] + normal[1] * toEyes[1] + normal[2] * toEyes[2]) / d, fromEyes: d, drawnOff: far(pose.p, hc.p), grip: w.hands[hc.heldBy].grip });
    }
  }
  console.log("B9792", name, { buyTick, spends, end, boughtAt, observedThrough: w.tick });
  expect(buyTick, "Buy was tapped during the preset").toBeDefined();
  expect(buyTick!).toBeLessThanOrEqual(end);
  expect(spends.map(({ what, to, dollars }) => ({ what, to, dollars }))).toEqual([{ what: item, to: "house", dollars }]);
  expect(spends[0].tick).toBeGreaterThanOrEqual(buyTick!);
  expect(boughtAt, `${name}: not served within ${SERVED_BY_TICKS} ticks of Buy`).toBeGreaterThan(spends[0].tick);
  expect(boughtAt - buyTick!).toBeLessThanOrEqual(SERVED_BY_TICKS);
  expect(w.shop.bought).toHaveLength(1);
  expect(w.shop.bought[0]).toMatchObject({ tick: boughtAt, item });
  const delivered = w.things.list.filter((t) => t.id === w.shop.bought[0].uid);
  expect(delivered).toHaveLength(1);
  expect(delivered[0]).toMatchObject({ where: "table", heldBy: null });
  expect(w.shop.orders).toEqual([]);
  expect(w.shop.serve).toBeNull();
  expect(w.shop.held).toEqual([]);
  return { night, w, lay, read, held };
};

describe("the house card under the player's hands", () => {
  it("each play of the card is a preset of the game with hands of its own and no gag", () => {
    expect(cardPlayNames()).toEqual(["in-hand", "held", "where-it-lies"]);
    for (const name of cardPlayNames()) {
      const preset = gamePresets[presetOfCardPlay(name)];
      expect(preset, name).toBeDefined();
      expect(preset.hands, name).toBeTypeOf("function");
      expect(preset.gag, name).toBeUndefined();
      expect(preset.autoplay, name).toBe(false);
    }
  });

  it("picked up in one hand: the card opens, the other index taps a tag, a tile, Buy and Back, the thing is served, and the card is laid down shut where it lay", () => {
    const { night, w, lay, read, held } = play("in-hand", "flare", 20);
    expect(read.map((r) => r.press)).toEqual(["shop.card.pick", "shop.category:Bad ideas", "shop.tile:flare", "shop.buy", "shop.back", "shop.card.put"]);
    expect(night.set.shop.refusedPresses()).toEqual([]);
    expect(night.set.shop.dispatchedEvents().map((e) => e.event)).toEqual(["buy.card", "buy.flare"]);
    expect(w.shop.bought.map((b) => b.item)).toEqual(["flare"]);
    // the price went from the money that is not in the pot
    expect(w.shop.card.dollars).toBe(config.game.startStacks * config.game.stackValue + config.game.startRolls * config.game.rollValue - 20);
    // in the hand: the left hand's own grip, the card where the thing is, its face to the eyes at reading distance
    expect(held.length).toBeGreaterThan(5 * HZ);
    expect(new Set(held.map((h) => h.side))).toEqual(new Set(["left"]));
    expect(Math.max(...held.map((h) => h.drawnOff))).toBe(0);
    const buyTick = read.find((r) => r.press === "shop.buy")!.tick;
    const atBuy = held.find((h) => h.tick === buyTick)!;
    expect(atBuy.facing).toBeGreaterThan(0.99);
    expect(atBuy.fromEyes).toBeGreaterThan(0.35);
    expect(atBuy.fromEyes).toBeLessThan(0.6);
    // laid down again: shut, in nobody's hand, where it lay and as it lay
    const hc = cardOf(w);
    expect(w.shop.cardOpen).toBe(false);
    expect(hc.heldBy).toBeNull();
    expect(hc.where).toBe("table");
    expect(far(hc.p, lay.p)).toBeLessThan(0.005);
    expect(Math.abs(hc.q[0] * lay.q[0] + hc.q[1] * lay.q[1] + hc.q[2] * lay.q[2] + hc.q[3] * lay.q[3])).toBeGreaterThan(0.999);
  });

  it("tapped where it lies: the card opens under the finger, a tile, Buy and Back are tapped, and the thing is served", () => {
    const { night, w, read, held } = play("where-it-lies", "lighter", 10);
    expect(read.map((r) => r.press)).toEqual(["shop.card.pick", "shop.tile:lighter", "shop.buy", "shop.back"]);
    expect(held).toEqual([]);
    expect(night.set.shop.refusedPresses()).toEqual([]);
    expect(w.shop.bought.map((b) => b.item)).toEqual(["lighter"]);
    expect(w.shop.card.dollars).toBe(config.game.startStacks * config.game.stackValue + config.game.startRolls * config.game.rollValue - 10);
    expect(night.set.shop.dispatchedEvents().map(e => e.event)).toEqual(["buy.card", "buy.lighter"]);
    expect(w.shop.cardOpen).toBe(true);
    expect(cardOf(w).heldBy).toBeNull();
  });

  // B1305 (3): the tile that stands in the first view where BACK stood in the big view was drawn lit two ticks
  // after BACK, under a finger that had only tapped the plate. A fingertip that has tapped BUY or BACK lights no
  // tile while it is still over the rectangle where that plate stood, at pointing distance; a tap there is a tap
  // as before, and once it has left, the tiles light under it as before.
  const onPlate = (box: UvBox, uv: readonly [number, number] | null, gapM: number): boolean => uv !== null && uv[0] >= box[0] && uv[0] <= box[2] && uv[1] >= box[1] && uv[1] <= box[3] && gapM <= TOUCH.hoverM;

  it("after BACK or BUY is tapped no tile is lit while the fingertip has not left the rectangle where the tapped plate stood (B1305, 3)", () => {
    for (const name of ["in-hand", "where-it-lies"]) {
      const preset = presetOfCardPlay(name);
      const night = startNight({ preset });
      const w = night.engine.world;
      let plate: { side: HandSide; box: UvBox; press: string } | null = null;
      const taps: string[] = [];
      const ticksOnIt: Record<string, number> = { "shop.buy": 0, "shop.back": 0 };
      const lit: string[] = [];
      for (let i = 0; i < gamePresets[preset].seconds * HZ; i++) {
        const before = getHouseCardLayout(cardStateOfWorld(w));
        night.engine.step(1);
        const seen = night.set.shop.cardTouch();
        if (plate) {
          const f = seen.fingers.find((x) => x.side === plate!.side);
          if (!f || !onPlate(plate.box, f.uv, f.gapM)) plate = null;
          else {
            ticksOnIt[plate.press]++;
            const hover = seen.presses.filter((p) => p.startsWith("shop.hover:") && p !== "shop.hover:none");
            if (hover.length > 0 || (w.shop.card.hovered ?? null) !== null) lit.push(`${name}, tick ${w.tick}, after ${plate.press}: ${hover.join(" ") || "no press"}, lit ${String(w.shop.card.hovered)}`);
          }
        }
        const tapped = seen.presses.find((p) => p === "shop.buy" || p === "shop.back");
        if (tapped) {
          const region = before.regions.find((r) => r.press === tapped)!;
          const finger = seen.fingers.find((f) => f.touching && f.hit.press === tapped)!;
          expect(region, `${name} ${tapped}`).toBeDefined();
          expect(finger, `${name} ${tapped}`).toBeDefined();
          plate = { side: finger.side, box: region.uv, press: tapped };
          taps.push(tapped);
        }
      }
      expect(taps, name).toEqual(["shop.buy", "shop.back"]);
      // the finger was over the plate's rectangle after each tap, so the rule was read and not passed by
      expect(ticksOnIt["shop.buy"], name).toBeGreaterThan(3);
      expect(ticksOnIt["shop.back"], name).toBeGreaterThan(3);
      expect(lit, name).toEqual([]);
    }
  });

  it("the script of a play gives poses and what a hand holds, and never a press", () => {
    const night = startNight({ preset: "night.later" });
    const source = cardHands(CARD_PLAYS["in-hand"].steps, tablePort, config, night.engine.world.tick);
    let presses = 0;
    for (let t = 1; t <= CARD_PLAYS["in-hand"].seconds * HZ; t++) {
      presses += source.at(t, night.engine.world).presses.length;
    }
    expect(presses).toBe(0);
  });

  it("held to the eyes: the head looks at the card, and of a script given with the preset only the presses are taken", () => {
    const last = config.shop.categories[config.shop.categories.length - 1];
    const night = startNight({
      preset: presetOfCardPlay("held"),
      script: [{ tick: 200, presses: [`shop.category:${last}`], left: { wrist: { p: [0, 2, 0], q: [0, 0, 0, 1] } }, head: { p: [0, 3, 0], q: [0, 0, 0, 1] } }],
    });
    const w = night.engine.world;
    night.engine.step(6 * HZ);
    expect(cardOf(w).heldBy).toBe("left");
    expect(w.shop.cardOpen).toBe(true);
    expect(w.shop.card.category).toBe(last);
    // the script's hand and head were not taken
    expect(w.hands.left.wrist.p[1]).toBeLessThan(1.2);
    expect(far(w.hands.head.p, EYES)).toBeLessThan(1e-6);
    // the head looks at the card's middle: its -z, turned by the head's turn, points at it
    const pose = cardPoseOfWorld(w)!;
    const forward = rot(w.hands.head.q, [0, 0, -1]);
    const to: Vec3 = [pose.p[0] - EYES[0], pose.p[1] - EYES[1], pose.p[2] - EYES[2]];
    const d = Math.hypot(...to);
    expect((forward[0] * to[0] + forward[1] * to[1] + forward[2] * to[2]) / d).toBeGreaterThan(0.999);
  });

  it("a take of a play is played back to the same card, tick by tick", () => {
    const take = makeWorldTake({ preset: presetOfCardPlay("in-hand"), ticks: 9 * HZ });
    const night = startNight({ preset: presetOfCardPlay("in-hand") });
    for (const t of [1, 2 * HZ, 4 * HZ, 6 * HZ, 9 * HZ - 1]) {
      while (night.engine.world.tick < t) night.engine.step(1);
      const back = worldAt(take, t);
      expect(back.shop.card, `tick ${t}`).toEqual(night.engine.world.shop.card);
      expect(back.shop.cardOpen, `tick ${t}`).toBe(night.engine.world.shop.cardOpen);
      expect(cardPoseOfWorld(back), `tick ${t}`).toEqual(cardPoseOfWorld(night.engine.world));
    }
  });

  it("no hand of the game opens the card: a whole hand played by the made-up player's hands gives the shop no press", () => {
    const night = startNight({ preset: "hand.whole" });
    let presses = 0;
    let nearest = Infinity;
    for (let i = 0; i < gamePresets["hand.whole"].seconds * HZ; i++) {
      night.engine.step(1);
      const seen = night.set.shop.cardTouch();
      presses += seen.presses.length;
      for (const f of seen.fingers) if (f.uv) nearest = Math.min(nearest, f.gapM);
    }
    expect(presses).toBe(0);
    expect(night.engine.world.shop.cardOpen).toBe(false);
    expect(nearest).toBeGreaterThan(TOUCH.touchM);
  });
});

describe("a fingertip against the card", () => {
  /** A later night with the card open on the felt and the right hand put where it is said to be. */
  const openNight = () => {
    const night = startNight({ preset: "night.later", script: [{ tick: 2, presses: ["shop.card.pick"] }] });
    night.engine.step(6);
    const w = night.engine.world;
    expect(w.shop.cardOpen).toBe(true);
    return w;
  };
  const putRight = (w: World, point: Vec3, normal: Vec3, off: number) => {
    const pose = tapPose("right", point, normal, off);
    w.hands.right = { ...w.hands.right, wrist: { p: pose.p, q: pose.q }, pinch: pose.pinch, curl: pose.curl, holds: null };
  };

  it("the spot under the fingertip is the spot the print gives for that u and v, for every tag and tile of the first view", () => {
    const w = openNight();
    const pose = cardPoseOfWorld(w)!;
    const state = cardStateOfWorld(w);
    const normal = rot(pose.q, [0, 1, 0]);
    let tried = 0;
    for (const [u, v] of [[0.1, 0.9], [0.5, 0.9], [0.85, 0.9], [0.2, 0.6], [0.5, 0.6], [0.8, 0.6], [0.2, 0.25], [0.5, 0.25], [0.8, 0.25], [0.5, 0.5]] as const) {
      putRight(w, cardPointOfUv(pose, u, v), normal, 0);
      const f = fingerOnCard(w, "right", pose, state);
      expect(f.uv![0]).toBeCloseTo(u, 5);
      expect(f.uv![1]).toBeCloseTo(v, 5);
      expect(f.gapM).toBeCloseTo(0, 6);
      expect(f.touching).toBe(true);
      expect(f.hit).toEqual(hitTestHouseCardUv(u, v, state));
      tried += 1;
    }
    expect(tried).toBe(10);
    // the fingertip the reader uses is the index tip of the hand as it is drawn
    const tip = handPoints("right", w.hands.right.wrist, w.hands.right.pinch, w.hands.right.curl).tips[1];
    expect(fingerOnCard(w, "right", pose, state).tip).toEqual(tip);
    expect(w.hands.right.curl).toEqual(CURLS.point);
  });

  it("once the fingertip has left the tapped plate's rectangle the tiles light under it again, there too (B1305, 3)", () => {
    const w = openNight();
    const pose = cardPoseOfWorld(w)!;
    const normal = rot(pose.q, [0, 1, 0]);
    const grid = cardStateOfWorld(w);
    expect(grid.view).toBe("grid");
    const first = getHouseCardLayout(grid).tiles[0];
    const big = { ...grid, view: "detail" as const, selectedItemId: first.id, hoveredItemId: null, detailFocus: null };
    const hovers = (presses: string[]) => presses.filter((p) => p.startsWith("shop.hover:"));
    for (const plate of ["back", "buy"] as const) {
      const b = getHouseCardLayout(big)[plate]!.uv;
      const mid: [number, number] = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
      // spots inside the plate's rectangle where a tile of the first view stands
      const inside: { u: number; v: number; id: string }[] = [];
      for (let a = 1; a < 8; a++) {
        for (let c = 1; c < 8; c++) {
          const u = b[0] + ((b[2] - b[0]) * a) / 8;
          const v = b[1] + ((b[3] - b[1]) * c) / 8;
          const hit = hitTestHouseCardUv(u, v, grid);
          if (hit.kind === "tile" && hit.id) inside.push({ u, v, id: hit.id });
        }
      }
      expect(inside.length, plate).toBeGreaterThan(1);
      const other = getHouseCardLayout(grid).tiles.find((t) => t.uv[2] < b[0] || t.uv[0] > b[2] || t.uv[3] < b[1] || t.uv[1] > b[3])!;
      expect(other, plate).toBeDefined();
      const otherMid: [number, number] = [(other.uv[0] + other.uv[2]) / 2, (other.uv[1] + other.uv[3]) / 2];

      /** A reader whose right fingertip has just tapped the plate in the big view; the card is in the first view from then on. */
      const tapped = () => {
        const reader = createCardTouchReader(config);
        let tick = 100;
        const got: string[] = [];
        for (const off of [0.05, 0.03, 0.015, 0.003, -0.002]) {
          putRight(w, cardPointOfUv(pose, mid[0], mid[1]), normal, off);
          got.push(...reader.read(w, tick++, big));
        }
        expect(got, plate).toEqual([`shop.${plate}`]);
        const point = (u: number, v: number, off: number): string[] => {
          putRight(w, cardPointOfUv(pose, u, v), normal, off);
          return reader.read(w, tick++, grid);
        };
        return { point };
      };

      // still over the rectangle, at pointing distance: it moves about in it and lights nothing
      let r = tapped();
      for (const off of [-0.002, 0.01, 0.02, 0.04]) expect(hovers(r.point(mid[0], mid[1], off)), `${plate}, lifting ${off}`).toEqual([]);
      for (const s of inside) expect(hovers(r.point(s.u, s.v, 0.02)), `${plate}, inside over ${s.id}`).toEqual([]);
      // off the rectangle, over another tile: that tile is lit
      expect(hovers(r.point(otherMid[0], otherMid[1], 0.02)), plate).toEqual([`shop.hover:${other.id}`]);
      // and back over where the plate stood: the tile there is lit now
      expect(hovers(r.point(inside[0].u, inside[0].v, 0.02)), plate).toEqual([`shop.hover:${inside[0].id}`]);

      // lifted off the face past the pointing distance and brought down again over the same spot: the tile there is lit
      r = tapped();
      expect(hovers(r.point(inside[0].u, inside[0].v, 0.02)), plate).toEqual([]);
      expect(hovers(r.point(inside[0].u, inside[0].v, TOUCH.hoverM + 0.02)), plate).toEqual([]);
      expect(hovers(r.point(inside[0].u, inside[0].v, 0.02)), plate).toEqual([`shop.hover:${inside[0].id}`]);

      // a tap in the rectangle, on the tile that stands there now, is a tap as before: the rule holds back the light only
      r = tapped();
      expect(hovers(r.point(inside[0].u, inside[0].v, 0.02)), plate).toEqual([]);
      const again: string[] = [];
      for (let i = 0; i < Math.ceil(TOUCH.againSeconds * HZ); i++) again.push(...r.point(inside[0].u, inside[0].v, 0.02));
      for (const off of [0.015, 0.003, -0.002]) again.push(...r.point(inside[0].u, inside[0].v, off));
      // (the card would turn to the big view on that tap; here it is kept in the first view, so only the taps are read)
      expect(again.filter((p) => !p.startsWith("shop.hover:")), plate).toEqual([`shop.tile:${inside[0].id}`]);
    }
  });

  it("a tap is the finger coming onto the face; resting on it, coming from behind it, a full hand or a card swung into the finger is none", () => {
    const w = openNight();
    const pose = cardPoseOfWorld(w)!;
    const state = cardStateOfWorld(w);
    const normal = rot(pose.q, [0, 1, 0]);
    const tile = cardPointOfUv(pose, 0.2, 0.6);
    const press = hitTestHouseCardUv(0.2, 0.6, state).press!;
    expect(press.startsWith("shop.tile:")).toBe(true);
    const taps = (presses: string[]) => presses.filter((p) => !p.startsWith("shop.hover:"));

    // onto the face from 5 cm off: one tap, on the tick the skin comes within the touch distance
    let reader = createCardTouchReader(config);
    let tick = 100;
    const got: string[] = [];
    for (const off of [0.05, 0.03, 0.015, 0.003, -0.002, -0.002, -0.002]) {
      putRight(w, tile, normal, off);
      got.push(...taps(reader.read(w, tick++, state)));
    }
    expect(got).toEqual([press]);
    // still on it: no second tap; off and on again inside the wait: none; after the wait: one
    for (let i = 0; i < 30; i++) expect(taps(reader.read(w, tick++, state))).toEqual([]);

    // from behind the card, through it: none
    reader = createCardTouchReader(config);
    const fromBehind: string[] = [];
    for (const off of [-0.06, -0.045, -0.02, -0.002, 0.002]) {
      putRight(w, tile, normal, off);
      fromBehind.push(...taps(reader.read(w, tick++, state)));
    }
    expect(fromBehind).toEqual([]);

    // a hand that holds something: none
    reader = createCardTouchReader(config);
    const full: string[] = [];
    for (const off of [0.05, 0.02, 0.003, -0.002]) {
      putRight(w, tile, normal, off);
      w.hands.right.holds = "stack.You.1";
      full.push(...taps(reader.read(w, tick++, state)));
    }
    expect(full).toEqual([]);
    w.hands.right.holds = null;

    // a card swung up into a still finger (the card not open, lying, lifted 1 cm a tick): the touch is not the finger's, and it is no tap
    const shut = startNight({ preset: "night.later" }).engine.world;
    shut.tick = 0;
    const hc = shut.things.list.find((t) => t.kind === "house_card")!;
    const lying = cardPoseOfWorld(shut)!;
    expect(lying.how).toBe("lying");
    putRight(shut, cardPointOfUv(lying, 0.5, 0.5), [0, 1, 0], 0.04);
    reader = createCardTouchReader(config);
    const swung: string[] = [];
    for (let i = 0; i < 6; i++) {
      swung.push(...taps(reader.read(shut, tick++, cardStateOfWorld(shut))));
      hc.p = [hc.p[0], hc.p[1] + 0.01, hc.p[2]];
    }
    expect(swung).toEqual([]);
    // and the same finger coming down onto the same card, lying still, is the tap that opens it
    reader = createCardTouchReader(config);
    const still = cardPoseOfWorld(shut)!;
    const opened: string[] = [];
    for (const off of [0.04, 0.02, 0.003, -0.002]) {
      putRight(shut, cardPointOfUv(still, 0.5, 0.5), [0, 1, 0], off);
      opened.push(...taps(reader.read(shut, tick++, cardStateOfWorld(shut))));
    }
    expect(opened).toEqual(["shop.card.pick"]);

    // a finger that only rests at the touch distance is no tap
    reader = createCardTouchReader(config);
    const resting: string[] = [];
    for (let i = 0; i < 20; i++) {
      putRight(w, tile, normal, 0.003);
      resting.push(...taps(reader.read(w, tick++, state)));
    }
    expect(resting).toEqual([]);
  });
});

// NO HAND JUMPS INTO THE FRAME (the lead's B3642 (2), Dec 8, 2026, from the hands' unit's find). A take holds the
// world before its first step (state 0) and draws frame 0 from it; the live page draws that state too, standing
// still, before Sit down. The script began at its own rest whatever the world held, so both wrists stepped
// 120.9 mm on tick 1, between a take's frame 0 and frame 1. The bar is the hands' 60 mm a tick, by the lead's word.
describe("the card's scripted hands begin where the world has the wrists (B3642 (2))", () => {
  const MOST_WRIST_STEP_MM = 60;
  const FIRST_TICKS = 120;
  it.each(cardPlayNames())("shop.card.%s: over the take's first 120 ticks no wrist steps more than 60 mm in one tick, the step from the world's state before the first tick counted", (name) => {
    const take = makeWorldTake({ preset: presetOfCardPlay(name), ticks: FIRST_TICKS });
    let big = { mm: 0, tick: 0, side: "left" as HandSide };
    const first: string[] = [];
    for (let t = 1; t <= FIRST_TICKS; t++) {
      const before = worldAt(take, t - 1);
      const after = worldAt(take, t);
      for (const side of ["left", "right"] as const) {
        const mm = far(after.hands[side].wrist.p, before.hands[side].wrist.p) * 1000;
        if (mm > big.mm) big = { mm, tick: t, side };
        if (t <= 2) first.push(`tick ${t} ${side} ${mm.toFixed(1)} mm`);
      }
    }
    const w0 = worldAt(take, 0);
    const told = `shop.card.${name}: state 0 (before the first step) left wrist (${w0.hands.left.wrist.p.map((v) => v.toFixed(3)).join(", ")}), tracked ${w0.hands.left.tracked}, right (${w0.hands.right.wrist.p.map((v) => v.toFixed(3)).join(", ")}), tracked ${w0.hands.right.tracked}; ${first.join("; ")}; the largest step of a wrist over ticks 1 to ${FIRST_TICKS}: ${big.mm.toFixed(1)} mm, the ${big.side} wrist on tick ${big.tick}`;
    console.log(`MEASURED ${told}`);
    expect(big.mm, told).toBeLessThanOrEqual(MOST_WRIST_STEP_MM);
  });
});

// NO JUMP OF THE EYES INTO THE FRAME (the lead's B3706 (1), Dec 8, 2026). The script sets the head too: its gaze
// was the script's own from the first tick, whatever the world's head, so the head turned 10.8 degrees on a
// take's tick 1. The bar is the lead's and has no number of its own in degrees: the head's largest turn in one
// tick is no more than twice the whole turn (from the world's head before the first step to the head when the
// script's rest time is over) divided by the rest time's ticks.
describe("the card's scripted eyes begin where the world has the head (B3706 (1))", () => {
  const REST_TICKS = Math.round(CARD_HANDS_REST_SECONDS * config.clock.tickHz);
  const turnDeg = (a: readonly number[], b: readonly number[]): number => (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180) / Math.PI;
  const read = (name: string, ticks?: number) => {
    const take = makeWorldTake(ticks === undefined ? { preset: presetOfCardPlay(name) } : { preset: presetOfCardPlay(name), ticks });
    const last = ticks ?? take.ticks;
    const whole = turnDeg(worldAt(take, 0).hands.head.q, worldAt(take, REST_TICKS).hands.head.q);
    const bar = (2 * whole) / REST_TICKS;
    let big = { deg: 0, tick: 0 };
    const over: number[] = [];
    for (let t = 1; t <= last; t++) {
      const deg = turnDeg(worldAt(take, t).hands.head.q, worldAt(take, t - 1).hands.head.q);
      if (deg > big.deg) big = { deg, tick: t };
      if (deg > bar) over.push(t);
    }
    const told = `shop.card.${name}: the head's whole turn from the world's head to tick ${REST_TICKS}: ${whole.toFixed(2)} degrees; the bar, twice that over ${REST_TICKS} ticks: ${bar.toFixed(3)} degrees a tick; the largest turn in one tick over ticks 1 to ${last}: ${big.deg.toFixed(2)} degrees on tick ${big.tick}; ticks over the bar: ${over.length}${over.length ? ` (${over.slice(0, 30).join(", ")}${over.length > 30 ? ", ..." : ""})` : ""}`;
    console.log(`MEASURED ${told}`);
    return { whole, bar, big, over, told };
  };
  it.each(cardPlayNames())("shop.card.%s: over the script's rest time, the take's first 30 ticks, the head's largest turn in one tick is no more than twice its whole turn over those ticks", (name) => {
    const r = read(name, REST_TICKS);
    expect(r.whole, r.told).toBeGreaterThan(1);
    expect(r.big.deg, r.told).toBeLessThanOrEqual(r.bar);
  });
});

// EVERY MOVE OF THE SCRIPT'S GAZE BEGINS SLOW AND ENDS SLOW (the lead's B3725 (3), Dec 8, 2026: his bar restated so
// that it fits every move). The script's gaze has two moves besides the first: to the card on the tick after the
// card opens (world.shop.cardOpen) and back to the table on the tick after it shuts. Each took a tenth of what
// was left every tick, so its first tick was its largest (1.79, 3.31 and 1.60 degrees). The bar has no number of
// its own in degrees: on any one move the head's largest turn in one tick is no more than twice that move's whole
// angle over that move's ticks. A move's ticks are the script's own count (CARD_HANDS_GAZE_TICKS: the ticks the
// tenth-a-tick move took to reach 0.99 of the way), from the tick after the card opens or shuts; its whole angle
// is the head's turn from that tick's state to the state that many ticks on. While the card is open and carried
// the gaze follows it as before; what the head turns outside the moves is MEASURED into the row's words, no bar.
describe("each move of the card's scripted eyes begins slow and ends slow (B3725 (3))", () => {
  // the turn between two heads, read from the turn's own vector so that a small turn is not lost in an arc cosine
  const turnDeg = (a: readonly number[], b: readonly number[]): number => {
    const w = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
    const x = a[3] * b[0] - a[0] * b[3] - (a[1] * b[2] - a[2] * b[1]);
    const y = a[3] * b[1] - a[1] * b[3] - (a[2] * b[0] - a[0] * b[2]);
    const z = a[3] * b[2] - a[2] * b[3] - (a[0] * b[1] - a[1] * b[0]);
    return (2 * Math.atan2(Math.hypot(x, y, z), Math.abs(w)) * 180) / Math.PI;
  };
  it("the move's ticks are the ticks a tenth-a-tick move takes to reach 0.99 of the way: 44", () => {
    let n = 0;
    for (let left = 1; left > 0.01; left *= 0.9) n += 1;
    expect(CARD_HANDS_GAZE_TICKS).toBe(n);
    expect(n).toBe(44);
  });
  it.each(cardPlayNames())("shop.card.%s, its whole take: on each move of the eyes to the card and back, the head's largest turn in one tick is no more than twice that move's whole angle over that move's ticks", (name) => {
    const N = CARD_HANDS_GAZE_TICKS;
    const take = makeWorldTake({ preset: presetOfCardPlay(name) });
    const heads: number[][] = [];
    const open: boolean[] = [];
    for (let t = 0; t <= take.ticks; t++) {
      const w = worldAt(take, t);
      heads.push([...w.hands.head.q]);
      open.push(w.shop.cardOpen === true);
    }
    const inMove = new Set<number>();
    const told: string[] = [];
    const over: string[] = [];
    let moves = 0;
    for (let f = 1; f + N <= take.ticks; f++) {
      if (open[f] === open[f - 1]) continue;
      moves += 1;
      const whole = turnDeg(heads[f], heads[f + N]);
      const bar = (2 * whole) / N;
      let big = { deg: 0, tick: 0 };
      for (let t = f + 1; t <= f + N; t++) {
        inMove.add(t);
        const deg = turnDeg(heads[t - 1], heads[t]);
        if (deg > big.deg) big = { deg, tick: t };
      }
      const line = `the card ${open[f] ? "opens" : "shuts"} on tick ${f}: the move, ticks ${f + 1} to ${f + N}, whole ${whole.toFixed(2)} degrees, bar ${bar.toFixed(3)} degrees a tick, largest ${big.deg.toFixed(3)} on tick ${big.tick}`;
      told.push(line);
      if (!(big.deg <= bar)) over.push(line);
      expect(whole, line).toBeGreaterThan(1);
    }
    let out = { deg: 0, tick: 0 };
    for (let t = Math.round(CARD_HANDS_REST_SECONDS * config.clock.tickHz) + 1; t <= take.ticks; t++) {
      if (inMove.has(t)) continue;
      const deg = turnDeg(heads[t - 1], heads[t]);
      if (deg > out.deg) out = { deg, tick: t };
    }
    const all = `shop.card.${name} (${take.ticks} ticks): ${told.join("; ")}; outside the moves and the first rest time the head's largest turn in one tick: ${out.deg.toFixed(3)} degrees on tick ${out.tick} (no bar)`;
    console.log(`MEASURED ${all}`);
    expect(moves, all).toBeGreaterThanOrEqual(1);
    expect(over, all).toEqual([]);
  });
});
