// Writes the list of lines repeated inside the lockout for the manager:
//   npx tsx src/talk/write-repeats.ts --commit "$(git rev-parse --short HEAD)" --when "$(TZ=America/Boise date '+%b %-d, %Y, %-I:%M %p MT')" [file]
// With --json it prints the count for the two nudges between the men and writes no file; that is
// how src/talk/repeats-before-m8.json was made, in a copy of the repo at the commit before M8.
// The commit and the time are handed in on the command line: nothing in src/talk/ asks a clock.
// The copy under out/work/talk/ is not committed (out/work/ is ignored).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import beforeM8 from "./repeats-before-m8.json";
import firstReading from "./repeats-first-reading.json";
import { nudgeRepeats, playRulesNights, repeatsInsideLockout, repeatsMarkdown, RULES_HANDS, RULES_SEEDS, type BeforeM8 } from "./repeats";

export const REPEATS_FILE = "out/work/talk/VR Poker - Lines Repeated Inside The Lockout.md";

export const writeRepeats = (head: { commit: string; when: string }, file = REPEATS_FILE): string => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, repeatsMarkdown({ ...head, before: beforeM8 as BeforeM8, firstReading }));
  return file;
};

if (process.argv[1]?.endsWith("write-repeats.ts")) {
  const args = process.argv.slice(2);
  const take = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 ? args.splice(i, 2)[1] : undefined;
  };
  const commit = take("--commit") ?? "not given";
  const when = take("--when") ?? "not given";
  const json = args.includes("--json");
  if (json) {
    const nudges = nudgeRepeats(repeatsInsideLockout(playRulesNights())).map((r) => ({ lineId: r.lineId, moment: r.moments.join(", "), said: r.said, times: r.times, shortestSeconds: r.shortestSeconds }));
    console.log(JSON.stringify({ commit, measured: when, how: "", seeds: RULES_SEEDS, hands: RULES_SEEDS.length * RULES_HANDS, nudges }, null, 2));
  } else console.log(`repeats written to ${writeRepeats({ commit, when }, args.find((a) => !a.startsWith("--")))}`);
}
