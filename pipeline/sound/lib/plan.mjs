// The order of buying, the projection and the guard (kit/12-SOUND.md, sections 4 and 5; kit/addenda/002).
// Pure functions: the config, the counted lists and the ledger in; what may be bought next and what it all
// costs out. A row of elevenlabs.order is named by its words, never by a number.
import { num, runningTotal, measuredPrice } from "./ledger.mjs";
import { wordlessFiller } from "./scene.mjs";
import { waitsOnNoCostRoads } from "./shape.mjs";
import { madeAs, proofLine, LINE_PROOF, LINE_PRICE_STOP, LINE_NOTE } from "./lines.mjs";
import { THIRD_BUY_ROWS, THIRD_BUY_CAP, THIRD_BUY_READY, callSecondsAt } from "./pieces.mjs";

/**
 * The manager's call M7 (Dec 1, 2026, 11:47 PM MT; kit/addenda/002): no shop sound is bought before
 * Dec 2, 2026, 10:00 AM MT, and only while the projection with the shop's sounds in it stays at or under the cap.
 * "The cap is a ceiling, not a target: what the price saves stays unspent. Extra takes and the rest of the
 * script stay below the stop."
 */
export const SHOP_NOT_BEFORE = { utc: "2026-12-02T17:00:00Z", words: "Dec 2, 2026, 10:00 AM MT" };

/**
 * Decision B17 (the lead, Dec 2, 2026, 1:09 AM MT): "stop the unattended buyer for every row that keeps more than
 * one piece (the rows the "separate pieces" check reads). No first take and no remake of such a row until the
 * cause is settled. Rows that keep one piece, and everything else in the order, go on."
 * A held take is not bought, not remade and not counted as failed; it waits on the lead. To lift the hold, the
 * lead says so and this list is emptied.
 */
export const B17 = { decision: "B17", words: "a row that keeps more than one piece is not bought and not remade until the cause of the failed \"separate pieces\" checks is settled (Decision B17, Dec 2, 2026, 1:09 AM MT)", holds: (sound) => sound.kind === "perf" && sound.keep > 1 };
/**
 * The holds in force. Decision B19 (the lead, Dec 2, 2026, 1:19 AM MT; kit/addenda/007, sections 3.3 to 3.6):
 * "Hold B17 until C, D, E and this are in the code with tests; then the hold is off by road (b)." They are, so
 * B17 is off: a `perf` row not yet bought is bought one event a call (pipeline/sound/lib/pieces.mjs).
 */
export const HOLDS = [];
/**
 * The manager's call M16 (Dec 2, 2026, 1:40 AM MT; the lead's Decisions B20 and B22): no remake is bought for a
 * take that failed only a shape check until the take already bought was tried again at no cost. The take is held
 * and the order moves on. The hold ends when the take's ledger note says the checks passed (a cut at no cost
 * passed) or says "no cut of the take passes" (then the one remake is due).
 */
export const M16 = { decision: "M16", words: "the take failed only a shape check: no remake is bought until the take already bought was tried again at no cost (the manager's call M16, Dec 2, 2026, 1:40 AM MT)" };
/**
 * A voice scene that failed a machine check is held: the buyer looks at it, and a fault of the cut is mended by
 * a second cut at no cost (kit/addenda/004). A scene is named here, with the reason, only when the lead has said
 * its fault is the scene's: then its one remake is due.
 */
export const VOICE_HOLD = { decision: "004", words: "a voice scene that failed a machine check is not remade unattended: a fault of the cut is mended by a second cut at no cost (kit/addenda/004), and only a fault of the scene, named by the lead, buys its one remake" };
export const VOICE_REMAKE_OK = {};
export const holdOf = (sound, holds = HOLDS) => holds.find((h) => h.holds(sound)) ?? null;

/** What a row of the order holds, told from its words. Anything not known here is never bought. */
export const rowKey = (words) => {
  if (/^stop\b/i.test(words)) return "stop";
  if (/price test/i.test(words)) return "priceTest";
  if (/early talk pieces/i.test(words)) return "early";
  if (/group shop/i.test(words) && !/but shop/i.test(words)) return "shop";
  if (/order 1\b/i.test(words)) return "order1";
  if (/order 2\b/i.test(words)) return "order2";
  if (/order 3\b/i.test(words)) return "order3";
  if (/rest of the review talking/i.test(words)) return "review";
  return "unknown";
};

