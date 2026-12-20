// Command entry points only. The readers in facts.mjs never bootstrap or
// repair a copy. In particular an explicit setting, even "", is binding.
import { execFileSync } from "node:child_process";
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import { join, parse, resolve, sep } from "node:path";
import { verifiedNames } from "./facts.mjs";
import { config, root } from "./paths.mjs";

const manifest = "MANIFEST.sha256";
const blocked = (reason) => { throw new Error(`BLOCKED: ${reason}`); };
const git = (args, input) => execFileSync("git", args, {
  cwd: root, input, stdio: ["pipe", "pipe", "pipe"], maxBuffer: 50 * 1024 * 1024,
  env: { ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "", GIT_NO_REPLACE_OBJECTS: "1" },
});

// Only Git tree metadata and object IDs. A name from the tree must never
// become a path, option, symlink or nested tree in the copy.
const inventory = () => {
  if (git(["rev-parse", "--show-toplevel"]).toString().trimEnd() !== realpathSync(root))
    blocked("Build from the game's Git checkout, not a source archive.");
  const tree = git(["rev-parse", "--verify", "HEAD:references/approved"]).toString().trim();
  if (!/^[0-9a-f]{40}$/.test(tree)) blocked("Invalid reference tree.");
  const entries = new Map();
  for (const item of git(["ls-tree", "-z", tree]).toString().split("\0").slice(0, -1)) {
    const row = /^100644 blob ([0-9a-f]{40})\t([A-Za-z0-9][A-Za-z0-9 _.-]*[A-Za-z0-9])$/.exec(item);
    if (!row || entries.has(row[2])) blocked("Unsafe reference entry.");
    entries.set(row[2], row[1]);
  }
  if (entries.size !== 16 || !entries.has(manifest)) blocked("Incomplete reference tree.");
  const files = Object.values(config().keys).map(({ file }) => file);
  const names = new Set([...entries.keys()].filter(name => name !== manifest).map(name => "references/approved/" + name));
  if (files.length !== 14 || new Set(files).size !== 14 || files.some(file => !names.has(file)))
    blocked("The reference tree does not cover the 14 configured pictures.");
  return { tree, entries, names };
};

const directory = (path, create = false) => {
  if (path.includes("/references/approved")) blocked("Use a separate copy in out/ or deliver/.");
  // Check ancestors in order, before opening anything through a linked parent.
  let current = parse(path).root;
  for (const segment of path.slice(current.length).split(sep)) {
    current = join(current, segment);
    if (create && current === path && !lstatSync(current, { throwIfNoEntry: false })) {
      try { mkdirSync(current, { mode: 0o700 }); }
      catch (error) { if (error.code !== "EEXIST") throw error; }
    }
    if (!lstatSync(current).isDirectory()) blocked("Unsafe reference directory.");
  }
  return path;
};

const verify = (path, { entries, names }) => {
  if (!/\/(out|deliver)\//.test(path)) blocked("Use a separate copy in out/ or deliver/.");
  directory(path);
  const files = [...entries.keys()].map(name => join(path, name));
  if (!files.every(file => lstatSync(file).isFile())) blocked("Invalid reference copy.");
  const hashes = git(["hash-object", "--no-filters", "--", ...files]).toString().trimEnd();
  if (hashes !== [...entries.values()].join("\n")) blocked("Reference copy differs from HEAD.");
  // Check the manifest's inventory before the digest reader opens any path
  // from it. Duplicate lines or untracked siblings must not count as entries.
  const rows = readFileSync(join(path, manifest), "utf8").trimEnd().split("\n");
  const listed = new Set(rows.map(row => "references/approved/" + row.slice(66)));
  if (rows.length !== names.size || [...names].some(name => !listed.has(name)))
    blocked("Incomplete reference manifest.");
  const checked = verifiedNames(path);
  if (checked.size !== 15 || [...names].some(name => !checked.has(name))) blocked("Incomplete reference manifest.");
  return path;
};

const materialize = (plan) => {
  const { tree, entries } = plan;
  const ids = [...entries.values()];
  const objects = git(["cat-file", "--batch-check=%(objectname) %(objecttype)"], ids.join("\n") + "\n");
  if (objects.toString().trimEnd() !== ids.map(id => id + " blob").join("\n"))
    blocked("Missing local picture objects. Use a full Git clone.");
  const out = directory(join(realpathSync(root), "out"), true);
  const work = directory(join(out, "work"), true);
  const dest = join(work, "approved-" + tree);
  if (lstatSync(dest, { throwIfNoEntry: false })) return verify(dest, plan);

  // Publish only a completely verified directory. No worktree master, link
  // or partially populated directory is ever passed to the page or a reader.
  const stage = mkdtempSync(join(work, ".approved-"));
  for (const [name, id] of entries) {
    writeFileSync(join(stage, name), git(["cat-file", "blob", id]), { flag: "wx", mode: 0o600 });
  }
  verify(stage, plan);
  try {
    renameSync(stage, dest);
  } catch (error) {
    // A concurrent command may have published first. Check its bytes too.
    if (error.code !== "ENOTEMPTY" && error.code !== "EEXIST") throw error;
    return verify(dest, plan);
  }
  return dest;
};

export const prepareReferences = () => {
  try {
    const explicit = process.env.VRPOKER_REFERENCE_COPY;
    if (explicit !== undefined && !explicit.trim()) blocked("Empty VRPOKER_REFERENCE_COPY.");
    const plan = inventory();
    const path = explicit === undefined ? materialize(plan) : verify(resolve(explicit), plan);
    process.env.VRPOKER_REFERENCE_COPY = path;
    return path;
  } catch (error) {
    if (error.message.startsWith("BLOCKED:")) throw error;
    blocked("Cannot verify the reference copy. Check VRPOKER_REFERENCE_COPY and the local Git checkout.");
  }
};
