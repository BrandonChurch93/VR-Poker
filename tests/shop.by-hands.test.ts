// THE SHOP HEARS WHAT THE HANDS DO (the lead's B2793, Dec 7, 2026: "For each thing the shop sells and each hand on a
// man to which kit/13-SHOP.md gives a use: one row that plays the night with the hands' own events only (no script
// press, no gag) and expects the press").
//
// What a row plays. The night is night.later, seed 1987. The player's hands are the hands' own scripted source
// (src/hands/sources/scripted.ts: take, toss) or, for a bare hand on a man, that source with the right wrist led to
// the man by this file, tick by tick. Nothing here presses `shop.use:` or `shop.hands:` and no gag is played.
// The one press a row of the eighteen makes is the card's own `shop.buy:<item>`, so that the thing is on the felt:
// buying by a fingertip is held by other rows (tests/shop.touch*), and the use is what is read here.
//
// What a row expects: after the hands' act the shop has heard it: a press `shop.use:` or `shop.hands:` stands in
// world.hands.presses on some tick, or the shop has raised an event (ShopSystem.dispatchedEvents) after the act
// began. Either way of joining passes a row: a press made for the act, or a function of the shop that reads the
// table's own row (world.things.happened: what "hit", on a man's name).
//
// Every row here was run as a plain row first and seen failing on 466abdfb, Dec 7, 2026, 1:27 PM MT, 28 of 28, and
// stood as an expected failure (it.fails, as tests/shop.print.test.ts keeps its own). A join that makes one pass
// turns it red, and its `it.fails` is then taken off in the same commit. The shop's own join (src/shop/hears.ts: the
// table's row "hit" on a man, of the thing a hand let go last) met 15 of them; they are plain rows now and name
// the event. The rows still marked NOT MET wait on the hands or the table.
//
// What each row prints when it fails: what the hands and the table DID raise for the act (how many ticks the hand
// held the thing, the table's rows for it, whether the hand was held back), so the gap is read from the row itself.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { add, dist, norm, qAxis, qMul, rot, scale, sub } from "../src/hands/math";
import { hairAt, salsPartAt } from "../src/shop/clipzone";
import { HAND as SKIN, handPoints } from "../src/hands/skeleton";
import { controllerHand, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { MOUSE_LEAN } from "../src/hands/sources/mouse";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { BOUND, REACH } from "../src/hands/reach";
import { shoulderOf } from "../src/hands/sleeve";
import { tablePort } from "../src/hands/table-port";
import { TABLE } from "../src/scenes/table/layout";
import { mouthOf } from "../src/scenes/table/peanut";
import { fanAimIn } from "../src/scenes/table/fanhold";
import { gripPointOf, HAND, reachOf } from "../src/scenes/table/queries";
import donnieHead from "../src/scenes/donnie/built/head.json";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { AIMED, aimedTurn, standOff } from "./shop.spray-aim";
import { actOfThrownThing, DONNIE_HEAD_NODE_Z_M, DONNIE_MULLET_BOX_M, DONNIE_MUSTACHE_BOX_M, FLIGHT_SECONDS, ownPlacesOf, throwsHeard } from "../src/shop/hears";

type Man = "Sal" | "Vince" | "Donnie";
/** A wrist led to a place and back. `work`: while it stays there the index finger closes and opens twice and the hand then turns over (120 degrees about the way it points) for the last third. */
/** `via`: the wrist goes by this place on the way there and on the way back, half of `ticks` on each leg. */
/** `shake`: while it stays, the wrist goes from `to` to `shake.to` and back, `shake.ticks` ticks each way, at one speed. */
/** `aim`: from half the way there until the hand turns over, the wrist is turned so that the held thing's nozzle points at the middle of this man's head as drawn (THE AIM below). */
interface Lead { side: HandSide; from: number; ticks: number; hold: number; to: Vec3; work: boolean; fist?: boolean; close?: boolean; once?: boolean; via?: Vec3; shake?: { to: Vec3; ticks: number }; aim?: Man }

/** A night whose inputs are the hands' own scripted source from the first tick; `press` is pressed once, on tick 30. */
const nightByHands = (press: string | null) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: Lead | null = null;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w_: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w_);
      if (press !== null && n === 30) inputs.presses.push(press);
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        // The right wrist goes to the place and comes back, at one speed each way, and stays `hold` ticks between.
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands[lead.side];
        const p = hand.wrist.p;
        let q = hand.wrist.q;
        if (lead.work && k >= lead.ticks && k < lead.ticks + lead.hold) {
          const h = (k - lead.ticks) / lead.hold;
          // The index finger open, closed, open, closed in the first two thirds; the hand turned over in the last third.
          if (lead.once) hand.pinch = h >= 1 / 6 && h < 1 / 3 ? 1 : 0;
          else if (h < 2 / 3) hand.pinch = Math.floor(h * 6) % 2 === 1 ? 1 : 0;
          else q = qMul(q, qAxis(rot(q, [0, 0, -1]), (2 * Math.PI) / 3));
        }
        if (lead.fist) hand.curl = [1, 1, 1, 1, 1];
        // The hand closes on what is there: open on the way, the fingers and the pinch closed while it stays, open on the way back.
        if (lead.close && k >= lead.ticks && k < lead.ticks + lead.hold) {
          hand.curl = [1, 1, 1, 1, 1];
          hand.pinch = 1;
        }
        const via = lead.via;
        const a: readonly number[] = via && u > 0.5 ? via : p;
        const b: readonly number[] = via && u <= 0.5 ? via : lead.to;
        const w = via ? (u <= 0.5 ? u * 2 : (u - 0.5) * 2) : u;
        const turnedOver = lead.work && !lead.once && k >= lead.ticks + (lead.hold * 2) / 3 && k < lead.ticks + lead.hold;
        if (lead.aim && u >= 0.5 && !turnedOver) q = aimedTurn(w_, lead.side, lead.to, lead.aim) ?? q;
        hand.wrist = { p: [a[0]! + (b[0]! - a[0]!) * w, a[1]! + (b[1]! - a[1]!) * w, a[2]! + (b[2]! - a[2]!) * w], q };
        if (lead.shake && k >= lead.ticks && k < lead.ticks + lead.hold) {
          const j = k - lead.ticks;
          const out = Math.floor(j / lead.shake.ticks) % 2 === 0;
          const f = ((j % lead.shake.ticks) + 1) / lead.shake.ticks;
          const c = out ? lead.to : lead.shake.to;
          const d = out ? lead.shake.to : lead.to;
          hand.wrist = { p: [c[0] + (d[0] - c[0]) * f, c[1] + (d[1] - c[1]) * f, c[2] + (d[2] - c[2]) * f], q };
        }
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  return {
    night,
    world,
    hands,
    leadRight: (to: Vec3, ticks: number, hold: number, fist = false) => (lead = { side: "right", from: n, ticks, hold, to, work: false, fist }),
    /** A wrist led to a place and back, the fingers left as the source has them. */
    leadTo: (side: HandSide, to: Vec3, ticks: number, hold: number, via?: Vec3) => (lead = { side, from: n, ticks, hold, to, work: false, via }),
    /** A wrist led to a place, shaken between it and another while it stays, and led back. */
    leadAndShake: (side: HandSide, to: Vec3, ticks: number, hold: number, shake: { to: Vec3; ticks: number }) => (lead = { side, from: n, ticks, hold, to, work: false, shake }),
    /** A wrist led slowly to a place, the hand closed while it stays there, opened, and led back. */
    leadAndClose: (side: HandSide, to: Vec3, ticks: number, hold: number, via?: Vec3) => (lead = { side, from: n, ticks, hold, to, work: false, close: true, via }),
    /** The hand that holds a thing is led to the place and works the thing there. */
    leadAndWork: (side: HandSide, to: Vec3, ticks: number, hold: number, aim?: Man, via?: Vec3) => (lead = { side, from: n, ticks, hold, to, work: true, aim, via }),
    /** The hand that holds a thing is led to the place and closes its index finger on the thing ONCE there (a switch thrown once). */
    leadAndWorkOnce: (side: HandSide, to: Vec3, ticks: number, hold: number) => (lead = { side, from: n, ticks, hold, to, work: true, once: true }),
  };
};

/** Plays `ticks` ticks and reads what the hands, the table and the shop raised in them. */
const play = (n: ReturnType<typeof nightByHands>, ticks: number, thing: string | null, hand: HandSide, verifyGrip = false) => {
  const { night, world } = n;
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  const presses: string[] = [];
  const tableRows: string[] = [];
  let held = 0;
  const grips = new Set<string>();
  let heldBack = 0;
  const when: string[] = [];
  let seen = eventsBefore;
  for (let i = 0; i < ticks; i++) {
    night.engine.step(1);
    const all = night.set.shop.dispatchedEvents();
    for (; seen < all.length; seen++) when.push(`${all[seen]!.event} on tick ${world.tick}`);
    if (thing !== null && world.hands[hand].holds === thing) {
      held++;
      if (verifyGrip) {
        const grip = world.hands[hand].grip;
        expect(grip, `${thing}: no grip on tick ${world.tick}`).toBeTruthy();
        expect(world.things.list.find(t => t.id === thing)?.heldBy, `${thing} on tick ${world.tick}`).toBe(hand);
        grips.add(grip!);
      }
    }
    if ((world.hands as unknown as { more?: Record<HandSide, { blocked?: boolean }> }).more?.[hand]?.blocked) heldBack++;
    for (const h of world.things.happened) if (h.id === thing && h.what !== "spill") tableRows.push(`${h.what} on ${h.on}`);
    for (const p of world.hands.presses) if (p.startsWith("shop.use:") || p.startsWith("shop.hands:")) presses.push(p);
  }
  const events = night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event);
  return { heard: [...presses, ...events], held, heldBack, grips: [...grips], tableRows: [...new Set(tableRows)], when };
};

/**
 * The left hand, holding `id`, is led so that the thing comes over the top of the table's rail 0.25 m up and then
 * down to 0.05 m under that top, and back (8 ticks each leg, 30 held), and 60 ticks more are played. The way is the
 * table's builder's own (his probe of Dec 8, 2026, agent/blender-table c8bb4324, tools/table-scratch/shop-three,
 * P3): the table then writes its row, what "struck", on "rail" (src/scenes/table/queries.ts, readStruck).
 */
const downOnTheRail = (n: ReturnType<typeof nightByHands>, id: string) => {
  const { world } = n;
  const t = world.things.list.find((x) => x.id === id)!;
  const wrist = world.hands.left.wrist.p;
  const d = Math.hypot(t.p[0], t.p[2]);
  const r = (TABLE.radius + TABLE.feltRadius) / 2;
  const top = TABLE.feltY + TABLE.railRise;
  const dx = (t.p[0] / d) * r - t.p[0];
  const dz = (t.p[2] / d) * r - t.p[2];
  const via: Vec3 = [wrist[0] + dx, wrist[1] + (top + 0.25 - t.p[1]), wrist[2] + dz];
  const to: Vec3 = [wrist[0] + dx, wrist[1] + (top - 0.05 - t.p[1]), wrist[2] + dz];
  n.leadTo("left", to, 16, 30, via);
  const ticks = 2 * 16 + 30 + 60;
  return { ...play(n, ticks, id, "left"), ticks };
};

/** An event of a hand or a thing on a man: what the men answer. */
const onAMan = (e: string) => e.startsWith("hands.") || e.startsWith("use.");

const eyesOf = (world: World, man: Man): Vec3 => tablePort.layout(world).menEyes[man];

/** Where a thing is and whether it lies still. */
const endedOf = (world: World, id: string): { where: string; asleep: boolean } => {
  const t = world.things.list.find((x) => x.id === id);
  return { where: String(t?.where), asleep: t?.asleep === true };
};

/**
 * A place of a man's head AS DRAWN (world.men.<man>.headDrawn, the lead's B2949): `own` metres from the middle of
 * the drawn skin along the head's own axes (+x his left, +y up, +z his forward), with `out` metres more along +y
 * past the top of his head, or along +z past his face, when `past` names one. world.men.<man>.head is the stand-in
 * puppet's head (Sal's 195 mm from the drawn head, tests/shop.drawnhead.test.ts; Vince's 55 mm and Donnie's 47 mm
 * on tick 30, MEASURED Dec 8, 2026, 2:51 AM MT): a row that means a man's head leads the hand from here.
 */
const onDrawnHead = (world: World, man: Man, own: Vec3, past: "top" | "face" | null = null, out = 0): Vec3 => {
  const h = world.men[man].headDrawn;
  expect(h, `world.men.${man}.headDrawn`).toBeDefined();
  const at: Vec3 = [own[0], own[1] + (past === "top" ? h!.halfM[1] + out : 0), own[2] + (past === "face" ? h!.halfM[2] + out : 0)];
  const r = rot(h!.q, at);
  return [h!.p[0] + r[0], h!.p[1] + r[1], h!.p[2] + r[2]];
};
const onSalsDrawnHead = (world: World, own: Vec3, past: "top" | "face" | null = null, out = 0): Vec3 => onDrawnHead(world, "Sal", own, past, out);
// SAL'S GREY, A MEASURED PLACE (the lead's B11140, Dec 17, 2026: "port the by-hands routes to measured, deliberate
// targets and retain old arcs as negative/transition coverage"). His grey lies behind his ears and round the back
// of his head and nowhere before them (src/shop/hairmap.json, the film head's mask `sides`). MEASURED Dec 17, 2026,
// 6:35 PM MT (tests/shop.clipzone.test.ts): the left hand led from 0.3 m out to the place 135 degrees round from
// his face on his nearer side, 0.08 m over the middle of his head, brings the clippers to (178, 142, -94) mm of
// his head's own axes and the shop hears use.clippers.sides.sal alone: the arm of the seat reaches the fore edge of
// his grey over his ear and no further round. The rows aim 0.1 m over the middle, the middle of the band of the
// map that holds the most of his grey. No headset has measured it.
const SAL_GREY_ROUND_DEG = 135;
const SAL_GREY_UP_M = 0.1;
/** That place of Sal's grey, `out` metres out of the skin of his head as drawn, in his head's own axes. */
const salsGreyOwn = (world: World, out: number): Vec3 => {
  const h = world.men.Sal.headDrawn!.halfM;
  const me = world.hands.head.p;
  const far = (s: 1 | -1): number => {
    const p = onDrawnHead(world, "Sal", [s * 0.3, 0, 0]);
    return Math.hypot(p[0] - me[0], p[1] - me[1], p[2] - me[2]);
  };
  const side = far(1) <= far(-1) ? 1 : -1;
  const a = Math.asin(SAL_GREY_UP_M / h[1]);
  const r = (SAL_GREY_ROUND_DEG * Math.PI) / 180;
  return [side * (h[0] + out) * Math.cos(a) * Math.sin(r), (h[1] + out) * Math.sin(a), (h[2] + out) * Math.cos(a) * Math.cos(r)];
};
/** Where the left wrist is led so that the middle of the thing it holds, not the wrist, comes to `to`. */
const leftWristFor = (world: World, to: Vec3): Vec3 => {
  const wrist = world.hands.more?.left?.real?.p;
  const held = world.hands.more?.left?.thing?.p;
  expect(wrist && held, "the left hand's real wrist and the place of the thing it holds (world.hands.more.left)").toBeTruthy();
  return [to[0] - (held![0] - wrist![0]), to[1] - (held![1] - wrist![1]), to[2] - (held![2] - wrist![2])];
};

// DONNIE'S HEAD'S OWN PLACES (his head's builder's measure, MEASURED by him Dec 8, 2026, 1:54 AM MT on
// agent/head-donnie 5dc71b84, pipeline/heads/donnie/tripo/hair_box_and_nose_to_lip.json, the film head at rest), in
// the frame of the node `donnie_head` of public/assets/men/donnie-head.film.glb: metres, +x his left, +y up, +z out
// of his face. The rows hold these numbers themselves and do not read them from the shop.
/** The node `donnie_head` stands this far along +z from the head's root that headDrawn is given in (the same file). */
const DONNIE_NODE_Z_M = 0.072;
/** The box of his mustache (paint on the skin, no mesh of its own). */
const DONNIE_MUSTACHE = { min: [-0.0552, -0.1, 0.0078] as Vec3, max: [0.0565, -0.0612, 0.0398] as Vec3 };
/** The upper lip under his nose, on the middle of his face: (y, z). */
const DONNIE_UPPER_LIP = { y: -0.0816, z: 0.0381 };
/** A place given in the node `donnie_head`, as metres from the middle of his head as drawn along the head's own axes. */
const donnieOwn = (node: Vec3): Vec3 => {
  const m = donnieHead.middleOwn;
  return [node[0] - m[0]!, node[1] - m[1]!, node[2] + DONNIE_NODE_Z_M - m[2]!];
};
/** A place of the room, in the node `donnie_head` as his head is drawn on this tick. */
const inDonniesNode = (world: World, p: readonly number[]): Vec3 => {
  const h = world.men.Donnie.headDrawn!;
  const d = rot([-h.q[0], -h.q[1], -h.q[2], h.q[3]], [p[0]! - h.p[0], p[1]! - h.p[1], p[2]! - h.p[2]]);
  const m = donnieHead.middleOwn;
  return [d[0] + m[0]!, d[1] + m[1]!, d[2] + m[2]! - DONNIE_NODE_Z_M];
};
/** Measure both distances in the moving head, independent of the shop's contact function. */
const mustacheGaps = (world: World, p: readonly number[]) => {
  const n = inDonniesNode(world, p);
  const gap = n.map((v, i) => Math.max(DONNIE_MUSTACHE.min[i]! - v, 0, v - DONNIE_MUSTACHE.max[i]!));
  return { outM: Math.hypot(...gap), sideM: gap[0]! };
};
const outOfDonniesMustache = (world: World, p: readonly number[]): number => mustacheGaps(world, p).outM;

/** How far past the box of his mustache a place of the room is on the axis where it is furthest past it, metres (0 inside it). */
const pastDonniesMustache = (world: World, p: readonly number[]): number => {
  const n = inDonniesNode(world, p);
  return Math.max(...n.map((v, i) => Math.max(DONNIE_MUSTACHE.min[i]! - v, 0, v - DONNIE_MUSTACHE.max[i]!)));
};

