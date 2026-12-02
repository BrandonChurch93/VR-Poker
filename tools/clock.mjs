#!/usr/bin/env node
// npm run clock: keeps kit/CLOCK.json by kit/shared/quality-bar.md, rules 6 to 10 and 24 to 25.
// It measures and records. It decides nothing (kit/05-ARCHITECTURE.md, The quality clock).
//
//   npm run clock                         tick: add the time since the last tick, print the state
//   npm run clock -- --start              a task starts: the time in which no task ran is not counted (rule 7)
//   npm run clock -- --phase 0            open a phase for the build-time measurement (may be repeated)
//   npm run clock -- --phase-done 0       close a phase
//   npm run clock -- --quality-start      the quality clock starts (rule 8)
//   npm run clock -- --quality-stop "why" the quality clock stops running (rule 7: waiting, or no unit left to work)
//   npm run clock -- --add 12 "his words" add quality hours (rules 24 and 25)
//   npm run clock -- --build-team-done    the build team has finished (rule 9)
//   npm run clock -- --status             a status was delivered now
//   npm run clock -- --check waiting      set the quality check state: not reached | waiting | answered
//   npm run clock -- --quiet              do not rewrite the Clock section of kit/PROGRESS.md
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const clockPath = join(root, "kit/CLOCK.json");
const progressPath = join(root, "kit/PROGRESS.md");
const config = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8"));
const clock = JSON.parse(readFileSync(clockPath, "utf8"));

const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);
const valueOf = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 && i + 1 < args.length && !args[i + 1].startsWith("--") ? args[i + 1] : null;
};
const wordsAfter = (flag) => {
  const i = args.indexOf(flag);
  if (i < 0) return null;
  const out = [];
  for (let k = i + 1; k < args.length && !args[k].startsWith("--"); k++) out.push(args[k]);
  return out;
};

const now = new Date();
const mt = (d) =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Boise",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d) + " MT";
const hours = (h) => `${Math.floor(h + 1e-9)} h ${String(Math.round((h - Math.floor(h + 1e-9)) * 60)).padStart(2, "0")} min`;
const log = (what) => clock.log.push({ at: now.toISOString(), mt: mt(now), what });

clock.quality.hours = config.quality.hours; // the limit is the config's, never this file's
clock.build ??= { activePhases: [], phaseHours: {}, taskStartedAt: null, tasks: 0 };

// A gap longer than this between two ticks means no task was running: it adds no time (rule 7).
const restartGapMs = 2 * config.work.statusMaxGapMinutes * 60 * 1000;
const last = clock.lastTickAt ? new Date(clock.lastTickAt) : null;
let elapsedH = 0;
let restart = false;
if (has("--start")) {
  restart = true;
  clock.build.tasks += 1;
  clock.build.taskStartedAt = now.toISOString();
  log(`task ${clock.build.tasks} started; the time since the last tick is not counted`);
} else if (last) {
  const gap = now - last;
  if (gap > restartGapMs) {
    restart = true;
    log(`tick after ${Math.round(gap / 60000)} minutes with no tick: counted as a restart, no time added`);
  } else if (gap > 0) {
    elapsedH = gap / 3600000;
  }
}
if (elapsedH > 0) {
  for (const p of clock.build.activePhases) clock.build.phaseHours[p] = (clock.build.phaseHours[p] ?? 0) + elapsedH;
  if (clock.quality.running) clock.quality.usedHours += elapsedH;
}
clock.lastTickAt = now.toISOString();

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--phase" && args[i + 1]) {
    const p = String(args[i + 1]);
    if (!clock.build.activePhases.includes(p)) {
      clock.build.activePhases.push(p);
      clock.build.phaseHours[p] ??= 0;
      log(`phase ${p} opened`);
    }
  }
  if (args[i] === "--phase-done" && args[i + 1]) {
    const p = String(args[i + 1]);
    clock.build.activePhases = clock.build.activePhases.filter((x) => x !== p);
    log(`phase ${p} closed after ${hours(clock.build.phaseHours[p] ?? 0)} of build time`);
  }
}
if (has("--quality-start")) {
  if (!clock.quality.startedAt) clock.quality.startedAt = now.toISOString();
  clock.quality.running = true;
  log(`quality clock running: ${(wordsAfter("--quality-start") ?? []).join(" ") || "the first unit has no stand-in left (rule 8)"}`);
}
if (has("--quality-stop")) {
  clock.quality.running = false;
  log(`quality clock not running: ${(wordsAfter("--quality-stop") ?? []).join(" ") || "no reason given"}`);
}
if (has("--add")) {
  const w = wordsAfter("--add") ?? [];
  const n = Number(w[0]);
  if (!Number.isFinite(n) || n <= 0) {
    console.error("clock: --add needs a number of hours and the words that gave them");
    process.exit(2);
  }
  clock.quality.added.push({ hours: n, at: now.toISOString(), mt: mt(now), words: w.slice(1).join(" ") });
  log(`added ${n} quality hours: ${w.slice(1).join(" ")}`);
}
if (has("--build-team-done")) {
  clock.quality.buildTeamDone = true;
  log("the build team has finished: the held-back half of the quality hours is open (rule 9)");
}
if (has("--check")) {
  const v = (wordsAfter("--check") ?? []).join(" ");
  if (!["not reached", "waiting", "answered"].includes(v)) {
    console.error('clock: --check takes "not reached", "waiting" or "answered"');
    process.exit(2);
  }
  clock.quality.check = v;
  log(`quality check: ${v}`);
}
if (has("--status")) {
  clock.lastStatusAt = now.toISOString();
  log("status delivered");
}