// What the buying command itself writes when it closes a call that gave no kept take. A reason given by the buyer never holds these (a colon follows each).
export const BAD = /failed call:|cut off:|thrown away:/i;
const lastIndex = (text, re) => {
  let at = -1;
  for (const m of text.matchAll(new RegExp(re, "gi"))) at = m.index;
  return at;
};
/** What the note of a closed ledger row says of the machine checks: the last word on it wins; no word is a pass (the rows before this guard). */
export const checksSay = (note) => (lastIndex(note, "check not passed") > lastIndex(note, "checks passed") ? "not passed" : "passed");

/**
 * The state of one thing to buy (one take of a sound row, or one scene), from the ledger alone:
 * waiting, retry due (one failed call), remake due (a take that failed a check), bought, failed.
 */
export const unitState = (ledger, id, kind, take, paidRetries = 1, label = "take") => {
  // The one third take of a row the lead names (the lead's mails B953 (2) and B979 (3), Dec 5, 2026; the guard is
  // rest9Guard's): its ledger row begins "third take of the row". It belongs to take 1 and is read after the remake.
  // Since the lead's ruling B2638 (Dec 7, 2026) a unit of the lines without a voice may come to a fourth and a
  // fifth take ("fourth take of the row", "fifth take of the row"): they are read as the third is.
  // The lead's rulings B3885 (3) and B4173 (2): a row may come to a sixth, a seventh and an eighth take, read so too.
  const isThird = (r) => /^(third|fourth|fifth|sixth|seventh|eighth) take of the row\b/.test(r.note);
  const mine = ledger.filter((r) => r.row_id === id && r.kind === kind && (new RegExp(`\\b${label} ${take} of\\b`).test(r.note) || (label === "take" && Number(take) === 1 && isThird(r))));
  const spent = mine.reduce((t, r) => t + (num(r.credits_charged) ?? 0), 0);
  const good = mine.filter((r) => num(r.credits_charged) > 0 && !BAD.test(r.note));
  const badCalls = mine.filter((r) => num(r.credits_charged) !== null && BAD.test(r.note));
  const isRemake = (r) => /^remake of (take|piece)/.test(r.note);
  const first = good.filter((r) => !isRemake(r) && !isThird(r)).pop();
  const later = good.filter(isThird);
  const third = later.find((r) => checksSay(r.note) === "passed") ?? later[later.length - 1];
  const remade = good.filter(isRemake).pop();
  const badFirst = badCalls.filter((r) => !isRemake(r)).length;
  const badRemake = badCalls.filter(isRemake).length;
  let state;
  let why = "";
  if (remade) {
    // Decision B30: a first take that passes when it is checked again is kept, whatever its remake says.
    state = checksSay(remade.note) === "passed" || (first && checksSay(first.note) === "passed") || (third && checksSay(third.note) === "passed") ? "bought" : "failed";
    if (state === "failed") why = later.length > 1 ? `the take, its one remake and its ${later.length} later takes all failed a check` : third ? "the take, its one remake and its one third take all failed a check" : "the take and its one remake both failed a check";
  } else if (first) {
    if (checksSay(first.note) === "passed") state = "bought";
    else if (badRemake > paidRetries) {
      state = "failed";
      why = "the take failed a machine check and the remake's call failed twice";
    } else state = "remake due";
  } else if (badFirst > paidRetries) {
    state = "failed";
    why = "the call failed and its one retry failed";
  } else state = badFirst ? "retry due" : "waiting";
  return { state, why, spent, calls: mine.length, retryOfRemake: state === "remake due" && badRemake > 0 };
};

/** The cost of one call at the measured price: each call rounded up. */
export const callCost = (amount, price) => Math.ceil(amount * price - 1e-9);

/** The characters a scene sends: the script's count plus the filler after each cue or wordless row. */
export const pieceCharacters = (piece, lines) => {
  const wordless = piece.ids.filter((id) => (lines.find((l) => l.id === id) ?? {}).kind !== "line").length;
  return { characters: piece.characters + wordless * wordlessFiller.length, wordless };
};

