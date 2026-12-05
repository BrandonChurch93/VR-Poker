#!/usr/bin/env node
// How often each line of script/lines.json is spoken (the lead's ruling B448, 6). No paid call; no code of the game changed.
//   node kit/notes/voice-plays-by-line.mjs [--nights 200] [--from 1]
// Run from the repository's root. Writes kit/notes/voice-plays-by-line.json and kit/notes/voice-plays-by-line.md.
//
// Three runs, each over the same seeds (--from .. --from + --nights - 1):
//   first   the game's own night on paper (src/game/night.ts, runNight: real poker, the seeded made-up player) with the
//           talk joined as its hook (src/talk/adapter.ts, talkForANight), a first night on the device.
//   later   the night after it: seed 10000 + seed, night number 2, with the talk's memory as the first night left it
//           and lastNightBust as the first night ended.
//   doing   the talk's own scripted table (src/talk/paper-night.ts, playPaperNight): no real poker; the player also
//           does things in the room and at the buy menu, picked by the generator (4 a minute; 20 hands; the ending by
//           seed % 3). Its counts say which lines only play when the player does something; how often is the
//           generator's choice, not a visitor's.
// A play is a row the talk answered with as "line" or "sound" (a wordless sound of a man). A "cue" row is counted on
// its own row and kept out of the sums (it is a wordless sound set by the script after a line; its row names the
// sound row it sounds). "act" (the act without a word) and "stop" are not counted. A row has its voice today when public/audio/manifest.json holds its id and
// every piece is on disk in both sets.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { register } from "tsx/esm/api";

const root = process.cwd();
const at = (...p) => resolve(root, ...p);
const argv = process.argv.slice(2);
const flag = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? Number(argv[i + 1]) : fallback; };
const NIGHTS = flag("nights", 200);
const FROM = flag("from", 1);
register();
const load = (...p) => import(pathToFileURL(at(...p)).href);
const { runNight } = await load("src", "game", "night.ts");
const { talkForANight } = await load("src", "talk", "adapter.ts");
const { playPaperNight } = await load("src", "talk", "paper-night.ts");
const lines = JSON.parse(readFileSync(at("script", "lines.json"), "utf8"));
const manifest = JSON.parse(readFileSync(at("public", "audio", "manifest.json"), "utf8"));
const hasVoice = (id) => {
  const item = manifest.items[id];
  if (!item || !item.pieces?.length) return false;
  return item.pieces.every((p) => Object.values(manifest.sets).every((s) => existsSync(at("public", "audio", s.dir, `${p.file}.${s.ext}`))));
};

const RUNS = ["first", "later", "doing"];
const rows = new Map(lines.map((l) => [l.id, { id: l.id, speaker: l.speaker, kind: l.kind, block: l.block, when: l.when, spoken: l.spoken, charsSpoken: (l.spoken ?? "").length, charsWithTags: (l.v4 ?? l.spoken ?? "").length, voiceToday: hasVoice(l.id), ...(l.sound_id ? { soundsTheRow: l.sound_id } : {}), plays: { first: 0, later: 0, doing: 0 }, nights: { first: 0, later: 0, doing: 0 } }]));
const facts = { first: { nights: 0, hands: 0, minutes: 0, ends: {}, plays: 0, cues: 0, unknown: 0 }, later: { nights: 0, hands: 0, minutes: 0, ends: {}, plays: 0, cues: 0, unknown: 0 }, doing: { nights: 0, hands: 0, minutes: 0, ends: {}, plays: 0, cues: 0, unknown: 0 } };
const count = (run, said) => {
  const seen = new Set();
  for (const s of said) {
    if (!s.lineId || (s.what !== "line" && s.what !== "sound" && s.what !== "cue")) continue;
    const r = rows.get(s.lineId);
    if (!r) { facts[run].unknown++; continue; }
    r.plays[run]++;
    if (s.what === "cue") facts[run].cues++;
    else facts[run].plays++;
    seen.add(s.lineId);
  }
  for (const id of seen) rows.get(id).nights[run]++;
  facts[run].nights++;
};
const hz = JSON.parse(readFileSync(at("config", "showcase.json"), "utf8")).clock.tickHz;
const started = performance.now();
for (let seed = FROM; seed < FROM + NIGHTS; seed++) {
  const hook1 = talkForANight({ seed });
  const n1 = runNight({ seed, hook: hook1 });
  count("first", hook1.takeSaid());
  facts.first.hands += n1.handsPlayed; facts.first.minutes += n1.seconds / 60; facts.first.ends[n1.endReason] = (facts.first.ends[n1.endReason] ?? 0) + 1;
  const bust = n1.endReason !== "left";
  const hook2 = talkForANight({ seed: 10000 + seed, memory: { ...hook1.memory(), lastNightBust: bust } });
  const n2 = runNight({ seed: 10000 + seed, hook: hook2, nightNumber: 2, lastNightBust: bust });
  count("later", hook2.takeSaid());
  facts.later.hands += n2.handsPlayed; facts.later.minutes += n2.seconds / 60; facts.later.ends[n2.endReason] = (facts.later.ends[n2.endReason] ?? 0) + 1;
  const ending = ["bust", "leaves", "keeps_keys"][seed % 3];
  const p = playPaperNight({ seed, hands: 20, foolingPerMinute: 4, ending });
  count("doing", p.said);
  const lastTick = p.said.reduce((m, s) => Math.max(m, s.endTick ?? s.tick), 0);
  facts.doing.hands += 20; facts.doing.minutes += lastTick / hz / 60; facts.doing.ends[ending] = (facts.doing.ends[ending] ?? 0) + 1;
}
const seconds = (performance.now() - started) / 1000;