/** Buys the thing by the card's own press, waits until it lies still, and has the left hand take it and toss it at Vince. */
const boughtThrownAt = (item: string, man: Man) => {
  const n = nightByHands(`shop.buy:${item}`);
  const { night, world, hands } = n;
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id, `the ${item} was not served in 2,400 ticks`).not.toBeNull();
  const still = world.tick;
  night.engine.step(120);
  const eyes = eyesOf(world, man);
  const steps: ScriptStep[] = [{ do: "take", hand: "left", thing: id! }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }];
  hands.add(steps);
  const got = play(n, 480, id, "left", true);
  // The later hit or catch alone does not say the player's hand ever held the purchase.
  console.log(`MEASURED ${item} (${id}): held ${got.held} ticks in ${got.grips.join(", ")}`);
  expect(got.held, `the hand never held the bought ${item}`).toBeGreaterThan(0);
  return { ...got, shop: world.shop, ended: endedOf(world, id!), route: `ROUTE ${item} thrown at ${man}: Buy pressed on tick 31, it lay still on ${still}, the take asked on ${still + 120}, ${got.when.filter((w) => onAMan(w)).join(", ") || "nothing heard"}` };
};
const boughtThrownAtVince = (item: string) => boughtThrownAt(item, "Vince");
/** The room's own thing, taken by the left hand and tossed at the man. */
const roomsThrownAt = (thing: string, man: Man) => {
  const n = nightByHands(null);
  n.night.engine.step(30);
  const eyes = eyesOf(n.world, man);
  n.hands.add([{ do: "take", hand: "left", thing }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
  const got = play(n, 480, thing, "left");
  return { ...got, ended: endedOf(n.world, thing) };
};
/**
 * THE GLASS IS NEVER THROWN (the lead's B3359, Dec 8, 2026; his B1295 (3) and B2910 (4) stand; the Trigger List's
 * block C10, Throwing things, holds no moment of a glass let go at a man). A glass the player lets go toward a man
 * comes to rest on the table, hits no man, and the shop raises nothing on a man for it.
 * The check tells a throw from a let-go: SEEN FAILING Dec 8, 2026, 1:26 AM MT when it was given the bought beer
 * (the table's row "hit on Vince", hands.throw.vince, the bottle on the floor).
 */
const neverThrown = (what: string, got: { held: number; heard: string[]; tableRows: string[]; ended: { where: string; asleep: boolean } }): void => {
  const told = `${what}, taken and tossed at Vince by the hands' own take and toss: the hand held it ${got.held} ticks; it ended ${got.ended.asleep ? "at rest" : "not at rest"} where "${got.ended.where}"; the table's rows for it: ${got.tableRows.join(", ") || "none"}; the shop heard: ${got.heard.join(", ") || "nothing"}`;
  console.log(`MEASURED ${told}`);
  expect(got.held, told).toBeGreaterThan(0);
  expect(got.ended, told).toEqual({ where: "table", asleep: true });
  expect(got.tableRows.filter((r) => r.startsWith("hit on ")), told).toEqual([]);
  expect(got.heard.filter(onAMan), told).toEqual([]);
};

describe("each of the eighteen things, bought, taken in the hand and thrown at Vince by the hands' own take and toss: the shop hears it (kit/13-SHOP.md, sections 5 and 6)", () => {
  // The thing hits him (the table's row "hit" on Vince) and the shop raises the event of that throw, once.
  const heard: readonly [string, string][] = [
    ["lighter", "hands.throw.vince"],
    ["whiskey_bottle", "hands.throw.vince"],
    ["beer", "hands.throw.vince"],
    ["dice", "hands.throw.vince"],
    ["peanuts", "hands.throw.vince"],
    ["darts", "use.darts.hit.vince"],
    ["quarters", "hands.throw.vince"],
    ["hairspray", "hands.throw.vince"],
    ["flare", "hands.throw.vince"],
    ["firecrackers", "hands.throw.vince"],
    ["bottle_rocket", "hands.throw.vince"],
    ["clippers", "hands.throw.vince"],
    ["tonic", "hands.throw.vince"],
  ];
  it.each(heard)("%s: the shop raises %s once", (item, event) => {
    const got = boughtThrownAtVince(item);
    console.log(got.route);
    expect(got.tableRows, `the table wrote no hit on Vince for the ${item}; the hand held it ${got.held} ticks`).toContain("hit on Vince");
    // One throw is one act: the hand that follows the thing through to him raises nothing more.
    expect(got.heard.filter(onAMan), `the shop heard of the ${item} thrown at Vince: ${got.heard.join(", ") || "nothing"}`).toEqual([event]);
    // A thing taken and thrown was not worked: nothing is lit, struck, played or blasted by the fingers that took it.
    expect({ lit: got.shop.lighterLit, flare: got.shop.flare, plays: got.shop.boomboxPlaying, blast: got.shop.blast, flash: got.shop.flashTick }).toEqual({ lit: false, flare: null, plays: false, blast: null, flash: null });
  });

  const isHeard = (item: string, event: string) => {
    const got = boughtThrownAtVince(item);
    console.log(got.route);
    expect(got.heard, `the shop did not hear the ${item} thrown at Vince. The hand held it ${got.held} ticks; the table's rows for it: ${got.tableRows.join(", ") || "none"}; the shop heard: ${got.heard.join(", ") || "nothing"}`).toContain(event);
  };
  // Met with the hands' 64e26756 (a scripted take of a thing that stands), on the join 0d0d8acf: the two rows passed
  // under their marks there (MEASURED Dec 7, 2026, 3:06 PM MT) and the marks are struck, the rows as they were.
  // THE BALL (Dec 15, 2026): this toss reaches Vince within reach of a free hand of his, so he catches it
  // (src/shop/ballback.ts; kit/addenda/001-shop-lines.md) and the shop raises use.ball.catch.vince where it raised
  // use.ball.hit.vince before; the ball that bounces off a man is read at Sal (tests/shop.ballback.test.ts, row 7).
  const metWithTheHands: readonly [string, string][] = [
    ["ball", "use.ball.catch.vince"],
    ["camera", "hands.throw.vince"],
  ];
  it.each(metWithTheHands)("%s: the shop raises %s", isHeard);
  // Met with the table's throw that meets a man's post and the table's side in one piece of its way (its "hit" is
  // written on the man), on the join b27bceff: the two rows passed under their marks there (MEASURED Dec 7, 2026,
  // 3:50 PM MT) and the marks are struck, the rows as they were.
  const metWithTheTable: readonly [string, string][] = [
    ["boombox", "hands.throw.vince"],
    ["extinguisher", "hands.throw.vince"],
  ];
  it.each(metWithTheTable)("%s: the shop raises %s", isHeard);
  // The glass is never thrown (B3359). Until Dec 8, 2026 this row stood under a mark as "glass: the shop raises
  // hands.drink.vince: NOT MET (B2793)"; the lead ruled that no moment answers a glass let go at a man, and the row
  // says what is ruled.
  it("glass: let go toward Vince it comes to rest on the table, hits no man, and the shop raises nothing on a man (B3359)", () => {
    neverThrown("the bought glass", boughtThrownAtVince("glass"));
  });

  it("every one of the eighteen has its row above", () => {
    expect([...heard.map((h) => h[0]), "glass", "ball", "camera", "boombox", "extinguisher"].sort()).toEqual(SHOP_ITEMS.map((item) => item.id).sort());
  });
});

describe("the room's own things and a man's own thing, by the hands' own take and toss (kit/13-SHOP.md, section 6)", () => {
  const rows: readonly [string, string, Man, string][] = [
    ["a die of the room thrown at Donnie (a thing that bounces off him)", "dice.0", "Donnie", "hands.throw.donnie"],
    ["the room's lighter thrown at Sal", "lighter", "Sal", "hands.throw.sal"],
  ];
  it.each(rows)("%s", (_name, thing, man, event) => {
    const got = roomsThrownAt(thing, man);
    expect(got.tableRows, `the table wrote no hit on ${man} for ${thing}; the hand held it ${got.held} ticks`).toContain(`hit on ${man}`);
    expect(got.heard.filter(onAMan), `the shop heard of ${thing} thrown at ${man}: ${got.heard.join(", ") || "nothing"}`).toEqual([event]);
  });

  // Until Dec 8, 2026 under a mark as "the player's own glass thrown at Vince (a drink in a man's face): NOT MET
  // (B2793)"; rewritten by the lead's B3359.
  it("the player's own glass let go toward Vince comes to rest on the table, hits no man, and the shop raises nothing on a man (B3359)", () => {
    neverThrown("the player's own glass (glass.You)", roomsThrownAt("glass.You", "Vince"));
  });

  it.each(["Vince", "Donnie", "Sal"] as const)("the hand closes on %s's own glass (he holds on, pulls back or covers it; it cannot be taken): hands.grab.glass.<man> once", (man) => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const glass = `glass.${man}`;
    n.hands.add([{ do: "take", hand: "left", thing: glass }, { do: "rest", hand: "left" }]);
    const got = play(n, 360, glass, "left");
    const event = `hands.grab.glass.${man.toLowerCase()}`;
    expect(got.heard.filter(onAMan), `the hand on ${glass}. The hand held it ${got.held} ticks; the table's rows for it: ${got.tableRows.join(", ") || "none"}; the shop heard: ${got.heard.join(", ") || "nothing"}`).toEqual([event]);
  });

  // "They cannot be taken" (section 6). MEASURED Dec 7, 2026, 2:23 PM MT: the scripted left hand takes Donnie's glass and
  // Sal's and carries each to its own resting place on the player's side; Vince's it knocks and does not hold.
  // Met with the hands' 64e26756 (a man's own thing is never held by the player's hand), on the join 0d0d8acf: both
  // rows passed under their mark there (MEASURED Dec 7, 2026, 3:06 PM MT) and the mark is struck, the rows as they were.
  it.each(["Donnie", "Sal"] as const)("%s's own glass cannot be taken: the hand that closed on it does not carry it off", (man) => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const glass = `glass.${man}`;
    const thing = () => n.world.things.list.find((t) => t.id === glass)!;
    const home = [...thing().p];
    n.hands.add([{ do: "take", hand: "left", thing: glass }, { do: "rest", hand: "left" }]);
    const got = play(n, 360, glass, "left");
    const moved = Math.hypot(thing().p[0] - home[0]!, thing().p[2] - home[2]!);
    expect({ heldTicks: got.held, movedM: Number(moved.toFixed(3)) > 0.05 }, `${glass} was held ${got.held} of 360 ticks and ended ${moved.toFixed(3)} m from where it stood (where: ${thing().where})`).toEqual({ heldTicks: 0, movedM: false });
  });

  it("a thing no hand of the player let go is no throw of his: a die that hits a man by itself is not heard", () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    // The table's own row, as it writes it for a hit on a man, of a thing the hands never held.
    n.world.things.happened.push({ what: "hit", id: "dice.1", at: [0, 1, 0], speed: 1, on: "Donnie" });
    expect(throwsHeard(n.world, n.world.tick, config.clock.tickHz, new Set())).toEqual([]);
    // The same row of the thing a hand let go a moment ago is a throw, heard once.
    n.world.hands.more.left.lastHeld = "dice.1";
    n.world.hands.more.left.letGoAt = n.world.tick - 10;
    const heard = new Set<string>();
    expect(throwsHeard(n.world, n.world.tick, config.clock.tickHz, heard).map((t) => t.act)).toEqual([{ use: { item: "dice", kind: "throw_at_man", man: "Donnie" } }]);
    expect(throwsHeard(n.world, n.world.tick, config.clock.tickHz, heard)).toEqual([]);
    // And not when the hand let it go longer ago than a flight lasts.
    n.world.hands.more.left.letGoAt = n.world.tick - FLIGHT_SECONDS * config.clock.tickHz - 1;
    expect(throwsHeard(n.world, n.world.tick, config.clock.tickHz, new Set())).toEqual([]);
  });
});

describe("a held thing worked at Vince: the hand takes it, is led to within a forearm of him, closes the index finger twice and turns over (kit/13-SHOP.md, section 5: what you do, what it does; the two things with a fuse have their own rows, with the lighter)", () => {
  // What the thing does at the table, read from the shop's own slice of the world or from the events it raised.
  type Got = { events: string[]; world: World; quartersMade: number };
  const did = (prefix: string) => (g: Got) => g.events.some((e) => e.startsWith(prefix));
  const rows: readonly [string, string, (g: Got) => boolean][] = [
    ["lighter", "flicked: the flame is lit (world.shop.lighterLit) or held to him (use.lighter.flame)", (g) => g.world.shop.lighterLit || did("use.lighter.")(g)],
    ["whiskey_bottle", "poured on him: hands.drink.vince", did("hands.drink.vince")],
    ["beer", "poured on him: hands.drink.vince", did("hands.drink.vince")],
    ["glass", "the drink thrown in his face: hands.drink.vince", did("hands.drink.vince")],
    // The roll is not worked at Vince: it is brought down on the table's rail (THE ROLL ON THE RAIL in `act` below).
    ["quarters", "brought down on the table's rail, the roll cracks: loose quarters are made, or use.quarters", (g) => g.quartersMade > 0 || did("use.quarters.")(g)],
    ["camera", "pointed and pressed: the flash (world.shop.flashTick)", (g) => g.world.shop.flashTick !== null],
    ["boombox", "play pressed: the tape plays (world.shop.boomboxPlaying, or use.boombox.play where the second closing stopped it)", (g) => g.world.shop.boomboxPlaying || did("use.boombox.play")(g)],
    ["hairspray", "sprayed at him: use.hairspray", did("use.hairspray.")],
    ["flare", "struck: it burns (world.shop.flare)", (g) => g.world.shop.flare !== null],
    ["extinguisher", "the pin pulled and squeezed: the blast (world.shop.blast, or use.extinguisher.blast.vince where the finger opened again)", (g) => g.world.shop.blast !== null || did("use.extinguisher.blast.vince")(g)],
    ["clippers", "switched on and run through his hair: use.clippers", did("use.clippers.")],
    ["tonic", "opened and shaken on his head: use.tonic", did("use.tonic.")],
  ];
  // NOT MET today: none. The marked rows of this list are made from it; while it is empty there is none.
  const notMet: Record<string, string> = {};
  // The quarters stood here. Until Dec 8, 2026 the mark said "nothing says a held thing struck the rail" and the row
  // worked the roll at Vince. The table does say it (its builder's print of Dec 8, 9:44 AM MT: `{ what: "struck",
  // id, at, speed, on: "rail" }` in world.things.happened), so the row brings the roll down on the rail (the lead's
  // B3816 (3a)) and what was not met was the shop's own: "the shop does not hear the table's row struck on rail".
  // SEEN FAILING so, with the mark off, Dec 8, 2026, 11:32 AM MT: "the roll of quarters struck the rail and nothing
  // came of it. The hand held the roll 104 of 150 ticks at the take and 122 of 122 while it was brought down on the
  // rail; the table's rows for it: struck on rail; the shop heard: nothing; loose quarters made: 0". The shop hears
  // the row now (src/shop/hears.ts, strikesHeard) and the row is plain.
  // The beer stood here ("the table gives a bought beer no drink … so it says no spill") until the table's 56e9a407
  // (the bought beer made full): the row passed under its mark on the join b9939e9f (MEASURED Dec 7, 2026, 3:49 PM
  // MT) and is a plain row now, as it was.
  // The glass and the camera stood here ("the hand does not hold a bought glass", "the hand does not hold the camera")
  // until the hands' 64e26756: both rows passed under their marks on the join 0d0d8acf (MEASURED Dec 7, 2026, 3:06 PM
  // MT) and are plain rows now, as they were.
  const act = (item: string, worked: (g: Got) => boolean) => {
    const n = nightByHands(`shop.buy:${item}`);
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, `the ${item} was not served in 2,400 ticks`).not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    const taken = play(n, 150, id, "left");
    if (item === "quarters") {
      // THE ROLL ON THE RAIL (kit/13-SHOP.md, section 5: "Crack the paper roll on the table edge"; the lead's B3816
      // (3a), Dec 8, 2026: "bring the roll to the rail in the row and hear the table's row"). The roll is at no man.
      const down = downOnTheRail(n, id!);
      const made = (night.set.shop.engine() as unknown as { looseQuartersMade?: number }).looseQuartersMade ?? 0;
      const said = `The hand held the roll ${taken.held} of 150 ticks at the take and ${down.held} of ${down.ticks} while it was brought down on the rail; the table's rows for it: ${down.tableRows.join(", ") || "none"}; the shop heard: ${down.heard.join(", ") || "nothing"}; loose quarters made: ${made}`;
      expect(down.tableRows, `the table wrote no row for the roll struck on the rail. ${said}`).toContain("struck on rail");
      expect(worked({ events: [...taken.heard, ...down.heard], world, quartersMade: made }), `the roll of quarters struck the rail and nothing came of it. ${said}`).toBe(true);
      expect([...taken.heard, ...down.heard].filter(onAMan).filter((e) => !e.startsWith("use.quarters.")), "the roll brought down on the rail raised events that are not its own").toEqual([]);
      return;
    }
    const eyes = eyesOf(world, "Vince");
    // A forearm short of his face, on the line from the player's own head.
    const head = world.hands.head.p;
    const d = Math.hypot(eyes[0] - head[0], eyes[1] - head[1], eyes[2] - head[2]);
    const short: Vec3 = AIMED.has(item) ? standOff(world, "Vince") : [eyes[0] + ((head[0] - eyes[0]) * 0.25) / d, eyes[1] + 0.05, eyes[2] + ((head[2] - eyes[2]) * 0.25) / d];
    // The clippers alone are run where the row says, "through his hair": at the top of his head as drawn (until
    // Dec 8, 2026, 0.15 m over world.men.Vince.head, the stand-in: B3339). A forearm short of his face they are
    // only near him, and since the lead's B3301 (4) clippers that are only near a man cut nothing: SEEN FAILING
    // there Dec 8, 12:44 AM MT with the mend in, "the clippers did nothing at the table … the shop heard: nothing".
    const at: Vec3 = item === "clippers" ? onDrawnHead(world, "Vince", [0, 0, 0], "top", 0) : short;
    n.leadAndWork("left", at, 40, 90, AIMED.has(item) ? "Vince" : undefined);
    const got = play(n, 300, id, "left");
    const quartersMade = (night.set.shop.engine() as unknown as { looseQuartersMade?: number }).looseQuartersMade ?? 0;
    expect(
      worked({ events: [...taken.heard, ...got.heard], world, quartersMade }),
      `the ${item} did nothing at the table. The hand held it ${taken.held} ticks at the take and ${got.held} of 300 while it was led and worked; the shop heard: ${got.heard.join(", ") || "nothing"}`,
    ).toBe(true);
    // Nothing is heard but the thing's own events (the lead's B2828): no pat of the hand that holds it, no other thing's use.
    const own = (e: string) => e.startsWith(`use.${item}.`) || (["whiskey_bottle", "beer", "glass"].includes(item) && e === "hands.drink.vince");
    expect([...taken.heard, ...got.heard].filter(onAMan).filter((e) => !own(e)), `the ${item} worked at Vince raised events that are not its own`).toEqual([]);
  };
  it.each(rows.filter(([item]) => !(item in notMet)))("%s, %s", (item, _what, worked) => act(item, worked));
  it.fails.each(rows.filter(([item]) => item in notMet).map(([item, what, worked]) => [item, what, notMet[item]!, worked] as const))("%s, %s: NOT MET (B2793): %s", (item, _what, _why, worked) => act(item, worked));

  // THE TABLE'S PART OF THE ROLL ON THE RAIL, held by itself: the marked row above is an expected failure, and an
  // expected failure passes whatever fails in it. This row is plain and says the roll was held and the table wrote
  // its row, so the marked row cannot stand for a roll that never reached the rail.
  it("quarters: the roll brought down on the table's rail by the hand that holds it: the table writes its own row, struck on rail", () => {
    const n = nightByHands("shop.buy:quarters");
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the quarters were not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    const taken = play(n, 150, id, "left");
    expect(taken.held, "the left hand never held the roll at the take").toBeGreaterThan(0);
    const down = downOnTheRail(n, id!);
    expect(down.tableRows, `the table's rows for the roll while it was brought down (held ${down.held} of ${down.ticks} ticks)`).toContain("struck on rail");
  });
  // WHAT COMES OF THE CRACK, held by itself (the hearing of Dec 8, 2026: src/shop/hears.ts, strikesHeard). The row
  // of the list above asks only that loose quarters were made; this one asks that one blow is one crack and that the
  // roll is spent by it.
  it("quarters: the roll cracked on the rail is heard once (by strike), the paper roll is sent away, the hand holds nothing, coins.break is asked for once, and the loose quarters lie still on the table", () => {
    const n = nightByHands("shop.buy:quarters");
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the quarters were not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    play(n, 150, id, "left");
    const had = new Set(world.things.list.map((t) => t.id));
    const heardBefore = night.set.shop.heardByHands().length;
    // The rail is struck as in downOnTheRail, then the night goes on 240 ticks more.
    const { world: w } = n;
    const t = w.things.list.find((x) => x.id === id)!;
    const wrist = w.hands.left.wrist.p;
    const d = Math.hypot(t.p[0], t.p[2]);
    const r = (TABLE.radius + TABLE.feltRadius) / 2;
    const top = TABLE.feltY + TABLE.railRise;
    const dx = (t.p[0] / d) * r - t.p[0];
    const dz = (t.p[2] / d) * r - t.p[2];
    n.leadTo("left", [wrist[0] + dx, wrist[1] + (top - 0.05 - t.p[1]), wrist[2] + dz], 16, 30, [wrist[0] + dx, wrist[1] + (top + 0.25 - t.p[1]), wrist[2] + dz]);
    const soundsBefore = world.sound.events.length;
    // The steps (counted from the lead's first) on which the table wrote its row, and on which the shop's list grew.
    const struck: number[] = [];
    const heardOn: number[] = [];
    for (let i = 0; i < 2 * 16 + 30 + 60 + 240; i++) {
      const heardSoFar = night.set.shop.heardByHands().length;
      night.engine.step(1);
      for (const h of world.things.happened) if (h.id === id && h.what === "struck" && h.on === "rail") struck.push(i);
      if (night.set.shop.heardByHands().length > heardSoFar) heardOn.push(i);
    }
    const heard = night.set.shop.heardByHands().slice(heardBefore);
    // world.sound.events is the night's whole log of sounds asked for: the rows added since the blow began.
    const coins = world.sound.events.slice(soundsBefore).filter((ev) => ev.id.startsWith("coins.")).map((ev) => ev.id);
    const said = `the table's rows struck on rail on steps ${struck.join(", ") || "none"}; the shop heard by hands: ${heard.map((h) => `${h.by} ${h.what}`).join(", ") || "nothing"}, on steps ${heardOn.join(", ") || "none"}`;
    expect(struck.length, `the table wrote no row for the roll. ${said}`).toBeGreaterThan(0);
    expect(heard.map((h) => `${h.by} ${h.what}`), said).toEqual(["strike quarters.crack_roll"]);
    expect(heardOn, `the crack is heard on the step of the table's first row. ${said}`).toEqual([struck[0]]);
    expect(world.things.list.find((x) => x.id === id)?.where, "the cracked paper roll").toBe("away");
    expect(world.hands.left.holds, "the hand that held the roll").toBeNull();
    expect(coins.filter((c) => c === "coins.break"), `the sounds of coins asked for: ${coins.join(", ") || "none"}`).toEqual(["coins.break"]);
    const quarters = world.things.list.filter((x) => !had.has(x.id) && x.kind === "quarter");
    const made = (night.set.shop.engine() as unknown as { looseQuartersMade?: number }).looseQuartersMade ?? 0;
    expect(made, "loose quarters the shop made").toBeGreaterThan(0);
    expect(quarters.length, "the quarters among the world's things are as many as the shop made").toBe(made);
    expect(quarters.filter((q) => q.where !== "table" || q.asleep !== true).map((q) => `${q.id} ${q.where}${q.asleep ? "" : " awake"}`), "quarters that do not lie still on the table 240 ticks on").toEqual([]);
  });
});

// Observe the player-facing result as well as the dispatched lines. A repeated
// act can get as far as the shop without a line, and a fine can be paid later.
const clipAccount = (world: World) => ({
  dollars: world.shop.card.dollars,
  temper: { ...world.shop.temper },
  hair: { ...world.shop.hair },
});
const clipWitness = (world: World, man: "Sal" | "Donnie") => {
  const start = clipAccount(world);
  const steps: number[] = [];
  let changedMoney = false;
  let fine = false;
  const observe = () => {
    const now = world.shop.temper[man];
    if (now !== (steps.at(-1) ?? start.temper[man])) steps.push(now);
    changedMoney ||= world.shop.card.dollars !== start.dollars;
    fine ||= !!world.things.owed?.some((o) => o.kind === "fine") || world.things.owedTaken?.kind === "fine";
  };
  const check = (why: string) => {
    expect(steps, why).toEqual([start.temper[man] + 1]);
    expect({ changedMoney, fine }, why).toEqual({ changedMoney: false, fine: false });
    expect(clipAccount(world), why).toEqual({
      ...start,
      temper: { ...start.temper, [man]: start.temper[man] + 1 },
      hair: man === "Donnie" ? { ...start.hair, donnieMustacheWhole: false } : start.hair,
    });
  };
  return { start, observe, check };
};

