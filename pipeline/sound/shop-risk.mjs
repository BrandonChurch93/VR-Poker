// The buy menu's rows read before they are bought (the lead's word, Dec 2, 2026, 8:20 AM MT). Paper only:
// it reads the list (sound/sounds.json), the ledger and the records of the rows already bought, and writes one
// table. It makes no call, reads no credential and changes nothing in the list. Nobody in the build can hear.
//   node pipeline/sound/shop-risk.mjs [--out <file>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readLedger, measuredPrice } from "./lib/ledger.mjs";
import { eventKind, eventsOf, callSecondsAt } from "./lib/pieces.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));

/** How likely a check is to trip, by the rules written under the table. The worse first. */
export const LEVELS = { A: "likely", B: "may", C: "not seen" };

const STEADY = "a steady hiss or buzz. The six bought loops of a steady hum or hiss passed this check at their first take (0.14 to 0.69 dB apart in every reading on record)";
/**
 * The reading of each row's own words, by the sound owner. It is a reading of words against what tripped a check
 * in a bought row of the same kind: it is not a measure, and whether a call trips is UNKNOWN until it is made.
 * A row not named here is level C: nothing in its words is like what tripped a check before.
 * `calls` is how many of the row's calls the reading holds for (all of them unless said).
 */
export const READING = {
  "tape.load": { level: "A", check: "one sound, no hole", why: "three short sounds in 3 s (door opened, cassette dropped in, door shut), each with a quiet before the next: the shape of `beer.cap` (a hiss, then the cap landing: holes of 0.86 and 0.99 s against 0.75 s)" },
  "coins.scatter": { level: "A", check: "one sound, no hole", why: "the words end on \"a few spinning and settling\": single late ticks after a quiet, the shape of `dice.floor` (holes of 1.11 to 1.43 s in all four calls). The no-cost road of addendum 008, section 3.2, trims a stray tick after the main sound and passed three of those four", road: true },
  "crackers.string": { level: "A", check: "one sound, no hole", why: "the words ask for \"one last straggler\" after the string: one late crack after a quiet is what this check reads as a second sound (`dice.floor`). The no-cost road would trim away the straggler the row asks for, so it does not mend this row" },
  "tonic.splash": { level: "A", check: "one sound, no hole", why: "\"a few short splashes\" in 3 s: short sounds apart in time; a quiet of more than 0.75 s between two fails (`beer.cap`)" },
  "clip.cut": { level: "A", check: "the loop's two ends", why: "the words ask for a level that moves (\"the buzz loading down\"); the two ends must lie within 1 dB. The one bought loop that is not a steady hum or hiss, `pour.stream`, failed on take and remake (2.24 and 2.97 dB) and passed by the no-cost road of addendum 008, section 3.3", road: true },
  "flare.burn": { level: "B", check: "the loop's two ends", why: "\"with small sputters\": a sputter in the first or the last second moves that end's level (`pour.stream`: 2.24 and 2.97 dB against 1 dB). The no-cost road of addendum 008, section 3.3, stands before a remake", road: true },
  "camera.shot": { level: "B", check: "one sound, no hole", why: "two short sounds (clack, pop), \"then\" a lasting one (the motor): a quiet of more than 0.75 s before the motor fails" },
  "rocket.launch": { level: "B", check: "one sound, no hole", why: "a lasting hiss and whistle, \"then one sharp pop\": a quiet of more than 0.75 s before the pop fails" },
  "tonic.grow": { level: "B", check: "one sound, no hole", why: "two sounds joined by \"then\" (a fizz for one second, then a rustle): a quiet of more than 0.75 s between them fails" },
  "flare.strike": { level: "B", check: "one sound, no hole", why: "\"a scratch, then igniting\": a quiet of more than 0.75 s between the scratch and the rush fails" },
  "rocket.skitter": { level: "B", check: "one sound, no hole", why: "knocks along a wall \"before popping\": a late pop after a quiet reads as a second sound (`dice.floor`)", road: true },
  "coins.break": { level: "B", check: "one sound, no hole", why: "a crack on the table edge, then coins sliding out: late single coins after a quiet read as a second sound (`dice.floor`)", road: true },
  "menu.pick": { level: "B", check: "one sound, no hole", why: "each call (1.5 s) asks for two sounds with a quiet between (picked up, laid back down): the shape of `beer.cap`, in a shorter call. No bought call of this kind failed" },
  "tape.hiss": { level: "C", check: "the loop's two ends", why: STEADY },
  "ext.blast": { level: "C", check: "the loop's two ends", why: STEADY },
  "clip.buzz": { level: "C", check: "the loop's two ends", why: STEADY },
  "spray.stream": { level: "C", check: "the loop's two ends", why: `${STEADY}. At 4 s it is shorter than any loop bought so far (the shortest is \`lighter.flame\`, 6 s): how a loop that short comes back is UNKNOWN` },
  "clip.on": { level: "C", check: "one sound, no hole", why: "a click and the buzz it starts, in a take of 1.5 s: two sounds that touch" },
  "clip.off": { level: "C", check: "one sound, no hole", why: "the buzz and the click that stops it, in a take of 1 s: two sounds that touch" },
  "ext.start": { level: "C", check: "one sound, no hole", why: "the squeeze and the blast it starts, in a take of 1.5 s: two sounds that touch" },
  "spray.burst": { level: "B", check: "no check trips: a count in the words", why: "each call asks for \"two short bursts\". `table.knock` asked for two knocks and three of its four calls held three (M29): no check failed, the measure found it later, and the cut at no cost needed the manager's word and the row's name in `pipeline/sound/piece-cuts.json`", noRemake: true },
};

