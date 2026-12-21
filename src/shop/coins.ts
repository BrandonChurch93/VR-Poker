// DONNIE GATHERS THE QUARTERS THROWN AT HIM (script/moments.json, G3.m11, "Quarters thrown at Donnie": "he gathers
// them up"; the lead's B8185 and B8211, Dec 15, 2026: "Donnie gathering already-thrown quarters"; "retain
// world.shop.coinsTaken for 2 sec with 'at' naming the gathering point"; B8161: "not general collection").
//
// WHICH: only a loose quarter (kind `quarter`, out of a cracked roll) the table said HIT Donnie. COINS.gatherTicks
// after the last of them hit him, those that have come down, that no hand holds and that lie within COINS.reachM of
// his seat (level) are named to the table in world.shop.usedUp, once. A quarter that never hit him, one the player
// took up again, one still in the air and one out of his reach are not his: they stay where they are.
// NOTHING IS SAID THAT DID NOT HAPPEN (B8076): the row stands on the next tick and names only the quarters the table
// has set away. One it did not set away is forgotten and not asked again until it hits him anew.
// THE ROW: world.shop.coinsTaken [{ ids, man: "Donnie", at, tick }], `at` the middle of the taken quarters where
// they lay (room metres: the gathering point, for his hand), `tick` the tick they were gone. It stands
// COINS.shownTicks ticks. No arm of his moves here (the men's and the lead's).
// THE COUNT: world.shop.coinCount { made, gathered, inGlass }, from the first roll cracked: `made` the loose quarters
// cracked rolls made tonight (the most things of kind `quarter` world.things has held), `gathered` those Donnie took, `inGlass` those the table said landed in a glass (its
// row "landed" of a quarter on a thing of kind glass). The rest are in world.things.
import type { ShopSlice, Thing, Vec3, World } from "../core/world";
import { eyesOf, TABLE } from "../scenes/table/layout";

export const COINS = {
  man: "Donnie",
  /** From the last quarter that hit him to his gathering: 24 steps of a man's body (4 ticks each). */
  gatherTicks: 96,
  approachTicks: 64,
  recoverTicks: 64,
  /** How far from his seat, level, a quarter that hit him may lie and still be gathered, metres. */
  reachM: 0.9,
  /** How long a row stands (B8211: 2 seconds at 60 ticks a second). */
  shownTicks: 120,
} as const;

export interface CoinsTaken {
  ids: string[];
  man: "Donnie";
  at: Vec3;
  tick: number;
}
/** His hand starts out before any quarter disappears. This is not a receipt. */
export interface CoinReach {
  ids: string[];
  at: Vec3;
  since: number;
  touch: number;
}
export interface CoinCount {
  made: number;
  gathered: number;
  inGlass: number;
}
export interface CoinMemory {
  /** The quarters that hit him and are not yet gathered: id, the tick of the hit. */
  hit: Map<string, number>;
  reach?: CoinReach;
  /** Named to the table on the tick before. */
  asked: { ids: string[]; at: Vec3 } | null;
  rows: CoinsTaken[];
  gathered: number;
  inGlass: Set<string>;
  /** The loose quarters cracked rolls made tonight (the most seen in world.things), and the list's length it was read at. */
  made: number;
  seen: number;
  /** The one object written as world.shop.coinCount. */
  count: CoinCount;
  /** The tick last stepped: a second step of one tick does nothing. */
  stepped: number;
}
export const newCoinMemory = (): CoinMemory => ({ hit: new Map(), asked: null, rows: [], gathered: 0, inGlass: new Set(), made: 0, seen: -1, count: { made: 0, gathered: 0, inGlass: 0 }, stepped: -1 });

const NONE: readonly string[] = Object.freeze([]) as readonly string[];
const QUIET: { ask: readonly string[]; changed: boolean } = Object.freeze({ ask: NONE, changed: false });
const finite3 = (p: unknown): p is Vec3 => Array.isArray(p) && p.length === 3 && p.every((n) => typeof n === "number" && Number.isFinite(n));

/**
 * One tick of the coins. Reads the world and `mem`; writes only `mem`. `ask`: the quarters to name in
 * world.shop.usedUp on this tick; `changed`: whether mem.rows or the counts are other than on the tick before.
 */