describe("the clippers' zone (the lead's B2818, 2)", () => {
  // The clippers are bought, served, taken by the left hand, led to a place at Donnie and switched on there. The
  // place is given on his head AS DRAWN (world.men.Donnie.headDrawn, the men's builder's 8ff99f92; the lead's
  // B3339), in the frame of his head's own file (DONNIE'S HEAD'S OWN PLACES above). Until Dec 8, 2026 it was given
  // from world.men.Donnie.mouth, the stand-in puppet's mouth: MEASURED Dec 8, 2026, 2:51 AM MT, 6,000 ticks of
  // night.later seed 1987, that point stands 27.9 to 337.5 mm from the middle of his mustache as drawn (111.9 mm
  // on tick 30).
  /** The row's own bar: at a cut of his mustache the middle of the clippers is no further than this from the box of his mustache as drawn, metres. */
  const CUT_AT_MUSTACHE_BAR_M = 0.06;
  // The independent bound: a 36 mm cutting edge on a 103 mm mesh drawn
  // 170 mm long. Subtract the transverse component to recover the distance
  // still to cover in the sagittal plane, then test the rounded end.
  const HALF_WIDTH_M = 0.17 * 18 / 103;
  const touchesMustache = ({ outM, sideM }: ReturnType<typeof mustacheGaps>) =>
    (outM ** 2 - sideM ** 2) / CUT_AT_MUSTACHE_BAR_M ** 2 + (sideM / HALF_WIDTH_M) ** 2 <= 1;
  /** Under his nose: on the middle of his face, at the middle height of his mustache there, this far before his upper lip. */
  const BEFORE_LIP_M = 0.03;
  const UNDER_NOSE: Vec3 = [0.0006, (-0.064 + -0.0762) / 2, DONNIE_UPPER_LIP.z + BEFORE_LIP_M];
  /** His forehead: the same place 0.1 m over the top of the box of his mustache. */
  const OVER_MUSTACHE_M = 0.1;
  const FOREHEAD: Vec3 = [UNDER_NOSE[0], DONNIE_MUSTACHE.max[1] + OVER_MUSTACHE_M, UNDER_NOSE[2]];
  const mm = (m: number) => (m * 1000).toFixed(0);
  /**
   * Where the left wrist is led so that the MIDDLE OF THE CLIPPERS it holds, not the wrist, comes to `to`: the
   * clippers stand off the wrist as the hand holds them (MEASURED Dec 8, 2026, 2:53 AM MT: the wrist led to under
   * his nose, the clippers 92 mm to his right of it and 41 mm under it), and the lead does not turn the wrist.
   */
  const wristFor = (world: World, to: Vec3): Vec3 => {
    const wrist = world.hands.more?.left?.real?.p;
    const held = world.hands.more?.left?.thing?.p;
    expect(wrist && held, "the left hand's real wrist and the place of the thing it holds (world.hands.more.left)").toBeTruthy();
    return [to[0] - (held![0] - wrist![0]), to[1] - (held![1] - wrist![1]), to[2] - (held![2] - wrist![2])];
  };
  // THE HAND FOLLOWS HIS HEAD (the lead's B9539 and B9549, Dec 16, 2026: "real moving contact for clippers, no
  // weaker checks"). Until then a row read the place on Donnie's head as drawn ONCE, before the lead, and led the
  // wrist to that place of the room and held it there. That held while he sat with one look through the row. Since
  // the dealer's hand takes the price before he reaches under (src/shop/buying.ts, B9264) the clippers are served
  // 567 ticks later (MEASURED Dec 16, 2026, 6:51 PM MT: born on tick 749, where they were on 182) and the rows run
  // inside the first hand, where his look goes between Sal and You and his head as drawn turns about 50 degrees
  // with it (MEASURED: yaw -96.3 on the row's tick 1098, -47.4 on 1180, -94.9 on 1222). SEEN FAILING Dec 16, 2026,
  // 6:47 PM MT, five rows: the wrist stood in the room and his head turned under the blade (the first row: his
  // mustache on tick 56, then his mullet on tick 67, the wrist not moved), or the place was read with his head one
  // way and come to with it the other (the row behind his neck: the clippers 188 mm to the side of the place asked).
  // A hand that means a place on a man's head goes with the head. A lead now KEEPS ITS PLACE ON HIS HEAD AS DRAWN:
  // before every tick the lead's places are read again from his head as it was drawn on the tick before, so the
  // hand is one tick behind him, as a hand that sees him is. The wrist's standing-off from the clippers is read
  // once, before the lead, as wristFor always read it; the wrist is not turned. Nothing of the man, the thing, the
  // shop's rule or what a row holds is changed; the row that stands still while he turns is the last of this block.
  /** Places of the node `donnie_head` a lead keeps: where it goes, and its way place and the far end of its shake when it has them. */
  interface Kept { to: Vec3; via?: Vec3; shake?: Vec3 }
  /**
   * Makes the lead `l` keep its places on Donnie's head as drawn. Returns what a row calls BEFORE EACH TICK: it
   * writes the lead's places for that tick and gives how far the place led to has moved in the room since the call
   * before, metres (the head's own going, which the wrist follows on top of the lead's).
   */
  const keptOnDonnie = (world: World, l: { to: Vec3; via?: Vec3; shake?: { to: Vec3; ticks: number } }, kept: Kept): (() => number) => {
    const wrist = world.hands.more?.left?.real?.p;
    const held = world.hands.more?.left?.thing?.p;
    expect(wrist && held, "the left hand's real wrist and the place of the thing it holds (world.hands.more.left)").toBeTruthy();
    const off: Vec3 = [held![0] - wrist![0], held![1] - wrist![1], held![2] - wrist![2]];
    const wristAt = (node: Vec3): Vec3 => {
      const p = onDrawnHead(world, "Donnie", donnieOwn(node));
      return [p[0] - off[0], p[1] - off[1], p[2] - off[2]];
    };
    let was: Vec3 = wristAt(kept.to);
    return () => {
      const to = wristAt(kept.to);
      const moved = Math.hypot(to[0] - was[0], to[1] - was[1], to[2] - was[2]);
      was = to;
      l.to = to;
      if (kept.via && l.via) l.via = wristAt(kept.via);
      if (kept.shake && l.shake) l.shake.to = wristAt(kept.shake);
      return moved;
    };
  };
  const clippersAtDonnie = (node: Vec3, where: string) => {
    const n = nightByHands("shop.buy:clippers");
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the clippers were not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    play(n, 150, id, "left");
    const to = onDrawnHead(world, "Donnie", donnieOwn(node));
    const follow = keptOnDonnie(world, n.leadAndWork("left", wristFor(world, to), 40, 90), { to: node });
    let seen = night.set.shop.dispatchedEvents().length;
    const cuts: { event: string; outM: number; told: string }[] = [];
    let headWent = 0;
    for (let k = 0; k < 300; k++) {
      headWent += follow();
      night.engine.step(1);
      const all = night.set.shop.dispatchedEvents();
      for (const e of all.slice(seen)) {
        if (!e.event.startsWith("use.clippers.")) continue;
        const p = world.hands.more?.left?.thing?.p ?? world.things.list.find((x) => x.id === id)!.p;
        const outM = outOfDonniesMustache(world, p);
        const mouth = world.men.Donnie.mouth;
        cuts.push({ event: e.event, outM, told: `${e.event} on tick ${k + 1}, the clippers at (${inDonniesNode(world, p).map((v) => v.toFixed(3)).join(", ")}) of his head's own file, ${mm(outM)} mm outside the box of his mustache as drawn${mouth ? ` (${mm(Math.hypot(p[0] - mouth[0], p[1] - mouth[1], p[2] - mouth[2]))} mm from the stand-in mouth)` : ""}` });
      }
      seen = all.length;
    }
    const told = `the clippers led to (${to.map((v) => v.toFixed(3)).join(", ")}) as his head stood before the lead and kept on that place of his head as drawn (it went ${mm(headWent)} mm in the room in the row's 300 ticks), ${where}: (${node.map((v) => v.toFixed(4)).join(", ")}) of his head's own file; the shop heard: ${cuts.map((c) => c.told).join("; ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    return { cuts, told, world };
  };

  // THE ROW OF B2818 (2). It stood marked NOT MET with its place given from the table's eyes of the layout, then
  // (Dec 7, 2026, 11:05 PM MT) passed with the place given from the stand-in mouth and the zone read within
  // MUSTACHE_REACH_M of that mouth. The place is now under his nose AS DRAWN.
  // SEEN FAILING Dec 8, 2026, 2:55 AM MT, with the zone still read from the stand-in mouth: "the shop heard:
  // use.clippers.mullet.donnie on tick 56, the clippers ... 50 mm outside the box of his mustache as drawn (187 mm
  // from the stand-in mouth)"; the row below red with it (the mullet alone, 56 mm outside the box).
  // The box's growth is held on both sides: SEEN FAILING Dec 8, 2026, 2:56 AM MT with it tried at 0.03 (this row:
  // the hands hold the clippers 50 mm before the box, no nearer) and at 0.12 (the forehead's row, 97 mm outside
  // the box; and the row below, a cut further off than its bar).
  it("the clippers run under Donnie's nose as drawn cut his mustache: the zone is read from where the hand runs them on his head as drawn (world.men.Donnie.headDrawn, B3339)", () => {
    const got = clippersAtDonnie(UNDER_NOSE, `${BEFORE_LIP_M} m before his upper lip, under his nose`);
    expect(got.cuts.map((c) => c.event), got.told).toEqual(["use.clippers.mustache.donnie"]);
    expect(got.cuts.every((c) => c.outM <= CUT_AT_MUSTACHE_BAR_M), `${got.told}; the row's bar ${CUT_AT_MUSTACHE_BAR_M} m`).toBe(true);
  });
  // RUNNING CLIPPERS BROUGHT IN. Switched on once over the player's own lap, at no man, then led under his nose
  // with no finger moved. SEEN FAILING Dec 7, 2026, 11:07 PM MT with the zone read only on the tick they come to
  // him: the mullet alone, cut 0.4 m off (HEAD_REACH_M from his eyes of the layout), and never the mustache.
  it("clippers already running, brought under Donnie's nose as drawn, cut his mustache when they come to it (world.men.Donnie.headDrawn, B3339)", () => {
    const n = nightByHands("shop.buy:clippers");
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the clippers were not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    play(n, 150, id, "left");
    const head = world.hands.head.p;
    n.leadAndWorkOnce("left", [head[0] - 0.15, head[1] - 0.3, head[2] - 0.3], 30, 30);
    const on = play(n, 2 * 30 + 30 + 10, id, "left");
    const to = onDrawnHead(world, "Donnie", donnieOwn(UNDER_NOSE));
    const follow = keptOnDonnie(world, n.leadTo("left", wristFor(world, to), 60, 60), { to: UNDER_NOSE });
    let seen = night.set.shop.dispatchedEvents().length;
    const cuts: { event: string; outM: number; told: string }[] = [];
    let headWent = 0;
    for (let k = 0; k < 2 * 60 + 60 + 60; k++) {
      headWent += follow();
      night.engine.step(1);
      const all = night.set.shop.dispatchedEvents();
      for (const e of all.slice(seen)) {
        if (!e.event.startsWith("use.clippers.")) continue;
        const p = world.hands.more?.left?.thing?.p ?? world.things.list.find((x) => x.id === id)!.p;
        const outM = outOfDonniesMustache(world, p);
        cuts.push({ event: e.event, outM, told: `${e.event} on the lead's tick ${k + 1}, the clippers ${mm(outM)} mm outside the box of his mustache as drawn` });
      }
      seen = all.length;
    }
    const told = `switched on over the lap, the shop heard: ${on.heard.join(", ") || "nothing"}; then the clippers led in 60 ticks to (${to.map((v) => v.toFixed(3)).join(", ")}) as his head stood before the lead and kept on that place of his head as drawn (it went ${mm(headWent)} mm in the room in the row's ticks), under his nose as drawn; the shop heard: ${cuts.map((c) => c.told).join("; ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    expect(on.heard.filter(onAMan), told).toEqual([]);
    expect(cuts.map((c) => c.event), told).toContain("use.clippers.mustache.donnie");
    expect(cuts.filter((c) => c.event === "use.clippers.mustache.donnie").every((c) => c.outM <= CUT_AT_MUSTACHE_BAR_M), `${told}; the row's bar ${CUT_AT_MUSTACHE_BAR_M} m`).toBe(true);
  });
  // A HAND THAT SHAKES ON THE EDGE (the lead's B3482, Dec 8, 2026: "running clippers that cross the edge between his
  // mustache and his mullet six times in 30 ticks; print how many buzzes are raised and their spacing in ticks
  // beside the page's own rule for raising one sound again"). The edge is the top of the box of his mustache grown
  // by the row's own 0.06 m; the clippers are led to SHAKE_M under it, before his face, and shaken to SHAKE_M over
  // it and back three times, 5 ticks each way. THE PAGE HOLDS NO RULE FOR RAISING THIS SOUND AGAIN (STATED Dec 8,
  // 2026, by reading kit/12-SOUND.md, kit/13-SHOP.md and sound/sounds.json: clip.buzz is a row of kind `loop`,
  // "while the clippers run", and clip.cut a `loop`, "while the clippers are in hair"; neither page gives a gap
  // between two raisings of one sound; kit/11-TALK.md's rule 7, talk.betweenCausesSeconds, is of lines, not of
  // sounds). So the count of buzzes is PRINTED and holds no bar. What the row holds: its own premise (six
  // crossings inside 30 ticks by its own measure), each part cut once and no more, and nothing else heard of the
  // clippers but use.clippers.skin.donnie.
  /** Running clippers, switched on over the lap, shaken across the edge between Donnie's mustache and his mullet six times in 30 ticks: what the shop said and what it asked the sound for. */
  const shaken = () => {
    const SHAKE_M = 0.03;
    const LEG_TICKS = 5;
    const n = nightByHands("shop.buy:clippers");
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the clippers were not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    play(n, 150, id, "left");
    const head = world.hands.head.p;
    const logBefore = world.sound.events.length;
    n.leadAndWorkOnce("left", [head[0] - 0.15, head[1] - 0.3, head[2] - 0.3], 30, 30);
    const on = play(n, 2 * 30 + 30 + 10, id, "left");
    const edgeY = DONNIE_MUSTACHE.max[1] + CUT_AT_MUSTACHE_BAR_M;
    const underNode: Vec3 = [UNDER_NOSE[0], edgeY - SHAKE_M, UNDER_NOSE[2]];
    const overNode: Vec3 = [UNDER_NOSE[0], edgeY + SHAKE_M, UNDER_NOSE[2]];
    const under = onDrawnHead(world, "Donnie", donnieOwn(underNode));
    const over = onDrawnHead(world, "Donnie", donnieOwn(overNode));
    const COME = 60;
    const follow = keptOnDonnie(world, n.leadAndShake("left", wristFor(world, under), COME, 6 * LEG_TICKS, { to: wristFor(world, over), ticks: LEG_TICKS }), { to: underNode, shake: overNode });
    let seen = night.set.shop.dispatchedEvents().length;
    const soundsBefore = night.set.shop.engine().sounds.length;
    const tickBefore = world.tick;
    const said: { event: string; tick: number }[] = [];
    /** The lead's ticks on which the clippers, by the row's own measure, went from at his mustache to not at it or back. */
    const crossings: number[] = [];
    /** Of those, the ones on which the clippers' height in his head's own file went from one side of the edge to the other; and the two heights of each crossing. */
    const acrossEdge: number[] = [];
    const heights: string[] = [];
    let wasY = NaN;
    let was: boolean | null = null;
    let lowY = Infinity;
    let highY = -Infinity;
    for (let k = 0; k < 2 * COME + 6 * LEG_TICKS + 60; k++) {
      follow();
      night.engine.step(1);
      const p = world.hands.more?.left?.thing?.p ?? world.things.list.find((x) => x.id === id)!.p;
      const shaken = k >= COME - 1 && k < COME + 6 * LEG_TICKS + LEG_TICKS;
      if (shaken) {
        const at = pastDonniesMustache(world, p) <= CUT_AT_MUSTACHE_BAR_M;
        const y = inDonniesNode(world, p)[1];
        lowY = Math.min(lowY, y);
        highY = Math.max(highY, y);
        if (was !== null && at !== was) {
          crossings.push(k + 1);
          if ((wasY - edgeY) * (y - edgeY) < 0) acrossEdge.push(k + 1);
          heights.push(`tick ${k + 1}: y ${mm(wasY)} to ${mm(y)} mm, ${(wasY - edgeY) * (y - edgeY) < 0 ? "across the edge" : "not across the edge (out of the mustache's box by another face)"}`);
        }
        wasY = y;
        was = at;
      }
      const all = night.set.shop.dispatchedEvents();
      for (const e of all.slice(seen)) if (e.event.startsWith("use.clippers.")) said.push({ event: e.event, tick: k + 1 });
      seen = all.length;
    }
    const rang = night.set.shop.engine().sounds.slice(soundsBefore).filter((x) => x.id === "clip.buzz" || x.id === "clip.cut").map((x) => ({ id: x.id, source: x.source, tick: x.tick - tickBefore }));
    const buzzes = rang.filter((x) => x.id === "clip.buzz" && x.source === "Donnie").map((x) => x.tick);
    const spacing = buzzes.slice(1).map((t, i) => t - buzzes[i]!);
    const asked = world.sound.events.slice(logBefore).filter((e) => e.id === "clip.buzz").map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key, source: e.source }));
    const told = `switched on over the lap, the shop heard: ${on.heard.join(", ") || "nothing"}; then led in ${COME} ticks to ${mm(SHAKE_M)} mm under the edge (the top of his mustache's box and ${CUT_AT_MUSTACHE_BAR_M} m), shaken to ${mm(SHAKE_M)} mm over it and back three times, ${LEG_TICKS} ticks each way, and led back; the clippers went from y ${mm(lowY)} to ${mm(highY)} mm of his head's own file (the edge at ${mm(edgeY)}); by the row's own measure they crossed the edge on the lead's ticks ${crossings.join(", ") || "none"}; the shop said: ${said.map((x) => `${x.event} on tick ${x.tick}`).join(", ") || "nothing"}; the sounds it asked for: ${rang.map((x) => `${x.id} from ${x.source} on tick ${x.tick}`).join(", ") || "none"}; BUZZES from Donnie: ${buzzes.length}${spacing.length ? `, the gaps between them ${spacing.join(", ")} ticks` : ""}; in the sound's log (world.sound.events) since before the switch-on: ${asked.map((x) => `clip.buzz ${x.action} on tick ${x.tick}, loop ${x.loop}, key ${x.key}, from ${x.source}`).join("; ") || "no clip.buzz row"}`;
    console.log(`MEASURED ${told}`);
    console.log(`MEASURED the heights of the clippers at each crossing, the edge at ${mm(edgeY)} mm: ${heights.join("; ")}`);
    return { on, crossings, acrossEdge, said, asked, told };
  };
  // B11140 (Dec 17, 2026): over the top edge of his mustache is his nose, and it is his skin (src/shop/hairmap.json:
  // no hair of his before his ears under his brow). The old arc is kept as a transition row: his mustache is cut once,
  // his skin is heard over the edge, and his mullet is NOT cut there. Until then this row held his mullet cut once.
  it("running clippers shaken across the top edge of Donnie's mustache six times in 30 ticks cut his mustache once; over the edge is the skin of his face: his mullet is not cut (B11140; the old arc, kept as a transition)", () => {
    const { on, acrossEdge, said, told } = shaken();
    expect(on.heard.filter(onAMan), told).toEqual([]);
    // THE SHAKE'S OWN CROSSINGS: the ticks on which the clippers' height went from one side of the edge to the other.
    // Until Dec 16, 2026 the row took every change of "at his mustache" up to the lead's tick 92 for one. The hand led
    // away leaves the mustache's box by another face, well under the edge (MEASURED Dec 16, 2026: tick 95, y -42.9 to
    // -48.4 mm, the edge at -1.2); with the hands' drawn head port that comes on tick 92 (the hands' reader, STATED)
    // and was counted as a seventh. It is no crossing of the edge, on whichever tick it falls.
    const crossings = acrossEdge;
    expect(crossings.length, told).toBe(6);
    expect(crossings[5]! - crossings[0]!, told).toBeLessThanOrEqual(30);
    const events = said.map((x) => x.event);
    expect(events.filter((e) => e === "use.clippers.mustache.donnie").length, told).toBe(1);
    expect(events.filter((e) => e === "use.clippers.mullet.donnie").length, told).toBe(0);
    expect(events.filter((e) => e === "use.clippers.skin.donnie").length, told).toBeGreaterThanOrEqual(1);
    expect(events.filter((e) => e !== "use.clippers.mustache.donnie" && e !== "use.clippers.skin.donnie"), told).toEqual([]);
  });
  // ONE VOICE FOR THE CLIPPERS (the lead's B3517 (5), Dec 8, 2026, by the sound's owner's rule of 3:40 AM MT). Before:
  // each crossing that cut nothing more asked for clip.buzz again, from the man, with no key and no loop: five rows
  // in 20 ticks, five voices stacked, each played its file once and ended (his measure: +7 dB against one voice).
  it("the same shake asks for clip.buzz ONCE: one play row in the sound's log, with loop, under the key clip.buzz, written at the switch-on; no crossing asks again and nothing stops it while they run (B3517 (5))", () => {
    const { crossings, asked, told } = shaken();
    expect(crossings.length, told).toBeGreaterThanOrEqual(5);
    const plays = asked.filter((x) => x.action === "play");
    expect(plays.length, told).toBe(1);
    expect(plays[0], told).toMatchObject({ loop: true, key: "clip.buzz" });
    expect(plays[0]!.tick, `${told}; the one play row is to be written at the switch-on, before the lead to his face`).toBeLessThan(0);
    expect(asked.filter((x) => x.action !== "play"), told).toEqual([]);
  });
  // THE VOICE ENDS (the lead's B3517 (5)): "a stop row under that key when they are switched off, dropped or cleared";
  // "after switch-off, drop and clear a stop row is written and no clip.buzz play row is left open". The clippers
  // are bought, served, taken by the left hand and switched on once over the lap, as in the rows above; then they
  // are ended one way. "Cleared" is read two ways: the night begins anew (the engine's onNewNight, as the shop's
  // system calls it on night_started), and the shop's own loose clippers are gone (taken off, given, confiscated).
  const ENDS = [
    ["switched off: the index finger closes on them once more", "off"],
    ["dropped: the hand puts them down on the table where they were served", "put"],
    ["cleared: the night begins anew (the engine's onNewNight)", "night"],
    ["cleared: the shop's loose clippers are gone (buying.looseItems holds none)", "gone"],
  ] as const;
  it.each(ENDS)("running clippers %s: a stop row is written under the key clip.buzz and no clip.buzz play row is left open (B3517 (5))", (_name, way) => {
    const n = nightByHands("shop.buy:clippers");
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the clippers were not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    const served = world.things.list.find((x) => x.id === id)!.p;
    const servedAt: [number, number] = [served[0], served[2]];
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    play(n, 150, id, "left");
    const head = world.hands.head.p;
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    n.leadAndWorkOnce("left", [head[0] - 0.15, head[1] - 0.3, head[2] - 0.3], 30, 30);
    play(n, 2 * 30 + 30 + 10, id, "left");
    const engine = night.set.shop.engine();
    if (way === "off") n.leadAndWorkOnce("left", [head[0] - 0.15, head[1] - 0.3, head[2] - 0.3], 30, 30);
    else if (way === "put") hands.add([{ do: "put", hand: "left", at: servedAt }, { do: "rest", hand: "left" }]);
    else if (way === "night") engine.onNewNight();
    else engine.buying.looseItems.length = 0;
    const ended = play(n, 300, id, "left");
    const rows = world.sound.events.slice(logBefore).filter((e) => e.id === "clip.buzz" || e.key === "clip.buzz").map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    let open = 0;
    for (const r of rows) open = r.action === "play" ? open + 1 : r.action === "stop" ? 0 : open;
    const told = `in the sound's log since before the switch-on: ${rows.map((r) => `clip.buzz ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || "no clip.buzz row"}; play rows left open at the end: ${open}; after the end was asked the left hand held the clippers on ${ended.held} of 300 ticks`;
    console.log(`MEASURED (${way}) ${told}`);
    expect(rows.map((r) => r.action), told).toEqual(["play", "stop"]);
    expect(rows[1], told).toMatchObject({ key: "clip.buzz" });
    expect(rows[1]!.tick, told).toBeGreaterThan(rows[0]!.tick);
    expect(open, told).toBe(0);
    if (way === "put") expect(ended.held, `${told}; the hand is to have let go of them`).toBeLessThan(300);
  });
  // NO CUT BEFORE THE BLADE IS AT THE HAIR (the lead's B3301 (4), Dec 8, 2026: "a cut that sounds before the blade is
  // at the hair is a thing he did not do"). The clippers are switched on once over the player's own lap, then led,
  // no finger moved, to a place `pastTop` metres past the top of the man's head AS DRAWN, along the head's own up,
  // and back. The measure is how far past the skin of that head the clippers stand, along the line from its
  // middle. (Until Dec 8, 2026 Vince's and Donnie's place was given from world.men.<man>.head, the stand-in, with a
  // bar of 0.19 m from it: B3339.)
  /** The row's own bar for a head as drawn: at a cut the clippers stand inside its ellipsoid grown by this, metres. */
  const CUT_AT_DRAWN_HAIR_BAR_M = 0.06;
  /** Where the rows lead the wrist: metres past the top of the man's head as drawn. */
  const CROWN_PAST_TOP_M = 0;
  const runningClippersTo = (man: Man, pastTop: number, fromOverM: number | null = null, led: "wrist" | "middle" | "grey" = "wrist") => {
    const salsGrey = led === "grey";
    const n = nightByHands("shop.buy:clippers");
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the clippers were not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    play(n, 150, id, "left");
    const head = world.hands.head.p;
    n.leadAndWorkOnce("left", [head[0] - 0.15, head[1] - 0.3, head[2] - 0.3], 30, 30);
    const on = play(n, 2 * 30 + 30 + 10, id, "left");
    // `salsGrey` (B11140): the clippers' middle is led to the measured place of Sal's grey behind his ear, from 0.3 m
    // out of it and back the same way.
    // `led` "middle" (B11140): the MIDDLE OF THE CLIPPERS, not the wrist, is led to the place (the clippers stand
    // off the wrist, and a wrist led to the top of Vince's head brings them to his brow, his skin).
    const mid = (p: Vec3): Vec3 => (led === "middle" ? leftWristFor(world, p) : p);
    const to = salsGrey ? leftWristFor(world, onDrawnHead(world, "Sal", salsGreyOwn(world, 0))) : mid(onDrawnHead(world, man, [0, 0, 0], "top", pastTop));
    // `fromOverM`: the wrist comes down on his crown from that far over the top of his head as drawn, and goes
    // back the same way, so that the clippers pass no other part of him.
    const ticks = fromOverM === null && !salsGrey ? 60 : 120;
    n.leadTo("left", to, ticks, 60, salsGrey ? leftWristFor(world, onDrawnHead(world, "Sal", salsGreyOwn(world, 0.3))) : fromOverM === null ? undefined : mid(onDrawnHead(world, man, [0, 0, 0], "top", fromOverM)));
    const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
    const soundFrom = world.sound.events.length;
    const tickFrom = world.tick;
    let seen = night.set.shop.dispatchedEvents().length;
    const cuts: { event: string; tick: number; fromHairM: number; within: boolean; fromEyesM: number; own: Vec3 }[] = [];
    const hairExits: number[] = [];
    let touchingHair = false;
    let nearest = Infinity;
    /** How far the clippers stand from his hair, metres, and whether that is within the row's own bar. */
    const fromHair = (p: readonly number[]): { m: number; within: boolean; own: Vec3 } => {
      const h = world.men[man].headDrawn!;
      const d = rot([-h.q[0], -h.q[1], -h.q[2], h.q[3]], [p[0]! - h.p[0], p[1]! - h.p[1], p[2]! - h.p[2]]);
      const k = Math.hypot(d[0] / h.halfM[0], d[1] / h.halfM[1], d[2] / h.halfM[2]);
      const grown = Math.hypot(d[0] / (h.halfM[0] + CUT_AT_DRAWN_HAIR_BAR_M), d[1] / (h.halfM[1] + CUT_AT_DRAWN_HAIR_BAR_M), d[2] / (h.halfM[2] + CUT_AT_DRAWN_HAIR_BAR_M));
      return { m: k > 0 ? Math.hypot(d[0], d[1], d[2]) * (1 - 1 / k) : -Math.min(...h.halfM), within: grown <= 1, own: d };
    };
    for (let k = 0; k < 2 * ticks + 60 + 60; k++) {
      night.engine.step(1);
      const p = world.hands.more?.left?.thing?.p ?? world.things.list.find((x) => x.id === id)!.p;
      const { m: fromHairM, within, own } = fromHair(p);
      // Observe Donnie's hair even on ticks with no new shop event. His cheek
      // can be in reach after the blade has already stopped cutting the mullet.
      if (man === "Donnie") {
        const node = inDonniesNode(world, p);
        const fromMullet = Math.hypot(...node.map((v, i) => Math.max(DONNIE_HAIR.min[i]! - v, 0, v - DONNIE_HAIR.max[i]!)));
        const inHair = touchesMustache(mustacheGaps(world, p)) ||
          fromMullet <= CUT_AT_MULLET_BAR_M ||
          (within && hairAt("Donnie", "hair", own, world.men.Donnie.headDrawn!.halfM));
        if (touchingHair && !inHair) hairExits.push(world.tick - tickFrom);
        touchingHair = inHair;
      }
      nearest = Math.min(nearest, fromHairM);
      const all = night.set.shop.dispatchedEvents();
      for (const e of all.slice(seen)) {
        if (!e.event.startsWith("use.clippers.")) continue;
        cuts.push({ event: e.event, tick: e.dispatchedTick - tickFrom + 1, fromHairM, within, fromEyesM: far(p, eyesOf(world, man)), own: [own[0], own[1], own[2]] });
      }
      seen = all.length;
    }
    const mm = (m: number) => (m * 1000).toFixed(0);
    const told = `switched on over the lap, the shop heard: ${on.heard.join(", ") || "nothing"}; then led in ${ticks} ticks${fromOverM === null ? "" : ` by way of ${fromOverM} m over the top of his head as drawn`} to (${to.map((v) => v.toFixed(3)).join(", ")}), ${pastTop} m past the top of ${man}'s head as drawn, and back; the clippers came at nearest ${mm(nearest)} mm from the skin of his head as drawn (under 0: inside it); the shop heard: ${cuts.map((c) => `${c.event} on the lead's tick ${c.tick}, the clippers ${mm(c.fromHairM)} mm from the skin of his head as drawn and ${mm(c.fromEyesM)} mm from his eyes of the layout, at (${c.own.map(mm).join(", ")}) mm of his head's own axes`).join("; ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    // The cut's voice in the sound's log, by the lead's tick (as `cuts`).
    const cutSound = world.sound.events.slice(soundFrom).filter((e) => e.id === "clip.cut").map((e) => ({ action: e.action, tick: e.tick - tickFrom + 1, loop: e.loop, key: e.key }));
    const toldSound = `led in ${ticks} ticks to ${salsGrey ? "his grey" : "his crown"}, held there 60 ticks, led back in ${ticks}; the shop heard ${cuts.map((c) => `${c.event} on the lead's tick ${c.tick}`).join(", ") || "no cut"}; in the sound's log: ${cutSound.map((r) => `clip.cut ${r.action} on the lead's tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || "no clip.cut row"}`;
    const motor = world.sound.events.filter((e) => e.id === "clip.buzz");
    expect(motor.map((e) => [e.action, e.key, e.loop]), toldSound).toEqual([["play", "clip.buzz", true]]);
    return { on, cuts, nearest, told, cutSound, toldSound, ticks, world, hairExits };
  };
  // SEEN FAILING Dec 8, 2026, 12:44 AM MT, each man, before the mend: a cut was heard when the clippers came within
  // HEAD_REACH_M (0.4 m) of his eyes of the layout, 442 mm (Donnie), 416 mm (Vince) and 399 mm (Sal) from the middle
  // of his built head. After: 183, 180 and 183 mm, by a STAND-IN (within 0.19 m of world.men.<man>.head).
  // The reach is held on both sides: SEEN FAILING Dec 8, 2026, 12:56 AM MT with CLIPPERS_BLADE_M tried at 0.3 (a
  // cut further off than the row's bar) and at -0.1 (the clippers never within the reach: no cut).
  // Sal's hair is on his head AS DRAWN since B3370 (SEEN FAILING Dec 8, 2026, 1:25 AM MT, the stand-in's row with
  // his hair read on his head as drawn: two cuts, the first 298 mm from the middle of his built head).
  // Vince's and Donnie's too since the men's builder's 8ff99f92 writes theirs (B3339): SEEN FAILING Dec 8, 2026,
  // 2:33 AM MT, the stand-in's row of each with that branch under the shop's (led to 0.15 m over
  // world.men.<man>.head; the cut heard at the skin of his head as drawn, not within 0.19 m of the stand-in).
  // Donnie's row comes down on his crown from 0.3 m over it: led straight from the lap the clippers pass his
  // mustache on the way (the row after this one).
  // B11140 (Dec 17, 2026), MEASURED TARGETS: each crown is come down on from 0.3 m over it, so that the clippers pass
  // no other part of him (Vince's and Sal's rows were led straight from the lap and passed his face: the rows
  // after these keep that arc). The top of Sal's head is his bald top (use.clippers.bald.sal, B11136): his grey is
  // the row after.
  it.each([
    ["Donnie", "use.clippers.mullet.donnie", 0.3],
    ["Vince", "use.clippers.hair.vince", 0.3],
    ["Sal", "use.clippers.bald.sal", 0.3],
  ] as const)("running clippers brought to %s's crown as drawn cut nothing until the blade (CLIPPERS_BLADE_M) reaches the skin of his head as drawn, and then cut it once: %s", (man, event, fromOverM) => {
    const got = runningClippersTo(man, CROWN_PAST_TOP_M, fromOverM, man === "Donnie" ? "wrist" : "middle");
    expect(got.on.heard.filter(onAMan), got.told).toEqual([]);
    expect(got.cuts.map((c) => c.event), got.told).toEqual([event]);
    // The row's own bar: at a cut the middle of the clippers is inside his head as drawn grown by 0.06 m.
    expect(got.cuts.every((c) => c.within), `${got.told}; the row's bar ${CUT_AT_DRAWN_HAIR_BAR_M} m past the skin of his head as drawn`).toBe(true);
    if (man === "Sal") expect(got.world.shop.hair.salSidesCut, `${got.told}; his bald top is no hair: the grey is whole`).toBe(false);
  });
  // MEASURED Dec 17, 2026, 6:46 PM MT: the grey is cut on the lead's tick 103 with the clippers at (171, 157, -89) mm
  // of his head's own axes; held there, the arm of the seat runs the blade on to (145, 170, -94) mm, his bare scalp
  // over the grey, on tick 117, and the shop hears his skin there (use.clippers.skin.sal). The seat's arm reaches
  // the fore edge of his grey and holds it 14 ticks. STATED: how far a player in a headset reaches is UNKNOWN.
  it("B11140: running clippers brought to Sal's grey behind his ear (a measured place, src/shop/hairmap.json) cut nothing until the blade reaches the skin of his head as drawn, and then cut the grey, first and once: use.clippers.sides.sal; run on to his scalp over it they are heard on his skin and cut nothing more", () => {
    const got = runningClippersTo("Sal", CROWN_PAST_TOP_M, null, "grey");
    expect(got.on.heard.filter(onAMan), got.told).toEqual([]);
    expect(got.cuts[0]?.event, got.told).toBe("use.clippers.sides.sal");
    expect(got.cuts.map((c) => c.event).filter((e) => e !== "use.clippers.skin.sal"), got.told).toEqual(["use.clippers.sides.sal"]);
    expect(got.cuts.every((c) => c.within), `${got.told}; the row's bar ${CUT_AT_DRAWN_HAIR_BAR_M} m past the skin of his head as drawn`).toBe(true);
    expect(got.world.shop.hair.salSidesCut, got.told).toBe(true);
  });
  // THE OLD ARCS, KEPT AS TRANSITIONS (B11140). Led straight from the lap to his crown the clippers pass his face:
  // the shop hears his skin there (use.clippers.skin.<man>) and cuts nothing, and then what is at his crown.
  // Until B11140 Vince's hair was cut at his temple, 58 mm from the skin, on the lead's tick 53 (MEASURED).
  it.each([
    ["Vince", ["use.clippers.skin.vince", "use.clippers.hair.vince"]],
    ["Sal", ["use.clippers.skin.sal", "use.clippers.bald.sal"]],
  ] as const)("B11140, the old arc: running clippers led straight from the lap to %s's crown as drawn pass his face on the way: the shop hears %j, in that order, each once, and his skin cuts no hair", (man, events) => {
    const got = runningClippersTo(man, CROWN_PAST_TOP_M);
    expect(got.on.heard.filter(onAMan), got.told).toEqual([]);
    expect(got.cuts.map((c) => c.event), got.told).toEqual([...events]);
    expect(got.cuts.every((c) => c.within), `${got.told}; the row's bar ${CUT_AT_DRAWN_HAIR_BAR_M} m past the skin of his head as drawn`).toBe(true);
    if (man === "Sal") expect(got.world.shop.hair.salSidesCut, `${got.told}; neither his face nor his bald top is hair: the grey is whole`).toBe(false);
  });
  // THE CUT'S VOICE (the lead's B3537 (3): "what the list names a loop is one looped voice with a key, and a stop row
  // when its source stops"; sound/sounds.json, clip.cut: kind loop, "while the clippers are in hair"). The same lead
  // as the rows above: to his crown, held there 60 ticks, and back. The row's own bars: the voice begins at the cut
  // and is not stopped while the wrist is held at his crown (no stop row before the lead's tick `ticks` + 60), and
  // it is stopped by the time the wrist is back over the lap (the lead's tick 2 x `ticks` + 60).
  // B11140: Vince's crown is come down on from over it, as Donnie's. Sal's crown is his bald top, no hair and no
  // cut's voice (the row after); his hair's row is led to the measured place of his grey behind his ear.
  it("B11140: running clippers brought down on Sal's bald top and away again: use.clippers.bald.sal once, and no clip.cut row in the sound's log (bare scalp is no hair)", () => {
    const got = runningClippersTo("Sal", CROWN_PAST_TOP_M, 0.3, "middle");
    console.log(`MEASURED (Sal's bald top) ${got.toldSound}`);
    expect(got.cuts.map((c) => c.event), got.toldSound).toEqual(["use.clippers.bald.sal"]);
    expect(got.cutSound, got.toldSound).toEqual([]);
  });
  it.each([
    ["Donnie", 0.3, "wrist"],
    ["Vince", 0.3, "middle"],
  ] as const)("running clippers brought to %s's crown as drawn and away again: clip.cut is one play row with loop and a key at the cut, and a stop row under that key when the clippers have left his hair (B3537 (3))", (man, fromOverM, led) => {
    const got = runningClippersTo(man, CROWN_PAST_TOP_M, fromOverM, led);
    console.log(`MEASURED (${man}) ${got.toldSound}`);
    expect(got.cuts.length, got.toldSound).toBe(1);
    expect(got.cutSound.map((r) => r.action), got.toldSound).toEqual(["play", "stop"]);
    const [begun, ended] = got.cutSound;
    expect(begun!.loop, got.toldSound).toBe(true);
    expect(typeof begun!.key, got.toldSound).toBe("string");
    expect(ended!.key, got.toldSound).toBe(begun!.key);
    expect(begun!.tick, got.toldSound).toBe(got.cuts[0]!.tick);
    expect(ended!.tick, `${got.toldSound}; the wrist is held at his crown until the lead's tick ${got.ticks + 60}`).toBeGreaterThanOrEqual(got.ticks + 60);
    expect(ended!.tick, `${got.toldSound}; the wrist is back over the lap on the lead's tick ${2 * got.ticks + 60}`).toBeLessThanOrEqual(2 * got.ticks + 60);
  });
  // SAL'S GREY (B11140): the same voice at the measured place of his grey. It begins at the cut of the grey and is
  // stopped when the clippers have left his hair: where the arm of the seat runs the blade on to his bare scalp over
  // the grey (the shop hears his skin there; the stop row is on that tick, the motor running on), or, if it holds
  // the blade in the grey, when the wrist is led away as the rows above.
  it("B11140: running clippers brought to Sal's grey behind his ear and away again: clip.cut is one play row with loop and a key at the cut of the grey, and a stop row under that key when the clippers have left his hair, on to his scalp or away; clip.buzz is not stopped", () => {
    const got = runningClippersTo("Sal", CROWN_PAST_TOP_M, null, "grey");
    console.log(`MEASURED (Sal's grey) ${got.toldSound}`);
    expect(got.cuts[0]?.event, got.toldSound).toBe("use.clippers.sides.sal");
    expect(got.cuts.map((c) => c.event).filter((e) => e !== "use.clippers.skin.sal"), got.toldSound).toEqual(["use.clippers.sides.sal"]);
    expect(got.cutSound.map((r) => r.action), got.toldSound).toEqual(["play", "stop"]);
    const [begun, ended] = got.cutSound;
    expect(begun!.loop, got.toldSound).toBe(true);
    expect(typeof begun!.key, got.toldSound).toBe("string");
    expect(ended!.key, got.toldSound).toBe(begun!.key);
    expect(begun!.tick, got.toldSound).toBe(got.cuts[0]!.tick);
    const onSkin = got.cuts.find((c) => c.event === "use.clippers.skin.sal");
    if (onSkin) expect(ended!.tick, got.toldSound).toBe(onSkin.tick);
    else expect(ended!.tick, `${got.toldSound}; the wrist is held at his grey until the lead's tick ${got.ticks + 60}`).toBeGreaterThanOrEqual(got.ticks + 60);
    expect(ended!.tick, `${got.toldSound}; the wrist is back over the lap on the lead's tick ${2 * got.ticks + 60}`).toBeLessThanOrEqual(2 * got.ticks + 60);
    expect(got.world.sound.events.filter((e) => e.id === "clip.buzz" && e.action === "stop").length, got.toldSound).toBe(0);
  });
  // THE CUT'S VOICE ENDS WITH THE CLIPPERS (B3537 (1): "a looped voice never outlives its source"). The clippers
  // are bought, served, taken and switched on over the lap as in the rows of the buzz above; the cut is asked of
  // the shop's engine itself (the hand is over the lap, at no hair, so nothing but the end asked stops it); then
  // they are ended one of the four ways.
  it.each(ENDS)("running clippers that cut, then %s: a stop row is written under the key of clip.cut and no clip.cut play row is left open (B3537 (3))", (_name, way) => {
    const n = nightByHands("shop.buy:clippers");
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the clippers were not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    const served = world.things.list.find((x) => x.id === id)!.p;
    const servedAt: [number, number] = [served[0], served[2]];
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    play(n, 150, id, "left");
    const head = world.hands.head.p;
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    n.leadAndWorkOnce("left", [head[0] - 0.15, head[1] - 0.3, head[2] - 0.3], 30, 30);
    play(n, 2 * 30 + 30 + 10, id, "left");
    const engine = night.set.shop.engine();
    const rowsNow = () => world.sound.events.slice(logBefore).filter((e) => e.id === "clip.cut").map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    const tell = (rows: ReturnType<typeof rowsNow>) => rows.map((r) => `clip.cut ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || "no clip.cut row";
    engine.useItem({ item: "clippers", kind: "cut", man: "Vince", zone: "hair" });
    play(n, 30, id, "left");
    const running = rowsNow();
    const toldRunning = `30 ticks after the cut of Vince's hair, the clippers running in the left hand over the lap, in the sound's log: ${tell(running)}`;
    expect(running.map((r) => r.action), toldRunning).toEqual(["play"]);
    expect(running[0]!.loop, toldRunning).toBe(true);
    expect(typeof running[0]!.key, toldRunning).toBe("string");
    if (way === "off") n.leadAndWorkOnce("left", [head[0] - 0.15, head[1] - 0.3, head[2] - 0.3], 30, 30);
    else if (way === "put") hands.add([{ do: "put", hand: "left", at: servedAt }, { do: "rest", hand: "left" }]);
    else if (way === "night") engine.onNewNight();
    else engine.buying.looseItems.length = 0;
    play(n, 300, id, "left");
    const ended = rowsNow();
    const toldEnded = `300 ticks after the end was asked, in the sound's log: ${tell(ended)}`;
    console.log(`MEASURED (${way}) ${toldEnded}`);
    expect(ended.map((r) => r.action), toldEnded).toEqual(["play", "stop"]);
    expect(ended[1]!.key, toldEnded).toBe(ended[0]!.key);
  });
  // PAST HIS MUSTACHE TO HIS HAIR. Led straight from the lap to his crown the running clippers pass within the
  // blade of his mustache as drawn: they cut it as they pass, and his mullet when they come on to his hair; on the
  // way back they pass his mustache again, cut already (use.clippers.skin.donnie, the buzz on skin).
  // SEEN FAILING Dec 8, 2026, 2:59 and 3:00 AM MT: "the shop heard: use.clippers.mustache.donnie on the lead's tick 40 ...;
  // use.clippers.skin.donnie on the lead's tick 136": his mullet was never cut, the clippers 66 mm inside his head
  // as drawn at the nearest. Running clippers were heard when they came from his hair to his mustache and not
  // when they came from his mustache to his hair.
  it("running clippers led straight from the lap to Donnie's crown as drawn pass his mustache: they cut his mustache as they pass and his mullet when they come to his hair, each once", () => {
    const got = runningClippersTo("Donnie", CROWN_PAST_TOP_M);
    expect(got.on.heard.filter(onAMan), got.told).toEqual([]);
    const events = got.cuts.map((c) => c.event);
    // B11140: between his mustache and his hair they pass the skin of his face (use.clippers.skin.donnie, no cut).
    expect(events, got.told).toEqual(["use.clippers.mustache.donnie", "use.clippers.skin.donnie", "use.clippers.mullet.donnie", "use.clippers.skin.donnie"]);
    const measured = `${got.toldSound}; first ticks off hair: ${got.hairExits.join(", ")}`;
    console.log(`MEASURED ${measured}`);
    // A skin reaction may be delayed. Neither it nor a later exit from the
    // head can keep the cut loop alive after the geometric exit.
    const loops = [0, 2].flatMap(i => {
      const start = got.cuts[i]!.tick, skin = got.cuts[i + 1]!.tick;
      const end = got.hairExits.find(t => t > start);
      expect(end, measured).toBeDefined();
      expect(end!, measured).toBeLessThanOrEqual(skin);
      return [
        { tick: start, key: "clip.cut", action: "play", loop: true },
        { tick: end, key: "clip.cut", action: "stop", loop: false },
      ];
    });
    expect(got.cutSound, measured).toEqual(loops);
    expect(got.world.shop.hair.donnieMustacheWhole, got.told).toBe(false);
    expect(got.world.shop.hair.donnieMulletCut, got.told).toBe(true);
    expect(got.cuts.every((c) => c.within), `${got.told}; the row's bar ${CUT_AT_DRAWN_HAIR_BAR_M} m past the skin of his head as drawn`).toBe(true);
  });
  // THE BACK OF HIS MULLET (the lead's B3452 and B3482, 5: "the mullet's tip row after the stand-ins' commit"). His
  // hair as his head's builder measured it (DONNIE_HAIR below, the film head at rest) reaches further back than
  // the ellipsoid of his head as drawn: the box of the head's skin does not hold the mullet. The clippers are
  // switched on over the lap and led, by way of a place well behind him, to BEHIND_MULLET_M behind the back of the
  // box of his mullet, at the middle height of the hair under y -0.040 (his own cut of the mullet).
  // The row holds that the cut is heard when the blade reaches that hair: no later than one tick after the middle of
  // the clippers first stands within CUT_AT_MULLET_BAR_M of the box of his mullet.
  /** The box of his hair under y -0.040, in the node `donnie_head` (agent/head-donnie cceda017, hair_box_and_nose_to_lip.json: middle (-0.0003, -0.1013, -0.1916), half sizes 0.1282, 0.0613, 0.0607). */
  const DONNIE_HAIR = { min: [-0.0003 - 0.1282, -0.1013 - 0.0613, -0.1916 - 0.0607] as Vec3, max: [-0.0003 + 0.1282, -0.1013 + 0.0613, -0.1916 + 0.0607] as Vec3 };
  const MULLET_MIDDLE_Y = -0.1013;
  const BEHIND_MULLET_M = 0.045;
  /** The row's own bar: at a cut of his mullet the middle of the clippers is no further than this from the box of his hair, metres. */
  const CUT_AT_MULLET_BAR_M = 0.06;
  it("running clippers brought behind Donnie's neck, 45 mm behind the back of his mullet as his head's file has it, cut his mullet once, when the blade reaches it", () => {
    const n = nightByHands("shop.buy:clippers");
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the clippers were not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    play(n, 150, id, "left");
    const head = world.hands.head.p;
    n.leadAndWorkOnce("left", [head[0] - 0.15, head[1] - 0.3, head[2] - 0.3], 30, 30);
    const on = play(n, 2 * 30 + 30 + 10, id, "left");
    const toNode: Vec3 = [0, MULLET_MIDDLE_Y, DONNIE_HAIR.min[2] - BEHIND_MULLET_M];
    const to = onDrawnHead(world, "Donnie", donnieOwn(toNode));
    // By way of a place 0.35 m behind the back of his hair and 0.35 m to the side of him that is the player's.
    const sideNodes: Vec3[] = [0.35, -0.35].map((x): Vec3 => [x, MULLET_MIDDLE_Y, DONNIE_HAIR.min[2] - 0.35]);
    const sides = sideNodes.map((node) => onDrawnHead(world, "Donnie", donnieOwn(node)));
    const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
    const nearer = far(sides[0]!, head) <= far(sides[1]!, head) ? 0 : 1;
    const via = sides[nearer]!;
    const TICKS = 120;
    const follow = keptOnDonnie(world, n.leadTo("left", wristFor(world, to), TICKS, 60, wristFor(world, via)), { to: toNode, via: sideNodes[nearer]! });
    let seen = night.set.shop.dispatchedEvents().length;
    const fromHair = (p: readonly number[]): number => {
      const v = inDonniesNode(world, p);
      return Math.hypot(...v.map((c, i) => Math.max(DONNIE_HAIR.min[i]! - c, 0, c - DONNIE_HAIR.max[i]!)));
    };
    const cuts: { event: string; tick: number; fromHairM: number }[] = [];
    let nearest = Infinity;
    let nearestAt: Vec3 = [0, 0, 0];
    let heldBack = 0;
    let stayed: Vec3 | null = null;
    /** The lead's first tick on which the clippers stood within the row's bar of the box of his mullet. */
    let reached: number | null = null;
    for (let k = 0; k < 2 * TICKS + 60 + 60; k++) {
      follow();
      night.engine.step(1);
      const p = world.hands.more?.left?.thing?.p ?? world.things.list.find((x) => x.id === id)!.p;
      const m = fromHair(p);
      if (m < nearest) { nearest = m; nearestAt = inDonniesNode(world, p); }
      if (reached === null && m <= CUT_AT_MULLET_BAR_M) reached = k + 1;
      if (k >= TICKS && k < TICKS + 60 && world.hands.more?.left?.blocked) heldBack++;
      if (k === TICKS + 30) stayed = inDonniesNode(world, p);
      const all = night.set.shop.dispatchedEvents();
      for (const e of all.slice(seen)) if (e.event.startsWith("use.clippers.")) cuts.push({ event: e.event, tick: k + 1, fromHairM: m });
      seen = all.length;
    }
    const at = (v: Vec3 | null) => (v ? `(${v.map((c) => c.toFixed(3)).join(", ")})` : "nowhere");
    const told = `switched on over the lap, the shop heard: ${on.heard.join(", ") || "nothing"}; then led in ${TICKS} ticks by way of (${via.map((v) => v.toFixed(3)).join(", ")}) to (${to.map((v) => v.toFixed(3)).join(", ")}), ${mm(BEHIND_MULLET_M)} mm behind the back of the box of his mullet, and back; the blade reached his mullet (the clippers within ${CUT_AT_MULLET_BAR_M} m of its box) first on the lead's tick ${reached ?? "none"}; while they stayed the clippers stood at ${at(stayed)} of his head's own file (asked: (0.000, ${MULLET_MIDDLE_Y}, ${(DONNIE_HAIR.min[2] - BEHIND_MULLET_M).toFixed(3)})), the hands held the clay hand back on ${heldBack} of 60 ticks; they came at nearest ${mm(nearest)} mm from the box of his mullet, at ${at(nearestAt)}; the shop heard: ${cuts.map((c) => `${c.event} on the lead's tick ${c.tick}, the clippers ${mm(c.fromHairM)} mm from the box of his mullet`).join("; ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    expect(on.heard.filter(onAMan), told).toEqual([]);
    expect(cuts.map((c) => c.event), told).toEqual(["use.clippers.mullet.donnie"]);
    expect(reached, told).not.toBeNull();
    expect(cuts[0]!.tick, told).toBeLessThanOrEqual(reached! + 1);
    expect(cuts.every((c) => c.fromHairM <= CUT_AT_MULLET_BAR_M), `${told}; the row's bar ${CUT_AT_MULLET_BAR_M} m`).toBe(true);
  });
  // THE NEAR SIDE OF HIS MULLET, FROM A SEATED ARM (the lead's B3517 (6)). The row behind his neck leads the hand to
  // a place no seated arm reaches by the hands' own model (the hands' builder's print, Dec 8, 2026, 3:41 AM MT). This
  // row leads the RIGHT hand, the nearer one, as far as that model's arm goes: from the shoulder over the seat
  // (src/hands/sleeve.ts, shoulderOf) along the straight line to the place of his mullet's box nearest that
  // shoulder, the wrist no further from the shoulder than the two bones (BOUND.armM) and the lean at the most
  // (REACH.leanMostM) together, and no further than brings the middle of the clippers to that place.
  it("running clippers brought toward the near side of Donnie's mullet by a seated arm of the hands' model (the right shoulder over the seat, the two bones and the lean at the most) cut nothing before the blade is at his hair (the skin of his head as drawn or the box of his mullet): his mullet once if the blade reaches it, nothing if the arm ends short", () => {
    const n = nightByHands("shop.buy:clippers");
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the clippers were not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "right", thing: id! }]);
    play(n, 150, id, "right");
    const head = world.hands.head.p;
    n.leadAndWorkOnce("right", [head[0] + 0.15, head[1] - 0.3, head[2] - 0.3], 30, 30);
    const on = play(n, 2 * 30 + 30 + 10, id, "right");
    const fromHair = (p: readonly number[]): number => {
      const v = inDonniesNode(world, p);
      return Math.hypot(...v.map((c, i) => Math.max(DONNIE_HAIR.min[i]! - c, 0, c - DONNIE_HAIR.max[i]!)));
    };
    const S = shoulderOf("right");
    const sNode = inDonniesNode(world, S);
    const nearNode = sNode.map((c, i) => Math.min(Math.max(c, DONNIE_HAIR.min[i]!), DONNIE_HAIR.max[i]!)) as Vec3;
    const near = onDrawnHead(world, "Donnie", donnieOwn(nearNode));
    const wrist = world.hands.more?.right?.real?.p;
    const held = world.hands.more?.right?.thing?.p;
    expect(wrist && held, "the right hand's real wrist and the place of the thing it holds").toBeTruthy();
    const off: Vec3 = [held![0] - wrist![0], held![1] - wrist![1], held![2] - wrist![2]];
    const want: Vec3 = [near[0] - off[0], near[1] - off[1], near[2] - off[2]];
    const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
    const ARM_M = BOUND.armM + REACH.leanMostM;
    const d = far(want, S);
    const f = Math.min(1, ARM_M / d);
    const to: Vec3 = [S[0] + (want[0] - S[0]) * f, S[1] + (want[1] - S[1]) * f, S[2] + (want[2] - S[2]) * f];
    const TICKS = 120;
    n.leadTo("right", to, TICKS, 60);
    let seen = night.set.shop.dispatchedEvents().length;
    /** How far past the skin of his head as drawn a place is, along the line from its middle, metres, and whether it is within the row's bar of it. */
    const fromSkin = (p: readonly number[]): { m: number; within: boolean } => {
      const h = world.men.Donnie.headDrawn!;
      const v = rot([-h.q[0], -h.q[1], -h.q[2], h.q[3]], [p[0]! - h.p[0], p[1]! - h.p[1], p[2]! - h.p[2]]);
      const k = Math.hypot(v[0] / h.halfM[0], v[1] / h.halfM[1], v[2] / h.halfM[2]);
      const grown = Math.hypot(v[0] / (h.halfM[0] + CUT_AT_DRAWN_HAIR_BAR_M), v[1] / (h.halfM[1] + CUT_AT_DRAWN_HAIR_BAR_M), v[2] / (h.halfM[2] + CUT_AT_DRAWN_HAIR_BAR_M));
      return { m: k > 0 ? Math.hypot(v[0], v[1], v[2]) * (1 - 1 / k) : -Math.min(...h.halfM), within: grown <= 1 };
    };
    const heard: { event: string; tick: number; boxM: number; skinM: number; atHair: boolean }[] = [];
    let nearestBox = Infinity;
    let nearestSkin = Infinity;
    let heldBack = 0;
    let wristFar = 0;
    /** The lead's first tick on which the blade was at his hair by the row's own measure. */
    let reached: number | null = null;
    for (let k = 0; k < 2 * TICKS + 60 + 60; k++) {
      night.engine.step(1);
      const p = world.hands.more?.right?.thing?.p ?? world.things.list.find((x) => x.id === id)!.p;
      const boxM = fromHair(p);
      const skin = fromSkin(p);
      const atHair = boxM <= CUT_AT_MULLET_BAR_M || skin.within;
      nearestBox = Math.min(nearestBox, boxM);
      nearestSkin = Math.min(nearestSkin, skin.m);
      if (reached === null && atHair) reached = k + 1;
      const w = world.hands.more?.right?.real?.p;
      if (w && k < 2 * TICKS + 60) wristFar = Math.max(wristFar, far(w, S));
      if (k >= TICKS && k < TICKS + 60 && world.hands.more?.right?.blocked) heldBack++;
      const all = night.set.shop.dispatchedEvents();
      for (const e of all.slice(seen)) if (e.event.startsWith("use.") || e.event.startsWith("hands.")) heard.push({ event: e.event, tick: k + 1, boxM, skinM: skin.m, atHair });
      seen = all.length;
    }
    const xyz = (v: readonly number[]) => `(${v.map((c) => c.toFixed(3)).join(", ")})`;
    const told = `switched on over the lap, the shop heard: ${on.heard.join(", ") || "nothing"}; the right shoulder over the seat ${xyz(S)}; the place of his mullet's box nearest it ${xyz(near)} in the room, ${xyz(nearNode)} in his head's own file, ${far(near, S).toFixed(3)} m from the shoulder; the clippers stand ${mm(far(off, [0, 0, 0]))} mm off the wrist, so the wrist was wanted ${d.toFixed(3)} m from the shoulder; the model's arm is ${BOUND.armM} m of bones and ${REACH.leanMostM} m of lean, ${ARM_M.toFixed(2)} m; the wrist was led in ${TICKS} ticks to ${xyz(to)} and back, and went ${wristFar.toFixed(3)} m from the shoulder at the most; the middle of the clippers came within ${mm(nearestBox)} mm of the box of his mullet and ${mm(nearestSkin)} mm of the skin of his head as drawn at the nearest; the blade was at his hair (within ${CUT_AT_MULLET_BAR_M} m of the box, or within ${CUT_AT_DRAWN_HAIR_BAR_M} m of the skin) first on the lead's tick ${reached ?? "none"}; the hands held the hand back on ${heldBack} of the 60 ticks it stayed; the shop said: ${heard.map((c) => `${c.event} on tick ${c.tick}, ${mm(c.boxM)} mm from the box, ${mm(c.skinM)} mm from the skin`).join(", ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    expect(on.heard.filter(onAMan), told).toEqual([]);
    expect(wristFar, `${told}; the wrist is to stay within the model's arm`).toBeLessThanOrEqual(ARM_M + 0.001);
    // SEEN FAILING Dec 8, 2026, 4:05 AM MT: the shop said use.clippers.mullet.donnie on the lead's tick 118 with the
    // middle of the clippers 83 mm from the box of his mullet and 97 mm from his skin, the blade (60 mm) at neither:
    // the shop's box was grown by the blade on each axis by itself, and the arm comes at it off a corner.
    expect(heard.every((c) => c.atHair), `${told}; no cut before the blade is at his hair`).toBe(true);
    expect(heard.map((c) => c.event), told).toEqual(reached === null ? [] : ["use.clippers.mullet.donnie"]);
    if (reached !== null) expect(heard[0]!.tick, told).toBeLessThanOrEqual(reached + 1);
  });
  // THE FRAME. The shop reads his mustache in the node `donnie_head` of his head's own file, reached from
  // world.men.Donnie.headDrawn by src/scenes/donnie/built/head.json and DONNIE_HEAD_NODE_Z_M. This row reads both
  // files of the tree: the node stands that far before the root; head.json's eyes are the file's eyeballs carried
  // by that much (so head.json and the node are 72 mm apart on z and nowhere else); and the box of the mustache
  // lies on the face (inside the skin's own bounds on x and y, its front no further out than the skin's).
  // SEEN FAILING Dec 8, 2026, 2:56 AM MT, both files, with DONNIE_HEAD_NODE_Z_M tried at 0.07.
  it.each(["film", "rough"] as const)("Donnie's %s head file: the node donnie_head stands DONNIE_HEAD_NODE_Z_M before the root, head.json's eyes are its eyeballs carried by that much, and the box of his mustache lies on the skin of his face", (tier) => {
    const glb = readFileSync(`public/assets/men/donnie-head.${tier}.glb`);
    const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString("utf8")) as {
      nodes: { name?: string; translation?: number[]; mesh?: number }[];
      meshes: { primitives: { attributes: { POSITION: number } }[] }[];
      accessors: { min?: number[]; max?: number[] }[];
    };
    const node = (name: string) => json.nodes.find((x) => x.name === name);
    const root = node("donnie_head");
    expect(root?.translation, "the node donnie_head's own translation").toBeDefined();
    const apart = (a: readonly number[], b: readonly number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i]!)));
    expect(apart(root!.translation!, [0, 0, DONNIE_HEAD_NODE_Z_M]), `the node donnie_head stands at (${root!.translation!.join(", ")}); the shop's DONNIE_HEAD_NODE_Z_M ${DONNIE_HEAD_NODE_Z_M}`).toBeLessThanOrEqual(1e-6);
    if (tier === "film") {
      // head.json is made from the film head (src/scenes/men/headtable.tool.ts).
      for (const [side, name] of [["left", "eyeball_L"], ["right", "eyeball_R"]] as const) {
        const eye = node(name)?.translation;
        expect(eye, `the node ${name}`).toBeDefined();
        expect(apart([eye![0]!, eye![1]!, eye![2]! + DONNIE_HEAD_NODE_Z_M], donnieHead.eyesOwn[side]), `${name} at (${eye!.join(", ")}) in the node; head.json's ${side} eye (${donnieHead.eyesOwn[side].join(", ")})`).toBeLessThanOrEqual(1e-5);
      }
    }
    const skin = json.accessors[json.meshes[node("head")!.mesh!]!.primitives[0]!.attributes.POSITION]!;
    const told = `the skin's bounds (${skin.min!.map((v) => v.toFixed(4)).join(", ")}) to (${skin.max!.map((v) => v.toFixed(4)).join(", ")}); the box of his mustache (${DONNIE_MUSTACHE_BOX_M.min.join(", ")}) to (${DONNIE_MUSTACHE_BOX_M.max.join(", ")})`;
    for (const i of [0, 1]) {
      expect(DONNIE_MUSTACHE_BOX_M.min[i]!, told).toBeGreaterThanOrEqual(skin.min![i]!);
      expect(DONNIE_MUSTACHE_BOX_M.max[i]!, told).toBeLessThanOrEqual(skin.max![i]!);
    }
    expect(DONNIE_MUSTACHE_BOX_M.max[2], told).toBeLessThanOrEqual(skin.max![2]!);
    expect(DONNIE_MUSTACHE_BOX_M.max[2], `${told}: its front within 0.03 m of the skin's front`).toBeGreaterThanOrEqual(skin.max![2]! - 0.03);
    // The rows of this file hold his head's builder's numbers themselves; the shop's are the same.
    expect([DONNIE_MUSTACHE_BOX_M.min, DONNIE_MUSTACHE_BOX_M.max, DONNIE_HEAD_NODE_Z_M]).toEqual([DONNIE_MUSTACHE.min, DONNIE_MUSTACHE.max, DONNIE_NODE_Z_M]);
  });
  // THE MULLET'S BOX ON BOTH TIERS (the lead's B3505 (6), Dec 8, 2026: "Measure the rough head's hair under y -0.040
  // from the rough file in the tree yourself and print both boxes side by side; if they differ by more than 10 mm
  // on any side, the rule reads the tier's own box"). The film file has its hair as a mesh of its own (the node
  // `hair`); the rough file has one mesh, and its hair is the points whose `_PART` is 6 (STATED: by its bounds, which
  // are the film hair's within 2 mm; pipeline/heads/donnie/tripo/fit.py made the file). Both lie in the node
  // `donnie_head` with no move of their own. The shop's one box is the film's (within 0.5 mm, the rounding of four
  // places); the rough's lies within the lead's 10 mm of it on every side, so the rule reads one box.
  const ROUGH_HAIR_PART = 6;
  const MULLET_UNDER_Y = -0.04;
  it.each([["film", 0.0005], ["rough", 0.01]] as const)("Donnie's %s head file: the box of his hair under y -0.040 lies within %s m of the shop's DONNIE_MULLET_BOX_M on every side", (tier, bar) => {
    const glb = readFileSync(`public/assets/men/donnie-head.${tier}.glb`);
    const jsonLength = glb.readUInt32LE(12);
    const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString("utf8")) as {
      nodes: { name?: string; translation?: number[]; rotation?: number[]; scale?: number[]; mesh?: number }[];
      meshes: { primitives: { attributes: Record<string, number> }[] }[];
      accessors: { bufferView: number; byteOffset?: number; count: number; type: string; componentType: number }[];
      bufferViews: { byteOffset?: number; byteStride?: number }[];
    };
    const bin = glb.subarray(20 + jsonLength + 8);
    /** The floats of an accessor, `width` to a point. */
    const floats = (index: number, width: number): number[][] => {
      const a = json.accessors[index]!;
      expect(a.componentType, "an accessor of 32-bit floats").toBe(5126);
      const view = json.bufferViews[a.bufferView]!;
      const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
      const stride = view.byteStride ?? 4 * width;
      return Array.from({ length: a.count }, (_, i) => Array.from({ length: width }, (_, c) => bin.readFloatLE(start + i * stride + 4 * c)));
    };
    const node = json.nodes.find((x) => x.name === (tier === "film" ? "hair" : "head"));
    expect(node?.mesh, `the node that holds his hair in the ${tier} file`).toBeDefined();
    expect([node!.translation ?? [0, 0, 0], node!.rotation ?? [0, 0, 0, 1], node!.scale ?? [1, 1, 1]], "that node has no move of its own in donnie_head").toEqual([[0, 0, 0], [0, 0, 0, 1], [1, 1, 1]]);
    const hair: number[][] = [];
    for (const prim of json.meshes[node!.mesh!]!.primitives) {
      const points = floats(prim.attributes.POSITION!, 3);
      if (tier === "film") hair.push(...points);
      else {
        const part = floats(prim.attributes._PART!, 1);
        hair.push(...points.filter((_, i) => Math.round(part[i]![0]!) === ROUGH_HAIR_PART));
      }
    }
    const under = hair.filter((v) => v[1]! < MULLET_UNDER_Y);
    expect(under.length, `points of his hair under y ${MULLET_UNDER_Y} in the ${tier} file (of ${hair.length} of his hair)`).toBeGreaterThan(100);
    const min = [0, 1, 2].map((i) => Math.min(...under.map((v) => v[i]!)));
    const max = [0, 1, 2].map((i) => Math.max(...under.map((v) => v[i]!)));
    const off = [...min.map((v, i) => Math.abs(v - DONNIE_MULLET_BOX_M.min[i]!)), ...max.map((v, i) => Math.abs(v - DONNIE_MULLET_BOX_M.max[i]!))];
    const f = (v: readonly number[]) => `(${v.map((c) => c.toFixed(4)).join(", ")})`;
    const told = `the ${tier} file: ${under.length} points of his hair under y ${MULLET_UNDER_Y}, their box ${f(min)} to ${f(max)}; the shop's DONNIE_MULLET_BOX_M ${f(DONNIE_MULLET_BOX_M.min)} to ${f(DONNIE_MULLET_BOX_M.max)}; apart on the six sides (min x, y, z; max x, y, z) ${off.map((v) => (v * 1000).toFixed(1)).join(", ")} mm; the row's bar ${bar} m`;
    console.log(`MEASURED ${told}`);
    expect(Math.max(...off), told).toBeLessThanOrEqual(bar);
    // The row "behind Donnie's neck" holds the same box as its own numbers.
    for (const i of [0, 1, 2]) {
      expect(Math.abs(DONNIE_HAIR.min[i]! - DONNIE_MULLET_BOX_M.min[i]!), told).toBeLessThanOrEqual(0.0001);
      expect(Math.abs(DONNIE_HAIR.max[i]! - DONNIE_MULLET_BOX_M.max[i]!), told).toBeLessThanOrEqual(0.0001);
    }
  });
  // THE GUARD OF THE BOX: the same place 0.1 m higher, at his forehead, is his hair and not his mustache. Until
  // Dec 8, 2026 the guard stood 0.2 m over the stand-in mouth (SEEN FAILING Dec 7, 2026, 11:05 PM MT with
  // MUSTACHE_REACH_M tried at 0.25).
  // B11140 (Dec 17, 2026): his forehead is his skin (src/shop/hairmap.json: no hair of his before his ears under his
  // brow). The old place is kept as a negative row. Until then this row held his mullet cut there.
  it("the clippers run at Donnie's forehead as drawn, 0.1 m over the top of his mustache, are at his skin: neither his mustache nor his mullet is cut (B11140; the old place, kept as a negative; world.men.Donnie.headDrawn, B3339)", () => {
    const got = clippersAtDonnie(FOREHEAD, `${OVER_MUSTACHE_M} m over the top of the box of his mustache, ${BEFORE_LIP_M} m before his upper lip's depth`);
    expect(got.cuts.map((c) => c.event), got.told).toEqual(["use.clippers.skin.donnie"]);
    expect(got.world.shop.hair.donnieMulletCut, got.told).toBe(false);
    expect(got.world.shop.hair.donnieMustacheWhole, got.told).toBe(true);
    expect(got.cuts.every((c) => c.outM > CUT_AT_MUSTACHE_BAR_M), `${got.told}; the row's bar ${CUT_AT_MUSTACHE_BAR_M} m`).toBe(true);
  });
  // THE HAND STANDS STILL AND HE TURNS (the lead's B9549, Dec 16, 2026: "Retain a test for standing still while he
  // turns from one target to another if the real hand can reach both this way, and verify the game's rules for this
  // case"). This is what the first row of this block did by the night's own timing when it was SEEN FAILING Dec 16,
  // 2026, 6:47 PM MT: the wrist stood in the room, his look went from Sal to You, his head as drawn turned under the
  // blade, and the shop heard his mustache on tick 56 and his mullet on tick 67. Here it is asked for and not left
  // to the timing: running clippers are brought under his nose and kept there on his head as drawn (keptOnDonnie)
  // until, his mustache cut, his look goes from Sal to You or from You to Sal; from that tick the wrist is led
  // nowhere and stands where it was. B11215: his turn can take the blade off his mustache and onto his cheek.
  // That ends the cutting sound but isn't a second act by the player. A deliberate pass is tested separately.
  it("running clippers kept under Donnie's nose until his look goes between Sal and You: his turn onto the still blade ends the cut without a second offense", () => {
    const n = nightByHands("shop.buy:clippers");
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the clippers were not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    play(n, 150, id, "left");
    const head = world.hands.head.p;
    n.leadAndWorkOnce("left", [head[0] - 0.15, head[1] - 0.3, head[2] - 0.3], 30, 30);
    const on = play(n, 2 * 30 + 30 + 10, id, "left");
    /** The lead's ticks to come under his nose; the most it waits there for his look to go between Sal and You; the ticks it then stands. */
    const COME = 60;
    const WAIT_MOST = 1200;
    const STAND = 150;
    const to = onDrawnHead(world, "Donnie", donnieOwn(UNDER_NOSE));
    const follow = keptOnDonnie(world, n.leadTo("left", wristFor(world, to), COME, WAIT_MOST + STAND), { to: UNDER_NOSE });
    const yawOf = (): number => {
      const q = world.men.Donnie.headDrawn!.q;
      return (2 * Math.atan2(q[1], q[3]) * 180) / Math.PI;
    };
    // Measure the contact even in the absence of an event. Exclude every
    // patch of hair, not just the mustache, from the cheek witness.
    const contact = (p: readonly number[], gap: ReturnType<typeof mustacheGaps>) => {
      const h = world.men.Donnie.headDrawn!;
      const d = rot([-h.q[0], -h.q[1], -h.q[2], h.q[3]], [p[0]! - h.p[0], p[1]! - h.p[1], p[2]! - h.p[2]]);
      const inside = Math.hypot(...d.map((v, i) => v / (h.halfM[i]! + CUT_AT_DRAWN_HAIR_BAR_M))) <= 1;
      const node = inDonniesNode(world, p);
      const mullet = Math.hypot(...node.map((v, i) => Math.max(DONNIE_HAIR.min[i]! - v, 0, v - DONNIE_HAIR.max[i]!))) <= CUT_AT_MULLET_BAR_M;
      const hair = touchesMustache(gap) || mullet || (inside && hairAt("Donnie", "hair", d, h.halfM));
      return { hair, skin: inside && !hair };
    };
    const witness = clipWitness(world, "Donnie");
    const fromTick = world.tick;
    let leftHair: number | null = null;
    let held = 0;
    const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
    let seen = night.set.shop.dispatchedEvents().length;
    const cuts: { event: string; tick: number; stood: boolean; outM: number; sideM: number; atSkin: boolean }[] = [];
    /** The lead's tick from which the wrist stands, his look before and on it, his head's turn and the real wrist's place then. */
    let stoodOn: number | null = null;
    let looks = "";
    let yawThen = NaN;
    let wristThen: Vec3 | null = null;
    let noseThen: Vec3 | null = null;
    let wristWent = 0;
    let turned = 0;
    let noseWent = 0;
    /** First stationary tick on the skin but beyond the blade's reach or its lateral span. */
    let reached: number | null = null;
    let lookWas = world.men.Donnie.lookAt;
    for (let k = 0; k < COME + WAIT_MOST + STAND && (stoodOn === null || k < stoodOn + STAND); k++) {
      if (stoodOn === null) follow();
      night.engine.step(1);
      const p = world.hands.more?.left?.thing?.p ?? world.things.list.find((x) => x.id === id)!.p;
      const gap = mustacheGaps(world, p);
      const { skin, hair } = contact(p, gap);
      if (world.hands.left.holds === id) held++;
      witness.observe();
      if (leftHair === null && cuts.length > 0 && !hair) leftHair = k + 1;
      const all = night.set.shop.dispatchedEvents();
      for (const e of all.slice(seen)) if (e.event.startsWith("use.clippers.")) cuts.push({ event: e.event, tick: k + 1, stood: stoodOn !== null, ...gap, atSkin: skin });
      seen = all.length;
      const look = world.men.Donnie.lookAt;
      const real = world.hands.more!.left!.real!.p;
      if (stoodOn !== null) {
        wristWent = Math.max(wristWent, far(real, wristThen!));
        turned = Math.max(turned, Math.abs(yawOf() - yawThen));
        noseWent = Math.max(noseWent, far(onDrawnHead(world, "Donnie", donnieOwn(UNDER_NOSE)), noseThen!));
        if (reached === null && skin) reached = k + 1;
      } else if (k >= COME && cuts.some((c) => c.event === "use.clippers.mustache.donnie") && ((lookWas === "Sal" && look === "You") || (lookWas === "You" && look === "Sal"))) {
        stoodOn = k + 1;
        looks = `${lookWas} to ${look}`;
        yawThen = yawOf();
        wristThen = [real[0], real[1], real[2]];
        noseThen = onDrawnHead(world, "Donnie", donnieOwn(UNDER_NOSE));
      }
      lookWas = look;
    }
    const told = `switched on over the lap, the shop heard: ${on.heard.join(", ") || "nothing"}; then the clippers led in ${COME} ticks under his nose and kept on that place of his head as drawn; ${stoodOn === null ? `his look did not go between Sal and You in ${WAIT_MOST} ticks` : `his look went from ${looks} on the lead's tick ${stoodOn} and the wrist stood from then, ${STAND} ticks: the real wrist went ${(wristWent * 1000).toFixed(2)} mm, his head as drawn turned ${turned.toFixed(1)} degrees at the most and the place under his nose went ${mm(noseWent)} mm from where it was; the blade was first out of his mustache and at the skin of his head as drawn on the lead's tick ${reached ?? "none"}`}; the shop heard: ${cuts.map((c) => `${c.event} on the lead's tick ${c.tick}, the wrist ${c.stood ? "standing" : "kept on his head"}, the clippers ${mm(c.outM)} mm outside the box of his mustache as drawn, ${c.atSkin ? "within" : "not within"} ${CUT_AT_DRAWN_HAIR_BAR_M} m of the skin of his head as drawn`).join("; ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    expect(on.heard.filter(onAMan), told).toEqual([]);
    // The row's own premise: he turned from one seat to the other, the wrist did not move, and his face went from the blade.
    expect(stoodOn, told).not.toBeNull();
    expect(held, told).toBe(stoodOn! + STAND);
    expect(turned, told).toBeGreaterThan(10);
    expect(wristWent, `${told}; the real wrist is to stand`).toBeLessThan(0.0005);
    expect(noseWent, `${told}; the place under his nose is to go further than the row's bar ${CUT_AT_MUSTACHE_BAR_M} m from the standing blade's place`).toBeGreaterThan(CUT_AT_MUSTACHE_BAR_M);
    // While the hand goes with his head: his mustache, once, and nothing more.
    const kept = cuts.filter((c) => !c.stood);
    expect(kept.map((c) => c.event), told).toEqual(["use.clippers.mustache.donnie"]);
    expect(kept.every(touchesMustache), told).toBe(true);
    expect(world.shop.hair.donnieMustacheWhole, told).toBe(false);
    expect(reached, told).not.toBeNull();
    expect(leftHair, told).toBeGreaterThan(stoodOn!);
    expect(leftHair, told).toBeLessThanOrEqual(reached!);
    expect(cuts.filter((c) => c.stood), told).toEqual([]);
    expect(world.shop.hair.donnieMulletCut, told).toBe(false);
    expect(witness.start.hair.donnieMustacheWhole, told).toBe(true);
    witness.check(told);
    const motor = world.sound.events.filter((e) => e.id === "clip.buzz");
    expect(motor.map((e) => [e.action, e.key, e.loop]), told).toEqual([["play", "clip.buzz", true]]);
    const cut = world.sound.events.filter((e) => e.id === "clip.cut");
    expect(cut.map((e) => [e.action, e.key, e.tick - fromTick + 1]), told).toEqual([
      ["play", "clip.cut", kept[0]!.tick], ["stop", "clip.cut", leftHair],
    ]);
    expect(cut[0]!.loop, told).toBe(true);
  });
});

