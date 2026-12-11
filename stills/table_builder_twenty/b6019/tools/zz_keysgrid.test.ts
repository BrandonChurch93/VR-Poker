// PROBE (B6019), not a row: is there a place in the dealer's reach where a hand at the keys stands clear? A grid read.
import { describe, it } from "vitest";
import type { Thing } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { REST_CLEAR_M, SEATS, TABLE, placeOf } from "../src/scenes/table/layout";
import { isPastLineOf } from "../src/scenes/table/money";
import { freePlaceNear } from "../src/scenes/table/queries";

const DEALER = config.game.dealer as ManName;
const SEEDS = (process.env.ZZ_SEEDS ?? "3").split(",").map(Number);
const EVERY = Number(process.env.ZZ_EVERY ?? 2000);
const ROOM = Number(process.env.ZZ_ROOM ?? 0.06);
const NEAR = Number(process.env.ZZ_NEAR ?? 0.395), FAR = Number(process.env.ZZ_FAR ?? 0.52);
const STEP = 0.01;
const MONEY = new Set(["stack", "roll", "chip", "bill", "coin"]);
const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(1) : "none");
const seat = SEATS[DEALER].at;
const money = placeOf(`money.${DEALER}`).at;
const others = (["You", "Sal", "Vince", "Donnie"] as const).filter((n) => n !== DEALER);
const lying = (t: Thing) => t.where === "table" && t.heldBy === null && t.data.path !== true;
type Poly = Parameters<typeof gapBetween>[0];
interface Read { at: [number, number]; m: number; mId: string; l: number; p: number; g: number; a: number; c: number; x: number; xId: string; e: number }

const readAt = (feet: { t: Thing; f: Poly }[], k: Thing, at: [number, number]): Read => {
  const own = footprintOf({ ...k, p: [at[0], k.p[1], at[1]] } as Thing);
  const lane = [[at[0], at[1]], [seat[0], seat[1]], [seat[0] + 0.0005, seat[1]], [at[0] + 0.0005, at[1]]] as unknown as Poly;
  const r: Read = { at, m: Infinity, mId: "", l: Infinity, p: Infinity, g: Infinity, a: Infinity, c: Infinity, x: Infinity, xId: "", e: Infinity };
  for (const c of own as unknown as number[][]) r.e = Math.min(r.e, TABLE.feltRadius - Math.hypot(c[0]!, c[1]!));
  for (const { t, f } of feet) {
    const g = gapBetween(own, f);
    const pot = t.data.spot === "pot";
    if (MONEY.has(t.kind) && !pot) {
      if (g < r.m) { r.m = g; r.mId = `${t.id} owner ${String(t.owner)}`; }
      const l = gapBetween(lane, f);
      if (l < r.l) r.l = l;
    } else if (pot) { if (g < r.p) r.p = g; }
    else if (t.kind.includes("glass")) { if (g < r.g) r.g = g; }
    else if (t.kind === "ashtray") { if (g < r.a) r.a = g; }
    else if (t.kind === "card" || t.kind === "deck") { if (g < r.c) r.c = g; }
    else if (g < r.x) { r.x = g; r.xId = `${t.id} (${t.kind})`; }
  }
  return r;
};
const passes = (r: Read) => r.m >= ROOM && r.l >= ROOM && r.p >= ROOM && r.g >= ROOM && r.a >= ROOM && r.c >= REST_CLEAR_M && r.x >= REST_CLEAR_M && r.e >= REST_CLEAR_M;
const say = (r: Read | null) => (r ? `(${mm(r.at[0])}, ${mm(r.at[1])}) seat ${mm(Math.hypot(r.at[0] - seat[0], r.at[1] - seat[1]))} money's place ${mm(Math.hypot(r.at[0] - money[0], r.at[1] - money[1]))}; money ${mm(r.m)} [${r.mId}] lane ${mm(r.l)} pot ${mm(r.p)} glass ${mm(r.g)} ashtray ${mm(r.a)} card ${mm(r.c)} other ${mm(r.x)} [${r.xId}] felt's edge ${mm(r.e)}` : "NONE");