/**
 * The whole plan: every row of the order with its units, their states, what is spent and what is left.
 * `data`: { config, sounds, pieces, lines, ledger, holds }. `holds` is HOLDS unless a test gives its own.
 * `oneEventACall` is true in the build; the tests of the order as the kit counted it (whole takes) pass false.
 */
export const makePlan = ({ config, sounds, pieces, lines, ledger, holds = HOLDS, oneEventACall = true, thirdReady = THIRD_BUY_READY, moments = null, lineProof = LINE_PROOF }) => {
  const E = config.elevenlabs;
  const prices = {
    sound: measuredPrice(ledger, "sound") ?? E.statedPrices.soundCreditsPerSecond,
    voice: measuredPrice(ledger, "voice") ?? E.statedPrices.voiceCreditsPerCharacter,
    soundMeasured: measuredPrice(ledger, "sound") !== null,
    voiceMeasured: measuredPrice(ledger, "voice") !== null,
  };
  const early = config.faces.earlyPieces;
  // The credits of every one-event call of the six rows of kit/addenda/007, section 3.4 (their third buys).
  const isPieceCall = (r) => r.kind === "sound" && /\bpiece \d+ of\b/.test(r.note);
  const thirdSpent = ledger.filter((r) => THIRD_BUY_ROWS.includes(r.row_id) && isPieceCall(r)).reduce((t, r) => t + (num(r.credits_charged) ?? 0), 0);
  /** The note of a take's own ledger row (not its remake's): the last one that was answered. */
  const firstNote = (id, kind, take, label = "take") => {
    const mine = ledger.filter((r) => r.row_id === id && r.kind === kind && new RegExp(`\\b${label} ${take} of\\b`).test(r.note) && num(r.credits_charged) > 0 && !BAD.test(r.note) && !/^remake of (take|piece)/.test(r.note));
    return mine.length ? mine[mine.length - 1].note : "";
  };
  const wholeUnit = (s, i) => {
    const st = unitState(ledger, s.id, "sound", i + 1, E.paidRetries);
    // A hold stops what is still to buy: a take that is bought or failed stays what it is.
    let hold = st.state === "bought" || st.state === "failed" ? null : holdOf(s, holds);
    // M16: a first take that failed only a shape check buys no remake until it was tried again at no cost.
    if (!hold && st.state === "remake due" && waitsOnNoCostRoads(firstNote(s.id, "sound", i + 1))) hold = M16;
    return { kind: "sound", id: s.id, take: i + 1, takes: s.takes, amount: s.seconds, cost: callCost(s.seconds, prices.sound), ...st, ...(hold ? { was: st.state, state: "held", why: hold.words, decision: hold.decision } : {}) };
  };
  /**
   * The road of a `perf` row (kit/addenda/007): "whole" where a whole take of it is in the ledger (it stays what
   * it is: bought, or failed twice and brought to the manager); "third" for the six rows of section 3.4, bought
   * once more one event a call; "pieces" for every row not yet bought (Decision B19).
   */
  const roadOf = (s) => {
    if (!oneEventACall || s.kind !== "perf" || !(s.keep > 1)) return "whole";
    const whole = ledger.some((r) => r.row_id === s.id && r.kind === "sound" && /\btake \d+ of\b/.test(r.note));
    if (!whole) return "pieces";
    const st = unitState(ledger, s.id, "sound", 1, E.paidRetries);
    return st.state === "failed" && THIRD_BUY_ROWS.includes(s.id) ? "third" : "whole";
  };
  const pieceUnits = (s, road) => {
    const seconds = callSecondsAt(s, prices.sound);
    const cost = callCost(seconds, prices.sound);
    const rowPlanned = callCost(s.seconds, prices.sound);
    const rowSpent = ledger.filter((r) => r.row_id === s.id && isPieceCall(r)).reduce((t, r) => t + (num(r.credits_charged) ?? 0), 0);
    return Array.from({ length: s.keep }, (_, i) => {
      const st = unitState(ledger, s.id, "sound", i + 1, E.paidRetries, "piece");
      const u = { kind: "sound", id: s.id, take: i + 1, takes: s.keep, piece: true, road, amount: seconds, cost, ...st };
      const due = st.state === "waiting" || st.state === "retry due" || st.state === "remake due";
      const hold = due ? holdOf(s, holds) : null;
      if (hold) return { ...u, was: st.state, state: "held", why: hold.words, decision: hold.decision };
      if (road === "third" && due) {
        // kit/addenda/007, section 3.4: only after road (a) was tried and the cause is in the row's record; at no
        // more than the row's planned price; all third buys together at or under 500 credits.
        if (!thirdReady[s.id]) return { ...u, was: st.state, state: "held", why: "its third buy waits until a second cut at no cost was tried and the cause is in the row's record (kit/addenda/007, section 3.4)", decision: "M14" };
        if (rowSpent + cost > rowPlanned) return { ...u, state: "failed", why: `its third buy has cost ${rowSpent} and one more call (${cost}) would pass the row's planned price of ${rowPlanned}: it comes back to the manager and nothing more is bought for it (kit/addenda/007, section 3.4)` };
        if (thirdSpent + cost > THIRD_BUY_CAP) return { ...u, state: "failed", why: `the third buys have cost ${thirdSpent} together and one more call (${cost}) would pass ${THIRD_BUY_CAP} credits: it comes back to the manager and nothing more is bought for it (kit/addenda/007, section 3.4)` };
      }
      return u;
    });
  };
  const soundUnits = (list) =>
    list.flatMap((s) => {
      const road = roadOf(s);
      if (road === "whole") return Array.from({ length: s.takes }, (_, i) => wholeUnit(s, i));
      if (road === "pieces") return pieceUnits(s, road);
      // The whole take and its remake both failed: they stay in the ledger, and the row is bought once more by pieces.
      return [...Array.from({ length: s.takes }, (_, i) => ({ ...wholeUnit(s, i), state: "replaced", why: "the whole take and its one remake failed; the row is bought once more, one event a call (kit/addenda/007, section 3.4)" })), ...pieceUnits(s, road)];
    });
  // A piece that is not a conversation is voiced one line at a time (kit/addenda/004, section 5): one unit a row.
  // The scene bought for such a piece before the rule stays in the ledger as a take not kept.
  const lineUnits = (p) => {
    const alone = ledger.filter((r) => r.kind === "voice" && r.note.includes(LINE_NOTE) && num(r.credits_charged) > 0 && !BAD.test(r.note));
    const dear = alone.find((r) => num(r.credits_charged) / Math.max(1, num(r.seconds_or_characters)) > LINE_PRICE_STOP);
    // The proof first (Decision B23): the shortest row, and no other row of the piece until its proof is written down.
    const first = proofLine(p, lines);
    const proved = Boolean(lineProof[p.key]);
    // The scene bought for the piece before the rule: in the ledger, among the takes not kept, never made again.
    const scene = ledger.some((r) => r.kind === "voice" && r.row_id === p.key)
      ? [{ kind: "voice", id: p.key, take: 1, takes: 1, amount: pieceCharacters(p, lines).characters, wordless: 0, cost: 0, ...unitState(ledger, p.key, "voice", 1, E.paidRetries), state: "replaced", why: "the piece was sent as one scene before kit/addenda/004, section 5; it is not a conversation, its rows are made one line at a time, and nothing of the scene ships" }]
      : [];
    return [...scene, ...[first, ...p.ids.filter((id) => id !== first)].map((id) => {
      const row = lines.find((l) => l.id === id) ?? {};
      const characters = String(row.v4 ?? "").length + (row.kind !== "line" ? wordlessFiller.length : 0);
      const st = unitState(ledger, id, "voice", 1, E.paidRetries);
      const due = st.state === "waiting" || st.state === "retry due" || st.state === "remake due";
      const u = { kind: "voice", id, take: 1, takes: 1, line: true, of: p.key, amount: characters, wordless: row.kind !== "line" ? 1 : 0, cost: callCost(characters, prices.voice), ...st };
      return dear && due ? { ...u, was: st.state, state: "held", decision: "M17", why: `a line voiced alone (${dear.row_id}) cost more than ${LINE_PRICE_STOP} credit a character: no further line is bought until the lead answers (kit/addenda/004, section 5)` }
        : !proved && due && id !== first
          ? { ...u, was: st.state, state: "held", decision: "B23", why: `the proof of the shape and the price comes first: the row ${first} made alone, its checks passed on the file that ships (Decision B23); only then the other rows of ${p.key}` }
          : u;
    })];
  };
  const voiceUnits = (list) =>
    list.flatMap((p) => {
      if (moments && madeAs(p, moments) === "lines") return lineUnits(p);
      const { characters, wordless } = pieceCharacters(p, lines);
      const st = unitState(ledger, p.key, "voice", 1, E.paidRetries);
      // A voice scene's remake is never bought unattended (kit/addenda/004: a fault of the cut is mended by a second cut).
      const hold = st.state === "remake due" && !VOICE_REMAKE_OK[p.key] ? VOICE_HOLD : null;
      return { kind: "voice", id: p.key, take: 1, takes: 1, amount: characters, wordless, cost: callCost(characters, prices.voice), ...st, ...(hold ? { was: st.state, state: "held", why: hold.words, decision: hold.decision } : {}) };
    });
  const notShop = (s) => s.group !== "shop";
  const stopAt = E.order.findIndex((w) => rowKey(w) === "stop");
  const rows = E.order.map((words, index) => {
    const key = rowKey(words);
    let units = [];
    if (key === "priceTest") units = soundUnits(sounds.filter((s) => s.id === E.priceTest.sound));
    else if (key === "early") units = voiceUnits(pieces.filter((p) => early.includes(p.key)));
    else if (key === "order1") units = soundUnits(sounds.filter((s) => s.order === 1 && notShop(s) && s.id !== E.priceTest.sound));
    else if (key === "order2") units = soundUnits(sounds.filter((s) => s.order === 2 && notShop(s)));
    else if (key === "order3") units = soundUnits(sounds.filter((s) => s.order === 3 && notShop(s)));
    else if (key === "review") units = voiceUnits(pieces.filter((p) => !early.includes(p.key)));
    else if (key === "shop") units = soundUnits(sounds.filter((s) => !notShop(s)));
    const above = stopAt < 0 ? false : index < stopAt;
    const due = (u) => u.state === "waiting" || u.state === "retry due" || u.state === "remake due";
    const ids = [...new Set(units.map((u) => u.id))];
    // What the row has cost: every ledger row of its ids, failed calls and remakes too.
    const spent = ledger.filter((r) => ids.includes(r.row_id)).reduce((t, r) => t + (num(r.credits_charged) ?? 0), 0);
    const left = above ? units.filter(due).reduce((t, u) => t + u.cost, 0) : 0;
    const heldUnits = units.filter((u) => u.state === "held");
    const count = (state) => units.filter((u) => u.state === state).length;
    return {
      index,
      words,
      key,
      above,
      units,
      ids,
      calls: units.length,
      amount: units.reduce((t, u) => t + u.amount, 0),
      atPrice: units.reduce((t, u) => t + u.cost, 0),
      spent,
      left,
      bought: count("bought"),
      failed: count("failed"),
      waiting: units.filter(due).length,
      held: heldUnits.length,
      heldCost: above ? heldUnits.reduce((t, u) => t + u.cost, 0) : 0,
      open: above && units.some(due),
    };
  });
  const spent = runningTotal(ledger);
  const left = rows.reduce((t, r) => t + r.left, 0);
  const held = rows.reduce((t, r) => t + r.heldCost, 0);
  const shop = rows.find((r) => r.key === "shop");
  return {
    prices,
    rows,
    stopAt,
    spent,
    left,
    held,
    // The projection keeps what is held in it: a hold is not a saving until the lead says the rows are dropped.
    projection: spent + left + held,
    projectionWithoutShop: spent + left + held - (shop && shop.above ? shop.left + shop.heldCost : 0),
    cap: E.cap,
    remakeDue: rows.filter((r) => r.above).flatMap((r) => r.units.filter((u) => u.state === "remake due")),
    nextOpen: rows.find((r) => r.open) ?? null,
  };
};

