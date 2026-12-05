// The lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3; the lead's first mail, points 2 to 4).
// Pure functions: what is bought, as what, in which order, and the job's guard. No call is made here.
//
// The brief: "What is bought with what is left is bought in the order that puts a voice on the most of what a player
// hears in a night." "The most plays in a night for each credit first. Lines of one exchange are bought together as
// the kit's method has it, at the place of the exchange's most played line." "No shop line is bought before its id is
// on that list." "Ceiling for Job 3: 7,500 credits. One take of every line before any second take; a second take only
// for a line that misses a check, once, after the whole first pass."
import { num } from "./ledger.mjs";
import { textSent } from "./scene.mjs";

export const REST9 = {
  reason: "the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3)",
  ceiling: 7500,
  firstReportAt: 1500,
  // What a line made alone says it is of, in its cut's record and its ledger row (a review piece's key stands there otherwise).
  of: "rest9",
  // The lead's mail B514 (5), Dec 5, 2026, 12:43 AM MT: "One thing stops the buying: a charge more than 10 in 100
  // over the plan's number for that call."
  chargeOverPlanStops: 0.1,
  // The lead's mail B612 (4), Dec 5, 2026, 4:09 AM MT: "Second takes are bought for F1.31 and F1.05 only (planned 20
  // and 31), each with its bracket rewritten for one unbroken run ... One take each. If the take is named again, stop
  // and report; no third take without my word." Read by the sound owner as an order for now, said to the lead at
  // 4:16 AM MT: these two alone may have their one second take before the first pass is over.
  // The lead's mail B637 (1), 4:29 AM MT: "then the two second takes (F1.31, F1.05) and A6.18's (8 credits planned)
  // in one run; then the loop goes on with the rows left".
  secondOnTheLeadsWord: { rule: "the lead's mails B612 (4) and B637 (1), Dec 5, 2026", keys: ["F1.31", "F1.05", "A6.18"] },
  // The three kinds of night of the joiner's table, each counted alike in the order (this owner's choice, told to the lead).
  runs: ["first", "later", "doing"],
};

/**
 * The lead's ruling B626 (a), Dec 5, 2026, 4:22 AM MT: "say whether your gate lets a shipped row be taken out before
 * its replacement is in. From now on it does not: the old file stays until the new one passes; a test holds it."
 * (Until then it did: A6.18 left the list at 3:14 AM MT by B559 (3) and waits, silent with its caption, for its
 * second take.) What `ship` does with a row: `inList` its entry and files stand in the list of what ships; `passes`
 * its unit's take passed its checks; `held` it is held for its words (B544 (5)). Pure.
 */
export const B626 = { rule: "the lead's ruling B626 (a), Dec 5, 2026", stays: "stays", ships: "ships", out: "out" };
export const shipOrStay = ({ inList, passes, held }) => (passes && !held ? B626.ships : inList ? B626.stays : B626.out);

/** The parts of the script whose rows are the shop's: none of them is bought unless its id is on the lead's list. */
export const SHOP_PARTS = ["G", "H"];

export const isRest9Row = (r) => String(r.note ?? "").includes(REST9.reason);
/** Credits charged so far for this job: every closed row's charge; a row still open counts at its planned credits. */
export const rest9Charged = (rows) => rows.filter(isRest9Row).reduce((t, r) => t + (num(r.credits_charged) ?? num(r.planned_credits) ?? 0), 0);

/** A conversation by the kit's method (kit/11-TALK.md, section 7; lib/lines.mjs): a `sequence` moment, or a moment that answers a row. */
const conversation = (m) => Boolean(m) && (m.play === "sequence" || Boolean(m.reply_to));

/** The plays of a row in a night: the mean over the kinds of night of the joiner's table. */
export const playsOf = (playRow, runs = REST9.runs) => (playRow ? runs.reduce((t, k) => t + (playRow.playsANight?.[k] ?? 0), 0) / runs.length : 0);