describe("a held thing at Sal is at his head as drawn (src/shop/hears.ts, manAt; the lead's B2949)", () => {
  /** The thing bought, taken by the left hand, led to the place of Sal's head as drawn that `to` gives, and worked there. */
  const workedAtSal = (item: string, to: (world: World) => Vec3) => {
    const n = nightByHands(`shop.buy:${item}`);
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, `the ${item} was not served in 2,400 ticks`).not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    const taken = play(n, 150, id, "left");
    // THE AIM IS READ WHEN HE SITS AT REST. It is read once, and the hand then stays where it was led. Read while
    // he called the ante (tick 532), his performance sat him back 52 mm before the can was worked: it stood 401 to
    // 404 mm from the middle of his head on the ticks it was worked (586, 616), past the shop's 0.4 m, and the shop
    // heard a spray at no man (MEASURED Dec 15, 2026; "nearest 332 mm" was the hand turned over afterwards).
    let waited = 0;
    while (world.men.Sal.action !== "idle" && waited < 600) {
      play(n, 1, id, "left");
      waited++;
    }
    expect(world.men.Sal.action, `Sal was not at rest within 600 ticks of the take`).toBe("idle");
    const witness = clipWitness(world, "Sal");
    const soundFrom = world.sound.events.length;
    const exposure: { tick: number; wrist: Vec3; front: Vec3; area: "bald" | "grey" | "skin" | "clear"; held: boolean }[] = [];
    n.leadAndWork("left", to(world), 40, 90, AIMED.has(item) ? "Sal" : undefined);
    // Where the held thing stood, tick by tick, against the middle of his head as drawn and against the table's
    // stand-in eyes (src/scenes/table/layout.ts, eyesOf): the least of each over the ticks it was led and worked.
    const eyes = eyesOf(world, "Sal");
    let nearDrawn = Infinity;
    let nearEyes = Infinity;
    const heard: string[] = [];
    let held = 0;
    for (let i = 0; i < 300; i++) {
      const got = play(n, 1, id, "left");
      held += got.held;
      heard.push(...got.heard);
      const at = (world.hands as unknown as { more?: { left?: { thing?: { p?: Vec3 } } } }).more?.left?.thing?.p ?? world.things.list.find((t) => t.id === id)!.p;
      const mid = world.men.Sal.headDrawn!.p;
      if (item === "clippers") {
        witness.observe();
        const h = world.men.Sal.headDrawn!;
        const own = rot([-h.q[0], -h.q[1], -h.q[2], h.q[3]], sub(at, mid));
        const onHead = Math.hypot(...own.map((v, j) => v / (h.halfM[j]! + 0.06))) <= 1;
        const area = !onHead ? "clear" : hairAt("Sal", "grey", own, h.halfM) ? "grey" :
          salsPartAt(own, h.halfM) === "bald" ? "bald" : "skin";
        exposure.push({ tick: world.tick - 1, wrist: [...world.hands.more!.left!.real!.p],
          front: rot(h.q, [0, 0, 1]), area, held: world.hands.left.holds === id });
      }
      if (world.hands.left.holds === id) {
        nearDrawn = Math.min(nearDrawn, Math.hypot(at[0] - mid[0], at[1] - mid[1], at[2] - mid[2]));
        nearEyes = Math.min(nearEyes, Math.hypot(at[0] - eyes[0], at[1] - eyes[1], at[2] - eyes[2]));
      }
    }
    const says = `the hand held the ${item} ${taken.held} ticks at the take and ${held} of 300 while it was led and worked; nearest the middle of Sal's head as drawn it stood ${(nearDrawn * 1000).toFixed(0)} mm, nearest the table's stand-in eyes ${(nearEyes * 1000).toFixed(0)} mm; the shop heard: ${[...taken.heard, ...heard].join(", ") || "nothing"}`;
    const sounds = world.sound.events.slice(soundFrom).filter((e) => e.id.startsWith("clip."));
    return { nearDrawn, nearEyes, heard, says, witness, exposure, sounds };
  };
  // THE PLACE CORRECTED (the lead's B3370, Dec 8, 2026). Old place: 0.19 m in front of his face as drawn, 312 mm
  // from the middle of his head as drawn, which is not in his hair: since the cut rule (B3301 (4)) clippers there
  // cut nothing (SEEN FAILING Dec 8, 2026, 1:21 AM MT: the shop heard nothing). New place: the top of his head as
  // drawn. The row's bar (under 0.35 m from the middle of his head as drawn) is not moved.
  it("the clippers, bought, taken and worked at the top of Sal's head as drawn: one bald contact, no extra offense as Sal moves under a stationary hand", () => {
    const got = workedAtSal("clippers", (world) => onSalsDrawnHead(world, [0, 0, 0], "top", 0));
    console.log(`MEASURED the clippers at the top of Sal's head as drawn: ${got.says}`);
    // The row is a row of a thing held within the shop's reach of his head as drawn: under 0.35 m (the row's own
    // number, not read from the shop's HEAD_REACH_M).
    expect(got.nearDrawn, got.says).toBeLessThan(0.35);
    const motor = got.sounds.filter((e) => e.id === "clip.buzz");
    expect(motor.map((e) => [e.action, e.key]), got.says).toEqual([["play", "clip.buzz"], ["stop", "clip.buzz"]]);
    expect(motor[0]!.loop, got.says).toBe(true);
    const from = motor[0]!.tick, until = motor[1]!.tick;
    expect(got.sounds.filter((e) => e.id === "clip.on" || e.id === "clip.off").map((e) => [e.id, e.tick]), got.says)
      .toEqual([["clip.on", from], ["clip.off", until]]);
    const run = got.exposure.filter((r) => r.tick >= from && r.tick < until);
    const first = run[0]!;
    const wrist = Math.max(...run.map((r) => dist(r.wrist, first.wrist)));
    const head = Math.max(...run.map((r) => dist(r.front, first.front)));
    const skin = run.find((r) => r.area === "skin");
    const why = `${got.says}; motor t${from} to ${until}, ${first.area} to skin t${skin?.tick ?? "never"}, wrist ${(wrist * 1000).toFixed(3)} mm, head turned ${(Math.asin(head / 2) * 360 / Math.PI).toFixed(2)} degrees`;
    console.log(`MEASURED ${why}`);
    expect(first.area, why).toBe("bald");
    expect(skin, why).toBeDefined();
    expect(run.every((r) => r.held && r.area !== "grey"), why).toBe(true);
    expect(wrist, why).toBeLessThan(0.0005);
    expect(head, why).toBeGreaterThan(0);
    expect(got.sounds.filter((e) => e.id === "clip.cut"), why).toEqual([]);
    expect(got.heard.filter((e) => /^use\.clippers\..*\.sal$/.test(e)), why).toEqual(["use.clippers.bald.sal"]);
    expect(got.witness.start.hair).toMatchObject({ salBald: true, salSidesCut: false });
    got.witness.check(why);
    // And at no other man.
    expect(got.heard.filter((e) => /^use\.clippers\..*\.(vince|donnie)$/.test(e)), got.says).toEqual([]);
  });
  // THE OLD PLACE KEEPS ITS WITNESS BY ANOTHER THING. At the top of his head the clippers stand 323 mm from the
  // table's stand-in eyes at the nearest (MEASURED Dec 8, 2026, 1:42 AM MT), inside 0.4 m of them: the row above
  // would pass with manAt read at the stand-in eyes, as it was before the aim. The hairspray, which the shop hears
  // at a man wherever it is worked within reach of him, is worked at the old place, 0.19 m in front of his face as
  // drawn and over 0.4 m from the stand-in eyes (the row's own bar): heard at Sal only if manAt reads his head as
  // drawn. SEEN FAILING Dec 8, 2026, 1:43 AM MT with manAt tried at the stand-in eyes (the shop heard nothing; the
  // clippers' row above passed there).
  // THE WRIST 0.17 m BEFORE HIS FACE, NOT 0.19 (Dec 15, 2026). With the aim read at his rest the can at 0.19 stood
  // 356 mm from the middle of his head as drawn, past this row's own 0.35 m (the shop heard it at Sal all the same);
  // both bars of the row are as they were.
  it("the hairspray, bought, taken and worked 0.17 m in front of Sal's face as drawn, further than 0.4 m from the table's stand-in eyes: the shop hears it sprayed at Sal (use.hairspray.spray.sal)", () => {
    const got = workedAtSal("hairspray", (world) => onSalsDrawnHead(world, [0, 0, 0], "face", 0.17));
    console.log(`MEASURED the hairspray in front of Sal's face as drawn: ${got.says}`);
    expect(got.nearDrawn, got.says).toBeLessThan(0.35);
    expect(got.nearEyes, got.says).toBeGreaterThan(0.4);
    expect(got.heard.filter((e) => e === "use.hairspray.spray.sal").length, got.says).toBeGreaterThan(0);
    expect(got.heard.filter((e) => /^use\.hairspray\..*\.(vince|donnie)$/.test(e)), got.says).toEqual([]);
  });
});

