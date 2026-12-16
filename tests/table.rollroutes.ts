// WHO BREAKS A ROLL: THE DEALER SERVING SOMEONE ELSE, OR A MAN BREAKING HIS OWN (the lead's B9212, Dec 16, 2026:
// "please distinguish real own breaks from Sal serving someone else. Split by the actual registered giver, not
// owner/test seed or failure. Accept ONLY if whole coverage: exact before/after list every registered roll, no
// missing/duplicate/unclassified, dealer route requires current dealer assertions on every non-own case, assert every
// own route at least as strictly on the right performer's motion, touch, grip and money. Include a red negative
// control on missing giver and do not hide the two unregistered events").
//
// A helper of tests/table.awardride.test.ts (real nights) and tests/table.rollroutes.test.ts (CONSTRUCTED rows, the
// controls). Nothing here is the game's or the table's: it reads rows a test made.
//
// THE SPLIT is by the man whose registered giver the table asked for the piece's steps: the stamp's man (`mvSeat`,
// the row's `man`). It is not by the roll's owner, not by a seed or a tick, and not by what fails:
//   "dealer"  the stamp's man is the dealer and the piece carries NO mark of an own break;
//   "own"     the stamp's man is a seated man who is not the dealer and the piece carries the table's mark of an own
//             break (`mvOwn`);
//   anything else is UNCLASSIFIED (the dealer's stamp with an own mark; a man's stamp of a roll kind with no mark;
//   a stamp's man who is no seated man) and is a fault by itself.
export type RouteRow = {
  id: string; man: string; kind: string; sent: number; letGo: number;
  steps: "none" | "alone" | "hand";
  /** A giver was registered for the stamp's man on the tick the stamp was first read. */
  giver?: boolean;
  grip?: { tick: number; part: string; boneMm: number; at: readonly number[] }[];
  appr?: { movedMm: number }[];
  cut?: number;
  own?: { tick: number; owner: string | null; fromHand: boolean; lay: readonly number[] };
  restOwner?: string; restSpot?: string;
};
export type Route = "dealer" | "own" | "unclassified";

export const routeOf = (r: RouteRow, dealer: string, men: readonly string[]): Route => {
  if (!men.includes(r.man)) return "unclassified";
  if (r.man === dealer) return r.own ? "unclassified" : "dealer";
  return r.own ? "own" : "unclassified";
};

/** Every row once, in exactly one list; `missing` and `twice` say what the split lost or doubled (by `id@sent`). */
export const routesOf = <R extends RouteRow>(rows: readonly R[], dealer: string, men: readonly string[]) => {
  const out = { dealer: [] as R[], own: [] as R[], unclassified: [] as R[], missing: [] as string[], twice: [] as string[] };
  for (const r of rows) out[routeOf(r, dealer, men)].push(r);
  const key = (r: RouteRow) => `${r.id}@${r.sent}`;
  const after = [...out.dealer, ...out.own, ...out.unclassified].map(key);
  const before = rows.map(key);
  out.missing = before.filter((k) => !after.includes(k));
  out.twice = [...new Set([...after.filter((k, i) => after.indexOf(k) !== i), ...before.filter((k, i) => before.indexOf(k) !== i)])];
  return out;
};

const far3 = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

/** What a piece of a man's OWN break lacks of a real grip and release by THAT man's hand. Each line of the dealer's
 *  reading (tests/table.awardride.test.ts, `lacks` and `rollLacks`) is asked here too, with the same numbers, but
 *  for one: the dealer's roll must be CARRIED in the grip (over 3 mm); a man's own roll is exchanged where it lies,
 *  and must be drawn exactly where it lay on every tick of the grip (B9120, B9139, B9160). The stacks of its change
 *  must be carried, as the dealer's. Asked besides: a registered giver; the money (whose it is, where it rests). */
export const ownLacks = (r: RouteRow, boneMostMm: number): string[] => {
  const out: string[] = [];
  if (r.giver !== true) out.push(`no giver registered for ${r.man}`);
  if (r.steps !== "hand") return [...out, "no hand's steps"];
  const held = (r.grip ?? []).filter((x) => x.part === "rides");
  if (held.length < 2) out.push(`in the grip ${held.length} tick${held.length === 1 ? "" : "s"}`);
  const far = held.filter((x) => x.boneMm > boneMostMm + 0.05);
  if (far.length > 0) out.push(`no bone of ${r.man}'s within ${boneMostMm} mm on ${far.length} of ${held.length} ticks of the grip (most ${Math.max(...far.map((x) => x.boneMm)).toFixed(1)} mm)`);
  if (!r.own) return [...out, "no mark of an own break"];
  if (r.kind === "roll_in") {
    const off = held.map((x) => far3(x.at, r.own!.lay)).filter((m) => m > 1e-6);
    if (off.length > 0) out.push(`drawn off where it lay on ${off.length} of ${held.length} ticks of the grip (most ${(Math.max(...off) * 1000).toFixed(1)} mm): an own break is exchanged in place`);
    const free = (r.grip ?? []).filter((x) => x.part === "goes");
    if (free.length > 0) out.push(`drawn going on ${free.length} ticks after the let go`);
    if (r.own.owner !== r.man) out.push(`the roll's owner ${String(r.own.owner)}, the stamp's man ${r.man}`);
    if (r.restSpot !== undefined && r.restSpot !== "gone") out.push(`the spent roll rests spot ${r.restSpot}`);
  } else {
    if (held.length >= 2 && far3(held[0]!.at, held.at(-1)!.at) <= 0.003) out.push("not carried in the grip");
    if (!r.own.fromHand) out.push("a stack of the change not out of his hand");
    if (r.restOwner !== undefined && (r.restOwner !== r.man || r.restSpot !== "pile")) out.push(`rests owner ${r.restOwner}, spot ${String(r.restSpot)}: the change of his own roll is his, in his piles`);
  }
  const early = Math.max(0, ...(r.appr ?? []).map((x) => x.movedMm));
  if (early > 3) out.push(`drawn ${early.toFixed(1)} mm off its place before the touch`);
  if (r.cut !== undefined && r.cut < r.letGo) out.push(`his action cut +${r.cut - r.sent} before the let go +${r.letGo - r.sent}`);
  return out;
};
