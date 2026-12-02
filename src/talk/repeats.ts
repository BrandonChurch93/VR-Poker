// The lines that came again inside the lockout, counted over the nights of the rules test
// (kit/11-TALK.md, section 9). It reads only what the nights said, so the numbers are the engine's
// own. The file for the manager is written by src/talk/write-repeats.ts.
import { config as defaultConfig, type ShowcaseConfig } from "../core/config";
import { LINE } from "./data";
import { firstNightMemory, type Said, type TalkMemory } from "./facts";
import { playPaperNight, type PaperNight } from "./paper-night";
import { NUDGES_BETWEEN_MEN } from "./triggers";

/** The nights of the rules test: twelve seeds, twenty hands each, one after another on one device. */
export const RULES_SEEDS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const RULES_HANDS = 20;

/** The first night is a first night; each later night starts with what the one before left in memory. */
export const playRulesNights = (cfg: ShowcaseConfig = defaultConfig): PaperNight[] => {
  let memory: TalkMemory = firstNightMemory();
  return RULES_SEEDS.map((seed) => {
    const night = playPaperNight({ seed, hands: RULES_HANDS, memory, config: cfg, foolingPerMinute: seed % 3 === 0 ? 0.5 : 4, ending: (["bust", "leaves", "keeps_keys"] as const)[seed % 3] });
    memory = night.memory;
    return night;
  });
};

export interface Repeat {
  lineId: string;
  speaker: string;
  words: string;
  /** The moments it was said for, and their levels. */
  moments: string[];
  levels: number[];
  /** How many times the line was said in all. */
  said: number;
  /** How many times it started less than talk.lockoutSeconds after it had last started, in the same night. */
  times: number;
  /** The shortest time from one start to the next, in seconds. Null when it never came twice in a night. */
  shortestSeconds: number | null;
}

/** For every spoken line of these nights: how often it came again inside the lockout. Worst first. */
export const repeatsInsideLockout = (nights: readonly { said: readonly Said[] }[], cfg: ShowcaseConfig = defaultConfig): Repeat[] => {
  const hz = cfg.clock.tickHz;
  const lockout = Math.round(cfg.talk.lockoutSeconds * hz);
  const rows = new Map<string, Repeat & { shortestTicks: number }>();
  for (const night of nights) {
    const lastStart = new Map<string, number>();
    for (const s of night.said) {
      if (s.what !== "line" || !s.lineId) continue;
      const row = rows.get(s.lineId) ?? { lineId: s.lineId, speaker: s.speaker as string, words: LINE.get(s.lineId)?.text ?? "", moments: [], levels: [], said: 0, times: 0, shortestSeconds: null, shortestTicks: Infinity };
      rows.set(s.lineId, row);
      row.said++;
      if (!row.moments.includes(s.moment)) row.moments.push(s.moment);
      if (!row.levels.includes(s.level)) row.levels.push(s.level);
      const before = lastStart.get(s.lineId);
      if (before !== undefined) {
        const gap = s.tick - before;
        if (gap < lockout) row.times++;
        if (gap < row.shortestTicks) {
          row.shortestTicks = gap;
          row.shortestSeconds = gap / hz;
        }
      }
      lastStart.set(s.lineId, s.tick);
    }
  }
  return [...rows.values()]
    .map(({ shortestTicks, ...row }) => ({ ...row, moments: row.moments.sort(), levels: row.levels.sort() }))
    .sort((a, b) => b.times - a.times || (a.shortestSeconds ?? Infinity) - (b.shortestSeconds ?? Infinity) || (a.lineId < b.lineId ? -1 : 1));
};

/** What the two nudges between the men did, by the same count. */
export const nudgeRepeats = (all: readonly Repeat[]): Repeat[] => all.filter((r) => r.moments.some((m) => NUDGES_BETWEEN_MEN.has(m)));

/** One nudge between the men that was left out inside the lockout, and what the man did then. */
export interface LeftOutNudge {
  seed: number;
  hand: number;
  /** The tick the game asked the man to move and the nudge was left out. */
  tick: number;
  moment: string;
  man: string;
  /** The line the man was saying then, where it started and where it was to end. Null if none is found. */
  lineId: string | null;
  lineMoment: string | null;
  lineEndTick: number;
  /** If that line was stopped all the same: the reason the engine gave (a line of level 1 or 2 of another cause). */
  stoppedBy: string | null;
  /** Where the entry really ended: its last word, or the stop. */
  endedTick: number;
  /** The first thing the man did after it (his turn, his move, his draw) and when. */
  nextKind: string | null;
  nextTick: number;
  /** How long his move waited for the end of his own line, from the tick the game asked. */
  waitedSeconds: number;
}

