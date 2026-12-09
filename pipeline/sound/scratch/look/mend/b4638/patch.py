#!/usr/bin/env python3
"""The lead's mail B4638 (3): a third and a fourth call of a row bought alone, on the lead's word written on the row.
Applies to the tree in the current folder (or the folder given). Every string replaced must stand exactly once."""
import sys, os
root = sys.argv[1] if len(sys.argv) > 1 else "."
def patch(rel, pairs):
    p = os.path.join(root, rel); s = open(p, encoding="utf8").read()
    for a, b in pairs:
        if s.count(a) != 1: sys.exit(f"NOTHING WRITTEN to {rel}: found {s.count(a)} times, not once:\n{a[:200]}")
        s = s.replace(a, b)
    return p, s
out = []

# ---------------------------------------------------------------- lib/rest.mjs
out.append(patch("pipeline/sound/lib/rest.mjs", [
("""  if (mine.length >= R.calls) return no(`${unit.key} has had its take and its take again of ${R.tag}: a third call for a row only with the lead's word (${R.rule}).`);
  const again = mine.length === 1;
  if (!again) {
""",
"""  // "A third call for a row only with my word" (B4173 (4)). When the word comes it stands on the row itself in the
  // list (`onTheLeadsWord`: { by, stop, strings }): each string is one call more after the row's two, in their
  // order, each only after a measured miss of the take before it, each a string of the rule (lib/noword.mjs,
  // aloneFaults), and none that would carry the whole ledger past the word's own stop. The first such word: the
  // lead's mail B4638 (3), Dec 8, 2026, for F1.01: "a third try, inside the rule as it stands; (iv) is not lifted:
  // at most 2 calls, the stop 25,412. ... Only if the check names that take: a second call".
  const W = row.onTheLeadsWord;
  const more = Array.isArray(W?.strings) ? W.strings : [];
  const k = mine.length - R.calls;
  if (k >= 0 && k >= more.length) return no(`${unit.key} has had its take and its take again of ${R.tag}${more.length ? ` and its ${more.length} on the lead's word (${W.by})` : ""}: a third call for a row only with the lead's word (${R.rule}).`);
  const again = mine.length >= 1;
  if (k >= 0) {
    if (says(mine[mine.length - 1]) !== "not passed") return no(`${unit.key}: a call on the lead's word comes only after a measured miss of the take before it (${W.by}).`);
    if (typeof miss !== "string" || !miss.trim()) return no(`${unit.key}: a call on the lead's word names the check the take before it missed: --miss "<the check missed>" (${W.by}).`);
    if (sent !== more[k]) return no(`${unit.key}: call ${mine.length + 1} of the row sends string ${k + 1} of the lead's word (${more[k]}), not ${sent} (${W.by}).`);
    if (!(Number(W.stop) > 0)) return no(`${unit.key}: the lead's word has no stop written (\\`stop\\` on the row in the list): no call (${W.by}).`);
    if (total + planned > W.stop) return no(`${unit.key} is planned at ${planned} credits and the ledger stands at ${total}: the call would carry it to ${total + planned}, past the stop of the lead's word at ${W.stop}. Stop before this call and mail the lead (${W.by}).`);
  } else if (!again) {
"""),
("""  const what = again ? `the take again of a wordless row bought alone, its first take a miss (${named}), the row's second string` : "a wordless row bought alone by the rule, the row's first string";
  return { ok: true, charged, sum: charged + planned, n, call: mine.length + 1, stem: T.stem(unit.key), note: `${T.says}: ${what} (sent as ${sent}), the row's voice and model as before, no setting; ${REST9.reason}: call ${mine.length + 1} of at most ${R.calls} of the row on ${R.tag} (3) and (4), under the cap at ${R.budget} on the whole ledger (${R.rule})` };
""",
"""  const what = k >= 0 ? `a take on the lead's word after the row's two of a wordless row bought alone, the take before it a miss (${named}), string ${k + 1} of that word` : again ? `the take again of a wordless row bought alone, its first take a miss (${named}), the row's second string` : "a wordless row bought alone by the rule, the row's first string";
  const calls = k >= 0 ? `call ${mine.length + 1} of the row on ${R.tag}, call ${k + 1} of at most ${more.length} on the lead's word (${W.by}), under its stop at ${W.stop} and under the cap at ${R.budget} on the whole ledger (${R.rule})` : `call ${mine.length + 1} of at most ${R.calls} of the row on ${R.tag} (3) and (4), under the cap at ${R.budget} on the whole ledger (${R.rule})`;
  return { ok: true, charged, sum: charged + planned, n, call: mine.length + 1, onWord: k >= 0 ? { call: k + 1, of: more.length, stop: W.stop, by: W.by } : null, stem: T.stem(unit.key), note: `${T.says}: ${what} (sent as ${sent}), the row's voice and model as before, no setting; ${REST9.reason}: ${calls}` };
"""),
("""export const b4173Guard = (rows, unit, planned, { list = null, sent = null, miss = null, rule = REST9.b4173 } = {}) => {
""",
"""/**
 * The string a call of B4173 sends for a row of the list, by the ledger: the first string for the row's first call,
 * the second for its take again, and after the row's two the strings of the lead's word on the row, in their order
 * (`onTheLeadsWord.strings`; B4638 (3)). `miss`: whether the call is asked as a take after a miss. The guard decides
 * whether the call is made; this only says which string it would be.
 */
export const b4173String = (rows, id, row, miss, rule = REST9.b4173) => {
  const had = rows.filter((r) => isRest9Row(r) && r.row_id === id && (num(r.credits_charged) ?? 0) > 0 && !/failed call|refused|thrown away|cut off/i.test(r.note) && r.note.includes(rule.tag)).length;
  const more = Array.isArray(row?.onTheLeadsWord?.strings) ? row.onTheLeadsWord.strings : [];
  if (!miss) return row.sentAs;
  return had >= rule.calls && more[had - rule.calls] ? more[had - rule.calls] : row.again;
};
export const b4173Guard = (rows, unit, planned, { list = null, sent = null, miss = null, rule = REST9.b4173 } = {}) => {
"""),
]))

