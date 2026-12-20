// From the checkout root: node tests/responses-matrix/run.mjs ../out/qa5-fresh
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, realpathSync, statfsSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { routes } from "./rows.mjs";
import { report } from "./report.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const commit = git("rev-parse", "HEAD");
function clean() {
  if (git("status", "--porcelain") || git("rev-parse", "HEAD") !== commit)
    throw Error("Run from a clean, unchanged commit");
}
clean();
if (!process.argv[2]) throw Error("Supply a new directory outside the checkout under an existing parent");
const dest = resolve(process.argv[2]), root = realpathSync(git("rev-parse", "--show-toplevel"));
if (existsSync(dest) || (realpathSync(dirname(dest)) + sep).startsWith(root + sep))
  throw Error("Use a fresh external directory");
const disk = statfsSync(".");
if (disk.bavail * disk.bsize < 5 * 1024 ** 3) throw Error("Require at least 5 GiB free");
mkdirSync(dest);
const files = [...new Set(Object.values(routes).flatMap(pair => Object.values(pair).map(r => r.file)))];
const raw = join(dest, "vitest.json");
const args = ["run", "--config", "tests/responses-matrix/vitest.config.mjs", "--maxWorkers=2",
  "--reporter=json", "--outputFile=" + raw, ...files];
const save = (name, data) => writeFileSync(join(dest, name), data, { flag: "wx" });
save("run.json", JSON.stringify({ commit, node: process.version, args }, null, 2));
const run = spawnSync("node_modules/.bin/vitest", args, { stdio: "inherit" });
if (run.error) throw run.error;
clean();
const results = JSON.parse(readFileSync(raw, "utf8"));
const { summary, md } = report(results, commit);
save("matrix.json", JSON.stringify(summary, null, 2));
save("matrix.md", md);
console.log({ commit, passed: summary.passed, failed: summary.failed, counts: summary.counts });
if (run.status !== 0 || !results.success || summary.counts.start.both !== 28) process.exitCode = 1;