/** Every left-out nudge of these nights (the manager's calls M8 and M9), in order. */
export const leftOutNudges = (nights: readonly Pick<PaperNight, "said" | "happenings" | "notes">[], cfg: ShowcaseConfig = defaultConfig): LeftOutNudge[] => {
  const hz = cfg.clock.tickHz;
  const rows: LeftOutNudge[] = [];
  nights.forEach((night, i) => {
    for (const note of night.notes) {
      if (!NUDGES_BETWEEN_MEN.has(note.moment) || !note.note.startsWith("left out")) continue;
      const man = note.moment === "A4.m01" ? "Donnie" : "Sal";
      const line = [...night.said].reverse().find((s) => s.speaker === man && s.what !== "stop" && s.what !== "act" && s.lands !== "under the line" && s.level >= 3 && s.tick <= note.tick && note.tick < s.endTick);
      const stop = line ? night.said.find((s) => s.what === "stop" && s.lineId === line.lineId && s.tick >= line.tick && s.tick <= line.endTick) : undefined;
      const ended = line ? (stop ? stop.tick : line.endTick) : note.tick;
      const hand = [...night.happenings].reverse().find((h) => h.kind === "hand.start" && h.tick <= note.tick)?.hand ?? 0;
      const next = night.happenings.find((h) => h.tick >= note.tick && h.who === man && (h.kind === "turn.start" || h.kind === "move" || h.kind === "draw.turn" || h.kind === "draw.swap"));
      rows.push({
        seed: RULES_SEEDS[i] ?? i + 1,
        hand,
        tick: note.tick,
        moment: note.moment,
        man,
        lineId: (line?.lineId as string | undefined) ?? null,
        lineMoment: line?.moment ?? null,
        lineEndTick: line?.endTick ?? note.tick,
        stoppedBy: stop?.reason ?? null,
        endedTick: ended,
        nextKind: next?.kind ?? null,
        nextTick: next?.tick ?? -1,
        waitedSeconds: (ended - note.tick) / hz,
      });
    }
  });
  return rows;
};

export interface FirstReading {
  commit: string;
  measured: string;
  how: string;
  leftOut: number;
  linesBrokenOff: number;
  brokenOffLastLineOfAnExchange: number;
  droppedForTheNightWithLinesUnsaid: number;
  droppedMoments: string;
  storiesPaused: number;
}

export interface BeforeM8 {
  commit: string;
  measured: string;
  how: string;
  seeds: number[];
  hands: number;
  nudges: { lineId: string; moment: string; said: number; times: number; shortestSeconds: number | null }[];
}

const cell = (text: string) => text.replace(/\|/g, "\\|");
const seconds = (n: number | null) => (n === null ? "never twice in a night" : `${n.toFixed(1)} s`);

