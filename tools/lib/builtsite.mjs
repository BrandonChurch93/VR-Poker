// The players' site of this tree: the folder `npm run build` leaves in dist (tools/build.mjs: the page, the
// packs, sw.js and the lobby's first picture, lobby-still.png). A bare vite build (tools/lib/frozen.mjs) holds
// no lobby-still.png and no packs, so a tool that reads the PAGE as a visitor meets it serves this folder.
// Built anew, by the repo's own command, when the stamp beside dist is not this tree's (tools/lib/diststamp.mjs).
// Two builds at once in one tree are not kept apart: run one such tool at a time.
import { existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";
import { distForThisTree, distOfTree } from "./diststamp.mjs";
import { root } from "./paths.mjs";

export const BUILD_COMMAND = "npm run -s build";
/** The parts a visitor's page asks for that only the whole build makes. */
export const wholeBuildParts = ["index.html", "lobby-still.png", "lobby-still.json", "packs/manifest.json"];
export const missingParts = (distDir, exists = existsSync) => wholeBuildParts.filter((p) => !exists(join(distDir, p)));

/** What a record says of where its page came from. */
export const builtWords = (b, commitWords) =>
  `this tree at ${commitWords}, ${b.built ? `built by \`${BUILD_COMMAND}\` in ${b.seconds.toFixed(1)} s` : `its dist as \`${BUILD_COMMAND}\` left it (${b.made ?? "the stamp names no time"})`} and served from this machine: not the live address`;

/** { dir, built, seconds, made }: dist of this tree, built now if it was not. Throws when the build does not leave it. */
export const builtSite = ({ from = root, run } = {}) => {
  const dir = join(from, "dist");
  const t0 = process.hrtime.bigint();
  const did = distForThisTree({
    root: from,
    command: BUILD_COMMAND,
    present: () => missingParts(dir).length === 0,
    run: run ?? ((command) => void execSync(command, { cwd: from, stdio: ["ignore", "ignore", "inherit"] })),
  });
  const seconds = Number(process.hrtime.bigint() - t0) / 1e9;
  const missing = missingParts(dir);
  if (!did.ok) throw new Error(`\`${BUILD_COMMAND}\` did not leave a dist of this tree: ${did.after || did.why}`);
  if (missing.length) throw new Error(`\`${BUILD_COMMAND}\` left a dist without ${missing.join(", ")}`);
  return { dir, built: did.built, seconds, made: distOfTree({ root: from }).stamp?.made ?? null };
};
