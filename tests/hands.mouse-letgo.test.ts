// SIX ORDERS, EACH FOLLOWED FROM THE BUY TO THE HAND (shop_wire_builder, the lead's B11315, Dec 18, 2026). TEST ONLY.
//
// WHY. B11305, MEASURED on night.later seed 1987 with the old bottle broken and the old lighter thrown: bought second,
// after the lighter, the whiskey bottle goes by the floor. On the tick the new lighter is made it counts at its stop
// (0.230, 0.130), 10 mm from the first place of the bottle's list (0.220, 0.130), and no place of that list is clear from
// then on. Bought alone the same bottle lands on the felt. This file is the table-side regression for that and its controls.
//
// THE NIGHTS (each made once, by the mouse source only: move, down, up, E, F, Tab, T; the six bought by the card's own Buy):
//   A  seed 1987, the game waiting on his ante, lighter first      B  seed 1987, the game's own player on (after the ante), lighter first
//   C  seed 1987, waiting on his ante, THE PAIR REVERSED (bottle first)   D  seed 2, waiting on his ante, lighter first
// WHAT IS READ OF EVERY ORDER, with the table's own calls and nothing redefined:
//   reserved   the tick shop.orders first names it and what bought.ts `orderChoice` answers on that tick (the table keeps no
//              place from one tick to the next; this is what it would do then);
//   changes    every tick that answer (landing.ts `firstClear` over the order's own list) changes while the order waits;
//   start      the tick its thing is made, the answer on the tick before, what blocks each place of its list, the answer
//              with each thing bought earlier left out (THE BLOCKER CONTROL), and landing.ts `landingFor`, the table's whole
//              search, on that tick (felt: the list missed a place the search has; floor: the floor is needed as the felt lies);
//   landed     the table's own row "landed" and its `on`: that row and no other says what a landing is;
//   settled    asleep, in no hand, on no way, whole; its underside on the felt's top or on the floor (to 2 mm, this file's
//              own measure); on the felt wholly inside it; nothing on it and its outline on no other thing's;
//   taken      a press on it, with E where a plain press does not take it, and by the other hand (Tab) where the first does not
//              reach it; what a press that took nothing moved is told, and every other bought thing that goes while one is
//              taken (MOVED UNHELD: told, held to no bar); the bottle is then turned to him (F) and tipped
//              (T, 120 ticks): its fill goes down (the use); every thing is at rest and whole after its let-go;
//   dollars    six orders in shop.orders/shop.bought, their prices $70 in all. The card's dollars are held to $70 only on
//              the nights the game waits (the game's own player bets from the same money); the seat's dollars are told, not held.
// No thing is moved by the test. No picture is made. A headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import { carriedAt, gripFor } from "../src/hands/grips";
import { graspPose } from "../src/hands/poses";
import { BOUND } from "../src/hands/reach";
import { shoulderOf } from "../src/hands/sleeve";
import { HOVER, MOUSE_LEAN, mouseHands, mouseKeys, pressReachesAsNow, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";

const HZ = config.clock.tickHz;
type Bar = [string, unknown, unknown];
const at = (p: readonly number[]): string => `(${p.map((v) => v.toFixed(3)).join(", ")})`;
const hold = (name: string, told: string[], bars: Bar[]): void => {
  for (const l of told) console.log(`SIXORD ${name}: ${l}`);
  for (const [w, got, want] of bars) console.log(`SIXORD ${name} BAR ${JSON.stringify(got) === JSON.stringify(want) ? "met" : "NOT MET"}: ${w}: ${JSON.stringify(got)} (asked ${JSON.stringify(want)})`);
  for (const [w, got, want] of bars) expect(got, w).toEqual(want);
};
const SIX = ["lighter", "whiskey_bottle", "glass", "beer", "dice", "peanuts"] as const;
const KINDS = ["lighter", "whiskey_bottle", "glass", "beer_bottle", "die", "peanut_bowl"];
const ARM_MM = 560, STEP_MM = (2.2 / HZ) * 1000;
type Side = "left" | "right";
/** v turned by the quaternion q (x, y, z, w). */
const rotq = (q: readonly number[], v: readonly number[]): Vec3 => {
  const [x, y, z, w] = [q[0]!, q[1]!, q[2]!, q[3]!];
  const tx = 2 * (y * v[2]! - z * v[1]!), ty = 2 * (z * v[0]! - x * v[2]!), tz = 2 * (x * v[1]! - y * v[0]!);
  return [v[0]! + w * tx + (y * tz - z * ty), v[1]! + w * ty + (z * tx - x * tz), v[2]! + w * tz + (x * ty - y * tx)];
};

const mk = (autoplay: boolean, seed = 1987) => {
  const night = startNight({ preset: "night.later", seed, autoplay });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  night.setSource(mouse);
  const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
  /** Every row the table said, with its tick. */
  const rows: { tick: number; what: string; id: string; cue: string; on: string }[] = [];
  /** Called after every tick (the rows' own measures). */
  let hook: (() => void) | null = null;
  let downTick = -1;
  const setHook = (f: (() => void) | null) => { hook = f; };
  const named: string[] = [];
  let x = -0.9, y = 0.95;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      for (const e of world.things.happened) rows.push({ tick: world.tick, what: e.what, id: e.id, cue: "cue" in e ? String(e.cue ?? "") : "", on: String(e.on ?? "") });
      for (const p of world.hands.presses) if (p.startsWith("shop.")) named.push(`${p}@${world.tick}`);
      if (hook) hook();
    }
  };
  const go = (tx: number, ty: number, ticks: number) => { const x0 = x, y0 = y; for (let i = 1; i <= ticks; i++) { x = x0 + ((tx - x0) * i) / ticks; y = y0 + ((ty - y0) * i) / ticks; mouse.push(world.tick, { type: "move", x, y }); step(1); } };
  const point = (p: Vec3, ticks = 20): boolean => { const sc = mouse.screenOf([p[0], p[1], p[2]]); if (!sc || Math.abs(sc[0]) > 1 || Math.abs(sc[1]) > 1) return false; go(sc[0], sc[1], ticks); return true; };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const tap = (what: MouseDo) => { key(what, true); step(1); key(what, false); step(1); };
  const things = () => world.things.list as Thing[];
  const byId = (id: string) => things().find((t) => t && t.id === id);
  const holds = (id: string) => world.hands.right.holds === id || world.hands.left.holds === id;
  const youDollars = (): number => Number((world.game.view as never as { seats?: Record<string, { dollars?: number }> })?.seats?.You?.dollars ?? NaN);
  const cardDollars = (): number => Number(world.shop.card.dollars);
  /** The top of a glass, the middle of anything else: where the pointer goes for a press on it. */
  const aimOf = (t: Thing): Vec3 => (t.kind === "glass" ? [t.p[0], t.p[1] + kindOf(t.kind).size[1] / 2, t.p[2]] : [t.p[0], t.p[1], t.p[2]]);
  /** The pointer on it, a press; with `lean`, E held from 80 ticks before the press. Ticks from the button to the hand's having it, or -1 in 240. The button stays down. */
  let settled = "";
  const settledSays = () => settled;
  const take = (t: Thing, lean: boolean): number => {
    // he cannot press what is not on his picture: after a lean he sits back first (up to 300 ticks)
    let seen = point(aimOf(t));
    for (let i = 0; i < 300 && !seen; i++) { step(1); seen = point(aimOf(t)); }
    // still not on it (a thing served by the floor, beside his chair): the look is turned to it by the pointer
    if (!seen) { lookShift(aimOf(t), [0.3, -0.5]); seen = point(aimOf(t)); }
    step(10);
    if (lean) {
      key("lean", true); step(60);
      if (!point(aimOf(t), 6)) { lookShift(aimOf(t), [0.3, -0.5]); seen = point(aimOf(t), 6); }
      // the lean follows the pointer and the picture moves with the lean: the pointer is put on it again until the head is still
      // (under 0.5 mm in 6 ticks) and the pointer is on it to 0.005 of the picture; 40 rounds at most
      let rounds = 0, moved = Infinity, offPic = Infinity;
      for (; rounds < 40 && (moved > 0.0005 || offPic > 0.005); rounds++) {
        const h0 = [...world.hands.head.p];
        seen = point(aimOf(t), 4); step(6);
        const h1 = world.hands.head.p, sc = mouse.screenOf(aimOf(t));
        moved = Math.hypot(h1[0] - h0[0]!, h1[1] - h0[1]!, h1[2] - h0[2]!);
        offPic = sc ? Math.hypot(sc[0]! - x, sc[1]! - y) : Infinity;
      }
      settled = `the pointer put on it again ${rounds} times; the head then moved ${(moved * 1000).toFixed(2)} mm in 6 ticks and the pointer is ${offPic.toFixed(4)} of the picture off it at the button`;
    }
    mouse.push(world.tick, { type: "down" });
    downTick = world.tick;
    let took = -1;
    for (let i = 0; i < 240 && took < 0; i++) { step(1); if (holds(t.id)) took = i + 1; }
    return seen ? took : -2;
  };
  /** A press on a region of the card he holds; ticks from the button to the card's change, -1 none in 98, -2 no such region. */
  const click = (press: string): number => {
    const pose = cardPoseOfWorld(world as never);
    const region = getHouseCardLayout(cardStateOfWorld(world as never), config).regions.find((r) => r.press === press);
    if (!region || !pose) return -2;
    const [u0, v0, u1, vv1] = region.uv;
    point(cardPointOfUv(pose, (u0 + u1) / 2, (v0 + vv1) / 2)); step(10);
    const face = () => JSON.stringify([world.shop.card.view, world.shop.card.category, world.shop.card.selected, world.shop.card.dollars]);
    const before = face(), t0 = world.tick; let when = -1;
    mouse.push(world.tick, { type: "down" });
    for (let i = 0; i < 98; i++) { if (i === 8) mouse.push(world.tick, { type: "up" }); step(1); if (when < 0 && face() !== before) when = world.tick - t0; }
    return when;
  };
  /** The house card taken by a press, turned (F), the pointer's hand switched (Tab); each item's tag, tile, Buy and Back pressed; the card put down where it lay. */
  const buy = (items: readonly string[], told: string[], bars: Bar[]): void => {
    const card = things().find((t) => t.kind === "house_card")!;
    const lay: Vec3 = [card.p[0], card.p[1], card.p[2]];
    point(lay); step(20);
    mouse.push(world.tick, { type: "down" }); step(60); tap("turn"); step(60);
    const holder = world.hands.left.holds === card.id ? "left" : world.hands.right.holds === card.id ? "right" : null;
    if (holder !== null && mouse.active() === holder) tap("switch");
    step(10); mouse.push(world.tick, { type: "up" }); step(30);
    bars.push(["a hand holds the house card after the press, F and Tab", holder !== null, true]);
    for (const id of items) {
      const thing = config.shop.items.find((i) => i.id === id)!;
      const d0 = cardDollars(), g0 = youDollars();
      const tag = world.shop.card.category === thing.category ? 0 : click(`shop.category:${thing.category}`);
      const tile = click(`shop.tile:${id}`);
      bars.push([`${id}: the tag (${tag}) and the tile (${tile}) pick it and take no dollar`, [world.shop.card.view, world.shop.card.selected, cardDollars()], ["detail", id, d0]]);
      const b = click("shop.buy");
      bars.push([`${id}: the press on Buy (${b} ticks after the button) takes its price of $${thing.price} from the card's dollars, no more and no less`, d0 - cardDollars(), thing.price]);
      const back = click("shop.back");
      told.push(`BOUGHT ${id} ($${thing.price}): the card $${d0} to $${cardDollars()}; the game's seat $${g0} to $${youDollars()}; tag ${tag}, tile ${tile}, Buy ${b}, Back ${back} ticks; orders ${world.shop.orders.map((q) => q.item).join(",") || "none"}; tick ${world.tick}`);
    }
    tap("switch"); step(10);
    mouse.push(world.tick, { type: "down" }); step(30);
    point([lay[0], 0.745, lay[2]], 40); step(20);
    mouse.push(world.tick, { type: "up" }); step(90);
    bars.push(["the card put down: no hand holds a thing and the card lies on the table", [world.hands.left.holds, world.hands.right.holds, card.where], [null, null, "table"]]);
    bars.push(["no press named shop.buy:<item> among the hands' presses (each order is the card's own Buy)", named.filter((p) => p.startsWith("shop.buy:")), []]);
  };
  const lose = (t: Thing, aim: "F" | "R"): string => {
    const took = take(t, true);
    step(60);
    const to = aim === "R" ? [0.98, 0.1] : [0, 0.9];
    go(to[0]!, to[1]!, 10);
    const was = at(t.p);
    mouse.push(world.tick, { type: "up" });
    const p0 = [...t.p]; step(1);
    const v = Math.hypot(t.p[0] - p0[0]!, t.p[1] - p0[1]!, t.p[2] - p0[2]!) * HZ;
    step(30); key("lean", false);
    for (let i = 0; i < 600 && !(t.asleep && t.heldBy === null); i++) step(1);
    step(240);
    return `E and a press: taken ${took} ticks after the button; swept ${aim === "R" ? "right" : "forward"} over 10 ticks and let go at ${was} going ${v.toFixed(2)} m/s on the tick after; at rest ${t.where} at ${at(t.p)}, broken ${t.data?.broken === true}`;
  };
  /**
   * THE LOOK TURNED BY THE POINTER so that `target` goes to `want` on the picture (or as near as the look's own limits let it).
   * mouse.ts: a drag begun on empty space turns the look, against the drag. Each drag is at most 0.4 of the picture, up and down
   * first, then across, twice over. A drag that turns nothing began on a thing or the look is at its limit: the next of the
   * places is tried, three at most a turn; what a hand held meanwhile is kept in `lookTook`. Returns how far off `want` it ends.
   */
  const lookTook: string[] = [];
  const lookShift = (target: Vec3, want: readonly [number, number]): number => {
    const off = (): [number, number] => { const s = mouse.screenOf([target[0], target[1], target[2]]); return s ? [s[0]! - want[0], s[1]! - want[1]] : [NaN, NaN]; };
    const FROM: readonly (readonly [number, number])[] = [[-0.5, 0.5], [0.5, 0.5], [0, 0.5]];
    let e = off();
    for (const a of [1, 0, 1, 0] as const) {
      let k = a === 0 ? 0.8 : 1.3, tried = 0;
      for (let n = 0; n < 40 && Math.abs(e[a]) > 0.02 && tried < FROM.length; n++) {
        const d = Math.max(-0.4, Math.min(0.4, e[a] * k)), f = FROM[tried]!;
        const sx = a === 0 ? f[0] - d / 2 : f[0], sy = a === 1 ? f[1] - d / 2 : f[1];
        go(sx, sy, 4); mouse.push(world.tick, { type: "down" }); step(2);
        const held = new Set<string>();
        const see = () => { for (const h of [world.hands.right.holds, world.hands.left.holds]) if (h !== null) held.add(h); };
        for (let i = 1; i <= 10; i++) { go(sx + (a === 0 ? (d * i) / 10 : 0), sy + (a === 1 ? (d * i) / 10 : 0), 1); see(); }
        mouse.push(world.tick, { type: "up" }); step(4); see();
        const now = off(), by = now[a] - e[a];
        e = now;
        if (Math.abs(by) < 1e-4) { tried++; for (const h of held) lookTook.push(`${h} (drag from ${sx.toFixed(2)}, ${sy.toFixed(2)}, tick ${world.tick})`); for (let i = 0; i < 240 && (world.hands.right.holds !== null || world.hands.left.holds !== null); i++) step(1); continue; }
        if (Math.abs(d) > 1e-3 && -d / by > 0) k = Math.min(4, Math.max(0.2, -d / by));
      }
    }
    step(30);
    return Math.hypot(e[0], e[1]);
  };
  return { night, world, mouse, rows, named, step, go, point, key, tap, things, byId, holds, youDollars, cardDollars, take, buy, lose, aimOf, lookShift, lookTook, settledSays, setHook, downAt: () => downTick, noDown: () => { downTick = -1; } };
};

