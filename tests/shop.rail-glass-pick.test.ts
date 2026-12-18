// Mouse-only regression: buy two glasses, take each with both hands and recover the first from the far left.
// The sweep leaves the first one whole. It is not the broken-bottle replacement test.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import { add, dist, rot, sub } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { PUSH, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table";
import { plainRadius } from "../src/scenes/table/kinds";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
let TRN = 0;

const HZ = config.clock.tickHz;
const RETURN_TICKS = Math.round(config.shop.returnSeconds * HZ);
const MEN = ["Sal", "Vince", "Donnie"];
type Bar = [string, unknown, unknown];
const at = (p: readonly number[]): string => `(${p.map((v) => v.toFixed(3)).join(", ")})`;
const hold = (name: string, told: string[], bars: Bar[]): void => {
  for (const l of told) console.log(`BR ${name}: ${l}`);
  for (const [w, got, want] of bars) console.log(`BR ${name} BAR ${JSON.stringify(got) === JSON.stringify(want) ? "met" : "NOT MET"}: ${w}: ${JSON.stringify(got)} (asked ${JSON.stringify(want)})`);
  for (const [w, got, want] of bars) expect(got, w).toEqual(want);
};
/** The six of "Buy it again", the lead's five first ("five allowable items") and `peanuts` last (B11182). */
const FIVE = ["lighter", "whiskey_bottle", "glass", "beer", "dice", "peanuts"] as const;

const mk = (autoplay: boolean) => {
  const night = startNight({ preset: "night.later", seed: 1987, autoplay });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  night.setSource(mouse);
  const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
  /** Every row the table said, with its tick. */
  const rows: { tick: number; what: string; id: string; cue: string; on: string }[] = [];
  const named: string[] = [];
  const moves: string[] = [];
  const haps: string[] = [];
  const trn = ++TRN; const tr = { ord: "", st: new Map<string, string>() };
  let x = -0.9, y = 0.95;
  const BRW: [number, number][] = (process.env.BRW ?? "").split(",").filter(Boolean).map((r) => r.split("-").map(Number) as [number, number]);
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      for (const e of world.things.happened) rows.push({ tick: world.tick, what: e.what, id: e.id, cue: "cue" in e ? String(e.cue ?? "") : "", on: String(e.on ?? "") });
      for (const p of world.hands.presses) if (p.startsWith("shop.")) named.push(`${p}@${world.tick}`);
      for (const m of world.hands.moves) moves.push(`${world.tick}:${JSON.stringify(m)}`);
      for (const e of world.game.happenings) haps.push(`${world.tick}:${e.kind}${"who" in e ? ":" + String((e as any).who) : ""}${"name" in e ? ":" + String((e as any).name) : ""}`);
      if ((globalThis as any).BRW_ON === true || BRW.some(([a, b]) => world.tick >= a && world.tick <= b)) {
        const hs = (["right", "left"] as const).map((sd) => { const h = world.hands[sd], m = (world.hands as any).more?.[sd]; return `${sd[0]!.toUpperCase()} ${at(h.wrist.p)} v ${m?.v ? Math.hypot(m.v[0], m.v[1], m.v[2]).toFixed(2) : "?"} holds ${String(h.holds)}`; }).join(" | ");
        const th = (world.things.list as Thing[]).filter((q) => q && (q.kind === "whiskey_bottle" || q.id === "glass.You" || q.id === "ashtray") && q.where !== "away" && q.where !== "shards").map((q) => `${q.id} ${q.where} ${at(q.p)}${q.asleep ? " asleep" : ""}`).join("; ");
        console.log(`BRW t${world.tick} act ${mouse.active()} | ${hs} | ${th}`);
      }
      {
        const ord = world.shop.orders.map((q) => `${q.item}`).join(",");
        if (ord !== tr.ord) { console.log(`BR t${world.tick} ORDERS ${tr.ord || "none"} -> ${ord || "none"}; card $${world.shop.card.dollars}`); tr.ord = ord; }
        for (const t of world.things.list as Thing[]) {
          if (!t || typeof t.data?.bought !== "string") continue;
          const s = `${t.where} path=${t.data.path === true} held=${String(t.heldBy)} asleep=${t.asleep}`;
          const was = tr.st.get(t.id);
          if (was !== s) { console.log(`BR t${world.tick} ${t.id} ${t.kind}: ${was ?? "made"} -> ${s} at ${at(t.p)}`); tr.st.set(t.id, s); }
        }
      }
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
  // (a glass: the pointer on its rim's middle, as tests/hands.mouse-clearway and tests/hands.mouse-letgo aim; BRAIM=centre: on its own middle)
  const aimOf = (t: Thing): Vec3 => (t.kind === "glass" && AIM !== "centre" ? [t.p[0], t.p[1] + kindOf(t.kind).size[1] / 2, t.p[2]] : [t.p[0], t.p[1], t.p[2]]);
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
  return { night, world, mouse, rows, named, moves, haps, step, go, point, key, tap, things, byId, holds, youDollars, cardDollars, take, buy, lose, aimOf, lookShift, lookTook, settledSays };
};
/** What a night's things are, for one night against another: every thing that is not a card, a stack, a roll or a bill. */
type Side = "left" | "right";
const AIM: string = "rim";
const CFG = { item: "glass", first: "left", play: false } as { first?: Side; place?: [number, number]; home?: [number, number]; play?: boolean; lose?: "R" | "F"; keepE?: boolean; item?: "whiskey_bottle" | "beer" | "glass"; knock?: { from: [number, number]; to: [number, number]; go?: number; wait?: number; hand?: Side } };
const feltY = config.seat.tableHeightM;