describe("the held can and the blast on Donnie, by the hands (the lead's B8269, Dec 16, 2026: \"test through the held can on Donnie and blast on Donnie\"; script G4.m02, G4.m16)", () => {
  /**
   * The thing bought, taken by the left hand, led to a forearm short of Donnie's face on the line from the player's
   * own head (the place of the rows at Vince above, at his layout eyes) and worked there: the index finger closed
   * twice, the hand turned over. Read: every event of the shop's, and how near the thing came to his head as drawn.
   */
  const workedAt = (item: string, man: Man) => {
    const n = nightByHands(`shop.buy:${item}`);
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, `the ${item} was not served in 2,400 ticks`).not.toBeNull();
    const still = world.tick;
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    const taken = play(n, 150, id, "left");
    const when: string[] = [...taken.when];
    // The aim is read when he sits at rest (the rows at Sal below say why), and the hand stays where it was led.
    let waited = 0;
    while (world.men[man].action !== "idle" && waited < 600) {
      play(n, 1, id, "left");
      waited++;
    }
    const eyes = eyesOf(world, man);
    const head = world.hands.head.p;
    const d = Math.hypot(eyes[0] - head[0], eyes[1] - head[1], eyes[2] - head[2]);
    // THE CAMERA STANDS OFF AS THE TWO CANS DO (tests/shop.spray-aim.ts, standOff): the hands now hold it lens out of
    // the fist (9a1f0cfa7), and 0.25 m short of Sal's eyes the hand is kept out of his drawn head with the lens off
    // him. SEEN FAILING on 372b0bac8, 7:03 PM MT: the cell at Sal heard nothing, the flash on tick 1153.
    const short: Vec3 = AIMED.has(item) || item === "camera" ? standOff(world, man) : [eyes[0] + ((head[0] - eyes[0]) * 0.25) / d, eyes[1] + 0.05, eyes[2] + ((head[2] - eyes[2]) * 0.25) / d];
    // The clippers and the tonic are worked on his head: at the top of his head as drawn (the rows at Vince above).
    const led = world.tick;
    // The camera's lens is turned on him where it was always led (B9510: its picture is of the man in the lens).
    // B11140: Sal's hair is his grey behind his ear, a measured place (salsGreyOwn); the top of his head is his bald
    // top (the row "worked at the top of Sal's head as drawn" keeps that place).
    const salsGrey = item === "clippers" && man === "Sal";
    const atGrey = (out: number) => leftWristFor(world, onDrawnHead(world, "Sal", salsGreyOwn(world, out)));
    const to = salsGrey ? atGrey(0) : item === "clippers" || item === "tonic" ? onDrawnHead(world, man, [0, 0, 0], "top", 0) : short;
    const worked = n.leadAndWork("left", to, salsGrey ? 120 : 40, 90, AIMED.has(item) || item === "camera" ? man : undefined, salsGrey ? atGrey(0.3) : undefined);
    const duration = Math.max(300, 2 * worked.ticks + worked.hold);
    const heard: string[] = [...taken.heard];
    let held = 0;
    let nearDrawn = Infinity;
    for (let i = 0; i < duration; i++) {
      const got = play(n, 1, id, "left");
      held += got.held;
      heard.push(...got.heard);
      when.push(...got.when);
      const at = world.things.list.find((t) => t.id === id)!.p;
      const mid = world.men[man].headDrawn!.p;
      if (world.hands.left.holds === id) nearDrawn = Math.min(nearDrawn, Math.hypot(at[0] - mid[0], at[1] - mid[1], at[2] - mid[2]));
    }
    const marks = (world.shop as unknown as { marks?: Record<string, Record<string, unknown>> }).marks?.[man] ?? {};
    const says = `the hand held the ${item} ${taken.held} ticks at the take and ${held} of ${duration} while it was led and worked at ${man}; nearest the middle of his head as drawn it stood ${(nearDrawn * 1000).toFixed(0)} mm; the shop heard: ${heard.join(", ") || "nothing"}; world.shop.marks.${man} ${JSON.stringify(marks)}; flashTick ${String((world.shop as unknown as { flashTick?: number | null }).flashTick ?? null)}`;
    const route = `ROUTE ${item} worked at ${man}: Buy pressed on tick 31, it lay still on ${still}, the take asked on ${still + 120}, he sat at rest and the hand was led from ${led} (${waited} ticks waited for him), ${when.join(", ") || "nothing heard"}`;
    return { heard, nearDrawn, marks, world, says, route };
  };
  const workedAtDonnie = (item: string) => workedAt(item, "Donnie");

  // EIGHT THINGS WORKED BY THE HAND AT EACH OF THE THREE MEN (the lead's B8269 and B8295, Dec 16, 2026): bought,
  // taken by the left hand, led to him and worked, each is heard at that man and at no other, once. MEASURED on
  // 8a4a639d + this row, 12:50 AM MT: 24 of 24; the thing stood 155 to 336 mm from the middle of his drawn head.
  const cells: readonly [string, Man, string][] = [
    ["whiskey_bottle", "Sal", "hands.drink.sal"], ["whiskey_bottle", "Donnie", "hands.drink.donnie"], ["whiskey_bottle", "Vince", "hands.drink.vince"],
    ["beer", "Sal", "hands.drink.sal"], ["beer", "Donnie", "hands.drink.donnie"], ["beer", "Vince", "hands.drink.vince"],
    ["glass", "Sal", "hands.drink.sal"], ["glass", "Donnie", "hands.drink.donnie"], ["glass", "Vince", "hands.drink.vince"],
    ["tonic", "Sal", "use.tonic.grow.sal"], ["tonic", "Donnie", "use.tonic.nothing.donnie"], ["tonic", "Vince", "use.tonic.nothing.vince"],
    ["camera", "Sal", "use.camera.shot.sal"], ["camera", "Donnie", "use.camera.shot.donnie"], ["camera", "Vince", "use.camera.shot.vince"],
    ["extinguisher", "Sal", "use.extinguisher.blast.sal"], ["extinguisher", "Donnie", "use.extinguisher.blast.donnie"], ["extinguisher", "Vince", "use.extinguisher.blast.vince"],
    ["hairspray", "Sal", "use.hairspray.spray.sal"], ["hairspray", "Donnie", "use.hairspray.spray.donnie"], ["hairspray", "Vince", "use.hairspray.spray.vince"],
    ["clippers", "Sal", "use.clippers.sides.sal"], ["clippers", "Donnie", "use.clippers.mullet.donnie"], ["clippers", "Vince", "use.clippers.hair.vince"],
  ];
  it.each(cells)("the %s worked by the hand at %s: the shop hears %s, once, and nothing on another man", (item, man, event) => {
    const got = workedAt(item, man);
    console.log(got.route);
    expect(got.heard.filter(onAMan), got.says).toEqual([event]);
  });

  it("the hairspray, bought, taken and worked a forearm short of Donnie's face: the shop hears it sprayed at Donnie (use.hairspray.spray.donnie), at no other man, nothing else on a man, and he is wet with it (world.shop.marks.Donnie.wetUntil)", () => {
    const got = workedAtDonnie("hairspray");
    console.log(`MEASURED the held can on Donnie: ${got.says}`);
    expect(got.nearDrawn, got.says).toBeLessThan(0.4);
    expect(got.heard.filter((e) => e === "use.hairspray.spray.donnie").length, got.says).toBeGreaterThan(0);
    expect(got.heard.filter(onAMan).filter((e) => e !== "use.hairspray.spray.donnie"), got.says).toEqual([]);
    // Wet with it (the shop's mark of a spray), and neither sooty nor frosted.
    expect(typeof got.marks.wetUntil, got.says).toBe("number");
    expect({ soot: got.marks.sootUntil, frost: got.marks.frostUntil }, got.says).toEqual({ soot: null, frost: null });
  });

  it("the extinguisher, bought, taken, its pin pulled and squeezed a forearm short of Donnie's face: the blast is heard on Donnie (use.extinguisher.blast.donnie), at no other man, and he is frosted (world.shop.marks.Donnie.frostUntil)", () => {
    const got = workedAtDonnie("extinguisher");
    console.log(`MEASURED the blast on Donnie: ${got.says}`);
    expect(got.heard.filter((e) => e === "use.extinguisher.blast.donnie").length, got.says).toBeGreaterThan(0);
    expect(got.heard.filter(onAMan).filter((e) => e !== "use.extinguisher.blast.donnie"), got.says).toEqual([]);
    // Frosted: the mark has its end, a tick, and no other mark is put on him.
    expect(typeof got.marks.frostUntil, got.says).toBe("number");
    expect({ soot: got.marks.sootUntil, wet: got.marks.wetUntil }, got.says).toEqual({ soot: null, wet: null });
  });
});

