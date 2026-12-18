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
interface Took { id: string; kind: string; how: string; ticks: number; from: string; used: string; fill: [number, number] | null; after: string; ok: boolean }

const night = (seed: number, autoplay: boolean, items: readonly string[]) => {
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
  n.setHook(() => {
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
  return { seed, autoplay, items, told, list, lies, took, shoved, alone, card: d0 - d1, seat: g0 - g1, ledger, boughtNow: w.shop.bought.map((b) => b.item), served: waited < 12000 };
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

describe("six orders by the card, each followed from the Buy to the hand (B11315): night.later, the old bottle and lighter lost first", () => {
  it("A BEFORE THE ANTE, seed 1987, the lighter first: reserved, served, landed, settled, taken, the bottle used, $70", { timeout: 900_000 }, () => { const c = nightOf("A"); hold("A", c.told, barsOf(c)); });
  it("B AFTER THE ANTE (the game's own player on), seed 1987, the lighter first: the same", { timeout: 900_000 }, () => { const c = nightOf("B"); hold("B", c.told, barsOf(c)); });
  it("C THE PAIR REVERSED, seed 1987, before the ante, the bottle first: the same", { timeout: 900_000 }, () => { const c = nightOf("C"); hold("C", c.told, barsOf(c)); });
  it("D ANOTHER SEED (2), before the ante, the lighter first: the same", { timeout: 900_000 }, () => { const c = nightOf("D"); hold("D", c.told, barsOf(c)); });
  it("E THE REGRESSION: the bottle and the lighter land on the felt whichever of the two is bought first; before and after the ante alike", { timeout: 900_000 }, () => {
    const a = nightOf("A"), b = nightOf("B"), c = nightOf("C"), told: string[] = [], bars: Bar[] = [];
    const pair = (x: Night6) => [onOf(x, "lighter").join(","), onOf(x, "whiskey_bottle").join(",")];
    told.push(`the lighter and the bottle landed on: A (lighter first) ${pair(a).join(", ")}; B (after the ante, lighter first) ${pair(b).join(", ")}; C (bottle first) ${pair(c).join(", ")}; bought alone before any order the table would have put them: A ${a.alone.lighter}, ${a.alone.whiskey_bottle}; B ${b.alone.lighter}, ${b.alone.whiskey_bottle}; C ${c.alone.lighter}, ${c.alone.whiskey_bottle}`);
    const bo = (x: Night6) => x.list.find((o) => o.item === "whiskey_bottle")!;
    told.push(`the bottle's order: A reserved ${bo(a).reserved}, changes ${bo(a).changes.join(" | ") || "none"}, control ${bo(a).without.join(" | ")}; B reserved ${bo(b).reserved}, changes ${bo(b).changes.join(" | ") || "none"}, control ${bo(b).without.join(" | ")}`);
    bars.push(["CONTROL: bought first (C) the bottle lands on the felt, and the lighter after it too", pair(c), ["felt", "felt"]]);
    bars.push(["CONTROL: bought alone, before any order, the table would put the bottle on the felt (A, B)", [a.alone.whiskey_bottle.split(" ")[0], b.alone.whiskey_bottle.split(" ")[0]], ["felt", "felt"]]);
    bars.push(["THE REGRESSION, before the ante (A): lighter first, both land where they do bottle first (C)", pair(a), pair(c)]);
    bars.push(["THE REGRESSION, after the ante (B): lighter first, both land where they do bottle first (C)", pair(b), pair(c)]);
    hold("E", told, bars);
  });
});
