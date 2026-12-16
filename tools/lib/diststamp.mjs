// B4837: which tree a built dist is of.
// The build leaves a small stamp beside dist (dist.stamp.json at the tree's top: outside the published folder,
// listed in .gitignore) holding the tree's commit and a digest of its uncommitted changes. A test that reads dist
// asks here whether that stamp is the tree it runs on, and builds anew when it is not; before this, seven page
// files built only when dist was missing, and so read for hours a folder built from an older commit.
//   commit   the full hash of HEAD.
//   changes  "" when nothing is uncommitted; else a digest over every changed, staged, deleted or untracked
//            (not ignored) path with its bytes as they lie in the tree. dist itself and the stamp are left out.
//   index    a digest of dist/index.html as the build left it, so a folder put in dist's place afterwards (a
//            link turned to another build) is not taken for this one.
// Without git, or with a commit that cannot be read, no folder is ever taken as the tree's.
// Two builds at once in one tree are not kept apart here (they were not before either).
import { createHash } from "node:crypto";
import { execFileSync, execSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync, readlinkSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const STAMP_NAME = "dist.stamp.json";

const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const git = (root, args) =>
  execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });

const bytesMark = (file) => {
  let st;
  try {
    st = lstatSync(file);
  } catch {
    return "gone";
  }
  if (st.isSymbolicLink()) return `link ${readlinkSync(file)}`;
  if (!st.isFile()) return "not-a-file";
  return sha(readFileSync(file));
};

/** The tree as it lies: its commit and a digest of what is not committed. */
export function treeMark(root) {
  let commit = "";
  let raw = "";
  try {
    commit = git(root, ["rev-parse", "HEAD"]).trim();
    raw = git(root, ["status", "--porcelain=v1", "-z", "--untracked-files=all"]);
  } catch {
    return { commit: "", changes: "" };
  }
  if (!/^[0-9a-f]{40,64}$/.test(commit)) return { commit: "", changes: "" };
  const parts = raw.split("\0");
  const rows = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.length < 4) continue;
    const file = p.slice(3);
    if (p[0] === "R" || p[0] === "C") i++; // the path it came from follows as its own part
    if (file === "dist" || file.startsWith("dist/") || file === STAMP_NAME) continue;
    rows.push(`${file}\n${bytesMark(join(root, file))}`);
  }
  return { commit, changes: rows.length ? sha(rows.sort().join("\n")) : "" };
}

/** The built folder as it lies: a digest of its index.html, "" when there is none. */
export function distMark(distDir) {
  const index = join(distDir, "index.html");
  return existsSync(index) ? sha(readFileSync(index)) : "";
}

export function readDistStamp(stampPath) {
  try {
    const s = JSON.parse(readFileSync(stampPath, "utf8"));
    return s && typeof s === "object" ? s : null;
  } catch {
    return null;
  }
}

export function clearDistStamp(stampPath) {
  rmSync(stampPath, { force: true });
}

const where = (o) => ({
  root: o.root, distDir: o.distDir ?? join(o.root, "dist"),
  stampPath: o.stampPath ?? join(o.root, STAMP_NAME), embedded: o.embedded ?? false,
});

/** Written by the build when it ends well. `tree` is the tree as it lay when the build began. */
export function writeDistStamp(o) {
  const { root, distDir, stampPath, embedded } = where(o);
  const tree = o.tree ?? treeMark(root);
  const stamp = { ...(o.extra ?? {}), commit: tree.commit, changes: tree.changes, index: distMark(distDir), embedded };
  writeFileSync(stampPath, JSON.stringify(stamp, null, 2) + "\n");
  return stamp;
}

/** Is the dist beside this tree built from this tree? `why` says what differs when it is not. */
export function distOfTree(o) {
  const { root, distDir, stampPath } = where(o);
  const tree = treeMark(root);
  const stamp = readDistStamp(stampPath);
  const no = (why) => ({ ok: false, why, tree, stamp });
  if (!tree.commit) return no("the tree's commit cannot be read");
  if (!stamp) return no(`no ${STAMP_NAME} beside dist: which tree this dist was built from is not known`);
  // Older stamps all predate the storage-free variant. They can only
  // describe standalone builds. Do not accept either variant for the other.
  if ((stamp.embedded ?? false) !== (o.embedded ?? false))
    return no(`expected the ${o.embedded ? "embedded" : "standalone"} build of this tree`);
  if (stamp.commit !== tree.commit) return no(`dist was built from commit ${String(stamp.commit).slice(0, 12)}, the tree is ${tree.commit.slice(0, 12)}`);
  if (stamp.changes !== tree.changes) return no("dist was built with other uncommitted changes than the tree holds now");
  if (!stamp.index || stamp.index !== distMark(distDir)) return no("the folder in dist's place is not the one this stamp was written for");
  return { ok: true, why: "", tree, stamp };
}

/**
 * What a test calls where it used to build only a missing dist: builds anew (its own command) when a part it
 * needs is missing or when the stamp is not the tree it runs on. `run` stands in for the build in a test of this
 * gate itself.
 */
export function distForThisTree(o) {
  const at = where(o);
  const present = o.present ? o.present() : true;
  const before = distOfTree(at);
  if (present && before.ok) return { built: false, ok: true, why: "" };
  const run = o.run ?? ((command) => void execSync(command, { cwd: at.root, stdio: "inherit" }));
  run(o.command);
  const after = distOfTree(at);
  return { built: true, ok: after.ok, why: present ? before.why : "a part these rows need was missing from dist", after: after.why };
}