describe("a night the made-up player plays (autoplay): the shop hears nothing of his hands (the lead's B2828, 1)", () => {
  const nights: readonly [string, number][] = [
    ["night.first", 2],
    ["night.later", 1987],
    ["night.first", 7],
  ];
  it.each(nights)("%s, seed %i, 36,000 ticks: no throw, no work, no pour, no touch on a man and no hold on a man's glass is heard", (preset, seed) => {
    const night = startNight({ preset, seed, mode: "capture", autoplay: true });
    for (let i = 0; i < 36_000; i++) night.engine.step(1);
    expect(night.engine.world.game.started, "the game did not start").toBe(true);
    expect(night.engine.world.game.stepNumber, "the game did not go on").toBeGreaterThan(0);
    expect(night.set.shop.heardByHands().map((h) => `${h.tick} ${h.by} ${h.what}`), `game step ${night.engine.world.game.stepNumber}`).toEqual([]);
  });
});

describe("a thing held to the lit lighter in the other hand (kit/13-SHOP.md, section 5: \"Light the fuse with the lighter\"; \"spray it through the lighter's flame\")", () => {
  const rows: readonly [string, string, boolean][] = [
    ["firecrackers", "use.firecrackers.string", false],
    ["bottle_rocket", "use.bottle_rocket.launch", false],
    ["hairspray", "use.hairspray.fire", true],
  ];
  it.each(rows)("%s: the left hand takes the room's lighter and flicks it, the right takes the bought thing and brings it to the flame: %s", (item, event, work) => {
    const n = nightByHands(`shop.buy:${item}`);
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, `the ${item} was not served in 2,400 ticks`).not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
    const lighter = play(n, 150, "lighter", "left");
    hands.add([{ do: "take", hand: "right", thing: id! }]);
    const taken = play(n, 150, id, "right");
    // The lighter is flicked where the left hand holds it: the index finger opens and closes, twice.
    n.leadAndWork("left", world.hands.left.wrist.p, 2, 60);
    const flick = play(n, 80, "lighter", "left");
    const flame = world.things.list.find((t) => t.id === "lighter")!.p;
    const from = world.things.list.find((t) => t.id === id)!.p;
    const wrist = world.hands.right.wrist.p;
    // The right wrist is led so that the thing it holds comes to the lighter.
    const to: Vec3 = [wrist[0] + flame[0] - from[0], wrist[1] + flame[1] - from[1] + 0.05, wrist[2] + flame[2] - from[2]];
    if (work) n.leadAndWork("right", to, 40, 90);
    else n.leadTo("right", to, 40, 90);
    const got = play(n, 300, id, "right");
    const least = Math.hypot(...world.things.list.find((t) => t.id === id)!.p.map((v, i) => v - flame[i]!));
    expect(
      [...flick.heard, ...got.heard].filter((e) => e === event),
      `no ${event}. The left hand held the lighter ${lighter.held} of 150 ticks, the right held the ${item} ${taken.held} of 150 and ${got.held} of 300; lit: ${world.shop.lighterLit}; the thing ended ${least.toFixed(3)} m from the lighter; the shop heard: ${[...flick.heard, ...got.heard].join(", ") || "nothing"}`,
    ).toEqual([event]);
  });
});

