#!/usr/bin/env node
// npm run gate -- --phase N
// A phase's pass or fail lines (kit/08-BUILD-ORDER.md gives each phase's gate). The gate decides nothing:
// it runs the checks that can be run and looks in kit/PROGRESS.md for what must be logged.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { args } from "./lib/page.mjs";
import { root, at, git, config } from "./lib/paths.mjs";
import { testsLine, determinismLine, hostcheckLine, captureLine, emulatorFresh, emulatorLine, asItWas, liveLine, partsLine, judgedLine, statusLine } from "./lib/gate2.mjs";

const a = args();
const phase = Number(a.flag("phase", "0"));
const progress = readFileSync(at("kit", "PROGRESS.md"), "utf8");
const section = (name) => {
  const m = new RegExp(`^## ${name}\\n([\\s\\S]*?)(?=^## )`, "m").exec(progress + "\n## ");
  return m ? m[1] : "";
};
const lines = [];
const say = (ok, what, detail) => {
  lines.push({ ok, what, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${what}: ${detail}`);
};
const short = (s, n = 150) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const logged = (what, sectionName, pattern, missing) => {
  const m = pattern.exec(section(sectionName));
  say(!!m, what, m ? `logged under "${sectionName}": ${short(m[0].replace(/\s+/g, " ").trim())}` : missing);
};
const run = (what, cmd, cmdArgs) => {
  const r = spawnSync(cmd, cmdArgs, { cwd: root, encoding: "utf8", maxBuffer: 64 * 2 ** 20 });
  const tail = ((r.stdout || "") + (r.stderr || "")).trim().split("\n").filter((l) => l.trim()).slice(-1)[0] || "";
  say(r.status === 0, what, r.status === 0 ? `\`${cmd} ${cmdArgs.join(" ")}\` exit 0. ${short(tail.replace(/\u001b\[[0-9;]*m/g, ""), 110)}` : `\`${cmd} ${cmdArgs.join(" ")}\` exit ${r.status}. ${short(tail, 200)}`);
};

// In every phase: the approved pictures (AGENTS.md, stop condition 1). Read only, never rewritten.
const approved = () => {
  const dir = at("references", "approved");
  const manifest = at("references", "approved", "MANIFEST.sha256");
  if (!existsSync(manifest)) return say(false, "the approved pictures", "references/approved/MANIFEST.sha256 is missing");
  const rows = readFileSync(manifest, "utf8").split("\n").filter((l) => l.trim());
  const bad = [];
  for (const row of rows) {
    const [hash, ...rest] = row.trim().split(/\s+/);
    const name = rest.join(" ").replace(/^\*/, "");
    const file = `${dir}/${name}`;
    if (!existsSync(file) || createHash("sha256").update(readFileSync(file)).digest("hex") !== hash) bad.push(name);
  }
  const changed = git("status", "--short", "references/approved");
  say(!bad.length && !changed, "the approved pictures", bad.length ? `missing or changed: ${bad.join(", ")}` : changed ? `git sees changes: ${changed}` : `${rows.length} of ${rows.length} files match the manifest and git sees no change`);
};

const phase0 = () => {
  approved();
  const pushLog = section("Push log");
  const remote = git("rev-parse", "--short", "origin/main");
  const ahead = git("rev-list", "--count", "origin/main..HEAD");
  say(!!remote && /Pushed/.test(pushLog), "a push succeeded", remote ? `origin/main is at ${remote}; ${ahead || 0} commits here are not pushed yet; the push log has ${(pushLog.match(/Pushed/g) || []).length} pushes` : "origin/main cannot be read");
  const shared = ["HOUSE-RULES.md", "PERPLEXITY-FACTS.md", "status.md", "quality-bar.md", "closing-blocks.md", "openers.md"];
  const absent = shared.filter((f) => !existsSync(at("kit", "shared", f)));
  const sharedLine = /^- Shared rules:.*\b[0-9a-f]{7,40}\b.*$/m.exec(section("Status"));
  say(!absent.length && !!sharedLine, "kit/shared/ copied with its commit", absent.length ? `missing: ${absent.join(", ")}` : sharedLine ? short(sharedLine[0]) : 'no "Shared rules" line with a commit under "Status"');
  logged("the wake-up set, or why not", "Status", /^- Wake-up: (set|paused|not set:).*$/m, 'no "Wake-up" line that says set, or not set with its reason');
  const opener = section("Opener");
  say(/BUILD MODE/.test(opener) && /Checked by the Builder/.test(opener), "the opener recorded", /Checked by the Builder/.test(opener) ? "recorded and checked against the message that started the chat" : "the Opener section has no check by the Builder");
  logged("the workspace records", "Workspace record", /^- Machine.*$|^- Present:.*$/m, "no machine record");
  logged("the tool record", "Tool record", /^- Agents:.*$/m, "no list of what this chat can call");
  logged("the delivery test", "Workspace record", /^- Delivery test:.*$/m, 'no "Delivery test" line');
  logged("the cross-machine PSNR of one still", "Workspace record", /^- Cross-machine still.*$/m, 'no "Cross-machine still" line');
  logged("the cross-machine take hash", "Workspace record", /^- Cross-machine take hash.*$/m, 'no "Cross-machine take hash" line');
  logged("the repeatability proof", "Workspace record", /^- Determinism.*$/m, 'no "Determinism" line');
  logged("the render budget", "Render budget", /^- .*MEASURED.*$/m, "nothing measured is written there yet");
  logged("the quality scale test (step 9)", "Workspace record", /^- Quality scale test.*$/m, 'no "Quality scale test" line');
  logged("deployed, or the reason", "Status", /^- Live address: (https?:\/\/\S+|none: .+).*$/m, 'the "Live address" line holds neither an address nor a reason');
  logged("the faces measured (step 11)", "Workspace record", /^- The faces route \(step 11\).*$/m, 'no "The faces route (step 11)" line');
  logged("the headset emulator measured (step 11)", "Workspace record", /^- The headset emulator \(step 11\)\. MEASURED.*$/m, "no final emulator line");
  logged("the price test (step 12)", "Sound", /^- Price test.*(MEASURED|not made:).*$/m, 'no "Price test" line with a measured charge or a reason');
  logged("the two early pieces (step 12)", "Sound", /^- Early pieces.*(MEASURED|not made:).*$/m, 'no "Early pieces" line with what was measured or a reason');
  logged("the script counts (step 13)", "Tool record", /^- .*make_moments.*$/m, "no line about make_moments");
  logged("the Metal Cabin report read (step 14)", "Workspace record", /^- .*(Metal Cabin|metal-cabin).*$/m, "no line about the Metal Cabin report");
  run("make_moments.py --check", "python3", ["script/make_moments.py", "--check"]);
  run("the tests, with config validation and its failure cases", "npx", ["vitest", "run"]);
  run("the typecheck", "npx", ["tsc", "--noEmit"]);
};

// Phase 1, the game on paper (kit/08-BUILD-ORDER.md): the rule tests, the talk tests, three nights kept, a status.
const phase1 = () => {
  approved();
  const out = at("out", "work", "gate-phase1.json");
  mkdirSync(at("out", "work"), { recursive: true });
  const r = spawnSync("npx", ["vitest", "run", "--reporter=json", `--outputFile=${out}`], { cwd: root, encoding: "utf8", maxBuffer: 64 * 2 ** 20 });
  let report = null;
  try {
    report = JSON.parse(readFileSync(out, "utf8"));
  } catch {
    report = null;
  }
  const tests = report ? report.testResults.flatMap((f) => f.assertionResults.map((t) => ({ file: f.name.replace(root + "/", ""), name: t.fullName || t.title, ok: t.status === "passed" }))) : [];
  const of = (pattern) => tests.filter((t) => pattern.test(t.file));
  const group = (what, pattern) => {
    const mine = of(pattern);
    const red = mine.filter((t) => !t.ok);
    say(mine.length > 0 && !red.length, what, mine.length ? `${mine.length - red.length} of ${mine.length} tests passed${red.length ? `; failed: ${short(red.map((t) => t.name).join("; "), 200)}` : ""}` : "no test was found");
  };
  const named = (what, pattern) => {
    const mine = tests.filter((t) => pattern.test(t.name));
    say(mine.length > 0 && mine.every((t) => t.ok), what, mine.length ? `${mine.filter((t) => t.ok).length} of ${mine.length} passed: ${short(mine.map((t) => t.name).join("; "), 170)}` : "no test of that name was found");
  };
  group("the rule tests", /^tests\/game\./);
  named("every kind of hand counted over every possible five cards", /count of every kind of hand over all 2,598,960 hands equals the known table/);
  named("money is never made or lost except where the rules say", /money is never made or lost except where the rules say/);
  named("10,000 simulated hands with legal and illegal moves", /plays at least 10,000 hands to the end|no illegal move is ever accepted, and no hand fails to finish/);
  group("the talk tests (kit/11-TALK.md, section 9)", /^tests\/talk-/);
  say(r.status === 0 && !!report && report.numFailedTests === 0, "every test of the repo", report ? `${report.numPassedTests} of ${report.numTotalTests} passed in ${report.testResults.length} files` : `vitest gave no report (exit ${r.status})`);
  run("the typecheck", "npx", ["tsc", "--noEmit"]);
  run("make_moments.py --check", "python3", ["script/make_moments.py", "--check"]);
  // Three nights kept, each as nights.json says it is.
  const dir = at("out", "night");
  let nights = [];
  try {
    nights = JSON.parse(readFileSync(`${dir}/nights.json`, "utf8")).nights || [];
  } catch {
    nights = [];
  }
  const faults = [];
  for (const n of nights) {
    const file = `${dir}/${n.file}`;
    if (!n.file || !existsSync(file)) {
      faults.push(`${n.file || "a night with no file"} is missing`);
      continue;
    }
    const text = readFileSync(file, "utf8");
    if (n.sha256 && createHash("sha256").update(text).digest("hex") !== n.sha256) faults.push(`${n.file} is not the text nights.json names`);
    if (n.refereeProblems !== 0) faults.push(`${n.file}: the referee found ${n.refereeProblems} things against the rules`);
    if (n.sameTwice !== true) faults.push(`${n.file} was not the same text when played a second time`);
  }
  say(nights.length >= 3 && !faults.length, "three nights kept in out/night/", nights.length ? (faults.length ? faults.join("; ") : `${nights.length} nights, each the text out/night/nights.json names, each played twice to the same text with a clean referee: seeds ${nights.map((n) => n.seed).join(", ")}`) : "out/night/nights.json names no night");
  logged("a status delivered with the night on paper", "Phases", /^\| 1 \|.*night 01 went to Brandon with Status \d+.*$/m, "the Phase 1 row does not say which status carried the night on paper");
};

// Phase 2, engine and blockout (kit/08-BUILD-ORDER.md): "Gate: build, tests, `determinism` and `hostcheck`
// green; a scripted hand plays to its end in `capture` and in the emulator; the blockout plays from the
// deployed address; every part registered; judged list written." One line for each; what each line reads
// is in tools/lib/gate2.mjs.
const phase2 = () => {
  const cfg = config();
  const head = git("rev-parse", "--short", "HEAD");
  const work = at("out", "work", "gate");
  mkdirSync(work, { recursive: true });
  const quiet = (cmd, cmdArgs) => {
    const r = spawnSync(cmd, cmdArgs, { cwd: root, encoding: "utf8", maxBuffer: 256 * 2 ** 20 });
    const tail = ((r.stdout || "") + (r.stderr || "")).trim().split("\n").filter((l) => l.trim()).slice(-1)[0] || "";
    return { exit: r.status ?? -1, tail: tail.replace(/\u001b\[[0-9;]*m/g, "") };
  };
  const line = (what, r) => say(r.ok, what, r.detail);
  // a. The approved pictures.
  approved();
  // b. The build.
  run("the build", "npm", ["run", "-s", "build"]);
  // c. Every test of the repo, and the typecheck.
  const reportFile = `${work}/phase2.vitest.json`;
  rmSync(reportFile, { force: true });
  const tests = quiet("npx", ["vitest", "run", "--reporter=json", `--outputFile=${reportFile}`]);
  let report = null;
  try {
    report = JSON.parse(readFileSync(reportFile, "utf8"));
  } catch {
    report = null;
  }
  line("every test of the repo, and the typecheck", testsLine(report, tests.exit, quiet("npx", ["tsc", "--noEmit"]).exit));
  // d. The repeatability proof on the whole hand.
  const determinismFile = at("out", "work", "determinism", "determinism.json");
  rmSync(determinismFile, { force: true });
  const determinism = quiet("npm", ["run", "-s", "determinism", "--", "--preset", "hand.whole"]);
  line("determinism of the whole hand (preset hand.whole): the same hash every time", determinismLine(determinismFile, { preset: "hand.whole", head, exit: determinism.exit }));
  // e. hostcheck, with --strict once the sound manifest is in the tree.
  const strict = existsSync(at("public", "audio")) && readdirSync(at("public", "audio")).some((f) => /^manifest\.json$/i.test(f));
  const hostFile = at("out", "work", "hostcheck", "hostcheck.json");
  rmSync(hostFile, { force: true });
  const host = quiet("node", ["tools/hostcheck.mjs", ...(strict ? ["--strict"] : [])]);
  const changed = (spawnSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).stdout || "").split("\n").filter((l) => l.trim()).map((l) => l.slice(3).replace(/^.* -> /, ""));
  line("hostcheck: the site's sizes, the headset permission and the sound that ships", hostcheckLine(hostFile, { head, strict, exit: host.exit, changed }));
  // f. A scripted hand to its end in capture.
  const takeFile = `${work}/phase2.hand.whole.s${cfg.seed}.take.json`;
  rmSync(takeFile, { force: true });
  const take = quiet("node", ["tools/take.mjs", "--preset", "hand.whole", "--seed", String(cfg.seed), "--out", takeFile]);
  line("a scripted hand plays to its end in capture", captureLine(takeFile, { preset: "hand.whole", seed: cfg.seed, exit: take.exit }));
  // g. The same in the emulator: its record when it is of this commit, a new run otherwise.
  // The tracked record is only read. A new run's record goes to out/work/gate/ and the tracked file is
  // put back as it was, so a gate run leaves the tree as it found it (git status --short stays empty).
  const trackedRecord = at("tools", "emulator", "records", "emulator_hands.json");
  const runRecord = `${work}/phase2.emulator_hands.json`;
  const emulatorFile = emulatorFresh(trackedRecord, head) ? trackedRecord : runRecord;
  const fresh = emulatorFresh(emulatorFile, head);
  const emulator = fresh ? { exit: 0 } : existsSync(at("tools", "emulator", "hands-play.mjs")) ? asItWas(trackedRecord, runRecord, () => quiet("node", ["tools/emulator/hands-play.mjs"])) : { exit: -1 };
  line("a scripted hand plays to its end in the emulator (emulator, not a headset)", emulatorLine(emulatorFile, { head, ran: !fresh, exit: emulator.exit }));
  // h. The blockout at the deployed address: read from the log, with the commit that was deployed.
  const siteOf = (c) => {
    const full = spawnSync("git", ["rev-parse", "--verify", "--quiet", `${c}^{commit}`], { cwd: root, encoding: "utf8" });
    if (full.status !== 0) return { ok: false, why: "not a commit of this repo" };
    if (spawnSync("git", ["merge-base", "--is-ancestor", c, "HEAD"], { cwd: root }).status !== 0) return { ok: false, why: "neither HEAD nor an ancestor of HEAD" };
    const same = spawnSync("git", ["diff", "--quiet", c, "HEAD", "--", "src", "public", "index.html"], { cwd: root }).status === 0;
    const isHead = full.stdout.trim() === git("rev-parse", "HEAD");
    return same ? { ok: true, why: isHead ? "it is HEAD" : "an ancestor of HEAD with the same src/, public/ and index.html" } : { ok: false, why: "src/, public/ or index.html changed between it and HEAD" };
  };
  line("the blockout plays from the deployed address", liveLine(progress, siteOf));
  // i. Every part registered.
  const made = existsSync(at("parts", "make-parts.mjs")) ? quiet("node", ["parts/make-parts.mjs", "--check"]) : { exit: -1, tail: "parts/make-parts.mjs is missing" };
  const partsFile = `${work}/phase2.parts.json`;
  rmSync(partsFile, { force: true });
  quiet("node", ["tools/parts.mjs", "--record", partsFile]);
  line("every part registered", partsLine({ checkExit: made.exit, checkTail: made.tail, partsRecordFile: partsFile, registerFile: at("parts", "PARTS.json") }));
  // j. The judged list.
  const bar = existsSync(at("kit", "07-QUALITY-BAR.md")) ? readFileSync(at("kit", "07-QUALITY-BAR.md"), "utf8") : "";
  line("the judged list written", judgedLine(progress, bar));
  // k. The status that carried the blockout.
  line("a status delivered with the blockout", statusLine(progress));
};

if (phase === 0) phase0();
else if (phase === 1) phase1();
else if (phase === 2) phase2();
else {
  approved();
  say(false, `phase ${phase}`, "this phase's gate is added to tools/gate.mjs when the phase is reached");
}
const failed = lines.filter((l) => !l.ok).length;
console.log(`Phase ${phase} gate: ${failed ? `FAIL, ${failed} of ${lines.length} lines` : `PASS, ${lines.length} of ${lines.length} lines`}.`);
process.exit(failed ? 1 : 0);