/** The crowded night: the bottle broken, the lighter lost, the six bought and served. */

// ---------------------------------------------------------------------------------------------------------------------
import { orderChoice, orderKind, servePlacesOf, serveStart, serveSide, serveCarry } from "../src/scenes/table/bought";
import { firstClear, landingFor, comeDownOf, hullOf, shapeAt, footprintOf, gapBetween, LANDING, type Landing } from "../src/scenes/table/landing";
import { hasKind } from "../src/scenes/table";
import { gripPointOf } from "../src/scenes/table/queries";

type Flat2 = [number, number];
const KIND_OF: Record<string, string> = { lighter: "lighter", whiskey_bottle: "whiskey_bottle", glass: "glass", beer: "beer_bottle", dice: "die", peanuts: "peanut_bowl" };
const REVERSED = ["whiskey_bottle", "lighter", "glass", "beer", "dice", "peanuts"] as const;
const f3 = (v: number) => v.toFixed(3);
const mm = (v: number) => (v * 1000).toFixed(1);
const landingSays = (l: Landing | null): string => (l ? `${l.on} (${f3(l.at[0])}, ${f3(l.at[1])})` : "floor");
/** The answer of the order's own list on this tick: the first clear place of it, or "floor". */
const listSays = (list: readonly Thing[], item: string): string => {
  const kind = orderKind(item)!;
  return landingSays(firstClear(list, kind, servePlacesOf(item), (a) => serveStart(kind, serveSide(a[0]))).landing);
};
/** What stands within `LANDING.clearLeastM` of each place of the order's list (its outline swept from its come-down to its rest), as `firstClear` counts things. */
const blockersSay = (list: readonly Thing[], item: string): string => {
  const kind = orderKind(item)!;
  const counted = list.filter((t) => t && hasKind(t.kind) && !(t.where === "away" || t.where === "man" || t.where === "hand" || t.where === "floor" || t.heldBy !== null));
  return servePlacesOf(item).map((pl, i) => {
    const start = serveStart(kind, serveSide(pl.at[0])), down = comeDownOf(start, pl.at);
    const one = firstClear(list, kind, [pl], (a) => serveStart(kind, serveSide(a[0]))).landing;
    if (one) return `${i + 1} (${f3(pl.at[0])}, ${f3(pl.at[1])}) clear, ${mm(one.gap)} mm`;
    const swept = hullOf([...shapeAt(kind, down[0], down[1], pl.yaw), ...shapeAt(kind, pl.at[0], pl.at[1], pl.yaw)]);
    const by = counted.map((t) => ({ id: t.id, g: gapBetween(swept, footprintOf(t)) })).filter((b) => b.g < LANDING.clearLeastM).sort((a, b) => a.g - b.g).slice(0, 3).map((b) => b.id);
    return `${i + 1} (${f3(pl.at[0])}, ${f3(pl.at[1])}) not clear: ${by.join(", ") || "no thing within 2 mm (its arc, or a thing on its way)"}`;
  }).join("; ");
};