/**
 * Every unit that may be bought: one scene for each conversation that still has a row without a voice, one line
 * alone for every other row without a voice.
 *
 *   lines, moments: script/lines.json and the `moments` of script/moments.json.
 *   plays: the `rows` of the joiner's table (kit/notes/voice-plays-by-line.json on agent/whole-game).
 *   voiced: the ids that have their shipped file today (a Set).
 *   shop: the ids of the lead's list (a Set). A row of parts G and H, or any row named `heldShop`, that is not on it holds its unit.
 *   price: credits a character (the ledger's measured price); maxCharacters: elevenlabs.dialogueMaxCharacters.
 *
 * A scene holds every row of its moment in the script's order, the rows that have a voice too, so that the men
 * answer each other in one performance (kit/11-TALK.md, section 7); only the rows without a voice are cut and kept
 * from it. A moment that answers a row (`reply_to`) is one scene: the row answered, then the moment's replies.
 * Returns units sorted in the order of buying, each { key, how, ids, keep, characters, credits, plays, place, held }.
 *
 *   namedInScene: ids of rows with no word that the stop-start check named inside their scene's take
 *   (pipeline/sound/rest/not-kept-in-scene.json). A unit whose rows without a voice are all such rows is held.
 *
 *   first: ids the lead ordered bought first, in his order (B582 (1), B591: the rows with no word that a man's body
 *   laughs to). Each is a unit alone at the head of the order, whatever the table's plays say of it (`first`: its
 *   place in that list; null on every other unit).
 */
export const restUnits = ({ lines, moments, plays, voiced, shop, price, maxCharacters, first = [], namedInScene = [] }) => {
  const byId = new Map(lines.map((l) => [l.id, l]));
  const playById = new Map(plays.map((p) => [p.id, p]));
  const chars = (id) => textSent(byId.get(id)).length;
  const creditsOf = (ids) => Math.ceil(ids.reduce((t, id) => t + chars(id), 0) * price);
  const speaks = (l) => l.kind === "line" || l.kind === "cue" || l.kind === "sound";
  const inMoment = new Map();
  for (const m of moments) for (const e of m.entries ?? []) inMoment.set(e.id, m);
  const units = [];
  const taken = new Set();
  const add = (key, how, ids, moment) => {
    const keep = ids.filter((id) => !voiced.has(id) && !taken.has(id));
    if (!keep.length) return;
    keep.forEach((id) => taken.add(id));
    const characters = ids.reduce((t, id) => t + chars(id), 0);
    const credits = Math.ceil(characters * price);
    const playsKept = keep.reduce((t, id) => t + playsOf(playById.get(id)), 0);
    // The place: the exchange's most played line without a voice, by its plays in a night for each credit of that line alone.
    const most = keep.reduce((a, id) => (playsOf(playById.get(id)) > playsOf(playById.get(a)) ? id : a), keep[0]);
    const place = playsOf(playById.get(most)) / creditsOf([most]);
    const notOnList = keep.filter((id) => SHOP_PARTS.includes(byId.get(id).part) && !shop.has(id));
    const held = [];
    if (notOnList.length) held.push(`shop rows not on the lead's list: ${notOnList.join(" ")}`);
    if (characters > maxCharacters) held.push(`${characters} characters, over elevenlabs.dialogueMaxCharacters (${maxCharacters}): it is cut into scenes first`);
    // A scene left with only rows that have no word and that the stop-start check named in the scene's own take:
    // such a row is not kept and not bought twice in this pass (the lead's mails B597 and B612 (2)).
    if (keep.every((id) => namedInScene.includes(id))) held.push(`its only rows without a voice (${keep.join(" ")}) have no word and were named stop-start in their scene's take: not kept, not bought twice in this pass (the lead's mails B597 and B612 (2), Dec 5, 2026)`);
    units.push({ key, how, moment: moment?.id ?? null, ids, keep, characters, credits, plays: playsKept, mostPlayed: most, place, perCredit: playsKept / credits, held, first: how === "line" && first.includes(key) ? first.indexOf(key) : null });
  };
  // The rows ordered first are made alone, before any scene could take them in.
  for (const id of first) if (byId.has(id) && speaks(byId.get(id)) && !voiced.has(id)) add(id, "line", [id], inMoment.get(id) ?? null);
  for (const m of moments) {
    if (!conversation(m)) continue;
    const ids = (m.entries ?? []).map((e) => e.id).filter((id) => byId.has(id) && speaks(byId.get(id)));
    // A moment that answers a row: the row answered first, then every reply of the moment in the script's order, in one scene, so that no row is sent twice.
    add(`rest.${m.id}`, "scene", m.play !== "sequence" && byId.has(m.reply_to) && !ids.includes(m.reply_to) ? [m.reply_to, ...ids] : ids, m);
  }
  for (const l of lines) {
    if (!speaks(l) || voiced.has(l.id) || taken.has(l.id)) continue;
    add(l.id, "line", [l.id], inMoment.get(l.id) ?? null);
  }
  // The most plays in a night for each credit first; among equals the cheaper, then the script's order.
  // The lead's mail B766 (2), Dec 5, 2026, 7:43 AM MT: "ordered by plays a night for each credit, highest first, not
  // by the plan's old order". The old order stood a unit at the place of its most played row, by that row alone
  // (`place`, still recorded on every unit). The order now is the unit's own: the plays of the rows it gives a voice
  // over the credits of its whole call (`perCredit`).
  const order = new Map(lines.map((l, i) => [l.id, i]));
  const head = (u) => (u.first === null ? Infinity : u.first);
  return units.sort((a, b) => (head(a) !== head(b) ? head(a) - head(b) : b.perCredit - a.perCredit || a.credits - b.credits || order.get(a.keep[0]) - order.get(b.keep[0])));
};