# ---------------------------------------------------------------- sound.mjs
out.append(patch("pipeline/sound/sound.mjs", [
("""import { REST9, REST_TAKES, B3885_TAKES, b3885Guard, b4173Guard, """, """import { REST9, REST_TAKES, B3885_TAKES, b3885Guard, b4173Guard, b4173String, """),
("""      const words = flag("measure") ? ([row.sentAs, row.again].includes(open) ? open : row.sentAs) : typeof flag("miss") === "string" ? row.again : row.sentAs;
""",
"""      // B4638 (3): after the row's two, a call with --miss sends the next string of the lead's word on the row.
      const onWord = Array.isArray(row.onTheLeadsWord?.strings) ? row.onTheLeadsWord.strings : [];
      const words = flag("measure") ? ([row.sentAs, row.again, ...onWord].includes(open) ? open : row.sentAs) : b4173String(readLedger(P.ledger), restAsk, row, typeof flag("miss") === "string");
"""),
("""`  ${key} on ${REST9.b4173.tag}: call ${g.call} of at most ${REST9.b4173.calls} of the row; the ledger's total ${runningTotal(rows)} + ${planned} planned = ${runningTotal(rows) + planned}; the cap is ${REST9.b4173.budget}.`""",
"""`  ${key} on ${REST9.b4173.tag}: ${g.onWord ? `call ${g.call} of the row, call ${g.onWord.call} of at most ${g.onWord.of} on the lead's word (${g.onWord.by})` : `call ${g.call} of at most ${REST9.b4173.calls} of the row`}; the ledger's total ${runningTotal(rows)} + ${planned} planned = ${runningTotal(rows) + planned}; the cap is ${REST9.b4173.budget}${g.onWord ? `, the word's stop ${g.onWord.stop}` : ""}.`"""),
]))

# ---------------------------------------------------------------- lib/noword.mjs
out.append(patch("pipeline/sound/lib/noword.mjs", [
("""    if ((k === "sentAs" || k === "again") && typeof v === "string") out.push({ place: `${place}.${k}`, text: v });
""",
"""    if ((k === "sentAs" || k === "again") && typeof v === "string") out.push({ place: `${place}.${k}`, text: v });
    // the strings of a call on the lead's word after a row's two (`onTheLeadsWord.strings`; B4638 (3))
    else if (k === "onTheLeadsWord" && v && Array.isArray(v.strings)) v.strings.forEach((x, i) => typeof x === "string" && out.push({ place: `${place}.${k}.strings[${i}]`, text: x }));
"""),
("""    for (const which of ["sentAs", "again"]) {
      const s = row[which];
      const at = `${id} (${which === "sentAs" ? "the string to send" : "the take again"}, ${JSON.stringify(s ?? null)})`;
""",
"""    // B4638 (3), Dec 8, 2026: "a third try, inside the rule as it stands; (iv) is not lifted". A row may carry the
    // lead's word for calls after its two (`onTheLeadsWord`: { by, stop, strings }); each such string is held to the
    // same five lines, and the word names its mail and its stop.
    const W = row.onTheLeadsWord;
    if (W !== undefined) {
      if (!W || typeof W.by !== "string" || !W.by.trim()) faults.push(`${id}: the lead's word on the row names no mail (\\`by\\`)`);
      if (!W || !(Number(W.stop) > 0)) faults.push(`${id}: the lead's word on the row has no stop (\\`stop\\`)`);
      if (!W || !Array.isArray(W.strings) || W.strings.length === 0) faults.push(`${id}: the lead's word on the row has no string (\\`strings\\`)`);
    }
    const onWord = Array.isArray(W?.strings) ? W.strings : [];
    for (const [label, s] of [["the string to send", row.sentAs], ["the take again", row.again], ...onWord.map((x, i) => [`string ${i + 1} on the lead's word`, x])]) {
      const at = `${id} (${label}, ${JSON.stringify(s ?? null)})`;
"""),
]))
for p, s in out: open(p, "w", encoding="utf8").write(s)
print("written:", ", ".join(p for p, _ in out))