describe("a bare hand on a man: the right wrist led to him (kit/13-SHOP.md, section 6)", () => {
  // Where the wrist is led: to the man's head AS DRAWN (world.men.<man>.headDrawn): the cheek is 20 mm before his
  // face and 0.04 m under the middle of his head, the crown 20 mm over the top of it, both along the head's own
  // axes; the shoulder is given from the middle of his head as drawn in the room's axes (it does not turn with his
  // head). Until Dec 7, 2026 these rows led it from the table's eyes of the layout, and until Dec 8, 2026 (B3339)
  // Vince's and Donnie's from world.men.<man>.head, the stand-in puppet's head, 54.6 and 46.8 mm from the middle of
  // the head as drawn on tick 30: the same five acts and the same five events, aimed at the man the player sees.
  const CHEEK: Vec3 = [0, -0.04, 0];
  const BEFORE_FACE_M = 0.02;
  const OVER_TOP_M = 0.02;
  /** Donnie's shoulder from the middle of his head as drawn, in the room's axes. */
  const SHOULDER: Vec3 = [-0.02, -0.28, 0.14];
  const shoulderOf = (w: World, man: Man): Vec3 => {
    const h = w.men[man].headDrawn;
    expect(h, `world.men.${man}.headDrawn`).toBeDefined();
    return [h!.p[0] + SHOULDER[0], h!.p[1] + SHOULDER[1], h!.p[2] + SHOULDER[2]];
  };
  const rows: readonly [string, Man, (w: World) => Vec3, number, number, boolean, string][] = [
    ["a slap on Vince's cheek: the open hand comes fast and goes", "Vince", (w) => onDrawnHead(w, "Vince", CHEEK, "face", BEFORE_FACE_M), 8, 2, false, "hands.slap.vince"],
    ["a fast closed fist at Vince's face (dodged or blocked; twice on his temper)", "Vince", (w) => onDrawnHead(w, "Vince", CHEEK, "face", BEFORE_FACE_M), 8, 2, true, "hands.fist.vince"],
    ["a pat on Donnie's shoulder: the hand comes slowly and rests (heard by the hands' witness, blockedBy: it stays heard with the shop's HEAD_MARGIN_M at 0)", "Donnie", (w) => shoulderOf(w, "Donnie"), 40, 30, false, "hands.pat.donnie"],
    ["a pat on Sal's bald head: the hand comes slowly and rests on the crown", "Sal", (w) => onDrawnHead(w, "Sal", [0, 0, 0], "top", OVER_TOP_M), 50, 40, false, "hands.head.sal"],
    ["Donnie's hair messed up: the hand rests on the crown of his head (heard by the hands' witness, blockedBy: it stays heard with the shop's HEAD_MARGIN_M at 0)", "Donnie", (w) => onDrawnHead(w, "Donnie", [0, 0, 0], "top", OVER_TOP_M), 40, 60, false, "hands.hair.donnie"],
  ];
  it.each(rows)("%s", (_name, man, at, ticks, hold, fist, event) => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const to = at(n.world);
    n.leadRight(to, ticks, hold, fist);
    const got = play(n, 2 * ticks + hold + 120, null, "right");
    expect(
      got.heard.filter((e) => e.startsWith("hands.")),
      `the hand on ${man}, led to (${to.map((v) => v.toFixed(3)).join(", ")}), is to raise ${event} once. The hands held the clay hand back (world.hands.more.right.blocked) on ${got.heldBack} ticks; the shop heard: ${got.heard.join(", ") || "nothing"}`,
    ).toEqual([event]);
  });
});

describe("thrown at Sal and at Donnie, and the bare hand on each of the three men, by the hands (the lead's B8295 and B8302, Dec 16, 2026)", () => {
  // The rows above throw at Vince and lay one hand on one man by its own row. These throw the bought thing at the
  // two other men and lay the same four hands on all three. MEASURED on 3c677496 + these rows, 12:53 AM MT: 26 of
  // 26. Each prints its route with the game's own ticks (ROUTE ...), for the men's answers.
  const thrown: readonly [string, Man, string][] = [
    ["ball", "Sal", "use.ball.hit.sal"], ["ball", "Donnie", "use.ball.catch.donnie"],
    ["darts", "Sal", "use.darts.hit.sal"], ["darts", "Donnie", "use.darts.hit.donnie"],
    ["dice", "Sal", "hands.throw.sal"], ["dice", "Donnie", "hands.throw.donnie"],
    ["quarters", "Sal", "hands.throw.sal"], ["quarters", "Donnie", "hands.throw.donnie"],
    ["peanuts", "Sal", "hands.throw.sal"], ["peanuts", "Donnie", "hands.throw.donnie"],
    ["whiskey_bottle", "Sal", "hands.throw.sal"], ["whiskey_bottle", "Donnie", "hands.throw.donnie"],
    ["camera", "Sal", "hands.throw.sal"], ["camera", "Donnie", "hands.throw.donnie"],
  ];
  it.each(thrown)("the %s, bought, taken and tossed at %s: the table writes its hit on him and the shop hears %s, once, and nothing on another man", (item, man, event) => {
    const got = boughtThrownAt(item, man);
    console.log(got.route);
    expect(got.tableRows, `the table wrote no hit on ${man} for the ${item}; the hand held it ${got.held} ticks`).toContain(`hit on ${man}`);
    expect(got.heard.filter(onAMan), `the shop heard of the ${item} thrown at ${man}: ${got.heard.join(", ") || "nothing"}`).toEqual([event]);
  });

  // The same four hands on each man, led to his head as drawn: 20 mm before his cheek (fast and open, fast and
  // closed, slow and resting) and 20 mm over the top of his head (slow and resting).
  const laid: readonly [Man, string, number, number, boolean, "face" | "top", string][] = [
    ["Sal", "an open hand fast to the cheek", 8, 2, false, "face", "hands.slap.sal"],
    ["Sal", "a closed fist fast to the face", 8, 2, true, "face", "hands.fist.sal"],
    ["Sal", "a hand that comes slowly and rests on the cheek", 40, 30, false, "face", "hands.pat.sal"],
    ["Sal", "a hand that comes slowly and rests on the crown", 50, 40, false, "top", "hands.head.sal"],
    ["Donnie", "an open hand fast to the cheek", 8, 2, false, "face", "hands.slap.donnie"],
    ["Donnie", "a closed fist fast to the face", 8, 2, true, "face", "hands.fist.donnie"],
    ["Donnie", "a hand that comes slowly and rests on the cheek", 40, 30, false, "face", "hands.pat.donnie"],
    ["Donnie", "a hand that comes slowly and rests on the crown", 50, 40, false, "top", "hands.hair.donnie"],
    ["Vince", "an open hand fast to the cheek", 8, 2, false, "face", "hands.slap.vince"],
    ["Vince", "a closed fist fast to the face", 8, 2, true, "face", "hands.fist.vince"],
    ["Vince", "a hand that comes slowly and rests on the cheek", 40, 30, false, "face", "hands.pat.vince"],
    ["Vince", "a hand that comes slowly and rests on the crown", 50, 40, false, "top", "hands.hair.vince"],
  ];
  it.each(laid)("on %s, %s: the shop hears its one event", (man, what, ticks, hold, fist, where, event) => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const from = n.world.tick;
    const to = where === "top" ? onDrawnHead(n.world, man, [0, 0, 0], "top", 0.02) : onDrawnHead(n.world, man, [0, -0.04, 0], "face", 0.02);
    n.leadRight(to, ticks, hold, fist);
    const got = play(n, 2 * ticks + hold + 120, null, "right");
    console.log(`ROUTE bare hand on ${man}, ${what}: led from tick ${from}, ${got.when.join(", ") || "nothing heard"}; held back by the hands on ${got.heldBack} ticks`);
    expect(got.heard.filter((e) => e.startsWith("hands.")), `${what}, on ${man}: the shop heard ${got.heard.join(", ") || "nothing"}`).toEqual([event]);
  });
});

describe("a bare hand on a man is placed by the built man's own head, not by the table's stand-in eyes (found Dec 7, 2026: the layout's eyes lie 0.12 to 0.17 m under the middle of the built heads; Sal's lie under his mouth)", () => {
  // Sal's two rows are led to his head AS DRAWN (world.men.Sal.headDrawn; the lead's B2949). Until the shop's zones
  // were aimed at it they were led from world.men.Sal.head, the stand-in 195 mm from the drawn head: "at the height
  // of Sal's mouth" rested behind his drawn nape, and "0.25 m over his head's middle" inside the drawn head's zone
  // (world.men.Sal.mouth is the stand-in's too: on tick 30 it stands inside the drawn head, 49 mm behind its middle).
  it("a hand that comes slowly and rests on Sal's face, 0.08 m under the middle of his head as drawn, is a pat, not a pat on his bald head", () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const to = onSalsDrawnHead(n.world, [0, -0.08, 0], "face", 0.02);
    n.leadRight(to, 50, 40);
    const got = play(n, 2 * 50 + 40 + 120, null, "right");
    expect(got.heard.filter(onAMan), `the hand led to (${to.map((v) => v.toFixed(3)).join(", ")}), 20 mm before Sal's face and 0.08 m under the middle of his drawn head; held back ${got.heldBack} ticks; the shop heard: ${got.heard.join(", ") || "nothing"}`).toEqual(["hands.pat.sal"]);
  });
  it("a hand that comes slowly to rest clear over Sal's crown (0.15 m over the top of his head as drawn) is not on him: nothing is heard", () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const to = onSalsDrawnHead(n.world, [0, 0, 0], "top", 0.15);
    n.leadRight(to, 50, 40);
    const got = play(n, 2 * 50 + 40 + 120, null, "right");
    expect(got.heard.filter(onAMan), `the hand led to (${to.map((v) => v.toFixed(3)).join(", ")}), 0.15 m over the top of Sal's drawn head; held back ${got.heldBack} ticks; the shop heard: ${got.heard.join(", ") || "nothing"}`).toEqual([]);
  });
  it("an open hand that comes fast to the cheek of the built Vince and goes is a slap", () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    // Led to his head AS DRAWN since Dec 8, 2026 (B3339): 20 mm before his face, 0.04 m under the middle of it.
    const to = onDrawnHead(n.world, "Vince", [0, -0.04, 0], "face", 0.02);
    const middle = n.world.men.Vince.headDrawn!.p;
    n.leadRight(to, 8, 2);
    const got = play(n, 2 * 8 + 2 + 120, null, "right");
    expect(got.heard.filter(onAMan), `the hand led to (${to.map((v) => v.toFixed(3)).join(", ")}) (the middle of his head as drawn at the height ${middle[1].toFixed(3)}, the layout's eyes ${eyesOf(n.world, "Vince")[1].toFixed(3)}); held back ${got.heldBack} ticks; the shop heard: ${got.heard.join(", ") || "nothing"}`).toEqual(["hands.slap.vince"]);
  });
});

describe("the hand closes on a thing a man wears or has in his mouth (kit/13-SHOP.md, section 6: \"Takes hold of a man's own things: cigar, toothpick, chain\"; script/shop_events.json: hands.jacket.vince; the lead's B2842, 4, and B8059)", () => {
  // None of the four is a thing of world.things. Until Dec 15, 2026 the four rows stood here as expected failures
  // (NOT MET, B2842: "the shop would need to hear a hand closed within HAND_LENGTH_M of a named place of it on the
  // man, which the world does not give"), led to this file's own stand-in places; MEASURED then, run plain: the shop
  // heard hands.head.sal for the cigar and hands.pat.<man> for the other three, never the grab.
  // By the lead's B8059 the shop hears them (src/shop/hears.ts, ownPlacesOf): Sal's cigar where his own system says
  // it is drawn (world.men.Sal.headDrawn.cigar), the other three at world.men.<man>.own where his system writes it
  // (the lead's key, 5444f1c76) and until then at THE SHOP'S OWN SUM from his head as drawn, read from no bone.
  // The rows lead the right wrist to the place the shop says, in 50 ticks; the hand closes for 40 ticks, opens and
  // goes back. `byBone` is printed, not held: it turns true when the men's builders write `own`.
  const rows: readonly [string, Man, "cigar" | "toothpick" | "chain" | "jacket", string][] = [
    ["Sal's cigar", "Sal", "cigar", "hands.grab.cigar.sal"],
    ["Vince's toothpick", "Vince", "toothpick", "hands.grab.toothpick.vince"],
    ["Donnie's chain", "Donnie", "chain", "hands.grab.chain.donnie"],
    ["Vince's jacket", "Vince", "jacket", "hands.jacket.vince"],
  ];
  it.each(rows)("the hand closes on %s (he holds on, pulls back or covers it): the shop raises its event once, and no pat of the landing that brought the hand there", (_name, man, thing, event) => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const place = ownPlacesOf(n.world).find((o) => o.man === man && o.thing === thing);
    expect(place, `the shop says no place for ${man}'s ${thing}`).toBeDefined();
    const to = place!.p;
    n.leadAndClose("right", to, 50, 40);
    const got = play(n, 2 * 50 + 40 + 120, null, "right");
    expect(
      got.heard.filter(onAMan),
      `the hand closed at (${to.map((v) => v.toFixed(2)).join(", ")}) on ${man}'s ${thing} (by bone: ${place!.byBone}) is to raise ${event} once. The hands held the clay hand back on ${got.heldBack} ticks; the shop heard: ${got.heard.join(", ") || "nothing"}`,
    ).toEqual([event]);
  });

  it("an OPEN hand led to the same four places closes on nothing: no grab is heard (a pat, a touch of Sal's head or nothing, never the hold)", () => {
    for (const [, man, thing] of rows) {
      const n = nightByHands(null);
      n.night.engine.step(30);
      const to = ownPlacesOf(n.world).find((o) => o.man === man && o.thing === thing)!.p;
      n.leadRight(to, 50, 40);
      const got = play(n, 2 * 50 + 40 + 120, null, "right");
      // VINCE'S JACKET IS THE ONE THAT IS HEARD OF AN OPEN HAND, where his own system gives its place (by bone:
      // world.men.Vince.own.jacket, the men's 7b803a49, Dec 15, 2026): script/shop_events.json, hands.jacket.vince,
      // "The player's hand closes on Vince's jacket or rests on it (a pat that lands and leaves is hands.pat.vince)".
      // This hand rests there 40 ticks: that is the script's "rests on it", once. On the stage 1276a562 this row
      // read "the shop heard: hands.jacket.vince" against the bar of before the bone ("never the hold").
      const place = ownPlacesOf(n.world).find((o) => o.man === man && o.thing === thing)!;
      const rested = thing === "jacket" && place.byBone ? ["hands.jacket.vince"] : [];
      expect(got.heard.filter((e) => e.startsWith("hands.grab.") || e === "hands.jacket.vince"), `an open hand at ${man}'s ${thing} (by bone: ${place.byBone}); the shop heard: ${got.heard.join(", ") || "nothing"}`).toEqual(rested);
    }
  });

  it("an OPEN hand that lands on Vince's jacket and leaves at once is a pat (hands.pat.vince), not hands.jacket.vince", () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const to = ownPlacesOf(n.world).find((o) => o.man === "Vince" && o.thing === "jacket")!.p;
    n.leadRight(to, 50, 0);
    const got = play(n, 2 * 50 + 120, null, "right");
    expect(got.heard.filter(onAMan), `an open hand to Vince's jacket and straight back; the shop heard: ${got.heard.join(", ") || "nothing"}`).toEqual(["hands.pat.vince"]);
  });
});

describe("a peanut by hands (the talk's rows C6.m01 peanut.eat and C6.m05 peanut.in_glass)", () => {
  const peanuts = (world: World) => world.things.list.filter((t) => t.kind === "peanut" && t.where !== "away").map((t) => t.id);

  /**
   * A night in which the right hand is led so that its grip point comes 0.02 m over the middle of the bowl of
   * peanuts, from 0.25 m above it, closes there 40 ticks, opens and goes back, and 60 ticks more are played. The way
   * is the table's builder's own (his probe of Dec 8, 2026, agent/blender-table c8bb4324, tools/table-scratch/
   * shop-three, P1 with the wrist led from above): the table then makes one thing of kind "peanut"
   * (src/scenes/table/peanut.ts). Until Dec 8, 2026 these rows named the bowl to a take of the hands' script; the
   * hand then took hold of the bowl and no peanut was made (his print: "peanuts none; the bowl where floor").
   */
  const peanutOutOfTheBowl = () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const bowl = n.world.things.list.find((t) => t.kind === "peanut_bowl")!;
    const wrist = n.world.hands.right.wrist;
    const g = gripPointOf(wrist);
    const to: Vec3 = [bowl.p[0] - (g[0] - wrist.p[0]), bowl.p[1] + 0.02 - (g[1] - wrist.p[1]), bowl.p[2] - (g[2] - wrist.p[2])];
    n.leadAndClose("right", to, 50, 40, [to[0], to[1] + 0.25, to[2]]);
    n.night.engine.step(2 * 50 + 40 + 60);
    return { n, ids: peanuts(n.world) };
  };

  /**
   * The peanut is taken by the left hand (180 ticks), the wrist is led in 60 ticks so that the peanut stands 0.2 m
   * over the middle of Sal's glass and held there, the hand lets go on the 90th tick, and 300 ticks more are played
   * (the table's builder's probe P4, "drop": the table's row "landed on glass.Sal").
   */
  const letGoOverSalsGlass = (n: ReturnType<typeof nightByHands>, id: string) => {
    const w = n.world;
    const glass = w.things.list.find((t) => t.id === "glass.Sal")!;
    const t = w.things.list.find((x) => x.id === id)!;
    n.hands.add([{ do: "take", hand: "left", thing: id }]);
    const taken = play(n, 180, id, "left");
    const wrist = w.hands.left.wrist.p;
    n.leadTo("left", [wrist[0] + glass.p[0] - t.p[0], wrist[1] + glass.p[1] + 0.2 - t.p[1], wrist[2] + glass.p[2] - t.p[2]], 60, 60);
    const led = play(n, 90, id, "left");
    n.hands.add([{ do: "drop", hand: "left" }]);
    const got = play(n, 300, id, "left");
    const said = `The left hand held the peanut ${taken.held} of 180 ticks at the take and ${led.held} of 90 while it was led over the glass; the table's rows for it: ${[...led.tableRows, ...got.tableRows].join(", ") || "none"}; glass.Sal counts ${String(glass.data.peanuts)}; the shop heard: ${[...taken.heard, ...led.heard, ...got.heard].join(", ") || "nothing"}`;
    return { heard: [...taken.heard, ...led.heard, ...got.heard], tableRows: [...led.tableRows, ...got.tableRows], counted: glass.data.peanuts, said };
  };

  // Until Dec 8, 2026 the mark said only "NOT MET (B2793)" and the row failed before the shop was asked anything: "no
  // thing of kind peanut is in the room after the hand went into the bowl". The table does make the peanut and does
  // say where it landed (its builder's print of Dec 8, 9:47 AM MT, P1 and P4), so the row takes the peanut and lets
  // it go the table's way now (the lead's B3816 (3b)) and what was not met was the shop's own: "the shop does not
  // hear the table's row landed on glass.Sal". SEEN FAILING so, with the mark off, Dec 8, 2026, 11:51 AM MT: "the peanut landed in Sal's glass and the shop did not send
  // peanut.in_glass alone. The left hand held the peanut 97 of 180 ticks at the take and 90 of 90 while it was led
  // over the glass; the table's rows for it: landed on glass.Sal; glass.Sal counts 1; the shop heard: nothing". The
  // shop hears the row now (src/shop/hears.ts, peanutsInGlassHeard) and the row is plain.
  it("a peanut is taken out of the bowl by a closed hand, led over Sal's glass and let go: peanut.in_glass is sent, once, and nothing else", () => {
    const { n, ids } = peanutOutOfTheBowl();
    expect(ids, "no thing of kind peanut is in the room after the hand closed in the bowl").not.toEqual([]);
    const got = letGoOverSalsGlass(n, ids[0]!);
    expect(got.tableRows, `the table wrote no row for the peanut in Sal's glass. ${got.said}`).toContain("landed on glass.Sal");
    expect(got.heard.filter(onAMan).concat(got.heard.filter((e) => e.startsWith("peanut."))), `the peanut landed in Sal's glass and the shop did not send peanut.in_glass alone. ${got.said}`).toEqual(["peanut.in_glass"]);
  });

  // THE TABLE'S PART OF THE PEANUT IN SAL'S GLASS, held by itself (written while the row above was an expected
  // failure, which passes whatever fails in it): a peanut was made, taken, and landed in the glass by the table's
  // own row and count.
  it("a peanut out of the bowl, let go over Sal's glass: the table makes the peanut, writes its own row, landed on glass.Sal, and the glass counts 1", () => {
    const { n, ids } = peanutOutOfTheBowl();
    expect(ids, "no thing of kind peanut is in the room after the hand closed in the bowl").toHaveLength(1);
    const got = letGoOverSalsGlass(n, ids[0]!);
    expect(got.tableRows, got.said).toContain("landed on glass.Sal");
    expect(got.counted, got.said).toBe(1);
  });

  /**
   * The peanut is taken by the right hand (180 ticks), the wrist is led in 40 ticks so that the peanut comes to the
   * player's mouth as the table reads it (src/scenes/table/peanut.ts, mouthOf: under the eyes of the head), stays 20
   * ticks and goes back, and 240 ticks are played in all (the table's builder's probe P5, "the wrist led so the
   * peanut comes to the mouth"). Until Dec 8, 2026 the row led the wrist to a place 70 mm under and 60 mm before the
   * eyes; his print: there the peanut comes no nearer the mouth than 165 mm, and the table eats one within 100 mm.
   */
  const broughtToTheMouth = (n: ReturnType<typeof nightByHands>, id: string) => {
    const w = n.world;
    const t = w.things.list.find((x) => x.id === id)!;
    n.hands.add([{ do: "take", hand: "right", thing: id }]);
    const taken = play(n, 180, id, "right");
    const wrist = w.hands.right.wrist.p;
    const m = mouthOf(w);
    n.leadRight([wrist[0] + m[0] - t.p[0], wrist[1] + m[1] - t.p[1], wrist[2] + m[2] - t.p[2]], 40, 20);
    const eventsBefore = n.night.set.shop.dispatchedEvents().length;
    const tableRows: string[] = [];
    /** The game's happenings named peanut.eat, each with the man it names. */
    const told: string[] = [];
    let held = 0;
    for (let i = 0; i < 240; i++) {
      n.night.engine.step(1);
      if (w.hands.right.holds === id) held++;
      for (const h of w.things.happened) if (h.id === id) tableRows.push(`${h.what} on ${h.on}`);
      for (const h of w.game.happenings) {
        const g = h as { kind: string; name?: string; man?: string | null };
        if (g.kind === "thing_done" && g.name === "peanut.eat") told.push(String(g.man));
      }
    }
    const heard = [...taken.heard, ...n.night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event)];
    const counted = w.things.made["peanut.eaten"];
    const said = `The right hand held the peanut ${taken.held} of 180 ticks at the take and ${held} of 240 while it was led to the mouth; the table's rows for it: ${tableRows.join(", ") || "none"}; world.things.made["peanut.eaten"] ${String(counted)}; the peanut where "${t.where}"; the shop sent: ${heard.join(", ") || "nothing"}; the game's happenings named peanut.eat: ${told.length}`;
    return { heard, tableRows, told, counted, where: t.where, said };
  };

  // Until Dec 8, 2026 the mark said only "NOT MET (B2793)" and the row failed before the shop was asked anything: "no
  // thing of kind peanut is in the room after the hand went into the bowl". The table does make the peanut and does
  // count one eaten (its builder's print of Dec 8, 9:47 AM MT, P1 and P5), so the row takes the peanut and brings it
  // to the mouth the table's way now (the lead's B3816 (3c)) and what was not met was the shop's own: "the shop does
  // not write the happening from the table's count of peanuts eaten". SEEN FAILING so, with the mark off, Dec 8,
  // 2026, 11:53 AM MT: "the peanut was eaten and the shop did not send peanut.eat alone.
  // The right hand held the peanut 114 of 180 ticks at the take and 36 of 240 while it was led to the mouth; the
  // table's rows for it: eaten on You; world.things.made["peanut.eaten"] 1; the peanut where "away"; the shop sent:
  // nothing; the game's happenings named peanut.eat: 0". The shop reads the count now (src/shop/hears.ts,
  // peanutsEatenCount) and the row is plain.
  it("a peanut is taken out of the bowl by a closed hand and brought to the player's mouth: peanut.eat is sent, once, and the game says it once, of no man", () => {
    const { n, ids } = peanutOutOfTheBowl();
    expect(ids, "no thing of kind peanut is in the room after the hand closed in the bowl").not.toEqual([]);
    const got = broughtToTheMouth(n, ids[0]!);
    expect(got.tableRows, `the table wrote no row for the peanut eaten. ${got.said}`).toContain("eaten on You");
    expect(got.heard.filter(onAMan).concat(got.heard.filter((e) => e.startsWith("peanut."))), `the peanut was eaten and the shop did not send peanut.eat alone. ${got.said}`).toEqual(["peanut.eat"]);
    expect(got.told, `the game's happenings named peanut.eat, each with its man. ${got.said}`).toEqual(["null"]);
  });

  // THE TABLE'S PART OF THE PEANUT EATEN, held by itself (written while the row above was an expected failure,
  // which passes whatever fails in it): a peanut was made, taken, and eaten by the table's own row and count.
  it("a peanut out of the bowl, brought to the player's mouth: the table makes the peanut, writes its own row, eaten on You, counts 1 eaten, and the peanut is away", () => {
    const { n, ids } = peanutOutOfTheBowl();
    expect(ids, "no thing of kind peanut is in the room after the hand closed in the bowl").toHaveLength(1);
    const got = broughtToTheMouth(n, ids[0]!);
    // The table says the shell cracked too, a cue for the sound (src/scenes/table/crack.ts: what "activity", cue
    // "peanut.crack", on You; on the stage 1276a562, Dec 15, 2026, where this row first read "activity on You, eaten
    // on You"). A cue is no thing done to the peanut: of the rows that are, the one, eaten on You, as before.
    expect(got.tableRows.filter((r) => !r.startsWith("activity on ")), got.said).toEqual(["eaten on You"]);
    expect(got.tableRows.filter((r) => r.startsWith("activity on ")).every((r) => r === "activity on You"), got.said).toBe(true);
    expect(got.counted, got.said).toBe(1);
    expect(got.where, got.said).toBe("away");
  });
});