const firstResult = (note) => { const m = note.match(/check not passed: ([^;(]+)|checks passed/); return m ? (m[1] ? m[1].trim() : "pass") : "none"; };
const isPiece = (r) => /^(piece \d+ of \d+|remake of piece|retry of piece)/.test(r.note);
// A take bought on a note from Brandon (kit/addenda/012, M56) is held to the manager's pass marks for that one
// piece, which no row of the shop is held to: it is left out of the history, as a call for a row of the shop is.
const onANote = (r) => /^on a note, /.test(r.note);
const band = (row) => (row.kind === "loop" ? (row.seconds < 10 ? "under 10 s" : "10 s and more") : row.kind === "one" ? (row.seconds <= 2 ? "up to 2 s" : row.seconds <= 3 ? "2.5 to 3 s" : "4 s and more") : null);
const whyRemade = (note) => {
  const m = note.match(/^remake of [^:]+: (?:failed check, )?([^;:(]+)/);
  const w = (m?.[1] ?? "").trim();
  if (w.startsWith("the manager's written answer")) return "the manager's answer M28 (the loudest sound came late; not a check at buying)";
  if (w.startsWith("the blind description")) return "the blind description (bought before M25; a description buys no remake now)";
  if (w === "not silent") return "not silent (by the old bound of -30 dB; the bound is -45 dB now, M13, and both first takes pass it)";
  return w;
};

/** Everything the table is made of. Pure but for the files it reads. */
export const shopRisk = () => {
  const config = J("config/showcase.json");
  const list = J("sound/sounds.json").sounds;
  // The history is the rows bought before the shop. A call for a row of the shop is left out, so this paper
  // stays what it was when the buying starts: it is the reading made before, not a tally of the buying.
  const shopIds = new Set(list.filter((r) => r.group === "shop").map((r) => r.id));
  const all = readLedger(path.join(root, "audio/LEDGER.csv")).filter((r) => !shopIds.has(r.row_id) && !onANote(r));
  // The price the buyer's own plan uses: the one measured on the ledger, the stated one where none is measured.
  const measured = measuredPrice(all, "sound");
  const price = measured ?? config.elevenlabs.statedPrices.soundCreditsPerSecond;
  const ledger = all.filter((r) => r.kind === "sound");
  const cuts = J("pipeline/sound/piece-cuts.json").rows;
  const bought = list.filter((r) => r.group !== "shop").map((row) => {
    const calls = ledger.filter((r) => r.row_id === row.id);
    const pieces = calls.filter(isPiece);
    const whole = calls.filter((r) => !isPiece(r));
    const remakes = calls.filter((r) => /^remake of/.test(r.note));
    const roads = calls.filter((r) => /with no call \([^)]*\): checks passed|with no call[^;]*: checks passed|at no cost\): checks passed/.test(r.note) && firstResult(r.note) !== "pass");
    return { row, calls, pieces, whole, remakes, roads, retries: calls.filter((r) => /^retry of/.test(r.note)), ek: row.kind === "perf" ? eventKind(row).kind : null, cut: cuts[row.id] ?? null };
  });
  // The kinds the shop's rows are bought as. A `perf` row of the shop is bought one event a call (Decision B19).
  const kinds = [
    { key: "perf: one event a call, one sound", of: (b) => b.row.kind === "perf" && b.ek === "one sound" && b.pieces.length, calls: (b) => b.pieces },
    { key: "perf: one event a call, several sounds", of: (b) => b.row.kind === "perf" && b.ek === "several sounds" && b.pieces.length, calls: (b) => b.pieces },
    { key: "perf: one event a call, two events", of: (b) => b.row.kind === "perf" && b.ek === "two events" && b.pieces.length, calls: (b) => b.pieces },
    { key: "one", of: (b) => b.row.kind === "one", calls: (b) => b.whole },
    { key: "loop", of: (b) => b.row.kind === "loop", calls: (b) => b.whole },
  ].map((k) => {
    const rows = bought.filter(k.of);
    const calls = rows.flatMap(k.calls);
    const failed = calls.filter((r) => firstResult(r.note) !== "pass" && firstResult(r.note) !== "none");
    const byCheck = {};
    for (const r of failed) byCheck[firstResult(r.note)] = (byCheck[firstResult(r.note)] ?? 0) + 1;
    const remade = rows.filter((b) => k.calls(b).some((r) => /^remake of/.test(r.note)));
    const road = rows.filter((b) => b.roads.length || b.cut);
    return { key: k.key, rows, calls, failed, byCheck, remade, road, retried: rows.filter((b) => b.retries.length) };
  });
  const kindOf = (row) => (row.kind === "perf" ? `perf: one event a call, ${eventKind(row).kind}` : row.kind);
  const shop = list.filter((r) => r.group === "shop").map((row) => {
    const k = kinds.find((x) => x.key === kindOf(row));
    const sec = row.kind === "perf" ? callSecondsAt(row, price) : row.seconds;
    const cost = Math.ceil(sec * price - 1e-9);
    const n = row.kind === "perf" ? row.keep : row.takes;
    const same = row.kind === "perf" ? k.calls.filter((r) => Number(r.seconds_or_characters) === sec) : k.rows.filter((b) => band(b.row) === band(row));
    const read = READING[row.id] ?? { level: "C", check: row.kind === "loop" ? "the loop's two ends" : row.kind === "one" ? "one sound, no hole" : eventKind(row).kind === "one sound" ? "one event" : "one sound, no hole", why: null };
    return { row, kind: k, sec, cost, n, same, read, adds: read.noRemake ? 0 : read.level === "C" ? 0 : cost * n, words: row.kind === "perf" ? eventsOf(row).map((e) => e.event) : null };
  });
  const order = { A: 0, B: 1, C: 2 };
  // The worse first: the level, then the credits a remake adds, then a row with no no-cost road before one with.
  shop.sort((a, b) => order[a.read.level] - order[b.read.level] || b.adds - a.adds || Number(Boolean(a.read.road)) - Number(Boolean(b.read.road)) || b.cost * b.n - a.cost * a.n);
  const firstFails = {};
  for (const r of ledger) { const f = firstResult(r.note); if (f !== "pass" && f !== "none") firstFails[f] = (firstFails[f] ?? 0) + 1; }
  return { price, priceMeasured: measured !== null, statedPrice: config.elevenlabs.statedPrices.soundCreditsPerSecond, soundCalls: ledger.length, firstFails, bought, kinds, shop, whole: bought.filter((b) => b.row.kind === "perf" && b.whole.length) };
};

