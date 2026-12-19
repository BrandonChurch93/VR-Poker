// THE PINS OF tests/shop.nomoney.test.ts, FOUND AGAIN BY COMMAND (the lead's B2863 (3), Dec 7, 2026).
//
//   npx tsx tests/shop.nomoney.pins.tool.ts                      plays the file's nights whole and prints old and new for every pin; writes nothing
//   npx tsx tests/shop.nomoney.pins.tool.ts --check              the same, and ends with 1 when any pin is not as the file has it
//   npx tsx tests/shop.nomoney.pins.tool.ts --write              writes tests/shop.nomoney.pins.json when only ticks moved
//   npx tsx tests/shop.nomoney.pins.tool.ts --write --accept 1,93,122,made
//                                                                 the same, and takes what the named nights now give
//   npx tsx tests/shop.nomoney.pins.tool.ts --write --seed 122=146 --accept 146
//                                                                 the same, with seed 146 played in the place seed 122 has in the file;
//                                                                 written only when 146 is named with --accept and holds the row's case
//   npx tsx tests/shop.nomoney.pins.tool.ts --write --orders 22=3 --accept 22
//                                                                 the same, with the row of seed 22 reading its first three orders that leave
//                                                                 (the lead's B12303, Dec 19, 2026: the night's thin margin by ear is its third)
//
// WHY: the rows of tests/shop.nomoney.test.ts carry ticks of whole autoplayed nights. A night's ticks move whenever
// its length moves: a voice file's length in public/audio/manifest.json (the sound's lay of Dec 7, 2026 failed 21 of
// the file's 32 rows), a place on the table (the table's 051005be and 6a92fe0b before it). Each such lay cost a
// search by hand; this plays the very nights the rows play (tests/shop.nomoney-nights.ts), each to its END, and
// reads every pin again.
//
// WHAT IT WRITES, AND WHAT IT REFUSES. A night whose pinned orders are the same orders (the same thing, the same
// press, the same way of leaving, the same dollars against the same price) with the same word on the plate for the
// same 180 ticks, and no order more in the row's reach, has only MOVED TICKS: old and new are printed, and --write
// writes them. A night in which an order, a word or a plate's kind DIFFERS is printed with what was pinned and what
// the night gives, and for each pinned order that no longer leaves unserved, what became of it (served on which
// tick, or no order of that press at all). While one such night is not named with --accept, NOTHING is written
// and the tool ends with 2: that night is the builder's to look at by hand. --accept takes, for a named night, the
// orders the row would read (the same count where the night has them, and any more that leave within the plate's
// 180 ticks after the last), and only where each still holds the row's own case (for want of dollars: NO MONEY for
// 180 ticks then BUY, inside G1.02's lockout, no line of G1.m02 begun; the guard's: TABLE'S FULL for 180 ticks
// then BUY, one guard's order). A night that has lost its case is never written: a seed is to be found for it.
// --seed OLD=NEW (the lead's B4322 (2) and B4339 (2), Dec 8, 2026) is how the found seed gets its place by command:
// the night pinned under OLD is played with seed NEW, printed against OLD's pins as a night that DIFFERS, and
// taken under the same rule as any other, by --accept NEW. A seed that is in the file already is refused.
//
// The file it writes is a made file: never edited by hand. It changes no row, no bar and no time limit.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ShopItemId } from "../src/shop/catalog";
import { readTheList } from "../src/sound/testing/listread";
import { LOCKOUT_TICKS, MADE_EAR_TICKS, MADE_SEED, PLATE_TICKS, playMadeNight, playNight, type Left, type Tally } from "./shop.nomoney-nights";

const FILE = join(dirname(fileURLToPath(import.meta.url)), "shop.nomoney.pins.json");
const ME = "tests/shop.nomoney.pins.tool.ts";
const WHOLE = 100_000_000;

