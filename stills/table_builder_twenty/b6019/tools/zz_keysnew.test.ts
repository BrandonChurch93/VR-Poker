// PROBE (B6019 (3)), not a row: on the build, what the new rule answers through a night (asked every ZZ_EVERY ticks,
// the keys read as nobody's), how far that answer moves, and the least clear distances at it and at the bare point.
import { describe, it } from "vitest";
import type { Thing } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { REST_CLEAR_M, SEATS, TABLE, placeOf } from "../src/scenes/table/layout";
import { takenPoint } from "../src/scenes/table/keysend";
import { isPastLineOf } from "../src/scenes/table/money";
import { freePlaceNear } from "../src/scenes/table/queries";

const DEALER = config.game.dealer as ManName;
const SEEDS = (process.env.ZZ_SEEDS ?? "3").split(",").map(Number);
const EVERY = Number(process.env.ZZ_EVERY ?? 2000);
const ROOM = Number(process.env.ZZ_ROOM ?? 0.06);
const MONEY = new Set(["stack", "roll", "chip", "bill", "coin"]);
const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(1) : "none");
const seat = SEATS[DEALER].at;
const money = placeOf(`money.${DEALER}`).at;
const dSeatMoney = Math.hypot(money[0] - seat[0], money[1] - seat[1]);
/** The middle of the reach band (395 to 520 mm) on the line from the dealer's seat to his money's place. */
const REACH_MID: [number, number] = [seat[0] + ((money[0] - seat[0]) / dSeatMoney) * 0.4575, seat[1] + ((money[1] - seat[1]) / dSeatMoney) * 0.4575];
const others = (["You", "Sal", "Vince", "Donnie"] as const).filter((n) => n !== DEALER);
const lying = (t: Thing) => t.where === "table" && t.heldBy === null && t.data.path !== true;

const readAt = (list: Thing[], k: Thing, at: [number, number] | null) => {
  if (!at) return null;
  const own = footprintOf({ ...k, p: [at[0], k.p[1], at[1]] } as Thing);
  const lane = [[at[0], at[1]], [seat[0], seat[1]], [seat[0] + 0.0005, seat[1]], [at[0] + 0.0005, at[1]]] as unknown as Parameters<typeof gapBetween>[0];
  let mG = Infinity, mId = "", dG = Infinity, dId = "", lG = Infinity, lId = "", pG = Infinity, gG = Infinity, gId = "", aG = Infinity, cG = Infinity, cId = "", xG = Infinity, xId = "";
  for (const t of list) {
    if (!t || t === k || !lying(t)) continue;
    const f = footprintOf(t);
    const g = gapBetween(own, f);
    const pot = t.data.spot === "pot";
    if (MONEY.has(t.kind) && !pot) {
      if (g < mG) { mG = g; mId = `${t.id} owner ${String(t.owner)}`; }
      if (t.owner === DEALER && g < dG) { dG = g; dId = t.id; }
      const l = gapBetween(lane, f);
      if (l < lG) { lG = l; lId = `${t.id} owner ${String(t.owner)}`; }
    } else if (pot) { if (g < pG) pG = g; }
    else if (t.kind.includes("glass")) { if (g < gG) { gG = g; gId = t.id; } }
    else if (t.kind === "ashtray") { if (g < aG) aG = g; }
    else if (t.kind === "card" || t.kind === "deck") { if (g < cG) { cG = g; cId = t.id; } }
    else if (g < xG) { xG = g; xId = `${t.id} (${t.kind})`; }
  }
  let edge = Infinity;
  for (const c of own as unknown as number[][]) edge = Math.min(edge, TABLE.feltRadius - Math.hypot(c[0]!, c[1]!));
  return { at, mG, mId, lG, lId, pG, gG, aG, cG, cId, xG, edge, far: Math.hypot(at[0] - seat[0], at[1] - seat[1]) };
};