const names = (bs) => bs.map((b) => `\`${b.row.id}\``).join(", ") || "none";
/** The record's lines. */
export const shopRiskLines = (when, d = shopRisk()) => {
  const sum = (lv) => d.shop.filter((s) => s.read.level === lv).reduce((t, s) => t + s.adds, 0);
  const count = (lv) => d.shop.filter((s) => s.read.level === lv).length;
  const all = d.shop.reduce((t, s) => t + s.cost * s.n, 0);
  const sameWords = (s) => (s.row.kind === "perf"
    ? `${s.kind.rows.length} rows, ${s.kind.calls.length} calls; ${s.same.length} of the calls at ${s.sec} s`
    : `${s.kind.rows.length} rows, ${s.kind.calls.length} calls; ${s.same.length} of the rows ${band(s.row)}`);
  const hist = (k) => {
    const checks = Object.entries(k.byCheck).map(([c, n]) => `${c}: ${n}`).join("; ") || "none";
    const remade = k.remade.map((b) => `\`${b.row.id}\` (${[...new Set(b.remakes.map((r) => whyRemade(r.note)))].join("; ")})`).join("; ") || "none";
    const road = k.road.map((b) => `\`${b.row.id}\` (${b.cut ? `M29: ${b.cut.pieces.length} of its ${b.row.keep} calls held more events than asked; cut at no cost` : [...new Set(b.roads.map((r) => firstResult(r.note)))].join("; ")})`).join("; ") || "none";
    return `| ${k.key} | ${k.rows.length} | ${k.calls.length} | ${k.failed.length} (${checks}) | ${k.remade.length}: ${remade} | ${k.road.length}: ${road} |`;
  };
  return [
    "# The buy menu's rows, read before they are bought",
    "",
    `Written ${when} by \`node pipeline/sound/shop-risk.mjs\`. No call was made, no credential was read, nothing was bought, and \`sound/sounds.json\` was not changed: the build does not edit it. Nobody in the build can hear.`,
    "",
    "What is what:",
    "",
    "- MEASURED: every count of the history (rows, calls, failed checks, remakes, no-cost roads), read from `audio/LEDGER.csv` and the records in `audio/records/`; every length and every cost of a call, worked out by the buyer's own code (`callSecondsAt` of `pipeline/sound/lib/pieces.mjs`) at the measured price.",
    `- The price: ${Math.round(d.price * 100) / 100} credits a second, ${d.priceMeasured ? `MEASURED on the calls already made (the stated price is ${d.statedPrice})` : "STATED (none is measured yet)"}. A call costs its seconds times that, rounded up.`,
    "- The columns \"Risk\" and \"Why\" are a READING of the row's own words by the sound owner, by the rules under the table. It is not a measure. Whether a call trips a check is UNKNOWN until it is made.",
    "",
    "## What the rows already bought show (MEASURED)",
    "",
    "The history is the 88 rows bought before the shop; a call for a row of the shop is not counted here, so this paper does not change as the shop is bought. A new take bought on a note from Brandon (kit/addenda/012, M56) is not counted either: it is held to pass marks of its own. A \"failed\" call is one whose note in the ledger names a check not passed at its first reading. A \"no-cost road\" is a second reading or cut of a take already bought, with no call.",
    "",
    "| Kind | Bought rows | Calls | Calls that failed a check at first (which) | Rows with a remake (for which check) | Rows with a no-cost road |",
    "| --- | --- | --- | --- | --- | --- |",
    ...d.kinds.map(hist),
    "",
    `- A \`perf\` row of the shop is bought one event a call (Decision B19), so the first three lines are its history. Before B19, ${d.whole.length} \`perf\` rows were bought as whole takes (${d.whole.reduce((t, b) => t + b.whole.length, 0)} calls: ${names(d.whole)}) and ${d.whole.reduce((t, b) => t + b.whole.filter((r) => firstResult(r.note) === "separate pieces").length, 0)} of those calls failed \`separate pieces\`. No row of the shop is bought that way, so that check is not in the table below.`,
    `- Retried after a call that kept no file: ${names(d.kinds.flatMap((k) => k.retried))} (the answer came back, then the command stopped on the account read, HTTP 429; the command was mended at 1:35 AM MT). One charge of 28 credits kept no file.`,
    `- All ${d.soundCalls} sound calls of the ledger for rows that are not of the shop, by the check their note names as not passed at first: ${Object.entries(d.firstFails).map(([c, n]) => `${c} ${n}`).join("; ")}. No note names the length, the channels or clipping. \`not silent\` failed by a bound that is no longer the bound (-30 dB then, -45 dB now, M13).`,
    "- A blind description fails no take and buys no remake (addendum 009, section 6, M25). It is not a risk of credits.",
    "",
    "## The 44 rows, the worse risk first",
    "",
    "\"Calls\" is calls times credits a call. \"A remake adds\" is the credits if each call the reading names is remade once (one remake a call is the most the kit allows). Where a no-cost road stands before the remake, it says so: the road costs nothing.",
    "",
    "| # | Row | Kind, length | Calls | Bought rows of its kind | Risk | The check | Why (the row's own words against the history) | A remake adds |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...d.shop.map((s, i) => `| ${i + 1} | \`${s.row.id}\` | ${s.row.kind}${s.row.kind === "perf" ? `, ${eventKind(s.row).kind}; row ${s.row.seconds} s, keeps ${s.row.keep}` : `, ${s.row.seconds} s, ${s.row.takes} take${s.row.takes === 1 ? "" : "s"}`}${s.row.kind === "perf" ? `; a call ${s.sec} s` : ""} | ${s.n} x ${s.cost} = ${s.n * s.cost} | ${sameWords(s)} | ${LEVELS[s.read.level]} | ${s.read.check} | ${s.read.why ?? `nothing in the words is like what tripped a check before; ${s.kind.failed.length && s.row.kind !== "perf" ? "the words name one lasting sound or one event" : `0 of ${s.kind.calls.length} calls of this kind failed`}`} | ${s.read.noRemake ? "0 (no check trips; no remake is owed)" : s.read.level === "C" ? "0 looked for" : `${s.adds}${s.read.road ? " (0 if the no-cost road passes)" : ""}`} |`),
    "",
    "## The sums (MEASURED from the table)",
    "",
    `- The 44 rows: ${d.shop.reduce((t, s) => t + s.n, 0)} calls, ${all} credits.`,
    `- "likely": ${count("A")} rows; a remake of each call named adds ${sum("A")} credits.`,
    `- "may": ${count("B")} rows; a remake of each call named adds ${sum("B")} credits.`,
    `- "not seen": ${count("C")} rows; nothing looked for.`,
    `- Both together: ${sum("A") + sum("B")} credits on top of ${all}, so ${all + sum("A") + sum("B")}. If every one of the ${d.shop.reduce((t, s) => t + s.n, 0)} calls were remade once: ${all} more, ${2 * all} in all.`,
    "",
    "## The rules of the reading",
    "",
    "- likely: the row's words ask for the thing that tripped a check in a bought row of the same kind. For a `one` row: two or more short sounds with a quiet between them, or single late ticks at the end (`one sound, no hole`: a silence longer than 0.75 s between two sounding parts fails; silence is 40 dB under the take's own peak). For a loop: a level that moves (`the loop's two ends`: the first and the last second within 1 dB).",
    "- may: the words join two sounds by \"then\" or \"before\" where one of them lasts, or hold a count, or ask for small uneven events inside a loop. Bought rows with such words passed (`pour.overflow`, `liquid.thrown`, `beer.smash`, `lamp.swing` with a hole of 0.58 s) and failed (`beer.cap`).",
    "- not seen: one lasting sound or one event. Nothing of this kind tripped a check.",
    "- What the reading cannot see: whether the service makes what the words ask. `pour.stream` asked for \"a steady thin stream\" and its ends lay 2.24 and 2.97 dB apart.",
    "",
    "## What is done at a failed check (kit/12-SOUND.md, sections 4 to 6; addendum 008; the manager's call M16; Decisions B20 and B22)",
    "",
    "- A take that fails only a check of its shape (`one sound, no hole`, `the loop's two ends`) buys no remake at once (M16). The check tries its own road at no cost first: a stray tick after the main sound is trimmed with the tail (addendum 008, section 3.2); a loop is tried on its longest level stretch, crossfaded (section 3.3).",
    "- Where the road passes, the take passes and nothing more is bought. Where the loop's road finds no cut, the ledger's note says \"no cut of the take passes\" and the one remake is due.",
    "- A `one` take with a hole and no stray tick is held and the order moves on (`pipeline/sound/lib/shape.mjs`). By B22 two roads at no cost come first: the row's own number in `pipeline/sound/one-silence.json` (only where `sounds_like` names more than one sound, the one hole is no longer than 1.5 s and the blind description misses nothing), or a cut at the hole. Each needs the lead's word. Only if both fail is the one remake bought.",
    "- So \"A remake adds\" in the table is the most a row can add: the one remake of each named call, where no road at no cost mends it. No second remake: the row goes to the lead with its measure.",
    "- The words of a row are not changed by the build. A row whose words ask for what a check forbids is a question for the manager.",
    "",
  ];
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf("--out");
  const out = at > 0 ? path.resolve(process.argv[at + 1]) : path.join(root, "audio/records/SHOP-RISK.md");
  const when = new Date().toLocaleString("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" }) + " MT";
  const lines = shopRiskLines(when);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, lines.join("\n"));
  console.log(lines.join("\n"));
}
