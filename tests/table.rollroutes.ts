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
//   anything else is UNCLASSIFIED (the dealer's stamp with an own mark on what is not his own roll; a man's stamp
//   of a roll kind with no mark; a stamp's man who is no seated man) and is a fault by itself. (The dealer's own
//   roll, B9617: see `routeOf`.)
//
// A SENDING THE TABLE WITHDREW IS NO BREAK THE DEALER CARRIED (the lead's B9243, Dec 16, 2026: "the six
// replaced-sending 6145 rows ... diagnose and fix the gameplay faults or stale tests ... Do not relax any test gate";
// B9257: "Yes to your strict 9, requiring all six conserved through the retry and red controls"). A roll broken in
// the player's hand that the dealer's hand misses is never sent alone (rollways.ts, handOffHeldRolls; B8982): the
// table takes the roll's stamp off (`handOffMissed`) and holds its change back, unseen, in the dealer's hand
// (`mvHold`, `mvBound`); when the roll lies it stamps all of them anew (`mvAgain`, `brokeAt`) and that sending is
// the dealer's break. MEASURED before (EVADE=150 HOLDROLL=1, the mouse's four buys, seed 1987 to 9,000): the six
// rows of the withdrawn sending 6145 were read as a dealer's break with no grip (the roll "no hand's steps", five
// change "in the grip 0 ticks"), beside the six whole rows of the sending anew 6600.
//   "heldback" the stamp's man is the dealer, no mark of an own break, and the TABLE's mark of a withdrawn sending
//             was read on the piece while that sending was its stamp (`held`). By that mark only: not by a seed, a
//             tick, or what the row lacks. A dealer's row with no such mark stays the dealer's, whatever it lacks.
// It is asked `heldBackLacks`: nothing of it was ever carried or sent; it stayed where the rule has it; and every
// piece of it has ONE later sending that is the dealer's, stamped anew for the same break, and whole by the
// dealer's own unchanged reading. A withdrawn sending with no such later sending is a fault (a holder who outwaits
// the limit: OPEN, not a pass).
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
  /** The table's mark of a sending it withdrew, read while that sending was the piece's stamp. */
  held?: Held;
  /** The table's mark of a sending stamped anew (`mvAgain`): the break it is of (`brokeAt`), and whether no hand held the piece on that tick. */
  again?: { broke: number; unheld: boolean };
};
/**
 * `broke`: the break's tick as the table wrote it (the roll's `handOff`, a stack's `mvHold`).
 * The roll: `missed` the tick of the miss (`handOffMissed`), `missedMm` how far it was from where the hand came for
 * it (`handOffMissedM`; none where he let it go himself or no hand came), `owner` whose roll it is; counted on
 * every tick of the row before the miss: `unheld` no hand of the player's held it, `onWay` it was on a way.
 * A stack of the change: `bound` the break's limit (`mvBound`), `from`/`to` the first and the last tick the mark was
 * read; counted on every tick it was read: `out` not in the dealer's hand, `seen` drawn.
 * PAST THE LIMIT (the lead's B9302, Dec 16, 2026: "Take B ... No change should travel on its own, nor does a holder
 * get to spend both"): a stack is held on past its limit only while the roll of its break is still the player's to
 * let go. Counted on every tick it was read held at or past `bound`: `past` those ticks; `pastHeld` its roll was in
 * a hand of the player's; `pastFall` its roll was let go and not lying yet; `pastFree` neither (its roll lay at rest
 * in no hand, was handed over, or is gone): the hold had no cause on that tick; `pastFreeAt` the last such tick.
 * ONE such tick is the rule's own: the tick the roll came to rest, read after the step; the table reads the roll
 * lying on its next tick and stamps all six anew on it. So one is passed only as the hold's LAST tick with the
 * later sending on the very next tick; any other, or a second, is a fault.
 * LET GO OUT OF THE DEALER'S REACH, BOUNDED (the lead's B9380 and B9504, Dec 16, 2026: "bounded proof with positive
 * and negative controls"; rollways.ts, B9355: the roll that comes to lie out of his reach is marked once,
 * `handOffBack`, and slides to its owner's roll place before it is stamped anew). Read off the roll of the break on
 * every tick the stack is held back: `outAt` the table's mark (`handOffBack`, its tick), `outLetGo` the tick the
 * table read it in no hand (`handOffLetGo`); of the `pastFree` ticks, `pastOut` those on which the roll had that
 * mark, and `pastBareAt` the last one on which it had not. With the mark: the roll may lie at rest in no hand on
 * marked ticks (it waits LET_GO.restTicks, and lies again at its place), and on ONE unmarked tick, the tick before
 * the mark (it came to rest after the table's step); the hold's last tick is followed by the later sending on the
 * very next tick; and from `outLetGo` to that sending is no more than OUT_OF_REACH_MOST_TICKS. Past that it is a
 * fault and is named (a roll that lies locked out of his reach, or with no reading of his reach registered, never
 * passes). With no mark every word above stands as it was.
 */