/**
 * The order walked down to a ceiling: every unit that is not held, in order, while its planned credits still fit
 * (`spent` is what the job has been charged already). A unit that does not fit is passed over and a cheaper one
 * further down may still be bought. A unit that no night of the table speaks is never bought inside a ceiling.
 * Returns { buy, over, held, unplayed, credits }.
 */
export const restWalk = (units, ceiling, spent = 0) => {
  const buy = [];
  const over = [];
  const held = [];
  const unplayed = [];
  let credits = spent;
  for (const u of units) {
    if (u.held.length) held.push(u);
    else if (!(u.plays > 0) && (u.first ?? null) === null) unplayed.push(u); // no night of the table speaks it: it puts a voice on nothing a player hears (a row the lead ordered first is bought whatever the table says: the bodies laugh to it)
    else if (credits + u.credits <= ceiling) {
      buy.push(u);
      credits += u.credits;
    } else over.push(u);
  }
  return { buy, over, held, unplayed, credits };
};

/** The share of a night's spoken rows that has a voice, for one kind of night: plays with a voice over all plays. */
export const shareVoiced = (plays, voicedIds, run) => {
  let all = 0;
  let withVoice = 0;
  for (const p of plays) {
    if (p.kind === "cue") continue; // the joiner's sums count the voice rows (kinds line and sound); a cue is no spoken row
    const n = p.playsANight?.[run] ?? 0;
    all += n;
    if (voicedIds.has(p.id)) withVoice += n;
  }
  return { plays: all, withVoice, share: all > 0 ? withVoice / all : 0 };
};

/**
 * The lead's mail B676 (4), Dec 5, 2026: before a second take is bought, its words stand in the plan's row with one
 * line of why they answer the first take's failure (which check named it, and what in the words is meant to end
 * that). A spoken row's words are the script's and its tags the kit's; a cue goes in its scene as the kit has it
 * (the lead's mail B687 (2)). None of them is the sound owner's to change, so a second take of such a unit is the
 * same words drawn once more, and the line says that and no more. `missed`: the check take 1 missed, as its ledger
 * row names it. Pure. The text holds neither of the two phrases by which the tools read a verdict off a note.
 */
