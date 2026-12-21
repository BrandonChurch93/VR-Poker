// Explicit offline proposal only. No stock writer, approval register or decoder.
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { closeSync, constants as C, existsSync, fstatSync, lstatSync, mkdirSync,
  mkdtempSync, openSync, readFileSync, writeFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { compileGestures } from "./compile.mjs";

// The reviewed integration base, not an input-provided "expected" hash.
const baseline = "82f6f9575137270e0d1c84360208fa6b4160b336a1e2653987e8949b7107866f";
const target = "gesture-proposal";
const codecs = [["opus", "ogg"], ["mp3", "mp3"]];
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const json = value => Buffer.from(JSON.stringify(value) + "\n");
function verify(ok, why) {
  if (!ok) throw new Error("Gesture staging refused: " + why);
}

// Check BOTH directions and the actual gameManifest projection, not only totals.
function agree({ items, record }) {
  const seen = new Set();
  for (const r of record.voice) {
    const { id, source, timing: t } = r;
    const item = items[id];
    verify(!seen.has(id) && item?.kind === "line", "duplicate or absent voice");
    seen.add(id);
    const file = item.pieces[0].file;
    verify(file === "voice/" + id || (file.startsWith("voice/" + id + ".") &&
      /^[a-f0-9]{64}$/.test(file.slice(id.length + 7))), "voice stem");
    for (const [set, ext] of codecs) {
      const path = "public/audio/" + set + "/" + file;
      verify(r.files[set].file === path + "." + ext && r.files[set].timing === path + ".json",
        "record paths disagree");
    }
    const { seconds, lufs, peakDb } = r.files.opus;
    const { passed, state, by, sound, firstWordAfterSound, words } = t;
    const timing = { passed, state, by, sound, firstWordAfterSound, words };
    for (const k of ["wordlessStart", "soundOutsideWords"]) if (t[k]) timing[k] = t[k];
    verify(isDeepStrictEqual(item, { kind: "line", pieces: [{ file, seconds, lufs, peakDb,
      loop: null, id, index: 0, take: 1, source }], timing }), "runtime projection disagrees");
  }
  for (const [id, item] of Object.entries(items))
    if (item.kind === "line") verify(seen.has(id), "line without voice record");
}

// Hold out and work by descriptor. Resolve one component at a time; no user
// path, symlink or reused output directory is ever opened for writing.
const at = fd => "/proc/self/fd/" + fd;
function withDirectory(path, use) {
  const fd = openSync(path, C.O_RDONLY | C.O_DIRECTORY | C.O_NOFOLLOW);
  try { return use(fd); } finally { closeSync(fd); }
}
function writeChecked(name, bytes, digest) {
  writeFileSync(name, bytes, { flag: "wx", mode: 0o600 });
  const fd = openSync(name, C.O_RDONLY | C.O_NOFOLLOW);
  try {
    const st = fstatSync(fd);
    verify(st.isFile() && st.nlink === 1 && st.size === bytes.length &&
      sha(readFileSync(fd)) === digest, "staged byte mismatch");
  } finally { closeSync(fd); }
}

function publish(work, files, manifest, audit, proposed) {
  const base = at(work);
  verify(!lstatSync(base + "/" + target, { throwIfNoEntry: false }), "output already exists");
  const pending = mkdtempSync(base + "/.gesture-");
  const leaf = pending.slice(base.length + 1);
  return withDirectory(pending, fd => {
    const root = at(fd) + "/";
    for (const set of ["opus", "mp3"])
      mkdirSync(root + "public/audio/" + set + "/voice", { recursive: true, mode: 0o700 });
    for (const { members } of audit.rows)
      for (const { path, sha256 } of members) writeChecked(root + path, files.get(path), sha256);
    const data = json(manifest);
    audit.manifest = sha(data);
    writeChecked(root + "public/audio/manifest.json", data, audit.manifest);
    const report = json({ audit, proposed });
    writeChecked(root + "proposal.json", report, sha(report));
    // Same directory, no cross-device fallback and no replacement, even if
    // another caller won between the early existence check and this rename.
    const result = spawnSync("/usr/bin/mv", ["--no-copy", "--update=none-fail", "-T", "--",
      "/proc/self/fd/3/" + leaf, "/proc/self/fd/3/" + target],
    { stdio: ["ignore", "ignore", "pipe", work], env: { LC_ALL: "C" } });
    verify(result.status === 0 && !existsSync(pending), "atomic handoff failed");
    return { directory: "out/work/" + target, manifest, proposed, audit };
  });
}

// Plain reviewed data only. No filename or authority is taken from a package.
export function stageGestures(baselineBytes, trustedReviews, incoming) {
  verify(process.platform === "linux" && baselineBytes instanceof Uint8Array, "Linux and baseline bytes required");
  const copy = Buffer.from(baselineBytes);
  verify(sha(copy) === baseline, "not the pristine pinned manifest");
  const manifest = JSON.parse(copy.toString("utf8"));
  agree(manifest);
  const reviews = structuredClone(trustedReviews);
  const packages = structuredClone(incoming);
  const { items, files } = compileGestures(reviews, packages, { items: manifest.items, files: new Map() });
  const proposed = [], audit = { baseline, rows: [] };
  const occupied = new Set(Object.values(manifest.items).flatMap(item => item.pieces.map(p => p.file)));
  for (const a of reviews) {
    const { id, man, role, cut } = a;
    const stem = items[id].pieces[0].file;
    verify(!occupied.has(stem) && !manifest.notShipped.some(e => e.row === id), "baseline collision");
    const row = packages.find(p => p.row.id === id).row;
    // Mutate only the private structured copy, after verifying the raw hash.
    const members = [];
    for (const [set, ext] of codecs) {
      const base = "public/audio/" + set + "/" + stem;
      const f = row.files[set];
      f.file = base + "." + ext;
      f.timing = base + ".json";
      members.push({ path: f.file, sha256: a[set] }, { path: f.timing, sha256: a.timing });
    }
    manifest.record.voice.push(row);
    manifest.items[id] = items[id];
    proposed.push({ id, man, role, cut });
    audit.rows.push({ id, originalRecord: a.record, stagedRecord: sha(JSON.stringify(row)),
      original: a.original, cut, members });
  }
  verify(files.size === 4 * proposed.length, "unexpected file count");
  agree(manifest);
  return withDirectory("out", out => withDirectory(at(out) + "/work", work =>
    publish(work, files, manifest, audit, proposed)));
}
