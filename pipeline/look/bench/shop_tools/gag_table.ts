// The table of the shop's 125 events (script/shop_events.json), read from nights that are played through:
// for each event its gag (src/shop/gags.ts) is played in a night of its own preset, and what is written is
// what happened: the tick the event was raised, the lines of its moment that Talk said, and for each line
// whether a voice file of it is in public/audio/manifest.json (else it is a caption with no voice).
//
//   npx tsx pipeline/look/bench/shop_tools/gag_table.ts --out /tmp/shop_passNN [--allow-changes]
//
// It writes events.json and events.md into --out (a folder outside the repo; kit/addenda/015), with the
// full commit and the count of changed files in the tree. Nothing is drawn; no browser is opened.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { startNight } from "../../../../src/capture/worldtake";
import { config } from "../../../../src/core/config";
import { presetOfGag, SHOP_GAGS } from "../../../../src/shop/gags";
import { SHOP_EVENTS } from "../../../../src/talk/data";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const argv = process.argv.slice(2);
const flag = (name: string): string | null => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : null;
};
const out = flag("out");
if (!out) throw new Error("--out <folder outside the repo> is needed.");
const outDir = resolve(out);
if (!relative(root, outDir).startsWith("..")) throw new Error(`--out must be outside the repo (kit/addenda/015): ${outDir}`);
const git = (...a: string[]) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).trim();
const commit = git("rev-parse", "HEAD");
const changes = git("status", "--porcelain").split("\n").filter((l) => l.trim().length > 0);
if (changes.length > 0 && !argv.includes("--allow-changes")) {
  console.error(`The tree has ${changes.length} changed or untracked file(s); a proof is made from a clean commit. First: ${changes[0]}`);
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

const json = (file: string) => JSON.parse(readFileSync(join(root, file), "utf8"));
const lines = new Map<string, { text: string; speaker: string }>((json("script/lines.json") as { id: string; text: string; speaker: string }[]).map((l) => [l.id, l]));
const acts = new Map<string, string>();
for (const m of json("script/moments.json").moments as { entries: { id: string; act: string }[] }[]) for (const e of m.entries) if (e.act) acts.set(e.id, e.act);
const voiced = new Set(Object.keys(json("public/audio/manifest.json").items));
const hz = config.clock.tickHz;

interface LineRow { id: string; speaker: string; text: string; startTick: number; endTick: number; voiceFile: boolean; scriptAct: string | null }
const rows = SHOP_EVENTS.map((row) => {
  const gag = SHOP_GAGS[row.event];
  const night = startNight({ preset: presetOfGag(row.event) });
  const said = new Map<string, LineRow>();
  for (let t = 0; t < gag.seconds * hz; t++) {
    night.engine.step(1);
    for (const l of night.engine.world.talk.speaking) {
      if (!row.moment || l.momentId !== row.moment || said.has(l.lineId)) continue;
      const line = lines.get(l.lineId);
      said.set(l.lineId, { id: l.lineId, speaker: l.speaker, text: line?.text ?? "", startTick: l.startTick, endTick: l.endTick, voiceFile: voiced.has(l.lineId), scriptAct: acts.get(l.lineId) ?? null });
    }
  }
  const own = night.set.shop.dispatchedEvents().find((e) => e.event === row.event) ?? null;
  const g = night.set.shop.gag();
  const linesSaid = [...said.values()];
  return {
    event: row.event,
    when: row.when,
    man: row.man,
    moment: row.moment,
    temper: row.temper,
    gag: { preset: presetOfGag(row.event), seconds: gag.seconds, autoplay: gag.autoplay === true, presses: gag.steps.map((s) => s.press), pressesTaken: g?.done ?? 0, refused: night.set.shop.refusedPresses().length, notes: night.notes },
    raisedTick: own ? own.dispatchedTick : null,
    lines: linesSaid,
    answer: !own ? "NOT RAISED" : !row.moment ? "no moment in the script" : linesSaid.length === 0 ? "MOMENT NOT SAID" : linesSaid.every((l) => l.voiceFile) ? "said, every line with a voice file" : linesSaid.some((l) => l.voiceFile) ? "said, some lines with a voice file" : "said as captions, no voice file",
  };
});

const count = (test: (r: (typeof rows)[number]) => boolean) => rows.filter(test).length;
const allLines = rows.flatMap((r) => r.lines);
const distinct = new Map(allLines.map((l) => [l.id, l]));
const summary = {
  events: rows.length,
  raised: count((r) => r.raisedTick !== null),
  withAMoment: count((r) => r.moment !== null),
  momentSaid: count((r) => r.moment !== null && r.lines.length > 0),
  everyLineVoiced: count((r) => r.answer === "said, every line with a voice file"),
  someLinesVoiced: count((r) => r.answer === "said, some lines with a voice file"),
  captionsOnly: count((r) => r.answer === "said as captions, no voice file"),
  noMoment: count((r) => r.moment === null),
  distinctLinesSaid: distinct.size,
  distinctLinesWithAVoiceFile: [...distinct.values()].filter((l) => l.voiceFile).length,
  distinctLinesWithAnActInTheScript: [...distinct.values()].filter((l) => l.scriptAct).length,
  takeSecondsInAll: rows.reduce((s, r) => s + r.gag.seconds, 0),
};
const record = { what: "the shop's 125 events, each raised by its own gag in a night played through (no browser, nothing drawn)", tool: "pipeline/look/bench/shop_tools/gag_table.ts", commit, changes: changes.length, ...(changes.length ? { notAProof: "made with changes in the tree (--allow-changes)" } : {}), seed: config.seed, tickHz: hz, summary };
writeFileSync(join(outDir, "events.json"), JSON.stringify({ ...record, rows }, null, 2) + "\n");

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
const md = [
  "# The shop's events, each played by its gag",
  "",
  `Commit ${commit}, ${changes.length} changed file(s) in the tree. Seed ${config.seed}. Made by \`${record.tool}\`.`,
  "",
  ...Object.entries(summary).map(([k, v]) => `- ${k}: ${v}`),
  "",
  "| event | preset | raised at tick | moment | lines said (speaker, id, voice file) | answer |",
  "|---|---|---|---|---|---|",
  ...rows.map((r) => `| ${r.event} | ${r.gag.preset} | ${r.raisedTick ?? "-"} | ${r.moment ?? "-"} | ${cell(r.lines.map((l) => `${l.speaker} ${l.id} ${l.voiceFile ? "voice" : "no voice"}: "${l.text}"`).join("; ")) || "-"} | ${r.answer} |`),
  "",
];
writeFileSync(join(outDir, "events.md"), md.join("\n"));
console.log(JSON.stringify(summary, null, 1));
const bad = rows.filter((r) => r.answer === "NOT RAISED" || r.answer === "MOMENT NOT SAID" || r.gag.refused > 0 || r.gag.notes.length > 0 || r.gag.pressesTaken !== r.gag.presses.length);
if (bad.length) {
  console.error(`${bad.length} event(s) did not play whole: ${bad.map((r) => r.event).join(", ")}`);
  process.exit(1);
}