/** Whether the shop's row may be bought now (the manager's call M7). */
export const shopMayOpen = (plan, now) => {
  if (now.getTime() < Date.parse(SHOP_NOT_BEFORE.utc)) return { ok: false, why: `the buy menu's sounds are not bought before ${SHOP_NOT_BEFORE.words} (the manager's call M7)` };
  if (plan.projection > plan.cap) return { ok: false, why: `the projection with the buy menu's sounds in it is ${plan.projection}, over the cap of ${plan.cap} (the manager's call M7: the cap is a ceiling, not a target)` };
  return { ok: true, why: "" };
};

/**
 * The guard of every paid call. `ask`: { kind: "sound" | "voice", id, take, remake: bool }.
 * Only the next open row of the order is bought, named by its words; a remake that is due comes before
 * everything; nothing at or below the stop row is ever bought.
 */
export const guard = (plan, ask, now = new Date()) => {
  const no = (why) => ({ ok: false, why: `${why}. Nothing was bought.` });
  const row = plan.rows.find((r) => r.units.some((u) => u.kind === ask.kind && u.id === ask.id));
  if (!row) return no(`The order (elevenlabs.order): "${ask.id}" is in no row of the order, and nothing outside it is bought`);
  if (!row.above) return no(`The order (elevenlabs.order): "${ask.id}" is in the row "${row.words}", below the stop row. Nothing below the stop is bought until Brandon says what is next`);
  const unit = row.units.find((u) => u.kind === ask.kind && u.id === ask.id && u.take === (ask.take ?? 1) && Boolean(u.piece) === Boolean(ask.piece));
  if (!unit) return no(`"${ask.id}" has no ${ask.piece ? "piece" : "take"} ${ask.take} in the row "${row.words}"${ask.piece ? "" : " (a row of several pieces not yet bought is bought one event a call: --piece <n>)"}`);
  if (unit.state === "replaced") return no(`"${ask.id}", take ${unit.take}: ${unit.why}. A whole take of it is not bought again`);
  if (unit.state === "held") return no(`"${ask.id}", take ${unit.take}, is held: ${unit.why}`);
  const due = plan.remakeDue[0];
  if (due && !(due.kind === ask.kind && due.id === ask.id && due.take === unit.take && Boolean(due.piece) === Boolean(ask.piece) && ask.remake)) return no(`A take that failed a machine check is remade at once, once (kit/12-SOUND.md, section 4): ${due.id}, take ${due.take}, is due its remake (or, for a voice scene whose cut is at fault, its second cut) before anything else is bought`);
  const next = plan.nextOpen;
  if (!next) return no("The order (elevenlabs.order): every row above the stop row is bought. The stop: Review stop 2");
  if (!due && next !== row) return no(`The order (elevenlabs.order): the next open row is "${next.words}" (${next.waiting} of its ${next.calls} calls still to make); "${ask.id}" is in the row "${row.words}"`);
  if (row.key === "shop") {
    const may = shopMayOpen(plan, now);
    if (!may.ok) return no(`The order (elevenlabs.order), the row "${row.words}": ${may.why}`);
  }
  if (ask.remake && unit.state !== "remake due") return no(`"${ask.id}", take ${unit.take}, is ${unit.state}: a remake is only the one after a failed machine check`);
  if (!ask.remake && unit.state === "remake due") return no(`"${ask.id}", take ${unit.take}, failed a machine check: it is remade (--remake "<the check>"), not bought as a new take`);
  if (unit.state === "bought") return no(`"${ask.id}", take ${unit.take}, is bought already. The same audio is not made over and over`);
  if (unit.state === "failed") return no(`"${ask.id}", take ${unit.take}, is marked failed (${unit.why}); the manager is told and the order moves on`);
  return { ok: true, why: "", row, unit };
};