type NightSet = "ten" | "thirteen" | "further, still" | "further, round";
interface NightOrder { item: ShopItemId; pressed: number; left: number; dollars: number; price: number; g102: number }
interface GuardOrder { item: ShopItemId; pressed: number; left: number; dollars: number; price: number; by: "short" | "guard"; settled?: "before" }
interface Served { item: ShopItemId; pressed: number; served: number }
interface Pins {
  what: string;
  /** The thinnest margin by ear among the pinned orders, by name (the lead's B4365 (1), Dec 8, 2026): made by the tool on every write. */
  thinnest?: string;
  nights: { set: NightSet; seed: number; left: NightOrder[] }[];
  /** `unserved` (Dec 15, 2026): the orders that leave this night for want of dollars, each with its NO MONEY plate; absent where none does. */
  seed93: { served: number; byTheGuard: number; lastTick: number; over: boolean; darts: Served[]; pressedOn26131: Served[]; unserved?: { item: ShopItemId; pressed: number; left: number; dollars: number; price: number; by: "short" }[] };
  guard: { seed: number; left: GuardOrder[] }[];
  made: { lighterLeft: number; g102: number };
}

const args = process.argv.slice(2);
const write = args.includes("--write");
const check = args.includes("--check");
const acceptAt = args.indexOf("--accept");
const accept = new Set(acceptAt >= 0 ? (args[acceptAt + 1] ?? "").split(",").filter(Boolean) : []);
const seedAt = args.indexOf("--seed");
/** OLD=NEW: the night the file pins under seed OLD is played with seed NEW in its place. */
const inPlaceOf = new Map<number, number>((seedAt >= 0 ? (args[seedAt + 1] ?? "").split(",").filter(Boolean) : []).map((pair) => {
  const [was, now] = pair.split("=").map(Number);
  if (!Number.isInteger(was) || !Number.isInteger(now) || was === now) throw new Error(`--seed takes OLD=NEW, two whole numbers that differ: "${pair}"`);
  return [was, now] as [number, number];
}));

const ordersAt = args.indexOf("--orders");
/** SEED=N: the row of that night of the list reads exactly its first N orders that leave, where the file pins another
 * count. The night then differs and is taken only with --accept. It fails closed: a value that is not SEED=N in whole
 * numbers from 1, a seed named twice, or the flag given twice ends the tool before a night is played; a seed that is
 * no night of the list as played ends it in main; a night that does not give exactly N is never written. */
const ordersOf = new Map<number, number>();
if (ordersAt >= 0) {
  if (args.indexOf("--orders", ordersAt + 1) >= 0) throw new Error("--orders is given twice: name every night in one list, SEED=N,SEED=N");
  const value = args[ordersAt + 1];
  if (value === undefined || value === "" || value.startsWith("--")) throw new Error("--orders takes a list SEED=N,SEED=N and has none");
  for (const pair of value.split(",")) {
    if (!/^[1-9][0-9]*=[1-9][0-9]*$/.test(pair)) throw new Error(`--orders takes SEED=N, two whole numbers from 1: "${pair}"`);
    const [seed, count] = pair.split("=").map(Number);
    if (!Number.isSafeInteger(seed) || !Number.isSafeInteger(count)) throw new Error(`--orders needs exact integers: "${pair}"`);
    if (ordersOf.has(seed)) throw new Error(`--orders names seed ${seed} twice (${seed}=${ordersOf.get(seed)} and ${pair})`);
    ordersOf.set(seed, count);
  }
}