describe("ONE ACTUAL FLICK (the lead's B8051, Dec 15, 2026; script C9.m01, \"You flick it\"; src/talk/tuning.ts: \"the lighter is lit in the player's hand\"): the hand that holds a lighter closes the index finger on it", () => {
  /** The left hand takes `thing`, closes the index finger on it twice, lets the flame stand, and drops it. */
  const flicked = (press: string | null, pick: (w: World, before: Set<string>) => string | null) => {
    const n = nightByHands(press);
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      id = pick(world, before);
    }
    expect(id, "no lighter to take in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    const eventsBefore = night.set.shop.dispatchedEvents().length;
    const handsBefore = night.set.shop.heardByHands().length;
    const told: { tick: number; man: string }[] = [];
    const lit: number[] = [];
    let was = world.shop.lighterLit === true;
    const run = (ticks: number) => {
      let held = 0;
      for (let i = 0; i < ticks; i++) {
        night.engine.step(1);
        if (world.hands.left.holds === id) held++;
        const now = world.shop.lighterLit === true;
        if (now && !was) lit.push(world.tick - 1);
        was = now;
        for (const h of world.game.happenings) {
          const row = h as unknown as { kind: string; name?: string; man?: string | null };
          if (row.kind === "thing_done" && row.name === "lighter.flick") told.push({ tick: world.tick - 1, man: String(row.man) });
        }
      }
      return held;
    };
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    const taken = run(150);
    n.leadAndWork("left", world.hands.left.wrist.p, 2, 60);
    const held = run(120);
    const litAfterWork = world.shop.lighterLit === true;
    hands.add([{ do: "drop", hand: "left" }, { do: "rest", hand: "left" }]);
    run(240);
    const events = night.set.shop.dispatchedEvents().slice(eventsBefore).filter((e) => e.event === "lighter.flick");
    const worked = night.set.shop.heardByHands().slice(handsBefore)
      .filter((h) => h.by === "work" && h.what === "lighter.flick").map((h) => h.tick);
    const said = `the left hand held ${id} ${taken} of 150 ticks at the take and ${held} of 120 while it worked; lit on ticks ${lit.join(", ") || "none"}; the shop gave lighter.flick ${events.length} time(s), raised on ${events.map((e) => e.raisedTick).join(", ") || "none"}; the game's thing_done named lighter.flick: ${told.map((t) => `@${t.tick} man ${t.man}`).join(", ") || "none"}`;
    return { world, lit, told, events, worked, litAfterWork, said };
  };

  it.each([
    ["the table's own lighter", null, (w: World) => (w.things.list.find((t) => t.id === "lighter" && t.asleep) ? "lighter" : null)],
    ["a bought lighter", "shop.buy:lighter", (w: World, before: Set<string>) => w.things.list.find((t) => !before.has(t.id) && t.kind === "lighter" && t.asleep)?.id ?? null],
  ] as const)("%s: lit once (world.shop.lighterLit turns true on one tick), the talk's own name lighter.flick is raised once on that tick, of no man, and the game says it once as thing_done; the second closing of the same flick and the letting go raise no second one", (_name, press, pick) => {
    const got = flicked(press, pick as (w: World, before: Set<string>) => string | null);
    console.log(`MEASURED ${got.said}`);
    expect(got.lit.length, got.said).toBe(1);
    expect(got.worked, "one hand action on the tick the flame lights: " + got.said).toEqual(got.lit);
    expect(got.litAfterWork, got.said).toBe(true);
    expect(got.events.length, got.said).toBe(1);
    expect(got.events[0]!.raisedTick, got.said).toBe(got.lit[0]);
    expect(got.events[0]!.man, got.said).toBeNull();
    expect(got.told.length, got.said).toBe(1);
    expect(got.told[0]!.man, got.said).toBe("null");
    expect(got.told[0]!.tick, got.said).toBeGreaterThan(got.lit[0]!);
    // Let go of, the lid shuts: the flame is out.
    expect(got.world.shop.lighterLit, got.said).toBe(false);
  });
});

describe("WHAT ONLY A PRESS SAID, by the hands (the lead's B8059, Dec 15, 2026: \"check the missing reactions with actual hands\"): thrown money and cards, a man's money and cards taken hold of, the cigar cutter held to a man, the rocket spent", () => {
  // MEASURED before, by read (src/shop/hears.ts on 5c11823f): actOfThrownThing returned null for a card, a stack and
  // a roll; grabsHeard heard a man's glass alone; no reader named the cigar cutter; nothing said
  // use.bottle_rocket.spent but a press. Each row below is the hands' own take, toss or lead, and the table's rows.
  it("a banded stack off the player's own pile thrown at Vince hits him: hands.cash.vince once, and no other event on a man", () => {
    // The pile's top stack (stack.You.14 on tick 30 of this night). MEASURED Dec 15, 2026, 9:37 PM MT: the table
    // writes "hit on Vince", the stack falls to the floor and Vince brings it back to the player's pile (the
    // table's own came_back); the roll (roll.You.0) tossed the same way is set back where it stood and hits no one.
    const got = roomsThrownAt("stack.You.14", "Vince");
    console.log(`MEASURED stack.You.14 at Vince: held ${got.held} ticks; the table's rows: ${got.tableRows.join(", ") || "none"}; the shop heard: ${got.heard.join(", ") || "nothing"}`);
    expect(got.tableRows, `the table wrote no hit on Vince for the stack; the hand held it ${got.held} ticks`).toContain("hit on Vince");
    expect(got.heard.filter(onAMan)).toEqual(["hands.cash.vince"]);
  });

  /** A night in which the made-up player plays until the first deal lies at rest, and the hands are the script's from there. */
  const nightDealt = () => {
    const n = nightByHands(null);
    n.world.hands.autoplay = true;
    let dealt = false;
    for (let i = 0; i < 3000 && !dealt; i++) {
      n.night.engine.step(1);
      const cards = n.world.things.list.filter((x) => x.kind === "card" && x.owner !== null && x.where !== "away");
      dealt = cards.length >= 20 && cards.every((c) => c.where === "table" && c.asleep);
    }
    expect(dealt, "the first deal did not lie at rest in 3,000 ticks").toBe(true);
    n.world.hands.autoplay = false;
    return n;
  };

  // THE CARD'S FLIGHT IS NOT PLAYED HERE. MEASURED Dec 15, 2026, 9:37 PM MT: the scripted hands' `take` of one card
  // dealt to the player (card.3, the first deal at rest) holds nothing (held 0 ticks): they take the fan, and one
  // card comes out of it by `pull`. The row below writes the table's own row for a hit on a man by hand, as the row
  // "a thing no hand of the player let go" above does, with the card the hand let go last; a played flight of a
  // card at a man is the hands' and the table's to give.
  it("a card the player let go a moment ago that the table says hit Sal is hands.cards.sal, heard once; the same row of a card no hand let go is not heard", () => {
    const n = nightDealt();
    const card = n.world.things.list.find((x) => x.kind === "card" && x.owner === "You" && x.where === "table")!.id;
    n.world.things.happened.push({ what: "hit", id: card, at: [0, 1, -0.5], speed: 2, on: "Sal" });
    expect(throwsHeard(n.world, n.world.tick, config.clock.tickHz, new Set())).toEqual([]);
    n.world.hands.more.left.lastHeld = card;
    n.world.hands.more.left.letGoAt = n.world.tick - 10;
    const heard = new Set<string>();
    expect(throwsHeard(n.world, n.world.tick, config.clock.tickHz, heard).map((t) => t.act)).toEqual([{ hand: { kind: "throw_cards", man: "Sal" } }]);
    expect(throwsHeard(n.world, n.world.tick, config.clock.tickHz, heard)).toEqual([]);
  });

  it("the act of a thrown card, stack, roll or bill that hit a man, by its kind (the reader's own rule, held without a flight)", () => {
    expect(actOfThrownThing({ kind: "card", data: {} }, "Sal")).toEqual({ hand: { kind: "throw_cards", man: "Sal" } });
    for (const kind of ["stack", "roll", "bill"]) expect(actOfThrownThing({ kind, data: {} }, "Donnie")).toEqual({ hand: { kind: "throw_cash", man: "Donnie", stacks: 1 } });
  });

  // WHICH THING THE HAND CLOSED ON IS THE TABLE'S WORD (its row "grabbed", src/scenes/table/queries.ts sayGrabbed, by
  // the grip point): the rows below close the scripted hand on the thing by the hands' own `take`, as the glass rows
  // above do. The hands refuse the hold of a man's thing and the closing is still told (the lead's B2860 (5)).
  it.each(["Vince", "Donnie", "Sal"] as const)("the hand closes on %s's pile of money (he holds on, pulls back or covers it): hands.grab.money.<man> once", (man) => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const stacks = n.world.things.list.filter((t) => t.kind === "stack" && t.owner === man && t.where === "table");
    const top = stacks.reduce((a, b) => (b.p[1] > a.p[1] ? b : a));
    n.hands.add([{ do: "take", hand: "right", thing: top.id }, { do: "rest", hand: "right" }]);
    const got = play(n, 360, top.id, "right");
    expect(got.heard.filter(onAMan), `the hand on ${top.id}. The hand held it ${got.held} ticks; the table's rows for it: ${got.tableRows.join(", ") || "none"}; the shop heard: ${got.heard.join(", ") || "nothing"}`).toEqual([`hands.grab.money.${man.toLowerCase()}`]);
    // The hand never holds it (the stack itself may go on into the pot as his ante: that is the game's, not the hand's).
    expect(got.held, `the hand held ${top.id}`).toBe(0);
  });

  it("the hand closes on the player's OWN pile of money: it takes the stack, and no grab is heard", () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const stacks = n.world.things.list.filter((t) => t.kind === "stack" && t.owner === "You" && t.where === "table");
    const top = stacks.reduce((a, b) => (b.p[1] > a.p[1] ? b : a));
    n.hands.add([{ do: "take", hand: "right", thing: top.id }, { do: "rest", hand: "right" }]);
    const got = play(n, 360, top.id, "right");
    expect(got.held, `the hand never held ${top.id}`).toBeGreaterThan(0);
    expect(got.heard.filter(onAMan), `the shop heard: ${got.heard.join(", ") || "nothing"}`).toEqual([]);
  });

  const cardsGrabbed = (man: "Vince" | "Donnie" | "Sal") => {
    const n = nightDealt();
    const cards = n.world.things.list.filter((x) => x.kind === "card" && x.owner === man && x.where === "table");
    expect(cards.length, `${man} has no cards on the table`).toBeGreaterThan(0);
    const mid = cards[Math.floor(cards.length / 2)]!;
    n.hands.add([{ do: "take", hand: "right", thing: mid.id }, { do: "rest", hand: "right" }]);
    const got = play(n, 360, mid.id, "right");
    console.log(`MEASURED the hand closed on ${mid.id} of ${man}: held ${got.held} ticks; the table's rows for it: ${got.tableRows.join(", ") || "none"}; the shop heard: ${got.heard.join(", ") || "nothing"}`);
    expect(got.heard.filter((e) => e.startsWith("hands.grab."))).toEqual([`hands.grab.cards.${man.toLowerCase()}`]);
  };
  it.each(["Vince", "Donnie"] as const)("the hand closes on the cards dealt to %s: hands.grab.cards.<man> once", (man) => cardsGrabbed(man));
  it("Sal lifts the fan before the take closes at its old place: no phantom grab", () => {
    const { world, night, hands } = nightDealt();
    const cards = world.things.list.filter(t => t.kind === "card" && t.owner === "Sal" && t.where === "table");
    expect(cards).toHaveLength(5);
    const mid = cards[2]!;
    const before = night.set.shop.dispatchedEvents().length;
    hands.add([{ do: "take", hand: "right", thing: mid.id }, { do: "rest", hand: "right" }]);
    const gaps: number[] = [];
    for (let i = 0; i < 360; i++) {
      night.engine.step(1);
      const tick = world.tick - 1;
      expect(world.hands.right.holds).toBeNull();
      expect(world.things.happened.some(r => r.what === "grabbed")).toBe(false);
      if (world.hands.more.right.closedAt !== tick) continue;
      const at = gripPointOf(world.hands.right.wrist);
      const aim = fanAimIn(world, tick);
      gaps.push(Math.min(...cards.map(t => {
        const p = aim(t);
        expect(p, `${t.id} not in Sal's lifted fan`).not.toBeNull();
        return reachOf({ ...t, p: p! }, at);
      })));
    }
    expect(gaps).toHaveLength(1);
    expect(gaps[0]).toBeGreaterThan(HAND.grabRadiusM);
    console.log(`MEASURED ${mid.id}: nearest card at closure ${Math.round(gaps[0]! * 1000)} mm; no grab`);
    expect(night.set.shop.dispatchedEvents().slice(before).filter(e => e.event.startsWith("hands.grab."))).toEqual([]);
  });
  it("the left controller leans to Sal's exposed card on the felt: hands.grab.cards.sal once", () => {
    const { night, world, hands } = nightByHands(null);
    world.hands.autoplay = true;
    night.engine.step(4700); // After the pot has moved, not through the stacks in front of the first deal.
    world.hands.autoplay = false;
    const card = world.things.list.find(t => t.id === "card.5")!;
    expect(card).toMatchObject({ owner: "Sal", where: "table", heldBy: null });
    const start = world.tick, before = night.set.shop.dispatchedEvents().length;
    const head = world.hands.head.p, wrist = world.hands.left.wrist.p, shoulder = shoulderOf("left", config);
    const direction = norm(sub(add(card.p, [-0.028, 0.031, 0.044]), shoulder));
    const q = qAxis([0, 1, 0], -0.09);
    night.setSource({
      name: "controllers",
      at(tick, w) {
        const inputs = hands.at(tick, w);
        const i = tick - start, u = Math.min(1, i / 64, (160 - i) / 64);
        inputs.head = { ...inputs.head, p: add(head, scale(direction, 0.4495 * u)) };
        const p = add(scale(wrist, 1 - u), scale(add(shoulder, scale(direction, 1.009)), u));
        p[1] += 0.09 * Math.sin(Math.PI * u);
        const grip = { p: sub(p, rot(q, GRIP_TO_WRIST)), q };
        inputs.hands.left = controllerHand("left", { grip, trigger: i >= 72 && i < 85 ? 1 : 0, squeeze: 0 }, inputs.hands.left);
        return inputs;
      },
    });
    const rows: string[] = [];
    let arm = 0, lean = 0, clearance = Infinity, gap = Infinity;
    for (let i = 0; i <= 160; i++) {
      night.engine.step(1);
      const h = world.hands.left, by = sub(world.hands.head.p, head);
      expect(h.holds).toBeNull();
      arm = Math.max(arm, dist(h.wrist.p, add(shoulder, by)));
      lean = Math.max(lean, dist(world.hands.head.p, head));
      const pts = handPoints("left", h.wrist, h.pinch, h.curl, world.hands.more.left.around ?? 0);
      const pot = world.things.list.filter(t => t.where === "table" && t.data.spot === "pot");
      const check = (p: Vec3, r: number) => {
        clearance = Math.min(clearance, p[1] - TABLE.feltY - r);
        for (const t of pot) clearance = Math.min(clearance, reachOf(t, p) - r);
        for (const b of tablePort.solids(world)) if (b.kind === "ball") clearance = Math.min(clearance, dist(p, b.c) - b.r - r);
      };
      check(pts.wrist, SKIN.wristRadius);
      for (const p of pts.knuckles) check(p, SKIN.knuckleRadius);
      for (const p of pts.tips) check(p, SKIN.tipRadius);
      for (const row of world.things.happened) if (row.what === "grabbed") {
        expect(world.hands.more.left.closedAt).toBe(world.tick - 1);
        expect(card).toMatchObject({ owner: "Sal", where: "table", heldBy: null });
        gap = reachOf(card, gripPointOf(h.wrist));
        rows.push(`${row.id} on ${row.on}`);
      }
    }
    console.log("MEASURED Sal's card, metres:", { arm, lean, clearance, gap, rows });
    expect(arm).toBeLessThanOrEqual(BOUND.armM);
    expect(lean).toBeLessThanOrEqual(MOUSE_LEAN.mostM);
    expect(clearance).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThanOrEqual(HAND.grabRadiusM);
    expect(rows).toEqual(["card.5 on Sal"]);
    expect(night.set.shop.dispatchedEvents().slice(before).map(e => e.event).filter(e => e.startsWith("hands.grab."))).toEqual(["hands.grab.cards.sal"]);
  }, 120_000);

  it("the table's cigar cutter, taken in the left hand and led to Vince's hand on the table: hands.cutter.vince once; led away and back within half a second it is not said again", () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    n.hands.add([{ do: "take", hand: "left", thing: "cigar_cutter" }]);
    const taken = play(n, 240, "cigar_cutter", "left");
    expect(taken.held, "the hand never held the cigar cutter").toBeGreaterThan(0);
    expect(taken.heard.filter(onAMan), "the cutter taken up raised an event on a man").toEqual([]);
    const hand = n.world.men.Vince.handR!;
    const to: Vec3 = [hand[0], hand[1] + 0.03, hand[2]];
    n.leadAndWork("left", to, 50, 40);
    const got = play(n, 2 * 50 + 40 + 60, "cigar_cutter", "left");
    const cutter = n.world.things.list.find((t) => t.id === "cigar_cutter")!;
    expect(got.heard.filter(onAMan), `the cutter led to (${to.map((v) => v.toFixed(2)).join(", ")}), Vince's right hand; held ${got.held} ticks; it ended at (${cutter.p.map((v) => v.toFixed(2)).join(", ")}); the shop heard: ${got.heard.join(", ") || "nothing"}`).toEqual(["hands.cutter.vince"]);
  });

  it("the rocket, launched by a press, is said spent by the flight's end and by nothing else: use.bottle_rocket.spent once, on the tick world.shop.rocket.until", () => {
    const n = nightByHands("shop.buy:bottle_rocket");
    const before = new Set(n.world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      n.night.engine.step(1);
      const t = n.world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the rocket was not served in 2,400 ticks").not.toBeNull();
    const shop = n.night.set.shop;
    const eventsBefore = shop.dispatchedEvents().length;
    shop.engine().useItem({ item: "bottle_rocket", kind: "launch" });
    let until: number | null = null;
    const said: { event: string; tick: number }[] = [];
    let seen = eventsBefore;
    for (let i = 0; i < 400; i++) {
      n.night.engine.step(1);
      const r = (n.world.shop as unknown as { rocket?: { until: number } | null }).rocket;
      if (r && until === null) until = r.until;
      const all = shop.dispatchedEvents();
      for (; seen < all.length; seen++) said.push({ event: all[seen]!.event, tick: n.world.tick - 1 });
    }
    expect(until, "the shop said no launched rocket").not.toBeNull();
    const spent = said.filter((e) => e.event === "use.bottle_rocket.spent");
    expect(spent.length, `said: ${said.map((e) => `${e.event}@${e.tick}`).join(", ")}; the flight ends on ${until}`).toBe(1);
    expect(Math.abs(spent[0]!.tick - until!), `spent said on ${spent[0]!.tick}, the flight ends on ${until}`).toBeLessThanOrEqual(1);
    // A press of the same use after it says nothing more for this launch.
    expect(shop.engine().useItem({ item: "bottle_rocket", kind: "spent" }).effect.events).toEqual([]);
  });
});