describe("ZZ keys' new place", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}`, async () => {
      await readTheList();
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = n.engine.world;
      const P = takenPoint(DEALER);
      let lost = -1, asks = 0, none = 0, first: [number, number] | null = null, move = 0, off = 0, offTick = -1;
      const L = { m: Infinity, mAt: "", l: Infinity, lAt: "", c: Infinity, cAt: "", s: Infinity, e: Infinity, x: Infinity, near: Infinity, farr: 0 };
      const B = { m: Infinity, c: Infinity, cAt: "", e: Infinity };
      const places = new Map<string, number>();
      const ask = (tag: string) => {
        const list = world.things.list as Thing[];
        const k = list.find((t) => t && t.kind === "keys")!;
        const owner = k.owner;
        k.owner = null;
        const to = freePlaceNear(world.things, k.id, P, REST_CLEAR_M);
        k.owner = owner;
        asks++;
        const r = readAt(list, k, to);
        const b = readAt(list, k, [P[0], P[1]])!;
        if (b.mG < B.m) B.m = b.mG;
        if (b.cG < B.c) { B.c = b.cG; B.cAt = `${b.cId} tick ${world.tick}`; }
        if (b.edge < B.e) B.e = b.edge;
        if (!r || !to) { none++; return; }
        const key = `(${mm(to[0])}, ${mm(to[1])})`;
        places.set(key, (places.get(key) ?? 0) + 1);
        if (!first) first = [to[0], to[1]];
        move = Math.max(move, Math.hypot(to[0] - first[0], to[1] - first[1]));
        const o = Math.hypot(to[0] - P[0], to[1] - P[1]);
        if (o > off) { off = o; offTick = world.tick; }
        if (r.mG < L.m) { L.m = r.mG; L.mAt = `${r.mId} tick ${world.tick}`; }
        if (r.lG < L.l) { L.l = r.lG; L.lAt = `${r.lId} tick ${world.tick}`; }
        if (r.cG < L.c) { L.c = r.cG; L.cAt = `${r.cId} tick ${world.tick}`; }
        L.s = Math.min(L.s, r.pG, r.gG, r.aG);
        L.e = Math.min(L.e, r.edge);
        L.x = Math.min(L.x, r.xG);
        L.near = Math.min(L.near, r.far);
        L.farr = Math.max(L.farr, r.far);
        if (tag !== "as if") console.log(`ZZN seed ${seed} tick ${world.tick} ${tag}: answer ${key}, ${mm(o)} mm from the point; money ${mm(r.mG)} [${r.mId}]; lane ${mm(r.lG)}; card ${mm(r.cG)} [${r.cId}]; edge ${mm(r.edge)}; AT THE BARE POINT: money ${mm(b.mG)}, card ${mm(b.cG)} [${b.cId}], edge ${mm(b.edge)}`);
      };
      for (let i = 0; i < 400_000 && !world.game.over; i++) {
        n.engine.step(1);
        if (lost < 0 && (world.game.happenings as { kind: string }[]).some((h) => h.kind === "keys_lost")) { lost = world.tick; ask("AT keys_lost"); }
        else if (world.tick % EVERY === 0) ask("as if");
      }
      console.log(`ZZN seed ${seed} END tick ${world.tick}: the point (${mm(P[0])}, ${mm(P[1])}); keys_lost ${lost}; asks ${asks}, no answer ${none}; answers ${[...places.entries()].map(([p, c]) => `${p} x${c}`).join(" ")}; the answer moves from its first by at the most ${mm(move)} mm and lies from the point at the most ${mm(off)} mm (tick ${offTick}); LEAST AT THE ANSWER: money ${mm(L.m)} [${L.mAt}]; lane ${mm(L.l)} [${L.lAt}]; card ${mm(L.c)} [${L.cAt}]; glass, ashtray or pot ${mm(L.s)}; any other ${mm(L.x)}; edge ${mm(L.e)}; from his seat ${mm(L.near)} to ${mm(L.farr)}; LEAST AT THE BARE POINT: money ${mm(B.m)}, card ${mm(B.c)} [${B.cAt}], edge ${mm(B.e)}. Headset: UNKNOWN.`);
    }, 240000);
  }
});