/** The hard cap, in ticks, from the roll let go out of the dealer's reach to all six stamped anew. MEASURED 62 (seed 1987, LAY_AT 400,200). */
export const OUT_OF_REACH_MOST_TICKS = 90;
export type Held = { broke: number; ticks: number; missed?: number; missedMm?: number; owner?: string | null; unheld?: number; onWay?: number; bound?: number; from?: number; to?: number; out?: number; seen?: number; past?: number; pastHeld?: number; pastFall?: number; pastFree?: number; pastFreeAt?: number; pastOut?: number; pastBareAt?: number; outAt?: number; outLetGo?: number; after?: HeldAfter };
/**
 * What a stack of the change did when the table's hold on it ended and no later sending took it (the lead's B8982:
 * "report explicitly what a holder sees if he outwaits it"; his mail of 3:43 PM, Dec 16: "test late releases after
 * 600 ticks"): the tick the hold ended, whether the table then wrote it with no hand at it, the ticks it was out of
 * the dealer's hand and not lying, how far it went, and the tick it lay.
 */
export type HeldAfter = { tick: number; alone: boolean; air: number; mm: number; rest?: number };
export type Route = "dealer" | "heldback" | "own" | "unclassified";

// THE DEALER'S OWN ROLL (the lead's B9601, B9616 and B9617, Dec 16, 2026: "the tests-only audit for the dealer's own
// roll ... Preserve own-break, touch, exclusion of others and change verification, no skipped tests"). The dealer is
// a seated man with money of his own; a roll of HIS that he breaks for a push of his is his own break and is asked
// all the own route asks, by the same numbers. It is on the own route ONLY where the table's mark is on it, no
// withdrawn sending is, the piece is his by its id (`roll.<dealer>.N`, `stack.<dealer>.N`) AND its owner as first
// read with the mark is the dealer himself (null is not taken). The dealer's stamp with an own mark on anything else
// (another man's roll, a roll with no owner read, a piece of another seat) stays UNCLASSIFIED, a fault by itself, as
// it was. A dealer's piece with NO mark is the dealer's route as it was, whoever owns it: nothing of that route is
// changed here.
export const routeOf = (r: RouteRow, dealer: string, men: readonly string[]): Route => {
  if (!men.includes(r.man)) return "unclassified";
  if (r.man === dealer) {
    if (!r.own) return r.held ? "heldback" : "dealer";
    return !r.held && r.own.owner === dealer && r.id.split(".")[1] === dealer ? "own" : "unclassified";
  }
  return r.own && !r.held ? "own" : "unclassified";
};

/** OWNER, of an own break with the table's mark (tests/table.awardride.test.ts, the stationary exchange, B9160): the
 *  stamp's man is the roll's owner and the roll is his by its id. For a man who is not the dealer the two lines are
 *  what they were (an owner not read, null, is not named). For the DEALER the owner must be read and be he himself
 *  (B9617): his stamp with a mark on a roll that is not his own is a fault. */
export const ownOwnerFaults = (man: string, dealer: string, rollId: string, owner: string | null): string[] => {
  const out: string[] = [];
  if (owner !== null && owner !== man) out.push(`OWNER the stamp's man ${man}, the roll's owner ${String(owner)}`);
  if (man === dealer && owner !== man) out.push(`OWNER the stamp's man is the dealer and the roll's owner is ${String(owner)}: the dealer's own break is of his own roll alone`);
  if (!rollId.startsWith(`roll.${man}.`)) out.push(`OWNER ${rollId} is not a roll of ${man}'s`);
  return out;
};

