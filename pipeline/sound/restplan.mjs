// node pipeline/sound/restplan.mjs [--write]
// The plan of the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3). No call, no key.
// Reads script/lines.json, script/moments.json, public/audio/manifest.json, audio/LEDGER.csv, the joiner's table of
// plays (pipeline/sound/rest/voice-plays-by-line.json, a copy of kit/notes/voice-plays-by-line.json of
// agent/whole-game) and the lead's list of the shop's ids (pipeline/sound/rest/shop-ids.json).
// With --write: pipeline/sound/rest/plan.json (the order) and pipeline/sound/reports/rest-plan.md (the numbers).
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { readLedger, measuredPrice, runningTotal } from "./lib/ledger.mjs";
import { REST9, SHOP_PARTS, restUnits, restWalk, shareVoiced, rest9Charged, rest9ChargedB2638, playsOf, isRest9Row } from "./lib/rest.mjs";
import { textSent } from "./lib/scene.mjs";
import { NOWORD9, firstFaults, aloneFaults, withFirst } from "./lib/noword.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const sha = (p) => createHash("sha256").update(fs.readFileSync(path.join(root, p))).digest("hex");
const mtNow = () => `${new Date().toLocaleString("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" })} MT`;

export const PLAYS = "pipeline/sound/rest/voice-plays-by-line.json";
export const SHOP = "pipeline/sound/rest/shop-ids.json";

/**
 * Everything the plan is made from, read from disk.
 *   ledgerFile: another ledger than the repo's (a dry run's own, where no call is made).
 *   unvoiced: ids read as having no voice though their files are there (a dry run plays a bought unit again).
 */
/**
 * The rows the lead ordered bought first, with the words each is sent as (pipeline/sound/rest/first.json; B582 (1),
 * B591). Read against the script; a fault in the list stops everything that reads it.
 */
export const firstRows = (lines, config = read("config/showcase.json")) => {
  const file = read(NOWORD9.file);
  const first = file.rows;
  const faults = firstFaults(first, lines, config.elevenlabs.checks.sameWords?.wordless?.syllables ?? [], file.cuesAlone?.ids ?? []);
  // The strings of the rows bought alone by the rule of B4173 (1): (i) to (iv), read against every take on record.
  faults.push(...aloneFaults(file, takeTexts(), config.elevenlabs.checks.sameWords?.wordless?.syllables ?? []));
  if (faults.length) throw new Error(`${NOWORD9.file} cannot be read: ${faults.join("; ")}`);
  return first;
};

/** What every take on record was sent as: [{ take, text }], one for each input of audio/voice/source/<take>.json. */
export const takeTexts = (dir = path.join(root, "audio/voice/source")) =>
  fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().flatMap((f) => {
    const record = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    return (record.inputs ?? []).map((i) => ({ take: record.take ?? f.replace(/\.json$/, ""), text: i.text }));
  });

/**
 * `first`: the rows that go first. Read from pipeline/sound/rest/first.json, except in a dry run (`ledgerFile`
 * given: its own ledger holds no take of them and it has no made-up answer for them), where none goes first unless given.
 */
