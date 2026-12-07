#!/usr/bin/env node
// npm run night -- [--seed n] [--quiet] [--hook file] [--notes] [--gate] [--seeds a,b,c]
// Prints and saves one whole simulated night in words: every hand, who bet what and why a man did
// it (kit/08-BUILD-ORDER.md, Phase 1). The night has no picture: src/game/night.ts plays it with a
// made-up player whose moves come from the seed, and src/game/transcript.ts puts it in words.
//   --seed n       the night's seed; left out, the config's seed
//   --quiet        save the night without printing it
//   --hook file    a module that joins the talk: its default export (or its export nightHook) is
//                  either a hook or a function (seed, gameNumbers) that gives one. See NightHook in
//                  src/game/events.ts.
//   --notes        with --hook: the talk's own notes (a line passed over, a moment not said, a story that
//                  waits) are printed in tick order as lines of their own kind, and the one night is saved
//                  beside the plain one as night.s<seed>.notes.txt. Left out, no note is printed and every
//                  printout is what it was, byte for byte. It is not for --gate: the kept nights are pinned.
//   --gate         the three kept nights of the Phase 1 gate, written to out/night/ and named with
//                  the config key export.files.nightTranscript
//   --seeds a,b,c  the seeds of those three nights; left out, the three in GATE_SEEDS below
// One night goes to out/work/night/ (never committed). The same seed gives the same file, byte for byte.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { register } from "tsx/esm/api";
import { agentName, at, commit, config, dirty, ensureDir, mountainTime, root, workDir } from "./lib/paths.mjs";

// The seeds of the three kept nights. The first is the config's seed. The other two were picked by
// running seeds 1 upward and taking the first night that ended each of the other two ways, so that
// the three nights show the three ways a night ends: leaving, keeping the keys, losing the keys hand.
const GATE_SEEDS = (cfg) => [cfg.seed, 2, 3];

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const value = argv[i + 1];
  return value === undefined || value.startsWith("--") ? true : value;
};

const cfg = config();
// The game is TypeScript; tsx lets node load it as it is.
register();
const load = (...p) => import(pathToFileURL(at(...p)).href);
const { runNight } = await load("src", "game", "night.ts");
const { nightInWords } = await load("src", "game", "transcript.ts");
const { gameNumbers } = await load("src", "game", "numbers.ts");
const numbers = gameNumbers();

const hookFile = flag("hook");
const hookOf = async (seed) => {
  if (typeof hookFile !== "string") return undefined;
  const module = await import(pathToFileURL(resolve(hookFile)).href);
  const made = module.nightHook ?? module.default;
  if (!made) throw new Error(`${hookFile} has no default export and no export nightHook.`);
  // A function with a tell() on it, or a plain object, is a hook already; a bare function makes one.
  return typeof made === "function" && made.length <= 2 && !made.tell ? made(seed, numbers) : made;
};
// The lines of cards made for the reader of the paper night are no happenings at the table: not counted as such.
const happeningsOf = (night) => night.events.filter((e) => e.kind !== "reader_cards").length;
const talkNote =
  typeof hookFile === "string"
    ? `The talk is joined through the hook in ${relative(root, resolve(hookFile))}.`
    : "The talk is not joined in this night: no hook was given, so no line is said. The happenings a line would answer are all here.";

const sha = (text) => createHash("sha256").update(text).digest("hex");
const END = { left: "the player left the table", kept_keys: "the player ran out of money and kept his keys", lost_keys_hand: "the player lost the hand for his keys" };

// The word --notes: the talk's notes are printed too. Off when the word is not given.
const withNotes = flag("notes", false) !== false;
if (withNotes && typeof hookFile !== "string") {
  console.error("--notes wants --hook file: the notes are the talk's, and no talk is joined.");
  process.exit(1);
}
if (withNotes && flag("gate", false)) {
  console.error("--notes is not for --gate: the three kept nights are pinned and are printed without the talk's notes.");
  process.exit(1);
}