export const SECOND_WHY9 = { rule: "the lead's mail B676 (4), Dec 5, 2026" };
export const secondWhy = ({ unit, missed, lines }) => {
  const words = unit.ids
    .map((id) => lines.find((l) => l.id === id))
    .filter(Boolean)
    .map((l) => `${l.id} ${String(l.spoken ?? "").trim() ? l.spoken : `[${l.text}] ...`}`)
    .join(" / ")
    .replace(/;/g, ",")
    .replace(/"/g, "'");
  const clean = String(missed).replace(/checks? (not )?passed/g, "check").replace(/;/g, ",");
  return `failed check, ${clean}. The words of the second take (${SECOND_WHY9.rule}): ${words} -- why they answer it: they are take 1's own words, the script's rows with the kit's tags, not the sound owner's to change, so nothing in them is new and the second take answers the miss only as one more draw of the same words`;
};

/**
 * The job's guard. `unit`: the unit asked for; `units`: the order as it stands now; `rows`: the ledger; `planned`:
 * this call's planned credits. Refuses: a unit that is held; a unit whose take is already in the ledger (one take
 * of every line before any second take); a unit that is not the next one of the order that fits; a call that would
 * take the job over its ceiling; any call after a charge more than 10 in 100 over its plan (B514).
 * `second`: a reason, for the one second take of a unit that missed a check, allowed only when no unit of the first
 * pass that fits is left. `retry`: a reason, for the one call again of a unit whose only call failed and kept nothing.
 * The note of a second take begins as the note of every remake does ("remake of take 1 of 1"), so that the rules
 * that read the ledger (lib/plan.mjs, `unitState`, `keptTake`) know it.
 */
export const rest9Guard = (rows, unit, units, planned, { second = null, retry = null, ceiling = REST9.ceiling, paidRetries = 1 } = {}) => {
  const charged = rest9Charged(rows);
  const mine = rows.filter((r) => isRest9Row(r) && r.row_id === unit.key);
  const bad = (r) => /failed call|refused|thrown away|cut off/i.test(r.note);
  const good = mine.filter((r) => (num(r.credits_charged) ?? 0) > 0 && !bad(r));
  const bought = (key) => rows.some((r) => isRest9Row(r) && r.row_id === key);
  const dear = rows.find((r) => isRest9Row(r) && (num(r.credits_charged) ?? 0) > (num(r.planned_credits) ?? 0) * (1 + REST9.chargeOverPlanStops));
  if (dear) return { ok: false, charged, why: `${dear.row_id} was charged ${dear.credits_charged} credits against ${dear.planned_credits} planned, more than ${Math.round(REST9.chargeOverPlanStops * 100)} in 100 over: the buying stops and the lead is told (B514).` };
  if (unit.held.length) return { ok: false, charged, why: `${unit.key} is held: ${unit.held.join("; ")}.` };
  if (charged + planned > ceiling) return { ok: false, charged, why: `${unit.key} is planned at ${planned} credits; the job has ${charged} of its ${ceiling} charged, and this call would make ${charged + planned}.` };
  const walk = restWalk(units.filter((u) => !bought(u.key)), ceiling, charged);
  if (second && retry) return { ok: false, charged, why: "a call is a second take or a retry, not both." };
  if (retry) {
    if (!mine.length) return { ok: false, charged, why: `${unit.key} has no failed call to make again.` };
    if (good.length) return { ok: false, charged, why: `${unit.key} has its take.` };
    if (mine.filter((r) => /retry of take 1\b/.test(r.note)).length >= paidRetries) return { ok: false, charged, why: `${unit.key} has had its ${paidRetries} retry.` };
    return { ok: true, charged, sum: charged + planned, note: `retry of take 1 of 1: ${retry}; ${REST9.reason}` };
  }
  if (second) {
    if (!good.length) return { ok: false, charged, why: `${unit.key} has no take to make again.` };
    if (good.length > 1 || mine.some((r) => /^remake of take 1\b/.test(r.note))) return { ok: false, charged, why: `${unit.key} has had its one second take.` };
    if (!(good[0].note.lastIndexOf("check not passed") > good[0].note.lastIndexOf("checks passed"))) return { ok: false, charged, why: `${unit.key} missed no check: a second take is only for a line that misses a check.` };
    if (REST9.secondOnTheLeadsWord.keys.includes(unit.key)) return { ok: true, charged, sum: charged + planned, note: `remake of take 1 of 1: ${second}; ${REST9.reason}: the one second take, before the first pass is over on the lead's word (${REST9.secondOnTheLeadsWord.rule})` };
    if (walk.buy.length) return { ok: false, charged, why: `the first pass is not over: ${walk.buy.length} units that fit the ceiling have no take yet (next: ${walk.buy[0].key}). A second take comes only after the whole first pass.` };
    return { ok: true, charged, sum: charged + planned, note: `remake of take 1 of 1: ${second}; ${REST9.reason}: the one second take, after the whole first pass` };
  }
  if (mine.length) return { ok: false, charged, why: `${unit.key} has its take in the ledger: one take of every line before any second take.` };
  const next = walk.buy[0];
  if (!next) return { ok: false, charged, why: `no unit of the order fits what is left of the ceiling (${ceiling - charged} credits).` };
  if (next.key !== unit.key) return { ok: false, charged, why: `the order's next unit is ${next.key} (${next.credits} credits planned), not ${unit.key}.` };
  return { ok: true, charged, sum: charged + planned, note: `${REST9.reason}: take 1 of 1` };
};