/** The next call to make, or why there is none. */
export const nextCall = (plan, now = new Date()) => {
  const due = plan.remakeDue[0];
  if (due) return { unit: due, remake: true, row: plan.rows.find((r) => r.units.includes(due)) };
  const row = plan.nextOpen;
  if (!row) return { unit: null, why: `every row above the stop row is bought, failed, held or waiting on the manager${plan.rows.some((r) => r.above && r.held) ? ` (${plan.rows.filter((r) => r.above).reduce((t, r) => t + r.held, 0)} calls are held)` : ""}: the stop row is reached` };
  if (row.key === "shop") {
    const may = shopMayOpen(plan, now);
    if (!may.ok) return { unit: null, why: `the next open row is "${row.words}": ${may.why}` };
  }
  const unit = row.units.find((u) => u.state === "retry due") ?? row.units.find((u) => u.state === "waiting");
  return { unit, remake: false, retry: unit.state === "retry due", row };
};

/**
 * The credits that went to takes not kept (kit/addenda/007, section 3.5). One rule: a take is kept if a file cut
 * from it ships. `shipped`: { soundFiles: the names of the source files the shipped sound files were cut from,
 * voicePieces: the scenes that have a cut that ships }. For a scene, the take the cuts are made from is the last
 * one kept. A call that was charged and kept no file is not kept either.
 */