const MEN = ["Sal", "Vince", "Donnie"];
const voiceRows = [...rows.values()].filter((r) => r.kind !== "cue");
const sums = {};
for (const run of RUNS) {
  sums[run] = {};
  for (const who of [...MEN, "all"]) {
    const mine = voiceRows.filter((r) => who === "all" || r.speaker === who);
    const plays = mine.reduce((n, r) => n + r.plays[run], 0);
    const voiced = mine.filter((r) => r.voiceToday).reduce((n, r) => n + r.plays[run], 0);
    sums[run][who] = { rows: mine.length, rowsWithVoice: mine.filter((r) => r.voiceToday).length, rowsThatPlayed: mine.filter((r) => r.plays[run] > 0).length, playsANight: plays / NIGHTS, playsWithVoiceANight: voiced / NIGHTS, shareWithVoice: plays ? voiced / plays : null };
  }
}
const table = [...rows.values()].map((r) => ({ ...r, playsANight: Object.fromEntries(RUNS.map((k) => [k, r.plays[k] / NIGHTS])), shareOfNights: Object.fromEntries(RUNS.map((k) => [k, r.nights[k] / NIGHTS])) }));
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).trim();
const sha = (f) => createHash("sha256").update(readFileSync(at(f))).digest("hex");
const out = {
  what: "How often each row of script/lines.json is spoken, over seeded nights on paper (B448, 6)",
  commit: git("rev-parse", "HEAD"),
  changesInTheTree: git("status", "--porcelain").split("\n").filter(Boolean),
  made: new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date()) + " MT",
  by: process.env.VRPOKER_AGENT || "unknown",
  seeds: { first: `${FROM} to ${FROM + NIGHTS - 1}`, later: `${10000 + FROM} to ${10000 + FROM + NIGHTS - 1}`, doing: `${FROM} to ${FROM + NIGHTS - 1}` },
  nights: NIGHTS,
  secondsToMake: Number(seconds.toFixed(1)),
  sources: { "script/lines.json": sha("script/lines.json"), "public/audio/manifest.json": sha("public/audio/manifest.json") },
  runs: Object.fromEntries(RUNS.map((k) => [k, { nights: facts[k].nights, handsANight: facts[k].hands / NIGHTS, minutesANight: facts[k].minutes / NIGHTS, ends: facts[k].ends, playsANight: facts[k].plays / NIGHTS, cuesANight: facts[k].cues / NIGHTS, saidWithAnIdThatIsNoRow: facts[k].unknown }])),
  sums,
  rows: table,
};
writeFileSync(at("kit", "notes", "voice-plays-by-line.json"), JSON.stringify({ ...out, rows: undefined }, null, 1).replace(/\n}$/, ',\n "rows": [\n' + table.map((r) => "  " + JSON.stringify(r)).join(",\n") + "\n ]\n}\n"));