interface Order {
  item: string; uid: string; price: number;
  orderTick: number; stageAtOrder: string; reserved: string;
  last: string; lastTick: number; changes: string[];
  startTick: number; stageAtStart: string; before: string; blockers: string; without: string[]; search: string;
  ids: string[];
}
interface Lie { id: string; kind: string; item: string; where: string; p: Vec3; landed: string[]; rest: boolean; whole: boolean; underMm: number; insideFelt: boolean | null; onIt: string[]; touches: string[] }
interface SwRow { tick: number; rel: number; cur: string; attempt: string; side: "left" | "right"; mode: string; n: number; lt: number; sp: Vec3; wp: Vec3; gp: Vec3; step: number; lean: number; button: boolean; e: boolean; curl: string; pinch: number; pushed: string[]; moving: string[] }
interface Took { id: string; kind: string; how: string; ticks: number; from: string; used: string; fill: [number, number] | null; after: string; ok: boolean }

const night = (seed: number, autoplay: boolean, items: readonly string[], leftFirst = false) => {
  const told: string[] = [];
  const n = mk(autoplay, seed); n.step(60);
  const w = n.world;
  const stage = () => `${String(w.game.view?.stage)}, hand ${String(w.game.view?.handNumber)}`;
  const h = n.mouse.screenOf([0, 0.745, 0])!, home: [number, number] = [h[0]!, h[1]!];
  told.push(`the night: night.later, seed ${seed}, ${autoplay ? "the game's own player on" : "the game waiting on him"}; the order ${items.join(", ")}; at tick ${w.tick} stage ${stage()}`);
  told.push(`the old bottle lost: ${n.lose(n.byId("whiskey_bottle")!, "R")}`);
  told.push(`the old lighter lost: ${n.lose(n.byId("lighter")!, "F")}`);
  const before = new Set(n.things().map((t) => t.id)), d0 = n.cardDollars(), g0 = n.youDollars();
  const alone: Record<string, string> = {};
  for (const item of items) alone[item] = landingSays(orderChoice(w.things.list, item)!.landing);
  told.push(`BEFORE ANY ORDER (tick ${w.tick}, stage ${stage()}; the card $${d0}, the seat $${g0}): what the table would do with each, bought alone now: ${items.map((i) => `${i} ${alone[i]}`).join(" | ")}`);
  const orders = new Map<string, Order>();
  n.setHook(() => {
    for (const q of w.shop.orders) {
      if (orders.has(q.uid)) continue;
      const says = landingSays(orderChoice(w.things.list, q.item)!.landing);
      orders.set(q.uid, { item: q.item, uid: q.uid, price: Number(config.shop.items.find((i) => i.id === q.item)?.price ?? NaN), orderTick: w.tick, stageAtOrder: stage(), reserved: says, last: listSays(w.things.list, q.item), lastTick: w.tick, changes: [], startTick: -1, stageAtStart: "", before: "", blockers: "", without: [], search: "", ids: [] });
    }
    for (const o of orders.values()) {
      if (o.startTick >= 0) continue;
      const made = n.things().filter((t) => t.id === o.uid || t.id.startsWith(`${o.uid}.`));
      if (made.length === 0) {
        const now = listSays(w.things.list, o.item);
        if (now !== o.last) { o.changes.push(`tick ${w.tick}: ${o.last} to ${now} (stage ${stage()}; made tonight so far: ${n.things().filter((t) => !before.has(t.id)).map((t) => `${t.id} ${t.kind}`).join(", ") || "none"})`); o.last = now; }
        o.lastTick = w.tick;
        continue;
      }
      const kind = orderKind(o.item)!, mine = new Set(made.map((t) => t.id));
      const list = (w.things.list as Thing[]).filter((t) => t && !mine.has(t.id));
      o.startTick = w.tick; o.stageAtStart = stage(); o.ids = [...mine]; o.before = o.last;
      o.blockers = blockersSay(list, o.item);
      const earlier = [...orders.values()].filter((e) => e !== o && e.ids.length > 0);
      for (const e of earlier) { const out = new Set(e.ids); o.without.push(`${e.uid} (${e.item}) left out: ${listSays(list.filter((t) => !out.has(t.id)), o.item)}`); }
      const all = new Set(earlier.flatMap((e) => e.ids));
      if (earlier.length > 0) o.without.push(`all ${earlier.length} bought earlier left out: ${listSays(list.filter((t) => !all.has(t.id)), o.item)}`);
      o.search = landingSays(landingFor(list, kind, serveCarry(kind)));
    }
  });
  const harnessBars: Bar[] = [], bought: string[] = [];
  n.buy(items, bought, harnessBars);
  const fresh = () => n.things().filter((t) => !before.has(t.id) && t.where !== "away");
  const kinds = items.map((i) => KIND_OF[i]!);
  const ready = () => w.shop.orders.length === 0 && kinds.every((k) => fresh().some((t) => t.kind === k)) && fresh().every((t) => t.asleep && t.heldBy === null && t.data?.path !== true);
  let waited = 0;
  for (; waited < 12000 && !ready(); waited++) n.step(1);
  n.step(120);
  n.setHook(null);
  const d1 = n.cardDollars(), g1 = n.youDollars();
  for (const b of bought) told.push(b);
  for (const [what, got, want] of harnessBars) if (JSON.stringify(got) !== JSON.stringify(want)) told.push(`(the harness's own measure at the card, told and not held here) ${what}: ${JSON.stringify(got)} (it asks ${JSON.stringify(want)})`);
  const list = [...orders.values()];
  for (const o of list) told.push(`ORDER ${o.uid} ${o.item} $${o.price}: RESERVED tick ${o.orderTick} (stage ${o.stageAtOrder}): ${o.reserved}; CHANGES while it waits: ${o.changes.join(" | ") || "none"}; SERVE START tick ${o.startTick} (stage ${o.stageAtStart}): the list's answer on the tick before ${o.before}; its places: ${o.blockers}; THE BLOCKER CONTROL: ${o.without.join(" | ") || "nothing bought earlier"}; the table's whole search on that tick: ${o.search}; things ${o.ids.join(", ")}`);
  // settled
  const all = tablePort.all(w as never), lay = tablePort.layout(w as never);
  const lies: Lie[] = list.flatMap((o) => o.ids.map((id) => {
    const t = n.byId(id)!, a = all.find((x) => x.id === id);
    const landed = n.rows.filter((r) => r.id === id && r.what === "landed").map((r) => `${r.tick}:${r.on}`);
    const base = t.where === "floor" ? 0 : lay.feltY;
    const others = (w.things.list as Thing[]).filter((x) => x && x.id !== id && hasKind(x.kind) && x.where === t.where && x.heldBy === null && Math.hypot(x.p[0] - t.p[0], x.p[2] - t.p[2]) < 0.4);
    const mineFoot = footprintOf(t);
    return {
      id, kind: t.kind, item: o.item, where: t.where, p: [t.p[0], t.p[1], t.p[2]] as Vec3, landed,
      rest: t.asleep === true && t.heldBy === null && t.data?.path !== true, whole: t.data?.broken !== true,
      underMm: a ? (t.p[1] - a.halfHeight - base) * 1000 : NaN,
      insideFelt: t.where === "table" && a ? Math.hypot(t.p[0], t.p[2]) + a.radius <= Number(lay.feltRadius) + 1e-9 : null,
      onIt: a ? all.filter((x) => x.id !== id && x.where !== "hand" && x.p[1] > a.p[1] && Math.hypot(x.p[0] - a.p[0], x.p[2] - a.p[2]) < a.radius + x.radius && x.p[1] - x.halfHeight < a.p[1] + a.halfHeight + 0.005).map((x) => x.id) : ["not in the port"],
      touches: others.filter((x) => !(o.ids.includes(x.id)) && gapBetween(mineFoot, footprintOf(x)) <= 0).map((x) => x.id),
    };
  }));
  for (const l of lies) told.push(`SETTLED ${l.id} ${l.kind}: ${l.where} ${at(l.p)}; the table's rows ${l.landed.join(", ") || "none"}; at rest ${l.rest}, whole ${l.whole}; its underside ${l.underMm.toFixed(1)} mm over ${l.where === "floor" ? "the floor" : "the felt's top"}; wholly inside the felt ${String(l.insideFelt)}; on it: ${l.onIt.join(", ") || "nothing"}; its outline on another's: ${l.touches.join(", ") || "none"}`);
  // taken and used
  const took: Took[] = [], shoved: string[] = [];
  // every tick of the takes: a bought thing no hand holds, other than the one pressed, that goes 0.5 mm or more in the tick
  const prev = new Map<string, Vec3>(lies.map((l) => [l.id, [l.p[0], l.p[1], l.p[2]] as Vec3]));
  let cur = "", attempt = "";
  const went = new Map<string, { first: number; attempt: string; way: number; wrists: string }>();

  // ---- THE SWIPE TRACE (probe only): every tick while a die is the thing pressed ----
  const sw: SwRow[] = [], swTold: string[] = [];
  const laidTold: string[] = []; let laidHeld = -1, laidLast = "", laidAsked = ""; void laidLast; void laidAsked;
  const sprev = new Map<string, Vec3>(); let srel0 = -1, planned = false, snap: Map<string, { p: Vec3; where: string; tip: boolean }> | null = null, snapTick = -1, closed = false;
  const mm1 = (v: number) => (v * 1000).toFixed(1);
  const d3 = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
  const segDist = (px: number, pz: number, a: readonly number[], b: readonly number[]): [number, number] => { const vx = b[0]! - a[0]!, vz = b[2]! - a[2]!, ll = vx * vx + vz * vz; const u = ll > 1e-12 ? Math.max(0, Math.min(1, ((px - a[0]!) * vx + (pz - a[2]!) * vz) / ll)) : 0; return [Math.hypot(px - a[0]! - vx * u, pz - a[2]! - vz * u), u]; };
  const swiper = () => {
    const all = (w.things.list as Thing[]).filter((t) => t && t.where !== "away");
    if (cur === (process.env.LETGO_THING ?? "bought.4")) {
      if (srel0 < 0) srel0 = w.tick;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ms = (n.mouse.save() as { s: any }).s;
      const side: "left" | "right" = ms.buttonHand && ms.button ? ms.buttonHand : ms.active;
      const h = ms[side], wr = w.hands[side].wrist, gp = gripPointOf(wr as never);
      const was = sw.length > 0 && sw[sw.length - 1]!.side === side ? sw[sw.length - 1]!.gp : gp;
      const pushed: string[] = [], moving: string[] = [];
      for (const t of all) {
        if (t.heldBy !== null) continue;
        const by = d3(t.p, sprev.get(t.id) ?? t.p);
        if (by >= 0.0005) moving.push(t.id);
        if (typeof t.data?.byX === "number" && Math.abs(Number(t.data.byX) - gp[0]) < 1e-9 && Math.abs(Number(t.data.byZ) - gp[2]) < 1e-9) {
          const sh = tablePort.shape(w as never, t.id);
          pushed.push(`${t.id} ${t.kind}: centre ${mm1(Math.hypot(t.p[0] - gp[0], t.p[2] - gp[2]))} mm from the grip point across the felt (its radius ${sh ? mm1(sh.radius) : "?"} + the flat's 45.0), its span ${t.p[1] - (sh?.halfHeight ?? 0) > 0 ? (t.p[1] - (sh?.halfHeight ?? 0)).toFixed(3) : "?"} to ${(t.p[1] + (sh?.halfHeight ?? 0)).toFixed(3)}, its speed ${Math.hypot(t.v[0], t.v[2]).toFixed(2)} m/s, on its side ${t.data?.tip === true}, went ${mm1(by)} mm`);
        }
      }
      const row: SwRow = { tick: w.tick, rel: w.tick - srel0, cur, attempt: `${attempt}; holds ${String(w.hands[side].holds)}`, side, mode: String(h.mode), n: h.line.length, lt: Number(h.lineTick), sp: [h.p[0], h.p[1], h.p[2]], wp: [wr.p[0], wr.p[1], wr.p[2]], gp: [gp[0], gp[1], gp[2]], step: d3(gp, was), lean: Math.hypot(ms.lean[0], ms.lean[1], ms.lean[2]), button: ms.button === true, e: ms.leanTo !== null, curl: JSON.stringify((h.curl as number[]).map((v) => Number(v.toFixed(2)))), pinch: Number(h.pinch), pushed, moving };
      const before = sw[sw.length - 1];
      sw.push(row);
      {
        const me = n.byId(cur)!, held = w.hands[side].holds === cur;
        if (held) { laidHeld = w.tick; laidLast = `${at(me.p)} turn ${JSON.stringify((me.q as number[]).map((v) => Number(v.toFixed(3))))}`; laidAsked = h.line.length > 0 && (h.line as { to?: { p: Vec3 } }[]).every((ph) => ph.to) ? at((h.line as { to: { p: Vec3 } }[])[0]!.to.p) : laidAsked; }
        if (laidHeld > 0 && w.tick - laidHeld <= 24 && (held ? row.mode === "reach" && !row.button : true)) {
          const foot = footprintOf(me);
          const nb = all.filter((x) => x.id !== cur && x.heldBy === null && x.where === "table" && Math.hypot(x.p[0] - me.p[0], x.p[2] - me.p[2]) < 0.2).map((x) => ({ x, gap: gapBetween(foot, footprintOf(x)), axis: Math.hypot(x.p[0] - me.p[0], x.p[2] - me.p[2]) })).sort((a, b) => a.gap - b.gap).slice(0, 4);
          laidTold.push(`SET ${w.tick} | ${held ? "held" : "let go"} | ${row.mode} phases ${row.n} | wrist ${at(row.wp)} | the source's next target wrist ${h.line.length > 0 && (h.line as { to?: { p: Vec3 } }[])[0]!.to ? at((h.line as { to: { p: Vec3 } }[])[0]!.to.p) : "-"} | ${cur} centre ${at(me.p)} turn ${JSON.stringify((me.q as number[]).map((v) => Number(v.toFixed(3))))} where ${String(me.where)} speed ${Math.hypot(me.v[0], me.v[1], me.v[2]).toFixed(3)} m/s | neighbours: ${nb.map((q) => `${q.x.id} ${q.x.kind} at ${at(q.x.p)} axis ${mm1(q.axis)} mm, outline gap ${mm1(q.gap)} mm`).join("; ") || "none within 200 mm"}`);
        }
      }
      // the plan, read on the first tick a hand is sent for a die
      if (!planned && row.mode === "reach" && before && before.mode !== "reach") {
        planned = true; snapTick = w.tick;
        snap = new Map(all.map((t) => [t.id, { p: [...(sprev.get(t.id) ?? t.p)] as Vec3, where: String(t.where), tip: t.data?.tip === true }]));
        const S = before.sp, line = h.line as { to?: { p: Vec3; q: [number, number, number, number]; pinch: number; curl: number[] }; ticks: number; lift?: number; holds?: string | null; then?: string }[];
        const sho = shoulderOf(side), shoNow: Vec3 = [sho[0] + ms.lean[0], sho[1] + ms.lean[1], sho[2] + ms.lean[2]];
        swTold.push(`PLAN tick ${w.tick} (rel ${row.rel}), ${cur} (${attempt}), the ${side} hand, sent from wrist ${at(S)} (grip point ${at(before.gp)}); the lean ${mm1(row.lean)} mm ${at(ms.lean)}; the shoulder's place ${at(sho)}, leaned ${at(shoNow)}; the wrist then ${mm1(d3(S, shoNow))} mm from the leaned shoulder; the grip of the die (gripFor): ${gripFor(side, tablePort.shape(w as never, cur)!).name}; fingers at the start curl ${before.curl}, pinch ${before.pinch}`);
        line.forEach((ph, i) => swTold.push(`PLAN phase ${i + 1}: ${ph.to ? `to wrist ${at(ph.to.p)} (grip point ${at(gripPointOf({ p: ph.to.p, q: ph.to.q } as never))}; ${mm1(d3(ph.to.p, shoNow))} mm from the leaned shoulder; curl ${JSON.stringify(ph.to.curl.map((v) => Number(v.toFixed(2))))}, pinch ${ph.to.pinch})` : "stays"}, ${ph.ticks} ticks, lift ${ph.lift ?? 0}${ph.holds !== undefined ? `, holds ${String(ph.holds)}` : ""}${ph.then ? `, then ${ph.then}` : ""}`));
        const first = line.find((ph) => ph.to)!;
        const T = first.to!.p, gT = gripPointOf({ p: T, q: first.to!.q } as never), gS = before.gp, lift = first.lift ?? 0;
        const across = Math.hypot(T[0] - S[0], T[2] - S[2]);
        swTold.push(`PLAN the first way: ${mm1(across)} mm across the felt and ${mm1(T[1] - S[1])} mm in height, ${first.ticks} ticks (${(d3(S, T) / first.ticks * 60).toFixed(2)} m/s in the mean; the cap 2.2 m/s is ${mm1(2.2 / 60)} mm a tick)`);
        // what stands on that way: the flat of the hand is a circle of 45 mm about the grip point, 25 mm under it to 25 mm over it (queries.ts HAND, pushWith)
        const way: string[] = [], overs: { id: string; top: number; u: number }[] = [];
        for (const t of all) {
          if (t.heldBy !== null || t.where !== "table" || t.id === cur) continue;
          const sh = tablePort.shape(w as never, t.id); if (!sh || sh.flat) continue;
          const [dist, u] = segDist(t.p[0], t.p[2], gS, gT);
          const need = sh.radius + 0.045;
          if (dist >= need + 0.02) continue;
          const gy = gS[1] + (gT[1] - gS[1]) * u + lift * Math.sin(Math.PI * u);
          const top = t.p[1] + sh.halfHeight, bot = t.p[1] - sh.halfHeight;
          const inBand = top >= gy - 0.025 && bot <= gy + 0.025;
          // over it: the flat 12 mm over its top (PUSH.overM), so the grip point 37 mm over its top; the wrist as far over the grip point as it is at the start
          const gOver = top + 0.025 + 0.012, wOver = gOver + (S[1] - gS[1]);
          const wAt: Vec3 = [S[0] + (T[0] - S[0]) * u, wOver, S[2] + (T[2] - S[2]) * u];
          overs.push({ id: t.id, top, u });
          way.push(`${t.id} ${t.kind} at ${at(t.p)}: ${mm1(dist)} mm from the grip point's straight way at ${(u * 100).toFixed(0)}% of it (it is pushed within ${mm1(need)}), its top ${top.toFixed(3)}, the grip point there ${gy.toFixed(3)} (the flat ${(gy - 0.025).toFixed(3)} to ${(gy + 0.025).toFixed(3)}): in the flat's height ${inBand}; to pass over it the grip point ${gOver.toFixed(3)}, the wrist ${wOver.toFixed(3)}: ${mm1(d3(wAt, shoNow))} mm from the leaned shoulder (${mm1(d3(wAt, sho))} from its place); to pass beside it ${mm1(need + 0.02 - dist)} mm aside`);
        }
        swTold.push(`PLAN what stands within the flat's width and 20 mm of that way (${way.length}): ${way.join(" || ") || "nothing"}`);
        if (overs.length > 0) {
          const top = Math.max(...overs.map((o) => o.top)), wTop = top + 0.037 + (S[1] - gS[1]);
          const up = Math.max(0, wTop - S[1]), down = Math.max(0, wTop - T[1]);
          const L = up + across + down, least = Math.ceil(L / (2.2 / 60 - 2e-7));
          swTold.push(`PLAN an arc over all of them (up where it is, across at the wrist's ${wTop.toFixed(3)}, down on the grasp): ${mm1(up)} + ${mm1(across)} + ${mm1(down)} = ${mm1(L)} mm, ${least} ticks at the cap against the plan's ${first.ticks}; by the reach's own time for that length (reachSecondsPerMetre ${config.hands.motion.reachSecondsPerMetre[0]}): ${Math.round(L * config.hands.motion.reachSecondsPerMetre[0] * 60)} ticks; the test waits 240`);
          const low = overs.filter((o) => o.top - 0.74 <= 0.12);
          swTold.push(`PLAN of them, no taller than 0.12 m over the felt (the hover goes over these, ROUND_TALL_M): ${low.map((o) => o.id).join(", ") || "none"}; taller (the hover goes round these, B1319, 4): ${overs.filter((o) => o.top - 0.74 > 0.12).map((o) => o.id).join(", ") || "none"}`);
        }
        // what lies at the dice before the hand is sent
        for (const id of ["bought.5", "bought.5.2"]) {
          const t = n.byId(id)!, foot = footprintOf(t);
          const nb = all.filter((x) => x.id !== id && x.heldBy === null && hasKind(x.kind) && Math.hypot(x.p[0] - t.p[0], x.p[2] - t.p[2]) < 0.3).map((x) => ({ x, gap: gapBetween(foot, footprintOf(x)) })).sort((a, b) => a.gap - b.gap).slice(0, 4);
          swTold.push(`PLAN at ${id} ${at(t.p)} before the hand is sent: the nearest outlines ${nb.map((q) => `${q.x.id} ${q.x.kind} ${mm1(q.gap)} mm (its span ${(q.x.p[1] - (tablePort.shape(w as never, q.x.id)?.halfHeight ?? 0)).toFixed(3)} to ${(q.x.p[1] + (tablePort.shape(w as never, q.x.id)?.halfHeight ?? 0)).toFixed(3)})`).join(", ") || "none within 300 mm"}; a thing over it or touching it: ${nb.filter((q) => q.gap <= 0).map((q) => q.x.id).join(", ") || "none"}`);
        }
      }
      // the right hand's press is over: what went, and what the table said
      if (planned && !closed && snap && (row.attempt.startsWith("Tab") || row.cur !== sw[0]!.cur || (row.mode === "free" && !row.button && w.tick > snapTick + 60))) {
        closed = true;
        const went = all.filter((t) => snap!.has(t.id) && d3(t.p, snap!.get(t.id)!.p) >= 0.0005).map((t) => `${t.id} ${t.kind} ${mm1(d3(t.p, snap!.get(t.id)!.p))} mm, ${snap!.get(t.id)!.where} ${at(snap!.get(t.id)!.p)} to ${t.where} ${at(t.p)}, on its side ${snap!.get(t.id)!.tip} to ${t.data?.tip === true}, broken ${t.data?.broken === true}${typeof t.data?.fill === "number" ? `, fill ${Number(t.data.fill).toFixed(3)}` : ""}`);
        swTold.push(`WENT from tick ${snapTick} to ${w.tick} (${went.length} things): ${went.join(" || ") || "nothing"}`);
        const said = n.rows.filter((r) => r.tick >= snapTick && r.tick <= w.tick).map((r) => `${r.tick} ${r.what} ${r.id}${r.on ? ` on ${r.on}` : ""}`);
        swTold.push(`SAID by the table from tick ${snapTick} to ${w.tick} (${said.length} rows): ${said.join("; ") || "nothing"}`);
      }
    }
    for (const t of all) sprev.set(t.id, [t.p[0], t.p[1], t.p[2]]);
  };
  n.setHook(() => {
    swiper();
    for (const l of lies) {
      const t = n.byId(l.id);
      if (!t) continue;
      const was = prev.get(l.id)!, by = Math.hypot(t.p[0] - was[0], t.p[1] - was[1], t.p[2] - was[2]);
      prev.set(l.id, [t.p[0], t.p[1], t.p[2]]);
      if (l.id === cur || t.heldBy !== null || t.where === "hand" || by < 0.0005) continue;
      const g = went.get(l.id);
      if (g) g.way += by;
      else went.set(l.id, { first: w.tick, attempt, way: by, wrists: `the right wrist ${at(w.hands.right.wrist.p)} holding ${String(w.hands.right.holds)}, the left ${at(w.hands.left.wrist.p)} holding ${String(w.hands.left.holds)}, the ${n.mouse.active()} hand the pointer's` });
    }
  });
  const flush = () => {
    for (const [id, g] of went) { const t = n.byId(id)!; shoved.push(`${id} ${t.kind} while ${cur} was taken (${g.attempt}): it first went on tick ${g.first} (${g.wrists}), ${(g.way * 1000).toFixed(1)} mm of way in all, now ${t.where} ${at(t.p)}`); }
    went.clear();
  };
  for (const l of lies) {
    const t = n.byId(l.id)!;
    cur = l.id; attempt = "a plain press";
    // a plain press; then E and a press; then the other hand (Tab), E and a press. What a press that takes nothing moves is told.
    const lay0: Vec3 = [t.p[0], t.p[1], t.p[2]], pushed: string[] = [];
    const moved = (what: string) => { const by = Math.hypot(t.p[0] - lay0[0], t.p[1] - lay0[1], t.p[2] - lay0[2]) * 1000; if (by > 0.05) pushed.push(`${what} left it ${by.toFixed(1)} mm from where it lay`); };
    const lf = leftFirst && l.id.startsWith("bought.5");
    if (lf) { n.tap("switch"); n.step(10); }
    let ticks = n.take(t, false), how = "a plain press", other = false;
    if (ticks < 0) { n.mouse.push(w.tick, { type: "up" }); n.step(60); moved("the plain press"); attempt = "E and a press"; ticks = n.take(t, true); how = attempt; }
    if (ticks < 0) {
      n.mouse.push(w.tick, { type: "up" }); n.step(30); n.key("lean", false); n.step(120); moved("E and a press");
      n.tap("switch"); n.step(10); other = true; attempt = "Tab, E and a press";
      ticks = n.take(t, true); how = `Tab (the ${n.mouse.active()} hand), E and a press`;
      if (ticks < 0) { n.step(60); moved("Tab, E and a press"); }
    }
    const from = `${t.where === "hand" ? l.where : t.where} ${at(l.p)}`;
    n.step(20); n.key("lean", false); n.step(90);
    let used = "held 110 ticks", fill: [number, number] | null = null;
    if (t.kind === "whiskey_bottle" && ticks > 0) {
      const f0 = Number(t.data?.fill);
      n.key("turn", true); n.step(2); n.key("turn", false); n.step(90);
      n.key("tip", true); n.step(120); n.key("tip", false); n.step(80);
      const f1 = Number(t.data?.fill);
      fill = [f0, f1];
      used = `F, then T held 120 ticks: its fill ${f0} to ${f1}, still in the hand ${n.holds(t.id)}`;
      n.key("turn", true); n.step(2); n.key("turn", false); n.step(90);
    }
    const held = n.holds(t.id);
    n.mouse.push(w.tick, { type: "up" }); n.step(30);
    for (let i = 0; i < 600 && !(t.asleep && t.heldBy === null); i++) n.step(1);
    n.step(60);
    if (other) { n.tap("switch"); n.step(10); }
    if (lf) { n.tap("switch"); n.step(10); }
    n.lookShift([0, 0.745, 0], home);
    const ok = t.asleep === true && t.heldBy === null && t.data?.broken !== true && (t.where === "table" || t.where === "floor");
    flush();
    took.push({ id: l.id, kind: l.kind, how, ticks, from, used: `${used}; in the hand at the button's up ${held}; presses that took nothing: ${pushed.join(", ") || "moved nothing"}`, fill, after: `${t.where} ${at(t.p)}, at rest ${t.asleep === true && t.heldBy === null}, broken ${t.data?.broken === true}`, ok });
  }
  n.setHook(null);
  for (const m of shoved) told.push(`MOVED UNHELD: ${m}`);
  for (const k of took) told.push(`TAKEN ${k.id} ${k.kind}: ${k.how}, the hold ${k.ticks} ticks after the button, from ${k.from}; ${k.used}; after its let-go: ${k.after}`);
  const ledger = [...new Set([...list.map((o) => o.uid), ...w.shop.bought.map((b) => b.uid), ...w.shop.orders.map((q) => q.uid)])];
  told.push(`DOLLARS: orders seen ${list.map((o) => `${o.uid} ${o.item} $${o.price}`).join(", ")}; shop.bought ${w.shop.bought.map((b) => `${b.uid} ${b.item}@${b.tick}`).join(", ")}; shop.orders left ${w.shop.orders.length}; the card $${d0} to $${d1} (${d0 - d1} less), the seat $${g0} to $${g1} (${g0 - g1} less) at tick ${w.tick}, served ${waited < 12000}`);
  return { laidTold, sw, swTold, seed, autoplay, items, told, list, lies, took, shoved, alone, card: d0 - d1, seat: g0 - g1, ledger, boughtNow: w.shop.bought.map((b) => b.item), served: waited < 12000 };
};
type Night6 = ReturnType<typeof night>;
const made = new Map<string, Night6>();
const nightOf = (name: "A" | "B" | "C" | "D"): Night6 => {
  let got = made.get(name);
  if (!got) {
    got = name === "A" ? night(1987, false, SIX) : name === "B" ? night(1987, true, SIX) : name === "C" ? night(1987, false, REVERSED) : night(2, false, SIX);
    made.set(name, got);
  }
  return got;
};
const onOf = (c: Night6, item: string): string[] => c.lies.filter((l) => l.item === item).map((l) => l.landed.map((r) => r.split(":")[1]).join(",") || "no row");