const looksRound = (set: NightSet): boolean => set === "ten" || set === "further, round";
const newTally = (): Tally => ({ served: [], byTheGuard: -1, lastTick: -1, over: false, noOrder: [] });
const move = (name: string, was: number, now: number): string => (was === now ? `${name} ${was} as pinned` : `${name} ${was} -> ${now}`);
const shown = (o: Left): string => `${o.item} pressed ${o.pressed}, left ${o.left} by ${o.by} with ${o.dollars} dollars against ${o.price}; the plate ${o.word} for ${o.ticksSaid} ticks, then ${o.after}; the last G1.02 before it ${o.lastG102 ?? "never"}`;
/** What became of a pinned order that no longer leaves unserved. */
const became = (o: { item: ShopItemId; pressed: number }, got: Left[], tally: Tally): string => {
  const left = got.find((g) => g.item === o.item && g.pressed === o.pressed);
  if (left) return `the ${o.item} pressed on ${o.pressed} leaves on ${left.left} by ${left.by}`;
  const served = tally.served.find((g) => g.item === o.item && g.pressed === o.pressed);
  if (served) return `the ${o.item} pressed on ${o.pressed} is SERVED on ${served.served}`;
  const none = tally.noOrder?.find((g) => g.item === o.item && g.pressed === o.pressed);
  if (none) return `the ${o.item} pressed on ${o.pressed}: the press makes NO ORDER; the shop's events at the press [${none.events.join(",")}], with ${none.dollars} dollars, ${none.standing} orders standing, ${none.free} free to spend against the price ${none.price}`;
  return `the ${o.item} pressed on ${o.pressed}: no order of that press is served or leaves unserved in the night (over on ${tally.lastTick}), and no press of it is read on that tick; it stood in the queue at the end, or the press fell on another tick`;
};

/** An order that left for want of dollars and holds the row's case: the word, its 180 ticks, the one plate, the buy.short. */
const shortHolds = (o: Left, settledBefore: boolean): string | null => {
  if (o.by !== "short") return `it left by ${o.by}`;
  if (!(o.dollars < o.price)) return `${o.dollars} dollars are not under the price ${o.price}`;
  if (o.word !== "NO MONEY" || o.ticksSaid !== PLATE_TICKS || o.after !== "BUY") return `the plate says ${o.word} for ${o.ticksSaid} ticks, then ${o.after}`;
  if (o.apart !== 0) return `the engine's plate and the world's differ on ${o.apart} ticks`;
  if (settledBefore ? !(o.eventsBefore.length === 1 && o.eventsBefore[0] === "buy.short" && o.events.length === 0) : !o.events.includes("buy.short")) return `the shop's events on its tick [${o.events.join(",")}], on the tick before [${o.eventsBefore.join(",")}]`;
  return null;
};
/** The ear's case over it: inside the lockout of a G1.02, and no line of the moment begun or coming. */
const earHolds = (o: Left): string | null => {
  if (o.lastG102 === null) return "no G1.02 began before it left";
  if (!(o.left - o.lastG102 < LOCKOUT_TICKS)) return `it left ${o.left - o.lastG102} ticks after the last G1.02, outside the lockout of ${LOCKOUT_TICKS}`;
  if (o.earLines.length > 0 || o.earComing > 0) return `lines of G1.m02 begun [${o.earLines.join(",")}], coming on ${o.earComing} ticks`;
  return null;
};
const guardHolds = (o: Left): string | null => {
  if (o.by !== "guard") return `it left by ${o.by}`;
  if (o.word !== "TABLE'S FULL" || o.ticksSaid !== PLATE_TICKS || o.after !== "BUY") return `the plate says ${o.word} for ${o.ticksSaid} ticks, then ${o.after}`;
  if (o.apart !== 0) return `the engine's plate and the world's differ on ${o.apart} ticks`;
  return null;
};
/** The orders a row would read with `count` pinned: the first `count` that left, and any more that leave within the row's reach after the last of them. */
const inReach = (got: Left[], count: number): Left[] => {
  const first = got.slice(0, count);
  if (first.length === 0) return first;
  const reach = first[first.length - 1].left + PLATE_TICKS + 2;
  return got.filter((o) => o.left < reach);
};

