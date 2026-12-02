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
export const repeatsMarkdown = (head: { commit: string; when: string; before: BeforeM8 }, cfg: ShowcaseConfig = defaultConfig): string => {
  const nights = playRulesNights(cfg);
  const all = repeatsInsideLockout(nights, cfg);
  const inside = all.filter((r) => r.times > 0);
  const hands = RULES_SEEDS.length * RULES_HANDS;
  const lines: string[] = [];
  lines.push("# VR Poker - Lines Repeated Inside The Lockout", "");
  lines.push(`- Made: ${head.when}`);
  lines.push(`- Commit: ${head.commit} (the talk engine after the manager's call M8)`);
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
  lines.push("## The two nudges between the men (M8)", "");
  lines.push("| Line | Speaker | Words | Moment | Before M8: times inside the lockout | Before M8: shortest gap | After M8: times inside the lockout | After M8: shortest gap | Said in all, before then after |");
  lines.push("|---|---|---|---|---|---|---|---|---|");
  for (const b of head.before.nudges) {
    const now = all.find((r) => r.lineId === b.lineId);
    lines.push(`| ${b.lineId} | ${LINE.get(b.lineId)?.speaker ?? ""} | ${cell(LINE.get(b.lineId)?.text ?? "")} | ${b.moment} | ${b.times} | ${seconds(b.shortestSeconds)} | ${now?.times ?? 0} | ${seconds(now?.shortestSeconds ?? null)} | ${b.said} then ${now?.said ?? 0} |`);
  }
  lines.push("");
  lines.push(`Before M8 was measured on commit ${head.before.commit} (${head.before.measured}), with the same seeds and hands. ${head.before.how}`);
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