describe("picking up a glass by the rim", () => {
  it("recovers the first paid glass at the left rail with a lean, then handles a second one", { timeout: 900_000 }, () => {
    const n = mk(false); const w = n.world;
    const say = (s: string) => console.log(`BR ${s}`);
    const f3 = at;
    const view = () => w.game.view as any;
    const pend = () => `${String(w.game.pending?.actor)}/${String(w.game.pending?.what)}`;
    const money = () => { const pm = tablePort.playerMoney(w as never); return `card $${n.cardDollars()}, seat $${n.youDollars()}, pot $${view()?.potDollars} (${view()?.potStacks} stacks), his money at rest ${pm.length} things ${pm.reduce((s, m) => s + m.units, 0)} units, past the line ${pm.filter((m) => m.pastLine).map((m) => m.id).join(",") || "none"}; stage ${view()?.stage}, turn ${view()?.turn}, to call ${view()?.toCallStacks}, pending ${pend()}, step ${w.game.stepNumber}, hand ${view()?.handNumber}, tick ${w.tick}`; };
    const first: Side = CFG.first ?? "right", second: Side = first === "right" ? "left" : "right";
    const PLACE: [number, number] = CFG.place ?? [-0.23, 0.5], HOME: [number, number] = CFG.home ?? [0.3, 0.24];
    const setActive = (s: Side) => { if (n.mouse.active() !== s) { n.tap("switch"); n.step(10); } };
    const gripOf = (s: Side): Vec3 => { const q = w.hands[s].wrist; const o = rot(q.q as never, PUSH.grip); return [q.p[0] + o[0], q.p[1] + o[1], q.p[2] + o[2]]; };
    const snap = (but: string | null) => new Map(n.things().filter((t) => t && t.id !== but && t.heldBy === null && t.where !== "away" && t.where !== "man").map((t) => [t.id, [...t.p] as Vec3]));
    const movedSince = (was: Map<string, Vec3>) => n.things().flatMap((t) => { const p0 = t ? was.get(t.id) : undefined; if (!p0 || t.heldBy !== null) return []; const d = Math.hypot(t.p[0] - p0[0], t.p[1] - p0[1], t.p[2] - p0[2]); return d > 0.001 ? [`${t.id} ${t.kind} ${(d * 1000).toFixed(1)} mm to ${t.where} ${f3(t.p)}`] : []; });
    /** The pointer on it and a press, as n.take, with the ticks before the hold read. The button stays down. */
    const press = (t: Thing, lean: boolean) => {
      let seen = n.point(n.aimOf(t));
      for (let i = 0; i < 300 && !seen; i++) { n.step(1); seen = n.point(n.aimOf(t)); }
      if (!seen) { n.lookShift(n.aimOf(t), [0.3, -0.5]); seen = n.point(n.aimOf(t)); }
      n.step(10);
      if (lean) { n.key("lean", true); n.step(60); for (let r = 0; r < 12; r++) { n.point(n.aimOf(t), 4); n.step(6); } }
      const reach = PUSH.radiusM + plainRadius(kindOf(t.kind)), half = kindOf(t.kind).size[1] / 2;
      const t0 = [...t.p] as Vec3, wr = `R ${f3(w.hands.right.wrist.p)} L ${f3(w.hands.left.wrist.p)}`;
      n.mouse.push(w.tick, { type: "down" });
      let took = -1, firstPush = -1, pushes = 0, movedBefore = 0;
      const prev: Record<Side, Vec3> = { left: gripOf("left"), right: gripOf("right") };
      for (let i = 0; i < 240 && took < 0; i++) {
        const tv = [...t.p] as Vec3;
        n.step(1);
        for (const sd of ["left", "right"] as Side[]) {
          const g = gripOf(sd), p = prev[sd], mx = g[0] - p[0], mz = g[2] - p[2], dx = tv[0] - g[0], dz = tv[2] - g[2];
          const inHeight = !(tv[1] + half < g[1] - PUSH.belowM || tv[1] - half > g[1] + PUSH.belowM);
          if (w.hands[sd].holds === null && Math.hypot(mx, mz) >= 1e-6 && inHeight && Math.hypot(dx, dz) <= reach && dx * mx + dz * mz > 0) { pushes++; if (firstPush < 0) firstPush = i + 1; }
          prev[sd] = g;
        }
        if (n.holds(t.id)) took = i + 1; else movedBefore = Math.max(movedBefore, Math.hypot(t.p[0] - t0[0], t.p[1] - t0[1], t.p[2] - t0[2]));
      }
      const wrong = [w.hands.left.holds, w.hands.right.holds].filter((h) => h !== null && h !== t.id) as string[];
      return { seen, took, by: w.hands.right.holds === t.id ? "right" : w.hands.left.holds === t.id ? "left" : "none", firstPush, pushes, movedBefore, wr, wrong };
    };
    /** Taken by a press (plain; with E if plain takes nothing and moves nothing), the pointer to over the place, still 60 ticks, the button up. */
    const carried: [string, boolean][] = [];
    const carry = (t: Thing, place: [number, number], hand: Side, label: string): boolean => { const ok = carry0(t, place, hand, label); carried.push([label, ok]); return ok; };
    /** Where the thing stood when each press on it was made (THE LEFT RAIL IS ASSERTED, the lead's B11475: the 2b press must find the glass there). */
    const pressedAt: [string, Vec3][] = [];
    const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const gripOrder: Side[] = [];
    const armLimit = SLEEVE.upperArmM + SLEEVE.forearmM;
    const carry0 = (t: Thing, place: [number, number], hand: Side, label: string): boolean => {
      if (t.where !== "table" || t.heldBy !== null) { say(`${label}: ${t.id} is ${t.where}, not on the table: not pressed`); return false; }
      n.go(0, -0.2, 20); n.step(30); setActive(hand); n.step(20);
      const was = snap(t.id), from = [...t.p] as Vec3, m0 = money(), mv0 = n.moves.length, r0 = n.rows.length;
      pressedAt.push([label, from]);
      let p = press(t, false), withE = false;
      if (p.took < 0 && p.wrong.length === 0 && p.movedBefore < 0.0001) { n.mouse.push(w.tick, { type: "up" }); n.step(60); withE = true; p = press(t, true); }
      expect(p.wrong, label + ": no pickup behind the rim").toEqual([]);
      expect(p.by, label + ": intended hand holds this glass").toBe(hand);
      expect(p.movedBefore, label + ": glass was not pushed into reach").toBeLessThan(0.0001);
      gripOrder.push(hand);
      // Use the true attachment point, not the visual IK solve, which can move the shoulder.
      const shoulder = add(shoulderOf(hand, config), sub(w.hands.head.p, seatHead));
      const reach = dist(shoulder, w.hands[hand].wrist.p);
      say(label + ": at grip " + (reach * 1000).toFixed(3) + " mm, lean " + withE);
      expect(reach, label + ": at grip").toBeLessThanOrEqual(armLimit + 1e-6);
      say(`${label}: PRESS on ${t.id} at ${f3(from)}, the pointer's hand ${hand}${withE ? " (plain took nothing and moved nothing; again with E held)" : ""}: wrists ${p.wr}; ${p.took < 0 ? "NOT TAKEN in 240 ticks" : `taken ${p.took} ticks after the button by the ${p.by} hand`}; another thing in a hand: ${p.wrong.join(",") || "none"}; the table's push rule on it first met ${p.firstPush < 0 ? "never" : "+" + p.firstPush} (${p.pushes} ticks); it moved ${(p.movedBefore * 1000).toFixed(1)} mm before the hold`);
      if (p.took < 0) {
        n.mouse.push(w.tick, { type: "up" }); n.step(60); if (withE) { n.key("lean", false); n.step(120); }
        for (let i = 0; i < 600 && (w.hands.left.holds !== null || w.hands.right.holds !== null); i++) n.step(1);
        say(`${label}: NOT CARRIED: it is ${t.where} at ${f3(t.p)}, broken ${t.data?.broken === true}; other things moved over 1 mm: ${movedSince(was).join("; ") || "none"}; ${money()}`);
        return false;
      }
      n.step(30);
      // E let go after the take (CFG.keepE: held through the carry); then the pointer put over the place again until it stays on it
      if (withE && !CFG.keepE) { n.key("lean", false); n.step(120); }
      let to = n.mouse.screenOf([place[0], feltY, place[1]]), off = Infinity, rounds = 0;
      if (to) n.go(to[0]!, to[1]!, 60);
      for (; rounds < 40 && off > 0.005; rounds++) { const s0 = n.mouse.screenOf([place[0], feltY, place[1]]); if (!s0) break; n.go(s0[0]!, s0[1]!, 4); n.step(6); const s1 = n.mouse.screenOf([place[0], feltY, place[1]]); off = s1 ? Math.hypot(s1[0]! - s0[0]!, s1[1]! - s0[1]!) : Infinity; to = s1; }
      n.step(60);
      expect(n.holds(t.id), label + ": still in hand before release").toBe(true);
      const heldAt = `${f3(t.p)} [pointer put over the place ${rounds} times, ${off.toFixed(4)} of the picture off it; E ${withE ? (CFG.keepE ? "held" : "let go after the take") : "not used"}]`;
      n.mouse.push(w.tick, { type: "up" }); n.step(1);
      const plan = (() => { const sv = (n.mouse.save() as any).s; for (const sd of ["right", "left"]) { const h = sv[sd]; if (h?.line?.length) return `${sd}: ${(h.line as any[]).map((q) => `${q.to ? f3(q.to.p) : "stay"} in ${q.ticks}`).join(" -> ")}`; } return "none"; })();
      for (let i = 0; i < 900 && (n.holds(t.id) || !t.asleep); i++) n.step(1);
      n.step(90);
      if (withE && CFG.keepE) { n.key("lean", false); n.step(120); }
      expect([t.where, t.heldBy, t.data?.broken === true, t.asleep], label + ": laid and released").toEqual(["table", null, false, true]);
      say(`${label}:   the hand's plan on the tick after the button up: ${plan}`);
      say(`${label}: LET GO with the pointer over (${place[0]}, ${place[1]})${to ? "" : " [off the picture: pointer not moved]"}, held at ${heldAt}: it lies ${t.where} at ${f3(t.p)}, ${(Math.hypot(t.p[0] - place[0], t.p[2] - place[1]) * 1000).toFixed(0)} mm from that place, ${Math.hypot(t.p[0], t.p[2]).toFixed(3)} m from the table's middle, upright ${rot(t.q as never, [0, 1, 0])[1].toFixed(3)}, broken ${t.data?.broken === true}, asleep ${t.asleep}; hands L ${String(w.hands.left.holds)} R ${String(w.hands.right.holds)}; other things moved over 1 mm: ${movedSince(was).join("; ") || "none"}; the table's rows on it: ${n.rows.slice(r0).filter((r) => r.id === t.id).map((r) => `${r.tick}:${r.what}`).join(",") || "none"}; moves read by the game: ${n.moves.slice(mv0).join(" ") || "none"}`);
      say(`${label}:   before: ${m0}`);
      say(`${label}:   after:  ${money()}`);
      return true;
    };
    // ---- the poker by mouse and keys, as tests/hands.mouse-table.test.ts makes each move ----
    const grab = (id: string): boolean => {
      const sh = tablePort.shape(w as never, id); if (!sh) { say(`    grab ${id}: the table has no such thing for the hands`); return false; }
      const aimAt: Vec3 = [sh.p[0], sh.p[1], sh.p[2]];
      let seen = n.point(aimAt, 24);
      // he cannot press what is not on his picture: the look is dragged (empty space) until it is
      if (!seen) { const sc0 = n.mouse.screenOf(aimAt); n.lookShift(aimAt, [0, -0.5]); seen = n.point(aimAt, 24); say(`    grab ${id}: not on his picture (${sc0 ? sc0.map((v) => v.toFixed(2)) : "none"}); the look dragged, on it now: ${seen}`); }
      n.step(15);
      n.mouse.push(w.tick, { type: "down" });
      let got: string | null = null;
      for (let i = 0; i < 300 && got === null; i++) { n.step(1); got = w.hands[n.mouse.active()].holds; }
      if (got === null) { n.mouse.push(w.tick, { type: "up" }); n.step(1); say(`    grab ${id}: nothing in the ${n.mouse.active()} hand in 300 ticks`); return false; }
      say(`    t${w.tick} grab ${id}: the ${n.mouse.active()} hand has ${got}`);
      n.step(30); return true;
    };
    const putAt = (px: number, pz: number) => { const had = w.hands[n.mouse.active()].holds; n.point([px, feltY, pz], 42); n.step(30); n.mouse.push(w.tick, { type: "up" }); n.step(1); for (let i = 0; i < 300 && (w.hands.left.holds !== null || w.hands.right.holds !== null); i++) n.step(1); const th = had ? n.byId(had) : undefined; say(`    t${w.tick} put ${String(had)} with the pointer over (${px.toFixed(3)}, ${pz.toFixed(3)}): ${th ? `${th.where} at ${f3(th.p)}, ${Math.hypot(th.p[0], th.p[2]).toFixed(3)} m from the middle (line ${tablePort.layout(w as never).lineRadius})` : "no such thing"}; moves so far ${n.moves.length}`); };
    const make = (input: { do: string; stacks?: number }) => {
      const line = tablePort.layout(w as never).lineRadius;
      if (input.do === "push_stacks") {
        const taken = tablePort.playerMoney(w as never).filter((m) => m.pastLine).map((m) => [m.p[0], m.p[2]] as [number, number]);
        const spot = (): [number, number] => { for (const z of [0.09, 0.045, 0, -0.045]) for (const sx of [0, -0.05, 0.05, -0.1, 0.1]) { if (Math.hypot(sx, z) > line - 0.035) continue; if (taken.some((q) => Math.hypot(q[0] - sx, q[1] - z) < 0.045)) continue; taken.push([sx, z]); return [sx, z]; } return [0, 0.02]; };
        const mine = tablePort.playerMoney(w as never).filter((m) => !m.pastLine).sort((a, b) => b.units - a.units || b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1));
        let need = input.stacks ?? 0; const picks: string[] = [];
        say(`    his money short of the line: ${mine.map((m) => `${m.id} ${m.units}u ${f3(m.p)}`).join("; ")}`);
        for (const m of mine) { if (need <= 0) break; if (m.units > need) continue; picks.push(m.id); need -= m.units; }
        if (need > 0) { const cover = mine.filter((m) => m.units > need && !picks.includes(m.id)).sort((a, b) => a.units - b.units)[0]; if (cover) picks.push(cover.id); }
        const staged = picks.slice(0, -1);
        say(`    picks ${picks.join(",")}; gathered first short of the line: ${staged.join(",") || "none"}`);
        staged.forEach((id, i) => grab(id) && putAt(-0.12 + 0.055 * i, line + 0.075));
        for (const id of [...picks.slice(-1), ...[...staged].reverse()]) { if (!grab(id)) continue; const q = spot(); putAt(q[0], q[1]); }
        n.point([0.25, feltY, 0.45], 24);
      } else if (input.do === "knock") { n.point([0.1, feltY, 0.3], 18); n.key("knock", true); n.step(3); n.key("knock", false); n.step(48); }
      else if (input.do === "show") { if (!grab("fan.You")) return; for (let k = 0; k < 2; k++) { n.key("turn", true); n.step(3); n.key("turn", false); n.step(1); } n.step(Math.round((config.game.commitSeconds + 1) * HZ)); }
    };
    const ended = (h0: number) => n.haps.slice(h0).some((h) => h.includes(":hand_ended"));
    /** The game's asks of him answered by the mouse until `until` says so: the ante, a check or a call, all five kept, the show. */
    const play = (label: string, most: number, until: (h0: number) => boolean): void => {
      const h0 = n.haps.length, t0 = w.tick; let stepNo = -1, tries = 0;
      while (!until(h0) && w.tick - t0 < most) {
        const g = w.game;
        if (!g.pending || !g.view || (g.view as any).nightOver || g.pending.actor !== "You") { n.step(1); continue; }
        if (g.stepNumber !== stepNo) { stepNo = g.stepNumber; tries = 0; } else tries++;
        if (tries > 2) { say(`${label}: ${g.pending.what} was not taken after 3 tries: stopped`); break; }
        const v = view();
        const input = g.pending.what === "ante" ? { do: "push_stacks", stacks: 1 } : g.pending.what === "turn" ? (v.toCallStacks > 0 ? { do: "push_stacks", stacks: Number(v.toCallStacks) } : { do: "knock" }) : g.pending.what === "draw" ? { do: "knock" } : g.pending.what === "show" ? { do: "show" } : null;
        if (!input) { say(`${label}: no way written here for ${g.pending.what}: stopped`); break; }
        say(`${label}: ${g.pending.what} -> ${JSON.stringify(input)} (try ${tries + 1}); ${money()}`);
        const mv0 = n.moves.length, was = snap(null);
        make(input);
        for (let i = 0; i < (config.game.commitSeconds + 2.5) * HZ && w.game.stepNumber === stepNo && !until(h0); i++) n.step(1);
        say(`${label}:   read by the game: ${n.moves.slice(mv0).join(" ") || "nothing"}; step ${stepNo} -> ${w.game.stepNumber}; things not money moved over 1 mm: ${movedSince(was).filter((s) => !/ (stack|roll|bill|card|fan) /.test(s)).join("; ") || "none"}`);
      }
      say(`${label}: ${until(h0) ? "REACHED" : "NOT REACHED"} in ${w.tick - t0} ticks; happenings since: ${[...new Set(n.haps.slice(h0).map((h) => h.split(":").slice(1).join(":")))].join(", ").slice(0, 700)}`);
      say(`${label}:   ${money()}`);
    };

    // 1. to his ante, and the ante by the mouse
    for (let i = 0; i < 3000 && !(w.game.pending?.actor === "You" && w.game.pending?.what === "ante"); i++) n.step(1);
    say(`START: ${money()}; active ${n.mouse.active()}`);
    play("1 HIS ANTE", 1500, () => (view()?.potStacks ?? 0) >= 4 && w.game.pending?.what !== "ante");
    expect([n.cardDollars(), n.youDollars(), view()?.potDollars], "one ante").toEqual([190, 190, 40]);
    // 2. the thing to the left rail and back, each hand (the stock whiskey bottle, or one bought first)
    const ITEM = CFG.item ?? "whiskey_bottle";
    const buyOne = (label: string, old: Thing | undefined): Thing | undefined => {
      const d0 = n.cardDollars(), g0 = n.youDollars(), before = new Set(n.things().map((t) => t.id));
      const told: string[] = [], bars: Bar[] = [];
      n.buy([ITEM], told, bars);
      const fresh = () => n.things().filter((t) => !before.has(t.id) && t.where !== "away");
      let waited = 0;
      for (; waited < 4000 && !(w.shop.orders.length === 0 && fresh().length >= 1 && fresh().every((t) => t.asleep && t.heldBy === null && t.data?.path !== true)); waited++) n.step(1);
      n.step(120);
      const mine = fresh();
      hold(label, told, bars);
      expect(w.shop.orders, label + ": no lingering orders").toHaveLength(0);
      const paid = mine.filter((o) => o.id.startsWith("bought."));
      expect(paid.map((o) => [o.kind, o.where, o.heldBy, o.asleep, o.data?.broken === true]), label + ": one delivery")
        .toEqual([["glass", "table", null, true, false]]);
      expect([d0 - n.cardDollars(), g0 - n.youDollars(), view()?.potDollars], label + ": charged exactly once").toEqual([10, 10, 40]);
      expect(paid[0]?.id).not.toBe(old?.id);
      return paid[0];
    };
    const D0 = n.cardDollars(), G0 = n.youDollars();
    const bottle = buyOne("2 FIRST BOUGHT", undefined);
    if (!bottle) throw new Error("The first paid glass never arrived");
    expect(bottle.id).toBe("bought.1");
    carry(bottle, PLACE, first, `2a TO THE LEFT RAIL (${first})`);
    carry(bottle, HOME, second, `2b RECOVERED (${second})`);
    carry(bottle, PLACE, second, `2c TO THE LEFT RAIL (${second})`);
    carry(bottle, HOME, first, `2d RECOVERED (${first})`);
    // The sweep in this scene sets the glass down. The next purchase is a second glass.
    say("3 SWEEP: " + n.lose(bottle, "R"));
    expect([bottle.where, bottle.data?.broken === true]).toEqual(["table", false]);
    expect([n.cardDollars(), n.youDollars()]).toEqual([180, 180]);
    const nb = buyOne("4 BOUGHT", bottle);
    if (!nb) throw new Error("The second paid glass never arrived");
    expect(nb.id).toBe("bought.2");
    carry(nb, PLACE, second, "5a NEW ONE MOVED");
    carry(nb, HOME, first, "5b NEW ONE RECOVERED");
    expect([D0 - n.cardDollars(), G0 - n.youDollars(), view()?.potDollars]).toEqual([20, 20, 40]);
    expect(pressedAt.filter(([l]) => l.startsWith("2b ")).map(([, p]) => p[0] <= -0.2), "first recovery actually at left rail").toEqual([true]);
    expect(gripOrder).toEqual(["left", "right", "right", "left", "right", "left"]);
    expect(carried.map(([, ok]) => ok)).toEqual([true, true, true, true, true, true]);
    expect(n.things().filter((q) => q.id.startsWith("bought.")).map((t) => [t.id, t.kind, t.where, t.data?.broken === true]))
      .toEqual([["bought.1", "glass", "table", false], ["bought.2", "glass", "table", false]]);
    expect([n.cardDollars(), n.youDollars(), pend()]).toEqual([170, 170, "You/turn"]);
  });
});