export const restNow = ({ ledgerFile = null, unvoiced = [], first = null } = {}) => {
  const config = read("config/showcase.json");
  const script = read("script/lines.json");
  const firstList = first ?? (ledgerFile ? [] : firstRows(script, config));
  const lines = withFirst(script, firstList);
  const moments = read("script/moments.json").moments;
  const table = read(PLAYS);
  const list = read(SHOP);
  const manifest = read("public/audio/manifest.json");
  const ledger = readLedger(ledgerFile ?? path.join(root, "audio/LEDGER.csv"));
  const not = new Set(unvoiced);
  // A row has its voice when the manifest holds its id and every piece is on disk in both sets (the joiner's rule).
  const voiced = new Set(lines.filter((l) => {
    const item = manifest.items?.[l.id];
    return !not.has(l.id) && Boolean(item) && (item.pieces ?? []).length > 0 && item.pieces.every((p) => Object.values(manifest.sets).every((s) => fs.existsSync(path.join(root, "public/audio", s.dir, `${p.file}.${s.ext}`))));
  }).map((l) => l.id));
  const shop = new Set([...list.linesOfPartsGAndH, ...list.cues, ...list.linesOutsideGAndH]);
  const price = measuredPrice(ledger, "voice") ?? config.elevenlabs.statedPrices.voiceCreditsPerCharacter;
  // Rows with no word named stop-start inside their scene's take (written by `scene --rest <unit> --measure`).
  const namedFile = path.join(ledgerFile ? path.resolve(path.dirname(ledgerFile), "..") : root, "pipeline/sound/rest/not-kept-in-scene.json");
  const namedInScene = fs.existsSync(namedFile) ? JSON.parse(fs.readFileSync(namedFile, "utf8")).rows.map((r) => r.id) : [];
  const units = restUnits({ lines, moments, plays: table.rows, voiced, shop, price, maxCharacters: config.elevenlabs.dialogueMaxCharacters, first: firstList.map((r) => r.id), namedInScene });
  return { config, lines, moments, table, list, shop, voiced, ledger, price, units, first: firstList };
};

/**
 * Does the service bill the characters of the tone tags? Read from what was charged: every kept voice call of the
 * ledger whose take's record holds the texts that were sent. For each: the characters sent (tags and all), the
 * characters outside square brackets, and the charge.
 */
export const tagsBilled = (ledger) => {
  const calls = [];
  for (const r of ledger) {
    const charged = Number(r.credits_charged);
    const m = /kept (\S+)\.(wav|mp3|pcm)/.exec(r.note ?? "");
    if (r.kind !== "voice" || !(charged > 0) || !m) continue;
    const file = path.join(root, "audio/voice/source", `${m[1]}.json`);
    if (!fs.existsSync(file)) continue;
    const texts = (JSON.parse(fs.readFileSync(file, "utf8")).inputs ?? []).map((i) => String(i.text ?? ""));
    if (!texts.length) continue;
    const sent = texts.reduce((n, t) => n + t.length, 0);
    const outside = texts.reduce((n, t) => n + t.replace(/\[[^\]]*\]/g, "").trim().length, 0);
    calls.push({ id: r.row_id, take: m[1], sent, outside, charged, inLedger: Number(r.seconds_or_characters) });
  }
  const ratios = (by) => calls.filter((c) => c[by] > 0).map((c) => c.charged / c[by]);
  const span = (xs) => ({ least: Math.min(...xs), most: Math.max(...xs) });
  return {
    calls: calls.length,
    sent: calls.reduce((n, c) => n + c.sent, 0),
    outside: calls.reduce((n, c) => n + c.outside, 0),
    charged: calls.reduce((n, c) => n + c.charged, 0),
    perSent: span(ratios("sent")),
    perOutside: span(ratios("outside")),
    shareOutside: span(calls.map((c) => c.outside / c.sent)),
    asRounded044: calls.filter((c) => Math.round(c.sent * 0.44) === c.charged).length,
    ledgerCountsSent: calls.filter((c) => c.inLedger === c.sent).length,
  };
};

