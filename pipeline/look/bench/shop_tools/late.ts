// How late an answer to a thing of the shop starts, and what held the floor until then.
// For each event of script/shop_events.json that has a moment, its gag (src/shop/gags.ts) is played in a night
// of its own preset. Written: the tick the event was raised, the tick its moment's first line started, and
// every line of any other moment that was being said, or started, between the two (who, which moment, from
// when to when), with the events of the shop raised before it in that night.
//
//   npx tsx pipeline/look/bench/shop_tools/late.ts --out /tmp/shop_passNN [--allow-changes]
//
// It writes late.json and late.md into --out (a folder outside the repo; kit/addenda/015), with the full commit
// and the count of changed files in the tree. Nothing is drawn; no browser is opened.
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
const moments = new Map<string, { level: number; when: string; entries: { id: string; lands?: string }[] }>((json("script/moments.json").moments as { id: string; level: number; when: string; entries: { id: string; lands?: string }[] }[]).map((m) => [m.id, m]));
const hz = config.clock.tickHz;
const secs = (ticks: number) => +(ticks / hz).toFixed(2);

interface Said { id: string; moment: string; level: number | null; speaker: string; text: string; startTick: number; endTick: number }
const rows = SHOP_EVENTS.filter((row) => row.moment).map((row) => {
  const gag = SHOP_GAGS[row.event];
  const night = startNight({ preset: presetOfGag(row.event) });
  const said = new Map<string, Said>();
  for (let t = 0; t < gag.seconds * hz; t++) {
    night.engine.step(1);
    for (const l of night.engine.world.talk.speaking) {
      const key = `${l.lineId}@${l.startTick}`;
      const before = said.get(key);
      if (before) {
        before.endTick = l.endTick;
        continue;
      }
      said.set(key, { id: l.lineId, moment: l.momentId, level: moments.get(l.momentId)?.level ?? null, speaker: l.speaker, text: lines.get(l.lineId)?.text ?? "", startTick: l.startTick, endTick: l.endTick });
    }
  }
  const all = [...said.values()].sort((a, b) => a.startTick - b.startTick);
  const raisedAll = night.set.shop.dispatchedEvents();
  const own = raisedAll.find((e) => e.event === row.event) ?? null;
  const first = all.find((l) => l.moment === row.moment && (!own || l.endTick >= own.dispatchedTick)) ?? null;
  const raised = own ? own.dispatchedTick : null;
  const between = raised !== null && first ? all.filter((l) => l.moment !== row.moment && l.endTick > raised && l.startTick < first.startTick) : [];
  const lastEnd = between.length ? Math.max(...between.map((l) => l.endTick)) : null;
  return {
    event: row.event,
    moment: row.moment as string,
    level: moments.get(row.moment as string)?.level ?? null,
    firstLineLands: moments.get(row.moment as string)?.entries[0]?.lands ?? null,
    preset: presetOfGag(row.event),
    raisedTick: raised,
    firstLine: first ? { id: first.id, speaker: first.speaker, startTick: first.startTick } : null,
    secondsToTheAnswer: raised !== null && first ? secs(first.startTick - raised) : null,
    /** The lines of other moments on the floor between the use and the answer, in order. */
    heldTheFloor: between.map((l) => ({ id: l.id, moment: l.moment, level: l.level, speaker: l.speaker, text: l.text, startTick: l.startTick, endTick: l.endTick, startedAfterTheUse: raised !== null && l.startTick >= raised })),
    /** From the end of the last such line to the answer's start. */
    secondsAfterTheFloorWasFree: lastEnd !== null && first ? secs(first.startTick - lastEnd) : null,
    raisedBefore: raised === null ? [] : raisedAll.filter((e) => e.dispatchedTick <= raised && e.event !== row.event).map((e) => ({ event: e.event, tick: e.dispatchedTick })),
  };
});

const answered = rows.filter((r) => r.secondsToTheAnswer !== null);
const sorted = answered.map((r) => r.secondsToTheAnswer as number).sort((a, b) => a - b);
const summary = {
  eventsWithAMoment: rows.length,
  answered: answered.length,
  medianSeconds: sorted.length ? sorted[Math.floor(sorted.length / 2)] : null,
  longestSeconds: sorted.length ? sorted[sorted.length - 1] : null,
  within2s: sorted.filter((s) => s <= 2).length,
  within5s: sorted.filter((s) => s <= 5).length,
  over10s: sorted.filter((s) => s > 10).length,
  answeredWithNothingElseOnTheFloor: answered.filter((r) => r.heldTheFloor.length === 0).length,
  longestWithNothingElseOnTheFloor: Math.max(0, ...answered.filter((r) => r.heldTheFloor.length === 0).map((r) => r.secondsToTheAnswer as number)),
};
const record = { what: "how late the answer to each event of the shop starts in its gag's night, and the lines that held the floor until then (no browser, nothing drawn)", tool: "pipeline/look/bench/shop_tools/late.ts", commit, changes: changes.length, ...(changes.length ? { changedFiles: changes } : {}), seed: config.seed, tickHz: hz, summary };
writeFileSync(join(outDir, "late.json"), JSON.stringify({ ...record, rows }, null, 2) + "\n");

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
const md = [
  "# How late the answer to each event of the shop starts",
  "",
  `Commit ${commit}, ${changes.length} changed file(s) in the tree. Seed ${config.seed}. Made by \`${record.tool}\`.`,
  "",
  ...Object.entries(summary).map(([k, v]) => `- ${k}: ${v}`),
  "",
  "Longest first. \"On the floor\": the lines of other moments said between the use and the answer (speaker, line, moment, its level, seconds after the use it started and ended).",
  "",
  "| event | moment | level | first line lands | seconds to the answer | on the floor until then | seconds after the floor was free |",
  "|---|---|---|---|---|---|---|",
  ...[...answered]
    .sort((a, b) => (b.secondsToTheAnswer as number) - (a.secondsToTheAnswer as number))
    .map((r) => `| ${r.event} | ${r.moment} | ${r.level} | ${r.firstLineLands ?? "-"} | ${r.secondsToTheAnswer} | ${cell(r.heldTheFloor.map((l) => `${l.speaker} ${l.id} (${l.moment}, level ${l.level}) ${secs(l.startTick - (r.raisedTick as number))} to ${secs(l.endTick - (r.raisedTick as number))}: "${l.text}"`).join("; ")) || "-"} | ${r.secondsAfterTheFloorWasFree ?? "-"} |`),
  "",
];
writeFileSync(join(outDir, "late.md"), md.join("\n"));
// A record beside each file: the commit it was made from and how many files of the tree were changed (rule: none).
const made = new Date().toLocaleString("en-US", { timeZone: "America/Denver", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) + " MT";
for (const file of ["late.json", "late.md"]) writeFileSync(join(outDir, `${file}.record.json`), JSON.stringify({ made, agent: process.env.VRPOKER_AGENT ?? null, commit, changes: changes.length, tool: record.tool, seed: config.seed, what: record.what, file }, null, 2) + "\n");
console.log(JSON.stringify(summary, null, 1));
