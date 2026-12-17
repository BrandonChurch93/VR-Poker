// The Phase 5 gate's table, MEASURED from the files and the records (kit/08-BUILD-ORDER.md, Phase 5, "Gate").
// It reads; it buys nothing, calls nothing and changes no file but its own table, audio/records/PHASE5-GATE.md
// (or the file named by `--out <file>`, which a test uses so that it never writes the repo's record).
// Nothing here says how a sound is heard.
//   node pipeline/sound/sound.mjs gate [--out <file>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { measuredPrice, num } from "./lib/ledger.mjs";
import { callCost } from "./lib/plan.mjs";
import { thirdHoldOf } from "./lib/thirdhold.mjs";

/**
 * `ledger`: the ledger rows; `plan`: the buying command's own plan (makePlan); `notKept`: its own count of the
 * credits to takes not kept ({ credits, rows }); `out`: where the table is written (the repo's record when not
 * given). Returns the table's text and writes it.
 */
export const writeGate = ({ ledger, plan, notKept, out: outFile = null }) => {
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const J = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const config = J("config/showcase.json");
const E = config.elevenlabs;
const sounds = J("sound/sounds.json").sounds;
const review = J("script/review_set.json");
const m = J("public/audio/manifest.json");
const heard = J("audio/records/sounds-heard.json");
const wordsHeard = J("audio/records/words-heard.json");
const when = new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", dateStyle: "medium", timeStyle: "short" }).format(new Date()) + " MT";
const out = [];
const say = (x = "") => out.push(x);

// 1. Rows above the stop.
const above = sounds.filter((s) => s.group !== "shop");
const shop = sounds.filter((s) => s.group === "shop");
const piecesOf = (id) => m.items[id]?.pieces ?? [];
// What a row asks to ship: a `perf` row its `keep` pieces a take; any other row one file a take.
const asked = (s) => (s.kind === "perf" ? s.keep * 1 : s.takes);
const rowsWith = above.filter((s) => piecesOf(s.id).length > 0);
const rowsWhole = above.filter((s) => piecesOf(s.id).length >= asked(s));
const rowsShort = above.filter((s) => piecesOf(s.id).length > 0 && piecesOf(s.id).length < asked(s));
const rowsNone = above.filter((s) => piecesOf(s.id).length === 0);
const reviewIds = review.pieces.flatMap((p) => p.ids);
const voiceIds = new Set(m.record.voice.map((e) => e.id));
const reviewShipped = reviewIds.filter((id) => voiceIds.has(id));
const reviewMissing = reviewIds.filter((id) => !voiceIds.has(id));

// 2. The checks of kit/12, section 6, for each kept file.
const sfx = m.record.sfx;
const takeFiles = [...new Set(sfx.map((e) => e.take_file))];
const ledgerOf = (file) => ledger.find((r) => r.note.includes(`kept ${file}`));
const noLedger = takeFiles.filter((f) => !ledgerOf(f));
const recordText = (row) => { const f = path.join(root, "audio/records", `${row}.md`); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null; };
const rowsShipped = [...new Set(sfx.map((e) => e.row))];
const noRecord = rowsShipped.filter((r) => recordText(r) === null);
// A `perf` row bought one event a call (Decision B19) is checked call by call ("one event"), so any of the three lines is its own.
const need = (kind) => [["length:"], ["no clipping:"], ["not silent:"], kind === "perf" ? ["separate pieces:", "one event:", "one sound, no hole:"] : kind === "loop" ? ["the loop's join:"] : ["one sound, no hole:"]];
const missLines = [];
for (const r of rowsShipped) {
  const t = recordText(r); if (t === null) continue;
  const kind = sounds.find((s) => s.id === r)?.kind;
  for (const any of need(kind)) if (!any.some((n) => t.includes(`PASS: ${n}`) || t.includes(`FAIL: ${n}`))) missLines.push(`${r}: no line "${any.join('" or "')}"`);
}
const notPassed = sfx.filter((e) => e.machineChecks !== "passed");
const fileList = [...sfx, ...m.record.voice].flatMap((e) => Object.entries(e.files ?? {}).map(([set, f]) => ({ id: e.id, set, f })));
const readBackFail = fileList.filter((x) => x.f.readBack?.pass !== true);
const loops = sfx.filter((e) => e.kind === "loop");
const loopSource = loops.filter((e) => e.loop?.source?.pass === true);
const loopShipped = loops.filter((e) => e.loop && Object.values(e.loop.sets ?? {}).every((s) => s.proven === true));
const heardFiles = new Set(heard.map((h) => h.file));
const notDescribed = takeFiles.filter((f) => !heardFiles.has(f));
const fewAsks = heard.filter((h) => takeFiles.includes(h.file) && (h.heard?.length ?? 0) < 3).map((h) => h.file);
const wh = wordsHeard.rows ?? {};
const voiceNoWords = m.record.voice.filter((e) => !wh[e.id]).map((e) => e.id);
const voiceTimingNot = m.record.voice.filter((e) => e.timing?.passed !== true).map((e) => e.id);
const voiceNoTiming = m.record.voice.filter((e) => !e.timing).map((e) => e.id);
// A take that ships though its own ledger note says a check was not passed: the road that passed it must be named.
const byRoad = takeFiles.map((f) => ({ f, note: ledgerOf(f)?.note ?? "" })).filter((x) => /check(s)? not passed|FAIL/i.test(x.note));

// 3. The ledger.
const charged = ledger.reduce((a, r) => a + (num(r.credits_charged) ?? 0), 0);
const last = num(ledger[ledger.length - 1].running_total);
const keptFiles = ledger.filter((r) => /\bkept [^\s;]+\.(wav|mp3|ogg)/.test(r.note)).length;
// 4. Prices and the projection.
const price = measuredPrice(ledger, "sound");
const shopRow = plan.rows.find((r) => r.units?.length && r.units.every((u) => u.kind === "sound" && shop.some((s) => s.id === u.id)));
// A take whose buy and whose one remake both failed is held for good: no call is owed for it, so it does not wait.
const waiting = (shopRow?.units ?? []).filter((u) => u.state !== "bought" && u.state !== "failed");
// A take the ledger reads as bought by a third take that the lead holds (lib/thirdhold.mjs; B3628) is held too:
// nothing of it ships, no call is owed for it, and its credits are counted with the held.
const leadHolds = (u) => (u.state === "bought" ? thirdHoldOf(u.id, u.take) : null);
const shopHeld = (shopRow?.units ?? []).filter((u) => u.state === "failed" || leadHolds(u)).map((u) => (leadHolds(u) ? { ...u, why: `the take and its one remake both failed a check; its one third take on the lead's word passed the check as it stands and is held by ${leadHolds(u).rule}: nothing of it ships` } : u));
const calls = waiting.length;
const seconds = waiting.reduce((a, u) => a + u.amount, 0);
const costAt = (p) => waiting.reduce((a, u) => a + callCost(u.amount, p), 0);
const waitRows = shop.map((s) => ({ s, units: waiting.filter((u) => u.id === s.id) })).filter((x) => x.units.length);
// The other units above the stop that are not bought: each with its state and its cost.
const otherOpen = plan.rows.filter((r) => r !== shopRow && r.key !== "stop" && r.units?.length).flatMap((r) => r.units.filter((u) => !["bought", "replaced"].includes(u.state)).map((u) => ({ u, r })));
const stated = E.statedPrices.soundCreditsPerSecond;

say(`# The Phase 5 gate, measured (${when})`);
say();
say("Written by `node pipeline/sound/sound.mjs gate` from `sound/sounds.json`, `script/review_set.json`, `public/audio/manifest.json`, `audio/LEDGER.csv` and `audio/records/`. Every number is MEASURED by this run unless it says STATED. Nobody in the build has heard a file: listening is UNKNOWN for every one of them.");
say();
say("## 1. Rows above the stop with a kept, shipped file");
say();
say("| What | Rows | With a shipped file | With every file the row asks | Short | None |");
say("| --- | --- | --- | --- | --- | --- |");
say(`| Sounds, every group but \`shop\` | ${above.length} | ${rowsWith.length} | ${rowsWhole.length} | ${rowsShort.length} | ${rowsNone.length} |`);
say(`| Review talking, rows of the ${review.pieces.length} pieces | ${reviewIds.length} | ${reviewShipped.length} | ${reviewShipped.length} | 0 | ${reviewMissing.length} |`);
say();
say(`- Shipped files a set: ${sfx.length} sound files, ${m.record.voice.length} voice files, ${(m.record.music ?? []).length} music files.`);
for (const s of rowsShort) say(`- Short: \`${s.id}\` ships ${piecesOf(s.id).length} of ${asked(s)} (${s.kind}, takes ${s.takes}, keep ${s.keep}).`);
for (const s of rowsNone) say(`- None: \`${s.id}\`.`);
for (const n of m.notShipped ?? []) say(`- Named not shipped by the manifest: \`${n.row}\` take ${n.take}: ${n.why}`);
if (reviewMissing.length) say(`- Review rows with no shipped file: ${reviewMissing.join(", ")}.`);
say();
say("## 2. Rows that wait, with their planned cost");
say();
say(`- The buy menu's sounds (group \`shop\`): ${waitRows.length} rows of ${shop.length}, ${calls} calls (one call a take, or one event a call for a row of several pieces: Decision B19), ${seconds.toFixed(1)} s. Not bought before Dec 2, 2026, 10:00 AM MT (STATED: the manager's call M7) and only on the lead's written word.`);
say(`- At the measured price, ${price.toFixed(2)} credits a second (the ledger): ${costAt(price)} credits. Projection: ${charged} + ${costAt(price)} = ${charged + costAt(price)} of ${E.authorizedCredits}.`);
say(`- At the stated price, ${stated} credits a second (\`config/showcase.json\`, \`elevenlabs.statedPrices.soundCreditsPerSecond\`): ${costAt(stated)} credits. Projection: ${charged} + ${costAt(stated)} = ${charged + costAt(stated)} of ${E.authorizedCredits}.`);
say("- Each row with its calls and its cost at the measured price:");
say();
say("| Row | Kind | Calls | Seconds in all | Credits at the measured price | At the stated price |");
say("| --- | --- | --- | --- | --- | --- |");
for (const { s, units } of waitRows) say(`| \`${s.id}\` | ${s.kind} | ${units.length} | ${units.reduce((a, u) => a + u.amount, 0)} | ${units.reduce((a, u) => a + callCost(u.amount, price), 0)} | ${units.reduce((a, u) => a + callCost(u.amount, stated), 0)} |`);
say();
// The manager's word (M48): a shop row is kept or logged as WAITING. A held row waits for the manager's word,
// not for a call: a third buy of any call comes to the manager before it is bought, so no call is owed till then.
const heldIds = [...new Set(shopHeld.map((u) => u.id))];
say(`- Held and waiting in the buy menu's sounds: ${heldIds.length} ${heldIds.length === 1 ? "row" : "rows"} (${shopHeld.length} ${shopHeld.length === 1 ? "take" : "takes"}), ${shopHeld.reduce((a, u) => a + u.spent, 0)} credits spent on them. Held means: both buys failed (the take and its one remake each failed a machine check, or its calls failed), or a third take on the lead's word is held by the lead's ruling. Waiting means: for the manager's word. A third buy of any call comes to the manager before it is bought (the manager's call M48; kit/12-SOUND.md, section 4, gives no third buy), so no call is owed until then.`);
for (const id of heldIds) {
  const mine = shopHeld.filter((u) => u.id === id);
  say(`  - \`${id}\`: held and waiting for the manager's word; ${mine.map((u) => `take ${u.take}: ${u.why || "both buys failed"}`).join("; ")}; no call owed until then; cost ${mine.reduce((a, u) => a + u.spent, 0)} credits. ${piecesOf(id).length ? `The row ships ${piecesOf(id).length} ${piecesOf(id).length === 1 ? "file" : "files"} from its other takes.` : "No file of the row ships."}`);
}
say();
say(`- Other calls above the stop that are not bought: ${otherOpen.length}.`);
for (const { u } of otherOpen) say(`  - \`${u.id}\` take ${u.take}: ${u.state}${u.why ? ` (${u.why})` : ""}; a call would cost ${u.cost}. No call is owed: ${u.state === "failed" ? "the take and its one remake both failed a check (kit/12, section 4); the manager is told and the order moved on" : "see the plan"}.`);
say();
say("## 3. The checks of kit/12, section 6, recorded for each kept file");
say();
say(`Kept takes that ship: ${takeFiles.length} source files of ${rowsShipped.length} rows; shipped files read: ${fileList.length} (two sets).`);
say();
say("| Check | Recorded | Not recorded or not passed |");
say("| --- | --- | --- |");
say(`| The take has its ledger row | ${takeFiles.length - noLedger.length} of ${takeFiles.length} | ${noLedger.join(", ") || "none"} |`);
say(`| The row has its record \`audio/records/<id>.md\` | ${rowsShipped.length - noRecord.length} of ${rowsShipped.length} | ${noRecord.join(", ") || "none"} |`);
say(`| The record holds a line for length, no clipping, not silent and the row's own kind (one, perf or loop) | ${rowsShipped.length - new Set(missLines.map((x) => x.split(":")[0])).size} of ${rowsShipped.length} | ${missLines.join("; ") || "none"} |`);
say(`| The manifest says the shipped piece's machine checks are passed | ${sfx.length - notPassed.length} of ${sfx.length} | ${notPassed.map((e) => e.id).join(", ") || "none"} |`);
say(`| The file that ships is read back from disk (decodes, length, sounds where its source does) | ${fileList.length - readBackFail.length} of ${fileList.length} | ${readBackFail.map((x) => `${x.id} (${x.set})`).join(", ") || "none"} |`);
say(`| Loops: the join passes on the take | ${loopSource.length} of ${loops.length} | ${loops.filter((e) => !loopSource.includes(e)).map((e) => e.id).join(", ") || "none"} |`);
say(`| Loops: the join is proven on the file that ships, in both sets | ${loopShipped.length} of ${loops.length} | ${loops.filter((e) => !loopShipped.includes(e)).map((e) => e.id).join(", ") || "none"} |`);
say(`| Blind description by a tool on the record (\`sounds-heard.json\`) | ${takeFiles.length - notDescribed.length} of ${takeFiles.length} | ${notDescribed.join(", ") || "none"} |`);
say(`| Voice: the speech-to-text check on the record (\`words-heard.json\`) | ${m.record.voice.length - voiceNoWords.length} of ${m.record.voice.length} | ${voiceNoWords.join(", ") || "none"} |`);
say(`| Voice: the timing check on the record | ${m.record.voice.length - voiceNoTiming.length} of ${m.record.voice.length} recorded; ${m.record.voice.length - voiceTimingNot.length} passed | not passed, shipped as they came (Decision B48): ${voiceTimingNot.join(", ") || "none"} |`);
say();
say(`- Takes that ship though their own ledger note names a check not passed, each passed by a road at no cost that the note or the row's record names: ${byRoad.length}.`);
for (const x of byRoad) say(`  - \`${x.f}\`: ${x.note.slice(x.note.search(/check(s)? not passed|FAIL/i)).slice(0, 260)}`);
if (fewAsks.length) say(`- Described with fewer than three answers: ${fewAsks.join(", ")}.`);
say();
say("## 4. The ledger");
say();
say(`- Rows (calls): ${ledger.length}. Credits charged, summed row by row: ${charged}. The last row's running total: ${last}. ${charged === last ? "They agree." : "THEY DIFFER."} Explicitly authorized: ${E.authorizedCredits}; ${charged <= E.authorizedCredits ? "at or under it" : "OVER IT by " + (charged - E.authorizedCredits)}.`);
say(`- Historical planning ceiling: ${E.cap}, not authorization. Paid generation: ${E.paidCallsOpen === true && E.cap <= E.authorizedCredits ? "subject to the ledger checks" : "closed"}.`);
say(`- Rows that name a kept file: ${keptFiles}. Kept takes that ship and have no ledger row: ${noLedger.length}.`);
say(`- Credits to takes not kept (a take is kept if a file cut from it ships; kit/addenda/007, section 3.5), by the buying command's own count: ${notKept.credits} of the ${charged} spent, in ${notKept.rows.length} ledger rows.`);
say();
say("## 5. The music lines");
say();
{
  const creditsFile = path.join(root, "CREDITS.md");
  const text = fs.existsSync(creditsFile) ? fs.readFileSync(creditsFile, "utf8") : "";
  const music = m.record.music ?? [];
  const named = music.filter((x) => x.title && text.includes(x.title));
  say(`- \`CREDITS.md\` names ${named.length} of the ${music.length} shipped music files by title${named.length < music.length ? `; not named: ${music.filter((x) => !named.includes(x)).map((x) => x.title).join(", ")}` : ""}. The Credits page of the game is not this folder's and is not measured here: UNKNOWN.`);
}
say();
say("## 6. The list of things to listen to first, as the manifest has it");
say();
const lf = m.listenFirst ?? [];
say(`${lf.length} entries. By their order:`);
say();
const groups = new Map();
for (const x of lf) groups.set(x.order, [...(groups.get(x.order) ?? []), x]);
for (const [order, list] of groups) say(`- ${list.length}: ${order}: ${list.map((x) => `\`${x.id}\``).join(", ")}`);
say();
const target = outFile ? path.resolve(outFile) : path.join(root, "audio/records/PHASE5-GATE.md");
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, out.join("\n") + "\n");
return out.join("\n");
};