describe("ZZ keys' grid", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}`, async () => {
      await readTheList();
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = n.engine.world;
      let lost = -1, asks = 0, none = 0, first: [number, number] | null = null, moved = 0, leastNow = Infinity, mostPieces = 0, fewestPass = Infinity;
      const xs: number[] = [], zs: number[] = [];
      const always = new Map<string, number>();
      const least = new Map<string, [number, number, number, number, number, number]>();
      const ask = (tag: string) => {
        const list = world.things.list as Thing[];
        const k = list.find((t) => t && t.kind === "keys")!;
        const feet: { t: Thing; f: Poly }[] = [];
        let own = 0;
        for (const t of list) if (t && t !== k && lying(t)) { feet.push({ t, f: footprintOf(t) }); if (MONEY.has(t.kind) && t.data.spot !== "pot" && t.owner === DEALER) own++; }
        const owner = k.owner;
        k.owner = null;
        const now = freePlaceNear(world.things, k.id, money, REST_CLEAR_M);
        k.owner = owner;
        const nowR = now ? readAt(feet, k, now) : null;
        let best: Read | null = null, bestFar = Infinity, pass = 0, roomiest: Read | null = null, roomiestBy = -1;
        for (let x = -0.56; x <= 0.0001; x += STEP) for (let z = -0.6; z <= -0.2; z += STEP) {
          const far = Math.hypot(x - seat[0], z - seat[1]);
          if (far < NEAR || far > FAR || isPastLineOf(DEALER, [x, z])) continue;
          const mFar = Math.hypot(x - money[0], z - money[1]);
          const nearestOther = Math.min(Math.hypot(x, z), ...others.map((o) => Math.hypot(x - placeOf(`money.${o}`).at[0], z - placeOf(`money.${o}`).at[1])));
          if (!(mFar < nearestOther)) continue;
          const r = readAt(feet, k, [x, z]);
          const by = Math.min(r.m, r.l);
          if (r.c >= REST_CLEAR_M && r.x >= REST_CLEAR_M && r.e >= REST_CLEAR_M && by > roomiestBy) { roomiestBy = by; roomiest = r; }
          if (!passes(r)) continue;
          pass++;
          const key = `${Math.round(x * 1000)},${Math.round(z * 1000)}`;
          always.set(key, (always.get(key) ?? 0) + 1);
          const w = least.get(key) ?? [Infinity, Infinity, Infinity, Infinity, Infinity, Infinity];
          least.set(key, [Math.min(w[0], r.m), Math.min(w[1], r.l), Math.min(w[2], r.c), Math.min(w[3], r.x), Math.min(w[4], r.p, r.g, r.a), r.e]);
          if (mFar < bestFar) { bestFar = mFar; best = r; }
        }
        asks++;
        if (!best) none++;
        else { if (!first) first = best.at; moved = Math.max(moved, Math.hypot(best.at[0] - first[0], best.at[1] - first[1])); xs.push(best.at[0]); zs.push(best.at[1]); }
        if (nowR) leastNow = Math.min(leastNow, nowR.m);
        mostPieces = Math.max(mostPieces, own);
        fewestPass = Math.min(fewestPass, pass);
        console.log(`ZZG seed ${seed} tick ${world.tick} ${tag}: dealer's pieces ${own}; NOW ${say(nowR)} || GRID ${pass} places pass; nearest his money: ${say(best)}${best ? "" : ` || ROOMIEST ${say(roomiest)}`}`);
      };
      for (let i = 0; i < 400_000 && !world.game.over; i++) {
        n.engine.step(1);
        if (lost < 0 && (world.game.happenings as { kind: string }[]).some((h) => h.kind === "keys_lost")) { lost = world.tick; ask("AT keys_lost"); }
        else if (world.tick % EVERY === 0) ask("as if");
      }
      const span = xs.length ? `x ${mm(Math.min(...xs))} to ${mm(Math.max(...xs))}, z ${mm(Math.min(...zs))} to ${mm(Math.max(...zs))}` : "none";
      console.log(`ZZA seed ${seed} places that pass on every ask (${asks}): ${[...always].filter(([, c]) => c === asks).map(([k2]) => `${k2}: money ${mm(least.get(k2)![0])} lane ${mm(least.get(k2)![1])} card ${mm(least.get(k2)![2])} other ${mm(least.get(k2)![3])} pot/glass/ashtray ${mm(least.get(k2)![4])} edge ${mm(least.get(k2)![5])}`).join(" | ")}`);
      console.log(`ZZS seed ${seed} END tick ${world.tick}, keys_lost ${lost}: asks ${asks}, with no passing place ${none}; fewest passing places ${fewestPass}; the rule's place moved at the most ${mm(moved)} from its first (${span}); the dealer's pieces at the most ${mostPieces}; NOW's least clear distance to money ${mm(leastNow)}; band ${mm(NEAR)} to ${mm(FAR)}, room ${mm(ROOM)}`);
    }, 240000);
  }
});