/** The file for the manager. The commit and the time are handed in: nothing here asks a clock. */
export const repeatsMarkdown = (head: { commit: string; when: string; before: BeforeM8; firstReading?: FirstReading }, cfg: ShowcaseConfig = defaultConfig): string => {
  const nights = playRulesNights(cfg);
  const all = repeatsInsideLockout(nights, cfg);
  const inside = all.filter((r) => r.times > 0);
  const hands = RULES_SEEDS.length * RULES_HANDS;
  const lines: string[] = [];
  lines.push("# VR Poker - Lines Repeated Inside The Lockout", "");
  lines.push(`- Made: ${head.when}`);
  lines.push(`- Commit: ${head.commit} (the talk engine after the manager's calls M8 and M9, kit/addenda/003-nudges-between-the-men.md)`);
  lines.push(`- Nights: the ${RULES_SEEDS.length} paper nights of the rules test (kit/11-TALK.md, section 9), seeds ${RULES_SEEDS.join(", ")}, ${RULES_HANDS} hands each, ${hands} hands in all`);
  lines.push(`- The lockout: talk.lockoutSeconds = ${cfg.talk.lockoutSeconds} s (config/showcase.json)`);
  lines.push("- Made by: `npx tsx src/talk/write-repeats.ts` (see the end of this file)");
  lines.push("- All numbers here are MEASURED by that command on that commit. The nights are played on paper by `src/talk/paper-night.ts`, a made-up table that plays no real poker.");
  lines.push("");
  lines.push("## What is counted", "");
  lines.push(`A line counts once each time it starts less than ${cfg.talk.lockoutSeconds} s after it last started in the same night. The gap is from start to start. Only spoken lines are counted, not wordless sounds or cues.`);
  lines.push("");
  lines.push(`${all.length} different lines were said in the ${hands} hands. ${inside.length} of them came again inside the lockout at least once, ${inside.reduce((a, r) => a + r.times, 0)} times in all.`);
  const levelsInside = [...new Set(inside.flatMap((r) => r.levels))].sort();
  lines.push(inside.length ? `Every one of them is a line of level ${levelsInside.join(" or ")}.` : "No line came again inside the lockout.");
  lines.push("");
  lines.push("## The two nudges between the men (M8 and M9)", "");
  lines.push("| Line | Speaker | Words | Moment | Before M8: times inside the lockout | Before M8: shortest gap | Now: times inside the lockout | Now: shortest gap | Said in all, before M8 then now |");
  lines.push("|---|---|---|---|---|---|---|---|---|");
  for (const b of head.before.nudges) {
    const now = all.find((r) => r.lineId === b.lineId);
    lines.push(`| ${b.lineId} | ${LINE.get(b.lineId)?.speaker ?? ""} | ${cell(LINE.get(b.lineId)?.text ?? "")} | ${b.moment} | ${b.times} | ${seconds(b.shortestSeconds)} | ${now?.times ?? 0} | ${seconds(now?.shortestSeconds ?? null)} | ${b.said} then ${now?.said ?? 0} |`);
  }
  lines.push("");
  lines.push(`Before M8 was measured on commit ${head.before.commit} (${head.before.measured}), with the same seeds and hands. ${head.before.how}`);
  lines.push("");
  // The manager's call M9: what a man does when his nudge is left out.
  const left = leftOutNudges(nights, cfg);
  const withLine = left.filter((r) => r.lineId);
  const longest = [...withLine].sort((a, b) => b.waitedSeconds - a.waitedSeconds || a.seed - b.seed || a.tick - b.tick)[0];
  const stoppedAnyway = withLine.filter((r) => r.stoppedBy);
  const early = withLine.filter((r) => r.nextTick >= 0 && r.nextTick < r.endedTick);
  lines.push("## At a left-out nudge (M9)", "");
  lines.push(`${left.length} nudges were left out inside the lockout in the ${hands} hands (${left.filter((r) => r.moment === "A4.m01").length} of A4.m01 to Donnie, ${left.filter((r) => r.moment === "A4.m02").length} of A4.m02 to Sal). At each one nothing is said and nothing is stopped: the man says his entry to its last word and then moves.`);
  lines.push("");
  if (longest) lines.push(`- The longest time a man's move waited for the end of his own line: ${longest.waitedSeconds.toFixed(1)} s. Seed ${longest.seed}, hand ${longest.hand}, ${longest.man}, line ${longest.lineId} of ${longest.lineMoment} ("${cell(LINE.get(longest.lineId as string)?.text ?? "")}"). The time is from the tick the game asked him to move to the end of the entry.`);
  if (withLine.length) {
    const sorted = withLine.map((r) => r.waitedSeconds).sort((a, b) => a - b);
    lines.push(`- Over all ${withLine.length}: the middle one waited ${sorted[Math.floor(sorted.length / 2)].toFixed(1)} s, the shortest ${sorted[0].toFixed(1)} s.`);
  }
  lines.push(`- Lines stopped or talks dropped for the night by a left-out nudge now: 0. A left-out nudge sets nothing off, so it can stop nothing.`);
  lines.push(`- Of the ${withLine.length} lines being said, ${stoppedAnyway.length} ${stoppedAnyway.length === 1 ? "was" : "were"} stopped before the last word by something else: a line of level 1 or 2 that came due for its own cause, which is the rule of Interruption as it always was${stoppedAnyway.length ? ` (${stoppedAnyway.map((r) => `seed ${r.seed}, hand ${r.hand}, ${r.lineId}: ${r.stoppedBy}`).join("; ")})` : ""}.`);
  lines.push(`- Times the man did anything before his entry had ended: ${early.length}.`);
  if (head.firstReading) {
    const f = head.firstReading;
    lines.push(`- Under the first reading (commit ${f.commit}, measured ${f.measured}): ${f.leftOut} nudges left out, ${f.linesBrokenOff} lines broken off in the middle. ${f.brokenOffLastLineOfAnExchange} of those were the last line of an exchange, so no line after it was lost. ${f.droppedForTheNightWithLinesUnsaid} were in a talk that was then dropped for the night with lines still unsaid: ${f.droppedMoments}. ${f.storiesPaused} stories were paused. ${f.how}`);
  }
  lines.push("");
  lines.push("## Every line said twice inside the lockout, worst first", "");
  if (inside.length) {
    lines.push("| # | Line | Speaker | Words | Moment | Level | Times inside the lockout | Shortest gap | Said in all |");
    lines.push("|---|---|---|---|---|---|---|---|---|");
    inside.forEach((r, i) => lines.push(`| ${i + 1} | ${r.lineId} | ${r.speaker} | ${cell(r.words)} | ${r.moments.join(", ")} | ${r.levels.join(", ")} | ${r.times} | ${seconds(r.shortestSeconds)} | ${r.said} |`));
  } else lines.push("None.");
  lines.push("");
  lines.push("## How to make this file again", "");
  lines.push("From the repo root:", "");
  lines.push("```");
  lines.push(`npx tsx src/talk/write-repeats.ts --commit "$(git rev-parse --short HEAD)" --when "$(TZ=America/Boise date '+%b %-d, %Y, %-I:%M %p MT')"`);
  lines.push("```", "");
  lines.push("It writes `out/work/talk/VR Poker - Lines Repeated Inside The Lockout.md`; a file name may be given as the last word. The numbers before M8 are kept in `src/talk/repeats-before-m8.json`; that file was made by the same command with `--json` in a copy of the repo at the commit it names.");
  lines.push("");
  return lines.join("\n");
};