/** The plan as it would be written: `text` the report, `out` the plan's numbers. Reads files; writes nothing. */
export const restPlan = () => run();
const run = () => {
  const now = restNow();
  const { config, lines, table, shop, voiced, ledger, price, units } = now;
  const byId = new Map(lines.map((l) => [l.id, l]));
  const playById = new Map(table.rows.map((p) => [p.id, p]));
  const f = (x, n = 1) => Number(x).toFixed(n);
  const chars = (id) => textSent(byId.get(id)).length;
  const spoken = (id) => (byId.get(id).kind === "line" ? String(byId.get(id).spoken ?? "").length : 0);
  const voiceRow = (l) => l.kind === "line" || l.kind === "sound";
  const none = lines.filter((l) => (voiceRow(l) || l.kind === "cue") && !voiced.has(l.id));
  const sum = (rows, by) => {
    const out = new Map();
    for (const l of rows) {
      const k = by(l);
      const o = out.get(k) ?? { rows: 0, lines: 0, sounds: 0, cues: 0, spoken: 0, characters: 0 };
      o.rows++;
      o[l.kind === "line" ? "lines" : l.kind === "sound" ? "sounds" : "cues"]++;
      o.spoken += spoken(l.id);
      o.characters += chars(l.id);
      out.set(k, o);
    }
    for (const o of out.values()) o.credits = Math.ceil(o.characters * price);
    return out;
  };
  // A group that holds no row sums to noughts: the shop's last rows without a voice were bought by the lead's B2728 (2).
  const one = (rows) => sum(rows, () => "all").get("all") ?? { rows: 0, lines: 0, sounds: 0, cues: 0, spoken: 0, characters: 0, credits: 0 };
  const all = one(none);
  const byMan = sum(none, (l) => l.speaker);
  const byPart = sum(none, (l) => l.part);
  const byManPart = sum(none, (l) => `${l.speaker} ${l.part}`);
  const shopRows = none.filter((l) => shop.has(l.id));
  const shopAll = one(shopRows);
  const shopLines = one(shopRows.filter((l) => l.kind === "line"));
  const shopByPart = sum(shopRows, (l) => (SHOP_PARTS.includes(l.part) ? `part ${l.part}` : `block ${l.block}`));
  const asUnits = units.reduce((t, u) => t + u.credits, 0);
  const scenes = units.filter((u) => u.how === "scene");
  const again = scenes.reduce((t, u) => t + u.ids.filter((id) => voiced.has(id)).length, 0);
  const againCredits = scenes.reduce((t, u) => t + Math.ceil(u.ids.filter((id) => voiced.has(id)).reduce((n, id) => n + chars(id), 0) * price), 0);
  const spent = rest9Charged(ledger);
  // The takes of the lead's ruling B2638 are held by its hard stop on the whole ledger, not by this job's ceiling.
  const later = rest9ChargedB2638(ledger);
  const laterSays = later ? `, ${later} of it by the takes of the lead's ruling B2638, which its hard stop at ${REST9.b2638.budget} on the whole ledger holds and this ceiling does not` : "";
  // What the ceiling still buys is counted as the buyer's guard counts it (restbuyer.mjs): only units never bought,
  // and from what this job has been charged already. Until Dec 5, 2026, 7:42 AM MT this walk started at 0 with every
  // unit, so the table read as if 7,500 more credits were to come and every spoken row got its voice: a fault of the
  // ninth owner's, told to the lead at once. The guard itself always counted rightly.
  const boughtOnce = (key) => ledger.some((r) => isRest9Row(r) && r.row_id === key);
  const fresh = units.filter((u) => !boughtOnce(u.key));
  const once = units.filter((u) => boughtOnce(u.key));
  // Of the units bought and not kept, only those with one take so far and a second take ruled (REST9.secondNow) get
  // one more take in this pass. Until Dec 5, 2026, 8:21 AM MT the table called every one of them "one more take of
  // each", also those whose two takes were both taken (A6.53, A6.60), the ruled-out ones and those held for their
  // words: a fault of the ninth owner's, told to the lead in that mail.
  const takesOf = (key) => ledger.filter((r) => isRest9Row(r) && r.row_id === key && !/failed call|refused|thrown away|cut off/.test(String(r.note ?? ""))).length;
  const secondKeys = new Set([...REST9.secondNow.keys, ...REST9.secondNow.kit.keys]);
  const oneMore = once.filter((u) => secondKeys.has(u.key) && takesOf(u.key) < 2);
  const noMore = once.filter((u) => !oneMore.includes(u));
  const walk = restWalk(fresh, REST9.ceiling, spent);
  const toCome = walk.buy.reduce((t, u) => t + u.credits, 0);
  const rowsOf = (list) => list.reduce((t, u) => t + u.keep.length, 0);
  const creditsOf = (list) => list.reduce((t, u) => t + u.credits, 0);
  const share = (ids) => Object.fromEntries(REST9.runs.map((k) => [k, shareVoiced(table.rows, ids, k)]));
  const shareNow = share(voiced);
  const after = new Set([...voiced, ...walk.buy.flatMap((u) => u.keep)]);
  const shareAfter = share(after);
  const shareOnce = share(new Set([...voiced, ...oneMore.flatMap((u) => u.keep)]));
  const walk2 = restWalk(fresh, REST9.ceiling, spent + creditsOf(oneMore));
  const shareBoth = share(new Set([...voiced, ...walk2.buy.flatMap((u) => u.keep), ...oneMore.flatMap((u) => u.keep)]));
  const everything = new Set([...voiced, ...units.flatMap((u) => u.keep)]);
  const shareAll = share(everything);
  const pc = (x) => `${f(x * 100, 1)} in 100`;
  const shopBought = walk.buy.filter((u) => u.keep.some((id) => shop.has(id)));
  const never = none.filter((l) => REST9.runs.every((k) => (playById.get(l.id)?.playsANight?.[k] ?? 0) === 0));

  const L = [];
  L.push("# The lines without a voice: the plan, with no call made");
  L.push("");
  L.push(`Written ${mtNow()} by \`node pipeline/sound/restplan.mjs --write\` (kit/notes/brief-sound-ninth-owner.md, Job 3). Every number here is MEASURED on the files named unless it is labelled otherwise. Nobody has heard a voice.`);
  L.push("");
  L.push("## What it is counted from");
  L.push("");
  L.push(`- \`script/lines.json\` (sha256 ${sha("script/lines.json").slice(0, 16)}): ${lines.length} rows; ${lines.filter(voiceRow).length} voice rows (kinds \`line\` and \`sound\`) and ${lines.filter((l) => l.kind === "cue").length} cues.`);
  L.push(`- \`public/audio/manifest.json\` (sha256 ${sha("public/audio/manifest.json").slice(0, 16)}): ${lines.filter((l) => voiceRow(l) && voiced.has(l.id)).length} voice rows and ${lines.filter((l) => l.kind === "cue" && voiced.has(l.id)).length} cues have their shipped file in both sets.`);
  L.push(`- The joiner's table of plays, \`${PLAYS}\` (sha256 ${sha(PLAYS).slice(0, 16)}; a copy of \`kit/notes/voice-plays-by-line.json\` of \`agent/whole-game\`, made ${table.made} by ${table.by} at commit ${table.commit}): ${table.nights} nights on paper for each of three kinds of night, \`first\` (${f(table.runs.first.playsANight, 1)} spoken rows a night), \`later\` (${f(table.runs.later.playsANight, 1)}) and \`doing\` (${f(table.runs.doing.playsANight, 1)}). STATED by the joiner; not run again here. The table's own \`script/lines.json\` is ${table.sources["script/lines.json"] === sha("script/lines.json") ? "the same file as this tree's (sha256 equal)" : "NOT this tree's file (sha256 differs)"}.`);
  L.push(`- The lead's list of the shop's ids, \`${SHOP}\`: ${shop.size} ids, ${[...shop].filter((id) => !byId.has(id)).length} of them not in \`script/lines.json\`, ${[...shop].filter((id) => voiced.has(id)).length} of them with a voice already.`);
  L.push(`- The price: ${f(price, 4)} credits a character, the ledger's own (\`audio/LEDGER.csv\`: every kept voice call's charge over its characters). A call is planned at its characters times that, rounded up.`);
  L.push("");
  L.push("## Does the service bill the tags' characters");
  L.push("");
  const t = tagsBilled(ledger);
  L.push(`Yes: the tags' characters are billed like any other. MEASURED on the ${t.calls} kept voice calls of the ledger whose take's record holds the texts sent (${t.sent} characters sent, ${t.outside} of them outside square brackets, ${t.charged} credits charged). The charge over the characters sent, tags and all, lies between ${f(t.perSent.least, 3)} and ${f(t.perSent.most, 3)} on every call, while the share of a call's characters that lie outside the brackets runs from ${f(t.shareOutside.least * 100, 0)} to ${f(t.shareOutside.most * 100, 0)} in 100; the charge over the characters outside the brackets alone runs from ${f(t.perOutside.least, 3)} to ${f(t.perOutside.most, 3)}. On ${t.asRounded044} of the ${t.calls} calls the charge is the characters sent times 0.44, rounded to the nearest credit. How the service counts is not STATED anywhere this owner read; this is what its charges show.`);
  L.push("");
  L.push("## Every row without a voice, each counted alone");
  L.push("");
  L.push(`${all.rows} rows: ${all.lines} lines, ${all.sounds} wordless sounds and ${all.cues} cues. ${all.spoken} characters spoken, ${all.characters} sent with the tone tags (a wordless row is sent as its text in brackets and \`${" ..."}\`). **${all.credits} credits** at the ledger's price. The ledger stands at ${runningTotal(ledger)} of ${config.elevenlabs.cap}: ${config.elevenlabs.cap - runningTotal(ledger)} are left.`);
  L.push("");
  const table_ = (title, map, keys) => {
    L.push(`| ${title} | rows | lines | sounds | cues | characters spoken | characters sent | credits |`);
    L.push("| --- | --- | --- | --- | --- | --- | --- | --- |");
    for (const k of keys) {
      const o = map.get(k);
      if (o) L.push(`| ${k} | ${o.rows} | ${o.lines} | ${o.sounds} | ${o.cues} | ${o.spoken} | ${o.characters} | ${o.credits} |`);
    }
    L.push("");
  };
  const men = ["Sal", "Vince", "Donnie"];
  const parts = [...new Set(lines.map((l) => l.part))].sort();
  table_("man", byMan, men);
  table_("part", byPart, parts);
  table_("man and part", byManPart, men.flatMap((m) => parts.map((p) => `${m} ${p}`)));
  L.push("The credits of a table's rows do not add up to the line above it to the credit: each is rounded up alone.");
  L.push("");
  L.push("## The shop's rows on the lead's list");
  L.push("");
  L.push(`${shopAll.rows} rows without a voice: ${shopAll.lines} lines and ${shopAll.cues} cues. The ${shopLines.rows} lines: ${shopLines.spoken} characters spoken, ${shopLines.characters} with tags, **${shopLines.credits} credits**. With the ${shopAll.cues} cues: ${shopAll.characters} characters sent, **${shopAll.credits} credits**.`);
  L.push("");
  table_("where", shopByPart, [...shopByPart.keys()].sort());
  L.push("## Bought as the kit's method has it");
  L.push("");
  L.push(`A row of a \`sequence\` moment is made in one scene with every row of its moment, the rows that have a voice too, so that the men answer each other in one performance (kit/11-TALK.md, section 7). A moment that answers a row is one scene: the row answered, then the moment's replies in the script's order. Every other row is made alone. That gives ${units.length} units: ${scenes.length} scenes and ${units.length - scenes.length} lines alone, **${asUnits} credits** for all of them. ${again} rows that have a voice are sent again inside ${scenes.filter((u) => u.ids.some((id) => voiced.has(id))).length} of those scenes (${againCredits} credits of the sum); their shipped files are not changed.`);
  L.push("");
  L.push(`Held, and bought by no command: ${units.filter((u) => u.held.length).length} units${units.filter((u) => u.held.length).length ? ` (${units.filter((u) => u.held.length).map((u) => `${u.key}: ${u.held.join("; ")}`).join(" | ")})` : ""}.`);
  L.push("");
  L.push(`Rows without a voice that no night of the table speaks (0 plays in all three kinds of night): ${never.length} of ${all.rows}, ${Math.ceil(never.reduce((t, l) => t + chars(l.id), 0) * price)} credits counted alone.`);
  L.push("");
  L.push("## The order, and what the ceiling buys");
  L.push("");
  L.push(`The order (the lead's mail B766 (2), Dec 5, 2026, 7:43 AM MT): a unit stands by its own plays in a night for each credit of its whole call, the plays of the rows it gives a voice over the call's credits; the most first. Before that mail a unit stood at the place of its most played row, by that row alone. \"Plays in a night\" is the mean of the table's three kinds of night, each counted alike. That weighting is this owner's choice: the table gives three nights and the brief names one number. The shop's rows are spoken only in the \`doing\` night.`);
  L.push("");
  L.push(`| | units | rows given a voice | credits planned | share of a night's spoken rows with a voice: first | later | doing |`);
  L.push("| --- | --- | --- | --- | --- | --- | --- |");
  L.push(`| today | | ${voiced.size} | | ${pc(shareNow.first.share)} | ${pc(shareNow.later.share)} | ${pc(shareNow.doing.share)} |`);
  L.push(`| the first takes still to come under the ceiling of ${REST9.ceiling} (${spent} charged so far${laterSays}) | ${walk.buy.length} | ${rowsOf(walk.buy)} | ${toCome}, ending at ${walk.credits} | ${pc(shareAfter.first.share)} | ${pc(shareAfter.later.share)} | ${pc(shareAfter.doing.share)} |`);
  L.push(`| first takes a night speaks that do not fit under the ceiling | ${walk.over.length} | ${rowsOf(walk.over)} | ${creditsOf(walk.over)} | | | |`);
  L.push(`| bought once and not kept, its one second take ruled and still to come (inside the ceiling; the lead's mails B766, B777, B778): if every one passed | ${oneMore.length} | ${rowsOf(oneMore)} | ${creditsOf(oneMore)} | ${pc(shareOnce.first.share)} | ${pc(shareOnce.later.share)} | ${pc(shareOnce.doing.share)} |`);
  L.push(`| the first takes the ceiling buys once those second takes are bought first, as the buyer buys them (${spent} charged + ${creditsOf(oneMore)}): ${walk2.buy.map((u) => u.key).join(", ") || "none"} | ${walk2.buy.length} | ${rowsOf(walk2.buy)} | ${creditsOf(walk2.buy)}, ending at ${walk2.credits} | ${pc(shareBoth.first.share)} | ${pc(shareBoth.later.share)} | ${pc(shareBoth.doing.share)} |`);
  L.push(`| bought and not kept, no further take in this pass (both takes taken, or ruled out by the lead, or passed and held for its words, or measured again at no call): ${noMore.map((u) => u.key).join(", ") || "none"} | ${noMore.length} | ${rowsOf(noMore)} | ${creditsOf(noMore)} if bought again, which nothing here plans | | | |`);
  L.push(`| every unit bought | ${units.length} | ${units.reduce((t, u) => t + u.keep.length, 0)} | ${asUnits} | ${pc(shareAll.first.share)} | ${pc(shareAll.later.share)} | ${pc(shareAll.doing.share)} |`);
  L.push("");
  L.push(`A share is the plays of rows with a voice over all plays of a night, by the table, over its voice rows (kinds \`line\` and \`sound\`), as the joiner's own sums count it; cues are left out. It is a plan: a take that misses a check ships nothing and lowers it. Still to come inside the ceiling: ${walk.buy.filter((u) => u.how === "scene").length} scenes and ${walk.buy.filter((u) => u.how === "line").length} lines alone; ${shopBought.length} units hold a row of the lead's shop list (${shopBought.reduce((t, u) => t + u.keep.filter((id) => shop.has(id)).length, 0)} of its ${shopAll.rows} rows). Already charged to this job: ${spent} credits. Bought once and not kept: ${once.map((u) => `${u.key} ${u.credits}`).join("; ") || "none"}. A unit that no night of the table speaks (${walk.unplayed.length} units, ${walk.unplayed.reduce((t, u) => t + u.credits, 0)} credits) is not bought inside a ceiling.`);
  L.push("");
  L.push("## The rows with no word that go first");
  L.push("");
  L.push(`The lead's mails B582 (1) and B591 (Dec 5, 2026): the rows with no word that a man's body laughs to are bought first, alone, on \`eleven_v4\`, Donnie's five, then Sal's five and Vince's one, each named listen-first, none called by a kind of sound in a report until Brandon has heard it. The joiner's table gives every one of them 0 plays (it counts spoken rows), so none of them moves a share below. The words each is sent as stand in \`${NOWORD9.file}\`; the script is not touched. A take that reads as separate bursts with pauses (a silence of ${NOWORD9.pauseSeconds} s or more between two bursts, as Vince's old cut has) misses a check and is not kept without its one second take.`);
  L.push("");
  L.push("| # | row | man | has its file | characters sent | credits planned | sent as |");
  L.push("| --- | --- | --- | --- | --- | --- | --- |");
  now.first.forEach((r, i) => L.push(`| ${i + 1} | ${r.id} | ${r.man} | ${voiced.has(r.id) ? "yes" : "no"} | ${r.sentAs.length} | ${Math.ceil(r.sentAs.length * price)} | \`${r.sentAs}\` |`));
  L.push("");
  L.push(`All ${now.first.length}: ${now.first.reduce((t, r) => t + r.sentAs.length, 0)} characters, **${now.first.reduce((t, r) => t + Math.ceil(r.sentAs.length * price), 0)} credits planned** (each call rounded up alone), inside the job's ceiling of ${REST9.ceiling}.`);
  L.push("");
  L.push("## The first 40 units of the order");
  L.push("");
  L.push("| # | unit | made as | rows kept | characters | credits | plays a night (mean) | plays for each credit of the unit |");
  L.push("| --- | --- | --- | --- | --- | --- | --- | --- |");
  units.filter((u) => !u.held.length).slice(0, 40).forEach((u, i) => L.push(`| ${i + 1} | ${u.key} | ${u.how}${u.how === "scene" ? ` of ${u.ids.length}` : ""} | ${u.keep.join(" ")} | ${u.characters} | ${u.credits} | ${f(u.plays, 3)} | ${f(u.perCredit, 4)} |`));
  L.push("");
  const text = L.join("\n");
  const out = {
    what: "The order of buying for the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3). Written by node pipeline/sound/restplan.mjs --write; no call.",
    written: mtNow(),
    price,
    ceiling: REST9.ceiling,
    sources: { "script/lines.json": sha("script/lines.json"), "script/moments.json": sha("script/moments.json"), "public/audio/manifest.json": sha("public/audio/manifest.json"), [PLAYS]: sha(PLAYS), [SHOP]: sha(SHOP) },
    sums: { none: all, byMan: Object.fromEntries(byMan), byPart: Object.fromEntries(byPart), shop: shopAll, shopLines, asUnits, units: units.length, scenes: scenes.length },
    share: { today: shareNow, afterCeiling: shareAfter, boughtOnceIfPassed: shareOnce, everything: shareAll },
    insideTheCeiling: { charged: spent, chargedOnB2638: later, units: walk.buy.length, rows: rowsOf(walk.buy), creditsToCome: toCome, endsAt: walk.credits },
    pastTheCeiling: { units: walk.over.length, rows: rowsOf(walk.over), credits: creditsOf(walk.over) },
    boughtOnceNotKept: { units: once.map((u) => u.key), rows: rowsOf(once), credits: creditsOf(once), oneMoreTake: { units: oneMore.map((u) => u.key), rows: rowsOf(oneMore), credits: creditsOf(oneMore) }, noMoreTake: { units: noMore.map((u) => u.key), rows: rowsOf(noMore), credits: creditsOf(noMore) } },
    afterSecondTakes: { units: walk2.buy.map((u) => u.key), rows: rowsOf(walk2.buy), credits: creditsOf(walk2.buy), endsAt: walk2.credits, share: shareBoth },
    units: units.map((u, i) => ({ n: i + 1, ...u, plays: Math.round(u.plays * 1e4) / 1e4, place: Math.round(u.place * 1e6) / 1e6, perCredit: Math.round(u.perCredit * 1e6) / 1e6 })),
  };
  return { text, out, now };
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const { text, out } = run();
  if (process.argv.includes("--write")) {
    fs.writeFileSync(path.join(root, "pipeline/sound/rest/plan.json"), JSON.stringify(out, null, 1) + "\n");
    fs.writeFileSync(path.join(root, "pipeline/sound/reports/rest-plan.md"), text + "\n");
    console.log("Wrote pipeline/sound/rest/plan.json and pipeline/sound/reports/rest-plan.md");
  }
  console.log(text);
}