export const notKept = (ledger, shipped) => {
  const rows = [];
  const keptName = (r) => (/\bkept ([^\s;]+\.wav)/.exec(r.note) ?? [])[1] ?? null;
  const lastOfPiece = new Map();
  for (const r of ledger) if (r.kind === "voice" && keptName(r) && !BAD.test(r.note)) lastOfPiece.set(r.row_id, r);
  for (const r of ledger) {
    const charged = num(r.credits_charged);
    if (!charged || charged <= 0) continue;
    const file = keptName(r);
    let why = null;
    if (!file || BAD.test(r.note)) why = "the call was charged and kept no file";
    else if (r.kind === "sound" && !shipped.soundFiles.has(file)) why = "no file cut from it ships";
    else if (r.kind === "voice" && !shipped.voicePieces.has(r.row_id)) why = "no cut of it ships";
    else if (r.kind === "voice" && shipped.voiceTakes?.has(r.row_id)) {
      // The cut that ships names the take it was made from (Decision B30: the first take where both pass).
      if (shipped.voiceTakes.get(r.row_id) !== file) why = lastOfPiece.get(r.row_id) === r ? "the build's own check misread the last full stop's time (Decision B30): the first take passes too and is the one kept, so this remake is not kept" : "a later take of the scene replaced it";
    } else if (r.kind === "voice" && lastOfPiece.get(r.row_id) !== r) why = "a later take of the scene replaced it";
    if (why) rows.push({ row_id: r.row_id, kind: r.kind, file, credits: charged, why });
  }
  return { credits: rows.reduce((t, r) => t + r.credits, 0), rows };
};