export const coinsStep = (world: Readonly<World>, tick: number, mem: CoinMemory, free = true): { ask: readonly string[]; changed: boolean } => {
  if (tick === mem.stepped) return QUIET;
  mem.stepped = tick;
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : null;
  const list: readonly Thing[] = Array.isArray(world.things?.list) ? world.things.list : [];
  let changed = false;
  // 0. How many loose quarters the night has made: read anew only when the list's length is another.
  if (list.length !== mem.seen) {
    mem.seen = list.length;
    let n = 0;
    for (const t of list) if (t && t.kind === "quarter") n++;
    if (n > mem.made) {
      mem.made = n;
      changed = true;
    }
  }
  if (mem.hit.size === 0 && mem.asked === null && mem.rows.length === 0 && (rows === null || rows.length === 0)) return changed ? { ask: NONE, changed } : QUIET;
  const find = (id: string): Thing | undefined => list.find((t) => t && t.id === id);
  // 1. What the table did with the ones named on the tick before.
  if (mem.asked !== null) {
    const took = mem.asked.ids.filter((id) => find(id)?.where === "away");
    if (took.length > 0) {
      const at = took.length === mem.asked.ids.length ? mem.asked.at : middle(took, find);
      mem.rows.push({ ids: took, man: COINS.man, at, tick });
      mem.gathered += took.length;
      changed = true;
    }
    for (const id of mem.asked.ids) mem.hit.delete(id);
    mem.asked = null;
    delete mem.reach;
  }
  // 2. A row that has stood its time.
  if (mem.rows.length > 0 && tick - mem.rows[0]!.tick > COINS.shownTicks) {
    mem.rows = mem.rows.filter((r) => tick - r.tick <= COINS.shownTicks);
    changed = true;
  }
  // 3. This tick's rows of the table: a quarter that hit him; a quarter that landed in a glass.
  if (rows !== null) {
    for (const row of rows) {
      if (!row || typeof row.id !== "string" || (row.what !== "hit" && row.what !== "landed")) continue;
      const t = find(row.id);
      if (!t || t.kind !== "quarter") continue;
      // A lost grip can still land on him. Check the table's non-flight
      // stamp only at impact: natural rest clears a real throw to -1 too.
      if (row.what === "hit" && row.on === COINS.man && !mem.inGlass.has(t.id) && t.data.quarterAt !== -1) mem.hit.set(t.id, tick);
      else if (row.what === "landed" && typeof row.on === "string" && find(row.on)?.kind === "glass" && !mem.inGlass.has(t.id)) {
        mem.inGlass.add(t.id);
        mem.hit.delete(t.id);
        changed = true;
      }
    }
  }
  // 4. Taking a quarter back cancels the claim, even if it is put down
  // again before his hand arrives. Never take an airborne or floor coin.
  let falling = false;
  const seat = eyesOf(COINS.man);
  for (const id of mem.hit.keys()) {
    const t = find(id);
    if (!t || t.kind !== "quarter" || t.where === "away" || t.where === "hand" || t.where === "man" ||
        t.heldBy !== null || !finite3(t.p)) mem.hit.delete(id);
    else if (t.where === "air") falling = true;
    else if (t.p[1] < TABLE.feltY - 0.02 || t.where === "floor") mem.hit.delete(id);
    else if (Math.hypot(t.p[0] - seat[0], t.p[2] - seat[2]) > COINS.reachM) {
      // A settled miss is loose even while his hand is busy. A moving coin can still roll back into reach.
      if (t.asleep) mem.hit.delete(id);
      else falling = true;
    }
  }
  const prior = mem.rows.at(-1);
  if (!free || falling || mem.hit.size === 0 || (prior && tick - prior.tick < COINS.recoverTicks)) {
    delete mem.reach;
    return changed ? { ask: NONE, changed } : QUIET;
  }
  let last = -Infinity;
  for (const at of mem.hit.values()) last = Math.max(last, at);
  if (tick - last < COINS.gatherTicks - COINS.approachTicks) {
    delete mem.reach;
    return changed ? { ask: NONE, changed } : QUIET;
  }
  // No claims can change between the checks above and this point.
  const ids = [...mem.hit.keys()];
  const at = middle(ids, find);
  const r = mem.reach;
  if (!r || r.ids.length !== ids.length || ids.some((id, i) => id !== r.ids[i]) ||
      Math.hypot(...at.map((v, i) => v - r.at[i]!)) > 0.025) {
    mem.reach = { ids, at, since: tick, touch: tick + COINS.approachTicks };
  }
  if (tick < mem.reach!.touch) return changed ? { ask: NONE, changed } : QUIET;
  mem.asked = { ids, at };
  return { ask: ids, changed };
};

const middle = (ids: string[], find: (id: string) => Thing | undefined): Vec3 => {
  const sum: Vec3 = [0, 0, 0];
  for (const id of ids) {
    const p = find(id)!.p;
    sum[0] += p[0]; sum[1] += p[1]; sum[2] += p[2];
  }
  return [sum[0] / ids.length, sum[1] / ids.length, sum[2] / ids.length];
};

/**
 * THE SLICE (for the shop's engine, called once a tick after coinsStep): world.shop.coinsTaken is mem.rows while a
 * row stands and absent otherwise; world.shop.coinCount is one kept object from the first loose quarter of the night
 * and absent before it. Writes `shop` only; makes no array or object on a tick where nothing changed.
 */
export const writeCoins = (shop: Pick<ShopSlice, "coinsTaken" | "coinCount" | "coinReach">, mem: CoinMemory): void => {
  if (mem.reach) shop.coinReach = mem.reach;
  else if ("coinReach" in shop) delete shop.coinReach;
  if (mem.rows.length > 0) shop.coinsTaken = mem.rows;
  else if ("coinsTaken" in shop) delete shop.coinsTaken;
  if (mem.made > 0 || mem.gathered > 0 || mem.inGlass.size > 0) {
    const c = mem.count;
    c.made = mem.made;
    c.gathered = mem.gathered;
    c.inGlass = mem.inGlass.size;
    shop.coinCount = c;
  } else if ("coinCount" in shop) delete shop.coinCount;
};
