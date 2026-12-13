// Read-only startup-check verifier (no Vite, no browser) per B7631 (4)(a)-(b).
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pageFacts } from "/dev/shm/b7623_tree/tools/lib/facts.mjs";

const TREE = "/dev/shm/b7623_tree";
const cfg = JSON.parse(readFileSync(`${TREE}/config/showcase.json`, "utf8"));
const facts = pageFacts(cfg);

const wanted = [
  ...Object.entries(cfg.keys).map(([k, v]) => ({ role: `keys.${k}.file`, path: v.file })),
  { role: "look.file", path: cfg.look.file },
  { role: "talk.reviewSet", path: cfg.talk.reviewSet },
  { role: "config.showcase", path: "config/showcase.json" },
  { role: "sdk.package", path: "node_modules/@iwsdk/core/package.json" },
];

const lsTreeOut = execFileSync(
  "git",
  ["-C", "/dev/shm/work_bfa3d3fa", "ls-tree", "-r", "07307998", "references/approved", "config", "script"],
  { encoding: "utf8" }
).trim().split("\n");
const expectedBlob = new Map(lsTreeOut.map((l) => {
  const [meta, p] = l.split("\t");
  return [p, meta.split(" ")[2]];
}));

let missing = 0;
let hashDiffs = 0;
console.log(`PAGE_FACTS files_count=${facts.files.length} configSha256=${facts.configSha256.slice(0, 12)} lookSha256=${facts.lookSha256.slice(0, 12)} sdk=${facts.sdk}`);
for (const item of wanted) {
  const full = `${TREE}/${item.path}`;
  const present = existsSync(full);
  if (!present) missing += 1;
  const inFacts = item.role === "config.showcase" || item.role === "sdk.package" ? true : facts.files.includes(item.path);
  if (!inFacts) missing += 1;
  let blobNote = "n/a(node_modules)";
  if (expectedBlob.has(item.path)) {
    const got = execFileSync("git", ["hash-object", full], { encoding: "utf8" }).trim();
    const exp = expectedBlob.get(item.path);
    const ok = got === exp;
    if (!ok) hashDiffs += 1;
    blobNote = `${got} == ${exp} (${ok ? "MATCH" : "DIFF"})`;
  }
  console.log(`  [${item.role}] ${item.path} | exists=${present} inFacts=${inFacts} | blob=${blobNote}`);
}
console.log(`CHECK_SUMMARY total=${wanted.length} missing=${missing} hashDiffs=${hashDiffs}`);
if (missing !== 0 || hashDiffs !== 0) process.exit(1);