const main = async (): Promise<void> => {
  const said = (await readTheList()).said;
  if (!/THE LIST READ/.test(said)) throw new Error(`the list of voice files was not read: ${said.slice(0, 200)}`);
  const pins = JSON.parse(readFileSync(FILE, "utf8")) as Pins;
  const lines: string[] = [];
  const refused: string[] = [];
  // --seed OLD=NEW: the night keeps its place and its pinned orders (what is printed as pinned); its seed is NEW.
  const placeOf = new Map<number, number>();
  for (const [was, now] of inPlaceOf) {
    const all = [...pins.nights, ...pins.guard];
    const night = all.find((n) => n.seed === was);
    if (!night) throw new Error(`--seed ${was}=${now}: the file pins no night of seed ${was} (its seeds: ${all.map((n) => n.seed).join(", ")}; seed 93 and the made night keep their seeds)`);
    if (all.some((n) => n.seed === now)) throw new Error(`--seed ${was}=${now}: the file pins a night of seed ${now} already`);
    night.seed = now;
    // A night with the head looking round is of the ten when its seed is 1 to 10 and of the forty further else (Dec 15, 2026: seed 35 in seed 1's place).
    if ("set" in night && looksRound(night.set)) night.set = now >= 1 && now <= 10 ? "ten" : "further, round";
    placeOf.set(now, was);
  }
  const inPlace = (seed: number): string => (placeOf.has(seed) ? `, in the place of seed ${placeOf.get(seed)}` : "");
  // --orders is for the nights of the list for want of dollars, by the seed each is played with: asked of another
  // seed (a guard's night, seed 93, the made night, a seed the file does not hold, or a seed --seed has replaced) it
  // would be passed over without a word, so the tool ends here, before a night is played.
  for (const [seed, count] of ordersOf) {
    if (!pins.nights.some((n) => n.seed === seed)) throw new Error(`--orders ${seed}=${count}: seed ${seed} is no night of the list for want of dollars as played here (its seeds: ${pins.nights.map((n) => n.seed).join(", ")}); the guard's nights, seed 93 and the made night read what the night gives`);
  }
  const next = JSON.parse(JSON.stringify(pins)) as Pins;
  let moved = 0;
  const differs = (key: string, name: string, why: string, pinned: string, gives: string, more: string[]): boolean => {
    const taken = accept.has(key);
    lines.push(`${name}: DIFFERS (${why})${taken ? ", TAKEN by --accept" : ", NOT WRITTEN"}`);
    lines.push(`    pinned: ${pinned}`);
    lines.push(`    the night gives: ${gives}`);
    for (const m of more) lines.push(`    ${m}`);
    if (!taken) refused.push(key);
    return taken;
  };

  // The eleven orders that left for want of dollars, by their nights.
  for (const [i, night] of pins.nights.entries()) {
    const key = String(night.seed);
    const name = `seed ${night.seed} (${night.set}${inPlace(night.seed)})`;
    const tally = newTally();
    const got = playNight(night.seed, looksRound(night.set), WHOLE, undefined, PLATE_TICKS, tally, ME);
    const asked = ordersOf.get(night.seed);
    const row = inReach(got, asked ?? night.left.length);
    if (asked !== undefined && row.length !== asked) {
      // Asked for a count the night does not give: fewer leave, or more leave within the plate's reach of the Nth. Never written, --accept or not.
      lines.push(`${name}: NOT AS ASKED, NOT WRITTEN: --orders ${night.seed}=${asked}, and the row would read ${row.length} (${got.length} orders leave unserved in the whole night)`);
      lines.push(`    the night gives: ${row.map(shown).join(" | ") || "none"}`);
      refused.push(`${key} (--orders asked for ${asked} orders and the row would read ${row.length})`);
      continue;
    }
    const same = !placeOf.has(night.seed) && row.length === night.left.length && row.every((o, k) => o.item === night.left[k].item && o.pressed === night.left[k].pressed && o.dollars === night.left[k].dollars && o.price === night.left[k].price);
    const broken = row.map((o) => shortHolds(o, false) ?? earHolds(o)).find((w) => w !== null) ?? null;
    const asPins = (): NightOrder[] => row.map((o) => ({ item: o.item, pressed: o.pressed, left: o.left, dollars: o.dollars, price: o.price, g102: o.lastG102 ?? -1 }));
    if (same && broken === null) {
      const fresh = asPins();
      const changed = fresh.some((o, k) => o.left !== night.left[k].left || o.g102 !== night.left[k].g102);
      if (changed) moved += 1;
      lines.push(`${name}: ${changed ? "TICKS MOVED" : "as pinned"}: ${fresh.map((o, k) => `the ${o.item} pressed on ${o.pressed}: ${move("left", night.left[k].left, o.left)}, ${move("the last G1.02", night.left[k].g102, o.g102)}`).join("; ")}`);
      next.nights[i].left = fresh;
      continue;
    }
    const why = row.length === 0 ? "no order leaves unserved in the night: the case is lost in this seed" : broken !== null ? `an order of the row does not hold the case: ${broken}` : placeOf.has(night.seed) ? `another seed, played in the place of seed ${placeOf.get(night.seed)}` : "other orders";
    const taken = differs(key, name, why, night.left.map((o) => `${o.item} pressed ${o.pressed}, left ${o.left} with ${o.dollars} dollars against ${o.price}`).join(" | "), row.map(shown).join(" | ") || "none", night.left.filter((o) => !row.some((g) => g.item === o.item && g.pressed === o.pressed)).map((o) => became(o, got, tally)));
    if (taken && row.length > 0 && broken === null) next.nights[i].left = asPins();
    else if (taken) refused.push(`${key} (it holds no case to take)`);
  }

  // Seed 93: what the night gives.
  {
    const tally = newTally();
    const got = playNight(93, false, WHOLE, undefined, PLATE_TICKS, tally, ME);
    const was = pins.seed93;
    const darts = tally.served.filter((o) => o.item === "darts");
    const at = tally.served.filter((o) => o.pressed === 26131);
    // The row pins what the night gives (the head of tests/shop.nomoney.test.ts). An order that leaves it for want of
    // dollars, with its NO MONEY plate for 180 ticks, is part of that (as on the table's 051005be, Dec 6, 2026) and is
    // pinned with it; an order the guard takes off, or a night not over, is not: that case is lost.
    const unserved = got.map(({ item, pressed, left, dollars, price }) => ({ item, pressed, left, dollars, price, by: "short" as const }));
    const fresh: Pins["seed93"] = { served: tally.served.length, byTheGuard: tally.byTheGuard, lastTick: tally.lastTick, over: tally.over, darts, pressedOn26131: at, ...(unserved.length > 0 ? { unserved } : {}) };
    const kind = (s: Pins["seed93"]): string => JSON.stringify([s.served, s.byTheGuard, s.over, s.darts.map((o) => o.pressed), s.pressedOn26131.map((o) => o.item), (s.unserved ?? []).map((o) => [o.item, o.pressed, o.dollars, o.price])]);
    const broken = got.map((o) => (shortHolds(o, true) === null ? null : shortHolds(o, false))).find((w) => w !== null) ?? null;
    const holds = broken === null && tally.byTheGuard === 0 && tally.over;
    if (holds && kind(fresh) === kind(was)) {
      const changed = JSON.stringify(fresh) !== JSON.stringify(was);
      if (changed) moved += 1;
      lines.push(`seed 93: ${changed ? "TICKS MOVED" : "as pinned"}: ${move("over on", was.lastTick, fresh.lastTick)}; the darts served on ${was.darts.map((o) => o.served).join(", ")} -> ${darts.map((o) => o.served).join(", ")}; ${was.pressedOn26131.map((o, k) => move(`the ${o.item} pressed on 26131 served on`, o.served, at[k].served)).join("; ") || "the press on 26131 makes no order, as pinned"}`);
      next.seed93 = fresh;
    } else {
      const taken = differs("93", "seed 93", holds ? "the night's orders" : `the guard takes one off, the night is not over, or an order leaves unserved by another way than a want of dollars under its NO MONEY plate${broken !== null ? ` (${broken})` : ""}: the row's case is lost`, JSON.stringify(was), `${JSON.stringify(fresh)}; unserved: ${got.map(shown).join(" | ") || "none"}`, []);
      if (taken && holds) next.seed93 = fresh;
      else if (taken) refused.push("93 (it holds no case to take)");
    }
  }

  // The guard's nights.
  for (const [i, night] of pins.guard.entries()) {
    const key = String(night.seed);
    const name = `seed ${night.seed} (the guard${inPlace(night.seed)})`;
    const tally = newTally();
    const got = playNight(night.seed, false, WHOLE, undefined, PLATE_TICKS, tally, ME);
    const row = inReach(got, night.left.length);
    const settled = (o: Left): boolean => o.by === "short" && o.eventsBefore.length === 1 && o.eventsBefore[0] === "buy.short" && o.events.length === 0;
    const same = !placeOf.has(night.seed) && row.length === night.left.length && row.every((o, k) => o.item === night.left[k].item && o.pressed === night.left[k].pressed && o.by === night.left[k].by && o.dollars === night.left[k].dollars && o.price === night.left[k].price && settled(o) === (night.left[k].settled === "before"));
    const broken = row.map((o) => (o.by === "guard" ? guardHolds(o) : shortHolds(o, settled(o)))).find((w) => w !== null) ?? (row.filter((o) => o.by === "guard").length === 1 ? null : `${row.filter((o) => o.by === "guard").length} orders taken off by the guard in the row's reach, where the row has one`);
    const asPins = (): GuardOrder[] => row.map((o) => ({ item: o.item, pressed: o.pressed, left: o.left, dollars: o.dollars, price: o.price, by: o.by, ...(settled(o) ? { settled: "before" as const } : {}) }));
    if (same && broken === null) {
      const fresh = asPins();
      const changed = fresh.some((o, k) => o.left !== night.left[k].left);
      if (changed) moved += 1;
      lines.push(`${name}: ${changed ? "TICKS MOVED" : "as pinned"}: ${fresh.map((o, k) => `the ${o.item} pressed on ${o.pressed} (${o.by}): ${move("left", night.left[k].left, o.left)}`).join("; ")}`);
      next.guard[i].left = fresh;
      continue;
    }
    // To take a night that differs: the orders that left up to the first the guard took off.
    const firstGuard = got.findIndex((o) => o.by === "guard");
    const offered = firstGuard < 0 ? [] : inReach(got, firstGuard + 1);
    const offeredBroken = offered.length === 0 ? "the guard takes no order off in the night: the case is lost in this seed" : (offered.map((o) => (o.by === "guard" ? guardHolds(o) : shortHolds(o, settled(o)))).find((w) => w !== null) ?? (offered.filter((o) => o.by === "guard").length === 1 ? null : "more than one guard's order in the row's reach"));
    const taken = differs(key, name, broken ?? (placeOf.has(night.seed) ? `another seed, played in the place of seed ${placeOf.get(night.seed)}` : "other orders"), night.left.map((o) => `${o.item} pressed ${o.pressed}, left ${o.left} by ${o.by}`).join(" | "), (offered.length ? offered : row).map(shown).join(" | ") || "none", night.left.filter((o) => !offered.some((g) => g.item === o.item && g.pressed === o.pressed)).map((o) => became(o, got, tally)));
    if (taken && offeredBroken === null) next.guard[i].left = offered.map((o) => ({ item: o.item, pressed: o.pressed, left: o.left, dollars: o.dollars, price: o.price, by: o.by, ...(settled(o) ? { settled: "before" as const } : {}) }));
    else if (taken) refused.push(`${key} (${offeredBroken})`);
  }

  // Do not truncate the first refusal's observation at a time derived from the old pins.
  {
    const { got, tally, problem } = playMadeNight(WHOLE, ME);
    const name = `the made night of seed ${MADE_SEED}`;
    const o = got[0];
    const holds = problem === null && tally.over && o !== undefined && o.item === "lighter" && o.pressed === 181 && o.dollars === 0 && o.price === 10 && shortHolds(o, false) === null && o.shortsBefore === 0 && o.lastG102 === null && o.earLines.length === 1 && o.earLines[0].startsWith("G1.02@") && got.filter((g) => g.left <= o.left + MADE_EAR_TICKS).length === 1;
    if (holds) {
      const fresh = { lighterLeft: o.left, g102: Number(o.earLines[0].slice("G1.02@".length)) };
      const changed = fresh.lighterLeft !== pins.made.lighterLeft || fresh.g102 !== pins.made.g102;
      if (changed) moved += 1;
      lines.push(`${name}: ${changed ? "TICKS MOVED" : "as pinned"}: ${move("the lighter left", pins.made.lighterLeft, fresh.lighterLeft)}, ${move("G1.02 began", pins.made.g102, fresh.g102)}; five served; observed to ${tally.lastTick}`);
      next.made = fresh;
    } else {
      differs("made", name, problem ?? "the night did not end, the lighter did not leave as pinned, or G1.02 did not begin once", JSON.stringify(pins.made), got.map((g) => `${shown(g)}; buy.short before ${g.shortsBefore}; lines of G1.m02 in 1,200 ticks [${g.earLines.join(",")}]`).join(" | ") || "none", []);
      if (accept.has("made")) refused.push("made (it holds no case to take: the row is to be looked at by hand)");
    }
  }

  console.log(`\nTHE PINS OF tests/shop.nomoney.test.ts, each night played whole (${ME}):`);
  for (const l of lines) console.log(`  ${l}`);
  // The thinnest margin by ear, by name (B4365 (1)): the pinned order that leaves nearest the end of G1.02's lockout.
  // A later move of the lockout, or of that G1.02's tick, by that many ticks turns the seed's row by ear.
  const byEar = next.nights.flatMap((n) => n.left.map((o) => ({ seed: n.seed, item: o.item, pressed: o.pressed, left: o.left, g102: o.g102, inside: LOCKOUT_TICKS - (o.left - o.g102) }))).sort((a, b) => a.inside - b.inside);
  const thin = byEar[0];
  const thinnest = thin === undefined ? "no order is pinned" : `THE THINNEST MARGIN BY EAR: seed ${thin.seed}'s ${thin.item} pressed on ${thin.pressed} leave on ${thin.left}, ${thin.left - thin.g102} ticks after the last G1.02 began (${thin.g102}): ${thin.inside} ticks inside the lockout of ${LOCKOUT_TICKS}. If the lockout shortens by ${thin.inside} ticks or more, or that G1.02 begins ${thin.inside} ticks or more earlier, or the order leaves that much later, the order is outside the lockout, G1.02 is said again, and the seed's row by ear turns red: that is the case lost in this seed, not a fault of the plate. The next thinnest: ${byEar.slice(1, 3).map((o) => `seed ${o.seed}'s ${o.item} ${o.inside}`).join(", ") || "none"}. Made by the tool on every write (the lead's B4365 (1)).`;
  lines.push(thinnest);
  {
    const { what, thinnest: _was, ...rest } = next;
    void _was;
    for (const k of Object.keys(next) as (keyof Pins)[]) delete next[k];
    Object.assign(next, { what, thinnest, ...rest });
  }
  const fresh = `${JSON.stringify(next, null, 1)}\n`;
  const same = fresh === readFileSync(FILE, "utf8");
  if (refused.length > 0) {
    console.log(`\nNOTHING WRITTEN: ${refused.length} night(s) differ by more than ticks and are not taken: ${refused.join("; ")}. Look at each by hand; then name it with --accept.`);
    process.exitCode = 2;
    return;
  }
  if (same) console.log("\ntests/shop.nomoney.pins.json is as the nights give it.");
  else if (write) {
    writeFileSync(FILE, fresh);
    console.log(`\nWRITTEN: tests/shop.nomoney.pins.json (${moved} night(s) with moved ticks${accept.size ? `; taken by --accept: ${[...accept].join(", ")}` : ""}).`);
  } else console.log(`\nNOT WRITTEN (no --write): tests/shop.nomoney.pins.json is not as the nights give it (${moved} night(s) with moved ticks).`);
  if (check && !same) process.exitCode = 1;
};

void main();
