// The embedded release can be served without thousands of duplicate files.
// Check the emitted bytes, not just the manifest's promise that a key exists.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

const check = (ok, key) => {
  if (!ok) throw new Error(`Invalid embedded pack: ${key}`);
};

/** Resolve the real members, optionally comparing the originals in a fresh build. */
export function embeddedMembers(dist, compare = false) {
  const name = join(dist, "packs", "manifest.json");
  if (!existsSync(name)) return [];
  const m = JSON.parse(readFileSync(name, "utf8"));
  if (!m.compact) return [];
  const members = [];
  const read = (path, kind) => {
    check(typeof path === "string" && kind.test(path), path);
    const buf = readFileSync(join(dist, path));
    check(buf.length === m.sizes?.[path], `size of ${path}`);
    const hash = createHash("sha256").update(buf).digest("hex").slice(0, 8);
    check(path.split(".").at(-2) === hash, `hash of ${path}`);
    return buf;
  };
  const index = JSON.parse(read(m.audioIndex, /^packs\/audio-index\.[0-9a-f]{8}\.json$/));
  check(m.v === 1 && index.v === 1 && Array.isArray(index.packs) && index.packs.length > 0 &&
    isDeepStrictEqual(m.audioPacks, index.packs), "audio pack list");
  const ranges = index.packs.map(() => []);
  for (const [file, range] of Object.entries(index.entries)) {
    check(/^audio\/(?:opus|mp3)\/[\w./-]+\.(?:ogg|mp3|json)$/.test(file) &&
      !file.split("/").some((s) => !s || s === "." || s === ".."), file);
    check(Array.isArray(range) && range.length === 3 && range.every(Number.isSafeInteger), file);
    const [i, start, bytes] = range;
    check(ranges[i] && start >= 0 && bytes > 0, file);
    ranges[i].push({ file, start, bytes });
  }
  for (const [i, path] of index.packs.entries()) {
    const data = read(path, /^packs\/audio-\d+\.[0-9a-f]{8}\.bin$/);
    let end = 0;
    for (const { file, start, bytes } of ranges[i].sort((a, b) => a.start - b.start)) {
      check(start === end && start + bytes <= data.length, `range of ${file}`);
      end += bytes;
      const probe = /^audio\/[^/]+\/decode-test\./.test(file);
      if (compare || probe) {
        check(data.subarray(start, end).equals(readFileSync(join(dist, file))), `contents of ${file}`);
      }
      members.push({ file, bytes, pack: path, offset: start, probe, direct: probe });
    }
    check(end > 0 && end === data.length, `coverage of ${path}`);
  }
  const first = JSON.parse(read(m.faces, /^packs\/faces\.[0-9a-f]{8}\.json$/));
  const later = JSON.parse(read(m.facesLater, /^packs\/faces-later\.[0-9a-f]{8}\.json$/));
  const face = (file, value, path) => {
    // The index is also the discovery path for readers without a parsed pack.
    // Verify its on-disk copy after compaction as well as before it.
    const direct = file === "faces/index.json";
    if (compare || direct) {
      const original = JSON.parse(readFileSync(join(dist, file), "utf8"));
      check(isDeepStrictEqual(value, original), `contents of ${file}`);
    }
    members.push({ file, bytes: Buffer.byteLength(JSON.stringify(value)), pack: path, direct });
  };
  check(first.v === 1 && later.v === 1 && first.index && first.index.rows, "face index");
  face("faces/index.json", first.index, m.faces);
  const ids = new Set();
  for (const [pack, path] of [[first, m.faces], [later, m.facesLater]]) {
    for (const [id, value] of Object.entries(pack.rows)) {
      check(/^[\w.-]+$/.test(id) && !ids.has(id), id);
      ids.add(id);
      face(`faces/${id}.json`, value, path);
    }
  }
  for (const id of Object.keys(first.index.rows)) check(ids.has(id), `missing face ${id}`);
  return members;
}