/** The bars every night is held to. */
const barsOf = (c: Night6): Bar[] => {
  const bars: Bar[] = [];
  bars.push(["all six served inside 12000 ticks of the last Buy, none left in shop.orders", [c.served, c.list.length, c.list.every((o) => o.startTick >= 0)], [true, 6, true]]);
  bars.push(["DOLLARS: six orders, each once, in the order bought; their prices $70 in all; each is in shop.bought", [c.list.map((o) => o.item), c.ledger.length, c.list.reduce((s, o) => s + o.price, 0), [...c.boughtNow].sort()], [[...c.items], 6, 70, [...c.items].sort()]]);
  if (!c.autoplay) bars.push(["DOLLARS: the card's dollars are $70 less and no more (the game waiting on him)", c.card, 70]);
  bars.push(["RESERVED: every order is seen in shop.orders before its thing is made", c.list.map((o) => o.orderTick < o.startTick), c.list.map(() => true)]);
  bars.push(["LANDED: the table says one row \"landed\" of every thing, on the felt or on the floor, and the thing lies where the row says (felt: table; floor: floor)", c.lies.map((l) => `${l.id} ${l.landed.length} ${l.landed.map((r) => r.split(":")[1]).join(",")} ${l.where}`), c.lies.map((l) => `${l.id} 1 ${l.where === "floor" ? "floor floor" : "felt table"}`)]);
  bars.push(["SETTLED: every thing at rest, in no hand, on no way, whole", c.lies.map((l) => `${l.id} ${l.rest} ${l.whole}`), c.lies.map((l) => `${l.id} true true`)]);
  bars.push(["SETTLED SUPPORT: its underside within 2 mm of the felt's top (on the table) or of the floor (by the floor)", c.lies.map((l) => `${l.id} ${Math.abs(l.underMm) <= 2}`), c.lies.map((l) => `${l.id} true`)]);
  bars.push(["SETTLED SUPPORT: a thing on the table is wholly inside the felt", c.lies.filter((l) => l.where === "table").map((l) => `${l.id} ${String(l.insideFelt)}`), c.lies.filter((l) => l.where === "table").map((l) => `${l.id} true`)]);
  bars.push(["SETTLED SUPPORT: nothing lies on any of them, and the outline of none is on another thing's", c.lies.flatMap((l) => [...l.onIt.map((x) => `${x} on ${l.id}`), ...l.touches.map((x) => `${l.id} on ${x}`)]), []]);
  bars.push(["THE FLOOR ONLY WHEN NEEDED: a thing goes by the floor only on a tick the table's whole search (landingFor) has no place on the felt", c.list.filter((o) => onOf(c, o.item).some((on) => on === "floor")).map((o) => `${o.uid} ${o.item} ${o.search.split(" ")[0]}`), c.list.filter((o) => onOf(c, o.item).some((on) => on === "floor")).map((o) => `${o.uid} ${o.item} floor`)]);
  bars.push(["TAKEN: every bought thing is taken from where it lies by a press (E where it needs it, the other hand where the first does not reach)", c.took.map((k) => `${k.id} ${k.kind} ${k.ticks > 0}`), c.took.map((k) => `${k.id} ${k.kind} true`)]);
  bars.push(["USED: the bottle in the hand, turned to him (F) and tipped (T): its fill goes down", c.took.filter((k) => k.kind === "whiskey_bottle").map((k) => k.fill !== null && k.fill[1] < k.fill[0]), c.took.filter((k) => k.kind === "whiskey_bottle").map(() => true)]);
  bars.push(["KEPT: after its let-go every one is at rest, whole, on the table or the floor", c.took.map((k) => `${k.id} ${k.ok}`), c.took.map((k) => `${k.id} true`)]);
  return bars;
};


