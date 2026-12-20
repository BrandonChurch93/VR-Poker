import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { routes } from "./rows.mjs";

const subject = readFileSync("kit/02-SUBJECT.md", "utf8")
  .split("### What the player can do, and what they notice")[1].split("Whether or not")[0];
const subjects = subject.split("\n").filter(s => s.startsWith("| ")).slice(2)
  .map(s => s.split("|").slice(1, 3).map(x => x.trim()));
const script = new Map(JSON.parse(readFileSync("script/lines.json", "utf8")).map(l => [l.id, l]));
const drivers = ["mouse", "scripted"];
const yn = b => b ? "YES" : "NO";
const codes = Object.keys(routes);
if (subjects.length !== codes.length || codes.length !== 28 ||
  codes.some((code, i) => i < 26 ? subjects[i][1].split(",")[0] !== code :
    !subjects[i][0].startsWith(i === 26 ? "Buys something" : "Puts his hands")))
  throw Error("Kit rows changed: review the crosswalk");

function collect(suites, route, driver) {
  const matches = [], issues = [];
  const suite = suites.get(route.file);
  const tests = suite?.assertionResults.filter(t => route.title.test(t.title)) ?? [];
  if (!tests.length) issues.push("No matching test");
  for (const test of tests) {
    if (test.status !== "passed") {
      issues.push(test.title + ": " + test.status);
      continue;
    }
    if (!test.meta.sessions?.length) issues.push("No session: " + test.title);
    for (const session of test.meta.sessions ?? []) {
      const lines = [];
      for (const l of session.lines) {
        if (l.driver !== driver || !route.ids.includes(l.id)) continue;
        if (script.get(l.id)?.speaker !== l.speaker || !Number.isInteger(l.cause) || l.cause < 0 ||
          l.cause > l.start || l.start !== l.tick || l.end <= l.start || !l.ticks) {
          issues.push("Inconsistent start " + l.id + " in " + test.title);
          continue;
        }
        const full = l.ticks === l.end - l.start && session.until >= l.end &&
          l.cut === null && !l.unloaded && l.play;
        lines.push({ ...l, full });
      }
      if (lines.length) matches.push({ title: test.title, mode: session.mode, seed: session.seed,
        until: session.until, sources: session.sources, lines });
    }
  }
  const starts = [...new Set(matches.flatMap(m => m.lines.map(l => l.id)))];
  const full = [...new Set(matches.flatMap(m => m.lines.filter(l => l.full).map(l => l.id)))];
  return { start: yn(starts.length), full: yn(full.length), starts, complete: full,
    how: route.how, file: route.file, matches, issues };
}

export function report(raw, commit) {
  const suites = new Map(raw.testResults.map(s => [relative(process.cwd(), s.name), s]));
  const rows = codes.map((code, i) => ({
    code, subject: subjects[i][0], ...Object.fromEntries(drivers.map(d => [d, collect(suites, routes[code][d], d)])),
  }));
  const counts = {};
  for (const key of ["start", "full"]) {
    const count = ds => rows.filter(r => ds.every(d => r[d][key] === "YES")).length;
    counts[key] = { mouse: count(["mouse"]), scripted: count(["scripted"]), both: count(drivers) };
  }
  const summary = { commit, passed: raw.numPassedTests, failed: raw.numFailedTests, counts, rows };
  const cell = c => c.start + " " + c.starts.join(", ") + " / " + c.full + " " + c.complete.join(", ");
  const md = [
    "# QA 5: hand responses", "",
    "MEASURED at " + commit + " via Node, not a hosted page, headset, listening check or QA signoff.",
    "Vitest: " + summary.passed + " passed, " + summary.failed + " failed. The JSON preserves session, title, seed, mode, cause, start, end, ticks, cut and sound request.", "",
    "Each cell: started IDs / full IDs. YES needs one matching line for a representative action in a passing case, not every variant of a compound row. Full means one such line was observed for its entire speaking interval, uncut, with a non-silent play request; not necessarily a whole conversation. NO means insufficient observation, not necessarily a defect.", "",
    ...Object.entries(counts).map(([k, v]) => "- " + k + ": mouse " + v.mouse + "/28, scripted " + v.scripted + "/28, paired " + v.both + "/28"),
    "", "| Block | Kit row | Mouse | Scripted |", "| --- | --- | --- | --- |",
    ...rows.map(r => "| " + [r.code, r.subject, cell(r.mouse), cell(r.scripted)].join(" | ") + " |"),
    "", "## Exercised routes", "",
    ...rows.flatMap(r => drivers.map(d => "- " + r.code + " " + d + ": " + r[d].how + " (" + r[d].file + ")." +
      (r[d].issues.length ? " Issues: " + r[d].issues.join("; ") : ""))),
    "",
  ].join("\n");
  return { summary, md };
}