/**
 * The kept take the cuts of a scene (or of a line voiced alone) are made from. `stems`: the kept takes that exist,
 * the first take first ("<key>.take1", "<key>.take1.remake"). Decision B30 (the lead, Dec 2, 2026, 2:50 AM MT):
 * where the take and its remake both pass, the first take is kept. So: the first of them whose ledger row's last
 * word on the checks is a pass; where none passes, the last one (the remake, as before).
 */
export const keptTake = (stems, ledger) => {
  if (!stems.length) return null;
  const says = (stem) => {
    const r = ledger.filter((x) => x.kind === "voice" && !BAD.test(x.note) && x.note.includes(`kept ${stem}.wav`)).pop();
    return r ? checksSay(r.note) : "not passed";
  };
  return stems.find((x) => says(x) === "passed") ?? stems[stems.length - 1];
};

/**
 * The row a kept source file belongs to, from its name: "<id>.take2.remake.wav", "<id>.piece3.wav", "<id>.take1.json";
 * and the takes of the laugh's calls of two rows: "peanut.note.wordless.wav" (kit/addenda/013) and
 * "peanut.note.laugh2.json" (the ninth owner's brief, Job 1), whose ledger row is "peanut.note".
 */
export const keptFileId = (name) => name.replace(/(\.(take|piece)\d+(\.note)?(\.remake|\.third|\.fourth|\.fifth|\.sixth|\.seventh|\.eighth)?|(?<=\.note)\.(wordless|laugh\d+))?\.[a-z0-9]+$/i, "");
