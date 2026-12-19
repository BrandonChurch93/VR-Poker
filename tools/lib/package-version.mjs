import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join } from "node:path";

// Resolve from the caller, not the working directory. The tool can load a
// hoisted dependency even when there is no package at root/node_modules.
const manifest = (name, from) => {
  const { resolve } = createRequire(from);
  try {
    // The SDK exposes its manifest but has no require entry.
    return resolve(`${name}/package.json`);
  } catch (error) {
    if (error.code !== "ERR_PACKAGE_PATH_NOT_EXPORTED") throw error;
    // three hides its manifest and is installed under an alias (super-three).
    // Follow the selected entry, never execute it or read the host project's version.
    let dir = dirname(resolve(name));
    while (dir !== dirname(dir) && basename(dir) !== "node_modules") {
      const file = join(dir, "package.json");
      if (existsSync(file)) return file;
      dir = dirname(dir);
    }
    throw error;
  }
};

export const packageVersion = (name, from) => {
  const { version } = JSON.parse(readFileSync(manifest(name, from), "utf8"));
  if (typeof version !== "string" || !version) throw new Error(`Missing package version: ${name}`);
  return version;
};

// Optional measurement metadata may be absent. A broken manifest is not an
// absent package, and the SDK check in pageFacts must still fail if missing.
export const recordedVersion = (name, from) => {
  try {
    return packageVersion(name, from);
  } catch (error) {
    if (error.code === "MODULE_NOT_FOUND") return "not installed";
    throw error;
  }
};