/** A stamped piece of an own break with what its touch was read as (the row of tests/table.awardride.test.ts). */
export type OwnPiece = RouteRow & { boneMm: number; rideBoneMm: number };
/**
 * THE MONEY AND THE TOUCH OF EVERY STACK OF AN OWN BREAK (the lead's B9616: "For roll change, the total of its five
 * components at rest must equal five: only unspent change belongs in that man's pile; the ones paid are owner null
 * in the pot, including all five in this call of six. Prove that along with the existing loose one, without
 * weakening change or touch checks elsewhere"; B9617: "Only unspent residual change goes back to its owner/spot
 * pile. Paid stacks rest owner null/spot pot; in the call of six that's all five opened plus the separate loose one.
 * Check every one").
 * `mates`: every other stamped piece that carries the mark of the roll's break (same man, same tick). Of them the
 * stacks OUT OF THE ROLL are the "change_out" ones (unspent: not of his push) and the ones his push took out of his
 * hand (`fromHand`: paid); the rest LAY in his piles and are of his push (paid).
 *   COUNT  the stacks out of the roll, paid and unspent together, are as many as the roll is worth;
 *   REST   each unspent one rests the man's, in his piles; each paid one, out of the roll or lying before, rests
 *          no one's (owner null), in the pot; one not read to its rest is named and is no pass;
 *   TOUCH  each of them, out of the roll or lying before, has his hand's steps, and a bone of his hand within the
 *          bar at its touch and on every tick of its ride (the bar and the two readings are those asked of every
 *          stack Vince and Donnie carry; the dealer's own are asked here because that question leaves him out).
 * `ownLacks` above still asks each "change_out" row what it asked; nothing here stands in for it.
 */
export const ownMoneyLacks = (roll: RouteRow, mates: readonly OwnPiece[], worth: number, boneMostMm: number): string[] => {
  const out: string[] = [];
  const outOf = mates.filter((x) => x.kind === "change_out" || x.own?.fromHand === true);
  const lay = mates.filter((x) => !outOf.includes(x));
  const change = outOf.filter((x) => x.kind === "change_out");
  const paid = outOf.filter((x) => x.kind !== "change_out");
  if (outOf.length !== worth) out.push(`COUNT ${outOf.length} stacks out of the roll (paid ${paid.length}, unspent ${change.length}) for a roll worth ${worth}`);
  for (const x of change) {
    if (x.restOwner === undefined) out.push(`REST ${x.id} (unspent change) is not read to its rest`);
    else if (x.restOwner !== roll.man || x.restSpot !== "pile") out.push(`REST ${x.id} (unspent change) rests owner ${x.restOwner}, spot ${String(x.restSpot)}: unspent change is ${roll.man}'s, in his piles`);
  }
  for (const x of [...paid, ...lay]) {
    const what = lay.includes(x) ? "paid, it lay" : "paid, out of the roll";
    if (x.restOwner === undefined) out.push(`REST ${x.id} (${what}) is not read to its rest`);
    else if (x.restOwner !== "null" || x.restSpot !== "pot") out.push(`REST ${x.id} (${what}) rests owner ${x.restOwner}, spot ${String(x.restSpot)}: a paid stack is no one's, in the pot`);
  }
  for (const x of [...outOf, ...lay]) {
    if (x.steps !== "hand") out.push(`TOUCH ${x.id} has no hand's steps (${x.steps})`);
    else if (!(x.boneMm <= boneMostMm) || !(x.rideBoneMm <= boneMostMm)) out.push(`TOUCH ${x.id} no bone of ${roll.man}'s within ${boneMostMm} mm: at its touch ${x.boneMm.toFixed(1)} mm, on its ride most ${x.rideBoneMm.toFixed(1)} mm`);
  }
  return out;
};