// The units and their numbers are read from the Units table of kit/PROGRESS.md: one home for a score.
const progress = readFileSync(progressPath, "utf8");
const units = [];
for (const line of progress.split("\n")) {
  const m = line.match(/^\|\s*`([a-z]+)`[^|]*\|([^|]*)\|([^|]*)\|([^|]*)\|/);
  if (m && config.units[m[1]]) {
    const scoreText = m[4].trim();
    const num = scoreText.match(/^(\d+(?:\.\d+)?)/);
    units.push({ unit: m[1], state: m[2].trim(), score: num ? Number(num[1]) : null, scoreText });
  }
}
const scored = units.filter((u) => u.score !== null);
const lowest = scored.length ? scored.reduce((a, b) => (b.score < a.score ? b : a)) : null;

const limit = clock.quality.hours + clock.quality.added.reduce((s, a) => s + a.hours, 0);
const used = clock.quality.usedHours;
const left = Math.max(0, limit - used);
const halfLimit = limit / 2;
const sinceStatusMin = clock.lastStatusAt ? Math.round((now - new Date(clock.lastStatusAt)) / 60000) : null;

const lines = [];
lines.push(`Tick: ${mt(now)}${restart ? " (start of a task or a restart: no time added)" : ""}`);
lines.push(
  `Quality clock: ${hours(used)} used of ${limit} hours, ${hours(left)} left. ` +
    (clock.quality.startedAt
      ? clock.quality.running
        ? "Running."
        : "Not running."
      : "Not started: it starts when the first unit has no stand-in left (rule 8)."),
);
if (!clock.quality.buildTeamDone)
  lines.push(
    `Held back for the finished game: ${limit - halfLimit} hours (rule 9). Open before the build team finishes: ${hours(
      Math.max(0, halfLimit - used),
    )}.`,
  );
lines.push(
  lowest
    ? `Project score: ${lowest.scoreText} (the lowest unit). Lowest unit: ${lowest.unit}. Units with a number: ${scored
        .map((u) => `${u.unit} ${u.scoreText}`)
        .join("; ")}.`
    : "Project score: none yet. No unit has been built or judged. Lowest unit: none yet.",
);
lines.push(`Quality check: ${clock.quality.check}.`);
const phaseBits = Object.entries(clock.build.phaseHours).map(
  ([p, h]) => `phase ${p} ${hours(h)}${clock.build.activePhases.includes(p) ? " (open)" : ""}`,
);
lines.push(`Build time, a measurement only (no cap): ${phaseBits.length ? phaseBits.join("; ") : "none logged yet"}.`);
lines.push(
  sinceStatusMin === null
    ? "Last status: none delivered yet."
    : `Last status: ${mt(new Date(clock.lastStatusAt))}, ${sinceStatusMin} minutes ago (between ${config.work.statusMinGapMinutes} and ${config.work.statusMaxGapMinutes} minutes apart).`,
);

if (clock.log.length > 400) clock.log = clock.log.slice(-400);
writeFileSync(clockPath, JSON.stringify(clock, null, 2) + "\n");

if (!has("--quiet")) {
  const head = "## Clock\n\nLast tick of `npm run clock`.\n\n";
  const start = progress.indexOf(head);
  if (start >= 0) {
    const bodyStart = start + head.length;
    const next = progress.indexOf("\n## ", bodyStart);
    const updated = progress.slice(0, bodyStart) + lines.map((l) => `- ${l}`).join("\n") + "\n" + progress.slice(next);
    writeFileSync(progressPath, updated);
  } else {
    console.error("clock: the Clock section of kit/PROGRESS.md was not found; it was not updated");
  }
}
console.log(lines.join("\n"));
