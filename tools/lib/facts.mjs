// Reads from disk what startup validation needs to know about the files around the config
// (src/core/validate.ts, ConfigFacts). Used by the build, the gate and the tests; the page gets the
// file list from the build (vite.config.ts) and never ships the pictures themselves.
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { at, readJson, config, git } from "./paths.mjs";
import { packageVersion } from "./package-version.mjs";

export const sha256File = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");

// A sparse checkout can keep the masters out of its working tree. Name their
// copies only after checking the committed manifest and every byte it covers.
// Neither the local directory nor the picture contents are sent to the page.
export const verifiedNames = (directory) => {
  const fail = () => { throw new Error("BLOCKED: the reference images are not approved."); };
  if (!directory || resolve(directory).includes("/references/approved")) fail();
  const dir = realpathSync(directory);
  if (!/\/(out|deliver)\//.test(dir) || dir.includes("/references/approved")) fail();
  const manifest = join(dir, "MANIFEST.sha256");
  const expected = git("rev-parse", "--verify", "HEAD:references/approved/MANIFEST.sha256");
  if (!expected || !lstatSync(manifest).isFile() || git("hash-object", "--", manifest) !== expected) fail();
  const names = new Set();
  for (const row of readFileSync(manifest, "utf8").trimEnd().split("\n")) {
    const entry = /^([0-9a-f]{64}) [ *](.+)$/.exec(row);
    if (!entry || basename(entry[2]) !== entry[2]) fail();
    const file = join(dir, entry[2]);
    if (!lstatSync(file).isFile() || sha256File(file) !== entry[1]) fail();
    names.add("references/approved/" + entry[2]);
  }
  if (names.size !== 15) fail();
  return names;
};

// A logical config path is never a filesystem input. Resolve only in the
// checked directory, and do not grant access to unlisted files alongside it.
export const verifiedPicture = (name) => {
  const dir = process.env.VRPOKER_REFERENCE_COPY;
  if (!dir) throw new Error("BLOCKED: set VRPOKER_REFERENCE_COPY to a verified copy under out/ or deliver/.");
  if (!verifiedNames(dir).has(name)) throw new Error("BLOCKED: picture not in the verified manifest.");
  return join(realpathSync(dir), basename(name));
};

/** The paths the config names that exist on disk, written as the config writes them. */
export const existingFiles = (cfg = config()) => {
  const named = [...Object.values(cfg.keys).map((k) => k.file), cfg.look.file, cfg.talk.reviewSet];
  const dir = process.env.VRPOKER_REFERENCE_COPY;
  const copied = dir ? verifiedNames(dir) : null;
  return named.filter((f) => typeof f === "string" &&
    (f.startsWith("references/approved/") ? copied?.has(f) : existsSync(at(f))));
};

const readIf = (...p) => (existsSync(at(...p)) ? readJson(...p) : undefined);

export const diskFacts = (cfg = config()) => {
  const facts = { files: existingFiles(cfg) };
  const musicDir = at(cfg.music.sourceDir);
  if (existsSync(musicDir)) facts.musicFiles = readdirSync(musicDir);
  const lines = readIf("script", "lines.json");
  if (lines) facts.lines = lines;
  const sounds = readIf("sound", "sounds.json");
  if (sounds) facts.sounds = sounds.sounds;
  const reviewSet = readIf(...cfg.talk.reviewSet.split("/"));
  if (reviewSet) facts.reviewSet = reviewSet;
  const look = readIf(...cfg.look.file.split("/"));
  if (look) facts.look = look;
  const parts = readIf("parts", "PARTS.json");
  if (parts) facts.parts = parts;
  const grips = readIf("src", "hands", "grips.json");
  if (grips) facts.grips = Object.keys(grips.grips ?? grips);
  return facts;
};

/**
 * The register's own totals of stand-ins (parts/PARTS.json), for the page's report of what is still a stand-in
 * (B8065): the count of rows, the stand-in rows of each unit and their ids. Counted from the file at build time,
 * never written by hand; null where the file is not there. `parts` is given by a test.
 */
export const registerFacts = (parts = readIf("parts", "PARTS.json")) => {
  if (!parts || !Array.isArray(parts.rows)) return null;
  const byUnit = {};
  const ids = [];
  for (const row of parts.rows) {
    if (row.state !== "stand-in") continue;
    byUnit[row.unit] = (byUnit[row.unit] ?? 0) + 1;
    ids.push(row.id);
  }
  return { rows: parts.rows.length, standIn: ids.length, byUnit, ids: ids.sort() };
};

/** What the page is told at build time: no file contents, only names, hashes and the register's totals. */
export const pageFacts = (cfg = config()) => ({
  files: existingFiles(cfg),
  commit: git("rev-parse", "--short", "HEAD") || "no-commit",
  configSha256: sha256File(at("config", "showcase.json")),
  lookSha256: existsSync(at(cfg.look.file)) ? sha256File(at(cfg.look.file)) : "",
  sdk: packageVersion("@iwsdk/core", import.meta.url),
  register: registerFacts(),
});
