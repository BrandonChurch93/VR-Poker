// Reads from disk what startup validation needs to know about the files around the config
// (src/core/validate.ts, ConfigFacts). Used by the build, the gate and the tests; the page gets the
// file list from the build (vite.config.ts) and never ships the pictures themselves.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { at, readJson, config, git } from "./paths.mjs";

export const sha256File = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");

/** The paths the config names that exist on disk, written as the config writes them. */
export const existingFiles = (cfg = config()) => {
  const named = [...Object.values(cfg.keys).map((k) => k.file), cfg.look.file, cfg.talk.reviewSet];
  return named.filter((f) => typeof f === "string" && existsSync(at(f)));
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
  sdk: readJson("node_modules", "@iwsdk", "core", "package.json").version,
  register: registerFacts(),
});