/** Every row once, in exactly one list; `missing` and `twice` say what the split lost or doubled (by `id@sent`). */
export const routesOf = <R extends RouteRow>(rows: readonly R[], dealer: string, men: readonly string[]) => {
  const out = { dealer: [] as R[], heldback: [] as R[], own: [] as R[], unclassified: [] as R[], missing: [] as string[], twice: [] as string[] };
  for (const r of rows) out[routeOf(r, dealer, men)].push(r);
  const key = (r: RouteRow) => `${r.id}@${r.sent}`;
  const after = [...out.dealer, ...out.heldback, ...out.own, ...out.unclassified].map(key);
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

/**
 * What a piece of a sending the table withdrew lacks. `rows`: every piece of a roll kind of the run. `stacksOfARoll`:
 * what a roll is worth in stacks. `boundTicks`: the break's limit in ticks (ROLL_WAIT_MOST_SECONDS). `lacksOf`: the
 * DEALER's own reading of a row (tests/table.awardride.test.ts, `rollLacks`), asked here of the later sending.
 */
export const heldBackLacks = <R extends RouteRow>(r: R, rows: readonly R[], dealer: string, men: readonly string[], stacksOfARoll: number, boundTicks: number, lacksOf: (row: R) => string[]): string[] => {
  const out: string[] = [];
  const h = r.held;
  if (!h) return ["no mark of a withdrawn sending"];
  // 1. Nothing of it was carried or sent.
  const carried = (r.grip ?? []).filter((x) => x.part === "rides" || x.part === "goes");
  if (carried.length > 0) out.push(`drawn in a hand's grip or going on ${carried.length} ticks of a sending the table withdrew`);
  if (r.kind === "roll_in") {
    // 2. The roll stayed in the player's hand until the miss.
    if (typeof h.missed !== "number") out.push("no tick of a miss written on the roll");
    if ((h.unheld ?? 0) > 0) out.push(`in no hand of the player's on ${h.unheld} of ${h.ticks} ticks before the miss`);
    if ((h.onWay ?? 0) > 0) out.push(`on a way on ${h.onWay} of ${h.ticks} ticks before the miss`);
  } else {
    // 2. A stack of the change stayed in the dealer's hand, not drawn, and no longer than the break's limit.
    if ((h.out ?? 0) > 0) out.push(`out of the dealer's hand on ${h.out} of ${h.ticks} ticks it was held back`);
    if ((h.seen ?? 0) > 0) out.push(`drawn on ${h.seen} of ${h.ticks} ticks it was held back`);
    if (typeof h.bound !== "number" || h.bound - h.broke !== boundTicks) out.push(`its limit ${String(h.bound)} is not ${boundTicks} ticks from the break ${h.broke}`);
    // Held at or past its limit: a fault, unless its roll was read on every such tick and was still in the player's
    // hand, or let go and not lying yet, on each of them (B9302). With no such reading it is the fault it was.
    else if (typeof h.to === "number" && h.to >= h.bound) {
      if (typeof h.past !== "number" || typeof h.pastFree !== "number") out.push(`held back to tick ${h.to}, at or past its limit ${h.bound}`);
      else if (h.past !== h.to - h.bound + 1 || (h.pastHeld ?? 0) + (h.pastFall ?? 0) + h.pastFree !== h.past) out.push(`held back to tick ${h.to}, at or past its limit ${h.bound}: its roll was read on ${(h.pastHeld ?? 0) + (h.pastFall ?? 0) + h.pastFree} of those ${h.to - h.bound + 1} ticks (counted ${h.past})`);
      else if (h.pastFree === 1 && h.pastFreeAt === h.to && rows.some((x) => x.id === r.id && x.sent === h.to! + 1 && x.again?.broke === h.broke)) { /* the tick the roll came to rest: stamped anew on the next */ }
      else if (h.pastFree > 0 && typeof h.outAt === "number") {
        // OUT OF THE DEALER'S REACH (B9380): free ticks with the table's mark on the roll, and the one before the mark.
        const bare = h.pastFree - (h.pastOut ?? 0);
        if (bare > 1 || (bare === 1 && h.pastBareAt !== h.outAt - 1)) out.push(`held back to tick ${h.to}, past its limit ${h.bound}, on ${bare} of ${h.past} ticks with its roll in no hand of the player's, not falling and with no mark of lying out of the dealer's reach (the mark ${h.outAt}, the last such tick ${String(h.pastBareAt)})`);
        if (h.pastFreeAt !== h.to || !rows.some((x) => x.id === r.id && x.sent === h.to! + 1 && x.again?.broke === h.broke)) out.push(`held back to tick ${h.to}, past its limit ${h.bound}: its roll lay out of the dealer's reach (the mark ${h.outAt}) and no sending is stamped anew on the tick after the roll last lay in no hand (${String(h.pastFreeAt)})`);
      }
      else if (h.pastFree > 0) out.push(`held back to tick ${h.to}, past its limit ${h.bound}, on ${h.pastFree} of ${h.past} ticks with its roll in no hand of the player's and not falling`);
    }
    // THE HARD CAP (B9380), before the limit or past it: from the roll let go to the last tick it was held back.
    if (typeof h.outAt === "number" && typeof h.to === "number") {
      if (typeof h.outLetGo !== "number") out.push(`its roll is marked out of the dealer's reach (${h.outAt}) with no tick of its let go written`);
      else if (h.to + 1 - h.outLetGo > OUT_OF_REACH_MOST_TICKS) out.push(`its roll was let go out of the dealer's reach on tick ${h.outLetGo} (the mark ${h.outAt}) and the change was still held back ${h.to + 1 - h.outLetGo} ticks after: over the hard cap ${OUT_OF_REACH_MOST_TICKS}`);
    }
    // THE HOLD ENDED WITH NO LATER SENDING (the holder outwaited it): what the stack did then is named. Never a pass.
    if (h.after) out.push(`its hold ended on tick ${h.after.tick} (+${h.after.tick - h.broke} from the break) with the roll not handed over: ${h.after.alone ? "written with NO hand at it" : "written with a hand's action"}, out of the dealer's hand and not lying on ${h.after.air} ticks, ${h.after.mm.toFixed(0)} mm, ${h.after.rest === undefined ? "not read to its rest" : `lying +${h.after.rest - h.broke}`}`);
  }
  // 3. The whole sending was withdrawn together: the roll, and all of its change or (where some of it was out
  //    already, rollways.ts `missed`) none of it.
  const group = rows.filter((x) => routeOf(x, dealer, men) === "heldback" && x.held!.broke === h.broke);
  const rolls = group.filter((x) => x.kind === "roll_in");
  const stacks = group.filter((x) => x.kind !== "roll_in");
  if (rolls.length !== 1 || (stacks.length !== stacksOfARoll && stacks.length !== 0)) out.push(`the sending withdrawn for the break ${h.broke} is ${rolls.length} roll and ${stacks.length} stacks: not 1 and ${stacksOfARoll} (or 1 and 0)`);
  if (new Set(group.map((x) => x.id)).size !== group.length) out.push(`a piece withdrawn twice for the break ${h.broke}`);
  // 4. ONE later sending of this piece, the dealer's, stamped anew for this break, whole.
  const next = rows.filter((x) => x.id === r.id && x.sent > r.sent).sort((a, b) => a.sent - b.sent)[0];
  if (!next) return [...out, "no later sending of it (it is still withdrawn at the end of the read: OPEN, not a pass)"];
  if (routeOf(next, dealer, men) !== "dealer") out.push(`its later sending ${next.sent} is not the dealer's (${routeOf(next, dealer, men)})`);
  if (!next.again || next.again.broke !== h.broke) out.push(`its later sending ${next.sent} is not stamped anew for the break ${h.broke} (${next.again ? `for ${next.again.broke}` : "no mark"})`);
  if (r.kind === "roll_in" && next.again && !next.again.unheld) out.push(`stamped anew on ${next.sent} while a hand still held it`);
  const last = r.kind === "roll_in" ? h.missed : h.to;
  if (typeof last === "number" && next.sent <= last) out.push(`its later sending ${next.sent} is not after the withdrawn one ended (${last})`);
  const whole = lacksOf(next);
  if (whole.length > 0) out.push(`its later sending ${next.sent} is not whole: ${whole.join("; ")}`);
  // 5. All of them conserved through it: the pieces stamped anew for this break are these pieces, on one tick,
  //    and the change comes to rest the roll's owner's, in his piles.
  const anew = rows.filter((x) => x.again && x.again.broke === h.broke && routeOf(x, dealer, men) === "dealer");
  const was = group.map((x) => x.id).sort().join(",");
  const now = anew.map((x) => x.id).sort().join(",");
  if (was !== now) out.push(`withdrawn for the break ${h.broke}: ${was || "-"}; stamped anew for it: ${now || "-"}`);
  if (new Set(anew.map((x) => x.sent)).size > 1) out.push(`stamped anew on ${[...new Set(anew.map((x) => x.sent))].join(", ")}: not on one tick`);
  const owner = rolls[0]?.held?.owner;
  if (r.kind !== "roll_in" && next.restOwner !== undefined && (typeof owner !== "string" || next.restOwner !== owner || next.restSpot !== "pile")) out.push(`its later sending rests owner ${next.restOwner}, spot ${String(next.restSpot)}: the change of ${String(owner)}'s roll is his, in his piles`);
  if (r.kind !== "roll_in" && next.restOwner === undefined) out.push("its later sending is not read to its rest");
  return out;
};