const swSays = (r: SwRow): string => `${r.tick} | ${r.rel} | ${r.attempt} | ${r.side} ${r.button ? "down" : "up"} ${r.e ? "E" : "-"} lean ${(r.lean * 1000).toFixed(0)} | ${r.mode} phases ${r.n} tick ${r.lt} | wrist ${at(r.wp)} | grip point ${at(r.gp)} flat ${(r.gp[1] - 0.025).toFixed(3)}-${(r.gp[1] + 0.025).toFixed(3)} | ${(r.step * 1000).toFixed(1)} mm | curl ${r.curl} pinch ${r.pinch.toFixed(2)} | pushed: ${r.pushed.join(" ;; ") || "-"} | going: ${r.moving.join(",") || "-"}`;
describe("THE HAND COMING AWAY FROM A THING IT HAS LAID PUSHES NOTHING WITH ITS FLAT (B11348, B11352, B11358): the beer bottle of night C, laid beside the whiskey bottle and his glass", () => {
  it("from the let-go to the hand free again the table pushes nothing with the hand's flat, and from the wrist's first move to 30 ticks after the hand is free nothing goes", { timeout: 900_000 }, () => {
    const thing = process.env.LETGO_THING ?? "bought.4";
    const c = night(1987, false, REVERSED);
    const out: string[] = [];
    const hot = c.sw.map((r, i) => (r.pushed.length > 0 || r.moving.length > 0 || (i > 0 && (c.sw[i - 1]!.mode !== r.mode || c.sw[i - 1]!.n !== r.n || c.sw[i - 1]!.attempt !== r.attempt || c.sw[i - 1]!.button !== r.button))) ? i : -1).filter((i) => i >= 0);
    const show = new Set<number>();
    for (const i of hot) for (let k = Math.max(0, i - 3); k <= Math.min(c.sw.length - 1, i + 3); k++) show.add(k);
    out.push(`LETGO C: ${c.sw.length} ticks traced, ${show.size} shown`);
    for (const i of [...show].sort((x, y) => x - y)) out.push(`LETGO C T: ${swSays(c.sw[i]!)}`);
    for (const t of c.swTold) out.push(`LETGO C ${t}`);
    for (const t of c.laidTold) out.push(`LETGO C ${t}`);
    for (const m of c.shoved) out.push(`LETGO C MOVED UNHELD: ${m}`);
    for (const k of c.took) out.push(`LETGO C TAKEN ${k.id}: ${k.how}, the hold ${k.ticks} ticks after the button; ${k.used}; after its let-go: ${k.after}`);
    // the let-go: the first traced tick the hand holds nothing after it held the thing; the hand free again: the first tick after it its source says "free"
    const i0 = c.sw.findIndex((r, i) => i > 0 && r.attempt.endsWith("holds null") && c.sw[i - 1]!.attempt.endsWith(`holds ${thing}`));
    const iFree = i0 < 0 ? -1 : c.sw.findIndex((r, i) => i > i0 && r.mode === "free");
    const w0 = i0 < 0 ? null : c.sw[i0]!.wp;
    const iMove = i0 < 0 ? -1 : c.sw.findIndex((r, i) => i > i0 && Math.hypot(r.wp[0] - w0![0], r.wp[1] - w0![1], r.wp[2] - w0![2]) > 0.0005);
    const bars: Bar[] = [];
    bars.push(["the let-go, the wrist's first move after it and the hand free again are all found in the trace", [i0 >= 0, iMove > i0, iFree > i0], [true, true, true]]);
    if (i0 >= 0 && iMove > i0 && iFree > i0) {
      const line = c.sw.slice(i0, iFree + 1), after = c.sw.slice(iMove, Math.min(c.sw.length, iFree + 31));
      out.push(`LETGO C the let-go tick ${c.sw[i0]!.tick}, the wrist's first move tick ${c.sw[iMove]!.tick}, free tick ${c.sw[iFree]!.tick}; the wrist ${at(c.sw[i0]!.wp)} at the let-go, ${at(c.sw[iFree]!.wp)} when free; going on the let-go's own ticks before the wrist moves (the lay-down, told and not held here): ${[...new Set(c.sw.slice(i0, iMove).flatMap((r) => r.moving))].join(", ") || "nothing"}`);
      for (const r of line) if (r.pushed.length > 0) out.push(`LETGO C PUSHED tick ${r.tick} (${r.mode} phases ${r.n}): ${r.pushed.join(" ;; ")}`);
      bars.push([`from the let-go of ${thing} to the hand free again the table pushes nothing with the hand's flat (the laid thing counted)`, [...new Set(line.flatMap((r) => r.pushed.map((p) => p.split(" ")[0]!)))], []]);
      // (guards added with try 3, the lead's B11375: "cannot silently pin the hand or block the next input"; both were so before it)
      bars.push([`the hand is free 18 ticks after the let-go of ${thing}, as it was before (MEASURED on try 2: let-go tick 9113, free tick 9131), and its wrist moves 5 mm or more inside the 10 ticks after`, [c.sw[iFree]!.tick - c.sw[i0]!.tick, c.sw.slice(iFree, iFree + 11).some((r) => Math.hypot(r.wp[0] - c.sw[iFree]!.wp[0], r.wp[1] - c.sw[iFree]!.wp[1], r.wp[2] - c.sw[iFree]!.wp[2]) >= 0.005)], [18, true]]);
      bars.push([`the next thing pressed after it (the first die, bought.5) comes into the hand`, [(c.took.find((k) => k.id === "bought.5")?.ticks ?? -1) > 0], [true]]);
      bars.push([`from the wrist's first move after the let-go of ${thing} to 30 ticks after the hand is free, no thing that no hand holds goes 0.5 mm or more on any tick`, [...new Set(after.flatMap((r) => r.moving))], []]);
    }
    console.log(out.join("\n"));
    for (const [w, got, want] of bars) console.log(`LETGO BAR ${JSON.stringify(got) === JSON.stringify(want) ? "met" : "NOT MET"}: ${w}: ${JSON.stringify(got)} (asked ${JSON.stringify(want)})`);
    for (const [w, got, want] of bars) expect(got, w).toEqual(want);
  });
});