// ---- the page ----
const n1 = (x) => x.toFixed(1);
const n2 = (x) => x.toFixed(2);
const pc = (x) => (x == null ? "none played" : (100 * x).toFixed(1) + "%");
const cell = (t) => String(t).replace(/\|/g, "/").replace(/\n/g, " ");
const md = [];
md.push("# How often each line is spoken, and how much of a night has a voice today");
md.push("");
md.push(`MADE BY A TOOL: \`node kit/notes/voice-plays-by-line.mjs --nights ${NIGHTS} --from ${FROM}\`, on the tree \`${out.commit}\`${out.changesInTheTree.length ? " with these files not in the commit: " + out.changesInTheTree.map((l) => "`" + l.trim() + "`").join(", ") : ""}, ${out.made}, by ${out.by}, in ${n1(seconds)} s. Every number here is MEASURED by that run (counted, not heard). The whole table, one row for each of the ${rows.size} rows of \`script/lines.json\`, is \`kit/notes/voice-plays-by-line.json\`.`);
md.push("");
md.push("## The three runs");
md.push("");
md.push("| run | what plays it | seeds | hands a night | minutes a night | how the nights ended | lines and sounds spoken a night |");
md.push("|---|---|---|---|---|---|---|");
const what = { first: "the game's night on paper (`runNight`: real poker, the seeded made-up player) with the talk joined as its hook; a first night", later: "the same, the night after: night number 2, the talk's memory as the first night left it", doing: "the talk's own scripted table (`playPaperNight`: no real poker), 20 hands, the player doing things in the room and at the buy menu 4 times a minute, picked by the generator" };
for (const k of RUNS) md.push(`| ${k} | ${what[k]} | ${out.seeds[k]} | ${n1(out.runs[k].handsANight)} | ${n1(out.runs[k].minutesANight)} | ${Object.entries(out.runs[k].ends).map(([e, c]) => `${e} ${c}`).join(", ")} | ${n1(out.runs[k].playsANight)} |`);
md.push("");
md.push("- A play is a row the talk answered with as a line or as a man's wordless sound. Acts without a word and stops are not counted.");
md.push(`- The ${lines.filter((l) => l.kind === "cue").length} cue rows (a wordless sound the script sets after a line; each names the sound row it sounds) are counted on their own rows in the JSON and kept out of every sum here. Cues a night: ${RUNS.map((k) => `${k} ${n1(out.runs[k].cuesANight)}`).join(", ")}. Cue rows with their own file today: ${lines.filter((l) => l.kind === "cue" && hasVoice(l.id)).map((l) => l.id).join(", ") || "none"}. Of the sound rows the cues name (${[...new Set(lines.filter((l) => l.sound_id).map((l) => l.sound_id))].join(", ")}), with a voice today: ${[...new Set(lines.filter((l) => l.sound_id).map((l) => l.sound_id))].filter((id) => hasVoice(id)).length}.`);
md.push("- The game's night on paper DOES speak the talk's lines when the talk is joined as its hook (`npm run night -- --hook src/talk/hook.ts` is the same join). What it does not hold: its made-up player only plays his cards. He buys nothing, touches nothing in the room, looks at nobody, and no siren comes (the siren is the room's schedule, in the engine). So in `first` and `later` no line plays that answers such a thing.");
md.push("- `doing` is the only run here in which those lines play. How often they play there is the generator's choice (4 things a minute, each kind as likely as the next), not what a visitor does: read its numbers as \"can play\", not as \"plays this often\". A run that would give a visitor's numbers needs a script of what a visitor does at the table; none exists in the tree (UNKNOWN).");
md.push("- Lengths: no voice file's length was given to the talk; every line lasts its silent length. Every line counts as loaded.");
md.push("");
md.push("## Of all the lines spoken in a night, the share that has a voice today");
md.push("");
md.push("| run | man | rows | rows with a voice today | rows that played at least once in the run | spoken a night | of them with a voice | share with a voice |");
md.push("|---|---|---|---|---|---|---|---|");
for (const k of RUNS) for (const who of [...MEN, "all"]) { const s = sums[k][who]; md.push(`| ${k} | ${who} | ${s.rows} | ${s.rowsWithVoice} | ${s.rowsThatPlayed} | ${n1(s.playsANight)} | ${n1(s.playsWithVoiceANight)} | ${pc(s.shareWithVoice)} |`); }
md.push("");
const never = voiceRows.filter((r) => RUNS.every((k) => r.plays[k] === 0));
const onlyDoing = voiceRows.filter((r) => r.plays.first === 0 && r.plays.later === 0 && r.plays.doing > 0);
md.push(`- Rows (not cues) that played in no run: ${never.length}${never.length ? ` (${never.slice(0, 40).map((r) => r.id).join(", ")}${never.length > 40 ? ", ..." : ""})` : ""}.`);
md.push(`- Rows that played only in \`doing\` (they answer something the player does, a buy, or a siren): ${onlyDoing.length}; ${onlyDoing.filter((r) => r.voiceToday).length} of them have a voice today.`);
md.push("");
const rank = (key, title, note) => {
  const list = voiceRows.filter((r) => !r.voiceToday && r.plays[key] > 0).sort((a, b) => b.plays[key] - a.plays[key] || a.id.localeCompare(b.id)).slice(0, 60);
  const chars = list.reduce((n, r) => n + r.charsSpoken, 0), tagged = list.reduce((n, r) => n + r.charsWithTags, 0);
  const playsAll = voiceRows.reduce((n, r) => n + r.plays[key], 0), have = voiceRows.filter((r) => r.voiceToday).reduce((n, r) => n + r.plays[key], 0), add = list.reduce((n, r) => n + r.plays[key], 0);
  md.push(`## ${title}`);
  md.push("");
  md.push(`${note} These ${list.length} rows: ${chars} characters spoken, ${tagged} with their tone tags. With them voiced, the share of a night's spoken lines with a voice in this run would go from ${pc(playsAll ? have / playsAll : null)} to ${pc(playsAll ? (have + add) / playsAll : null)} (counted, the same plays).`);
  md.push("");
  md.push("| # | id | man | kind | plays a night: first | later | doing | share of nights with it: first | later | doing | chars spoken | with tags | the words |");
  md.push("|---|---|---|---|---|---|---|---|---|---|---|---|---|");
  list.forEach((r, i) => md.push(`| ${i + 1} | ${r.id} | ${r.speaker} | ${r.kind} | ${n2(r.plays.first / NIGHTS)} | ${n2(r.plays.later / NIGHTS)} | ${n2(r.plays.doing / NIGHTS)} | ${pc(r.nights.first / NIGHTS)} | ${pc(r.nights.later / NIGHTS)} | ${pc(r.nights.doing / NIGHTS)} | ${r.charsSpoken} | ${r.charsWithTags} | ${cell(r.spoken || "(wordless)")} |`));
  md.push("");
};
rank("first", "The 60 lines without a voice that play most: a first night of cards", "Ranked by plays a night in `first` (ties by id).");
rank("later", "The 60 that play most the night after", "Ranked by plays a night in `later`.");
rank("doing", "The 60 that play most when the player does things (the generator's choice of things)", "Ranked by plays a night in `doing`; see the warning above on what this run's numbers mean.");
const noVoice = voiceRows.filter((r) => !r.voiceToday);
md.push("## Every row without a voice, summed");
md.push("");
md.push(`${noVoice.length} rows (not cues) have no voice today: ${noVoice.reduce((n, r) => n + r.charsSpoken, 0)} characters spoken, ${noVoice.reduce((n, r) => n + r.charsWithTags, 0)} with their tone tags. By man: ${MEN.map((m) => { const l = noVoice.filter((r) => r.speaker === m); return `${m} ${l.length} rows, ${l.reduce((n, r) => n + r.charsSpoken, 0)} spoken, ${l.reduce((n, r) => n + r.charsWithTags, 0)} with tags`; }).join("; ")}. What a character costs is not in the tree's data read by this tool (UNKNOWN here).`);
md.push("");
writeFileSync(at("kit", "notes", "voice-plays-by-line.md"), md.join("\n"));
console.log(`voice-plays-by-line: ${NIGHTS} nights a run in ${n1(seconds)} s. first: ${n1(out.runs.first.playsANight)} spoken a night, ${pc(sums.first.all.shareWithVoice)} with a voice; later ${pc(sums.later.all.shareWithVoice)}; doing ${pc(sums.doing.all.shareWithVoice)}.`);