const play = async (seed, title) => {
  const started = performance.now();
  const hook = await hookOf(seed);
  const night = runNight({ seed, hook });
  let notes = {};
  if (withNotes) {
    if (!hook || typeof hook.takeNotes !== "function") throw new Error(`--notes: the hook in ${hookFile} keeps no notes (it has no takeNotes).`);
    notes = { talkNotes: hook.takeNotes() };
  }
  const text = nightInWords(night.events, numbers, { title, refereeProblems: night.refereeProblems, talkNote, ...notes });
  return { night, text, ms: performance.now() - started };
};
const summary = (seed, night, text, ms) =>
  `Seed ${seed}: ${night.handsPlayed} hands, ${happeningsOf(night)} happenings, ${(night.seconds / 60).toFixed(1)} minutes of table time (${night.ticks} ticks); ` +
  `ended because ${END[night.endReason] ?? night.endReason}; the player has $${night.playerDollars}. ` +
  `Referee: ${night.refereeProblems.length === 0 ? "nothing against the rules" : `${night.refereeProblems.length} PROBLEMS`}. Made in ${ms.toFixed(0)} ms. sha256 ${sha(text).slice(0, 16)}`;

let code = 0;
if (flag("gate", false)) {
  const seeds = typeof flag("seeds") === "string" ? String(flag("seeds")).split(",").map(Number) : GATE_SEEDS(cfg);
  if (seeds.length !== 3 || seeds.some((s) => !Number.isInteger(s)) || new Set(seeds).size !== 3) {
    console.error("The gate wants three different whole-number seeds: --seeds a,b,c");
    process.exit(1);
  }
  const dir = ensureDir(at("out", "night"));
  const record = { what: "the three kept nights of the Phase 1 gate", madeAt: mountainTime(), by: agentName(), commit: commit() + (dirty() ? " with uncommitted changes" : ""), talk: talkNote, nights: [] };
  for (const [i, seed] of seeds.entries()) {
    const nn = String(i + 1).padStart(2, "0");
    const name = cfg.export.files.nightTranscript.replace("<NN>", nn);
    const { night, text, ms } = await play(seed, name);
    // Played twice: the second night must be the first, byte for byte.
    const again = await play(seed, name);
    const same = again.text === text;
    const file = join(dir, `${name}.txt`);
    writeFileSync(file, text);
    console.log(`${relative(root, file)}`);
    console.log(`  ${summary(seed, night, text, ms)}`);
    console.log(`  Played a second time: ${same ? "the same text, byte for byte" : "A DIFFERENT TEXT"}.`);
    if (!same || night.refereeProblems.length) code = 1;
    record.nights.push({ file: `${name}.txt`, seed, hands: night.handsPlayed, happenings: happeningsOf(night), ticks: night.ticks, ended: night.endReason, playerDollars: night.playerDollars, refereeProblems: night.refereeProblems.length, sameTwice: same, sha256: sha(text) });
  }
  writeFileSync(join(dir, "nights.json"), JSON.stringify(record, null, 2) + "\n");
  console.log(`${relative(root, join(dir, "nights.json"))}: the seeds and what each night came to.`);
} else {
  const seed = Number(flag("seed", cfg.seed));
  if (!Number.isInteger(seed)) {
    console.error("--seed wants a whole number.");
    process.exit(1);
  }
  const { night, text, ms } = await play(seed, `VR Poker - a night on paper, seed ${seed}`);
  const file = join(workDir("night"), withNotes ? `night.s${seed}.notes.txt` : `night.s${seed}.txt`);
  writeFileSync(file, text);
  if (!flag("quiet", false)) process.stdout.write(text + "\n");
  console.log(`Saved: ${relative(root, file)}`);
  console.log(summary(seed, night, text, ms));
  if (night.refereeProblems.length) code = 1;
}
process.exit(code);
